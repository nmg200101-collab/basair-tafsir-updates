# P446 reference reader — verified integration receipt

Source-only, no production publication, signing or paid CI.

Base: V720 signed APK SHA256 63d08e49e09b2a63e586a47c22882ae5cd3b7a02f3223e70641568b4b7099e60; genuine signed OTA302 main 56b79933da812a00d693e40606e5b0fd43b67149. Local Chromium 156 actual application entry, previous P445 reader shell, candidate injection into test profile only.

## Manifest replacements (preserve ordering)
- modules/tafsir/p445/p445-source.js -> modules/tafsir/p446/p446-source.js SHA256 53263468d884847e1e0373e5c9a86262e212b3a9c7c2998cd159588c0d778a2f
- modules/tafsir/p445/p445-manual-feed.js -> modules/tafsir/p446/p446-manual-feed.js SHA256 c9ff3fd74064f70c4416c5990382b3849f149b22b6de1282de0f72d94be9fdbe
- modules/tafsir/p442/p442-source-exact.js -> modules/tafsir/p446/p446-source-exact.js SHA256 5174537ac092c1e8f32a47872d6db738c56fe509c37f91a024dfaff7eb19d32a

## Exact tested dependency snapshots
- p446-reference-content.js 7d430afaa34c89513ee3adcd1bfeccf81194baf2d795ee75cd0f1bd16d0dcff5
- p446-tafsir-packages.js 1a3ca87f47a63ade8e5158bcc4ea2035c5681065e3c2087a751e2ee6759e6fe5
- p446-tafsir-packages.css 1c727b49a3e57bebec11ac9018975b2eaa441f7653eac07880fd95eb861c6e1b
- Genuine production-key signed reference catalog rev2 SHA256 29a32d7abddfd29f926c17e690259f57e0350d7e908ad315676f8aee0c590ec9. Seven approved books with independent exact provider/key and signed coverage 6236 ayahs/book; total 798 surah shards validated by data workstream.

## Results
Final integration PASS 11/11 and JS_ERRORS []. Exact signed OTA302 profile retained; genuine catalog with seven distinct source keys; real signed first-surah Tabari installed and exact text displayed; real signed Shawkani installed and displayed distinctly; delayed previous verified source cannot overwrite selected source; wrong ayah coordinate deliberately rejected; P445 previous/next preserves source; Baghawi legacy key maps to current authenticated Quranpedia variant without duplicate/QUL attribution; native Back preserves selected reference index; original Basair concise digest unchanged; offline restart reads verified stored reference content. Five modern controls, shared reader. Genuine content served by local deterministic HTTP from signed packages (not mocked content); only deliberate fault injection delayed valid data and changed coordinate for negative test.

Initial baseline R1 confirmed no unapproved new source enabled with empty catalog (Zubda explicitly unavailable; Wahidi omitted); signed expanded pack 11 ayahs retained in native shared shell; first managed source without local text showed explicit real download button and did not automatically fetch a full book; only after user action actual first surah downloaded and paused. R1 then correctly rejected provisional engine response missing type; partner added type and final R2 passed all 11 checks (resume-final.log). Basair concise underlying digest 529bdbc58139c13c32dbaefc46fbf0c4bbed07ff36c1060856ed7124545153bb.

No change to Tilawa, no fallback to different tafsir, no unverified package or rights claim. Reader only trusts verified catalog/identity, exact coordinates, title/key/provider/version and license/attribution; source version cache bounded and invalidated on trusted engine events. Verified local first-surah reads only, not full-device download of seven complete books. Android physical device, actual public delivery and final publication not tested by this branch.

Logs: resume-final.log SHA256 0f26409cdcaee6d99458514ce065504be1d76feb9556451a5f299151eec79ec5; verified-baseline-r1.log SHA256 3ea381999482803db6c89cc3ceaab6815b287bce65228c488c6b625e85f6bda4.
