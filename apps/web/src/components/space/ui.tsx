'use client';

import { Maximize, Minus, Plus } from 'lucide-react';

import { cn } from '@/lib/format';

/* Giao diện chung của các khung vũ trụ 3D. Khung luôn nền đen ở cả hai giao diện nên dùng thẳng trắng/đen. */
export const GLASS = 'border border-white/15 bg-black/75 text-white backdrop-blur-md';
export const BTN =
  'rounded-full border border-white/15 bg-black/55 px-3 py-1.5 text-xs text-white/85 backdrop-blur-md outline-none transition hover:border-white/45 hover:text-white focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-white/70 aria-pressed:bg-white/15 aria-pressed:text-white';
/** Bề rộng bảng thông tin (`lg:w-80`) cộng lề */
export const PANEL_PX = 336;
export const PANEL =
  'z-20 space-y-3 border-x-0 border-b-0 p-4 lg:absolute lg:top-3 lg:right-3 lg:max-h-[calc(100%-5.5rem)] lg:w-80 lg:overflow-y-auto lg:rounded-2xl lg:border';

/**
 * Nhãn của một điểm trong cảnh 3D: cảnh tự đặt vị trí, `--r` (bán kính trên màn hình) và `data-dot`.
 * Ẩn với bàn phím và trình đọc màn hình vì đã có hàng nút chọn bên dưới khung.
 */
export function SpaceLabel({
  color,
  className,
  solid,
  onClick,
  register,
  children,
}: {
  color: string;
  className?: string;
  /** Nền tối sau chữ, cho cảnh có nền sáng */
  solid?: boolean;
  onClick: () => void;
  register: (el: HTMLElement | null) => void;
  children: React.ReactNode;
}) {
  return (
    <button
      ref={register}
      type="button"
      tabIndex={-1}
      onClick={onClick}
      data-dot="off"
      className={cn(
        'group absolute top-0 left-0 cursor-pointer px-1 text-[0.7rem] whitespace-nowrap text-white/75 opacity-0 transition-opacity duration-200 hover:text-white',
        className
      )}
    >
      <span
        className="absolute top-0 left-1/2 size-[5px] -translate-1/2 rounded-full opacity-0 group-data-[dot=on]:opacity-100"
        style={{ background: color, boxShadow: `0 0 8px ${color}` }}
      />
      <span
        className={cn(
          'block',
          solid
            ? 'rounded-full bg-black/60 px-2 py-0.5 leading-tight'
            : 'font-mono tracking-wide [text-shadow:0_1px_4px_#000,0_0_8px_#000]'
        )}
        style={{ marginTop: 'calc(min(var(--r, 0px), 40vh) + 5px)' }}
      >
        {children}
      </span>
    </button>
  );
}

/** Đặt nhãn vào điểm (x, y), r là bán kính vật thể trên màn hình */
export function placeLabel(el: HTMLElement, show: boolean, x: number, y: number, r: number) {
  el.style.opacity = show ? '1' : '0';
  el.style.pointerEvents = show ? 'auto' : 'none';
  if (!show) return;
  el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translateX(-50%)`;
  el.style.setProperty('--r', `${Math.max(r, 3).toFixed(1)}px`);
  el.dataset.dot = r < 2.5 ? 'on' : 'off';
}

export function ViewButtons({
  labels,
  onZoom,
  frame,
}: {
  labels: { zoomIn: string; zoomOut: string; fullscreen: string };
  onZoom: (factor: number) => void;
  frame: React.RefObject<HTMLElement | null>;
}) {
  return (
    <div className="absolute bottom-3 left-3 z-20 flex flex-col gap-1.5">
      <button
        type="button"
        onClick={() => onZoom(0.6)}
        aria-label={labels.zoomIn}
        className={cn(BTN, 'px-2 py-2')}
      >
        <Plus className="size-4" aria-hidden />
      </button>
      <button
        type="button"
        onClick={() => onZoom(1 / 0.6)}
        aria-label={labels.zoomOut}
        className={cn(BTN, 'px-2 py-2')}
      >
        <Minus className="size-4" aria-hidden />
      </button>
      <button
        type="button"
        onClick={() => {
          if (document.fullscreenElement) void document.exitFullscreen();
          else void frame.current?.requestFullscreen?.().catch(() => {});
        }}
        aria-label={labels.fullscreen}
        className={cn(BTN, 'px-2 py-2')}
      >
        <Maximize className="size-4" aria-hidden />
      </button>
    </div>
  );
}
