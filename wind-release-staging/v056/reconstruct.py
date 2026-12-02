from pathlib import Path
import hashlib,json,subprocess,zipfile
r=Path(__file__).resolve().parent
work=Path('out-v056');work.mkdir(exist_ok=True)
base=work/'base.apk'; target=work/'WindErosion_0.56.apk'
sha=lambda p:hashlib.file_digest(p.open('rb'),'sha256').hexdigest()
oldsha='f2bc6b86cd651351ef07e44dfdeaa73395b85111fc40e617ef07c2174ca1162b'
newsha='3ca7c2e7e2041c2c826e31d00b1f65d6a9e230fb76c24d1a73571ae01636c1c6'
url='https://github.com/xinminyu168-spec/blender-cycles-render/releases/download/wind-v055-update-center/WindErosion_0.55.apk'
subprocess.run(['curl','-fL','--retry','3','--connect-timeout','20','--max-time','300',url,'-o',str(base)],check=True)
assert base.stat().st_size==268306011 and sha(base)==oldsha
p=r/'release_patch.zip'
assert p.stat().st_size==181593 and sha(p)=='33cc1e7c70d460a8f887e9ba82577d4bbed9587846d1938530478c58c0e5ba76'
with zipfile.ZipFile(p) as z:
    assert z.testzip() is None
    m=json.loads(z.read('patch.json')); literal=z.read('literal.bin')
    assert m['base_sha256']==oldsha and m['target_sha256']==newsha and m['target_bytes']==268306008
    with base.open('rb') as b,target.open('wb') as out:
        for kind,pos,n in m['operations']:
            assert isinstance(pos,int) and isinstance(n,int) and pos>=0 and n>=0
            if kind=='base':
                assert pos+n<=base.stat().st_size
                b.seek(pos)
                while n:
                    data=b.read(min(n,1048576)); assert data
                    out.write(data); n-=len(data)
            else:
                assert kind=='literal' and pos+n<=len(literal)
                out.write(literal[pos:pos+n])
assert target.stat().st_size==268306008 and target.stat().st_size<=268435456 and sha(target)==newsha
with zipfile.ZipFile(target) as z:
    assert z.testzip() is None
    for name in ['assets/main.gdc','assets/scene_library.gdc','assets/live_update/UpdateCenter.gdc']:
        assert name in z.namelist(),name
print('EXACT_SIGNED_APK_RECONSTRUCTED',target.stat().st_size,sha(target))
