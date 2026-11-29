#!/usr/bin/env python3
"""Publish Yunque V17 to the existing wind-runtime resource channel. No APK changes."""
import argparse, hashlib, json, pathlib, struct, subprocess, tempfile, base64
REPO = "xinminyu168-spec/blender-cycles-render"
TAG = "scene-yunque-v17"
NAME = "云阙.glb"
ASSET = "yunque-v17.glb"
SIZE = 28182936
SHA = "f9b56048fae298ca8adca60273d21b26f3af394c3dc5704328135f85ec8d67ed"
MANIFEST = "wind-updates/manifest.json"
URL = f"https://github.com/{REPO}/releases/download/{TAG}/{ASSET}"
def gh(*args, data=None):
    return subprocess.check_output(["gh", *args], input=data)
def validate(p):
    b = p.read_bytes()
    assert len(b) == SIZE and hashlib.sha256(b).hexdigest() == SHA, "Asset mismatch"
    assert struct.unpack_from("<4sII", b) == (b"glTF", 2, SIZE), "GLB header mismatch"
def main():
    p = argparse.ArgumentParser()
    p.add_argument("glb", type=pathlib.Path)
    p.add_argument("--publish", action="store_true")
    a = p.parse_args()
    validate(a.glb)
    entry = {"name":"云阙·国风悬浮神殿","file":NAME,"url":URL,"sha256":SHA,"bytes":SIZE}
    print(json.dumps(entry, ensure_ascii=False))
    if not a.publish:
        return
    # Fail rather than overwrite an existing release or asset.
    with tempfile.TemporaryDirectory() as d:
        local = pathlib.Path(d)/ASSET
        local.write_bytes(a.glb.read_bytes())
        gh("release","create",TAG,str(local),"-R",REPO,"--target","main","--title","云阙 V17 场景资源","--notes","Existing Godot APP scene resource only; no APK replacement.")
        verify = pathlib.Path(d)/"verified"
        verify.mkdir()
        gh("release","download",TAG,"-R",REPO,"--pattern",ASSET,"--dir",str(verify))
        validate(verify/ASSET)
    # Read latest manifest only after verified asset download.
    endpoint = f"repos/{REPO}/contents/{MANIFEST}"
    old = json.loads(gh("api",endpoint+"?ref=main"))
    doc = json.loads(base64.b64decode(old["content"]))
    assert doc.get("schema") == 1 and isinstance(doc.get("scenes"),list)
    doc["scenes"] = [x for x in doc["scenes"] if x.get("file") != NAME] + [entry]
    body = {"message":"Publish verified Yunque V17 scene resource","branch":"main","sha":old["sha"],"content":base64.b64encode(json.dumps(doc,ensure_ascii=False,indent=2).encode()).decode()}
    gh("api","--method","PUT",endpoint,"--input","-",data=json.dumps(body).encode())
    print("Scene manifest updated; phone acceptance remains required.")
if __name__ == "__main__":
    main()
