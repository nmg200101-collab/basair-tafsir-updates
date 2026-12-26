# P450 — independent Tilawa session identity, source candidate only

Base: signed V720 actual OTA304 sequence 304, Tilawa v412/98 original assets. Two additive Tilawa assets only (append to existing module, no old source or Hifz files modified). No new app or signing performed.

- JS `p450-session.js`: 16680 bytes, SHA256 `f4d8892d2db9662b396264a82851f9f6102c563dd425ed9e76ad8014417c31a5`, blob `29479d1093ac438b6619a2c1c163f4dfd460a36b`.
- CSS `p450-session.css`: 4028 bytes, SHA256 `a19b23854584a5efb6f20853382bd2b450e2f2f03e882a20e4c79ed825196058`, blob `c2a32b558fecc65f7ab6997ba2e28f6a416ae170`.

P327 continues to own verified canonical position capture and restoration; P450 mirrors exact map-validated checkpoints to three local identities, defaults normal Tilawa, and guards in-flight switching against attributing the previous checkpoint to another session. Display options remain shared through current P327 preferences. No memorization progress, completion flags or Hifz mode entry. Existing R109 card is reparented without changing its handlers and P89 Follow dialog is enhanced in place, other four original actions preserved.

QA uses real V720 original factory300, signed OTA304 through actual updater, then test-only append of candidate asset bytes into active local IndexedDB. All 144 exact baseline asset hashes and lengths verified, original RSA signature checked. First final source run R2 passed 12 real checks including exact legacy 2:6 normal resume, no automatic audio, 390px side-by-side layout, existing recording library Back, independent page 3/4/5 identities, Hifz sentinel unchanged. The remaining QA stopped because the legacy Home section is hidden even when its active class is correct (modern Home renders in separate portal); test locator corrected. See `qa/test-r2-partial.log`. No claim of complete QA until the corrected harness finishes; local viewport tests cannot prove physical Android native orientation/audio.

QA command from existing shared project fixture: `node p450-session/qa/qa-test.cjs`. Use the exact final candidate assets under `p450-session/candidate`. Fixture requires `p447-root/fixture/assets/www`, `p447-release/release.json`, `p449-import/overlay304`, and `p447-ui/browser/deb/usr/lib/chromium/chromium-headless-shell`.
