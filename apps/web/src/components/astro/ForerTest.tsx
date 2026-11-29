'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { type SignId, SIGNS } from '@/lib/astro';

/** 12 câu Forer (1949) dùng cho mọi cung; bỏ câu 5 (về đời sống tình dục) */
const LINES = [1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12, 13] as const;
const SCORES = [0, 1, 2, 3, 4, 5] as const;

/**
 * Thí nghiệm Forer: chọn cung, đọc "bản mô tả dành riêng cho bạn", chấm 0–5 rồi mới biết mọi cung nhận
 * cùng một đoạn, ghép từ một cuốn sách tử vi bán ở sạp báo. Không lưu gì: điểm chỉ ở trong trang.
 */
export function ForerTest() {
  const t = useTranslations('astronomy');
  const [sign, setSign] = useState<SignId | null>(null);
  const [score, setScore] = useState<number | null>(null);
  const reset = () => {
    setSign(null);
    setScore(null);
  };

  return (
    <section
      aria-label={t('tests.forer.title')}
      className="hud-frame space-y-4 rounded-3xl border border-border bg-surface p-4 shadow-card sm:p-6"
    >
      <div className="space-y-2">
        <p className="hud-label text-muted">{t('tests.forer.step1')}</p>
        <div role="group" aria-label={t('tests.forer.step1')} className="flex flex-wrap gap-1.5">
          {SIGNS.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={sign === s}
              onClick={() => {
                setSign(s);
                setScore(null);
              }}
              className="rounded-full border border-border px-3 py-1 text-sm outline-none hover:border-accent focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-accent aria-pressed:bg-accent/10"
            >
              {t(`sign.${s}`)}
            </button>
          ))}
        </div>
      </div>

      {sign && (
        <div className="space-y-3 rounded-2xl border border-border bg-bg p-4">
          <h3 className="font-display text-lg font-semibold">
            {t('tests.forer.readingTitle', { sign: t(`sign.${sign}`) })}
          </h3>
          <ul className="list-disc space-y-1 pl-5">
            {LINES.map((i) => (
              <li key={i}>{t(`tests.forer.lines.l${i}`)}</li>
            ))}
          </ul>
        </div>
      )}

      {sign && (
        <div className="space-y-2">
          <p className="hud-label text-muted">{t('tests.forer.step2')}</p>
          <div role="group" aria-label={t('tests.forer.step2')} className="flex flex-wrap gap-1.5">
            {SCORES.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={score === s}
                onClick={() => setScore(s)}
                className="min-w-10 rounded-full border border-border px-3 py-1 text-sm outline-none hover:border-accent focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-accent aria-pressed:bg-accent/10"
              >
                {s}
              </button>
            ))}
          </div>
          <p className="text-xs text-muted">{t('tests.forer.scale')}</p>
        </div>
      )}

      {score !== null && (
        <div
          aria-live="polite"
          className="space-y-2 rounded-2xl border border-accent/60 bg-accent/5 p-4"
        >
          <h3 className="font-display text-lg font-semibold">{t('tests.forer.revealTitle')}</h3>
          <p>{t('tests.forer.reveal', { score })}</p>
          <p className="text-sm text-muted">{t('tests.forer.why')}</p>
          <button
            type="button"
            onClick={reset}
            className="rounded-full border border-border px-3 py-1 text-sm outline-none hover:border-accent focus-visible:ring-2 focus-visible:ring-ring"
          >
            {t('tests.forer.again')}
          </button>
        </div>
      )}
    </section>
  );
}
