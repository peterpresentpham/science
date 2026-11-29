'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { cn } from '@/lib/format';

const OPTIONS = ['a', 'b', 'c'] as const;

/**
 * Câu hỏi "đoán trước": chọn một đáp án rồi mới xem giải thích.
 * Chuỗi nằm ở `<ns>.q`, `<ns>.a|b|c`, `<ns>.answer` (a/b/c), `<ns>.explain`; nhãn chung ở
 * `biology.journey.predict`. Truyền `picked`/`onPick` để giữ câu trả lời ở component cha.
 */
export function Prediction({
  ns,
  picked: pickedProp,
  onPick,
  labels = 'biology.journey.predict',
}: {
  ns: string;
  picked?: string | null;
  onPick?: (o: string) => void;
  /** Namespace nhãn chung (title, hint, correct, wrong, answer); mảng khác truyền namespace của mình */
  labels?: string;
}) {
  const t = useTranslations();
  const [own, setOwn] = useState<string | null>(null);
  const picked = pickedProp === undefined ? own : pickedProp;
  const pick = onPick ?? setOwn;
  const answer = t(`${ns}.answer`);
  return (
    <div className="space-y-3 rounded-2xl border border-accent/40 bg-accent/5 p-4">
      <p className="hud-label text-accent">{t(`${labels}.title`)}</p>
      <p className="font-medium">{t(`${ns}.q`)}</p>
      <div className="flex flex-wrap gap-2">
        {OPTIONS.map((o) => {
          const isAnswer = o === answer;
          return (
            <button
              key={o}
              type="button"
              disabled={picked !== null}
              onClick={() => pick(o)}
              aria-pressed={picked === o}
              className={cn(
                'rounded-full border px-3 py-1.5 text-left text-sm transition outline-none focus-visible:ring-2 focus-visible:ring-ring',
                picked === null && 'border-border hover:border-accent hover:text-accent',
                picked !== null && isAnswer && 'border-accent bg-accent/15 font-medium',
                picked === o && !isAnswer && 'border-border line-through opacity-70',
                picked !== null && picked !== o && !isAnswer && 'border-border opacity-50'
              )}
            >
              {t(`${ns}.${o}`)}
            </button>
          );
        })}
      </div>
      <div aria-live="polite">
        {picked === null ? (
          <p className="text-sm text-muted">{t(`${labels}.hint`)}</p>
        ) : (
          <p className="text-sm">
            <strong>{picked === answer ? t(`${labels}.correct`) : t(`${labels}.wrong`)}</strong>{' '}
            {picked !== answer && `${t(`${labels}.answer`, { answer: t(`${ns}.${answer}`) })} `}
            {t(`${ns}.explain`)}
          </p>
        )}
      </div>
    </div>
  );
}
