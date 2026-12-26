"""Local recovery after reset; verified upstream downloads in bounded checkpoint batches."""
from pathlib import Path
import prepare604 as p, json,tarfile,io,subprocess,zipfile
C,D=p.OUT,p.DATA
def main():
 m=json.loads((C/'qvp.manifest.json').read_bytes());t=json.loads((C/'qtd.manifest.json').read_bytes());assert p.sha((C/'qvp.manifest.json').read_bytes())==p.SHA_QVP and p.sha((C/'qtd.manifest.json').read_bytes())==p.SHA_QTD
 files={r['name']:r for r in m['files']+t['files']}
 b=(C/'hafs-kfgqpc.tar.br').read_bytes();assert len(b)==28714229 and p.sha(b)==p.SHA_BUNDLE
 raw=subprocess.run(['node','-e',"process.stdin.pipe(require('zlib').createBrotliDecompress()).pipe(process.stdout)"],input=b,stdout=subprocess.PIPE,check=True).stdout;assert len(raw)==101365760 and p.sha(raw)==p.SHA_TAR
 with tarfile.open(fileobj=io.BytesIO(raw)) as a:
  for f in a:
   n=f.name.removeprefix('./')
   if n=='NOTICE.txt' or __import__('re').fullmatch('[0-9]{3}\\.(qvp|words\\.json)',n):
    b=a.extractfile(f).read();r=files[n];assert len(b)==r['bytes'] and p.sha(b)==r['sha256'];(D/n).write_bytes(b)
 r=files['dar-al-maarifa.qtd'];p.exact(D/r['name'],p.QTD+r['name'],r['sha256'],r['bytes'])
 import canonical604
 canonical604.main()
 for start in range(1,605,100):
  end=min(start+99,604);names=[f'{n:03}.qvl' for n in range(start,end+1)]
  cfg=C/f'curl-{start}.cfg';missing=[n for n in names if not (D/n).exists() or p.sha((D/n).read_bytes())!=files[n]['sha256']]
  lines=[]
  for n in missing:lines.extend([f'url = "{p.QVP+n}"',f'output = "{D/n}.part"'])
  cfg.write_text('\n'.join(lines)+'\n')
  if missing:
   proc=subprocess.run(['curl','--parallel','--parallel-immediate','--parallel-max','6','--fail','--location','--silent','--show-error','--retry','2','--max-time','90','--config',str(cfg)])
   for n in missing:
    part=(D/n).with_suffix('.qvl.part');r=files[n]
    if part.exists() and p.sha(part.read_bytes())==r['sha256'] and part.stat().st_size==r['bytes']:part.replace(D/n)
    else:p.exact(D/n,p.QVP+n,r['sha256'],r['bytes'])
  archive=C/f'P469-QVL-{start:03}-{end:03}-VERIFIED.zip'
  with zipfile.ZipFile(archive,'w',compression=zipfile.ZIP_DEFLATED) as z:
   for n in names:
    b=(D/n).read_bytes();assert p.sha(b)==files[n]['sha256'] and len(b)==files[n]['bytes'];z.writestr(n,b)
  print('CHECKPOINT',start,end,archive.stat().st_size,p.sha(archive.read_bytes()),flush=True)
 print('ALL 604 QVL VERIFIED',flush=True)
if __name__=='__main__':main()
