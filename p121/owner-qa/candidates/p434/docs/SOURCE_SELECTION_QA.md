# P434 selected Tafsir source integrity — actual user-route QA

Base exact V719, live OTA293 with all 96 Tilawa assets verified, approved restored Tafsir UI, P434 offline source adapter. Source-exact supplement only: `modules/tafsir/p434/p434-source-exact.js`, SHA-256 `045a8b9695c7f1ab04c0da0c56ce986c196a5b52384611c38d7abb085b095847`, commit `883746ba606e6e06c88e68deb909795095b74e0c`.

## Reproduced root causes

- In actual V719, choosing `tahrir` via visible `#bqTf117Type` set both native index control and state to `tahrir`. Tapping actual surah card `[data-t104-surah=1]` then entered reader with state `basair` and Basair editorial body. STEP104's index.html card handler hard-coded `T2.open(Number(s),1,'basair')`.
- STEP5's private next-verse data handler explicitly substituted Basair on any external missing/failure, while adding Basair `quickSummary` to all book types, even genuine external content. This was removed from the actual rendered external rows (not hidden) and replaced with named exact-source lookup through existing B258 or explicit unavailable/reference state.

## Implementation boundaries

- Intercept only actual active Tafsir index surah-card route before old handler, using selected visible/native source. Existing jump/search and explicit resume paths left intact.
- In Tafsir reader only, remove stale other-source rows, Basair summaries and fallback bodies. Validate named source record type, surah, verse, source key/provider/explicit conflicting provenance and actual cached displayed text before exposing genuine external field. Pending/unavailable field has selected name and retry/source link; Muharrar official link remains without copy of protected prose.
- Existing B258 per-ayah access stays intact; public named record retrieval used by comparison/export rejects conflicts only in Tafsir context. Narrator's existing pending-field exclusion applies, no hidden Basair text left to read/copy. No additional source endpoints, source prose, package writes, Tilawa, shared navigation or update changes.
- Do not claim unavailable named books have complete offline copies or fabricated text.

## Actual browser QA PASS

In same real persistent fixture with previously downloaded genuine verified Muyassar 114/6,236:
1. Selected each of 9 visible sources via actual index control and actual surah card: Basair actual editorial meaning/fields; Muyassar genuine cached exact 1:1; Saadi, Ibn Kathir, Baghawi, Qurtubi, Jalalayn, Tahrir explicit selected-source unavailable while offline; Muharrar explicit selected official-link-only state. No alternate-book Basair content, quick summary or fallback in any external row.
2. Actual legacy next renderer route: Muyassar 1:2 genuine cached exact text; Tahrir and Muharrar next retain selected named unavailable/official-reference state on both rows. No hidden or visible Basair summary/fallback.
3. Rapid Tahrir → Saadi → Muyassar, final state and actual text genuine Muyassar; stale async source result did not replace.
4. Intentionally conflicting **isolated test-only** legacy record (`type=tahrir`, explicit Basair source, wrong Muyassar source key, actual Basair field) rejected in reader and public B258 retrieval route used by export/comparison. No production/user data changed.
5. Basair editorial prose SHA unchanged `8e7d65bcd4f1583974ce646997550924443eaf4a3c973d971329e8c82b362591`; zero JS page errors. All external network blocked in fixture except previously verified local cache; no new external text claimed.

Exact PASS log SHA `fed8301ceff1059a7fddc0a2b883dd3897aba4783b90c92b59bcae7c3d6bf8a8`; reproducible harness `tests/qa-source-exact.cjs` SHA `0a8311e35435fdbbc1a19ec94f7813822b530db959ac52dc2fa54c6fe39d315a`. Physical Android acceptance and signed release are subsequent root work; this branch changes no release manifest or production feed.
