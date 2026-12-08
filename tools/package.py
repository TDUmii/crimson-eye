"""Refresh the existing download using only Python's standard library."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parent.parent
files = {
    "index.html": "crimson-eye.html",
    "Crimson-Eye-CMD.cmd": "Crimson-Eye-CMD.cmd",
    "HUONG-DAN.txt": "HUONG-DAN.txt",
    "LICENSE": "LICENSE.txt",
    "docs/verification.json": "verification.json",
    "docs/source-provenance.json": "source-provenance.json",
    "docs/web-verification.json": "web-verification.json",
    "docs/webcam-hardware-verification.json": "webcam-hardware-verification.json",
}
for asset in sorted((root / "assets/face-tracking").iterdir()):
    if asset.is_file():
        files[asset.relative_to(root).as_posix()] = asset.relative_to(root).as_posix()
for source in files:
    if not (root / source).is_file():
        raise FileNotFoundError(source)
target = root / "Crimson-Eye-All-in-One.zip"
with ZipFile(target, "w", ZIP_DEFLATED, compresslevel=9) as archive:
    for source, destination in files.items():
        archive.write(root / source, destination)
with ZipFile(target) as archive:
    assert archive.testzip() is None
    assert archive.read("crimson-eye.html") == (root / "index.html").read_bytes()
print(f"Verified {len(files)} files, HTML matches index.html, {target.stat().st_size:,} bytes")
