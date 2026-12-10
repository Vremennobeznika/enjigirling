"""Build or apply a narrow, verified Documents release; no nginx or DNS writes."""
import argparse
import fcntl
import hashlib
import io
import json
from pathlib import Path
import re
import stat
import tempfile
import time
from urllib.request import urlopen
import zipfile

STORAGE = "https://storage.yandexcloud.net/enjigirling.ru/pto-release/"
LIVE = "https://enjigirling.ru/"
PATHS = Path(__file__).with_name("pto-release-paths.txt").read_text().splitlines()
SHA = re.compile(r"[0-9a-f]{40}")
DIGEST = re.compile(r"[0-9a-f]{64}")
LIMIT = 12 * 1024 * 1024


def digest(b):
    return hashlib.sha256(b).hexdigest()


def fetch(url, limit=LIMIT):
    with urlopen(url, timeout=16) as r:
        if r.url != url:
            raise ValueError(f"Unexpected redirect from {url}")
        b = r.read(limit + 1)
    if len(b) > limit:
        raise ValueError("File exceeds size limit")
    return b


def pack(dist, commit, dest):
    if not SHA.fullmatch(commit):
        raise ValueError("Invalid release commit")
    dest.mkdir(parents=True, exist_ok=True)
    data = {n: (dist / n.split("/", 1)[1]).read_bytes() for n in PATHS}
    files = {n: digest(b) for n, b in data.items()}
    manifest = json.dumps({"commit": commit, "files": files}, sort_keys=True).encode()
    archive = dest / f"{commit}.zip"
    with zipfile.ZipFile(archive, "w", zipfile.ZIP_DEFLATED) as z:
        for n, b in data.items():
            z.writestr(zipfile.ZipInfo(n), b, compress_type=zipfile.ZIP_DEFLATED)
        z.writestr(zipfile.ZipInfo("manifest.json"), manifest, compress_type=zipfile.ZIP_DEFLATED)
    pointer = {"commit": commit, "sha256": digest(archive.read_bytes())}
    (dest / "latest.json").write_text(json.dumps(pointer) + "\n")
    return pointer


def read_bundle(archive, expected):
    if len(archive) > LIMIT or not DIGEST.fullmatch(expected) or digest(archive) != expected:
        raise ValueError("Bundle SHA-256 mismatch")
    with zipfile.ZipFile(io.BytesIO(archive)) as z:
        infos = z.infolist()
        if len(infos) != len(PATHS) + 1 or {i.filename for i in infos} != {*PATHS, "manifest.json"}:
            raise ValueError("Bundle does not match the allowed deployment scope")
        if sum(i.file_size for i in infos) > LIMIT:
            raise ValueError("Unpacked release exceeds the size limit")
        manifest = json.loads(z.read("manifest.json"))
        if not SHA.fullmatch(manifest["commit"]) or set(manifest["files"]) != set(PATHS):
            raise ValueError("Invalid release manifest")
        payload = {n: z.read(n) for n in PATHS}
    for n, b in payload.items():
        if digest(b) != manifest["files"][n]:
            raise ValueError(f"Wrong checksum: {n}")
    return manifest["commit"], payload


def destination(root, name):
    p = root
    for part in Path(name).parts:
        p = p / part
        if p.is_symlink():
            raise ValueError(f"Refusing symlink: {p}")
    return p


def write_file(path, b, mode):
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=path.parent, prefix=".pto-", delete=False) as f:
        temp = Path(f.name)
        try:
            f.write(b)
            f.flush()
            temp.chmod(mode)
            temp.replace(path)
        finally:
            temp.unlink(missing_ok=True)


def verify_live(commit, files):
    marker = commit + "-" + str(time.time_ns())
    for name, b in files.items():
        if name.endswith((".txt", ".md")):
            continue
        url = LIVE + name + "?pto-release=" + marker
        if digest(fetch(url)) != digest(b):
            raise OSError(f"Production HTTPS differs: {name}")


def install(root, state, commit, payload, verify=verify_live, dry_run=False):
    root, state = root.absolute(), state.absolute()
    if not root.is_dir() or root.resolve() != root or root in (Path("/"), Path("/var"), Path("/var/www")):
        raise ValueError("Provide the confirmed, non-symlink site web root")
    if state == root or root in state.parents or state.resolve() != state:
        raise ValueError("Backup/state directory must be outside the public web root")
    state.mkdir(mode=0o700, parents=True, exist_ok=True)
    if state.stat().st_mode & 0o077:
        raise ValueError("Backup/state directory must not be accessible to other users")
    with (state / "lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        work = []
        verification = {}
        for n, b in sorted(payload.items(), key=lambda item: (item[0].endswith(".html"), item[0])):
            group, name = n.split("/", 1)
            p = destination(root, name)
            if p.exists() and not p.is_file():
                raise ValueError(f"Expected a regular file: {name}")
            if group == "add-if-missing" and p.exists():
                continue
            if group == "update" or name.endswith(".html"):
                verification[name] = b
            old = p.read_bytes() if p.exists() else None
            if old != b:
                mode = stat.S_IMODE(p.stat().st_mode) if old is not None else 0o644
                work.append((p, b, old, mode))
        print(f"{commit}: {len(work)} files to change", flush=True)
        if dry_run:
            return len(work)
        if not work:
            verify(commit, verification)
            return 0
        backup = Path(tempfile.mkdtemp(prefix=commit[:10] + "-", dir=state))
        baseline = {}
        # Finish preparing every backup before the first production write.
        for p, _, old, mode in work:
            name = p.relative_to(root).as_posix()
            baseline[name] = {"existed": old is not None, "mode": mode}
            if old is not None:
                write_file(backup / "files" / name, old, 0o600)
        write_file(backup / "baseline.json", json.dumps(baseline).encode(), 0o600)
        done = []
        try:
            for p, b, old, mode in work:
                write_file(p, b, mode)
                done.append((p, old, mode))
            verify(commit, verification)
        except Exception:
            failed = []
            for p, old, mode in reversed(done):
                try:
                    if old is None:
                        p.unlink()
                    else:
                        write_file(p, old, mode)
                except OSError:
                    failed.append(str(p.relative_to(root)))
            if failed:
                raise RuntimeError(f"Rollback incomplete: {failed}; backup: {backup}")
            raise
        print(f"Verified after installation; rollback backup: {backup}", flush=True)
        return len(work)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="action", required=True)
    build = sub.add_parser("pack")
    build.add_argument("--dist", type=Path, required=True)
    build.add_argument("--commit", required=True)
    build.add_argument("--out", type=Path, required=True)
    apply = sub.add_parser("apply")
    apply.add_argument("--root", type=Path, required=True)
    apply.add_argument("--state", type=Path, required=True)
    mode = apply.add_mutually_exclusive_group(required=True)
    mode.add_argument("--bundle", type=Path)
    mode.add_argument("--latest", action="store_true")
    apply.add_argument("--sha256")
    apply.add_argument("--dry-run", action="store_true")
    a = parser.parse_args()
    if a.action == "pack":
        print(json.dumps(pack(a.dist, a.commit, a.out)))
        return
    if a.bundle:
        if not a.sha256:
            parser.error("--bundle requires a separately verified --sha256")
        if a.bundle.stat().st_size > LIMIT:
            parser.error("Bundle is too large")
        archive, expected, target = a.bundle.read_bytes(), a.sha256, None
    else:
        if a.sha256:
            parser.error("--latest uses the checksum in the published manifest")
        pointer = json.loads(fetch(STORAGE + "latest.json", 2048))
        target, expected = pointer["commit"], pointer["sha256"]
        if not SHA.fullmatch(target) or not DIGEST.fullmatch(expected):
            raise ValueError("Invalid published release pointer")
        archive = fetch(STORAGE + target + ".zip")
    commit, files = read_bundle(archive, expected)
    if target and target != commit:
        raise ValueError("Release pointer and bundle commit differ")
    install(a.root, a.state, commit, files, dry_run=a.dry_run)


if __name__ == "__main__":
    main()
