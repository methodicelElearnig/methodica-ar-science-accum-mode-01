# Shipped bytes by file type at a git ref: python docs-and-tools/size-by-type.py <ref>. Not shipped. Copied from methodica-math-central-tendency-01 (20.12.26), retargeted.
import subprocess,collections,sys,re
ref=sys.argv[1] if len(sys.argv)>1 else 'HEAD'
out=subprocess.run(['git','ls-tree','-r','-l',ref],capture_output=True,text=True).stdout
c=collections.Counter();b=collections.Counter();n=s=0
for line in out.splitlines():
    meta,path=line.split('\t',1); size=int(meta.split()[3])
    if not re.match(r'(methodica-science-accum-mode-01-0\d|unit-assets|unit-css|unit-js)/',path): continue
    ext=path.rsplit('.',1)[-1].lower(); n+=1;s+=size;c[ext]+=1;b[ext]+=size
print(f'shipped {n} files {s:,} bytes ({s/1e6:.2f} MB)')
for e in sorted(c): print(f'  {e:6} {c[e]:3} {b[e]:>12,}')
