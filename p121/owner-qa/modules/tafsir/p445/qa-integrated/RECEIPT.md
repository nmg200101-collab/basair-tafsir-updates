# P445 integrated source candidate — V720 / OTA301
Base: 6f1e95325fc6555a99bb1179d2408840088eaf3e; V720 original-signer APK SHA256 63d08e49e09b2a63e586a47c22882ae5cd3b7a02f3223e70641568b4b7099e60.
No publication, release manifest, signed content feed, Tilawa, shared or navigation changes.
Replace in exact original manifest order (all under modules/tafsir):
- p435/p435-ayah-reciter-bridge.js -> p445/p445-ayah-reciter-bridge.js, 6870, 37118976bbb093d7aa5aab28c2f1a7d931ab23879efbc73c57107fbcdd2fa505
- p439/p439-narrator-layout.js -> p445/p445-narrator-layout.js, 73413, d7822cbbc1c3c193c4e899e39510d49a283b1d5364d24e3158b1b950767ff144
- p443/p443-manual-feed.js -> p445/p445-manual-feed.js, 55789, 89c0fbc0bc2e7b196c7c9566e45690585a478a4e7fead4d92dd46740360ef1c1
- p443/p443-source.js -> p445/p445-source.js, 31753, cee116e30584734caea1afaeef190133d8f760e1dde3c9dd87d6569c16099b45
- p435/p435-narrator.css -> p445/p445-narrator.css, 5713, 146684bd0a871db7a22aedc096549cdfe99995895a7415936340cabf52cf44e7
- p443/p443-expanded.js -> p445/p445-expanded.js, 26450, 57377c49204e6a8c0514074d4aa14a1b0f0410d5eb62de3517dd0bb88ace508e
Reader agent independent 9/9 exact active signed OTA301 then R3 local overlay (JS errors zero; anchor residual 0). Offline expanded first-open 1930ms, cached next 98.3ms measured locally, no actual Android timing assertion. Source receipt branch 24eac3c1c6fc2c31377c7486e0a523d963f073f4.
Narrator agent 17/17, source e7c4aa8e80dd2b8a450feab6fcdb9de886c76890. Root integration: verified all 144 OTA301 base assets, substituted six exact assets; 17/17 PASS, zero JS page errors, live signed feed 6 packs, concise TTS mock callbacks, expanded actual recorded URL selection and simulated media events, independent toggles, pause/resume and automatic next retaining previous verse. Physical Android audio not verified; no unsupported word-level timing claim.
Logs SHA256: reader-r3.log c95e4b30aa1fd03040809f2cb7297caf9058b70c179eb2753acb3d0003fe5619; narrator-integrated-r3.log ae0b87237090346f1a6cbab6904a53992e87cac3a0f59cb158648b1bc115be5b.
