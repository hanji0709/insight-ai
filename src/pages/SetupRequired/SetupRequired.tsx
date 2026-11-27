import s from './SetupRequired.module.css';

/** Shown instead of the app until .env.local holds the Supabase URL and anon key. */
export default function SetupRequired() {
  return (
    <main className={s.page}>
      <div className={s.card}>
        <span className={s.eyebrow}>SETUP</span>
        <h1>Supabase 연결이 필요합니다</h1>
        <p className={s.lead}>로그인과 데이터 저장을 위해 Supabase 프로젝트를 연결해 주세요. 자세한 순서는 README의 “Supabase 설정”에 있습니다.</p>
        <ol className={s.steps}>
          <li>
            <a href="https://supabase.com/dashboard" target="_blank" rel="noreferrer">
              supabase.com
            </a>
            에서 새 프로젝트를 만듭니다.
          </li>
          <li>
            SQL Editor에서 <code>supabase/migrations</code> 폴더의 SQL 파일을 번호 순서대로 실행합니다.
          </li>
          <li>
            <code>.env.example</code>을 <code>.env.local</code>로 복사하고, Project Settings → API의 <b>Project URL</b>과{' '}
            <b>anon public key</b>를 넣습니다.
          </li>
          <li>
            개발 서버를 다시 시작합니다: <code>npm run dev</code>
          </li>
        </ol>
      </div>
    </main>
  );
}
