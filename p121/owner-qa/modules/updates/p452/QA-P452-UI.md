# P452 additive updater UI R2 — local receipt

Source baseline V720 (APK SHA256 63d08e49e09b2a63e586a47c22882ae5cd3b7a02f3223e70641568b4b7099e60); verified genuine signed OTA304/305 manifests and exact 144/146 asset sets.

Final code:
- modules/updates/p452/p452-updater-ux.js SHA256 64f73758f05b7b7cbea5cc439520c6b7b1ad26fb62d421f7d5216077d7ba29f8
- modules/updates/p452/p452-updater-ux.css SHA256 5d47a65aaff6913d6f832f58c227112b65607fc7f8256fd0ace3100910636b45

Install CSS before JS as eager update module assets after normal modules. No changes to core, signatures, release counters, user content, or permission settings. UI uses read-only public info/check plus pending trial read-only state and optional user-requested hashes. Existing core owns update transfer/authorization and activation. Optional auto delegates existing signed process only with prior automatic preference, visible home, safe idle. Existing V720 core has independent poll; native/embedded recovery requires separate APK work. Same-sequence retry is not attempted.

Actual signed fixture (R1/R2 shared receipt code): 17 PASS, including reproduced interrupted 305: highest=305, active tilawa412/tafsir62, former signed offered incorrectly newer=false, new receipt accurately flags only two mismatches, recheck leaves state unchanged. Mobile screenshot shows actual red ! badge on home bell. Final harness assertion used v521 selector, but actual home uses data-bq=notices; not an actual badge failure, not claim complete click QA. R2 delegates actual home native history-aware updates-open route and places banner clear of header.

Focused R2 UI fixture (synthetic state, not signed): 7/7 PASS changed-source badge; matching home card + update-center route; pending; trial; matched not hashes; mismatch only; stale feed unknown. Node syntax PASS. Physical Android, OS background, final actual signed 306 activation and exact final R2 integration are not verified by this receipt.

No production publication or signing.