# P437 reader candidate verification

Base: exact OTA296 main d22ad262651a973f0efe383279331335995cfe8b, all 96 Tilawa and 39 Tafsir descriptors/hash-verified against the signed manifest. Only four replacement Tafsir scripts in this candidate, no release/signing changes.

- Legacy manual STEP5 next-verse loader used the previously selected ayah for external-source getPack and could remain stuck after a network stall. P437 builds the canonical next row immediately, preserves source, prefetches exactly one ahead using the existing per-ayah B258 API, awaits authentic source record, serializes same-surah cache writes, retains retry and truthful missing state; no substitution. Scroll uses genuine fresh gesture (touch/wheel/keyboard), explicit Next tap remains stable; no automatic Follow or audio logic rewrites.
- P177 external row uses B258 wrapper DIV around Qur'an line; support that native structure without replacing or synthesizing the narrator. P436 upper and per-ayah controls remain distinct, and lower More retains note/copy/export/compare only.
- Context and standalone grammar use a navigation stack, preserve index query, exact clicked ayah geometry; native Back and P06 history route use one scoped guard and restore the prior owner. Underlying reader sentinel and scroll range are not mutated while covered by grammar. Native duplicate events suppressed for 330ms. New brightness dialog close selector is explicitly supported.

Local V719 browser QA, actual app entry and exact OTA assets; physical Android not exercised. Logs retain earlier failed iterations rather than hide them; R2/R3 earlier tests established Basair continuity, authenticated-source retry/no substitution, source switching, completion end, sequential native duplicate handling, and authentic delayed text. Final focused context R2 log PASS measured scroll 1152→1152 and ayah top −254.8125→−254.8125, document height 1952→1952, after four native Back actions. Slow pinned source test in targeted log PASS, but its earlier context check failed and is superseded by final context R2. Initial wrong test selector was corrected. The delayed QuranEnc response is an actual immutable pinned Muyassar 001 fixture (SHA256 1e4eb0f72facbf950b0c180cacd662ce517fcc194f6465afe5375633eb6fecdf) replayed by local test, not a live network claim. Test source fixture can be restored from https://raw.githubusercontent.com/nmg200101-collab/basair-tafsir-updates/1b623ccb4e5686a2797361ec1152a1d1434aae50/public-assets/tafsir-muyassar/v1/surahs/001.json .

Runtime replacements, original ordering preserved:
- p168-tafsir-single-follow-runtime.js → p437/p437-manual-feed.js
- p177-tafsir-reader-final.js → p437/p437-reader-layout.js
- p436/p436-grammar.js → p437/p437-grammar.js
- p436/p436-tafsir-ui.js → p437/p437-tafsir-ui.js

This is a QA candidate only; final integrated signed OTA and physical acceptance are parent-owned.
