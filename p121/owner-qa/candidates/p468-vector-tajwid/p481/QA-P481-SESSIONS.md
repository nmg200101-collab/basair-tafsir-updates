# P481 — QA session and exact canonical position
P450 maintains three independent Tilawa checkpoints, and P462 uses the same
API for theoretical memorize/review. P480's vector overlay did not update the
underlying native page input; the legacy P327/P450 capture would consequently
save the wrong position. The isolated candidate adds a separate vector sidecar
per session and uses the true native canonical map, including vector 145 /
native 144 (6:131). It rejects Hifz listening, review-recording, teacher clones,
and pending identity changes. Resume respects a changed native location;
only a validated matching record chooses the edition-specific page.
The deterministic candidate patches P327/P450 and P480/P475 via pinned SHA
inputs, without editing production files. Four focused local contract tests
passed; JS syntax checked. Full WebView / Android, Back and native audio
Hifz/reciter acceptance are NOT completed. This is not a release.
Native restore V721 is a repack (no full current Gradle/Java source). The
private P88 build repository contains V667 decompiled reference build only,
and its P90 owner-lock explicitly says not exact production source. No
connected Android device or adb has been found. Do not use old native source
as a current production rebuild or claim OS background import. Actual device
and specialist Tajwid acceptance still required.
