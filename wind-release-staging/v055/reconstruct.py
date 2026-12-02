#!/usr/bin/env python3
# Only reconstruct already signed distributable APK bytes. No signing material exists here.
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import hashlib,json,subprocess,sys,zipfile,shutil
root=Path(__file__).resolve().parent
m=json.loads((root/'release.json').read_text())
work=Path('out-v055');work.mkdir(exist_ok=True)
sha=lambda p:hashlib.file_digest(p.open('rb'),'sha256').hexdigest()
def valid(p,x):
    return p.is_file() and p.stat().st_size==x['bytes'] and sha(p)==x['sha256']
def fetch(x):
    p=work/x['name']
    if valid(p,x): return p
    url='https://drive.usercontent.google.com/download?id='+x['id']+'&export=download&confirm=t'
    subprocess.run(['curl','--fail','--location','--retry','2','--connect-timeout','20','--max-time','180','--output',str(p),url],check=False)
    if not valid(p,x):
        p.unlink(missing_ok=True)
        subprocess.run([sys.executable,'-m','gdown',x['id'],'-O',str(p)],check=True,timeout=200)
    assert valid(p,x), 'Source part hash/size mismatch: '+x['name']
    print('Verified source part',x['name'],flush=True)
    return p
with ThreadPoolExecutor(max_workers=4) as pool:
    parts=list(pool.map(fetch,m['parts']))
base=work/'base.apk'
with base.open('wb') as f:
    for p in parts:
        with p.open('rb') as a: shutil.copyfileobj(a,f)
assert sha(base)==m['base_sha256'],'base APK mismatch'
target=work/'WindErosion_0.55.apk'
with zipfile.ZipFile(root/'release_patch.zip') as z:
    assert z.testzip() is None
    patch=json.loads(z.read('patch.json'))
    literal=z.read('literal.bin')
    assert patch['base_sha256']==m['base_sha256'] and patch['target_sha256']==m['target_sha256'] and patch['target_bytes']==m['target_bytes']
    with base.open('rb') as b,target.open('wb') as out:
        for kind,pos,n in patch['operations']:
            assert isinstance(pos,int) and isinstance(n,int) and pos>=0 and n>=0
            if kind=='base':
                assert pos+n<=base.stat().st_size
                b.seek(pos)
                while n:
                    chunk=b.read(min(n,1048576));assert chunk
                    out.write(chunk);n-=len(chunk)
            else:
                assert kind=='literal' and pos+n<=len(literal)
                out.write(literal[pos:pos+n])
assert target.stat().st_size==m['target_bytes'] and sha(target)==m['target_sha256']
assert target.stat().st_size<=268435456
with zipfile.ZipFile(target) as z:
    assert z.testzip() is None
    assert 'assets/live_update/UpdateCenter.gdc' in z.namelist()
print('EXACT_SIGNED_APK_RECONSTRUCTED',target.stat().st_size,sha(target))
