import { clamp } from './math';

export interface SpaceInput {
  /** Kéo: góc xoay (rad) */
  rotate: (dx: number, dy: number) => void;
  /** Cuộn hoặc chụm: hệ số nhân khoảng cách camera */
  zoom: (factor: number) => void;
  /** Bấm tại một điểm trên khung (px) */
  tap: (x: number, y: number, touch: boolean) => void;
  /** Có gì bấm được dưới con trỏ không */
  hit: (x: number, y: number) => boolean;
}

/**
 * Chuột, cảm ứng, trackpad cho các khung vũ trụ 3D: kéo để xoay, cuộn hoặc chụm hai ngón để phóng to, bấm để chọn.
 * Cuộn được nghe trên `host` để nhãn DOM nằm đè lên canvas không làm trôi trang. Trả về hàm gỡ.
 */
export function attachInput(host: HTMLElement, canvas: HTMLCanvasElement, on: SpaceInput) {
  const pointers = new Map<number, { x: number; y: number }>();
  let pinch = 0;
  let press: { x: number; y: number } | null = null;
  const local = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const down = (e: PointerEvent) => {
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    press = pointers.size === 1 ? { x: e.clientX, y: e.clientY } : null;
    pinch = 0;
  };
  const move = (e: PointerEvent) => {
    const prev = pointers.get(e.pointerId);
    if (!prev) {
      const { x, y } = local(e);
      canvas.style.cursor = on.hit(x, y) ? 'pointer' : 'grab';
      return;
    }
    const dx = e.clientX - prev.x;
    const dy = e.clientY - prev.y;
    prev.x = e.clientX;
    prev.y = e.clientY;
    if (pointers.size === 1) {
      if (press && Math.hypot(e.clientX - press.x, e.clientY - press.y) < 5) return;
      press = null;
      canvas.style.cursor = 'grabbing';
      const f = Math.PI / Math.max(host.clientHeight, 300);
      on.rotate(dx * f, dy * f);
    } else if (pointers.size === 2) {
      const [a, b] = [...pointers.values()] as [{ x: number; y: number }, { x: number; y: number }];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinch > 0 && d > 0) on.zoom(pinch / d);
      pinch = d;
    }
  };
  const up = (e: PointerEvent) => {
    pointers.delete(e.pointerId);
    pinch = 0;
    canvas.style.cursor = 'grab';
    if (e.type === 'pointerup' && press && pointers.size === 0) {
      const { x, y } = local(e);
      on.tap(x, y, e.pointerType === 'touch');
    }
    press = null;
  };
  const wheel = (e: WheelEvent) => {
    e.preventDefault();
    const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
    // Chụm hai ngón trên trackpad được gửi thành cuộn kèm ctrlKey, bước nhỏ hơn
    on.zoom(Math.exp(clamp(dy, -240, 240) * (e.ctrlKey ? 0.012 : 0.0022)));
  };
  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
  host.addEventListener('wheel', wheel, { passive: false });
  canvas.style.cursor = 'grab';
  return () => {
    canvas.removeEventListener('pointerdown', down);
    canvas.removeEventListener('pointermove', move);
    canvas.removeEventListener('pointerup', up);
    canvas.removeEventListener('pointercancel', up);
    host.removeEventListener('wheel', wheel);
  };
}

/** Gọi `wake` khi khung lại nhìn thấy được, `sleep` khi ra khỏi màn hình hoặc ẩn tab. Trả về hàm gỡ. */
export function watchVisibility(host: HTMLElement, onChange: (visible: boolean) => void) {
  let onScreen = true;
  const refresh = () => onChange(onScreen && !document.hidden);
  const io = new IntersectionObserver(([entry]) => {
    onScreen = !!entry?.isIntersecting;
    refresh();
  });
  io.observe(host);
  document.addEventListener('visibilitychange', refresh);
  return () => {
    io.disconnect();
    document.removeEventListener('visibilitychange', refresh);
  };
}
