'use client';

import { X } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';

import { cn, formatNumber } from '@/lib/format';
import {
  GALAXY_COLOR,
  GALAXY_KINDS,
  GALAXY_PLACES,
  galaxyFacts,
  type GalaxyKind,
  type GalaxyPlaceId,
  isGalaxyPlace,
  PLACE_BY_ID,
  scaleBar,
} from '@/lib/galaxy';
import { useUrlParam } from '@/lib/url-state';

import { BTN, GLASS, PANEL, PANEL_PX, SpaceLabel, ViewButtons } from '../space/ui';
import type { GalaxyFocus, GalaxyPhotoUrl, GalaxyScene } from './scene';

const BAR_PX = 120;

/**
 * Dải Ngân Hà 3D với các điểm nổi bật. `?object=` là điểm đang xem.
 * `figures` là ảnh kèm ghi công dựng sẵn ở server, để danh sách ảnh không vào JS của trang.
 */
export function GalaxyMap({
  photos,
  figures,
}: {
  photos: Partial<Record<GalaxyPlaceId, GalaxyPhotoUrl>>;
  figures: Partial<Record<GalaxyPlaceId, ReactNode>>;
}) {
  const t = useTranslations('astronomy.galaxy');
  const locale = useLocale();
  const [raw, setObject] = useUrlParam('object');
  const object = isGalaxyPlace(raw) ? raw : null;
  const [off, setOff] = useState<ReadonlySet<GalaxyKind>>(new Set());
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [scale, setScale] = useState<number | null>(null);

  const frame = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const labels = useRef(new Map<GalaxyPlaceId, HTMLElement>());
  const scene = useRef<GalaxyScene | null>(null);
  const shown = useMemo(
    () => new Set(GALAXY_PLACES.filter((p) => !off.has(p.kind)).map((p) => p.id)),
    [off]
  );
  const live = useRef({ object, shown, setObject, photos });
  useEffect(() => {
    live.current = { object, shown, setObject, photos };
  });

  useEffect(() => {
    let cancelled = false;
    void import('./scene')
      .then(({ createGalaxyScene }) => {
        if (cancelled || !host.current) return;
        const now = live.current;
        scene.current = createGalaxyScene(host.current, {
          focus: now.object ?? 'all',
          shown: now.shown,
          photos: now.photos,
          labels: labels.current,
          onPick: (id) => live.current.setObject(id),
          onScale: setScale,
        });
        setStatus('ready');
      })
      .catch(() => {
        // Trình duyệt không có WebGL, hoặc mất mạng khi tải three.js
        if (!cancelled) setStatus('failed');
      });
    return () => {
      cancelled = true;
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  const ready = status === 'ready';
  const at = useRef<GalaxyFocus | null>(null);
  useEffect(() => {
    if (!ready) return;
    const next: GalaxyFocus = object ?? 'all';
    // Lần đầu cảnh đã tự mở đúng chỗ
    if (at.current !== null && at.current !== next) scene.current?.setFocus(next);
    at.current = next;
  }, [object, ready]);
  useEffect(() => scene.current?.setShown(shown), [shown, ready]);
  useEffect(() => {
    const wide = window.matchMedia('(min-width: 1024px)');
    const apply = () => scene.current?.setInset(wide.matches && object ? PANEL_PX : 0);
    apply();
    wide.addEventListener('change', apply);
    return () => wide.removeEventListener('change', apply);
  }, [object, ready]);

  /** Các góc nhìn có sẵn: bỏ chọn điểm đang xem nhưng không để hiệu ứng ở trên bay về toàn cảnh */
  const look = (v: 'all' | 'top' | 'edge' | 'earth') => {
    at.current = 'all';
    setObject(null);
    if (v === 'all') scene.current?.setFocus('all');
    else scene.current?.setView(v);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const s = scene.current;
    if (!s || e.target !== e.currentTarget) return;
    const act: Record<string, () => void> = {
      ArrowLeft: () => s.rotateBy(-0.12, 0),
      ArrowRight: () => s.rotateBy(0.12, 0),
      ArrowUp: () => s.rotateBy(0, -0.1),
      ArrowDown: () => s.rotateBy(0, 0.1),
      '+': () => s.zoomBy(0.8),
      '=': () => s.zoomBy(0.8),
      '-': () => s.zoomBy(1.25),
      Escape: () => look('all'),
    };
    const run = act[e.key];
    if (!run) return;
    e.preventDefault();
    run();
  };

  const place = object ? PLACE_BY_ID.get(object)! : null;
  const facts = place ? galaxyFacts(place, locale) : [];
  const bar = scale ? scaleBar(scale, BAR_PX) : null;

  return (
    <div className="space-y-3">
      <div
        ref={frame}
        className="relative flex flex-col overflow-hidden rounded-3xl border border-border bg-black shadow-card [&:fullscreen]:rounded-none [&:fullscreen]:border-0"
      >
        <div className="relative h-[min(76vh,56rem)] min-h-[26rem] w-full [:fullscreen>&]:h-auto [:fullscreen>&]:flex-1">
          <div
            ref={host}
            tabIndex={0}
            role="application"
            aria-label={t('label')}
            onKeyDown={onKeyDown}
            className="absolute inset-0 overflow-hidden outline-none select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
          >
            {/* Nhãn: cảnh 3D đặt vị trí. Bàn phím và trình đọc màn hình dùng danh sách bên dưới */}
            <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden" aria-hidden>
              {GALAXY_PLACES.map(({ id, kind }) => (
                <SpaceLabel
                  key={id}
                  color={GALAXY_COLOR[kind]}
                  className={cn(
                    'text-white',
                    kind === 'structure' && 'text-[#cfdcff] italic',
                    id === 'sun' && 'font-semibold text-amber-200'
                  )}
                  solid
                  onClick={() => setObject(id)}
                  register={(el) => {
                    if (el) labels.current.set(id, el);
                    else labels.current.delete(id);
                  }}
                >
                  {t(`place.${id}.name`)}
                </SpaceLabel>
              ))}
            </div>
          </div>

          {!ready && (
            <p className="absolute inset-0 flex items-center justify-center p-6 text-center text-sm text-white/70">
              {t(status === 'failed' ? 'failed' : 'loading')}
            </p>
          )}

          <div
            role="group"
            aria-label={t('viewLabel')}
            className="absolute top-3 left-3 z-20 flex max-w-[calc(100%-1.5rem)] flex-wrap gap-1.5"
          >
            {(['all', 'top', 'edge', 'earth'] as const).map((v) => (
              <button key={v} type="button" onClick={() => look(v)} className={BTN}>
                {t(`view.${v}`)}
              </button>
            ))}
          </div>

          <ViewButtons
            frame={frame}
            onZoom={(f) => scene.current?.zoomBy(f)}
            labels={{ zoomIn: t('zoomIn'), zoomOut: t('zoomOut'), fullscreen: t('fullscreen') }}
          />
          {bar && (
            <p className="tabular pointer-events-none absolute bottom-4 left-16 z-20 font-mono text-[0.7rem] text-white/80 [text-shadow:0_1px_4px_#000]">
              {t('ly', { v: formatNumber(bar.ly, locale, bar.ly < 1 ? 3 : 0) })}
              <span
                className="mt-1 block h-1.5 border-x border-b border-white/70"
                style={{ width: bar.px }}
              />
            </p>
          )}
        </div>

        {place && (
          <section aria-live="polite" className={cn(GLASS, PANEL)}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="flex items-center gap-1.5 font-mono text-[0.68rem] tracking-widest text-white/60 uppercase">
                  <span
                    className="size-2 rounded-full"
                    style={{ background: GALAXY_COLOR[place.kind] }}
                    aria-hidden
                  />
                  {t(`kindOne.${place.kind}`)}
                </p>
                <h2 className="font-display text-2xl font-semibold">
                  {t(`place.${place.id}.name`)}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setObject(null)}
                aria-label={t('close')}
                className="rounded-full p-1.5 text-white/70 outline-none hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>
            {/* Bảng luôn nền đen nên chữ ghi công theo màu trắng của bảng */}
            {figures[place.id] && (
              <div className="[&_figcaption]:text-white/65 [&_figcaption_span]:text-white/65">
                {figures[place.id]}
              </div>
            )}
            <p className="text-sm leading-relaxed text-white/85">{t(`place.${place.id}.about`)}</p>
            {facts.length > 0 && (
              <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
                {facts.map((f) => (
                  <div key={f.key}>
                    <dt className="text-[0.68rem] text-white/60">{t(`fact.${f.key}`)}</dt>
                    <dd className="tabular font-medium">{t('ly', { v: f.value })}</dd>
                  </div>
                ))}
              </dl>
            )}
          </section>
        )}

        <div className="z-20 space-y-2.5 border-t border-white/10 bg-black/70 p-3 text-white">
          <div role="group" aria-label={t('filterLabel')} className="flex flex-wrap gap-1.5">
            {GALAXY_KINDS.map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={!off.has(k)}
                onClick={() =>
                  setOff((prev) => {
                    const next = new Set(prev);
                    if (!next.delete(k)) next.add(k);
                    return next;
                  })
                }
                className={cn(BTN, 'flex items-center gap-1.5')}
              >
                <span
                  className="size-2.5 rounded-full"
                  style={{ background: GALAXY_COLOR[k], opacity: off.has(k) ? 0.3 : 1 }}
                  aria-hidden
                />
                {t(`kind.${k}`)}
              </button>
            ))}
          </div>
          <nav
            aria-label={t('pickLabel')}
            className="flex max-h-28 flex-wrap gap-x-3 gap-y-1 overflow-y-auto border-t border-white/10 pt-2.5"
          >
            {GALAXY_PLACES.filter((p) => shown.has(p.id)).map((p) => (
              <button
                key={p.id}
                type="button"
                aria-pressed={p.id === object}
                onClick={() => setObject(p.id)}
                className="flex items-center gap-1.5 rounded px-1 py-1 text-xs text-white/70 outline-none hover:text-white focus-visible:ring-2 focus-visible:ring-ring aria-pressed:text-white aria-pressed:underline"
              >
                <span
                  className="size-1.5 rounded-full"
                  style={{ background: GALAXY_COLOR[p.kind] }}
                  aria-hidden
                />
                {t(`place.${p.id}.name`)}
              </button>
            ))}
          </nav>
        </div>
      </div>
      <p className="max-w-4xl text-sm text-muted">{t('help')}</p>
    </div>
  );
}
