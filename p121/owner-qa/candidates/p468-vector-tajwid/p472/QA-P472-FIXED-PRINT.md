# P472: immutable printed page geometry

Naif requested the page retain exactly the same shape and arrangement.
Each authentic vector page is laid out once at its authored 345×550 units;
no reflow, line spacing changes, crops, omitted/repeated paths, separate
opening-page scaling or independent X/Y stretching. The full sheet is fit
uniformly with original margins, while a fixed aspect-ratio sheet stays
centered in each reading slot. Pinch/zoom remains a view transform only.
This preserves the chosen vector edition, not a certified replica of Ana
Muslim or of an unverified screenshot. Pages 1 and 2 keep their authentic
source margins rather than an artificial viewport-dependent crop.

QA using actual hash-pinned WASM, QVP/QVL files and Tajwid source:
604/604 pages, 77,432 source vector words, 6,236 ayah ornaments/numerals,
3,020 viewport checks across five portrait/landscape/tablet sizes, zero
errors. Native word bounds match authored bounds, color does not alter
geometry or marks, color-off restores the draw list, placement and palette.
All page dimensions exactly 345×550. Run `node p472/test-fixed-page.mjs`.
The full local WebView runner now additionally checks actual rendered
sheet dimensions and fixed placement; not executed owing to the known
Chromium sandbox socket error. Physical phone and scholarly color review
are still required. No production files, signing, preferences or default
font changed; OTA315 and the expanded tafsir independent feed remain live.
