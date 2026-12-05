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
