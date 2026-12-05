# 브린홀트의 유희 · UI06-FIT 리팩터링 1단계

Python 3.10 이상에서 `games/dtt/`로 이동한 뒤 실행한다.

```sh
python3 build.py --check-baseline --check-js
```

`--check-baseline`은 재생성한 HTML의 바이트 수와 SHA-256을 기준본과 비교한다. `--check-js`는 Node.js로 복원된 JavaScript 블록을 각각 검사한다. 빌드 결과 `dist/index.html`은 브라우저에서 단독으로 열 수 있다. 의도적으로 소스를 수정한 뒤에는 `--check-baseline`을 빼고 빌드한다.

- `index.html`은 기존 진입점과 원본 확인에 사용한다. 이 단계의 소스 수정은 `src/`에서 한다.
- `src/index.template.html`의 삽입 위치가 JavaScript 실행 순서와 스타일 적용 순서를 정한다. 블록은 원래 위치와 스코프를 공유한다. 현재 단계에서는 ES 모듈로 변환하지 않았다.
- `src/media/`는 내장 미디어의 바이너리 원본을 담는다. 예를 들어 `@@DTT_MEDIA:000123@@`는 ZIP의 `000123.*`을 원래 위치에서 Base64로 복원한다. 같은 미디어를 참조하는 곳은 ID를 공유한다.
- `manifest.json`은 기준 DTT UI06-FIT의 Git 커밋, Git 파일 해시, 바이트 수와 SHA-256을 기록한다.
