"""Non-publishing syntax and assembly check for one trusted game copy or a public PR.
No project modules are imported. Only previously reviewed builders run. Node only parses JS."""
import argparse,hashlib,json,os,re,shutil,subprocess,sys,tempfile,zipfile
from pathlib import Path
BUILDERS={
    'ado':'e620440bf253cb15dd175d859e186641160f33b2beaa71db17c6e250f927fd59',
    'cor':'c6bf17c4fcbf1f4fe6fb2147942cfb801e6b79072a0a0a682963063261640f31',
    'dtt':'2214e2ae19ee687d65ef1dc963d5bb20ea58e513bf2b8707125c8a9f3213c2ef',
    'edl':'a5d58eefd9b02034dae5c584acead5c9fcb632bd0240596442f7eb5a9632a1b4'}
def require(cond,reason):
    if not cond:raise ValueError(reason)
def sha(p):
    with p.open('rb') as f:
        h=hashlib.sha256()
        for c in iter(lambda:f.read(1024*1024),b''):h.update(c)
    return h.hexdigest()
def clean_env():
    return {k:os.environ[k] for k in ['PATH','SYSTEMROOT','WINDIR','PATHEXT','TMPDIR','TEMP','TMP','LANG'] if k in os.environ}
def tools():
    py=sys.version_info[:3]
    node=subprocess.check_output(['node','--version'],env=clean_env(),timeout=6,stderr=subprocess.DEVNULL).decode().strip()
    require(py[:2]==(3,12) and re.fullmatch(r'v(22|24)\.\d+\.\d+',node),'runtime_review')
    return {'python':'.'.join(map(str,py)),'node':node}
def preflight(root,g):
    r=root/'games'/g
    for item in [root/'games',r,r/'src',r/'build.py',r/'manifest.json',r/'index.html']:
        require(not item.is_symlink() and item.exists(),'path')
    require(sha(r/'build.py')==BUILDERS[g],'builder_review')
    require((r/'manifest.json').stat().st_size<1024**2,'manifest_size')
    m=json.loads((r/'manifest.json').read_bytes())
    key='baseline_' if g=='ado' else ''
    require((r/'index.html').stat().st_size==m[key+'bytes'] and sha(r/'index.html')==m[key+'sha256'],'legacy_pin')
    total=0
    files=0
    inflated=0
    for f in (r/'src').rglob('*'):
        require(not f.is_symlink(),'link')
        if f.is_dir():continue
        require(f.is_file(),'special')
        total+=f.stat().st_size;files+=1
        require(total<=512*1024**2 and files<=6000,'size')
        if g=='dtt' and f.suffix=='.zip':
            with zipfile.ZipFile(f) as z:
                inflated+=sum(t.file_size for t in z.infolist())
                require(inflated<=256*1024**2,'archive')
    if g=='ado':
        for field,suffix in [('scripts','.js'),('styles','.css')]:
            values=m[field]
            require(type(values) is list and 0<len(values)<=1000 and len(set(values))==len(values),'manifest_list')
            for s in values:
                require(re.fullmatch(r'src/(?:[A-Za-z0-9_-]+/)*[A-Za-z0-9_.-]+',s) and s.endswith(suffix) and (r/s).is_file(),'manifest_path')
    return m[key+'sha256']
def build(root,g,copy_to=None):
    baseline=preflight(root,g)
    r=root/'games'/g
    with tempfile.TemporaryDirectory() as tmp:
        target=Path(tmp)/g;target.mkdir()
        for n in ('build.py','manifest.json'):shutil.copyfile(r/n,target/n)
        shutil.copytree(r/'src',target/'src',symlinks=True)
        require(not any(x.is_symlink() for x in target.rglob('*')) and sha(target/'build.py')==BUILDERS[g],'changed')
        env=clean_env();env.update({'HOME':tmp,'TMPDIR':tmp,'TEMP':tmp,'TMP':tmp})
        res=subprocess.run([sys.executable,'-I','-B',str(target/'build.py'),'--check-js'],cwd=target,
            stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,env=env,timeout=105)
        built=target/'dist/index.html'
        require(res.returncode==0 and built.is_file() and built.stat().st_size>1000,'build_or_js')
        digest=sha(built)
        if copy_to:
            require(not copy_to.resolve().is_relative_to(root.resolve()),'outside_only')
            with built.open('rb') as f,copy_to.open('xb') as out:shutil.copyfileobj(f,out)
            require(sha(copy_to)==digest,'copy')
        return {'game':g,'legacy':baseline,'built':digest,'bytes':built.stat().st_size,'build_js':'PASS'}
def main():
    p=argparse.ArgumentParser()
    p.add_argument('root',type=Path)
    p.add_argument('game',choices=list(BUILDERS)+['all'])
    p.add_argument('--output',type=Path,help='new standalone file outside the project, single-game mode')
    p.add_argument('--public',action='store_true')
    a=p.parse_args()
    if a.output and (a.game=='all' or a.public):return 2
    v=tools()
    rows=[]
    for g in (BUILDERS if a.game=='all' else [a.game]):
        try:rows.append(build(a.root.resolve(),g,a.output))
        except Exception as e:
            print(g,'BLOCKED' if a.public else str(e) if type(e)==ValueError and re.fullmatch('[a-z_]+',str(e)) else 'ERROR')
            return 1
    print('ASSEMBLY_AND_SYNTAX_OK' if a.public else json.dumps({'runtime':v,'checks':rows}))
    return 0
if __name__=='__main__':
    try:sys.exit(main())
    except Exception:print('ENVIRONMENT_OR_INPUT_BLOCKED');sys.exit(2)

# Temporary mismatch fixture for the PR checksum gate. No game changes.
