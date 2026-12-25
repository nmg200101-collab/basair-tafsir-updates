# P445 Tafsir bidirectional feed / sticky upper tools / expanded first-open preparation

Source base: actual user V720 original-signer APK SHA256 63d08e49e09b2a63e586a47c22882ae5cd3b7a02f3223e70641568b4b7099e60; live main 6f1e95325fc6555a99bb1179d2408840088eaf3e, signed OTA301 envelope local SHA256 a755932f428f2e61d08869131aba600cc478e5121b7c50052256245894f005b1. Tested actual V720→official signed OTA301 with active Tafsir version59 and pending=false, explicit awaited polling (not highestSequence alone). Native original source reproduced defect: genuine auto-follow of Ikhlas to verse3, Stop, three upward scroll gestures left only [112:3] mounted and no previous-feed owner. Pilot signed content independently installed and 11 ayahs retained. Test candidate injected only into local IDB copy of active verified manifest; no publication/signing or new APK.

## Candidate mappings (exact original manifest positions)
- modules/tafsir/p443/p443-manual-feed.js → modules/tafsir/p445/p445-manual-feed.js SHA256 89c0fbc0bc2e7b196c7c9566e45690585a478a4e7fead4d92dd46740360ef1c1
- modules/tafsir/p443/p443-source.js → modules/tafsir/p445/p445-source.js SHA256 cee116e30584734caea1afaeef190133d8f760e1dde3c9dd87d6569c16099b45
- modules/tafsir/p443/p443-expanded.js → modules/tafsir/p445/p445-expanded.js SHA256 57377c49204e6a8c0514074d4aa14a1b0f0410d5eb62de3517dd0bb88ace508e

No edits to narrator/audio (separate agent), signed content, Qur'an, Tilawa, index catalog, native APK, comprehensive updater, or source endpoints. Only Tafsir module files. Native original 5 upper tools are now one directional sticky panel under original header, inert/hidden while scrolling down and revealed by actual upward intent; no cloned toolbar. Manual previous/next preserve canonical order across surahs; no previous beyond 1:1 or next beyond 114:6. Upon stop, restore previous canonical row from exact source, replacing inert outgoing carry with fresh live tools and preserving actual visible paragraph or row anchor. Native seam for expanded follow is preserved. Existing manualNext API retained for independent narrator. Expanded prewarm uses already verified local content: source/index selection, actual surah intent, adjacent verses, and existing bounded verified package cache seeded only after authenticated successful install, no network read for installed content.

## Actual local R3 QA – PASS 9/9, zero JavaScript errors
- Exact active signed OTA301 profile retained local pilot packages during test-only candidate injection and offline restart.
- Actual concise auto-follow Stop: visible outgoing Ikhlas 2 at y190.578125 px before and after replacement (delta0, maxAnchorResidual0). Actual previous restored from [112:3] to [112:2,112:3].
- Actual upward wheel through prior verses restored ordering [111:4,111:5,112:1,112:2,112:3] and original upper tools visible (five, y68, opacity1, inert false).
- CDP genuine touchscreen downward swipe upward in reading history also restored tools. No synthetic user scroll in production code.
- Downward wheel returned toward later verses through [112:4,113:1], upper toolbar hidden opacity0 inert true.
- Canonical boundaries at 111:5→112:1, 1:1 prev unavailable, 114:6 next unavailable verified.
- Cold offline expanded first verified verse browser-clock 1930ms; adjacent cached next 98.3ms, no claim of physical Android timing or baseline speedup. Baseline first-open timing was not measured under matching conditions.
- Expanded actual auto-follow, Stop, reverse feed verified retained all rows as basair-expanded, including uninstalled earlier boundary rows with honest source-specific unavailability.
- Concise source content digest unchanged across candidate, no locked-module replacement.
- R2 passed 8/8; R3 final passed 9/9. R1 failed toolbar direction due browser anchor-generated inverse scroll event; R3 explicitly prioritizes recent genuine gesture over correction events and anchors visible carry. Do not use R1/R2 source hashes.

Test log R3 SHA256 c95e4b30aa1fd03040809f2cb7297caf9058b70c179eb2753acb3d0003fe5619; baseline/R1 log SHA256 5ad75806bbd67422133eed677123011dd48b885117f4807215ad5ca29fadb5e9. QA harness uses explicit awaited polling; earlier async waitForFunction trial false-positive was corrected. Physical Android and combined narrator integration pending parent. No production publication.
