# Insight AI for Leaders — UI

Vite + React 18 + TypeScript + Supabase(인증·DB) + React Query + GSAP.

## 실행

```bash
npm install
npm run dev
```

`.env.local`에 Supabase 키가 없으면 앱 대신 **설정 안내 화면**이 뜹니다. 아래 순서로 연결하세요.

## Supabase 설정

1. **프로젝트 만들기** — [supabase.com/dashboard](https://supabase.com/dashboard)에서 New project (리전은 Seoul 권장). DB 비밀번호는 직접 정해 보관하세요.
2. **스키마·시드 실행** — 대시보드 **SQL Editor**에서 `supabase/migrations/` 폴더의 파일을 **번호 순서대로** 하나씩 붙여 넣고 Run.
   - `0001_schema.sql` 테이블·RLS·함수 / `0002~0005` 시드 데이터 / `0006_grants.sql` 로그인 사용자 테이블 권한 (최신 Supabase 프로젝트는 자동으로 주지 않음)
3. **키 넣기** — **Project Settings → API**에서 `Project URL`과 `anon public` 키를 복사해, `.env.example`을 `.env.local`로 복사한 파일에 붙여 넣습니다.
   ```
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJ...
   ```
   `anon` 키는 브라우저에 공개되는 키라 괜찮지만, **`service_role` 키는 절대 넣지 마세요.**
4. **인증 설정** — **Authentication → URL Configuration**
   - Site URL: `http://localhost:5173`
   - Redirect URLs에 `http://localhost:5173/**` 추가 (가입 인증·비밀번호 재설정 링크용)
   - 개발 중 메일 인증을 생략하려면 **Authentication → Sign In / Providers → Email**에서 *Confirm email*을 끄세요.
5. `npm run dev`를 다시 시작하고 `/login`에서 **초대 메일로 가입**으로 계정을 만듭니다.
6. **관리자 지정** — SQL Editor에서:
   ```sql
   update public.profiles set role = 'admin' where email = '가입한-이메일@company.com';
   ```
   이후 `/admin`에 접근할 수 있습니다.

### 데이터 구조

| 영역 | 테이블 | 비고 |
| --- | --- | --- |
| 회원 | `profiles` | 가입 시 트리거로 자동 생성. 직급·산업·관심 분야·설정(jsonb) |
| 콘텐츠 | `contents`, `content_progress`, `bookmarks`, `notes` | 진도·북마크·노트는 본인 것만 읽기/쓰기 |
| 브리핑 | `briefings`, `briefing_listens` | 청취 기록은 관리자 통계에 사용 |
| 학습 경로 | `courses`, `course_units`, `unit_completions` | |
| 라이브 | `live_sessions`, `live_registrations` | |
| 커뮤니티 | `community_rooms`, `community_posts`, 뷰 `community_feed` | Realtime으로 새 글 자동 반영 |
| 관리자 | RPC `admin_dashboard()` | 관리자만 실행 가능 |

모든 테이블에 RLS가 켜져 있습니다. 콘텐츠·브리핑·코스·라이브 데이터의 수정은 `role = 'admin'`만 가능합니다.

### 코드 구조 (데이터)

```
src/lib/supabase.ts      클라이언트, isSupabaseConfigured
src/auth/                AuthProvider(useAuth), RequireAuth / RequireAdmin / GuestOnly
src/api/                 React Query 훅 (contents, briefing, courses, live, community, admin, profile)
supabase/migrations/     SQL (스키마 + 시드)
```

AI 어시스턴트·의사결정 툴킷·메시지 도우미의 **AI 생성 기능은 아직 연결되지 않았습니다** (LLM API 연동이 별도로 필요).

## 화면 / 경로

| 경로 | 화면 | 레이아웃 |
| --- | --- | --- |
| `/` | 홈 | 앱 셸 |
| `/briefing` | 데일리 브리핑 | 앱 셸 |
| `/detail` | 콘텐츠 상세 | 앱 셸 (모바일 전용 헤더·하단 액션바) |
| `/ai` | AI 어시스턴트 | 앱 셸 (모바일 전용 헤더) |
| `/toolkit` | 의사결정 툴킷 | 앱 셸 (모바일 전용 헤더·하단 액션바) |
| `/message` | 메시지 작성 도우미 | 앱 셸 (모바일 전용 헤더·하단 액션바) |
| `/library` | 라이브러리 | 앱 셸 |
| `/course` | 학습 경로 상세 | 앱 셸 (모바일 전용 헤더·하단 액션바) |
| `/live` | 라이브 세션 | 앱 셸 (모바일 전용 헤더) |
| `/community` | 커뮤니티 라운지 | 앱 셸 (모바일 전용 헤더) |
| `/my` | 마이 인사이트 | 앱 셸 |
| `/settings` | 설정 | 앱 셸 (모바일 전용 헤더) |
| `/landing` | 랜딩 | 단독 |
| `/login` | 로그인 | 단독 |
| `/onboarding` | 온보딩 | 단독 |
| `/admin` | 관리자 콘솔 | 단독 (자체 사이드바) |

## 구조

```
src/
  styles/tokens.css        디자인 토큰 (색상·폰트·radius·shadow)
  styles/global.css        리셋 + .pc-only / .m-only (768px 기준)
  components/Icon.tsx      스트로크 아이콘 레지스트리 (페이지별 icons.tsx 에서 registerIcons 로 확장)
  components/ui.tsx        Button, Chip, Card, SectionHeader, Thumbnail, ContentCard, Waveform ...
  components/layout/       AppLayout (PC 상단 내비, 모바일 헤더 + 하단 탭), useMobileChrome
  pages/<Screen>/          화면별 컴포넌트 + CSS Module
  lib/assets.ts            img(id) → /public/images/<id>.jpg
```

각 화면은 PC 트리(`pc-only`)와 모바일 트리(`m-only`)를 함께 렌더링하고, 공통 섹션은 컴포넌트로 공유합니다.

## 애니메이션 (GSAP)

- `components/motion/SmoothScroll.tsx` — ScrollSmoother. **PC(769px↑)에서만** 켜지고 모바일은 네이티브 스크롤(모바일 sticky 바 보호). `prefers-reduced-motion`이면 꺼집니다.
- `#fixed-root` — 스무더 바깥 레이어. 스무더 콘텐츠는 transform 되므로 `position: fixed`가 필요한 UI(PC 헤더, 전환 커튼)는 여기로 portal 합니다.
- `components/motion/PageTransition.tsx` — SPA 화면 전환. 현재 페이지가 사라진 뒤 새 라우트가 마운트되고, 맨 위로 스크롤 후 등장합니다. 앱 셸 안에서는 `<main data-page-root>`만 전환되어 헤더/탭바는 유지됩니다.
- `components/motion/scrollMotion.ts` — 페이지마다 자동 적용되는 스크롤 모션
  - 등장: 가장 안쪽의 `section`/`article`과 그 밖의 `h1`/`h2`가 페이드업 (`data-no-reveal`로 제외)
  - 이미지 패럴랙스: `overflow: hidden` 프레임 안의 이미지가 스크롤에 따라 이동 (`data-no-parallax`로 제외)
  - 장식 패럴랙스: `aria-hidden` 절대배치 장식(링 등)이 다른 속도로 이동
  - `data-depth="0.15"`: 요소를 스크롤보다 빠르게 위로 (레이어 깊이감, PC·모바일)
  - `data-drift="-220"`: 자식들을 스크롤에 따라 가로로 이동
  - `data-speed` / `data-lag`: ScrollSmoother 기본 효과 (PC)
