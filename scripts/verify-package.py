from pathlib import Path
import base64
import hashlib
import io
import json
import re
import zipfile

root = Path(__file__).resolve().parent.parent
manifest = json.loads((root / "mods/startpos-practice/mod.json").read_text())
info = json.loads((root / "src/data/build-info.json").read_text())
package = (root / "src/assets/waffleworks.startpos-practice.geode").read_bytes()
text_asset = (root / "src/assets/startpos-android64.url.txt").read_text()
assert base64.b64decode(text_asset.split(",", 1)[1]) == package
assert hashlib.sha256(package).hexdigest() == info["sha256"]
assert len(package) == info["sizeBytes"]
z = zipfile.ZipFile(io.BytesIO(package))
assert z.testzip() is None
assert json.loads(z.read("mod.json")) == manifest
assert manifest["version"] == "v1.10.0"
assert manifest["settings"]["discord-status-toasts"]["default"] is True
assert manifest["settings"]["auto-jump-session"]["default"] is True
assert manifest["settings"]["auto-jump-direction"]["default"] == "backward"
assert manifest["settings"]["auto-switch-enabled"]["default"] is True
assert manifest["settings"]["auto-switch-original-id"]["default"] == ""
assert manifest["developers"] == ["KaitoShin0"]
assert manifest["id"] == "waffleworks.startpos-practice"
assert manifest["settings"]["discord-webhook-enabled"]["default"] is False
assert manifest["settings"]["discord-webhook-url"]["default"] == ""
binary = z.read(manifest["id"] + ".android64.so")
assert binary[:4] == b"\x7fELF" and binary[4] == 2
assert int.from_bytes(binary[18:20], "little") == 183
for needle in [b"discord-webhook-enabled", b"discord-webhook-url", b"auto-jump-session", b"auto-jump-direction", b"auto-switch-enabled", b"auto-switch-original-id", b"Linked original profile", b"Original level ID", b"Open original", b"Jump locked", b"ORIGINAL: FROM 0%", b"Auto: 10->9", b"Auto: 5->6", b"[StartPos Discord] Recap delivered", b"All-runs recap", b"Send recap", b"BEST FLUKE ", b"StartPos Practice+ by KaitoShin0"]:
    assert needle in binary, needle
html = (root / "dist/index.html").read_text()
embedded = [base64.b64decode(data) for data in re.findall(r'data:application/octet-stream;base64,([A-Za-z0-9+/=]+)', html)]
assert package in embedded, "Built site does not contain the same compiled package"
print("PASS compiled ARM64 package, settings, exact binary download and embedded SHA-256")