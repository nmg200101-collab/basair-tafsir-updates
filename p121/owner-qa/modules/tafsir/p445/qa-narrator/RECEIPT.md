# P445 narrated location — isolated PREP candidate (not published)

Base exact published OTA301 main `6f1e95325fc6555a99bb1179d2408840088eaf3e`, V720 APK SHA256 `63d08e49e09b2a63e586a47c22882ae5cd3b7a02f3223e70641568b4b7099e60`. No change to published manifest, native APK, protected Tilawa/shared/navigation, or Tafsir feeds/content.

Ordered replacements:
- `modules/tafsir/p435/p435-ayah-reciter-bridge.js` → `modules/tafsir/p445/p445-ayah-reciter-bridge.js`, 6870 bytes SHA256 `37118976bbb093d7aa5aab28c2f1a7d931ab23879efbc73c57107fbcdd2fa505`
- `modules/tafsir/p439/p439-narrator-layout.js` → `modules/tafsir/p445/p445-narrator-layout.js`, 73413 bytes SHA256 `d7822cbbc1c3c193c4e899e39510d49a283b1d5364d24e3158b1b950767ff144`
- `modules/tafsir/p435/p435-narrator.css` → `modules/tafsir/p445/p445-narrator.css`, 5713 bytes SHA256 `146684bd0a871db7a22aedc096549cdfe99995895a7415936340cabf52cf44e7`

Actual native TextToSpeech start/end events and media playing/waiting triggers activate state; visual highlight is a full Quran ayah or exact displayed prose clause where DOM Range and Custom Highlight are available. It is not invented word-timing. No textual DOM rewrite. Separate settings switches for shade and viewport follow; existing autoNext separate. Compact persistent status shows true location and stop/pause/locate controls. Native pause restarts immediately interrupted clause on resume, while exact ayah audio pauses and resumes playback. Automatic next uses existing reader's manualNext API/appended exact row, not reopening current reader; manual scrolling stays free when follow disabled.

Local real app fixture: 144 exact baseline assets checked SHA/size. Existing V720 boot, factory module order, and 6 actual signed feed packages imported and signature/hash checked. 17/17 local browser checks final, JS page errors 0, including concise displayed clause selection, shade/follow independent toggles, cancellation/pause/resume, expanded 1:4→1:5 exact audio URLs and prior verse retained. QA uses controlled native callback and media-event transport only (not physical Android or audible playback); Android hardware testing still required. Existing Quran recording source and natural rate 1× unchanged. Read `qa-narrator/test.log` SHA256 `ae0b87237090346f1a6cbab6904a53992e87cac3a0f59cb158648b1bc115be5b`. No CI, no signing, no merge or publication.
