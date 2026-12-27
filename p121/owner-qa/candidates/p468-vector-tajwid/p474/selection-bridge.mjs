// All actions are keyed to canonical surah/ayah/word, never screen order or
// the other print's page number. A joined vector glyph may offer two exact
// canonical choices; implicit selection of either is forbidden.
export function wordChoices(map,words,index){
 const row=map?.map.get(index);if(!row)return [];
 const out=row.canonicalKeys.map(k=>{const [surah,ayah,wordIndex]=k.split(':').map(Number),word=words[k];
  if(![surah,ayah,wordIndex].every(Number.isSafeInteger)||surah<1||surah>114||ayah<1||wordIndex<1||wordIndex>128||typeof word!=='string'||!word.trim())throw Error('invalid canonical key');
  if(map.reverse.get(k)!==index||!map.canonAy.has(surah+':'+ayah))throw Error('canonical word mismatch');
  return Object.freeze({surah,ayah,wordIndex,word,canonicalKey:k,vectorKey:row.vectorKey});});
 if(out.some(q=>q.surah!==out[0].surah||q.ayah!==out[0].ayah))throw Error('cross-ayah word mismatch');return out;
}
export function verseFromDecoration(map,dec){const surah=Number(dec?.surah),ayah=Number(dec?.ayah);return map?.canonAy.has(surah+':'+ayah)&&surah>0&&ayah>0?Object.freeze({surah,ayah,wordIndex:0,word:''}):null}
export function hitVerse(page,map,hit){if(!hit||hit.decoration<0)return null;const dec=page.decorations[hit.decoration];if(!dec)return null;const mark=page.ayahMarks().find(m=>m.surah===dec.surah&&m.ayah===dec.ayah&&m.ornamentPath>=dec.firstPath&&m.ornamentPath<dec.firstPath+dec.nPaths);return mark?verseFromDecoration(map,dec):null}
export function meaningNode(d,q){if(!q?.wordIndex||!q.word)throw Error('word required');const n=d.createElement('span');n.className='quranWord';n.textContent=q.word;for(const [k,v] of Object.entries({'data-s':q.surah,'data-selectayah':q.ayah,'data-wordpos':q.wordIndex,'data-word':q.word}))n.setAttribute(k,String(v));return n}
export function currentTafsirOwner(w){const api=w.__BASAIR_P436_SOURCE__;const type=api?.status?.().selected;if(typeof api?.openSource!=='function'||typeof type!=='string'||!api.hasSource?.(type))return null;return {type,open:(q)=>api.openSource(q.surah,q.ayah,type)}}
export function createSelectionEpoch(){let seq=0;return {next(){const n=++seq;return ()=>seq===n},cancel(){++seq}}}
