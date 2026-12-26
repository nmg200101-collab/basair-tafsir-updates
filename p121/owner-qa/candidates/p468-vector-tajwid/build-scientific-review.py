"""Offline reproducible source-only scientific review handoff. Never transfer automatically."""
from pathlib import Path
import hashlib,json,struct,csv,zipfile
ROOT=Path(__file__).resolve().parent;BASE=ROOT/'corpus604';DATA=BASE/'data'
def sha(b):return hashlib.sha256(b).hexdigest()
def main():
 qtd=(DATA/'dar-al-maarifa.qtd').read_bytes()
 assert sha(qtd)=='3ecb55d1075179fcbfac7dca82b768ef4505c038b87ba88fb63187cf82adbebc'
 cls,ns,nr,hl=struct.unpack_from('<BHII',qtd,5)
 header=json.loads(qtd[16:16+hl]);at=16+hl
 colors=struct.unpack_from('<'+'I'*cls,qtd,at);at+=cls*4
 counts=struct.unpack_from('<'+'H'*ns,qtd,at);at=(at+ns*2+3)&~3
 starts=struct.unpack_from('<'+'I'*(sum(counts)+1),qtd,at);at+=(sum(counts)+1)*4
 assert nr==62490 and sum(counts)==6236 and starts[-1]==nr and at+nr*4==len(qtd)
 source={};ai=0
 for sn,ct in enumerate(counts,1):
  for an in range(1,ct+1):
   for i in range(starts[ai],starts[ai+1]):
    w,first,last,cl=qtd[at+4*i:at+4*i+4]
    source.setdefault(f'{sn}:{an}:{w}',[]).append((first,last,cl&127,bool(cl&128)))
   ai+=1
 gate=json.loads((BASE/'all-qtd-source-audit.json').read_text())['report']
 assert gate['verifiedWholeCut']==251 and not gate['errors'] and gate['memberMismatch']==gate['unknownBodyRecord']==0
 flagged=[r for r in json.loads((BASE/'qa604-receipt.json').read_text())['review'] if r['type']=='Allah-ligature-specialist']
 assert len(flagged)==2557
 items=[];cached={}
 for r in flagged:
  k,n=r['key'],r['page']
  if n not in cached:cached[n]=(json.loads((DATA/f'{n:03}.words.json').read_text()),json.loads((DATA/f'{n:03}.canonical.json').read_text())['words'])
  forms,canonical=cached[n];qpc=forms[k]['qpc'];rr=[]
  for a,z,c,marks in source.get(k,[]):
   assert z<len(qpc);cl=header['classes'][c]
   rr.append({'first':a,'last':z,'chars':qpc[a:z+1],'classId':cl['id'],'arabic':cl['label']['ar'],'rgba':'#'+format(colors[c],'08x'),'marksOnly':marks})
  items.append({'page':n,'ayah':':'.join(k.split(':')[:2]),'wordKey':k,'canonical':canonical[k],'sourceQpc':qpc,'sourceRecords':rr,'priority':'1-تحقق من اللون' if rr else '2-تحقق من عدم وجود لون','status':'مراجعة علمية بشرية لم تتم'})
 items.sort(key=lambda x:(not bool(x['sourceRecords']),x['page'],tuple(map(int,x['wordKey'].split(':')))))
 assert sum(bool(x['sourceRecords']) for x in items)==402 and sum(len(x['sourceRecords']) for x in items)==432
 output=BASE/'P469-SCIENTIFIC-REVIEW';output.mkdir(exist_ok=True)
 with (output/'allah-review-2557.csv').open('w',encoding='utf-8-sig',newline='') as f:
  w=csv.writer(f);w.writerow(['الأولوية','الصفحة المتجهية','السورة:الآية','معرّف الكلمة','النص المعتمد في التطبيق','صيغة QPC في المصدر','سجلات التلوين: الحروف، الفئة، اللون، مواضع Unicode','حكم المراجع','ملاحظات المراجع'])
  for x in items:
   note=' | '.join(f"{v['chars']} · {v['arabic']} ({v['classId']}) · {v['rgba']} · {v['first']}–{v['last']}" for v in x['sourceRecords']) or 'لا سجل تلوين في مصدر Dar al-Maʿrifa المحدد'
   w.writerow([x['priority'],x['page'],x['ayah'],x['wordKey'],x['canonical'],x['sourceQpc'],note,'',''])
 (output/'allah-review-2557.json').write_text(json.dumps(items,ensure_ascii=False,indent=2))
 (output/'machine-gate.json').write_text(json.dumps(gate,ensure_ascii=False,indent=2))
 (output/'README-ar.md').write_text('''# تكليف مراجعة علمية — مصحف بصائر المتجهي P469
هذه حزمة فحص علمي وليس إصداراً معتمداً. يبدأ المراجع بـ402 كلمة ذات 432 سجل لون صريح، ثم 2155 كلمة دون سجل لون في نظام دار المعرفة المحدد. عدم التلوين ليس خطأً تلقائياً؛ يراجع المراجع وفق أصل الطبعة المطبوع الموثوق. يدوّن حكمه والمراجع والملاحظة في الحقول الفارغة، ويشير إلى أي خلاف أو حاجة لفحص إضافي. لا تضاف ألوان بالتخمين. تستقل مراجعة باقي أحكام التجويد عن هذه القائمة. لا اعتماد أو نشر قبل المراجعة العلمية واختبار التطبيق الفعلي.
المصدر: Quran.ws QVP/QVL v0.9.0، مصحف المدينة حفص 1441H وDigitalKhatt؛ Dar al-Ma'rifa QTD1 v0.3.0. https://cdn.quran.ws/qvp/v0.9.0/manifest.json ؛ https://cdn.quran.ws/tajweed/v0.3.0/manifest.json ؛ https://cdn.quran.ws/tajweed/v0.3.0/dar-al-maarifa.qtd
SHA256: QTD 3ecb55d1075179fcbfac7dca82b768ef4505c038b87ba88fb63187cf82adbebc؛ QVP manifest 35608350a4052375da0fa59557ef35a64b3cc4656f2251069be4864852cef3aa.
الفحص التقني 62,490 سجلًا، 415,974 موضع حرف، 513,566 عضو مسار، 251 مسار تجميع قطع حروف مطابق، صفر اختلاف تقني. يثبت تنفيذ المصدر لا صحته العلمية.
''',encoding='utf-8')
 dest=BASE/'P469-SCIENTIFIC-REVIEW-ONLY-rebuilt.zip'
 with zipfile.ZipFile(dest,'w',compression=zipfile.ZIP_DEFLATED) as z:
  for f in sorted(output.iterdir()):
   info=zipfile.ZipInfo(f.name,date_time=(2026,12,27,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED
   z.writestr(info,f.read_bytes())
 print('private local review rows',len(items),'zip bytes',dest.stat().st_size,'sha256',sha(dest.read_bytes()))
if __name__=='__main__':main()
