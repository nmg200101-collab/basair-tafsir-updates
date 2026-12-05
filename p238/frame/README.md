# P238 ordinary-page bezel preview

This is a design candidate, not a published change. The approved ordinary-page frame is retained where it contains ornaments and labels. The candidate replaces only the rough outer edge with continuous mitered emerald and gold bevels, adds small ornaments to connect the corners, follows the existing header/footer contours, and preserves the original top crest. It borrows the depth and contrast of the opening page without using its thicker shapes, margins, or line spacing.

- `معاينة-برواز-بصائر-القرآن-صفحة-٣.png`: finished page 3 preview against the exact 725×1234 approved pixels.
- `p238-emerald-bevel.svg`: transparent vector decoration; no glyphs, images, scripts, external fonts, or network resources.
- `p238-emerald-bevel-3x.png`: 2175×3702 transparent raster equivalent for engines that cannot paint SVG.
- `p238-emerald-bevel-safe-1x.png`: compositing mask at the approved 725×1234 raster size. Alpha is explicitly zero in every protected region.
- `protected-pixels.json`: RGB hashes for the interior plus four label boxes; these regions are byte-identical before and after.
- `render_preview.py`: deterministic 1:1 proof; only the separate overlay is resized, never the approved text page.

Integration after visual approval: attach the verified, high-resolution vector as a pointer-inert decoration in the same destination rectangle as the current edition surface. Color this overlay via the corresponding trim palette, never by filtering the protected raster. First gate to the approved page 3 profile; for broad rollout, validate each ordinary page's protected margins/labels with its actual source crop and apply a per-page alpha exclusion wherever necessary. Do not apply to opening pages, differently proportioned layouts, or special pages without their own review. Preserve the edition's existing hit mapping, fit, playback, scroll, and rollback behavior. No runtime files are installed by this package.
