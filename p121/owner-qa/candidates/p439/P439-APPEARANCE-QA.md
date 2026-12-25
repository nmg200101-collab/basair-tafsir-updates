# P439 — unified application appearance and ordinary text selection (candidate)
Base: exact V719 factory base 292 and real signed OTA297 (main d62645379eec0dd93770ef69f96146b1aba08001). Release SHA256 7b847fa7f1a25e2c83d979a8adc322d64a2b436433dd126c471d3a31a7bb184e. QA validates every declared asset byte hash and installs OTA297 through the existing pinned RSA/Ed25519 native universal updater before staging a LOCAL test-only active module candidate.

## Candidate integration
Remove old `modules/tafsir/p437/p437-brightness.js` descriptor (4770 bytes, SHA6515f61a1b7ebe235afdec4ad74cb920d8ff403dd087615ed1b3a0a662924b2f). Keep existing P437 Tafsir UI modal/overlay CSS intact (its selectors are global IDs). Add both new assets in new protected `shared` module version 1 (or appropriate monotonic version on an already installed shared module). Root must retain the existing protected-module signature/owner-approval checks and include shared alongside other protected modules in the approved release.

- `modules/shared/p439/p439-appearance.js`: 7323 bytes, SHA256 7018416d08a324525a63cf9923d8c0bf07f7690d7b83a53c9eeb3120be45fe05
- `modules/shared/p439/p439-appearance.css`: 990 bytes, SHA256 786b15746abf8c918839e22b818f0c34ad1daba2cdbaace4abbae0b1b84a03c0

No native module, updater, signing, protected Tilawa assets, phonetic or recitation resources changed. No Android OS hardware brightness APIs; 40–100% application-only dimming relative to current OS brightness.

Existing home `[data-bq="theme"]`, general section `#bqP26Theme`, and Tafsir reader `#basairTafsirB231Night` short clicks continue existing native `toggleNight()` through `#theme`, persisting `basair:dark`; long press opens one global app-brightness settings panel. Previous P437 stored brightness migrates from old `basair:tafsir:p437-brightness`, saves `basair:appearance:p439-brightness` globally with legacy compatibility on rollback. Modal uses exact existing `#p437Brightness`, `window.__BASAIR_P437_BRIGHTNESS__.open/close/apply/status` and brightness-change event; no competing global Back owner or property wrappers. Integrate Home Back via the separate centralized navigation candidate; existing native Back index and reader verified below.

CSS disables accidental default selection and touch callout on ordinary text; the capturing default-event handlers prevent selectstart/contextmenu only outside text inputs, textareas, and genuine contenteditable areas, preserving event propagation for app actions. Existing dedicated word tap/hold, app clipboard/share handlers and explicit inputs remain. Any true Android WebView-native action-mode behavior beyond this mobile Chromium local test still requires physical acceptance.

## QA
Harness `appearance.cjs` SHA256 bd00ef1bc04131270f8f7b996112d4ae5d69104cfc757c9e9d6db87445f68d79. Final log `appearance.log` SHA256 44c644df34ecb855ac39ce289a8183d24771dfbdde71b16b2f9536f500f40231. Verified actual final 13/13 checks, zero JS errors. The local staging injects the previously tested exact P438 JS assets and these shared assets into an isolated test IndexedDB after the genuine 297 installation; it does not sign, publish, or simulate signed acceptance of the final combined P439. Scene tests are actual Home, Tafsir index, Tafsir reader and Tilawa landscape controls on V719 headless Chromium mobile viewport.

- Previous 85% migrated to Home.
- Native short tap toggles day/night, persisted to native key; long tap opens same modal without toggle in Home, index, reader.
- App-wide 70→65→60 brightness retained between views; native Back closes settings in index and reader and preserves their current route; Home manually closed via panel button pending combined Back test.
- Selection/contextmenu default prevented on actual index card while the application receives its event, computed user-select none; ordinary document selection cleared.
- Actual Tafsir search input selection [0,7] retained, default contextmenu allowed; synthetic textarea/contenteditable also preserve selection/contextmenu and user-select text.
- Actual reader contextual More → نسخ الآية invokes clipboard with 77-character real ayah content (isolated clipboard mock verifies payload, not OS clipboard).
- Cold app reload retains 60% level and native night true without changing OS brightness.
- Actual Tilawa landscape at page5, surah2 ayah25 word1: short tap opens meaning; held click opens grammar for identical word. Frozen 96-byte-descriptor digest db3ac61e73751bf91b2b48d6661667243f9652376a159cd0afd608028f79f2e4 unchanged.

Native Android hardware acceptance is pending, particularly OS selection toolbar behavior. No candidate signed or published by this QA.
