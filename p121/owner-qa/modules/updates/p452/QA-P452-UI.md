# P452 additive updater UI R2 — local receipt

Source baseline V720 (APK SHA256 63d08e49e09b2a63e586a47c22882ae5cd3b7a02f3223e70641568b4b7099e60); verified genuine signed OTA304/305 manifests and exact 144/146 asset sets.

Final code:
- modules/updates/p452/p452-updater-ux.js SHA256 64f73758f05b7b7cbea5cc439520c6b7b1ad26fb62d421f7d5216077d7ba29f8
- modules/updates/p452/p452-updater-ux.css SHA256 5d47a65aaff6913d6f832f58c227112b65607fc7f8256fd0ace3100910636b45

Install CSS before JS as eager update module assets after normal modules. No changes to core, signatures, release counters, user content, or permission settings. UI uses read-only public info/check plus pending trial read-only state and optional user-requested hashes. Existing core owns update transfer/authorization and activation. Optional auto delegates existing signed process only with prior automatic preference, visible home, safe idle. Existing V720 core has independent poll; native/embedded recovery requires separate APK work. Same-sequence retry is not attempted.

Actual signed fixture (R1/R2 shared receipt code): 17 PASS, including reproduced interrupted 305: highest=305, active tilawa412/tafsir62, former signed offered incorrectly newer=false, new receipt accurately flags only two mismatches, recheck leaves state unchanged. Mobile screenshot shows actual red ! badge on home bell. Final harness assertion used v521 selector, but actual home uses data-bq=notices; not an actual badge failure, not claim complete click QA. R2 delegates actual home native history-aware updates-open route and places banner clear of header.

Focused R2 UI fixture (synthetic state, not signed): 7/7 PASS changed-source badge; matching home card + update-center route; pending; trial; matched not hashes; mismatch only; stale feed unknown. Node syntax PASS. Physical Android, OS background, final actual signed 306 activation and exact final R2 integration are not verified by this receipt.

No production publication or signing.

## Final signed recovery — 2026-12-26
Exact V720, signed 304→interrupted signed305→signed306. Complete real browser/storage test 26/26 passed; audit 148/148 actual bytes and runtime injection, all five active modules match, cold restart survives, zero JS/module errors. Hifz sentinel preserved and actual Tilawa session selector and Tafsir import code recovered. Final manifest SHA256 2db93f00814980d8402a81ce4fdd1eacee1466fc370e50f5b61830f8d61be7f9. Test log SHA256 beffce6823e16df8c9614807b2654c7823c4cba089d7837d3bc0337687fe8852. Owner requested corrective republication after incomplete OTA305 activation at 09:53 Yemen. No phone acceptance or embedded core repair claim.

```
PASS 1 304 exact asset SHA/length 144
PASS 2 signed 304 verified V720 key
PASS 3 305 exact asset SHA/length 146
PASS 4 signed 305 verified V720 key
PASS 5 306 exact asset SHA/length 148
PASS 6 signed 306 verified V720 key
PASS 7 factory300 genuine commit interrupt scenario
PASS 8 signed 304 offered
PASS 9 genuine signed 304 staged
PASS 10 OTA304 actual activation
PASS 11 signed 305 offered
PASS 12 genuine signed 305 staged
PASS 13 REPRODUCED old modules + highest305 after interrupted boot
PASS 14 same signed update falsely not offered despite both newer versions
PASS 15 new sessions absent while UI says305
PASS 16 signed 306 offered
PASS 17 genuine signed 306 staged
PASS 18 new updater UI observes genuine signed recovery state
PASS 19 actual signed higher306 recovers both rolled modules
PASS 20 Hifz sentinel survives signed recovery
PASS 21 recovered actual Tilawa selector
PASS 22 recovered Tafsir import script exact
PASS 23 recovery persists cold reboot
PASS 24 actual center confirms all active modules match signed 306, no false pending
FINAL_RECEIPT {"phase":"verified","info":{"appVersion":720,"sequence":306,"modules":[{"id":"tilawa","version":414,"label":"التلاوة"},{"id":"tafsir","version":64,"label":"التفسير"},{"id":"shared","version":1,"label":"الوظائف المشتركة"},{"id":"navigation","version":1,"label":"التنقل"},{"id":"updates","version":1,"label":"التحديثات"}],"pending":false},"manifestSequence":306,"changes":[],"verified":{"ok":true,"bad":[],"assets":148,"sig":"[306,null,false,null,[[\"tilawa\",414],[\"tafsir\",64],[\"shared\",1],[\"navigation\",1],[\"updates\",1]]]","seq":306,"at":1798268942495},"checking":false,"auditing":false}
PASS 25 actual 148 source byte and runtime injection hashes verified on 306
PASS 26 zero page/module errors interrupt
RESULT 26 PASS
```
