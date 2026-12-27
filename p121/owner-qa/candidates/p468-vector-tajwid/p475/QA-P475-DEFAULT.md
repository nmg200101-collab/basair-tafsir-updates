# P475 — user-approved default edition, guarded QA route

Naif approved the visual design and requested the colored Uthmani edition
appear first and be default in Tilawa. Treat as vector edition, not a fake
TTF alias. All existing saved font/edition choices are preserved. The
separate QA policy can simulate the first-open default and show a first
option in the existing digital-font grid; explicit other-font choice
returns to the native reader. The native preference keys remain unchanged
by the candidate. Failed assets or rendering restore the native reader.
No production activation until verified assets, device acceptance, specialist
Tajwid acceptance and signed release all exist. QA source is not loaded by
current OTA315; no approval or signature is fabricated.

Generated 1,208 verified directional page-entry anchors, derived from the
immutable V721 exact-layout data and hash-pinned canonical vector sidecars.
Each direction has 603 exact word anchors and one unique ayah fallback.
11 native-to-vector and 14 vector-to-native page numbers differ, so the
router must not use numerical equality. This preserves entry location;
full word-focus restoration and playback from a different native-page
boundary still need Android acceptance. Ten local policy/anchor/rollback
checks passed; verify the new entry path with the prepared QA runner.
The actual Chromium/WebView test cannot be claimed: socket startup failed
previously. Full UI, Hifz, audio and Back round-trip as well as specialist
Tajwid review remain gates before public/default activation.
