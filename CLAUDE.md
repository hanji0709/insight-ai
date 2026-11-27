# Insight AI for Leaders — 작업 인수인계

이 파일은 다른 PC/계정의 Claude Code가 작업을 이어받기 위한 맥락입니다. 사람이 읽어도 됩니다.
실행·구조·Supabase 설정의 자세한 설명은 `README.md`에 있습니다.

## 프로젝트 한 줄 요약

C레벨·임원용 AI 지식 플랫폼 웹앱. claude.ai 디자인 캔버스의 **B안(인텔리전트 클래리티)** 16개 화면을 구현했다.
Vite + React 18 + TypeScript(strict) + react-router v6 + React Query v5 + Supabase(인증·DB) + GSAP(ScrollSmoother).

## 지금 상태 (2026-11-27 기준)

- UI: 16개 화면 PC/모바일 구현 완료 (768px 기준 `pc-only` / `m-only` 트리).
- 애니메이션: ScrollSmoother(PC만), 스크롤 패럴랙스·등장, SPA 화면 전환 (`src/components/motion/`).
- Supabase 연동 완료: 로그인/가입/비밀번호 재설정, 온보딩, 홈, 브리핑, 라이브러리, 상세(진도·북마크·노트), 학습 경로, 라이브 신청, 커뮤니티(Realtime), 마이, 설정, 관리자 대시보드.
- 실제 Supabase 프로젝트에서 동작 확인함 (모든 화면 에러 없음, 저장 기능 정상).
- 로컬 git 커밋 1개 있음. **GitHub에는 아직 push 되지 않음** (회사 네트워크 프록시가 git push를 403으로 차단 → 회사 정책상 우회하지 않기로 함).

## 다음에 할 일: GitHub Pages 배포

GitHub/Supabase 쪽 준비는 이미 끝났고, **코드를 push하기만 하면** 자동 배포된다.

이미 해 둔 것:
- 공개 저장소 `hanji0709/insight-ai` 생성 (비어 있음), 로컬 `origin` 리모트 연결됨.
- 저장소 Actions 변수: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (publishable 키) 등록됨.
- GitHub Pages 활성화 (build_type: workflow). 주소: https://hanji0709.github.io/insight-ai/
- 배포 워크플로: `.github/workflows/deploy.yml` (main push 시 빌드 → `dist/404.html` SPA 폴백 → Pages 배포, `VITE_BASE=/insight-ai/`).
- Supabase Auth Redirect URLs: `http://localhost:5173/**`, `https://hanji0709.github.io/insight-ai/**`.

남은 순서:
1. Node.js LTS, Git, GitHub CLI 설치 (Windows: `winget install OpenJS.NodeJS.LTS Git.Git GitHub.cli --source winget`).
2. `npm ci`
3. `.env.local` 만들기 (`.env.example` 참고). 값은 Supabase 대시보드 → 프로젝트 "Insight AI" → Project Settings → API Keys 의 Project URL과 **Publishable key**. secret 키는 절대 넣지 않는다.
4. `npm run dev`로 로컬 확인 (http://localhost:5173).
5. `gh auth login` (계정 `hanji0709`, scopes에 `workflow` 포함되어야 함 — 워크플로 파일 push에 필요).
6. `git push -u origin main` → GitHub Actions 완료 확인 (`gh run watch` 또는 저장소 Actions 탭).
7. https://hanji0709.github.io/insight-ai/ 에서 랜딩 → 로그인 → 홈 데이터 로드, 새로고침 시 하위 경로(`/insight-ai/library`)가 깨지지 않는지 확인.

주의:
- 커밋 작성자는 GitHub noreply 주소를 쓴다 (`git config user.email "256478033+hanji0709@users.noreply.github.com"`). 개인 이메일을 공개 커밋에 넣지 않는다.
- `.env.local`은 `.gitignore` 대상이다. 키를 커밋하지 않는다.

## 의도적으로 보류한 것 (사용자 결정)

- **LLM 연결 보류**: AI 어시스턴트 / 의사결정 툴킷 / 메시지 도우미는 화면만 있다. 붙일 때 계획: Supabase Edge Function에서 Claude API 호출(키는 Supabase Secrets), 콘텐츠 근거·출처 표시, 스트리밍.
- **콘텐츠 DB 확장 보류**: 영상은 전문 플랫폼(Mux / Cloudflare Stream / Kollus 등)에 두고 DB에는 재생 ID만, `media_assets`·`chapters`·`transcripts`·`speakers`·`tags` 테이블로 분리, 관리자 콘텐츠 등록 화면 추가 — 사용자가 요청할 때만 진행.

## Supabase

- 프로젝트: "Insight AI" (조직 "Olly"). 마이그레이션은 `supabase/migrations/0001~0006`를 번호 순서대로 SQL Editor에서 실행했다 (이미 적용됨 — 다시 실행하지 말 것).
- `0006_grants.sql`: 최신 Supabase 프로젝트는 `authenticated` 역할에 테이블 권한을 자동으로 주지 않아서 추가한 것. RLS가 실제 접근 범위를 제한한다.
- 메일 인증(Confirm email)은 개발 편의를 위해 **꺼 둔 상태** — 실제 서비스 전에 다시 켜야 한다.
- 관리자 계정 1개 지정됨 (`profiles.role = 'admin'`).
- DB에 테스트 흔적: 시청 진도 1건, 브리핑 청취 1건, 일부 콘텐츠 조회수 증가.

## 코드 규칙 (기존 패턴을 따를 것)

- 화면: `src/pages/<Screen>/<Screen>.tsx` + CSS Module. 상단에 데이터/훅, 섹션 컴포넌트, PC 트리는 `<Container className={cx(s.page,'pc-only')}>`, 모바일은 `'m-only'`.
- 공용 UI: `src/components/ui.tsx` (Button, Chip, Card, SectionHeader, Thumbnail, ContentCard …), 토큰: `src/styles/tokens.css`.
- 아이콘: `src/components/Icon.tsx`; 화면 전용 아이콘은 `src/pages/<Screen>/icons.tsx`에서 `registerIcons` (이름에 화면 접두사).
- 데이터: `src/api/*.ts`의 React Query 훅만 사용. 인증: `src/auth/` (`useAuth`, `RequireAuth`, `RequireAdmin`, `GuestOnly`).
- 모바일 전용 헤더/하단바가 필요하면 `useMobileChrome({ mobileHeader: false, bottomNav: false })`.
- 경로: 이미지·앱 URL은 `src/lib/assets.ts`의 `img()` / `publicUrl()` / `appUrl()`로 만든다 (Pages 하위 경로 대응). `/images/...` 같은 절대 경로를 직접 쓰지 않는다.
- 스크롤 모션은 `section`/`article`/`h1`/`h2`에 자동 적용된다. 제외는 `data-no-reveal`, `data-no-parallax`; 깊이감은 `data-depth`, 가로 흐름은 `data-drift`.
- 검증: `npm run build` (tsc + vite)가 통과해야 한다.
