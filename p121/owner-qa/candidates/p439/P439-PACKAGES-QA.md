# P439 compact Tafsir package center
Scope: presentation-only replacement of signed OTA297 P437 package CSS and the exact tested P438 package JS. P438 expanded engine, source picker, signed update detection/recheck/manual install and apply path remain untouched. No Tilawa or native files, no authored Tafsir prose, no production publication.

## Exact candidate
- candidate/p439-tafsir-packages.js (replaces P438 p438-tafsir-packages.js), SHA-256 2186c2f0123d3b360bbb4029e4ffc9d091152bade0edace487ddd27c080065a1
- candidate/p439-tafsir-packages.css (replaces modules/tafsir/p437/p437-tafsir-packages.css), SHA-256 305a2b2041ede98df403130de5c6ea20a5a58b9019920f6b5233123a2074c50c
- Source base packages JS was exact P438 SHA b035ef6a9f9170ef998151dfae982df4ef45cebee4a3e628dabb4ce0f9c32f4e.
- Keep original package owner ID and input/actions so P323 direct import, P434 verified download/resume/retry, P438 expanded pkg import and updater flow remain unchanged. Header hides the misleading legacy subtitle only in this library; groups distinguish concise, expanded, and other source references.
- Counts: concise shows actual count of ayahs with local material and complete surahs from existing P434 inventory. Recovery-file size is explicitly not local content size. Expanded shows verified installed ayahs and full surahs, union across verified ayah package ranges, actual installed and approved package byte sums, approved ayah and package counts. Unavailable catalog is "غير محدد", not a fabricated zero. Seven non-Muyassar references remain reference/on-demand, not fake downloadable full books. Update badge appears only when P438 verified candidate check offers a changed expanded catalog.
- CSS now scopes night-mode variables at the actual selector specificity.

## Local acceptance
V719 fixture + genuine signed OTA297 baseline (138 verified assets) loaded and committed before local test patches. Actual library index downloads control, P439 interactions, night toggle app function and reader, and actual existing updater dialog tested. Signed OTA receiver was genuine for OTA297; P438/P439 are local test patches, not independently signed production candidates. Future catalog data are synthetic test-only, injected locally with one tampered package to test rejection; update check/install adapter mocked for candidate shape, with actual underlying Apply dialog. No user-authored text is included in fixtures, no physical Android or future signed production expanded catalog tested.

17/17 passes, zero JS errors:
- Actual genuine signed 297 baseline and no update for empty approved catalog.
- Compact portrait 390×800: package shelf 708 px versus 1033 px on previous OTA297 (31.5% shorter); 390 px viewport and scroll width, no horizontal overflow; exact empty and concise counts.
- Night mode via actual app toggle, same geometry and dark library colors. Screenshots qa/library-empty-light.png and qa/library-empty-night.png.
- Actual reference expansion tap and normal concise source open.
- Actual original pinned Muyassar surah 1 file direct import: 7 ayahs, 3924 pinned bytes, 1 verified surah, 0.11% displayed.
- Unrelated mocked signed candidate shape not offered. Changed expanded catalog shape offered, visible update badge, second user action called existing OTA install with manual permission and displayed real Apply UI.
- Seven synthetic approved package descriptors, six exact valid assets installed automatically and one deliberately corrupted payload rejected. UI 11 installed verses, 2 complete surahs, 12 approved verses, 6/7 packs, 5719 installed bytes of 6312 approved; details show three sections. Screenshot qa/library-six-light.png.
- Four fields render, empty optional fields hidden, both synthetic surahs display all three sections, correct content persisted through offline reload.
- Tilawa 96 descriptors exact digest db3ac61e73751bf91b2b48d6661667243f9652376a159cd0afd608028f79f2e4; concise 114-surah content digest 529bdbc58139c13c32dbaefc46fbf0c4bbed07ff36c1060856ed7124545153bb unchanged.

Harness: qa/p439-compact.cjs. Test log: qa/p439-compact.log. The retained-profile rerun compares against the actual initial measurement and all final tests passed. No production release was changed by this task.
