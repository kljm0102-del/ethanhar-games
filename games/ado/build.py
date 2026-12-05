"""Reassemble the legacy inline runtime without changing scope or CSS cascade."""
from pathlib import Path
import argparse, hashlib, json, re, subprocess, tempfile
ROOT=Path(__file__).resolve().parent

def build():
    manifest=json.loads((ROOT/'manifest.json').read_text(encoding='utf-8'))
    template=(ROOT/'src/index.template.html').read_bytes()
    js=b''.join((ROOT/p).read_bytes() for p in manifest['scripts'])
    replacements={f'@@ADO_STYLE_{i:02d}@@'.encode():(ROOT/p).read_bytes() for i,p in enumerate(manifest['styles'])}
    replacements[b'@@ADO_SCRIPT@@']=js
    for token in replacements:
        if template.count(token)!=1: raise ValueError(f'Invalid placeholder: {token!r}')
    output=re.sub(rb'@@ADO_(?:STYLE_\d{2}|SCRIPT)@@',lambda m:replacements[m.group()],template)
    return output,js,manifest

def main():
    parser=argparse.ArgumentParser(); parser.add_argument('--output',default='dist/index.html'); parser.add_argument('--check-baseline',action='store_true'); parser.add_argument('--check-js',action='store_true'); args=parser.parse_args()
    output,js,manifest=build(); digest=hashlib.sha256(output).hexdigest()
    if args.check_baseline and (digest!=manifest['baseline_sha256'] or len(output)!=manifest['baseline_bytes']): raise SystemExit('Baseline mismatch')
    if args.check_js:
        with tempfile.TemporaryDirectory() as d:
            p=Path(d)/'bundle.js';p.write_bytes(js);subprocess.run(['node','--check',str(p)],check=True)
    path=ROOT/args.output;path.parent.mkdir(parents=True,exist_ok=True);path.write_bytes(output)
    print(f'{path}: {len(output)} bytes, SHA-256 {digest}')
if __name__=='__main__':main()
