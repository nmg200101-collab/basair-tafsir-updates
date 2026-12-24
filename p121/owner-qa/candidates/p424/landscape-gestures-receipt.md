# P424 gesture preparation — local-only, no publication

Base: exact signed V716 / factory OTA283, repository prep 882ecf716f3eca889db39ec0e7ea09991cff1cc4; live main 27bf8546a23340f21fe8b7495d3353b99c9692ac. V716 SHA256 c1bbbfbb0223e8945277336dee0ad7dce0484c34b696889eca7f86577d4eaf23. Private browser QA copy of the actual factory app, then scoped candidate module substitution (local IndexedDB, not release manifest). CDP dispatches real two-finger contacts and one-finger drags. Asset fixtures already available locally; no fabricated Quran word IDs. No signing, deployment, Circle/GitHub CI, or physical handset acceptance.

## Changes
- P412: physical right rail previous with right-pointing SVG, left rail next with left-pointing SVG; one-line pair/active counter; balanced controls. Actual continuous midpoint anchored pinch 1–2.5x; bounded XY pan, retains short taps; explicit arrow turns at enlarged scale; original P414 curl at fit.
- P414: suppress stale single-pointer page curl during multi-touch; honest real-face fold retained.
- P415: compact follow counter and prevents raster screen-rect remeasurement during transient pinch.
- P189: native raster pinch commits existing scale and restores anchor, native free pan. Ordinary exact digital reading keeps canonical page and native 100%, applies continuous fixed sheet magnifier, controlled bounded XY drag, no reflow. Clear temporary magnification for native size/font/edition/landscape or starting automatic follow. Native explicitly reflowed large text and running digital automatic follow keep their established owner; fixed-sheet magnification is not enabled in those modes.

## Local results
- 698×348 DPR2.625 landscape original + digital: physical arrows correct; counter nowrap; pinch anchor error under 0.3px, XY pan both axes, bounded; explicit arrow navigation at zoom, fit reset, real fold both faces, silent follow same generation/page and progressing. With final P424 shared fit page ratio ordinary .587209, expected .587520; opening .738372 expected .739474.
- Digital audio owner continuity under landscape pinch: actual local Maher recording, same generation5/page5, media position 1.19797→3.683315 seconds, exact word1→3 audio owner; stop works. Isolated V716 legacy clock rate .5040544208, NOT a validation of P424 natural rate (separate core candidate).
- 369×730 original portrait: two actual contacts on real ayah hit buttons, native 100→200, no browser viewport zoom, anchor errors −.5/−.197px, native pan horizontal and vertical, page3 unchanged, pinch back100.
- 369×730 exact digital portrait: 198% continuous scale, native100; 15 rows,127 canonical words on page3, fit PASS; actual sheet 714.78×1273.14 in viewport 369×643, pan range346×631; anchor error −.110 / −.437px, no clamp; direct touch XY [173,284]→[243,284]→[243,354], no page change. Exact original inline CSS restored when returning to fit. 
- Local harness: MODE=landscape EDITION=digital P424_FONT=1 FOLLOW=1 AUDIO=1; MODE=portrait EDITION=original; MODE=portrait EDITION=digital P424_FONT=1. Set V716_WEB, FIXTURE_ROOT externally for signed factory data and existing local images/recordings. Optional P424_FONT=1 requires final shared fitter at fixture/p424-fonts/p423-page-layout.js.

SHA256:
a75c4bf045a1d1c718d0fd6966d86267833bcb5834bd3391e1641249c160feb2  p424-gestures/p412-landscape-spread.js
146daa522e1cb57e8474c42d4994f3da9cb517ad22b725ad631e1150175ce346  p424-gestures/p414-landscape-fold.js
c57942e65db1e0455ae9ca02d4d8c652d8bb20a43e2385955c30779df82aef39  p424-gestures/p415-landscape-follow.js
54256ed7c56a6b21bd7cc91aece5c1091b51349e3df1f5920b0e4b7ce6ed5181  p424-gestures/p189-size-shortcut-native-tools.js
