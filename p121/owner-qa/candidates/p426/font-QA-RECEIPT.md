# P426 automatic typography restoration — local receipt

Base live repository: nmg200101-collab/basair-tafsir-updates, main cf615da71405da0b827a0f5ee1d1e5090a9905c2 (OTA285). Original signed factory V717 APK SHA256 c45dce71a83fa9d00e980a03b102c0763214f76d9586af14be96385dafd9980e, embedded OTA284. Previous actual module P424.1 SHA256 8003966c9017e0617b6211413dfe81a55c3057e678eb692dea213da093ce9b61; P425.1 live module SHA256 f97d3958cee6c7ffd97a8c1bbdc8a1b3786a72dc096c1db56378cac0cca858e2. Candidate immutable p426/p423-page-layout.js SHA256 e01a871b80fae5efd0b61a00d31cefff56bd0b7a5dff97870d24996d021bad2b, remote Git blob 52d47949c84adf5e448a4db26c085024f49a0350, commit 09d10aff26190f8f082df5650c01c5c53913e8eb on prep/basair-p426-stable-font-layout-20261224. No native/core, canonical Quran text, original print, audio or orientation edits. No sign or publish.

## Diagnosis and repair
Physical user screenshot library image libfile_e1ca8b5cb2c0819199ed094fc07990e8 shows page 3 Arabic text in distinctly narrow centered rows inside the frame. P425 forced an alias ahead of selected face and imposed a low global density ceiling plus maxGap .52em; all three narrowed rows. P426 restores exact P424 font stack ordering and bounded natural line justification, with larger whole-page fit using verified P425 glyph-ink bounds, real gutter and per-row gap backoff. Signed Noto Naskh remains ordinary fallback where the selected face is unavailable; verified whole-word guard retained for risky Quran combining annotations on alternate faces. No glyph stretching, rewriting, reflow, word omission, or fake font-family claims. Text rectangle and 15 row baselines fixed. Dense pages may use a smaller uniform type size to stay inside the frame; P426 does not claim pixel-identical type-size across unequal-content pages. Local platform has Noto Naskh, Noto Kufi, Noto Sans, DejaVu and Noto Nastaliq, not separately installed Aref Ruqah or Amiri. Native selection order preserved; physical Android acceptance pending.

## Actual signed factory reader tests
Test-only isolated IndexedDB substitution of exact module bytes into V717, actual app startup and actual openPage/B327 reader entry, not synthetic HTML alone; 369x730 logical viewport DPR2.625, landscape 820x380. Old P424, current P425 and final P426 each tested pages 3,85,86 using all 5 selectable automatic font keys (digital, amiri, ruqaa, uthmani, kufi), plus actual 85/86 landscape in digital. All 15 final portrait tests and two landscape leaves verified safe ink and exact counts. Page 3: 15 rows, 127 words, 11 badges; p85: 15 rows, 136 words, 7 badges; p86: 15 rows, 139 words, 7 badges.

Minimum line fill (actual Naskh/Ruqah selected keys; local fallback may be same signed Naskh due unavailable native Ruqah):
- page3 old .895 / OTA285 .753 / P426 .935.
- page85 old .862 / OTA285 .708 / P426 .951.
- page86 old .846 / OTA285 .728 / P426 .882.
- landscape p85 old .824 / OTA285 .689 / P426 .948; p86 old .824 / OTA285 .712 / P426 .915.
P426 same font-family order as P424, no forced alias ahead of selected family. Old larger spaces/upper header gap visibly reviewed; final text larger, more regular, closer to framed book layout without old edge clipping. Right floating portrait tools outside scope; actual integrated orientation module to be checked separately.
Logs: old-retry.log, current.log, new-final.log, compare.cjs.
02beb0e723db71bf1bd5a035d23a0d5dd9a66341f19eaf3a67f14363651a7c9c  p426-fonts/old-digital-3.png
83c1eccbb2b06d1cd61004d377730b6266f5e4810f58b3e215880e52c11b6708  p426-fonts/old-ruqaa-3.png
1760811c1e46d75005f043b34b38cac50ff9d070029b5c6aeb24dfb2c5b390e6  p426-fonts/current-digital-3.png
44edef493218ec264b38a84fbae8f14406b43e8bc65b1bb472556aeda6f66fd7  p426-fonts/current-ruqaa-3.png
6fed9e0485cb22c62b66a096ac3fc09116b13e69804eaf8d1e3935ba375f14da  p426-fonts/new-digital-3.png
9144bd1e3b4211597ea86857c54f924a67a456b2f55bdc0d60d2ed0bf2e2f3b6  p426-fonts/new-ruqaa-3.png
924c5fca5a04a293435c367799ab9996b4fee531c38e32a64bee1534640fc8c0  p426-fonts/old-landscape85-86.png
126ce96fe22bdef66fb1679d16971bd02021801692afd00808ac1c50a4d1e8f7  p426-fonts/current-landscape85-86.png
3f60fa2700fcbad813ee05e144db0e9ff1092bfc1e2955a3c830d216d644f281  p426-fonts/new-landscape85-86.png

## Final regression
- All 1,208/1,208 default digital canonical map checks passed (604×2), zero failures. Preserved 77,429 word nodes and 6,236 verse badges in each orientation (154,858 words, 12,472 badges total).
- Ordinary page uniform-font bounds portrait 12.606–17.266 CSSpx, landscape 6.829–9.614; special opening minima portrait 11.370, landscape 6.194. No glyph below the 2px hard rejection threshold. Density-based differences are disclosed (fixed geometry, page-uniform font, rather than one pixel size for all content).
- 420/420 representative alternate/narrow samples passed (28 maps × five font keys × three fixtures); after retaining the whole-word annotation guard, 336/336 alternate tests were rerun on the exact frozen file. Digital route unchanged by that guard.
- Actual landscape font switching across digital, Ruqah, Amiri, Uthmani and Kufi on the 85/86 spread passed all 10 leaf checks. Selected families preserved in computed stack; physical native font availability not claimed. Logs: landscape-fonts.log, final-alt.log, sample.log, corpus-final.log, corpus.json. 
- No release, signing or CI performed.
1f17e89cbecb4af8a4acc126261ca00bf0280d9d9437a5cba71ad248d4145c1e  p426-fonts/final-landscape-amiri-85-86.png
3f60fa2700fcbad813ee05e144db0e9ff1092bfc1e2955a3c830d216d644f281  p426-fonts/final-landscape-digital-85-86.png
b0257e7c51e2de88a9342ac385c6d123bc1c88fed0354e3e1df3506d9e82bdf6  p426-fonts/final-landscape-kufi-85-86.png
c2f83bd515f9d43eafad3946b4c0429a72b43f693dce3e8e5d93ac3a64ff0f7c  p426-fonts/final-landscape-ruqaa-85-86.png
532c8ac49d43853471b6d75546f6de0dd63434c2328be8321da8abc335f94221  p426-fonts/final-landscape-uthmani-85-86.png
