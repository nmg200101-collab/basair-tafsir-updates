# P439 Tafsir reader visual continuity — local QA receipt

## Scope and source
Actual V719 Android WebView assets (fixture), factory OTA292 upgraded through the existing signed universal OTA updater to live OTA297. Live manifest SHA-256 7b847fa7f1a25e2c83d979a8adc322d64a2b436433dd126c471d3a31a7bb184e; all 138 referenced asset paths checked for byte length and SHA-256. No changes to Tilawa, Quran content, concise text, audio providers or trust keys in this candidate.

The screenshot (Al-Baqarah 203/204) matched this old-reader race: P436 narrator called mount with a 95ms timeout, P177 dock scheduled an animation frame, then P436 modern strip scheduled another animation frame. Only an already fully mounted row hid its old note chip. P177 also kept unrelated new rows pending if any narrator was running. Reproduced exact baseline on actual reader via next-ayah route: 6 sampled frames, 4 missing modern strips, 3 showing an old note; last old-note frame measured at +539ms in final-run baseline (+595ms in initial replicate). The device speed is not inferred from headless frame timing.

## Files — exact final results
- `modules/tafsir/p436/p436-narrator-layout.js` → `modules/tafsir/p439/p439-narrator-layout.js`, size 62067, SHA 867d364a4081b506e5a3234364c81e0a0cf32e88710bbc218a952330052192f2
- `modules/tafsir/p437/p437-reader-layout.js` → `modules/tafsir/p439/p439-reader-layout.js`, size 11456, SHA 1a3390536e2d3e1e784f8e11a0852312363858646c92e2009b024260519b1cd6
- `modules/tafsir/p437/p437-tafsir-ui.css` → `modules/tafsir/p439/p439-tafsir-ui.css`, size 18707, SHA 5d34f8ecd133a888799a783f6119028fc0bf001a832f6a8a5a5ac943fabcc089
- Required compatible P439 Back-owner UI JS (separate owner), hash 5cd5298499beaa25c2b30ad11ef1ff7c403792cc5c313e7d18ab704ee14611f8; exposes `mountRowsNow(rows)`, sets marker only when both narrator + dock synchronous APIs available. P439 Back coordinator 8a13b6543d2f3814674a5aeb6e65cb1fea6dfc0a03889bdafa29cbe933f20a4e in tested combined candidate.
- P438 source/expanded/package code unchanged from prior verified candidate, tested in same local harness.

Mount now synchronizes original mic, dock and five modern actions through a coalesced microtask worklist limited to new/rebuilt rows. It retains original button node and handlers, and never moves an actively speaking mic. The old note and native toolbar nodes are narrowly hidden only once synchronous modern owners are available; native note invocation from More stays intact. Primary five tools are normalized before paint through existing native B259/R114 idempotent owner APIs, guarded on old/absent shape. No new Back owner or global polling introduced. No hide-all reader overlay or content loading gate.

## Results — R2
`PASS_MATRIX 12`, zero JS errors. 46 relevant actual-reader animation frames:
- Reader entry via actual index: 8, no flashes
- Baqarah 203 → 204 actual next: 8, no flashes
- Seven rapid extra appends through 211: 7, no flashes; 9 distinct articles, exactly one working strip each
- Actual reader selector switched to hash-verified Muyassar: 10, no flashes
- External next: 7, no flashes
- Dark theme next: 6, no flashes
- All zero old visible notes, missing/broken 5-button strip, or primary count other than 5.
- Real More→Note→native Back closed the editor and retained actual reader. 
- Muyassar authentic source package 002 fetched from existing pinned user repo commit and matched SHA eafb2c00b1fd57f4d7b411623715804b2ed53fb62e1e77695c0487e13efe4a3c; direct original JSON import returned imported=1, ayah204 exact display text matched pinned source. This local input is not an output update asset.
- Frozen Tilawa version410 96 file digest db3ac61e73751bf91b2b48d6661667243f9652376a159cd0afd608028f79f2e4 and original concise content 114 object digest 529bdbc58139c13c32dbaefc46fbf0c4bbed07ff36c1060856ed7124545153bb unchanged.

Durable test harness `qa/stability.cjs`, hash 81d219ea43fa6661e3f8b2f15bb41397c3d4be744597b9116ba40786f6c17285. Log `qa/stability-r2.log`, SHA 69da95ca753a7f3b375941c05b4ae901629664b1901b74929aaea5d58f0d7de2. Frame JSON files in same directory. Candidate code locally injected into verified test IDB only, not signed as a new OTA here; no physical Android touch/mic audio/output measured or claimed. Formal combined signed release requires parent integration test and protection approval for separate shared/prep changes. 
