# P436 — final Tafsir polish and sequential Back
Approved 2026-12-25 by owner, after physical phone acceptance of OTA295 with remaining UI issues.
Baseline: main 961ee38a8b04dbda7bfb03ce29d0d74f62110af2, release sequence 295, signed manifest SHA256 223e042ee4b7d107f460ac5ad692f978fa21defdf4ee0b5437874b2e9502bd59. Preserve exact 96 Tilawa410 assets and all stable Tafsir functions. No APK rebuild unless required (not expected).

## Approved scope
1. Distinct source names: بصائر القرآن المختصر and بصائر القرآن الموسّع in actual type picker, existing third-party sources preserved. Independent verse, introduction and surah-thread content, expanded empty/pending honestly until verified canonical content arrives. No automatic fallback to concise for other sources.
2. Compact balanced index top tools: source, last place, saved, grammar; retain search and index. Avoid duplicate controls and wasted vertical space; RTL and dark/light.
3. Independent complete grammar section: its own index/search, surah/ayah/type, canonical verse and words, source, saved/last location, sequential scroll continuation and directional navigation; contextual Tafsir shortcut opens same verse and returns exact state.
4. Compact per-ayah bottom tool strip: narrator, grammar, follow, favourite, more (copy/export/comparison/note). Remove upper overlapping tools and empty areas; preserve active narrator stop, current settings, content, and long-press.
5. Smart reveal when stationary/on tap, compact during scrolling/following; do not obscure text or jump scroll. No double tool bars or hidden buttons behind fixed nav.
6. Audit native phone Back sequentially across all options and nested sheets/modals, close one topmost at a time, then return to underlying reader/index/home in order preserving exact location/selection. Preserve the main app route and all Tilawa behavior.
7. Local QA on actual V719 and OTA295 signed receiver, upgrade preserving existing settings/packages and native-Back bridge simulations, light/dark and narrow screen; compare unchanged 96 Tilawa assets and sign only through existing authorized release path. Publish one comprehensive cumulative update after safe tests; physical phone acceptance before marking Tafsir closed.

## Acceptance evidence
Owner screenshots: distinct type picker missing expanded, oversized mismatched index tools, overlapping narration/grammar/note, isolated grammar ayah ending, large whitespace before old bottom controls. No production content fabricated, no external provider or paid service. Preserve exact source hashes and document limitations. 
