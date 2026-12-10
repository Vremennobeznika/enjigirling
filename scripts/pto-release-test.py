from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path
import tempfile

spec = spec_from_file_location("pto_release", Path(__file__).with_name("pto-release.py"))
m = module_from_spec(spec)
spec.loader.exec_module(m)

with tempfile.TemporaryDirectory() as td:
    home = Path(td)
    dist, root, state, out = (home / k for k in ("dist", "www", "private", "out"))
    for d in (dist, root):
        d.mkdir()
    for n in m.PATHS:
        path = dist / n.split("/", 1)[1]
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text("test:" + n)
    commit = "b" * 40
    pointer = m.pack(dist, commit, out)
    b = (out / f"{commit}.zip").read_bytes()
    assert m.pack(dist, commit, out) == pointer
    assert (out / f"{commit}.zip").read_bytes() == b
    c, files = m.read_bundle(b, pointer["sha256"])
    assert c == commit
    try:
        m.read_bundle(b + b"bad", pointer["sha256"])
    except ValueError:
        pass
    else:
        raise AssertionError("Corrupt bundle accepted")
    keep = root / "index.html"
    keep.write_text("unrelated")
    shared = root / "section-ui.css"
    shared.write_text("existing")
    main = root / "document-builder.html"
    main.write_text("old")
    assert m.install(root, state, c, files, dry_run=True) == len(files) - 1
    assert main.read_text() == "old"
    def fail(_commit, f):
        assert main.read_bytes() == f["document-builder.html"]
        raise OSError("test production mismatch")
    try:
        m.install(root, state, c, files, verify=fail)
    except OSError:
        pass
    else:
        raise AssertionError("Expected rollback")
    assert main.read_text() == "old"
    assert not (root / "document-workbook-editor.js").exists()
    def verify(_commit, f):
        for name, value in f.items():
            assert (root / name).read_bytes() == value
    assert m.install(root, state, c, files, verify=verify) == len(files) - 1
    assert m.install(root, state, c, files, verify=verify) == 0
    assert keep.read_text() == "unrelated" and shared.read_text() == "existing"
    symlink = root / "document-builder.html"
    symlink.unlink()
    symlink.symlink_to(keep)
    try:
        m.install(root, state, c, files, dry_run=True)
    except ValueError:
        pass
    else:
        raise AssertionError("Symlink accepted")
print("PASS: reproducible archive, integrity, dry run, rollback, protected scope, idempotency")
