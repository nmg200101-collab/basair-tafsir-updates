# V714 / P422 landscape side-rail candidate

Base: signed V714 (factory sequence 281, module 398, 90 assets); exact P420 landscape source SHA-256 `20ea2a62d8f7657d90cd4444a7da58640a22ddbb526794e57bca2dda59670e06`.
Parent project checkpoint: `5a6bd1d1d94e5b3ff931bce3ebc4f1116f2490f1`, P421 prepared APK-only candidate. Live OTA280 not touched.
Changed only `modules/tilawa/p420/p412-landscape-spread.js` (use a new immutable p422 path for staged bundle), final SHA-256 `a2f88c847f49af10f45d7f56c898b1b63fea67da6e38ea30354e704b34d99931`. No audio modules/signing/native changes or publication in this task.

## Rationale
- User phone screenshot 2048x970 showed top and bottom controls consuming height, narrow two-page digital sheet, words clipped behind ornament and verse digits displaced. Replace bars with two compact, scrollable side rails occupying horizontal excess. No rail overlay on text. Respect safe insets; optional immersive controls reserve a small separate margin.
- Keep each raster at its intrinsic dimensions; do not crop or stretch Quran script, frame or numbers. Digital exact-line paper may become wider to fit available space, but original text/map/glyph identity is maintained and font size is measured, not scaled horizontally. The actual text ranges and badge boxes must fit their own rows after justification. Reserve frame clearance, disable WebView text auto-boost within this spread, refit on viewport and fonts changes. When a safe layout cannot be measured, show an explicit fallback rather than clipped ink.
- Preserve the original tool actions, canonical current page, selected edition, theme, follow controller, fold and existing verified data sources.

## Browser QA
Exact extracted V714 factory opened through its real entry point. Its original 90 assets first verified/activated; only the one candidate module replaced in an isolated test browser's in-memory factory state, and app reloaded. No signature verification bypass in release source and no claim of a signed candidate. The browser ran mobile touch, DPR 2.625, CSS viewport 698x348 approximating the 1815x905 app area seen in the 2048x970 handset capture; test safe inset override left 8/right 12/top 3/bottom 2 CSS px; real app uses CSS env safe-area-inset.

Passed:
- Original print actual intrinsic 807x1205, new original green actual 725x1234, optional genuine imported colored Tajwid actual 720x1280. All used full vertical 343px, canonical right page3/left page4, independent side rails; preserved intrinsic ratios, next/prev for original/new, page tools close/reopen, immersive and exit preserve page/edition.
- Uthmani night actual font loaded from existing app font source. Chrome CDP confirmed same KFGQPC HAFS Uthmanic Script custom font in portrait and spread. Two digital leaves 281x343, font 11.269px both, 261 words and 19 numbered badges, zero actual text range/word containment violations. Next/previous, immersive, tools and exit passed. User screenshot issue specifically corrected and visually inspected.
- Compact 600x270 night: two 238x265 digital leaves, both 9.632px fit, zero bounds violations; actual NotoNaskhArabic-Regular verified via Chrome CDP in portrait and spread. Immersive, resize larger and back, navigation, page tools and exit PASS (compact.log).
- Existing silent-follow on original print page4 from the actual follow sheet at user-selectable 10-second page setting: automatic fold paused with progress exactly 0.7999922839505902 held 250ms, realReveal/realReverse true, resumed to page5 and stopped/exit preserved page5 (follow.log). No audio changes.
- Screenshots: candidate-original-uthmani-698.png, candidate-new-uthmani-698.png, candidate-tajwid-uthmani-698.png, candidate-digital-uthmani-dark-698.png, candidate-digital-digital-dark-600.png. Logs original.log/new.log/tajwid.log/dark-2.log.

Remaining: physical Android WebView device acceptance (including native orientation and system font settings), all 604 pages/all font variants, visual highlights outside already verified coordinates. Never describe browser QA as physical handset acceptance.
