'use client';

import { julianDay } from '@science/astro';
import { ArrowLeft, Pause, Play, X } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';

import { cn } from '@/lib/format';
import {
  isSolarBody,
  SOLAR_BODIES,
  SOLAR_BODY_IDS,
  SOLAR_COLOR,
  SOLAR_TREE,
  type SolarBodyId,
  solarFacts,
  type SpeedKey,
  SPEEDS,
} from '@/lib/solar';
import { useUrlParam } from '@/lib/url-state';
import { FALLBACK_DAY } from '@/lib/use-today';

import { BTN, GLASS, PANEL, PANEL_PX, SpaceLabel, ViewButtons } from '../space/ui';
import type { Focus, SolarScene } from './scene';

/**
 * Mô hình Hệ Mặt Trời 3D. Khung vũ trụ luôn nền đen ở cả hai giao diện. Trạng thái chia sẻ được trên URL:
 * `?body=` thiên thể đang ngắm, `?scale=true` tỉ lệ thật.
 */
export function SolarSystem() {
  const t = useTranslations('astronomy.solar');
  const tb = useTranslations('astronomy.body');
  const locale = useLocale();
  const [bodyRaw, setBody] = useUrlParam('body');
  const [scaleRaw, setScale] = useUrlParam('scale');
  const body: SolarBodyId | null = isSolarBody(bodyRaw) ? bodyRaw : null;
  const trueScale = scaleRaw === 'true';

  const [speed, setSpeed] = useState<SpeedKey>('week');
  const [playing, setPlaying] = useState(true);
  const [orbits, setOrbits] = useState(true);
  const [names, setNames] = useState(true);
  const [jd, setJd] = useState(() => julianDay(new Date(`${FALLBACK_DAY}T12:00:00Z`)));
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');

  const frame = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const labels = useRef(new Map<SolarBodyId, HTMLElement>());
  const scene = useRef<SolarScene | null>(null);
  const live = useRef({ body, trueScale, setBody });
  useEffect(() => {
    live.current = { body, trueScale, setBody };
  });

  // Dựng cảnh một lần; three.js chỉ tải ở trang này
  useEffect(() => {
    let cancelled = false;
    void import('./scene')
      .then(({ createSolarScene }) => {
        if (cancelled || !host.current) return;
        const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const now = julianDay(new Date());
        const { body: b, trueScale: s } = live.current;
        scene.current = createSolarScene(host.current, {
          jd: now,
          focus: b ?? 'all',
          trueScale: s,
          rate: 7,
          playing: !still,
          labels: labels.current,
          onPick: (id) => live.current.setBody(id),
          onTick: setJd,
        });
        setJd(now);
        setPlaying(!still);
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
  const shown = useRef<Focus | null>(null);
  useEffect(() => {
    if (!ready) return;
    const next: Focus = body ?? 'all';
    // Lần đầu cảnh đã tự mở đúng thiên thể
    if (shown.current !== null && shown.current !== next) scene.current?.setFocus(next);
    shown.current = next;
  }, [body, ready]);
  useEffect(() => scene.current?.setTrueScale(trueScale), [trueScale, ready]);
  useEffect(
    () => scene.current?.setRate(SPEEDS.find((s) => s.key === speed)!.days),
    [speed, ready]
  );
  useEffect(() => scene.current?.setPlaying(playing), [playing, ready]);
  useEffect(() => scene.current?.setOrbits(orbits), [orbits, ready]);
  useEffect(() => scene.current?.setLabels(names), [names, ready]);
  useEffect(() => {
    const wide = window.matchMedia('(min-width: 1024px)');
    const apply = () => scene.current?.setInset(wide.matches && body ? PANEL_PX : 0);
    apply();
    wide.addEventListener('change', apply);
    return () => wide.removeEventListener('change', apply);
  }, [body, ready]);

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
      ' ': () => setPlaying((p) => !p),
      Escape: () => setBody(null),
    };
    const run = act[e.key];
    if (!run) return;
    e.preventDefault();
    run();
  };

  const date = new Date((jd - 2440587.5) * 86_400_000);
  const slow = speed === 'real' || speed === 'hour';
  const dateText = new Intl.DateTimeFormat(locale === 'vi' ? 'vi-VN' : 'en-GB', {
    day: 'numeric',
    month: locale === 'vi' ? 'numeric' : 'short',
    year: 'numeric',
    ...(slow ? { hour: '2-digit', minute: '2-digit' } : {}),
    timeZone: 'UTC',
  }).format(date);
  const parent = body ? SOLAR_BODIES[body].parent : null;
  const system = body && (parent === 'sun' || body === 'sun' ? body : parent);
  const moons = SOLAR_TREE.find((p) => p.id === system)?.moons ?? [];

  return (
    <div className="space-y-3">
      <div
        ref={frame}
        className="relative flex flex-col overflow-hidden rounded-3xl border border-border bg-black shadow-card [&:fullscreen]:rounded-none [&:fullscreen]:border-0"
      >
        <div className="relative h-[min(74vh,54rem)] min-h-[26rem] w-full [:fullscreen>&]:h-auto [:fullscreen>&]:flex-1">
          <div
            ref={host}
            tabIndex={0}
            role="application"
            aria-label={t('label')}
            onKeyDown={onKeyDown}
            className="absolute inset-0 overflow-hidden outline-none select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
          >
            {/* Nhãn: cảnh 3D đặt vị trí. Người dùng bàn phím và trình đọc màn hình dùng hàng nút chọn bên dưới */}
            <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden" aria-hidden>
              {SOLAR_BODY_IDS.map((id) => (
                <SpaceLabel
                  key={id}
                  color={SOLAR_COLOR[id]}
                  onClick={() => setBody(id)}
                  register={(el) => {
                    if (el) labels.current.set(id, el);
                    else labels.current.delete(id);
                  }}
                >
                  {tb(id)}
                </SpaceLabel>
              ))}
            </div>
          </div>

          {status !== 'ready' && (
            <p className="absolute inset-0 flex items-center justify-center p-6 text-center text-sm text-white/70">
              {t(status === 'failed' ? 'failed' : 'loading')}
            </p>
          )}

          {/* Góc trên trái: ngày và tỉ lệ */}
          <div className="pointer-events-none absolute top-3 left-3 z-20 space-y-2 text-white">
            <p className="tabular font-mono text-sm text-white/90 [text-shadow:0_1px_6px_#000]">
              {ready ? dateText : ' '}
              {slow && ready && <span className="text-white/60"> UTC</span>}
            </p>
            {body && (
              <button
                type="button"
                onClick={() => setBody(null)}
                className={cn(BTN, 'pointer-events-auto flex items-center gap-1.5')}
              >
                <ArrowLeft className="size-3.5" aria-hidden /> {t('overview')}
              </button>
            )}
          </div>

          <ViewButtons
            frame={frame}
            onZoom={(f) => scene.current?.zoomBy(f)}
            labels={{ zoomIn: t('zoomIn'), zoomOut: t('zoomOut'), fullscreen: t('fullscreen') }}
          />
        </div>

        {/* Bảng thông tin: đè bên phải ở màn rộng, nằm dưới khung ở màn hẹp */}
        {body && (
          <section aria-live="polite" className={cn(GLASS, PANEL)}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="flex items-center gap-1.5 font-mono text-[0.68rem] tracking-widest text-white/60 uppercase">
                  <span
                    className="size-2 rounded-full"
                    style={{ background: SOLAR_COLOR[body] }}
                    aria-hidden
                  />
                  {parent && parent !== 'sun'
                    ? t('kind.moonOf', { name: tb(parent) })
                    : t(`kind.${body === 'sun' ? 'star' : body === 'pluto' ? 'dwarf' : 'planet'}`)}
                </p>
                <h2 className="font-display text-2xl font-semibold">{tb(body)}</h2>
              </div>
              <button
                type="button"
                onClick={() => setBody(null)}
                aria-label={t('close')}
                className="rounded-full p-1.5 text-white/70 outline-none hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>
            <p className="text-sm leading-relaxed text-white/85">{t(`about.${body}`)}</p>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
              {solarFacts(body, jd, locale).map((f) => (
                <div key={f.key}>
                  <dt className="text-[0.68rem] text-white/60">{t(`fact.${f.key}`)}</dt>
                  <dd className="tabular font-medium">
                    {t(`unit.${f.unit}`, { v: f.value })}
                    {f.retrograde && (
                      <span className="block text-[0.68rem] font-normal text-white/60">
                        {t('retrograde')}
                      </span>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
            {moons.length > 0 && (
              <div className="flex flex-wrap gap-1.5 border-t border-white/10 pt-3">
                {[system!, ...moons].map((id) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={id === body}
                    onClick={() => setBody(id)}
                    className={BTN}
                  >
                    {tb(id)}
                  </button>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Thanh điều khiển thời gian */}
        <div className="z-20 flex flex-wrap items-center gap-2 border-t border-white/10 bg-black/70 p-3 text-white">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={t(playing ? 'pause' : 'play')}
            className={cn(BTN, 'px-2.5 py-2')}
          >
            {playing ? (
              <Pause className="size-4" aria-hidden />
            ) : (
              <Play className="size-4" aria-hidden />
            )}
          </button>
          <div role="group" aria-label={t('speedLabel')} className="flex flex-wrap gap-1.5">
            {SPEEDS.map((s) => (
              <button
                key={s.key}
                type="button"
                aria-pressed={speed === s.key}
                onClick={() => setSpeed(s.key)}
                className={BTN}
              >
                {t(`speed.${s.key}`)}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => scene.current?.goTo(julianDay(new Date()))}
            className={BTN}
          >
            {t('today')}
          </button>
          <span className="flex flex-wrap gap-1.5 sm:ml-auto">
            <button
              type="button"
              aria-pressed={trueScale}
              onClick={() => setScale(trueScale ? null : 'true')}
              className={BTN}
            >
              {t('trueScale')}
            </button>
            <button
              type="button"
              aria-pressed={orbits}
              onClick={() => setOrbits((v) => !v)}
              className={BTN}
            >
              {t('orbits')}
            </button>
            <button
              type="button"
              aria-pressed={names}
              onClick={() => setNames((v) => !v)}
              className={BTN}
            >
              {t('names')}
            </button>
          </span>
        </div>

        <nav
          aria-label={t('pickLabel')}
          className="z-20 flex gap-1.5 overflow-x-auto border-t border-white/10 bg-black/70 p-3"
        >
          {(['sun', ...SOLAR_TREE.map((p) => p.id)] as SolarBodyId[]).map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={system === id}
              onClick={() => setBody(id)}
              className={cn(BTN, 'flex shrink-0 items-center gap-1.5')}
            >
              <span
                className="size-2.5 rounded-full"
                style={{ background: SOLAR_COLOR[id] }}
                aria-hidden
              />
              {tb(id)}
            </button>
          ))}
        </nav>
      </div>
      <p className="max-w-4xl text-sm text-muted" aria-live="polite">
        {t(trueScale ? 'noteTrue' : 'noteNice')} {t('help')}
      </p>
    </div>
  );
}
