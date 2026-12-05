# ADO three-layer migration — pilot 1 (2026-12-05)
Status: development candidate; not release approved.
Base: 9d8982d4838f955b9176bc00ede9506c58275dd6
Scope: existing source only; no game rules, balance, IDs, assets, or save schema intentionally changed.
- Data: base/story catalogs relocated unchanged; hero catalog extracted from run controller.
- Backend: deterministic legacy RNG extracted from base engine; observer/combat engine relocated unchanged; controller consumes hero catalog.
- Frontend: sound, main UI and styles relocated unchanged.
- Remaining legacy fragments stay in src/js until dependency audit; existing shared bundle scope and manifest ordering retained. These are not yet independent ES modules.
- Existing index.html release snapshot intentionally unchanged. The original baseline hash check is expected to fail after source changes; use python build.py --check-js, then compare behavior with the baseline. Do not replace baseline hash.
Checks performed during editing: exactly one extraction match each, reverse text reconstruction of both consumers, ordered manifest uniqueness, original blob reuse for 23 moves. Full build, node test execution, browser regression, and save compatibility not yet executed.
Run: node --test tests/layer-pilot.test.mjs; python build.py --check-js; then fixed-seed combat/run and browser/save-load regression.
Next: separate remaining mixed content/effects/persistence, define explicit command/state interface, isolate browser-free game core, then migrate frontend to the interface. TypeScript/toolchain migration deferred.

## Data pilot validation · 2026-12-05

Candidate source 62845570116dd7480c43748f808ee79c722d435f was built with `python build.py --check-js`. The rebuilt HTML was 21,717,442 bytes, SHA-256 `851f9aa6092e8c241b73e576de77314602c166b51a6c83848fa167162f3733ae`. The comparison used the checked-in G29 HTML.

- `node --test tests/*.test.mjs` passed all six tests, including serialized catalog equality, starting deck and event references, and old combat saves loaded by the candidate.
- Four heroes × four difficulties × four fixed seeds (1, 42, 32020, 4294967295) produced identical opening battles. Ending three turns without casting gave 192 matching turn transitions. The committed test also compares casting the first playable card, when available, before advancing up to three turns.
- Chromium 131 automated UI checks ran at standard difficulty with seed 32020 for all four heroes. The baseline and rebuilt HTML produced equal saved profiles at the map, battle entry, and turn two. Each baseline save reopened in the candidate through Resume and displayed the battle. No page exceptions occurred on the compared opening-to-turn-two paths.
- Coverage ends at early combat. The remaining mixed data/effect fragments, later campaign screens, and full frontend migration are outside this data pilot.
