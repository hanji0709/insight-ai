import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/AuthProvider';
import { ErrorText } from '../../components/status';
import { Button } from '../../components/ui';
import s from './Login.module.css';

/** Landing page of the password-reset email: the link signs the user in, then they set a new password. */
export default function ResetPassword() {
  const { user, loading, updatePassword } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await updatePassword(password);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={s.formSide} style={{ minHeight: '100vh' }}>
      <form className={s.form} onSubmit={onSubmit}>
        <div className={s.formHead}>
          <h1>새 비밀번호 설정</h1>
          <p>{user ? '새로 사용할 비밀번호를 입력하세요.' : loading ? '링크를 확인하는 중입니다…' : '재설정 링크가 만료되었거나 올바르지 않습니다. 다시 요청해 주세요.'}</p>
        </div>
        {user && (
          <>
            <label className={s.field} htmlFor="reset-password">
              <span>새 비밀번호</span>
              <input
                id="reset-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="6자 이상"
                autoComplete="new-password"
              />
            </label>
            <ErrorText error={error} />
            <Button type="submit" variant="dark" block loading={busy}>
              {busy ? '저장 중…' : '비밀번호 변경'}
            </Button>
          </>
        )}
        {!user && !loading && (
          <Button variant="secondary" to="/login" block>
            로그인으로 돌아가기
          </Button>
        )}
      </form>
    </div>
  );
}
