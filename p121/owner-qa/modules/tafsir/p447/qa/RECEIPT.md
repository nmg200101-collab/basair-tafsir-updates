# P447 Tafsir library / selected-source reader acceptance

Source-only branch, no production publication or signing. Actual V720 APK (SHA256 63d08e49e09b2a63e586a47c22882ae5cd3b7a02f3223e70641568b4b7099e60), factory OTA300 activated and settled, genuine signed OTA303 manifest then installed and activated by real app module loader. Local candidate asset substitution only in the test browser's IndexedDB; no change to protected modules.

## Replacements at same manifest order
- modules/tafsir/p446/p446-source.js → modules/tafsir/p447/p447-source.js, SHA256 cbc4c031e149124b9562b590b27c9c72d3772f86ab43459a58bf9ba21a85025e
- modules/tafsir/p446/p446-tafsir-packages.js → modules/tafsir/p447/p447-tafsir-packages.js, SHA256 df42ae8c36560a10b8c85daeb3ac103922716b660bbc743df4833d73a3dd0555
- modules/tafsir/p446/p446-tafsir-packages.css → modules/tafsir/p447/p447-tafsir-packages.css, SHA256 dd10240724e42e8cebcd66ee8cd46d672213edb3bdcdb96f08230673ae925eb5

Exact engine dependency tested: modules/tafsir/p447/p447-reference-content.js 214a1b78f95a7b4bdb37b7ea553d1636097b2ebe59192653d64cb4b656190c2b.

## Actual final fixture R3: 12/12, zero JS errors
Signed V720→OTA303 acceptance and commit. Final candidate exact module load. Real signed rev2 catalog seven approved books. At 360px and 390px, both normal and 125% font, no document or library overflow. Concise/Expanded cards 119/133px at normal, 133/150px at 125%; exactly one visible progress line each, details collapsed. Night and reader screenshots inspected. Browsing library does not initiate a reference bundle transfer. Zubda selectable honest source-only view points to https://quranpedia.net/book/2140, with no unsupported per-ayah text, false cached content or install offer. Selection of Shawkani at Surah 114 Ayah 1 automatically requested only the current surah, through genuine index and parts metadata and part7 (33,957 compressed bytes); exact signed text from Quranpedia book343 appeared in real shared reader, only one surah verified, five modern upper controls preserved. Actual pinned Muyassar first-surah content downloaded, verified, and paused via real library action/status.

Prior focused UI fixture 11/11 with synthetic engine status: independent concise/expanded update actions, one active progress bar and restored coverage, details disclosure, transfer vs raw size, pause/resume state, dark width, no JS errors. Synthetic UI fixture does not claim network transfer; the actual R3 does. Earlier R2 had a test harness coordinate mistake after the correct Shawkani reader row appeared; corrected in R3. Only genuine provider-approved packages used for actual positive QA. Production publishing, Android physical device, and whole-book reader download for all seven not tested here (engine workstream covers full signed frame verification).

Logs:
- actual-r3.log 2a9efe259895e9dc18d8a125aff0d9fe19dd3b91aeecbf23a334f3623be6feff
- ui-test.log 4243db58f22935b90bf1cbdf2bfa78eea4cda404be897cea84f90a38e1bc0628

Visual proof SHA256: actual 360px 125% 479f74df74e77e1e92eca6460ce09a5e277f40e8c5485b618d60211266280032; actual 390px 125% f04d165b255aab39203e578bcfaf6392e378a7aaa4dec98128261d5415dfef78; actual night c93a60bd67df29a7268351112705c4dacc527f49f6ef4e33450f7102ec0b5ea7; actual reader Shawkani 9532030160fc19ce5e6742124e7b5a69b21d4537983fae7f095b8487bbc8c25a.

Auto selected-surah retrieval skips hidden/inactive reader, non-selected row, unavailable catalog, offline network, paused/error states, and duplicate already attempted source/surah/version. Explicit one-surah and full-book controls remain. Existing Basair independent feeds, verified data, legacy routes, signed catalog and locked Tilawa unchanged. Only UI/source adapter changed by this branch.
