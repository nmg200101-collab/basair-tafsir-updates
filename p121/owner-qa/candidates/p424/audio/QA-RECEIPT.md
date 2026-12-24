# P424 natural reciter audio / independent silent page time

Base verified owner APK V716 SHA256 `c1bbbfbb0223e8945277336dee0ad7dce0484c34b696889eca7f86577d4eaf23`; approved prep `882ecf716f3eca889db39ec0e7ea09991cff1cc4`, published main `27bf8546a23340f21fe8b7495d3353b99c9692ac`. Owner tested V716 and explicitly rejected the former page-time-to-audio-rate mode. This is a scope change, not another adaptive correction attempt.

## Source changes
- Replace the two immutable P423 paths with `modules/tilawa/p424/p371-audio-page-time.js` and `modules/tilawa/p424/p371-follow-settings.js`. Audio module no longer reads silent page time, probes page durations, produces automatic targets, writes decoder correction rates or owns page timers. Compatibility `targetFor/effectiveTargetMs` always null, `owns` false, `primePageDuration` false; `applyRate` only accepts explicit selected manual reciter speed during real owned transport operations. Observer is read-only against actual media clock. Old saved target mode migrates once to 1x natural; old explicitly saved voice speed is retained.
- Apply `core-v716-p424-natural-audio.patch` to exact V716 web root. `index.html`: legacy playbackRate default 1, setPageRate persists silent preference only. B345: no target rate, no page-time-derived elapsed audio progress fallback, audio heartbeat/timeupdate read media actual clock without writing rate. Holds real previous progress until verified current media duration exists, including visual anchors.
- Local testing found P406's existing valid cache hook substitutes a local blob for next exact ayah; an ordinary URL equality gate alone rejected it and would hold visual progress. Final B345 proof captures actual `a.src` immediately after its authored source assignment with generation/page/index/exact token/surah/ayah. Audio module accepts only that exact verified substitution, rejects arbitrary/stale blob. No cache transport rebuild.
- Follow settings separate accessible RTL tabs (with sound/without sound), existing reciter, rate, volume, repetitions in audio only; page time visible only in silent tab; existing P380 explicit timer separate and visible both modes. Legacy duplicate/start variants are hidden in the opposite tab but original event handlers preserved. Existing diagnostic collapsible reports real clock, not a target. Existing settings rail separately labels silent speed.

## Local app verification (actual exact V716 factory; no CI or external media)
Stored authorized local project MP3/raster fixtures served locally to actual web app route; factory original asset hashes checked before replacing two modules/core. Chromium mobile/touch.
- New default migration from previous target with stored 1.25: voice UI 1x. Maher page5 with silent 240s measured **0.99998694x**; changed silent setting to 80s during audio measured **0.99997355x**, no additional playback-rate writes. Progress followed actual media fraction.
- Explicit manual 1.25 measured 1.24240975x, then silent setting changed back 240s measured 1.24961824x without further write. New Alafasy selection after stopping and explicit 1x measured 0.99946413x.
- Previous explicitly saved 1.25 migrated unchanged: measured 1.24984806x at silent240, 1.24950133x after changing silent80. UI hides page time in audio, voice settings in silent, single mode-matching start button, P380 optional timer visible both.
- Full real Maher page5 naturally ended in **121.221 seconds** (natural duration120.973061s) while silent setting changed 240→80s. Next page6 actual **0.99998638x**, observed1.00167065x, active. No synthetic acceleration/fake timing.
- Silent independent 10s setting reached page6 in **9.989 seconds**, audio inactive. Exact legacy alternate start button sequenceSilentV178 preserved.
- Real touchscreen retarget final source: ayah28 actual .99996264x, ayah29 verified local-media actual **1.00001190x**, observed .99993868x, active and source proof ready, progress advanced from .77146 to .84704. This final test catches the previously rejected blob.
- Landscape original print actual page5: audio1x, visible ayah25 / page5 ink, pause held media and progress, resume1.00000682x. Initial first-frame / all font and word-highlight accuracy not claimed by this audio task; landscape/digital work ongoing independently.
- Deterministic source guard PASS: migrate natural, explicit manual preserved, throws if audio reads silent clock, observer cannot write adaptive rates; stale/unowned/incorrect-token blobs rejected, verified blob accepted, ordinary/exact/colored/legacy source ownership. JS syntax PASS.
- Full page test ran before the final strictly source-proof-only amendment; ordinary direct URL unchanged, final retarget tested both direct first page and exact local blob. Final UI card visibility tested in silent/preserved/retarget and viewed screenshot. Physical Android device acceptance and actual colored dedicated transport still unverified.

## Frozen source hashes
- audio: `046e22348a57dc90ffe5bb1914d2210707d23398d1e48e20a000f9ad8aa49390`
- settings: `57e53ca55886a9c8c91516ff71dac9daa2e288516640a3f6102aed4c2623e242`
- core patch: `bebba3680a07d886288d86cebbbb4e982bbb1f90b5d14582971a8b78a26629e5`

No signing, upload or publication. Preserve developer local QA sources only.
