# 한국어·영문 포트폴리오 및 공유 이미지 초안

`origin/main`의 `befe383`을 기준으로 `codex/social-preview-drafts`에서 작성한 검토용 변경이다. 공개 배포, LinkedIn 수정, 실패한 Pages 실행 재시도는 수행하지 않는다.

## 재현 및 검토

```sh
npm ci
npm run build
npm run test:social
npm run preview:social
npm run preview -- --port 4176
```

- 한국어 홈: `http://127.0.0.1:4176/portfolio/`
- 영문 홈: `http://127.0.0.1:4176/portfolio/en/`
- 상세페이지: `/portfolio/projects/{id}.html`, `/portfolio/en/projects/{id}.html`
- `.preview/social/index.html`: 전체 공유 이미지, 이전/이후 비교, 360px 썸네일.
- `.preview/social/{main-comparison,bilingual-main,project-cards,mobile-thumbnails,all-projects-ko,all-projects-en}.png`: 검토용 합본.
- `dist/og-image.png`, `dist/og-image-en.png`, `dist/social/{ko,en}/*.png`: 메인 2종과 프로젝트 36종, 모두 1200×627.

OG URL은 최종 공개 주소 형식이며 공개 서버에는 아직 반영되지 않았다. 검토 서버는 로컬에서만 실행한다.

## 메인 카드

기존 SVG→PNG 생성 방식과 1200×627 캔버스를 사용한다. 메인 카드에서 사진, 학력, 상단 포트폴리오 표기를 제거했다. 이름, 역할, 대표 문장과 연락처를 흑백으로 구성해 왼쪽에 맞췄다. 연락처는 28px이며 텍스트 묶음은 세로 가운데에 배치했다.

과거 커밋의 렌더러·글꼴 환경은 고정되어 있지 않았다. 이번에는 공식 Noto Sans KR 파일과 fontkit/resvg 버전을 고정하고 글자를 SVG 윤곽선으로 변환한다. 과거 환경의 글꼴 대체에 따른 픽셀 형태까지 동일하다고 주장하지 않는다.

## 데이터와 공통 생성기

- `src/data/projects.json`: 기존 한국어 프로젝트 본문과 공개 여부·순서·근거 링크.
- `src/data/locales/en.json`: 본문, 메뉴, 섹션, 수상·학력, rhwp 상세 사례의 영문 번역. 누락된 한국어 번역은 오류로 검출한다.
- `src/data/social-cards.json`: 공개 프로젝트 18개의 역할, 실제 본문/스택에 근거한 기술 3–4개, 두 언어의 한 줄 설명.
- `src/data/project-content.mjs`: 동일 데이터에서 언어별 공개 콘텐츠 구성.
- `src/data/site.mjs`: 언어, 사이트 메타데이터, GitHub Pages base 및 URL 규칙.
- `scripts/social-images.mjs`: 메인·프로젝트 공통 SVG/PNG 생성.

프로젝트 카드는 흰 배경과 검정·회색 글자를 사용한다. 프로젝트명, 역할, 설명, 기술 태그를 글자 크기와 굵기로 구분하고 카드의 세로 가운데에 배치한다. 역할은 두 언어 모두 rhwp `Collaborator`, 치카치카 `Frontend Developer (Early Team)`, 거북스쿨 `Frontend Developer`를 사용한다. 영문 이름은 ChikaChika, Turtle School이다.

제목은 68–48px, 역할은 32–28px, 설명은 30–26px에서 실제 폭에 맞추고 각각 최대 2줄로 제한한다. 기술 태그는 필요하면 줄바꿈한다. 고정 글꼴의 glyph bounds로 겹침·영역 초과·미지원 글자를 검사하며 잘라내는 대신 빌드를 실패시킨다. 프로젝트 카드의 모든 텍스트 색은 배경 대비 4.5:1 이상이다. 동일 입력의 SVG/PNG 바이트 재현성을 검사한다.

프로젝트 카드, 영문 메인 카드와 윤곽선 SVG, 검토 합본은 생성물로 Git에서 제외한다. 기존 추적 파일 `public/og-image.png`는 생성 시 갱신한다. 과거 공개 URL용 `og-image-20260902.png`는 비교 기준으로 보존한다.

## 페이지와 언어 이동

기존 한국어 URL을 보존하고 영문 홈과 공개 상세페이지 18개를 `/portfolio/en/` 아래 생성한다. 홈은 React, 상세는 기존 `scripts/project-page.cjs` 기반 정적 HTML이다. 상세페이지 본문 레이아웃은 유지하며 언어 이동을 추가한다. 홈 언어 이동은 섹션 hash를, 상세 언어 이동은 같은 프로젝트를 유지한다.

모든 페이지는 고유 canonical, 상호 연결된 ko/en/x-default hreflang, 정확한 html lang, 언어별 제목·설명·og:locale와 절대 OG/Twitter PNG URL을 제공한다. 프로젝트 카드가 없는 렌더러 입력은 같은 언어의 메인 카드로 대체한다. 오프라인 편집기의 메타데이터 없는 preview 동작도 유지한다.

Vite base는 `/portfolio/`이며 빌드 자산과 링크가 영문 하위 경로 직접 접속에서도 동작한다. 홈 헤더에 언어 선택을 추가하고 320px에서 메뉴·언어 링크가 잘리지 않도록 조정했다.

## 2026-12-06 검증

- `npm run build` 성공, TypeScript 검사 포함.
- `npm run test:social` 9개 통과: 전체 메타데이터/PNG, 바이트 재현성, 메인 경계, 긴 KO/EN 제목·역할·설명, 태그 제한, HTML 이스케이프, 대비, 수치·날짜·근거 링크·역할·스택 보존, 누락 번역 검출, 언어별 메인 대체.
- 로컬 HTTP에서 페이지 38개와 PNG 38개를 직접 요청하여 76개 모두 정상 200 응답과 형식 확인.
- Firefox 실제 화면에서 영문 홈, 한국어↔영문 홈, rhwp 동일 상세 언어 이동, 치카치카 영문 직접 접속→한국어 상세 이동 확인.
- 375px 및 320px 화면에서 본문 줄바꿈과 메뉴 확인. 320px 고정 헤더 너비 문제 수정, 영문 메뉴 열기 확인.
- 대표 KO/EN 카드, 메인 이전/이후, 전체 카드 및 360px 썸네일을 검토했다. 메인 카드의 긴 역할·연락처는 기존 레이아웃 특성상 축소본에서 작게 보인다.

공개 서비스의 공유 캐시 갱신과 실제 배포 결과는 검증 범위가 아니다. 사용자 검토 후 별도 승인 전까지 공개 배포하지 않는다.

## 자료 링크 목록 보정

홈의 대표 저장소·공식 사이트는 기존 강조 버튼을 유지하고, 부가 자료와 수상은 세로 목록으로 표시한다. 파일 링크는 짧은 제목과 PPT/PPTX/DOCX 표기를 사용한다. 긴 수상명은 제목과 기관·시기 보조 행으로 분리하되 내용은 생략하지 않는다. 전체 행에 링크 클릭 영역과 키보드 포커스를 적용하며 아이콘은 첫 줄에 맞춘다.

KNU Lib의 대학 공지와 Notion 수상 기록은 같은 수상을 가리키므로 수상 목록 한 항목으로 모았다. 수상 제목 자체는 기존 수상 기록으로 연결하고, 별도 대학 공지 링크도 유지한다. 다른 수상은 합치지 않는다. 모든 기존 자료 목적지는 그대로 유지한다.

추가 자동 검사는 두 언어에서 전체 목적지 집합, 수상 개수, KNU Lib 중복 정리와 2개 근거, 파일 형식을 검증한다. 총 11개 검사와 빌드를 통과했다.

KNU Lib 자료/수상 목록은 Firefox 데스크톱과 320px 모바일에서 두 언어 모두 확인했으며, 긴 제목·보조 행·파일 형식·첫 줄 아이콘이 잘리지 않는다. Tab으로 자료에서 수상 기록과 대학 공지까지 이동하며 전체 행 포커스 표시를 확인했다. 기존 PID 21586의 Vite preview가 `127.0.0.1:4176`에서 새 빌드 파일을 제공하므로 다른 프로세스를 중단하거나 서버를 재시작하지 않았다.
