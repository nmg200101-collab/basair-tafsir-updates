# P471 — navigation intent, QA-only candidate

The P470 page swap preserves the visible page over a failed load, but rapid
Next taps previously calculated from the last committed page, losing input.
Rotation also used the committed page and ignored the first pending load.
P471 tracks the newest intent separately, and reissues that intent on
rotation (including the first opening); failures restore the last verified
page, and close invalidates pending requests. No changes to existing fonts,
preferences, signed OTA315, or expanded tafsir channel. The preview remains
behind the explicit test flag; not the official/default font.

Local actual-WASM tests: seven new scenarios, all passed, 20 allocated and
20 disposed, verified canonical words, marks and color restoration on the
pages used. Includes fast consecutive Next, reverse pending navigation,
rotation during first load and pending jump, failed asset rollback, page
boundaries and reopen. Run `node p471/test-nav-intent.mjs` in P469 corpus.

The full integration runner was upgraded to exercise the actual UI Next
control and to treat missing audio playback/shadow as a hard failure rather
than logging and continuing. The P470 runner retry on 27 Dec at 10:46
failed before Chromium could start: OS socket creation not permitted, even
after an authorized escalation attempt. Therefore no WebView, Android,
audio or Hifz acceptance is claimed. The R4 runner is prepared, unexecuted.
Specialist Tajwid review still required. No publication or APK build.
