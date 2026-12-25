# P436 Tafsir UI and independent grammar acceptance

Base: V719 exact Android APK sha256 3bd6886677d8f6fe35c41d4bcab0a30a36a6906b2dc2ec5ac7b2b8fa3fbcdff5; exact signed OTA295 main 961ee38a8b04dbda7bfb03ce29d0d74f62110af2. All 133 signed assets checked by size and SHA256 in independent headless Chromium actual V719 receiver fixture. All 96 Tilawa assets remain unchanged. This is local UI/receiver evidence, not a signed-release or physical Android acceptance claim.

Source commit 287e3e38de07450802f113e22815fce9499d3393, branch prep/basair-p436-ui-20261225:
- p436-grammar.css 71ebad9b6fab7fbeecdd4eaf20c576778a2582c1505bc5cb06c9fba3774e00b8
- p436-grammar.js f45a4bc7be85847a27e20a59a96733eefe59233a3649d55a68728c73fc55e870
- p436-tafsir-ui.css 2932c210b2becdeacc96eb20d44e8e9f0c9422071ba19987ebb9dbfbe49e634e
- p436-tafsir-ui.js 351d2e54c4a9fa4eeab1d8de6548f9a88d7edc770bacaa9668babbdeebf78851
- p436-narrator-layout.js b3099156fb9a87fef8c50e24117c5085e3f322f539acae5031a8ce0ce2d10b65

Integration: replace p435-tafsir-polish CSS and JS and p178-tafsir-native-back JS. Keep p178 reader compat and other existing modules. Replace p435-narrator.js at exact previous manifest location (after ayah bridge). Only changes in this narrator file are layout sizing inside sizeChip, no audio/gesture transport edits. Grammar JS precedes UI JS, which owns grammar mounting and modal Back. Grammar/UI CSS appended after legacy. Source adapter from separate source workstream before p434-source-exact, retain p435 expanded data engine.

## Actual combined reader cases
15/15 pass, qa/p436-ui-local.log (SHA 7da2f8f2cca8f49bd786dc5dd040d1880ca1a5a6d89b9dc7dc7e763ff8512c65), zero script errors: standalone grammar Home index/search, authentic 2:255 entry and sequential 2:256, type/source/saved/last position and ordered Back; four equal 56px index tiles; five lower strip controls, narrator touch-hold modal Back; More->note->Back preserving reader; favorite saved sheet Back; comparison sheet Back; display shape Back; export Back; contextual selected-word sheet Back; follow and follow settings Back; contextual grammar exact row 1:2 and original scroll 451 -> 451; actual native downloads close; expanded library -> expanded reader -> index -> Home; P433 preparation panel Back unchanged. Distinct deliberate Back presses 160/180ms apart accepted. Immediate double dispatch was not separately measured; native OS nested select and physical Back gestures remain device acceptance. Source adapter separately tested by its owner; no duplicate source QA assertions claimed by UI workstream.

## Exact final layout and narrator cases
qa/p436-narrator-layout-local.cjs SHA 597ef8fe489dc5853c99fe61b76a2defe6b0120632e7cd8e1b3efaf16221a425; qa/p436-narrator-layout-local.log SHA 99134909166c8d3ae8c25c6dbbfb8f553454aed160fdeed308c9db646ae6911a. Exit0, 7/7.
- 390px: five 64.39-64.41px ×40px controls, all hit-tested; 320px: five 50.39-50.41px ×40px controls, all hit-tested; gap between dock and article bottom 8px, no ghost note chip. Compare pre-fix 58px gap due original inline-important note chip. Existing note operation retained under More.
- Actual touch hold opens mode/reciter settings, hardware-equivalent bqNativeBack closes it; real short press and active Stop remain visible, no clipping.
- Exact Maher 1:1 URL and natural playback 1×, stop during recitation, no future TTS.
- Exact recitation end then Tafsir TTS in order, no duplicate recording; real Stop.
- Deterministic actual visible mic stop at ended event, stage empty/running=false/tts=0 and no future TTS. Earlier Playwright pointer action could exceed the actual 420ms inter-stage window; real pointer Stop independently exercised in first two tests. No production audio change.
- Tafsir-only no recitation request and restart; exact Husary current Tilawa reciter in Quran-only, no TTS; failed recording does not silently speak Tafsir; one visible mic, dark no clipping. Native Arabic TTS and media completion mocked; physical Android audio not verified.

Local screenshots final-strip-390.png e41306b834b108ef8ce9724d600a9b380ea208cf7d08a285f4b9dcde50910791; final-strip-320.png a47e430acec9b883c3350713a53e78a6c538115d3eddbee930d94b4aa7249040; running.png 59dfe3bf48155d8b2c19bee24a39ce6afe0cdfaeb9a3bdf858a0674d9d094387. Visual check confirmed clean, equal strip, clear active Stop. No publishing or signing performed in this workstream.
