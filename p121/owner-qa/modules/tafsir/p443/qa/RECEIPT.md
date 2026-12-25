# P443 — Expanded Tafsir native shared reader, source-only candidate
Base main 728798aeb7b278a0911c945dc2852290f7724044; real original-signer V720 APK SHA256 63d08e49e09b2a63e586a47c22882ae5cd3b7a02f3223e70641568b4b7099e60, V720 factory OTA300. The local test changes only three Tafsir factory asset entries and corresponding expected hashes; no release signing or publication. User's actual entry points: native Home → Tafsir → Downloads → independent signed content check/download, then native index source selector and surah cards.

## Replace in exact manifest order
- modules/tafsir/p437/p437-manual-feed.js → modules/tafsir/p443/p443-manual-feed.js SHA256 c9d089a1d928d08deea735d7e3162da907722efee2ad5dc71b52f6e215b907e6
- modules/tafsir/p439/p438-source.js → modules/tafsir/p443/p443-source.js SHA256 fe953a69860f288461aab116a61136e0c78063a9d02393f2e545ff9b2049f116
- modules/tafsir/p442/p442-expanded.js → modules/tafsir/p443/p443-expanded.js SHA256 e9f4fe1166652a6e1c2151275f92f86ae3616268c09258f6fac2ede977a06009

No factory APK edit is required. The existing P443 candidate does not change any signed content package, source catalog, updater or locked Tilawa resource.

## Implementation
Remove separate pilot shell. Render the existing canonical Quran article, same native P439 tool strips, native tabs/controls, existing source selector and footer. Expanded content uses authenticated separate source, four fields, no fabricated optional sections, concise pilot-review badge plus exact original review/editor/date/version/citations in disclosure. Intro and thread use native inline panel and independent signed sections; compare/export/narrator use verified expanded source, not concise. Original concise source state and reader controls preserved while expanded has isolated position. Canonical feed handles manual next, and following existing T2 open owner routes actual X. Cache: maximum 8 verified immutable package records / 16MiB current process, validated raw bytes first read via signed catalog; caller row deep copied. Per-ayah read lookahead max 12 entries; missing entries briefly negative-cached, cleared when authenticated new package arrives. Already-prefetched verse shown synchronously in canonical verse card; no network read required for installed record.

## Local actual browser test on V720
15/15 passes, zero Javascript errors, signed pilot content verified on independent real library UI. Original source packages from main (6 packages, 11 ayahs, 2 surahs) restored byte-exact and accepted via actual signature/hash verification. Basair concise digest unchanged 529bdbc58139c13c32dbaefc46fbf0c4bbed07ff36c1060856ed7124545153bb.
- Fatiha first verse Quran text exactly equals LOCAL_QURAN; meaning exactly equals signed content; four approved visible section headings; five native top tools and five native ayah controls. No pilot overlay. Native appearance 125%.
- Actual narrator segment extraction yields four verified sections, excludes review marker.
- Actual native comparison reads expanded/concise independently; export sheet names expanded source.
- Canonical manual next appends next verse without replacing previous. Native footer navigation through Fatiha 2–7 with no network: browser-clock from request to matched verified DOM 29.3, 28.6, 31.5, 28.7, 32.8, 26.7ms; Playwright wall latency includes transport/CPU overhead (0.66–0.93s). Not claimed as phone timings.
- Native Fatiha intro/thread matched independently signed chapters exactly, switch back to original concise retained original rendering; native Ikhlas entry exact.
- 20 sampled rapid navigation frames in Ikhlas, all matched exact selected verse, zero old-source/fallback.
- Uninstalled verse displays honest not-yet-installed message, no concise fallback.
- Test log SHA256 999204dc8c1a1f6356ced5cf9b1d67eb93275505c8d466e15bc5c870d71798ba. The screenshot expanded-first.png shows 125% and shared actual native reader.

Limits: physical Android, audible native reciter output, complete auto-follow timing, integrated production OTA and actual final owner release not tested. This is isolated source-branch QA; no publication.
