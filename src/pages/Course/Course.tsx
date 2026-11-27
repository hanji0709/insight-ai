import { Link, useParams } from 'react-router-dom';
import { Container } from '../../components/layout/AppLayout';
import { useMobileChrome } from '../../components/layout/chrome';
import { Icon } from '../../components/Icon';
import { Button, Card, Chip, Eyebrow, IconButton, SectionHeader, cx } from '../../components/ui';
import { Empty, ErrorText, Loading } from '../../components/status';
import { useCourse, useToggleUnitComplete } from '../../api/courses';
import { contentImage } from '../../api/contents';
import type { CourseWithUnits } from '../../api/types';
import './icons';
import s from './Course.module.css';

type CourseData = CourseWithUnits;
type Unit = CourseData['units'][number];
type UnitStatus = 'done' | 'current' | 'todo';

const STATUS_LABEL: Record<UnitStatus, string> = { done: ' · 완료', current: ' · 학습 중', todo: '' };
const MARKER_CLASS: Record<UnitStatus, string> = { done: s.markerDone, current: s.markerCurrent, todo: s.markerTodo };

const unitStatus = (course: CourseData, u: Unit): UnitStatus =>
  u.completed ? 'done' : u.id === course.nextUnit?.id ? 'current' : 'todo';

const contentLink = (contentId: string | null) => (contentId ? `/detail/${contentId}` : '/library');

/* ---------- Shared sections ---------- */
function ContinueButton({ course }: { course: CourseData }) {
  const next = course.nextUnit;
  if (!next) {
    return (
      <Button icon="course-check" block disabled>
        완료
      </Button>
    );
  }
  return (
    <Button icon="play" block to={contentLink(next.content_id)}>
      {next.position}단원 이어하기
    </Button>
  );
}

function Hero({ course }: { course: CourseData }) {
  const total = course.units.length;
  const tags = [
    course.audience && `대상 · ${course.audience}`,
    course.duration_label ? `${total}단원 · ${course.duration_label}` : `${total}단원`,
    course.weeks_label,
  ].filter((t): t is string => !!t);

  return (
    <section aria-label="학습 경로 개요" className={s.hero}>
      <div aria-hidden="true" className={s.ring} />
      <div className={s.heroInfo}>
        <Eyebrow color="var(--color-primary-on-dark)" style={{ fontWeight: 600 }}>
          LEARNING PATH
        </Eyebrow>
        <h1 className={s.heroTitle}>{course.title}</h1>
        {course.description && <p className={s.heroDesc}>{course.description}</p>}
        <div className={s.tags}>
          {tags.map((t) => (
            <Chip key={t} variant="dark" style={{ background: 'rgba(11,18,32,0.72)' }}>
              {t}
            </Chip>
          ))}
        </div>
      </div>
      <div className={s.progressCard}>
        <div className={s.progressHead}>
          <span className={s.progressLabel}>진도</span>
          <span className={s.progressNum}>
            {course.completedCount}
            <span> / {total}</span>
          </span>
        </div>
        <div className={s.segments} style={{ gridTemplateColumns: `repeat(${Math.max(total, 1)}, minmax(0, 1fr))` }}>
          {course.units.map((u) => (
            <span key={u.id} className={cx(s.seg, u.completed && s.segDone, u.id === course.nextUnit?.id && s.segCurrent)} />
          ))}
        </div>
        <ContinueButton course={course} />
      </div>
    </section>
  );
}

function Curriculum({ course }: { course: CourseData }) {
  const toggle = useToggleUnitComplete();
  return (
    <section className={s.curriculum}>
      <SectionHeader title="커리큘럼" />
      {!course.units.length ? (
        <Empty>아직 등록된 단원이 없습니다.</Empty>
      ) : (
        <ol className={s.units}>
          {course.units.map((u) => {
            const status = unitStatus(course, u);
            const pending = toggle.isPending && toggle.variables?.unitId === u.id;
            return (
              <li key={u.id} className={cx(s.unit, status === 'current' && s.unitCurrent)}>
                {status === 'todo' ? (
                  <span className={cx(s.marker, MARKER_CLASS[status])} title="잠김">
                    <span className={s.markerNo}>{u.position}</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    className={cx(s.marker, s.markerBtn, MARKER_CLASS[status])}
                    aria-label={status === 'done' ? `${u.position}단원 완료 취소` : `${u.position}단원 완료로 표시`}
                    aria-pressed={u.completed}
                    disabled={toggle.isPending}
                    aria-busy={pending || undefined}
                    onClick={() => toggle.mutate({ unitId: u.id, completed: u.completed })}
                  >
                    {status === 'done' ? (
                      <Icon name="course-check" size={16} strokeWidth={2.6} color="#FFFFFF" />
                    ) : (
                      <span className={s.markerNo}>{u.position}</span>
                    )}
                  </button>
                )}
                <img src={contentImage(u.image)} alt="" className={cx(s.unitImg, status === 'todo' && s.unitImgDim)} />
                <div className={s.unitBody}>
                  <span className={s.unitLabel}>
                    {u.position}단원{STATUS_LABEL[status]}
                  </span>
                  <Link to={contentLink(u.content_id)} className={s.unitTitle}>
                    {u.title}
                  </Link>
                </div>
                <Eyebrow>{u.duration_label ?? `${u.duration_min}분`}</Eyebrow>
              </li>
            );
          })}
        </ol>
      )}
      <ErrorText error={toggle.error} />
    </section>
  );
}

function ReflectionCard({ course }: { course: CourseData }) {
  const lastDone = [...course.units].reverse().find((u) => u.completed) ?? course.units[0];
  return (
    <Card>
      <div className={s.stack}>
        <div className={s.between}>
          <Eyebrow strong>{lastDone ? `${lastDone.position}단원 · 이해도 체크` : '이해도 체크'}</Eyebrow>
          <Chip variant="soft">성찰 질문</Chip>
        </div>
        <h3 className={s.question}>우리 회사에서 AI 파일럿을 시작한다면, 가장 먼저 고를 공정은 어디이고 그 이유는 무엇인가요?</h3>
        <textarea rows={4} aria-label="답변" placeholder="생각을 자유롭게 적어 보세요" className={s.answer} />
        <div className={s.submitRow}>
          <Button size="md" icon="arrowRight" to={course.nextUnit ? contentLink(course.nextUnit.content_id) : undefined} disabled={!course.nextUnit}>
            제출하고 다음 단원
          </Button>
        </div>
      </div>
    </Card>
  );
}

function CertificateCard({ course }: { course: CourseData }) {
  const finished = course.units.length > 0 && !course.nextUnit;
  return (
    <Card style={{ padding: 22 }}>
      <div className={s.lockRow}>
        <span className={s.lockIcon}>
          <Icon
            name={finished ? 'course-check' : 'course-lock'}
            size={22}
            color={finished ? 'var(--color-primary)' : 'var(--color-text-muted)'}
          />
        </span>
        <div className={s.lockText}>
          <span className={s.lockTitle}>완료 인증</span>
          <span className={s.muted}>
            {finished ? '모든 단원을 마쳤습니다' : `${course.units.length}단원을 모두 마치면 열립니다`}
          </span>
        </div>
      </div>
    </Card>
  );
}

type CourseQuery = ReturnType<typeof useCourse>;

function CourseState({ query }: { query: CourseQuery }) {
  if (query.isLoading) return <Loading />;
  if (query.error) return <ErrorText error={query.error} />;
  return <Empty>학습 경로를 찾을 수 없습니다.</Empty>;
}

/* ---------- PC ---------- */
function CoursePc({ query }: { query: CourseQuery }) {
  const course = query.data;
  return (
    <Container className={cx(s.page, 'pc-only')}>
      <nav aria-label="현재 위치" className={s.crumbs}>
        <Link to="/course">학습 경로</Link>
        <Icon name="chevronRight" size={14} color="var(--color-text-muted)" />
        <span className={s.crumbCurrent}>{course?.title ?? ''}</span>
      </nav>

      {course ? (
        <>
          <Hero course={course} />
          <div className={s.body}>
            <Curriculum course={course} />
            <aside className={s.aside}>
              <ReflectionCard course={course} />
              <CertificateCard course={course} />
            </aside>
          </div>
        </>
      ) : (
        <CourseState query={query} />
      )}
    </Container>
  );
}

/* ---------- Mobile ---------- */
function CourseMobile({ query }: { query: CourseQuery }) {
  const course = query.data;
  return (
    <div className="m-only">
      <header className={s.mHeader}>
        <div className={s.mHeaderLeft}>
          <Link to="/" aria-label="뒤로" className={s.backBtn}>
            <Icon name="chevronLeft" size={22} />
          </Link>
          <span className={s.mHeaderTitle}>학습 경로</span>
        </div>
        <div className={s.mHeaderActions}>
          <IconButton icon="search" label="검색" />
          <IconButton icon="bell" label="알림" dot />
        </div>
      </header>

      <div className={s.page}>
        {course ? (
          <>
            <Hero course={course} />
            <Curriculum course={course} />
            <ReflectionCard course={course} />
          </>
        ) : (
          <CourseState query={query} />
        )}
      </div>

      {course && (
        <div className={s.mCta}>
          <ContinueButton course={course} />
        </div>
      )}
    </div>
  );
}

export default function Course() {
  useMobileChrome({ mobileHeader: false, bottomNav: false });
  const { id } = useParams<{ id?: string }>();
  const query = useCourse(id);
  return (
    <>
      <CoursePc query={query} />
      <CourseMobile query={query} />
    </>
  );
}
