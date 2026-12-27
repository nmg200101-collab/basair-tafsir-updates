# P470 — isolated candidate reliability, 2026-12-27
Scope: non-live preview only. The current Uthmani font, stored font choices,
Tilawa/Hifz, OTA315 and expanded tafsir feed must remain unchanged. This is
a vector Mushaf edition, not a claim that it is identical to Ana Muslim.

Replaces the earlier preview's in-place page commit with a cancellable
transaction: a complete batch is rendered in a hidden sizing container,
then the visible leaves are swapped synchronously. Failed, superseded and
closed requests release their own handles. The old verified page remains
visible on a failed decode or layout. The shared verified engine stays warm
so closing while I/O is pending does not create use-after-free; all leaf
and byte caches are released. Shadow is cleared when the native follow
no longer reports a target. New geometry is repainted after rotation.
The same hash-pinned resource set and source/word-key verification are used.

Run in the prepared P469 workspace:
```
node p470/test-page-swap.mjs
node --check p470/vector-full-r3.mjs
```
8/8 tests pass using the actual WASM engine and actual verified pages,
including portrait, two-page landscape, error rollback, concurrent page
choice, close during prepare, reopen during a cancelled request and rapid
transitions. 19 allocated and 19 released page handles; peak 3. Color-off
geometry and palette restored exactly in each tested page; verified
ayah-level fallback without word timing proof. The separate 604/604
corpus audit and 62,490 source-record audit are unchanged.

Limitations: this tests the resource transaction and real vector data,
not actual WebView UI, sound, native Android Back, or integrated Hifz.
The prior Chromium launch failed at sandbox socket creation; no attempt
was made to bypass this restriction. Deployment/default changes remain
blocked until actual Android/WebView entry-point acceptance and specialist
Tajwid color review. No release or APK built. The R3 module is under
p470/ and remains guarded by the explicit QA flag.
