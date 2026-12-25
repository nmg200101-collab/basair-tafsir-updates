# P434 Tafsir source/offline audit

Base: exact V719 signed APK (SHA-256 `3bd6886677d8f6fe35c41d4bcab0a30a36a6906b2dc2ec5ac7b2b8fa3fbcdff5`) and existing OTA293/Tilawa v410, unchanged by this Tafsir module. Source repository snapshot `1b623ccb4e5686a2797361ec1152a1d1434aae50`.

## Existing Basair coverage

- The 74-surah bundled file has 5,268 ayahs (SHA-256 `dd8837aa27f334482548dae42e6a829bed0186641543644889330b6c296b5870`); 38 inline surahs (Yusuf and Juz Amma), separate Fatiha 7 and Baqara 286 together complete **114/6,236**. Actual V719 runtime confirmed this coverage.
- Meaning, tadabbur and summary each 6,236 entries; bayan 6,006; knowledge 467. Missing 230 bayan entries all in Baqara. Existing project repository has those fields, but hundreds of overlapping existing fields differ and no per-ayah scholarly references are recorded. This UI/source restoration does **not** merge or overwrite any Tafsir prose. Editorial verification/reference work remains separate.
- Existing remote manifest 113 surahs / 6,125 entries, absent Yusuf (already present in built-in). All 306 part paths, actual bytes and SHA-256 hashes audited; 13 known files in surahs 14–16 use `basair-tafsir-content-v1` and total-surah `ayah_count` rather than part count. Only their exact pinned hashes and ordered ranges (279 ayahs) are accepted by the new read-only audit; no remote prose is applied.
- Authentic existing user Library `basair-tafsir-v1.basairtafsir` BQTAFS01, 3,307,450 bytes, wrapped SHA `4e9d4b34fa398a2399c160f476dea121c46818441bdd8af3f504f2aa329bbba4`, payload SHA `cbee9dbda5dbbc89f2dfd5c1e7e8f8fab29471f5b65572d2a3faf4bf925b14e3`, 114/6,236 rows aligned with app Quran counts. Actual V719/OTA293 import using existing file input `#p323ImportInput` returned success (section tafsir). Existing editorial field digest before/after identical `8e7d65bcd4f1583974ce646997550924443eaf4a3c973d971329e8c82b362591`. Browser log and scratch lost during executor reset; observed result reported contemporaneously. No claim of new religious material.
 
## Existing verified Muyassar package

- Existing project package manifest SHA `37695439d3023f97862012c12c0d4b68211a29ff8e63261f199d8f1c7974fd29`; all 114 existing files, exact byte lengths and SHA-256s verified, 6,236 ordered strings, 2,548,274 bytes; source metadata QuranEnc arabic_moyassar, existing manifest package version 1. No HTML/whitespace transformations needed.
- P434 explicit downloader fetches only immutable pinned paths above, validates raw SHA/size/source/identity and canonical ayah-array hash, commits complete record atomically after verification, retains old partial/legacy cache until success, validates stored arrays on status/restart, reports verified versus unmatched cached counts separately. Two bounded parallel downloads, pause abort and resume skipped matching rows. No new bulk external source, other named books' existing per-ayah routes untouched; source/reference authority is distinct from payload verification. No changes to Tilawa, shared navigation, reader audio or updater.
- Actual V719 library entry verified visible new controls with initial verified 0 and legacy 1 ayah, not falsely full. Actual user-visible library interaction tested via More→Library by separate UI QA.
- Exact source code SHA `76f5a4ce26338ca38bb272538ffc9f14250d84950f811bf661418aff187a0cd7`.
- Unit QA with actual 114 pinned file bytes, exact candidate logic and isolated in-memory IndexedDB mock: 13 legacy parts /279 rows accepted, 26 corrupt/unlisted variants rejected; corrupt source2 rejected and exact old partial retained; pause kept 4 verified surahs; resume all 114/6,236, 114 unique writes, repeat skipped all. Browser full end-to-end result is recorded separately once verified.

No production signing, feed change, APK change, or publication in this preparation branch.

Recovery retest: exact unit QA reproduced (log SHA `e55561f2389eea11b1db08e193053bd4d7a4429c025b00e384cc0ee6e3ec08c9`, 5 pause-committed surahs in that scheduling run). Actual browser after recovery: UI More→Library opens controls; existing partial cache 1 ayah shown as legacy, corrupted file rejected; pause retained 6 verified surahs /874 ayahs (14%), legacy ayah preserved; resume continued from 14%, reached 20 verified surahs /2,483 ayahs (39%) with 0 errors. Full completion/restart remains in progress at this checkpoint.
