# P423 audio — V715 owner QA continuation (local, not published)

**Base**: exact owner-approved V715 signed APK, SHA256 `727915cd8401a20431017f644d1bcdb1a4178a9cf1ac4d9bdd226537dae23b5b`; parent Git checkpoint `260f74817c3cd55b1dc3bb19161922c71cdf86f3`. Owner reports actual phone manual speed works, page-time mode still does not; no physical diagnostic screenshot/precise reciter and page supplied. Do not claim physical Android acceptance.

## Diagnosis and implementation
- **Cold-start race reproduced** from the exact V715 app: without preflight duration, old P422 first applies the target on B345 `onAudioPlaying` after `audioEnding=false` and `readyState=4`. A WebView can already start decoding before that late write. New P423 first applies the verified target while `readyState=1`, `audioEnding=true`, before playback starts. This is a proven source/timing defect, not proof of the exact hardware decoder failure.
- Source-authoritative duration for ordinary complete-page, exact ayah, colored and legacy transports. Actual source must match the current transport candidate and current media, not a stale previous-page recording; when a verified alternative duration differs, actual decoded recording supersedes the cached plan. Same-page exact-verse transitions preserve the page plan.
- Recommit desired rate on verified metadata/canplay/playing edges. If two actual media-clock samples disagree, one bounded nearby-rate write and immediate recommit through the same native playbackRate control used by manual mode; no pause, seek, reload, skipped verses, synthetic clock or media accessor override. Persistent failure is explicitly diagnosed and locally retained. No unowned media retiming.
- Explicit manual voice mode no longer switched to automatic on mirrored page-time control changes; the small core patch prevents legacy setPageRate writing the silent speed to live voice-mode follow. Existing selected preference is honored and target is default for new settings. Ordinary rates remain 0.5–1.75; impossible requested times shown honestly. Special teacher/Arkani remain manual and explicit status.
- Paths to replace in factory: from `modules/tilawa/p422/p371-audio-page-time.js`, `modules/tilawa/p422/p371-follow-settings.js` to same basename under immutable `modules/tilawa/p423/`; preserve asset order. Apply `core-v715-to-v716-audio.patch` to V715 web root (`index.html` two surgical edits: manual page-time independence and legacy owned source state).

## Local verification (actual exact APK web app, production modules)
Chromium local mobile/touch browser, exact V715 factory asset hashes verified before replacing only these two assets and core index. Actual stored project MP3 and raster fixtures, intercepted requests served locally; no CI or publication. Play through actual controls unless noted.
- Warm 4-min Maher page5 natural 120.973061s, target .50405442×, measured .50350313×, observed .50436512×, active; zero wrong manual R106 writes.
- Cold comparison: baseline desired write only at readyState=4, audioEnding=false; candidate at readyState=1, audioEnding=true. Candidate actual clock .50465002×, active. Both desktop clocks ultimately converge, thus no claim of observed physical device rate.
- Manual 1× measured 1.00000274; 1.25× measured 1.25067459. Changing page setting to 80s during manual playback leaves mode=voice and actual 1.24914443×.
- Mid-page target change to 80s actual 1.50808325× versus 1.51216326×, active. Stop/reselect Alafasy at120s natural 145.293061s actual 1.20963350× versus 1.21077551×, active.
- Legacy V174 app entry call (existing exported handler): actual .50443243×, observed .50312878×, active legacy-page. Real touchscreen retarget original print ayah28 actual .50333142× and next ayah29 .49730599× versus .50405442×, active.
- Deliberately ignored-rate decoder (test-only accessors): actual 1.00003533× despite property .50405442×, detected mismatch, one bounded repair, active=false, Arabic persisted diagnostic visible. This is fault-injection proof, not hardware failure proof.
- Full Maher page5 target80s **ended naturally after 80.2477s**, page6 target1.68620409×, actual1.68479087×, observed1.68666144×, active, zero mismatch. Test did not fast-forward or synthesize time.
- Node deterministic metadata guard: cold metadata, verified alternate recording duration, limit, stale previous-page rejection, exact clip page-plan continuity, independent manual, special reciter explicit status, colored/legacy owned sources, unrelated audio protection PASS. Two JS modules pass node syntax.
- Final audio module differs from browser-tested ordinary route only in earlier `special-reciter` status return before ordinary source validation; final exact status boundary guard + syntax PASS; no ordinary route or rate code changed. Browser tests therefore remain applicable to ordinary routes, but special reciter physical/browser playback not re-run.

## Frozen SHA256
- Audio module: `2e366244456f9f829ed6d62d768d940ca09f3b0cd343527f0995a53bd3ff295f`.
- Settings module: `f6d0921bc2aea5215d791cd91acc18af6a27ee790bb13e43e3c4932936af562b`.
- Index core patch: `0fdf58c6222e8b6e40bc6422eb745aff0381d4683822567556595f9a34fae713`.
- Source and fixture tests are nonproduction; do not include test harness in APK.

Physical Android WebView acceptance, actual colored dedicated audio app route, and all reciters/all pages not claimed. Owner asks local preparation only; no signing, upload, release or publication by this task.
