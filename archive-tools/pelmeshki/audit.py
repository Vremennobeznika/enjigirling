#!/usr/bin/env python3
"""Read-only inventory of an authorized local archival copy."""
import argparse
import hashlib
import json
import os
import stat
from pathlib import Path

EXPECTED_SIZE = 2073187769

def fingerprint(path):
    digest = hashlib.sha256()
    size = 0
    with path.open("rb") as stream:
        while chunk := stream.read(1024 * 1024):
            digest.update(chunk)
            size += len(chunk)
    return {"bytes": size, "sha256": digest.hexdigest()}

def inventory(root):
    root = root.resolve(strict=True)
    if not root.is_dir():
        raise ValueError("Extracted tree must be a directory")
    records, rejected = [], []
    def fail(error):
        raise error
    for directory, dirs, names in os.walk(root, followlinks=False, onerror=fail):
        base = Path(directory)
        for name in sorted(dirs):
            path = base / name
            if path.is_symlink():
                rejected.append(path.relative_to(root).as_posix())
                dirs.remove(name)
        for name in sorted(names):
            path = base / name
            relative = path.relative_to(root).as_posix()
            if not stat.S_ISREG(path.lstat().st_mode):
                rejected.append(relative)
                continue
            records.append({"path": relative, **fingerprint(path)})
    records.sort(key=lambda item: item["path"])
    return {
        "files": records,
        "rejected_paths": sorted(rejected),
        "toc_candidates": [r["path"] for r in records if r["path"].lower().endswith(".hhc")],
        "index_candidates": [r["path"] for r in records if r["path"].lower().endswith(".hhk")],
        "html_count": sum(r["path"].lower().endswith((".htm", ".html")) for r in records),
        "total_bytes": sum(r["bytes"] for r in records),
    }

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("chm", type=Path)
    parser.add_argument("--tree", type=Path)
    args = parser.parse_args()
    if not stat.S_ISREG(args.chm.lstat().st_mode):
        parser.error("CHM must be a regular file, not a symlink")
    with args.chm.open("rb") as stream:
        magic = stream.read(4)
    source = fingerprint(args.chm)
    result = {
        "source": source,
        "chm_signature_matches": magic == b"ITSF",
        "declared_size_matches": source["bytes"] == EXPECTED_SIZE,
        "authenticity_verified": False,
        "rights_verified": False,
        "publication_authorized": False,
    }
    if args.tree is not None:
        result["tree"] = inventory(args.tree)
    print(json.dumps(result, ensure_ascii=True, indent=2))
    if not result["chm_signature_matches"] or not result["declared_size_matches"]:
        return 2
    if result.get("tree", {}).get("rejected_paths"):
        return 2
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
