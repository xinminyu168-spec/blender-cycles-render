"""P24 resumable 720p production. Only verified checkpoint artifacts count.
No credentials are stored; GitHub's short-lived job token is supplied at runtime.
"""
import os,sys,json,re,struct,zipfile,hashlib,urllib.request,time
from pathlib import Path
REPO=os.environ['GITHUB_REPOSITORY']
TOKEN=os.environ['GH_TOKEN']
API=os.environ.get('GITHUB_API_URL','https://api.github.com')
FINAL='P24-P22-720p-complete-300-v1'
def request(path,method='GET'):
    url=API+path
    for n in range(4):
        try:
            req=urllib.request.Request(url,method=method,headers={'Authorization':'Bearer '+TOKEN,'Accept':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'})
            return urllib.request.urlopen(req,timeout=90)
        except Exception:
            if n==3: raise
            time.sleep(2**n)
def api(path):
    with request(path) as r: return json.load(r)
def artifacts():
    result=[]
    for page in range(1,101):
        data=api(f'/repos/{REPO}/actions/artifacts?per_page=100&page={page}')['artifacts']
        result.extend(a for a in data if not a['expired'])
        if len(data)<100: return result
    raise RuntimeError('Artifact pagination limit exceeded')
def fetch(a,folder):
    folder.mkdir(parents=True,exist_ok=True)
    p=folder/(str(a['id'])+'.zip')
    if not p.exists():
        # Redirect may leave the API host; don't forward bearer credentials.
        class NoRedirect(urllib.request.HTTPRedirectHandler):
            def redirect_request(self,req,fp,code,msg,headers,newurl): return None
        import urllib.error
        url=API+f'/repos/{REPO}/actions/artifacts/{a["id"]}/zip'
        req=urllib.request.Request(url,headers={'Authorization':'Bearer '+TOKEN,'Accept':'application/vnd.github+json'})
        opener=urllib.request.build_opener(NoRedirect)
        for n in range(4):
            try:
                try: r=opener.open(req,timeout=90)
                except urllib.error.HTTPError as e:
                    if e.code not in (301,302,303,307,308): raise
                    target=e.headers['Location']
                    assert target.startswith('https://')
                    r=urllib.request.urlopen(target,timeout=90)
                with r, p.open('wb') as f:
                    while True:
                        b=r.read(1024*1024)
                        if not b: break
                        f.write(b)
                break
            except Exception:
                p.unlink(missing_ok=True)
                if n==3: raise
                time.sleep(2**n)
    d=a.get('digest')
    if d and d.startswith('sha256:'):
        assert hashlib.sha256(p.read_bytes()).hexdigest()==d[7:], f'Artifact digest mismatch {a["id"]}'
    return p
def png_valid(b):
    return len(b)>45 and b[:8]==bytes.fromhex('89504e470d0a1a0a') and struct.unpack('>II',b[16:24])==(1280,720) and b[24]==16 and b[25]==2 and b[-12:]==bytes.fromhex('0000000049454e44ae426082')
def catalog():
    arts=artifacts()
    final=next((a for a in arts if a['name']==FINAL),None)
    frames={}
    for a in arts:
        m=re.fullmatch(r'P24-P22-720p-frame-(\d+)-v1',a['name'])
        if m and 0<=int(m[1])<300:
            frames.setdefault(int(m[1]),a)
    byname={a['name']:a for a in reversed(arts)}
    old=byname.get('P24-draft-4-19-46142330132')
    if old and old['id']==15264097250:
        for f in range(20): frames.setdefault(f,old)
    else:
        old=byname.get('P24-draft-0-3-46135575102')
        if old and old['id']==15259368936:
            for f in range(4): frames.setdefault(f,old)
    # Legacy run currently working on 20-59. Never race its active segments.
    waiting=set()
    jobs=api(f'/repos/{REPO}/actions/runs/46151085621/jobs?per_page=100')['jobs']
    for a0,b0 in [(20,39),(40,59)]:
        name=f'P24-draft-{a0}-{b0}-46151085621'
        item=byname.get(name)
        job=next((j for j in jobs if j['name']==f'segment ({a0}, {b0})'),None)
        if job and job['status']!='completed':
            waiting.update(range(a0,b0+1)); continue
        if item and job and job['conclusion']=='success':
            for f in range(a0,b0+1): frames.setdefault(f,item)
        elif item:
            # Salvage completed PNGs from a partially failed legacy job.
            zpath=fetch(item,Path('legacy-scan'))
            with zipfile.ZipFile(zpath) as z:
                for member in z.infolist():
                    m=re.fullmatch(r'frame_(\d{4})\.png',Path(member.filename).name)
                    if m and a0<=int(m[1])<=b0 and png_valid(z.read(member)):
                        frames.setdefault(int(m[1]),item)
            zpath.unlink(missing_ok=True)
    return final,frames,waiting
def plan():
    final,frames,waiting=catalog()
    missing=[f for f in range(300) if f not in frames and f not in waiting]
    # At most 48 small jobs per run. Each frame has its own checkpoint.
    groups=[missing[i:i+5] for i in range(0,min(len(missing),240),5)] if not final else []
    matrix={'include':[dict(zip(('f0','f1','f2','f3','f4'),g+[-1]*(5-len(g)))) for g in groups]}
    print(json.dumps(dict(verified=len(frames),legacy_pending=len(waiting),remaining=len(missing),jobs=len(groups),final_exists=bool(final)),indent=2))
    with open(os.environ['GITHUB_OUTPUT'],'a') as f:
        f.write('matrix='+json.dumps(matrix,separators=(',',':'))+'\n')
        f.write('has_work='+('true' if groups else 'false')+'\n')
        f.write('final_exists='+('true' if final else 'false')+'\n')
def collect():
    final,frames,waiting=catalog()
    if final or len(frames)!=300:
        print(f'No assembly: final={bool(final)}, available={len(frames)}, pending={len(waiting)}')
        with open(os.environ['GITHUB_OUTPUT'],'a') as f:f.write('ready=false\n')
        return
    out=Path('frames');out.mkdir(exist_ok=True)
    groups={}
    for f,a in frames.items(): groups.setdefault(a['id'],(a,[]))[1].append(f)
    for a,fs in groups.values():
        p=fetch(a,Path('downloads'))
        with zipfile.ZipFile(p) as z:
            members={Path(m.filename).name:m for m in z.infolist()}
            for f in fs:
                name=f'frame_{f:04d}.png'
                b=z.read(members[name])
                assert png_valid(b),f'Invalid PNG {name}'
                (out/name).write_bytes(b)
        p.unlink()
    assert sorted(f.name for f in out.glob('*.png'))==[f'frame_{f:04d}.png' for f in range(300)]
    with open(os.environ['GITHUB_OUTPUT'],'a') as f:f.write('ready=true\n')
    print('300 verified native 720p frames assembled')
if __name__=='__main__':
    {'plan':plan,'collect':collect}[sys.argv[1]]()
