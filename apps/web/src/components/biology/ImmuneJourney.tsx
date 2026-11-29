'use client';

import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';

import { Link } from '@/i18n/navigation';
import {
  branchColor,
  CELL_BY_SLUG,
  cellHref,
  hoursAt,
  JOURNEY_STAGES,
  LAST_STAGE,
  stageAt,
  type StageId,
} from '@/lib/bio';
import { cn } from '@/lib/format';

import { CellIcon } from './CellGlyph';
import { JourneyScene } from './JourneyScene';
import { Prediction } from './Prediction';
import { ResponseChart } from './ResponseChart';

/** Mốc có câu hỏi "đoán trước" (chuỗi trong biology.journey.q.<id>) */
const QUESTIONS: Partial<Record<StageId, true>> = {
  alarm: true,
  messengers: true,
  antibodies: true,
};
/** Tốc độ khi bấm Phát: số mốc mỗi giây */
const PLAY_SPEED = 0.3;

/**
 * "Hành trình một vết xước": thanh thời gian (kéo hoặc Lùi/Tiếp/Phát), hình mặt cắt vết xước,
 * lời dẫn từng mốc, câu hỏi đoán trước ở vài mốc, và đồ thị mức hoạt động.
 */
export function ImmuneJourney() {
  const t = useTranslations('biology.journey');
  const locale = useLocale() as 'vi' | 'en';
  const [position, setPosition] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [answers, setAnswers] = useState<Partial<Record<StageId, string>>>({});
  const raf = useRef(0);
  // Đọc trong vòng lặp phát mà không phải khởi động lại vòng lặp
  const answered = useRef(answers);
  useEffect(() => {
    answered.current = answers;
  }, [answers]);

  const stage = stageAt(position);
  const index = JOURNEY_STAGES.indexOf(stage);

  useEffect(() => {
    if (!playing) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      // Giảm chuyển động: nhảy từng mốc, mỗi mốc dừng vài giây
      const id = window.setInterval(() => {
        setPosition((p) => {
          const next = Math.min(LAST_STAGE, Math.round(p) + 1);
          if (next >= LAST_STAGE) setPlaying(false);
          return next;
        });
      }, 4000);
      return () => window.clearInterval(id);
    }
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setPosition((p) => {
        let next = Math.min(LAST_STAGE, p + dt * PLAY_SPEED);
        // Tới mốc có câu hỏi chưa trả lời thì dừng lại cho người xem đoán
        const crossed =
          Math.floor(next) > Math.floor(p) ? JOURNEY_STAGES[Math.floor(next)] : undefined;
        if (crossed && QUESTIONS[crossed.id] && !answered.current[crossed.id]) {
          next = Math.floor(next);
          setPlaying(false);
        }
        if (next >= LAST_STAGE) setPlaying(false);
        return next;
      });
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [playing]);

  const go = (i: number) => {
    setPlaying(false);
    setPosition(Math.min(LAST_STAGE, Math.max(0, i)));
  };
  const togglePlay = () => {
    if (!playing && position >= LAST_STAGE) setPosition(0);
    setPlaying((p) => !p);
  };

  const title = t(`stage.${stage.id}.title`);
  const btn =
    'inline-flex items-center gap-1 rounded-full border border-border px-3 py-1.5 text-sm outline-none hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40';

  return (
    <section
      aria-label={t('label')}
      className="hud-frame space-y-5 rounded-3xl border border-border bg-surface p-4 shadow-card sm:p-6"
    >
      <div className="overflow-hidden rounded-2xl border border-border bg-bg">
        <JourneyScene
          hours={hoursAt(position)}
          labels={{
            title: t('scene.title', { stage: title }),
            air: t('scene.air'),
            skin: t('scene.skin'),
            tissue: t('scene.tissue'),
            vessel: t('scene.vessel'),
            lymph: t('scene.lymph'),
            node: t('scene.node'),
          }}
        />
      </div>

      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className={btn}
            onClick={() => go(index - 1)}
            disabled={index === 0}
          >
            <ChevronLeft className="size-4" aria-hidden /> {t('prev')}
          </button>
          <button
            type="button"
            className={cn(btn, 'border-accent text-accent')}
            onClick={togglePlay}
            aria-pressed={playing}
          >
            {playing ? (
              <Pause className="size-4" aria-hidden />
            ) : (
              <Play className="size-4" aria-hidden />
            )}
            {playing ? t('pause') : t('play')}
          </button>
          <button
            type="button"
            className={btn}
            onClick={() => go(index + 1)}
            disabled={index === LAST_STAGE}
          >
            {t('next')} <ChevronRight className="size-4" aria-hidden />
          </button>
          {index === LAST_STAGE && (
            <button type="button" className={btn} onClick={() => go(0)}>
              <RotateCcw className="size-4" aria-hidden /> {t('restart')}
            </button>
          )}
          <span className="ml-auto font-mono text-xs text-muted">
            {t('stageOf', { n: index + 1, total: JOURNEY_STAGES.length })}
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={LAST_STAGE}
          step={0.01}
          value={position}
          onChange={(e) => go(Number(e.target.value))}
          aria-label={t('slider')}
          aria-valuetext={`${t(`stage.${stage.id}.time`)}: ${title}`}
          className="w-full accent-[var(--accent)]"
        />
        <ol className="grid grid-cols-8 text-center font-mono text-[0.62rem] leading-tight text-muted sm:text-xs">
          {JOURNEY_STAGES.map((s, i) => (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => go(i)}
                className={cn(
                  'w-full rounded px-0.5 py-0.5 outline-none hover:text-fg focus-visible:ring-2 focus-visible:ring-ring',
                  i === index && 'font-semibold text-accent',
                  i % 2 === 1 && 'max-sm:invisible'
                )}
              >
                {t(`stage.${s.id}.time`)}
              </button>
            </li>
          ))}
        </ol>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-3" aria-live="polite">
          <p className="hud-label text-accent">{t(`stage.${stage.id}.time`)}</p>
          <h2 className="font-display text-2xl font-semibold">{title}</h2>
          <p className="max-w-prose text-pretty">{t(`stage.${stage.id}.body`)}</p>
        </div>
        <div className="space-y-3">
          {stage.cells.length > 0 && (
            <div className="space-y-2">
              <p className="hud-label text-muted">{t('cast')}</p>
              <ul className="space-y-2">
                {stage.cells.map((slug) => {
                  const c = CELL_BY_SLUG.get(slug)!;
                  return (
                    <li key={slug}>
                      <Link
                        href={cellHref(slug)}
                        className="glow-hover flex items-center gap-3 rounded-2xl border border-border p-2.5 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <CellIcon
                          slug={slug}
                          color={branchColor(c.branch)}
                          className="size-11 shrink-0"
                        />
                        <span>
                          <span className="block font-medium">{c.name[locale]}</span>
                          <span className="block text-sm text-muted">{c.role[locale]}</span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
          {QUESTIONS[stage.id] && (
            <Prediction
              key={stage.id}
              ns={`biology.journey.q.${stage.id}`}
              picked={answers[stage.id] ?? null}
              onPick={(o) => setAnswers((x) => ({ ...x, [stage.id]: o }))}
            />
          )}
        </div>
      </div>

      <ResponseChart position={position} onSeek={go} />
    </section>
  );
}
