'use client';

import {
  eclipseSpan,
  greatestSite,
  localSolar,
  lunarView,
  moonAltitude,
  shadowPoint,
  type Site,
  solarView,
  spanAround,
  type Syzygy,
} from '@science/astro';
import { Pause, Play } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useMemo, useRef, useState } from 'react';

import {
  CITIES,
  dayOf,
  DEFAULT_DAY,
  FEATURED,
  findEclipse,
  parseSite,
  siteParam,
  toDate,
  yearOfSyzygies,
  YEARS,
} from '@/lib/eclipse';
import { cn, formatNumber } from '@/lib/format';
import { setUrlParams, useUrlParam } from '@/lib/url-state';

import { clamp } from '../space/math';
import { BTN, SpaceLabel, ViewButtons } from '../space/ui';
import { EclipseYear } from './EclipseYear';
import type { Panel, PanelKind } from './panel';
import type { EclipseFocus, EclipseLabel, EclipseScene } from './scene';

const HOUR = 1 / 24;
/** Nửa chiều cao ô nhìn Mặt Trời, tính bằng bán kính Mặt Trời */
const SKY_HALF = 2.4;

function usePanel(kind: PanelKind) {
  const host = useRef<HTMLDivElement>(null);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let made: Panel | null = null;
    let cancelled = false;
    void import('./panel')
      .then(({ createPanel }) => {
        if (cancelled || !host.current) return;
        made = createPanel(host.current, kind);
        setPanel(made);
      })
      .catch(() => {
        // Trình duyệt không có WebGL, hoặc mất mạng khi tải three.js
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
      made?.dispose();
      setPanel(null);
    };
  }, [kind]);
  return { host, panel, failed };
}

/** Ô nhỏ ở góc cảnh 3D: thứ người đứng trên mặt đất nhìn thấy */
const INSET =
  'absolute top-3 right-3 z-20 size-36 overflow-hidden rounded-2xl border border-white/20 bg-black shadow-lg select-none sm:size-56 lg:size-64';
const TAG =
  'pointer-events-none absolute inset-x-0 top-0 z-10 bg-black/60 px-2 py-1 text-[0.68rem] leading-tight text-white/85';

/** Bầu trời nơi đang đứng: Mặt Trăng che Mặt Trời */
function SkyPanel({ jd, site, label }: { jd: number; site: Site; label: string }) {
  const t = useTranslations('astronomy.eclipse');
  const { host, panel, failed } = usePanel('sky');
  const v = solarView(jd, site);
  const below = v.altitude < -0.8;
  useEffect(() => {
    panel?.draw(
      {
        uMoonAt: [v.offset[0] / v.sunR, v.offset[1] / v.sunR],
        uMoonR: v.moonR / v.sunR,
        uCovered: v.covered,
        uAlt: v.altitude,
      },
      SKY_HALF
    );
  });
  return (
    <div ref={host} role="img" aria-label={label} className={INSET}>
      <p className={TAG}>{label}</p>
      {!below && !failed && (
        <p className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-black/60 px-2 py-1 text-[0.68rem] leading-tight text-white/75">
          {t(v.phase === 'total' ? 'nakedEye' : v.covered > 0.99 ? 'diamond' : 'throughFilter')}
        </p>
      )}
      {(below || failed) && (
        <p className="absolute inset-0 z-[5] flex items-center justify-center bg-black/85 p-4 text-center text-xs text-white/80">
          {t(failed ? 'failed' : 'sunBelow')}
        </p>
      )}
    </div>
  );
}

/** Mặt Trăng nhìn từ mặt đất qua ống nhòm */
function MoonPanel({ jd, label }: { jd: number; label: string }) {
  const { host, panel } = usePanel('moon');
  const v = lunarView(jd);
  useEffect(() => {
    panel?.draw(
      {
        uCenter: v.offset,
        uMoonAt: v.offset,
        uMoonR: v.moonR,
        uUmbra: v.umbra,
        uPenumbra: v.penumbra,
        uDeep: clamp(v.umbral, 0, 1.3),
      },
      v.moonR * 1.35
    );
  });
  return (
    <div ref={host} role="img" aria-label={label} className={INSET}>
      <p className={TAG}>{label}</p>
    </div>
  );
}

const LABEL_COLOR: Record<EclipseLabel, string> = {
  sun: '#ffb347',
  earth: '#5aa9ff',
  moon: '#c9ccd3',
  shadow: '#ff7a3c',
  site: '#ffffff',
};
const TYPE_COLOR = { solar: '#ffb347', lunar: '#ff7a5c' } as const;

const LABELS: readonly EclipseLabel[] = ['sun', 'earth', 'moon', 'shadow', 'site'];
const VIEWS = ['system', 'month', 'all', 'earth', 'moon', 'sun'] as const;

/** Kỳ kế tiếp đáng xem (bỏ nguyệt thực nửa tối, mắt thường khó thấy) */
function nextEclipse(jd: number): Syzygy | null {
  const year = toDate(jd).getUTCFullYear();
  for (let y = year; y <= Math.min(year + 2, YEARS[1]); y++) {
    const hit = yearOfSyzygies(y).find((e) => e.type && e.type !== 'penumbral' && e.jd > jd + 1);
    if (hit) return hit;
  }
  return null;
}

/**
 * Mô hình 3D nhật thực, nguyệt thực có thật. `?eclipse=` là ngày (UT), `?site=` là nơi đứng xem (vĩ độ, kinh độ).
 */
export function EclipseDemo() {
  const t = useTranslations('astronomy.eclipse');
  const locale = useLocale();
  const [dayRaw] = useUrlParam('eclipse');
  const [siteRaw, setSiteRaw] = useUrlParam('site');
  const e = useMemo(() => findEclipse(dayRaw) ?? findEclipse(DEFAULT_DAY)!, [dayRaw]);
  const day = dayOf(e);
  const solar = e.kind === 'solar';
  const featured = FEATURED.find((f) => f.day === day)?.site;
  const best = useMemo(() => greatestSite(e), [e]);
  const site: Site = parseSite(siteRaw) ?? (solar ? (featured ?? best) : CITIES[0]);
  const { lat, lon } = site;

  const span = useMemo(() => eclipseSpan(e), [e]);
  const local = useMemo(() => (solar ? localSolar(e, { lat, lon }) : null), [e, solar, lat, lon]);
  const totality = useMemo(
    () => (solar ? null : spanAround((j) => lunarView(j).umbral >= 1, e.jd, 0.1)),
    [e, solar]
  );
  const mid = local?.partial ? local.max : e.jd;

  // Mở ra ở khoảnh khắc đẹp nhất của nơi đang đứng; kéo hoặc chạy thì theo tay người xem
  const key = `${day}|${lat}|${lon}`;
  const [time, setTime] = useState<{ key: string; jd: number } | null>(null);
  const [playing, setPlaying] = useState(false);
  /** Đang chạy lịch tới kỳ sau: thời gian được ra ngoài khoảng của kỳ này */
  const [trip, setTrip] = useState<Syzygy | null>(null);
  const jd = time?.key === key ? time.jd : mid;
  const seek = (v: number) => {
    setPlaying(false);
    setTrip(null);
    setTime({ key, jd: v });
  };

  const clock = useRef(jd);
  useEffect(() => {
    clock.current = jd;
  }, [jd]);
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      let speed = 0.22 * HOUR;
      if (solar) {
        // Vài phút quanh lúc toàn phần đáng xem nhất: chạy chậm lại
        const v = solarView(clock.current, { lat, lon });
        if (v.altitude > 0 && v.moonR > v.sunR && v.covered > 0.9)
          speed *= clamp(1 - (v.covered - 0.9) * 10.5, 0.045, 1);
      }
      const next = clock.current + speed * dt;
      clock.current = next;
      setTime({ key, jd: Math.min(next, span[1]) });
      if (next >= span[1]) setPlaying(false);
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, solar, lat, lon, key, span]);

  useEffect(() => {
    if (!trip) return;
    let raf = 0;
    let last = performance.now();
    const goal = trip;
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const left = goal.jd - clock.current;
      // Khoảng năm giây một vòng Mặt Trăng, chậm dần khi sắp tới nơi
      clock.current += clamp(left * 1.4, 0.02, 6) * dt;
      if (left < 0.01) {
        const d = dayOf(goal);
        setTrip(null);
        setUrlParams({ eclipse: d === DEFAULT_DAY ? null : d, site: null });
        return;
      }
      setTime({ key, jd: clock.current });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [trip, key]);

  // ---------- Cảnh 3D ----------
  const host = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const labels = useRef(new Map<EclipseLabel, HTMLElement>());
  const scene = useRef<EclipseScene | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [view, setView] = useState<EclipseFocus>('system');
  const [trueScale, setTrueScale] = useState(false);
  const [cones, setCones] = useState(true);
  const [orbit, setOrbit] = useState(true);
  const path = useMemo(() => {
    if (!solar) return [];
    const out: Site[] = [];
    for (let i = 0; i <= 200; i++) {
      const p = shadowPoint(span[0] + ((span[1] - span[0]) * i) / 200);
      if (p) out.push(p);
    }
    return out;
  }, [solar, span]);
  const look = (f: EclipseFocus) => {
    setView(f);
    scene.current?.setFocus(f);
  };
  const live = useRef({ jd, kind: e.kind, path, site, look, setSiteRaw });
  useEffect(() => {
    live.current = { jd, kind: e.kind, path, site, look, setSiteRaw };
  });
  useEffect(() => {
    let cancelled = false;
    void import('./scene')
      .then(({ createEclipseScene }) => {
        if (cancelled || !host.current) return;
        const now = live.current;
        scene.current = createEclipseScene(host.current, {
          jd: now.jd,
          kind: now.kind,
          path: now.path,
          site: now.site,
          labels: labels.current,
          onSite: (s) => live.current.setSiteRaw(siteParam(s)),
          onFocus: (f) => live.current.look(f),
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
  useEffect(() => scene.current?.setTime(jd), [jd, ready]);
  useEffect(() => scene.current?.setSite({ lat, lon }), [lat, lon, ready]);
  useEffect(() => scene.current?.setTrueScale(trueScale), [trueScale, ready]);
  useEffect(() => scene.current?.setCones(cones), [cones, ready]);
  useEffect(() => scene.current?.setOrbit(orbit), [orbit, ready]);
  const seen = useRef<string | null>(null);
  useEffect(() => {
    if (!ready) return;
    scene.current?.setKind(e.kind, path);
    // Đổi sang kỳ khác thì quay về góc nhìn thấy cả Trái Đất, Mặt Trăng và bóng
    if (seen.current !== null && seen.current !== day) live.current.look('system');
    seen.current = day;
  }, [e.kind, path, day, ready]);

  const travel = () => {
    if (trip) {
      setTrip(null);
      return;
    }
    const goal = nextEclipse(Math.max(jd, e.jd));
    if (!goal) return;
    setPlaying(false);
    clock.current = jd;
    setTrip(goal);
    look('month');
  };
  const onKeyDown = (ev: React.KeyboardEvent) => {
    const s = scene.current;
    if (!s || ev.target !== ev.currentTarget) return;
    const act: Record<string, () => void> = {
      ArrowLeft: () => s.rotateBy(-0.12, 0),
      ArrowRight: () => s.rotateBy(0.12, 0),
      ArrowUp: () => s.rotateBy(0, -0.1),
      ArrowDown: () => s.rotateBy(0, 0.1),
      '+': () => s.zoomBy(0.8),
      '=': () => s.zoomBy(0.8),
      '-': () => s.zoomBy(1.25),
      Escape: () => look('system'),
    };
    const run = act[ev.key];
    if (!run) return;
    ev.preventDefault();
    run();
  };

  const pick = (d: string) => {
    setTrip(null);
    setPlaying(false);
    setUrlParams({ eclipse: d === DEFAULT_DAY ? null : d, site: null });
  };
  const n = (v: number, digits = 0) => formatNumber(v, locale, digits);
  const clockText = (j: number, zone: string) =>
    new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      timeZone: zone,
    }).format(toDate(j));
  const dayText = (d: Date) =>
    new Intl.DateTimeFormat(locale === 'vi' ? 'vi-VN' : 'en-GB', {
      day: 'numeric',
      month: locale === 'vi' ? 'numeric' : 'short',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(d);
  const lasts = (s: [number, number]) => {
    const sec = Math.round((s[1] - s[0]) * 86_400);
    return t('duration', { m: Math.floor(sec / 60), s: sec % 60 });
  };

  const city = CITIES.find((c) => c.lat === lat && c.lon === lon);
  const atBest = solar && siteParam(best) === siteParam(site);
  const siteName =
    featured && featured.lat === lat && featured.lon === lon
      ? t(`site.${featured.key}`)
      : city
        ? t(`site.${city.key}`)
        : atBest
          ? t('site.greatest')
          : `${n(Math.abs(lat), 1)}° ${t(lat >= 0 ? 'north' : 'south')}, ${n(Math.abs(lon), 1)}° ${t(lon >= 0 ? 'east' : 'west')}`;

  const sv = solar ? solarView(jd, site) : null;
  const lv = solar ? null : lunarView(jd);
  const altitude = sv ? sv.altitude : moonAltitude(jd, site);
  const facts: [string, string][] = [
    [t('fact.time'), `${clockText(jd, 'UTC')} UTC`],
    [t('fact.vnTime'), clockText(jd, 'Asia/Ho_Chi_Minh')],
  ];
  if (sv) {
    facts.push([t('fact.covered'), `${n(Math.floor(sv.covered * 1000) / 10, 1)}%`]);
    facts.push([t('fact.sunAlt'), `${n(altitude)}°`]);
    if (local?.central && local.view.altitude > 0)
      facts.push([
        t(`fact.${local.view.phase === 'total' ? 'total' : 'ring'}`),
        lasts(local.central),
      ]);
  } else if (lv) {
    facts.push([t('fact.inUmbra'), `${n(clamp(lv.umbral, 0, 1) * 100)}%`]);
    facts.push([t('fact.moonAlt', { place: siteName }), `${n(altitude)}°`]);
    if (totality) facts.push([t('fact.total'), lasts(totality)]);
  }
  const now = sv ? `solarPhase.${sv.phase}` : `lunarPhase.${lv!.phase}`;
  const jumps: [string, number][] = solar
    ? local?.partial
      ? [
          ['first', local.partial[0]],
          ...(local.central
            ? ([[local.view.phase === 'total' ? 'total' : 'ring', local.central[0]]] as [
                string,
                number,
              ][])
            : []),
          ['max', local.max],
          ['last', local.partial[1]],
        ]
      : [['max', e.jd]]
    : [
        ['first', span[0]],
        ...(totality ? ([['total', totality[0]]] as [string, number][]) : []),
        ['max', e.jd],
        ['last', span[1]],
      ];
  const unseen = !trip && solar && (!local?.partial || local.view.altitude < 0);

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        {(['solar', 'lunar'] as const).map((kind) => (
          <div key={kind} className="flex flex-wrap items-center gap-1.5">
            <span className="w-28 shrink-0 text-sm font-medium">{t(`kind.${kind}`)}</span>
            {FEATURED.map((f) => ({ f, ev: findEclipse(f.day)! }))
              .filter(({ ev }) => ev.kind === kind)
              .map(({ f, ev }) => (
                <button
                  key={f.day}
                  type="button"
                  aria-pressed={f.day === day}
                  onClick={() => pick(f.day)}
                  className="rounded-full border border-border bg-surface px-3 py-1.5 text-sm outline-none hover:border-accent focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-accent aria-pressed:bg-accent/10"
                >
                  {dayText(new Date(f.day))} · {t(`type.${ev.type!}`)}
                </button>
              ))}
          </div>
        ))}
      </div>

      <div
        ref={frame}
        className="flex flex-col overflow-hidden rounded-3xl border border-border bg-black text-white shadow-card [&:fullscreen]:rounded-none [&:fullscreen]:border-0"
      >
        <div className="relative h-[min(74vh,46rem)] min-h-[27rem] w-full [:fullscreen>&]:h-auto [:fullscreen>&]:min-h-0 [:fullscreen>&]:flex-1">
          <div
            ref={host}
            tabIndex={0}
            role="application"
            aria-label={t('label')}
            onKeyDown={onKeyDown}
            className="absolute inset-0 overflow-hidden outline-none select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
          >
            <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden" aria-hidden>
              {LABELS.map((id) => (
                <SpaceLabel
                  key={id}
                  color={LABEL_COLOR[id]}
                  solid
                  className="text-white"
                  onClick={() => look(id === 'site' || id === 'shadow' ? 'earth' : id)}
                  register={(el) => {
                    if (el) labels.current.set(id, el);
                    else labels.current.delete(id);
                  }}
                >
                  {id === 'site' ? siteName : t(`body.${id}`)}
                </SpaceLabel>
              ))}
            </div>
          </div>
          {!ready && (
            <p className="absolute inset-0 flex items-center justify-center p-6 text-center text-sm text-white/70">
              {t(status === 'failed' ? 'failed' : 'loading')}
            </p>
          )}
          <div className="pointer-events-none absolute top-3 left-3 z-20 max-w-[calc(100%-11rem)] space-y-2 sm:max-w-[calc(100%-16rem)] lg:max-w-[calc(100%-18rem)]">
            <p className="tabular font-mono text-sm text-white/90 [text-shadow:0_1px_6px_#000]">
              {dayText(toDate(jd))} · {clockText(jd, 'UTC')} UTC
            </p>
            <div
              role="group"
              aria-label={t('viewLabel')}
              className="pointer-events-auto flex flex-wrap gap-1.5"
            >
              {VIEWS.map((v) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={view === v}
                  onClick={() => look(v)}
                  className={BTN}
                >
                  {t(`view.${v}`)}
                </button>
              ))}
            </div>
          </div>
          {!trip &&
            (solar ? (
              <SkyPanel jd={jd} site={site} label={t('skyFrom', { place: siteName })} />
            ) : (
              <MoonPanel jd={jd} label={t('moonNear')} />
            ))}
          <ViewButtons
            frame={frame}
            onZoom={(f) => scene.current?.zoomBy(f)}
            labels={{ zoomIn: t('zoomIn'), zoomOut: t('zoomOut'), fullscreen: t('fullscreen') }}
          />
          {trip && (
            <p className="pointer-events-none absolute inset-x-16 bottom-4 z-20 text-center text-sm text-white [text-shadow:0_1px_6px_#000]">
              {t('tripNote')}
            </p>
          )}
        </div>

        <div className="space-y-3 border-t border-white/10 p-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setTrip(null);
                if (!playing)
                  setTime({ key, jd: jd >= span[1] - 1e-6 || jd < span[0] ? span[0] : jd });
                setPlaying((p) => !p);
              }}
              aria-label={t(playing ? 'pause' : 'play')}
              className={cn(BTN, 'px-2.5 py-2')}
            >
              {playing ? (
                <Pause className="size-4" aria-hidden />
              ) : (
                <Play className="size-4" aria-hidden />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.0002}
              value={clamp((jd - span[0]) / (span[1] - span[0]), 0, 1)}
              onChange={(ev) => seek(span[0] + Number(ev.target.value) * (span[1] - span[0]))}
              aria-label={t('timeLabel')}
              aria-valuetext={`${clockText(jd, 'UTC')} UTC`}
              className="min-w-0 flex-1 accent-[#ffb347]"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {jumps.map(([k, j]) => (
              <button key={k} type="button" onClick={() => seek(j)} className={BTN}>
                {t(`jump.${k}`)}
              </button>
            ))}
            <button type="button" aria-pressed={trip !== null} onClick={travel} className={BTN}>
              {t(trip ? 'tripStop' : 'trip')}
            </button>
            <span className="flex flex-wrap gap-1.5 sm:ml-auto">
              <button
                type="button"
                aria-pressed={cones}
                onClick={() => setCones((v) => !v)}
                className={BTN}
              >
                {t('conesToggle')}
              </button>
              <button
                type="button"
                aria-pressed={orbit}
                onClick={() => setOrbit((v) => !v)}
                className={BTN}
              >
                {t('orbitToggle')}
              </button>
              <button
                type="button"
                aria-pressed={trueScale}
                onClick={() => setTrueScale((v) => !v)}
                className={BTN}
              >
                {t('trueScale')}
              </button>
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs text-white/60">{t('standAt')}</span>
            <span className="contents">
              {solar && (
                <button
                  type="button"
                  aria-pressed={atBest}
                  onClick={() => setSiteRaw(siteParam(best))}
                  className={BTN}
                >
                  {t('site.greatest')}
                </button>
              )}
              {solar && featured && (
                <button
                  type="button"
                  aria-pressed={featured.lat === lat && featured.lon === lon}
                  onClick={() => setSiteRaw(null)}
                  className={BTN}
                >
                  {t(`site.${featured.key}`)}
                </button>
              )}
              {CITIES.map((c) => (
                <button
                  key={c.key}
                  type="button"
                  aria-pressed={city === c}
                  onClick={() => setSiteRaw(`${c.lat},${c.lon}`)}
                  className={BTN}
                >
                  {t(`site.${c.key}`)}
                </button>
              ))}
            </span>
          </div>
          <p className="flex items-center gap-2 font-display text-lg font-semibold">
            <span
              className="size-2.5 rounded-full"
              style={{ background: TYPE_COLOR[e.kind] }}
              aria-hidden
            />
            {t(sv && altitude < -0.8 ? 'solarPhase.night' : now)}
          </p>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-3 lg:grid-cols-5">
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt className="text-xs text-white/60">{k}</dt>
                <dd className="tabular font-medium">{v}</dd>
              </div>
            ))}
          </dl>
          {unseen && <p className="text-sm text-amber-200">{t('unseen', { place: siteName })}</p>}
          {!trip && !solar && altitude < 0 && (
            <p className="text-sm text-amber-200">{t('moonBelow', { place: siteName })}</p>
          )}
        </div>
      </div>
      <p className="max-w-4xl text-sm text-muted">
        {t(trueScale ? 'noteTrue' : 'noteNice')} {t('help')}
      </p>
      <EclipseYear current={e} onPick={pick} />
    </div>
  );
}
