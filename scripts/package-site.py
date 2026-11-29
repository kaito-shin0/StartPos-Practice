"""Bundle a real, already-compiled Android64 .geode into the standalone site."""
from pathlib import Path
import base64
import hashlib
import io
import json
import sys
import zipfile

root = Path(__file__).resolve().parent.parent
source = Path(sys.argv[1])
data = source.read_bytes()
manifest = json.loads((root / "mods/startpos-practice/mod.json").read_text())
with zipfile.ZipFile(io.BytesIO(data)) as archive:
    assert archive.testzip() is None
    assert json.loads(archive.read("mod.json")) == manifest
    elf = archive.read(manifest["id"] + ".android64.so")
    assert elf[:4] == b"\x7fELF" and elf[4] == 2 and int.from_bytes(elf[18:20], "little") == 183

(root / "src/assets/waffleworks.startpos-practice.geode").write_bytes(data)
# A text asset also makes source-only site deployments independent of the NDK.
(root / "src/assets/startpos-android64.url.txt").write_text(
    "data:application/octet-stream;base64," + base64.b64encode(data).decode("ascii")
)
info = {"sizeBytes": len(data), "sha256": hashlib.sha256(data).hexdigest()}
(root / "src/data/build-info.json").write_text(json.dumps(info, indent=2) + "\n")
print("Bundled verified", manifest["version"], info)