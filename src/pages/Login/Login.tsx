import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/AuthProvider';
import { Icon } from '../../components/Icon';
import { ErrorText } from '../../components/status';
import { Button, cx } from '../../components/ui';
import { img } from '../../lib/assets';
import './icons';
import s from './Login.module.css';

/* ---------- Mock data (UI only) ---------- */
const GALLERY = [
  { id: 'ce39065284957378428012ff533789f5', dim: true },
  { id: '4a5bc0b70222b231942e840b318b2695' },
  { id: '6b31fa8dc6696730262b0dba46f5e84f' },
  { id: 'b21dc4fd39226842615d6af19307a764', dim: true },
  { id: '16805893799b0f183660e959885274ab' },
  { id: '51e7fa3b468ffc8cfcfc941368bea618' },
  { id: '921dccd855e590d22d626168a70bb650', dim: true },
  { id: '8a4a55d0291fba539b311d78e315bde4' },
  { id: 'ac6b8f7f50fa156ddf62e71b979b36ae' },
];

/* ---------- Shared sections ---------- */
function Brand({ to, dark }: { to: string; dark?: boolean }) {
  return (
    <Link to={to} className={cx(s.brand, dark && s.brandDark)}>
      <span className={s.brandMark}>
        <Icon name="spark" size={16} strokeWidth={2} color="#FFFFFF" />
      </span>
      <span className={s.brandText}>Insight AI</span>
    </Link>
  );
}

type Mode = 'signin' | 'signup' | 'reset';

const HEAD: Record<Mode, { title: string; desc: string; submit: string }> = {
  signin: { title: '로그인', desc: '회사에서 받은 초대 계정으로 시작하세요.', submit: '로그인' },
  signup: { title: '계정 만들기', desc: '초대 메일을 받은 이메일로 가입하세요.', submit: '가입하기' },
  reset: { title: '비밀번호 찾기', desc: '가입한 이메일로 재설정 링크를 보내 드립니다.', submit: '재설정 메일 보내기' },
};

function LoginForm({ idPrefix }: { idPrefix: string }) {
  const { signIn, signUp, sendPasswordReset } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mode, setMode] = useState<Mode>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const head = HEAD[mode];

  const switchMode = (next: Mode) => {
    setMode(next);
    setError(null);
    setNotice(null);
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      if (mode === 'signin') {
        await signIn(email, password);
        navigate((location.state as { from?: string } | null)?.from ?? '/', { replace: true });
      } else if (mode === 'signup') {
        const { needsConfirmation } = await signUp(email, password, name.trim());
        if (needsConfirmation) {
          setNotice(`${email} 로 인증 메일을 보냈습니다. 메일의 링크를 누르면 가입이 완료됩니다.`);
          setPassword('');
        } else {
          navigate('/onboarding', { replace: true });
        }
      } else {
        await sendPasswordReset(email);
        setNotice(`${email} 로 비밀번호 재설정 링크를 보냈습니다.`);
      }
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className={s.form} onSubmit={onSubmit} noValidate={false}>
      <div className={s.formHead}>
        <h1>{head.title}</h1>
        <p>{head.desc}</p>
      </div>
      {mode === 'signin' && (
        <>
          <Button icon="login-shield" block onClick={() => setNotice('기업 SSO 로그인은 고객사 연동 후 제공됩니다. 지금은 이메일로 로그인해 주세요.')}>
            기업 계정(SSO)으로 로그인
          </Button>
          <div className={s.divider}>
            <span />
            <span className={s.dividerText}>또는</span>
            <span />
          </div>
        </>
      )}
      {mode === 'signup' && (
        <label className={s.field} htmlFor={`${idPrefix}-name`}>
          <span>이름</span>
          <input
            id={`${idPrefix}-name`}
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="홍길동"
            autoComplete="name"
          />
        </label>
      )}
      <label className={s.field} htmlFor={`${idPrefix}-email`}>
        <span>이메일</span>
        <input
          id={`${idPrefix}-email`}
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="name@company.com"
          autoComplete="email"
        />
      </label>
      {mode !== 'reset' && (
        <label className={s.field} htmlFor={`${idPrefix}-password`}>
          <span>비밀번호</span>
          <input
            id={`${idPrefix}-password`}
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={mode === 'signup' ? '6자 이상' : '비밀번호 입력'}
            autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
          />
        </label>
      )}
      <ErrorText error={error} />
      {notice && (
        <p className={s.notice} role="status">
          {notice}
        </p>
      )}
      <Button type="submit" variant="dark" block loading={busy}>
        {busy ? '처리 중…' : head.submit}
      </Button>
      <div className={s.links}>
        {mode === 'signin' ? (
          <>
            <button type="button" className={cx(s.linkBtn, s.linkMuted)} onClick={() => switchMode('reset')}>
              비밀번호 찾기
            </button>
            <button type="button" className={cx(s.linkBtn, s.linkStrong)} onClick={() => switchMode('signup')}>
              초대 메일로 가입
            </button>
          </>
        ) : (
          <button type="button" className={cx(s.linkBtn, s.linkStrong)} onClick={() => switchMode('signin')}>
            로그인으로 돌아가기
          </button>
        )}
      </div>
    </form>
  );
}

/* ---------- PC ---------- */
function LoginPc() {
  return (
    <div className={cx(s.split, 'pc-only')}>
      <aside className={s.brandPanel}>
        <Brand to="/landing" dark />
        <div className={s.gallery} aria-hidden="true">
          {GALLERY.map((g) => (
            <img key={g.id} src={img(g.id)} alt="" className={g.dim ? s.dim : undefined} />
          ))}
        </div>
        <div className={s.panelCopy}>
          <h2>
            판단은 리더의 몫,
            <br />
            <span>근거는 AI가 찾습니다.</span>
          </h2>
          <p>검증된 전문가 지식 위에서 동작하는 리더 전용 AI.</p>
        </div>
      </aside>
      <div className={s.formSide}>
        <LoginForm idPrefix="pc" />
      </div>
    </div>
  );
}

/* ---------- Mobile ---------- */
function LoginMobile() {
  return (
    <div className={cx(s.mPage, 'm-only')}>
      <Brand to="/" />
      <div className={s.mGallery} aria-hidden="true">
        {GALLERY.slice(0, 4).map((g) => (
          <img key={g.id} src={img(g.id)} alt="" />
        ))}
      </div>
      <LoginForm idPrefix="m" />
    </div>
  );
}

export default function Login() {
  return (
    <>
      <LoginPc />
      <LoginMobile />
    </>
  );
}
