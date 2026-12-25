# P442 Tafsir exact-source / reader stability — source-only, V720 candidate
Base: original V719 extracted www (original signer), signed OTA299 manifest SHA256 4b8a163fc8196ede59e04bf4e90c34bf24781f856eb14e8f9c82bba6f62a31fd; verified root P441 local signed 300 factory seed. Isolated local factory descriptor only changes source guard asset hash; no signing or publication. B248 source and four exact index edits are factory APK changes, not OTA-only changes.

## Changes
- Native B258 QuranEnc parser now checks nested result.sura/aya, bounded timeout 12s, exact authorized source URL/metadata, no fallback and no stale async rendering; pinned QUL transport enforces contradictory identity metadata rejection. Existing IDB store retained, transactional merge serializes adjacent writes, closes connections.
- STEP5 external continuation inserts pending card immediately without legacy Basair fallback/summary. Exact selected source and ayah loaded in place, preserving modern toolbar and original narrator; stale previous source replies cannot write visible row.
- P442 guard offers explicit source loading, offline/error/retry, official link, one compact package button exclusively for verified Muyassar or future affirmative reference API status+download. Muharrar remains official-link-only.
- Existing P439 native Back, toolbar styling, narrator, i'rab and appearance untouched. No Tilawa files changed.

## Candidate mappings / SHA256
- Factory assets/www/tafsir-basair-sections-touch-stability-b248.js -> candidate/tafsir-basair-sections-touch-stability-b248.js SHA 356a2b87cbbded3e516d820763a47efcb1d470569750a443eb1bf1ec92c4f65e
- Factory assets/www/index.html: apply each exact pair in candidate/factory-index-edits.json once in order. SHA cf83c0948752aa9035ec019b9243855f12b85ba8fdb2061adad66aa81d8e0df7
- Replace modules/tafsir/p434/p434-source-exact.js with immutable modules/tafsir/p442/p442-source-exact.js SHA 2643930d438b4c5ed43cedb9f5197d7bc89ccac005857d154818557e05c1d432

## Tested
Actual local V720-style P441 factory boot, route-controlled network. test.cjs and test-real.cjs each PASS 9/9 with zero JS errors. Actual on-demand immutable Ibn Kathir source response retrieved from existing configured pinned CDN for Baqarah 2:2; response SHA256 efd1548f714757ceeafe8c072af74d3df29d9ac75864811751c05d96d9bf012c, exact displayed normalized text equality. 92 actual rapid switching frames: 0 old-source rows, 0 Basair fallback/quick summaries, 0 strip-less rows, 5 modern controls per row. QuranEnc nested response mocked (live endpoint returned HTTP403 in executor; no availability claimed). Missing/offline/retry/HTTP failure/wrong-verse rejection verified, cached exact source remains offline, previous row persists for next verse, Muyassar package option only, Muharrar official-link-only. All original configured endpoints unchanged. Verified reader source availability remains dependent on internet/provider. A full package download wasn't executed here; existing verified P434 download engine unchanged. Physical Android, microphone audible output, final signed APK, production release not tested/published.
