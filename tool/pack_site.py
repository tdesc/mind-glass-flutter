"""Package an already verified build/native for Cloudflare Pages, without deploying."""
from hashlib import sha256
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

root = Path("build/native")
target = root.parent / "mind-glass-site.zip"
required = {"index.html", "_headers", "native.json", "main.dart.js",
            "flutter_bootstrap.js", "books/colony/Colony-RU.pdf", "books/colony/Colony-EN.pdf",
            "books/colony/arc25.csv", "books/colony/harbor.webp",
            "books/colony/bench.webp", "books/colony/lamp.webp",
            "story.html", "ru/story.html", "zh/story.html"}

if (root / "colony").exists():
    raise SystemExit("Reserved Observatory path: build/native/colony. Rebuild in a clean checkout.")

if root.is_symlink() or not root.is_dir():
    raise SystemExit("Run ./tool/verify.sh --flutter in a clean checkout first")

with TemporaryDirectory(dir=target.parent) as tmp:
    archive = Path(tmp) / target.name
    with ZipFile(archive, "w") as out:
        for path in sorted(root.rglob("*")):
            name = path.relative_to(root).as_posix()
            if path.is_symlink():
                raise SystemExit(f"Unexpected symlink: {name}")
            if path.is_dir() or path.name == ".DS_Store":
                continue
            if (not path.is_file() or path.stat().st_size >= 25 * 1024**2
                    or any(p.startswith(".") and p != ".well-known"
                           for p in path.relative_to(root).parts)):
                raise SystemExit(f"Unexpected or oversized file: {name}")
            # Fixed metadata makes archives independent of checkout times and umask.
            entry = ZipInfo(name)
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            out.writestr(entry, path.read_bytes(), compress_type=ZIP_DEFLATED, compresslevel=6)
    with ZipFile(archive) as check:
        missing = required.difference(check.namelist())
        if missing or check.testzip() is not None:
            raise SystemExit(f"Invalid ZIP or missing files: {sorted(missing)}")
        print(f"{len(check.namelist())} files")
    archive.replace(target)

with target.open("rb") as stream:
    digest = sha256()
    for chunk in iter(lambda: stream.read(1024 * 1024), b""):
        digest.update(chunk)
print(f"{digest.hexdigest()}  {target}")
