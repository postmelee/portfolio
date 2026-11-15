# 포트폴리오 내용 최신화 — 2026-11-15

기존 레이아웃과 경력, 측정 조건이 기록된 과거 성능 사례는 유지했다. 날짜가 붙은 과거 WAU·다운로드 수를 현재 사용자 수로 바꾸거나 최신 수치를 추정하지 않았다.

## 추가·보완

- rhwp for Slack: 공개 README의 설치→PDF/이미지→외부 편집→같은 스레드 저장 흐름과 공개 베타 범위. `src/editor/reconnect.ts`의 취소 시 편집 유지, 파일 접근 진단 코드를 확인했다. Marketplace 등재 완료를 주장하지 않는다.
- Windows/Linux 알한글: 공개 README의 v0.1.3, rhwp v0.9.0, OS 통합·설치·업데이트 검증과 Windows 코드 서명 부재를 반영했다.
- macOS 알한글: v0.2.4 공개 안내의 편집 오류 복구와 로컬 글꼴 조판/출력 통합을 추가했다. 과거 v0.2.2 성과는 이력으로 보존했다.
- Firefox: Bug 2075807과 Firefox 159 릴리즈 노트를 연결하고 패치 작성이 아닌 조사·재현·제보로 역할을 명확히 했다.
- Pear: `master/README.md`의 v0.1.1 Rosetta 공개판과 실험 중인 Rosetta-free 트랙을 구분했다. 게임·하드웨어 범용 호환을 주장하지 않는다.
- Drum VRM: `main/README.md`의 MIDI→Rust/WASM→Three.js 연주/영상 흐름과 공개 Pages/저장소 기능 범위 차이를 반영했다.
- Hyper-Waterfall: 사용자가 요청한 영문 `Case study` 링크로 rhwp Discussion 2252를 추가했다.
- rhwp: 작성·통합 PR 검색과 코드 리뷰 검색을 별도로 연결했다. 단순 병합만 한 PR을 authored/reviewed 목록이 모두 포괄한다고 주장하지 않는다.

## 근거

- https://github.com/postmelee/rhwp-slack/blob/main/README.md
- https://github.com/postmelee/rhwp-slack/blob/main/src/editor/reconnect.ts
- https://github.com/postmelee/alhangeul-tauri/blob/main/README.md
- https://postmelee.github.io/alhangeul-macos/updates/v0.2.4.html
- https://bugzilla.mozilla.org/show_bug.cgi?id=2075807
- https://www.firefox.com/en-US/firefox/159.0/releasenotes/
- https://github.com/postmelee/pear/blob/master/README.md
- https://github.com/postmelee/drum-vrm/blob/main/README.md
- https://github.com/edwardkim/rhwp/discussions/2252

## 검증

- `npm ci --cache /tmp/portfolio-npm-cache --ignore-scripts --no-audit --no-fund`: 성공.
- `npm run build` (TypeScript + Vite): 성공.
- `git diff --check`: 성공.
- 로컬 Chromium 시각 확인: 실행 환경의 socket 권한 오류로 미실행. 기존 UI 코드는 변경하지 않음.
