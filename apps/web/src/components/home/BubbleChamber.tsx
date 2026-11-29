'use client';

import { useEffect, useRef } from 'react';

/**
 * Nền trang chủ: vết hạt trong buồng bọt. Hạt mang điện trong từ trường đều bay theo đường xoắn
 * ốc thu nhỏ dần (mất năng lượng); hạt trung hoà đi thẳng. Thỉnh thoảng một "va chạm" bắn ra vài vết
 * từ cùng một điểm. Chỉ là hình minh hoạ, không mô phỏng định lượng.
 *
 * Tiết kiệm: tối đa ~30 khung/giây, dừng khi tab ẩn hoặc canvas ra khỏi màn hình, giới hạn DPR 2.
 * Người dùng bật giảm chuyển động: vẽ sẵn một khung tĩnh rồi dừng.
 */

interface Track {
  x: number;
  y: number;
  /** Hướng bay (rad) */
  a: number;
  /** Tốc độ (px/bước) */
  v: number;
  /** Độ cong: 0 = trung hoà, dấu = điện tích */
  k: number;
  /** Hệ số mất năng lượng mỗi bước (bán kính xoắn thu nhỏ dần) */
  drag: number;
  life: number;
  color: string;
}

const STEPS_PER_FRAME = 3;
const FRAME_MS = 33;

function readColors(el: HTMLElement): string[] {
  const css = getComputedStyle(el);
  const pick = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
  return [
    pick('--accent', '#8b7bff'),
    pick('--sm-quark', '#e070c0'),
    pick('--sm-lepton', '#40d0a0'),
    pick('--sm-gauge', '#f0a040'),
  ];
}

function spawnEvent(w: number, h: number, colors: string[]): Track[] {
  const x = w * (0.15 + Math.random() * 0.7);
  const y = h * (0.2 + Math.random() * 0.6);
  const n = 3 + Math.floor(Math.random() * 4);
  const base = Math.random() * Math.PI * 2;
  return Array.from({ length: n }, (_, i) => {
    const neutral = Math.random() < 0.2;
    return {
      x,
      y,
      a: base + (i / n) * Math.PI * 2 + (Math.random() - 0.5) * 0.6,
      v: 1.6 + Math.random() * 2.2,
      k: neutral ? 0 : (Math.random() < 0.5 ? -1 : 1) * (0.008 + Math.random() * 0.03),
      drag: 0.996 + Math.random() * 0.003,
      life: 260 + Math.random() * 320,
      color: colors[Math.floor(Math.random() * colors.length)]!,
    };
  });
}

export function BubbleChamber({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let colors = readColors(canvas);
    let w = 0;
    let h = 0;
    let tracks: Track[] = [];
    let raf = 0;
    let last = 0;
    let visible = true;
    let nextEvent = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
    };

    const step = () => {
      for (const t of tracks) {
        const x0 = t.x;
        const y0 = t.y;
        t.a += t.k * (3 / Math.max(t.v, 0.3));
        t.v *= t.drag;
        t.x += Math.cos(t.a) * t.v;
        t.y += Math.sin(t.a) * t.v;
        t.life -= 1;
        ctx.strokeStyle = t.color;
        ctx.globalAlpha = Math.min(1, t.life / 120) * 0.85;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(t.x, t.y);
        ctx.stroke();
      }
      tracks = tracks.filter(
        (t) => t.life > 0 && t.v > 0.15 && t.x > -50 && t.x < w + 50 && t.y > -50 && t.y < h + 50
      );
    };

    const fade = () => {
      // Làm mờ dần khung cũ để vết để lại "đuôi"
      ctx.globalCompositeOperation = 'destination-out';
      ctx.globalAlpha = 0.06;
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over';
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible || document.hidden || now - last < FRAME_MS) return;
      last = now;
      if (now > nextEvent && tracks.length < 40) {
        tracks.push(...spawnEvent(w, h, colors));
        nextEvent = now + 1400 + Math.random() * 1800;
      }
      fade();
      ctx.lineWidth = 1.4;
      ctx.lineCap = 'round';
      for (let i = 0; i < STEPS_PER_FRAME; i++) step();
    };

    resize();
    ctx.lineWidth = 1.4;
    ctx.lineCap = 'round';

    if (reduce) {
      // Một khung tĩnh: vài vụ va chạm đã vẽ trọn
      for (let e = 0; e < 3; e++) tracks.push(...spawnEvent(w, h, colors));
      for (let i = 0; i < 400; i++) step();
      return;
    }

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true;
    });
    io.observe(canvas);
    // Đổi giao diện sáng/tối: đọc lại màu
    const mo = new MutationObserver(() => {
      colors = readColors(canvas);
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
    };
  }, []);

  return <canvas ref={ref} aria-hidden className={className} />;
}
