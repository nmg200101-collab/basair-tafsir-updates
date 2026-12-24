# P425 automatic digital font — local QA

Base exact signed V717 APK SHA-256 c45dce71a83fa9d00e980a03b102c0763214f76d9586af14be96385dafd9980e. Only modified module: p423-page-layout.js (runtime version P425.1), SHA-256 f97d3958cee6c7ffd97a8c1bbdc8a1b3786a72dc096c1db56378cac0cca858e2, 31,015 bytes. OTA module only, no core/native/publish/signing/CI.

- Root clipping cause: DOM Range/advance sizes did not represent the actual horizontal Arabic shaping ink overhang. The final proof combines canvas TextMetrics actual glyph ink bounds with DOM range, a scaled 14-reference-unit inner gutter, and the actual computed frame border. Same safety area used before justification and in final proof. Font cannot drop below 2px as a false proof. Explicit text-autosizing disabled on all measured descendants to prevent individual Android WebView boosts.
- Fix visual irregular gaps: cap word gaps at 0.48em Amiri, 0.52em other ordinary pages; short lines center rather than stretching. Compact ordinary digital header reserves 48 source units instead of 98 (original raster's ornate header does not exist in digital); footer and 15 uniform authored row tracks retained; special opening geometry unchanged. Aspect 725/1234 remains ordinary.
- Signed offline Noto unique FontFace alias avoids selecting a similarly named but partial OS font. CSS SHA 079f6fce167473aada501dd7262d58c302199c10b010afa41e9bec3dc670f978; exact 63,104-byte embedded WOFF2 SHA 004246614fa28b050889a99a7a2e2e60453990d70e54da158b09e4fe610900b2. For Quran combining marks choose verified whole-word fallback when native alternative font is unverified; no character removed/split/rewritten. The actual FontFace loaded successfully in the local V717 runtime. If genuine selected Amiri/Ruqaa/etc are absent, verified Noto remains fallback, not a false claim of bundled alternate fonts.

## Verified completed
- Actual V717 signed-base factory boot at OTA284; isolated local IndexedDB substitution of candidate module with exact SHA then reload. All five core keys digital, uthmani, amiri, ruqaa, kufi actual portrait p9–10: 15 rows, p9 125 words/4 badges and p10 134/8; all stronger ink/frame proof PASS. Actual Amiri font-size identical 14.212px; gap 6.822px on normal rows, dense row 5.688px; upper row position 47.608 CSS px.
- Actual phone-like 820×380 viewport, DPR2.625, landscape digital p9/10, both 8.396px, exact sheet aspect 0.58752, 4.266px true gutter, row start 14.625px. Proof PASS. Visually reviewed no clipped words or black dotted-circle placeholders (valid rub-el-hizb star preserved). Actual physical Android acceptance not implied.
- 375/375 independent browser synthetic geometry cases (25 actual map pages incl p9/10 and dense, five core fonts, portrait361×643, landscape201×343, narrow sidebar172×294), exact V717 canonical B327 renderer functions + signed WOFF2 + unchanged maps. No clipping, content count failures or size below 2px. Minimum overall 4.471px (narrow Kufi).
- 42/42 extra traditional and Hifz font-selection representative cases (7 real maps, 2 keys, all 3 geometries); minimum 5.404px. Native Hifz study-mode not covered; active tilawa automatic-font fit scope unchanged.
- Complete 604×2 default digital corpus is running independently; check corpus-final.log and corpus.json for actual last result. No claim of completion before its final receipt. Parent may use the verified sample and combined integration checks meanwhile.

## Screenshot / reproduction artifacts
- amiri-page10.png (969×1916), SHA 35c5d95e985739c34a4bf5825ff11a5cbbbb4d0c502792ab68ef7ec34b9c4a52
- landscape9-10.png (2153×998), SHA 4f05afed58eaee27b5b906f84c39a55ff5c11edc699d030c3fb6ed8c7b2626fd
- actual.cjs, actual-final.log (actual V717 factory runtime)
- isolated.cjs, sample-final2.log, corpus-sample.json (375 cases)
- legacy.cjs, legacy.log, corpus-legacy.json (42 cases)
- corpus-final.log, corpus.json (full running)

### Exhaustive browser corpus completed (final)
- 1,208/1,208 PASS, 604 exact signed maps in each orientation; zero failures. Each orientation preserved all 77,429 canonical word nodes and 6,236 ayah badges. Combined counts: 154,858 word nodes and 12,472 badges.
- Portrait ordinary pages: 560/602 use identical 14.064px; 12.600px ordinary minimum, opening minimum 11.370px.
- Landscape ordinary pages: 565/602 use identical 7.591px; 6.833px ordinary minimum, opening minimum 6.194px.
- 417/417 representative alternate-font and compact-sidebar checks also pass. Physical Android acceptance not claimed. Source remained frozen with SHA256 f97d3958cee6c7ffd97a8c1bbdc8a1b3786a72dc096c1db56378cac0cca858e2.
- Evidence: corpus-final.log and corpus.json; no native code, core source, or canonical Quran map modified.
