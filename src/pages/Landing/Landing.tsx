import { Link } from 'react-router-dom';
import { Icon } from '../../components/Icon';
import { Button, Chip, Eyebrow, Waveform, cx } from '../../components/ui';
import { img } from '../../lib/assets';
import './icons';
import s from './Landing.module.css';

/* ---------- Mock data (UI only) ---------- */
const NAV = [
  { href: '#about', label: '서비스 소개' },
  { href: '#features', label: '핵심 기능' },
  { href: '#flow', label: '이용 방식' },
  { href: '#enterprise', label: '기업 도입' },
];

const ISSUES = ['주요국 관세 정책 변화와 수출 기업의 대응', '제조 현장에 확산되는 AI 에이전트', '임원 평가에 ‘AI 활용 역량’을 반영하는 움직임'];

const STRIP = [
  '4160b13167df07446ffd8f89d2942222',
  'dd82533edc765d3812e38774ce89c1d6',
  '6ee8168a88def779a5f2b029073fd0c1',
  'ce39065284957378428012ff533789f5',
  '4a5bc0b70222b231942e840b318b2695',
  '6b31fa8dc6696730262b0dba46f5e84f',
  'b21dc4fd39226842615d6af19307a764',
  '16805893799b0f183660e959885274ab',
  '51e7fa3b468ffc8cfcfc941368bea618',
  '921dccd855e590d22d626168a70bb650',
];

const FEATURES = [
  { icon: 'headphones', title: 'AI 데일리 브리핑', desc: '매일 아침 5분, 나의 산업과 역할에 맞춘 경영 이슈 3가지를 음성으로.' },
  { icon: 'spark', title: 'AI 인사이트 어시스턴트', desc: '전문가 콘텐츠를 근거로 답하고, 모든 답변에 출처를 표시합니다.', accent: true },
  { icon: 'book', title: '콘텐츠 AI 요약', desc: '강연과 리포트를 3줄 요약, 핵심 포인트, 챕터로 빠르게.' },
  { icon: 'landing-grid', title: '의사결정 툴킷', desc: '고민을 입력하면 프레임워크에 맞춘 분석 초안을 만듭니다.' },
  { icon: 'landing-doc', title: '리더 메시지 도우미', desc: '학습한 내용을 타운홀 발표문, 팀 공유 메일로 바꿉니다.' },
  { icon: 'landing-calendar', title: '학습 경로 · 라이브', desc: '목적별 코스와 전문가 라이브로 꾸준히 성장합니다.' },
];

const TOPICS = ['경영전략', '리더십', 'AI·디지털 전환', '경제·산업 트렌드', '인문학·교양'];

const FLOW = [
  { time: '07:00', title: '아침 브리핑', desc: '출근길에 오늘의 경영 이슈를 듣습니다.' },
  { time: '10:30', title: '질문·분석', desc: '실제 고민을 AI에 묻고, 회의용 메모를 만듭니다.' },
  { time: '17:00', title: '조직 공유', desc: '배운 내용을 팀에 전할 메시지로 바꿉니다.' },
];

/* ---------- Shared pieces ---------- */
function Brand() {
  return (
    <Link to="/" className={s.brand}>
      <span className={s.brandMark}>
        <Icon name="spark" size={16} strokeWidth={2} color="#FFFFFF" />
      </span>
      <span className={s.brandText}>Insight AI</span>
    </Link>
  );
}

function LiveLabel({ children }: { children: string }) {
  return (
    <span className={s.live}>
      <span className={s.liveDot} />
      <Eyebrow color="var(--color-primary-on-dark)" style={{ fontWeight: 600 }}>
        {children}
      </Eyebrow>
    </span>
  );
}

function BriefingPreview() {
  return (
    <section aria-label="오늘의 브리핑" className={s.briefing}>
      <div aria-hidden="true" className={s.bRing1} />
      <div aria-hidden="true" className={s.bRing2} />
      <div className={s.briefingTop}>
        <LiveLabel>TODAY’S BRIEFING</LiveLabel>
        <Eyebrow color="var(--color-text-on-dark-muted)">11.26 THU · 05:00</Eyebrow>
      </div>
      <h2 className={s.briefingTitle}>
        오늘 리더가 알아야 할
        <br />
        <span>경영 이슈 3가지</span>
      </h2>
      <ol className={s.issues}>
        {ISSUES.map((t, i) => (
          <li key={t}>
            <span className={s.issueNo}>{String(i + 1).padStart(2, '0')}</span>
            <span className={s.issueText}>{t}</span>
          </li>
        ))}
      </ol>
      <div className={s.player}>
        <button type="button" aria-label="브리핑 재생" className={s.playBtn}>
          <Icon name="play" size={20} strokeWidth={1.5} color="#FFFFFF" filled />
        </button>
        <div className={s.playerWave}>
          <Waveform bars={26} />
        </div>
        <Eyebrow color="var(--color-text-on-dark-muted)">5:00</Eyebrow>
      </div>
      <div className={s.actions}>
        <Button icon="headphones">오디오로 듣기</Button>
        <Button variant="ghostDark" icon="arrowRight" to="/briefing">
          전체 보기
        </Button>
      </div>
    </section>
  );
}

function Hero() {
  return (
    <section id="about" className={s.hero}>
      <div aria-hidden="true" className={s.ring1} />
      <div aria-hidden="true" className={s.ring2} />
      <div className={cx(s.inner, s.heroInner)}>
        <div className={s.heroText} data-depth="0.18">
          <LiveLabel>AI KNOWLEDGE PLATFORM FOR LEADERS</LiveLabel>
          <h1 className={s.heroTitle}>
            공부할 시간은 없어도,
            <br />
            판단은 <span>더 명료하게.</span>
          </h1>
          <p className={s.heroDesc}>
            C레벨과 임원을 위한 AI 지식 플랫폼. 검증된 전문가 콘텐츠를 AI가 골라 요약하고, 의사결정과 조직 커뮤니케이션까지 이어 줍니다.
          </p>
          <div className={s.actions}>
            <Button icon="arrowRight" to="/login">
              시작하기
            </Button>
            <Button variant="ghostDark">도입 문의</Button>
          </div>
        </div>
        <div className={s.heroSide} data-depth="0.06">
          <BriefingPreview />
        </div>
      </div>
      <div className={s.strip} aria-hidden="true" data-no-parallax data-drift="-220">
        {STRIP.map((id) => (
          <img key={id} src={img(id)} alt="" />
        ))}
      </div>
    </section>
  );
}

function Features() {
  return (
    <section id="features" className={cx(s.inner, s.features)}>
      <div className={s.sectionHead}>
        <Eyebrow strong style={{ fontSize: 12 }}>
          CORE FEATURES
        </Eyebrow>
        <h2 className={s.sectionTitle}>리더의 하루에 맞춘 6가지 기능</h2>
      </div>
      <div className={s.featureGrid}>
        {FEATURES.map((f) => (
          <article key={f.title} className={s.featureCard}>
            <span className={cx(s.featureIcon, f.accent && s.featureIconAccent)}>
              <Icon name={f.icon} size={22} strokeWidth={2} color={f.accent ? '#FFFFFF' : 'var(--color-primary)'} />
            </span>
            <h3>{f.title}</h3>
            <p>{f.desc}</p>
          </article>
        ))}
      </div>
      <div className={s.topics}>
        <span className={s.topicsLabel}>다루는 분야</span>
        {TOPICS.map((t) => (
          <Chip key={t}>{t}</Chip>
        ))}
      </div>
    </section>
  );
}

function Flow() {
  return (
    <section id="flow" className={s.flow}>
      <div className={cx(s.inner, s.flowInner)}>
        <div className={s.sectionHead}>
          <Eyebrow color="var(--color-primary-on-dark)" style={{ fontWeight: 600 }}>
            HOW IT WORKS
          </Eyebrow>
          <h2 className={cx(s.sectionTitle, s.onDark)}>하루 세 번, 짧고 확실하게</h2>
        </div>
        <ol className={s.flowList}>
          {FLOW.map((f) => (
            <li key={f.time}>
              <span className={s.flowTime}>{f.time}</span>
              <span className={s.flowTitle}>{f.title}</span>
              <span className={s.flowDesc}>{f.desc}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Enterprise() {
  return (
    <section id="enterprise" className={cx(s.inner, s.enterprise)}>
      <div className={s.enterpriseBox}>
        <div className={s.enterpriseText}>
          <Eyebrow color="#DCE5FF" style={{ fontWeight: 600 }}>
            FOR ENTERPRISE
          </Eyebrow>
          <h2>임원진 전체를 위한 도입</h2>
          <p>계정 일괄 등록, 공통 추천 콘텐츠 지정, 이용 현황 대시보드와 분기·반기 이용결과 리포트까지 관리자 콘솔에서 제공합니다.</p>
        </div>
        <button type="button" className={s.enterpriseCta}>
          도입 문의하기
          <Icon name="arrowRight" size={18} strokeWidth={2} color="var(--color-primary-strong)" />
        </button>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className={s.footer}>
      <div className={cx(s.inner, s.footerInner)}>
        <span>Insight AI for Leaders · [운영사명]</span>
        <span className={s.footerLinks}>
          <a href="#">이용약관</a>
          <a href="#" className={s.strong}>
            개인정보처리방침
          </a>
        </span>
      </div>
    </footer>
  );
}

/* ---------- PC / Mobile headers ---------- */
function PcHeader() {
  return (
    <header className={cx(s.header, 'pc-only')}>
      <div className={cx(s.inner, s.headerInner)}>
        <Brand />
        <nav aria-label="소개 메뉴" className={s.nav}>
          {NAV.map((n) => (
            <a key={n.href} href={n.href}>
              {n.label}
            </a>
          ))}
        </nav>
        <div className={s.headerActions}>
          <Button variant="secondary" size="md" to="/login">
            로그인
          </Button>
          <Button size="md">도입 문의</Button>
        </div>
      </div>
    </header>
  );
}

function MobileHeader() {
  return (
    <header className={cx(s.header, 'm-only')}>
      <div className={cx(s.inner, s.headerInner)}>
        <Brand />
        <Button variant="secondary" size="md" to="/login">
          로그인
        </Button>
      </div>
    </header>
  );
}

function MobileCta() {
  return (
    <div className={cx(s.mCta, 'm-only')}>
      <Button icon="arrowRight" to="/login" block>
        시작하기
      </Button>
    </div>
  );
}

export default function Landing() {
  return (
    <div className={s.page}>
      <PcHeader />
      <MobileHeader />
      <Hero />
      <Features />
      <Flow />
      <Enterprise />
      <Footer />
      <MobileCta />
    </div>
  );
}
