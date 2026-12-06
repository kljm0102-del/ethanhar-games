# ADO G29 — refactor stage 1 (local candidate)

## Build
Python 3.10+; Node.js is optional for syntax checking.

```sh
python build.py --check-baseline --check-js
```

Open `dist/index.html` in a browser. For later intentional code changes, omit `--check-baseline`; it checks the exact original, not gameplay correctness.

## Source layout
- `src/index.template.html`: original markup and tag attributes with substitution markers.
- `src/styles/`: 17 original CSS blocks in original order. Embedded fonts and art remain inline within CSS.
- `src/js/`: preamble and 33 original bundle sections; `manifest.json` records ordering. These are build-time fragments, not independent ES modules. Keep the existing closure scope and ordering when editing. File labels are descriptive working names, not verified public APIs.
- `build.py`: dependency-free, byte-preserving assembly to a standalone HTML.

## Evidence and scope
GitHub main baseline commit: `6a7577af31689c70881bdad9cf8203761e7f6d0e`. Original ADO blob SHA-1: `23675395e1fbea368a4a6e1cc070ba34327a1210`, matched against local bytes. Original and rebuilt HTML: 21,717,386 bytes; SHA-256 `80a88ad81b18f15212b7ea14cfc4bb23583656b613c90d3e0234912e2a9b03aa`; cmp identical. Node syntax check passed. Chromium navigation was blocked by environment policy for both local file and local HTTP; runtime and gameplay testing not completed. No rules, values, assets or save keys were changed in the rebuilt file. No external publication, remote commit or merge was performed. Original has an operator-only/no-distribution label; confirm publication scope before any push to public repository.

Next: baseline browser regression, isolate actual ES module dependencies and extract embedded media (with licensing checks), then evaluate build/test framework migration. Keep the standalone build requirement until explicitly changed.

## Three-layer migration pilot
See `docs/three-layer-pilot.md` for the partial migration, remaining legacy fragments, and validation requirements. For new source use the manifest paths. The original baseline hash is historical; do not use `--check-baseline` as a gameplay test for the modified source.
