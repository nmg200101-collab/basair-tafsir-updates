# P437 Tafsir downloads/import candidate
Baseline: signed OTA296, live main d22ad262651a973f0efe383279331335995cfe8b, V719 factory 292 fixture. The candidate is Tafsir-only. No native APK, Tilawa, source text, signed catalog, workflow, or production release was changed.

## Integration
- Replace **modules/tafsir/p434/p434-tafsir-offline.js** with **modules/tafsir/p437/p437-tafsir-offline.js** in the same manifest order. Its original exact verified package and source-decorating API is retained; direct immutable Muyassar import and byte progress are additive.
- Add **modules/tafsir/p437/p437-tafsir-packages.css** and **modules/tafsir/p437/p437-tafsir-packages.js** to Tafsir (JS after P434 and P435). The existing STEP107 source library and #v194T107LibraryCenter/back control are retained. It can be opened via window.__BASAIR_P437_PACKAGES__.open() or the existing actual P117 index downloads entry. Legacy duplicate library blocks are hidden only inside this center once the new center mounts.
- Existing BQTAFS01 or exact raw 3,307,442 byte concise package goes to actual P323 importer, with its journal, SHA-256 pin, duplicate protection and fill-missing-only semantics. No new concise content is added.
- Muyassar original pinned raw JSON for one surah, multiple such files, or BQMUY001 complete bundle is accepted. The complete bundle consists of ASCII BQMUY001 followed by all 114 original JSONs in canonical order, each prefixed with its exact unsigned little-endian 32-bit length. Total bytes 2,548,738; SHA256 22562929ebd88a4e9fdc47a0e33f1d10f2a59daaeddaa9a6208a11cac07ae6b4; raw payload bytes 2,548,274. Every raw and ayah-array hash is validated before any complete-bundle writes. One corrupt/unknown file cannot overwrite installed data. Existing verified rows are not rewritten. Verified rows persist across pauses/restart and retries skip them.
- P435 expanded packages are accepted only by the original verified signed catalog and immutable identity/revision/hash checks. Live OTA296 catalog revision 1 has zero authorized expanded packages. All three sections show explicitly pending; no fabricated content or concise fallback. Future catalog entries show actual size, available/installed/unverified state and asset/install or file-only path. Rendering is bounded to 24 items per section expansion step.
- Seven remaining books remain references / existing on-demand cache. No full verified download artifact exists for these references in the approved baseline; do not imply one exists. Updating project-authored concise content remains via signed universal updates, not arbitrary network text.

## Acceptance
Actual V719 web assets and signed OTA296 receiver verified all 135 module asset descriptors; test candidate injected in a local browser only. Actual P117 index user-facing downloads entry, actual P323 chooser change-handler (simulated local file selection), actual P434 IndexedDB cache, P435 live signed empty catalog, and bqNativeBack bridge were exercised. Public source requests were locally replayed with authentic immutable GitHub source bytes; deliberate HTTP 503 interruption for surah 114 was used to verify retry behavior. No live CI or production publication occurred.

Actual test matrix 13/13:
1. Existing index entry opened one centered RTL library with 3 core cards and 7 reference rows; old duplicate blocks hidden.
2. Actual BQTAFS01 Drive-backed artifact (SHA 4e9d4b34fa398a2399c160f476dea121c46818441bdd8af3f504f2aa329bbba4, 3,307,450 bytes) persisted through P323. The first test observed status too early after commit, fixed candidate to await refresh; retained profile proved the first install followed by duplicate detection.
3. Repeated concise import recognized duplicate, no duplicate write.
4. Genuine Muyassar surah 1 JSON yielded 7 ayahs / 3,924 raw pinned bytes.
5. Tampered same-size surah rejected, prior verified record retained.
6. Unapproved expanded JSON rejected; signed catalog remains pending.
7. Paused partial online transfer with 5 verified surahs and 789 verified ayahs.
8. Cold page reload retained all five verified rows, concise install, and resumable download.
9. Resume skipped every verified row; deliberate failure left 113/114, 6230/6236, and displayed retry.
10. Retry requested exactly surah 114; completed 114/114, 6236/6236, 2,548,274 verified bytes.
11. Genuine full bundle on complete store recognized 114 duplicates, no new duplicate writes.
12. Tampered full bundle rejected; existing complete data unchanged.
13. Actual bqNativeBack closed the center and returned Tafsir index. Zero JS page errors.

Additional fresh isolated browser-store engine tests: full genuine bundle first install stored 114/114; cold reload verified exact hashes and pinned-local-package proof of all 114. These prove whole-bundle first install independently of the retained actual app UI test. No physical Android picker, real weak-network behavior, or future nonempty signed expanded catalog has been tested. Existing platform DataTransfer is used to pass the selected exact concise file into P323; if unavailable, the shipped v211 import screen is opened to allow the original native-compatible picker. Local browser file selection simulates Android; owner acceptance remains necessary.

## Final interaction refinement
An additional retained-profile smoke discovered that the native HTML summary tap was suppressed by the shipped app. Replaced only those package accordions with explicit accessible buttons, aria-expanded and hidden sublists; no source/storage/transaction code changed. The final exact candidate was reloaded in the same actual OTA296 profile: reference button became aria-expanded=true, the Saadi reference row was visible, an unapproved file produced an explicit rejected-count receipt, all 114 source records plus concise remained intact, native Back closed the center, and there were zero page JS errors. See final-smoke.log.
