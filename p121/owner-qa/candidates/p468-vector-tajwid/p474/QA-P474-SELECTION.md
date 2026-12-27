# P474 QA-only native context integration

Naif approved the fixed visual model and requested word selection, meanings,
I'rab, Tafsir and all existing app capabilities. Source candidate integrates
canonical exact-key selection, the existing B227 word-meaning interface
(including its existing download/retry), P324 word/verse grammar data, and
P436 exact selected-source Tafsir routing. Short tap opens meanings; held
stationary tap opens grammar; verified ayah mark selects the verse. Context
has a side pane in landscape and compact lower pane in portrait, retaining
uniform sheet proportions and fixed authored layout. Selection highlighting
is separate from the existing follow target. Full Tafsir handoff uses its
actual source, not a guessed alternate; it currently leaves QA view for the
native reader; round-trip restoration to the vector page is NOT verified.
The joined 15:7 vector word offers both canonical words explicitly.

Verified the exact V721/OTA315 active source assets against the signed
manifest before examining contracts; no live source modified. Actual pinned
WASM: all 604 pages, 77,433 canonical word keys / 77,432 vector words,
6,236 verse markers; all vector words have at least one selectable test
point, nine center points required an alternate point due to neighboring
ink/gaps; no automatic guessed word identity. Four route/epoch contract
checks; no errors. This is not physical UI acceptance: native owner calls
were inspected and tested through doubles, not executed in live Android.
Prepared R6 WebView runner including real B227 context and Back check, but
known Chromium socket restriction blocks execution. Full Tafsir round-trip,
Hifz/Tilawa, all gestures/tools, marker delivery, audio, device UI and
specialist Tajwid review still require actual acceptance. Existing font
retained; no publication or default change.
