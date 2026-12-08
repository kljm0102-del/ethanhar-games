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

### 맨손 주문의 발사 자세

2026-12-08 사용자 결정. 캐릭터가 손으로 공격 주문을 쏠 때는 팔을 적 쪽으로 뻗고 손목을 뒤로 꺾는다. 손가락은 위로, 손바닥은 적을 향하게 한다. 첫 섬광과 투사체의 출발점은 발사 자세의 손바닥 중앙에 맞춘다. 캐릭터마다 보폭과 준비 동작은 달라도 된다. 노아는 반대손에 줄로 매단 마도구를 들고 빈손으로 시전한다.

### 2026-12-08 사이트 업데이트 검증

노아의 맨손 공격, 방어 획득, 완전 방어, 체력 피해 반응을 일반 탐험에 연결했다. 망토의 검은 천과 금실에 중간색이 번지는 문제를 줄이기 위해 중간 자세에 원본 도트 색을 사용했다. 비교 화면의 자동 전투와 저장 생략 코드는 게임에 넣지 않았다. 카드 및 탐험 규칙 자동 시험 42개가 통과했고, 사이트용으로 나눈 파일을 합친 실행본과 개발 실행본의 SHA-256이 일치했다. 배포 직전 복구 지점은 Sites 버전 9다.
