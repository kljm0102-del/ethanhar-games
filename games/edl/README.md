# 수호 전선 v2.67 · 리팩터링 1단계

Python 3.10 이상에서 `games/edl/`로 이동한 뒤 실행한다.

```sh
python3 build.py --check-baseline --check-js
```

빌드 결과 `dist/index.html`은 브라우저에서 단독으로 열린다. `--check-baseline`은 원본 HTML과 바이트 수 및 SHA-256을 비교한다. `--check-js`는 Node.js로 최종 인라인 스크립트의 문법을 검사한다. 의도적으로 게임 소스를 수정한 뒤에는 `--check-baseline`을 빼고 빌드한다.

- `index.html`은 기존 진입점이자 v2.67 기준본이다. 이후 소스 작업은 `src/`에서 한다.
- `src/index.template.html`은 HTML과 원래의 스크립트·스타일 삽입 위치를 보관한다. 삽입 순서가 브라우저의 실행 순서와 스타일 적용 순서를 결정한다.
- `src/js/`의 조각은 기존 스크립트 블록 안으로 조립된다. 독립 모듈처럼 불러오면 스코프와 실행 순서가 달라진다. 내장 픽셀 이미지는 이미지 초기화 조각에 포함되어 있다.
- `src/styles/`에는 기존 스타일 블록이 원래 순서대로 들어 있다.
- `manifest.json`에는 Git 기준 커밋, HTML 파일 해시, 크기, SHA-256을 기록한다.
