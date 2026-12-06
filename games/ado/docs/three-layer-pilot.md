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

## Card and relic catalog extraction · 2026-12-06

Based on 5b5e553dd2438af80023efa2a68195a652752483. The 94 card definitions and their starting-deck and condition data live in `src/data/cards.js`. The eight relic definitions live in `src/data/relics.js`. The card-pool logic in `src/backend/card-pool.js` still filters by the run's pool version and character, and computes the existing shop prices. Combat and relic effects keep their existing implementations. The change still uses the shared G29 bundle scope.

The build and all seven Node tests passed. They compare serialized catalog ordering, every card price, reward eligibility and order across legacy, expanded and draft pools, and opening combat with old saves over 64 hero, difficulty and seed combinations. The standalone G29 reference HTML still matches its original SHA-256. The new build is 21,717,713 bytes, SHA-256 `b589b83467f88ba02b9c10a93f727d708fae501b1b36cababd7ee26fdce9e84d`.

Chromium 131 at a 390px viewport matched the two pilot builds at seed 32020 when accepting a card reward, recovering the Academy Shield Fragment at the entry event and reading its award panel, and buying a card at the first shop. Both builds produced identical saved profiles after each action. The candidate reopened each resulting save through Resume, including the baseline saves. The starting positions were prepared with the existing engine and controlled early victories. This was an interaction regression sample, not a full campaign playthrough or a physical-device test.

## Campaign commands and save routing

The campaign session runs gameplay and tutorial commands through the existing feedback observer. It owns the campaign storage adapter, current and legacy save-key precedence, the tutorial flag, and discovery/archive synchronization. The screen still chooses a command, renders the outcome, and controls animations, focus, and sound. Spectator progress continues to update the guest profile only. The save schema, game balance, and G29 reference HTML are unchanged.

The build and ten Node tests passed. The session tests compare rejected and accepted casts and the next turn against G29 (including feedback events), exercise all four save keys and backup round-trips, and check tutorial and spectator isolation.
