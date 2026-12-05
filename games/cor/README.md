# 로스반트 연대기 · 리팩터링 1단계

Python 3.10 이상에서 `games/cor/`로 이동한 뒤 실행한다.

```sh
python3 build.py --check-baseline --check-js
```

`dist/index.html`을 브라우저에서 바로 열 수 있다. `--check-baseline`은 원래 실행 파일의 바이트 수와 SHA-256을 확인한다. 의도적으로 게임 소스를 바꾼 뒤에는 이 옵션을 빼고 빌드한다. `--check-js`는 Node.js로 조립된 스크립트를 검사하고 관전 데이터의 형식을 확인한다.

- `index.html`은 기존 진입점이자 원본 대조 기준이다. 이후 개발은 `src/`에서 한다.
- `src/index.template.html`에는 원래의 HTML, 각 스크립트의 태그와 속성, 스타일의 적용 위치가 남아 있다.
- `src/js/`에는 원래의 단계별 패치와 기본 스크립트의 조각이 있다. 기본 스크립트 조각은 같은 블록으로 합쳐져 동일한 스코프와 순서에서 동작한다.
- `src/styles/`는 원래 스타일 블록 순서를 유지한다. `src/data/`는 관전 체크포인트와 인코딩된 관전 실행본을 원형 그대로 보관한다.
- `manifest.json`에는 기준 커밋, 원본 HTML의 Git 파일 해시와 SHA-256을 기록한다.
