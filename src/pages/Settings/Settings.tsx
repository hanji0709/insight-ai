import { useState, type FormEvent, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Container } from '../../components/layout/AppLayout';
import { useMobileChrome } from '../../components/layout/chrome';
import { Icon } from '../../components/Icon';
import { Button, IconButton, cx } from '../../components/ui';
import { ErrorText, Loading } from '../../components/status';
import { useAuth } from '../../auth/AuthProvider';
import { useUpdateProfile } from '../../api/profile';
import { CATEGORIES, type MySettings } from '../../api/me';
import type { Profile } from '../../api/types';
import './icons';
import s from './Settings.module.css';

/* ---------- Options ---------- */
const MENU = [
  { href: '#profile', label: '프로필 · 관심사', icon: 'user' },
  { href: '#briefing', label: '브리핑 · 알림', icon: 'bell' },
  { href: '#etc', label: '언어 · 보안', icon: 'settings-shield' },
];

const TITLES = ['CEO', 'COO', 'CFO', 'CTO', 'CHRO', 'CMO', '사업부장', '임원', '팀장', '기타'];
const INDUSTRIES = ['자동차 부품 제조', '전자·반도체', '화학·소재', '기계·장비', '금융', '유통·소비재', 'IT·소프트웨어', '건설·부동산', '바이오·헬스케어', '에너지', '기타'];
const BRIEFING_TIMES = ['06:00', '06:30', '07:00', '07:30', '08:00', '08:30', '09:00'];
const LANGUAGES = [
  { value: 'ko', label: '한국어' },
  { value: 'en', label: 'English' },
];
const FORMATS = ['오디오', '텍스트', '영상'];
const DEFAULT_FORMATS = ['오디오', '텍스트'];

type NotifyKey = 'notify_briefing' | 'notify_live' | 'notify_community';
const NOTIFICATIONS: { key: NotifyKey; title: string; desc: string; aria: string; fallback: boolean }[] = [
  { key: 'notify_briefing', title: '브리핑 알림', desc: '앱 푸시와 메일로 알려 드립니다', aria: '브리핑 알림', fallback: true },
  { key: 'notify_live', title: '라이브 세션 알림', desc: '신청한 세션 30분 전', aria: '라이브 알림', fallback: true },
  { key: 'notify_community', title: '커뮤니티 새 글', desc: '참여 중인 라운지의 새 의견', aria: '커뮤니티 알림', fallback: false },
];

const toggle = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

/* ---------- State (shared by PC + mobile trees) ---------- */
function useSettingsState(profile: Profile) {
  const { signOut, updatePassword } = useAuth();
  const navigate = useNavigate();

  // Profile form: saved with the 저장 button.
  const profileSave = useUpdateProfile();
  const [title, setTitle] = useState(profile.title ?? '');
  const [industry, setIndustry] = useState(profile.industry ?? '');
  const [interests, setInterests] = useState<string[]>(profile.interests ?? []);
  const [saved, setSaved] = useState(false);
  const edit = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    setSaved(false);
  };
  const saveProfile = () =>
    profileSave.mutate(
      { title: title.trim() || null, industry: industry.trim() || null, interests },
      { onSuccess: () => setSaved(true) },
    );

  // Briefing / notification / language settings: saved immediately.
  const settingsSave = useUpdateProfile();
  const settings: MySettings = {
    ...(profile.settings as MySettings),
    ...(settingsSave.isPending ? (settingsSave.variables?.settings as MySettings | undefined) : undefined),
  };
  const saveSettings = (patch: MySettings) => settingsSave.mutate({ settings: patch });

  // Password
  const [pwOpen, setPwOpen] = useState(false);
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [pwState, setPwState] = useState<{ busy: boolean; error: unknown; done: boolean }>({ busy: false, error: null, done: false });
  const submitPassword = async (e: FormEvent) => {
    e.preventDefault();
    if (pw.length < 6) return setPwState({ busy: false, error: new Error('비밀번호는 6자 이상이어야 합니다.'), done: false });
    if (pw !== pw2) return setPwState({ busy: false, error: new Error('비밀번호가 서로 일치하지 않습니다.'), done: false });
    setPwState({ busy: true, error: null, done: false });
    try {
      await updatePassword(pw);
      setPw('');
      setPw2('');
      setPwOpen(false);
      setPwState({ busy: false, error: null, done: true });
    } catch (err) {
      setPwState({ busy: false, error: err, done: false });
    }
  };

  const [signingOut, setSigningOut] = useState(false);
  const logout = async () => {
    setSigningOut(true);
    try {
      await signOut();
    } finally {
      navigate('/login', { replace: true });
    }
  };

  return {
    profileForm: {
      title,
      setTitle: edit(setTitle),
      industry,
      setIndustry: edit(setIndustry),
      interests,
      toggleInterest: (v: string) => edit(setInterests)(toggle(interests, v)),
      save: saveProfile,
      saving: profileSave.isPending,
      saved,
      error: profileSave.error,
    },
    settings,
    saveSettings,
    settingsSaving: settingsSave.isPending,
    settingsError: settingsSave.error,
    password: {
      open: pwOpen,
      setOpen: (v: boolean) => {
        setPwOpen(v);
        setPwState({ busy: false, error: null, done: false });
      },
      pw,
      setPw,
      pw2,
      setPw2,
      submit: submitPassword,
      ...pwState,
    },
    logout,
    signingOut,
  };
}
type SettingsState = ReturnType<typeof useSettingsState>;

/* ---------- Primitives ---------- */
function Select({
  value,
  onChange,
  options,
  label,
  placeholder,
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[] | string[];
  label?: string;
  placeholder?: string;
  disabled?: boolean;
}) {
  const opts = options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o));
  if (value && !opts.some((o) => o.value === value)) opts.unshift({ value, label: value });
  return (
    <span className={s.select}>
      <select value={value} onChange={(e) => onChange(e.target.value)} aria-label={label} disabled={disabled}>
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {opts.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <span className={s.selectChevron}>
        <Icon name="chevronRight" size={18} color="var(--color-text-muted)" />
      </span>
    </span>
  );
}

function Toggle({ on, label, onChange, disabled }: { on: boolean; label: string; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on ? 'true' : 'false'}
      aria-label={label}
      className={cx(s.switch, on && s.switchOn)}
      onClick={() => onChange(!on)}
      disabled={disabled}
    >
      <span />
    </button>
  );
}

function PillToggles({ items, selected, onToggle, disabled }: { items: string[]; selected: string[]; onToggle: (v: string) => void; disabled?: boolean }) {
  return (
    <div className={s.pills}>
      {items.map((label) => {
        const on = selected.includes(label);
        return (
          <button key={label} type="button" aria-pressed={on ? 'true' : 'false'} className={cx(s.pill, on && s.pillOn)} onClick={() => onToggle(label)} disabled={disabled}>
            {on && <Icon name="settings-check" size={14} strokeWidth={2.4} color="var(--color-primary)" />}
            {label}
          </button>
        );
      })}
    </div>
  );
}

function Row({ title, desc, children }: { title: string; desc: string; children: ReactNode }) {
  return (
    <div className={s.row}>
      <div className={s.rowText}>
        <span className={s.rowTitle}>{title}</span>
        <span className={s.rowDesc}>{desc}</span>
      </div>
      {children}
    </div>
  );
}

/* ---------- Shared sections ---------- */
function ProfileSection({ st, anchor }: { st: SettingsState; anchor?: boolean }) {
  const f = st.profileForm;
  return (
    <section id={anchor ? 'profile' : undefined} className={cx(s.card, s.cardGap)}>
      <h2 className={s.cardTitle}>프로필 · 관심사</h2>
      <div className={s.fieldGrid}>
        <label className={s.field}>
          <span className={s.fieldLabel}>직급</span>
          <Select value={f.title} onChange={f.setTitle} options={TITLES} placeholder="직급 선택" />
        </label>
        <label className={s.field}>
          <span className={s.fieldLabel}>산업</span>
          <Select value={f.industry} onChange={f.setIndustry} options={INDUSTRIES} placeholder="산업 선택" />
        </label>
      </div>
      <div className={s.group}>
        <span className={s.fieldLabel}>관심 분야</span>
        <PillToggles items={CATEGORIES} selected={f.interests} onToggle={f.toggleInterest} />
      </div>
      <ErrorText error={f.error} />
      <div className={s.saveRow}>
        {f.saved && (
          <span className={s.savedText} role="status">
            저장되었습니다
          </span>
        )}
        <Button size="md" onClick={f.save} loading={f.saving}>
          저장
        </Button>
      </div>
    </section>
  );
}

function BriefingSection({ st, anchor }: { st: SettingsState; anchor?: boolean }) {
  const { settings, saveSettings, settingsSaving } = st;
  const formats = settings.formats ?? DEFAULT_FORMATS;
  return (
    <section id={anchor ? 'briefing' : undefined} className={s.card}>
      <h2 className={cx(s.cardTitle, s.cardTitleRows)}>브리핑 · 알림</h2>
      <Row title="브리핑 수신 시간" desc="매일 아침 브리핑이 준비되는 시간">
        <span className={s.selectSmall}>
          <Select
            value={settings.briefing_time ?? '07:00'}
            onChange={(v) => saveSettings({ briefing_time: v })}
            options={BRIEFING_TIMES}
            label="브리핑 수신 시간"
            disabled={settingsSaving}
          />
        </span>
      </Row>
      {NOTIFICATIONS.map((n) => (
        <Row key={n.key} title={n.title} desc={n.desc}>
          <Toggle on={settings[n.key] ?? n.fallback} label={n.aria} onChange={(v) => saveSettings({ [n.key]: v })} disabled={settingsSaving} />
        </Row>
      ))}
      <div className={cx(s.group, s.groupLast)}>
        <span className={s.rowTitle}>선호 형식</span>
        <PillToggles items={FORMATS} selected={formats} onToggle={(v) => saveSettings({ formats: toggle(formats, v) })} disabled={settingsSaving} />
      </div>
      <ErrorText error={st.settingsError} />
    </section>
  );
}

function PasswordForm({ st }: { st: SettingsState }) {
  const p = st.password;
  return (
    <form className={s.pwForm} onSubmit={p.submit}>
      <label className={s.field}>
        <span className={s.fieldLabel}>새 비밀번호</span>
        <input type="password" className={s.input} value={p.pw} onChange={(e) => p.setPw(e.target.value)} autoComplete="new-password" minLength={6} required />
      </label>
      <label className={s.field}>
        <span className={s.fieldLabel}>새 비밀번호 확인</span>
        <input type="password" className={s.input} value={p.pw2} onChange={(e) => p.setPw2(e.target.value)} autoComplete="new-password" minLength={6} required />
      </label>
      <ErrorText error={p.error} />
      <div className={s.saveRow}>
        <Button variant="secondary" size="md" onClick={() => p.setOpen(false)}>
          취소
        </Button>
        <Button type="submit" size="md" loading={p.busy}>
          변경하기
        </Button>
      </div>
    </form>
  );
}

function SecuritySection({ st, anchor }: { st: SettingsState; anchor?: boolean }) {
  const p = st.password;
  return (
    <section id={anchor ? 'etc' : undefined} className={s.card}>
      <h2 className={cx(s.cardTitle, s.cardTitleRows)}>언어 · 보안</h2>
      <Row title="언어" desc="화면과 브리핑 언어">
        <span className={s.selectSmall}>
          <Select
            value={st.settings.language ?? 'ko'}
            onChange={(v) => st.saveSettings({ language: v })}
            options={LANGUAGES}
            label="언어"
            disabled={st.settingsSaving}
          />
        </span>
      </Row>
      <Row title="비밀번호 변경" desc={p.done ? '비밀번호가 변경되었습니다' : '6자 이상의 새 비밀번호로 변경합니다'}>
        <Button variant="secondary" size="md" onClick={() => p.setOpen(!p.open)}>
          {p.open ? '닫기' : '변경'}
        </Button>
      </Row>
      {p.open && <PasswordForm st={st} />}
      <Row title="로그인 기기 관리" desc="현재 이 기기에서 로그인 중">
        <Button variant="secondary" size="md" disabled>
          관리
        </Button>
      </Row>
      <div className={s.groupLast}>
        <Button variant="secondary" size="md" onClick={st.logout} loading={st.signingOut}>
          로그아웃
        </Button>
      </div>
    </section>
  );
}

/* ---------- PC ---------- */
function SettingsPc({ st }: { st: SettingsState }) {
  const [active, setActive] = useState(MENU[0].href);
  return (
    <Container className={cx(s.page, 'pc-only')}>
      <h1 className={s.title}>설정</h1>
      <div className={s.layout}>
        <nav aria-label="설정 메뉴" className={s.menu}>
          {MENU.map((m) => {
            const on = m.href === active;
            return (
              <a key={m.href} href={m.href} className={cx(s.menuItem, on && s.menuItemActive)} aria-current={on ? 'true' : undefined} onClick={() => setActive(m.href)}>
                <Icon name={m.icon} size={16} strokeWidth={2} color={on ? 'var(--color-primary)' : 'var(--color-text-muted)'} />
                {m.label}
              </a>
            );
          })}
        </nav>
        <div className={s.sections}>
          <ProfileSection st={st} anchor />
          <BriefingSection st={st} anchor />
          <SecuritySection st={st} anchor />
        </div>
      </div>
    </Container>
  );
}

/* ---------- Mobile ---------- */
function SettingsMobile({ st }: { st: SettingsState }) {
  const navigate = useNavigate();
  return (
    <div className="m-only">
      <header className={s.mHeader}>
        <div className={s.mHeaderTitle}>
          <Link to="/my" aria-label="뒤로" className={s.backBtn}>
            <Icon name="chevronLeft" size={22} />
          </Link>
          <span>설정</span>
        </div>
        <div className={s.mHeaderActions}>
          <IconButton icon="search" label="검색" onClick={() => navigate('/library')} />
          <IconButton icon="bell" label="알림" dot />
        </div>
      </header>
      <div className={s.mPage}>
        <ProfileSection st={st} />
        <BriefingSection st={st} />
        <SecuritySection st={st} />
      </div>
    </div>
  );
}

function SettingsScreens({ profile }: { profile: Profile }) {
  const st = useSettingsState(profile);
  return (
    <>
      <SettingsPc st={st} />
      <SettingsMobile st={st} />
    </>
  );
}

export default function Settings() {
  useMobileChrome({ mobileHeader: false });
  const { profile } = useAuth();
  if (!profile) return <Loading />;
  // Re-mount the forms when a different member signs in.
  return <SettingsScreens key={profile.id} profile={profile} />;
}
