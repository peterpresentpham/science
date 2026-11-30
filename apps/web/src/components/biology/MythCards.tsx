'use client';

import { CircleCheck, CircleX, ExternalLink, RotateCcw } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { type Myth, MYTHS } from '@/lib/bio';
import { cn } from '@/lib/format';

function MythCard({
  myth,
  items,
  guess,
  onGuess,
}: {
  myth: Myth;
  items: string;
  guess: boolean | undefined;
  onGuess: (g: boolean) => void;
}) {
  const t = useTranslations('biology.myths');
  const text = useTranslations(items);
  const revealed = guess !== undefined;
  const right = guess === myth.verdict;
  return (
    <li
      className={cn(
        'flex flex-col gap-3 rounded-2xl border bg-surface p-4 shadow-card',
        revealed ? 'border-border' : 'border-border hover:border-accent/60'
      )}
    >
      <p className="font-display text-lg leading-snug font-semibold">
        “{text(`${myth.id}.claim`)}”
      </p>
      {!revealed ? (
        <div className="mt-auto flex gap-2" role="group" aria-label={t('guessAria')}>
          {[true, false].map((g) => (
            <button
              key={String(g)}
              type="button"
              onClick={() => onGuess(g)}
              className="flex-1 rounded-full border border-border px-3 py-1.5 text-sm font-medium outline-none hover:border-accent hover:text-accent focus-visible:ring-2 focus-visible:ring-ring"
            >
              {g ? t('fact') : t('myth')}
            </button>
          ))}
        </div>
      ) : (
        <div aria-live="polite" className="space-y-2">
          <p className="flex flex-wrap items-center gap-2 text-sm">
            <span
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-semibold"
              style={{
                background: `color-mix(in oklch, ${myth.verdict ? 'var(--series-3)' : 'var(--danger)'} 16%, transparent)`,
              }}
            >
              {myth.verdict ? (
                <CircleCheck className="size-4" style={{ color: 'var(--series-3)' }} aria-hidden />
              ) : (
                <CircleX className="size-4" style={{ color: 'var(--danger)' }} aria-hidden />
              )}
              {myth.verdict ? t('isFact') : t('isMyth')}
            </span>
            <span className="text-muted">{right ? t('youRight') : t('youWrong')}</span>
          </p>
          <p className="text-sm">{text(`${myth.id}.explain`)}</p>
          <a
            href={myth.source.href}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-start gap-1 text-xs text-muted underline-offset-2 hover:text-accent hover:underline"
          >
            <ExternalLink className="mt-0.5 size-3 shrink-0" aria-hidden />
            {myth.source.title}
          </a>
        </div>
      )}
    </li>
  );
}

/**
 * Thẻ hiểu lầm hay sự thật: đoán trước, rồi xem đáp án, giải thích và nguồn. `items` là namespace chứa
 * `<id>.claim` và `<id>.explain`; nhãn chung ở `biology.myths`.
 */
export function MythCards({
  myths = MYTHS,
  items = 'biology.myths.items',
}: {
  myths?: readonly Myth[];
  items?: string;
}) {
  const t = useTranslations('biology.myths');
  const [guesses, setGuesses] = useState<Record<string, boolean>>({});
  const done = myths.filter((m) => guesses[m.id] !== undefined);
  const right = done.filter((m) => guesses[m.id] === m.verdict).length;
  return (
    <section aria-label={t('cardsAria')} className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <p className="tabular text-sm" aria-live="polite">
          {done.length === 0
            ? t('scoreEmpty', { total: myths.length })
            : done.length === myths.length
              ? t('scoreDone', { right, total: myths.length })
              : t('score', { right, done: done.length, total: myths.length })}
        </p>
        {done.length > 0 && (
          <button
            type="button"
            onClick={() => setGuesses({})}
            className="inline-flex items-center gap-1 rounded-full border border-border px-3 py-1 text-sm outline-none hover:border-accent focus-visible:ring-2 focus-visible:ring-ring"
          >
            <RotateCcw className="size-3.5" aria-hidden />
            {t('reset')}
          </button>
        )}
      </div>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {myths.map((m) => (
          <MythCard
            key={m.id}
            myth={m}
            items={items}
            guess={guesses[m.id]}
            onGuess={(g) => setGuesses((s) => ({ ...s, [m.id]: g }))}
          />
        ))}
      </ul>
    </section>
  );
}
