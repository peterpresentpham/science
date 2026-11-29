import { constellationWidths } from '@/lib/astro';

/** Thẻ Thiên văn trên trang chủ: vòng 13 chòm rộng hẹp thật bên ngoài, 12 cung đều nhau bên trong */
export function MiniZodiac() {
  const R = 62;
  const r = 46;
  const arc = (from: number, to: number, rad: number) => {
    const p = (a: number) => {
      const t = (-a * Math.PI) / 180;
      return `${(80 + rad * Math.cos(t)).toFixed(2)} ${(70 + rad * Math.sin(t)).toFixed(2)}`;
    };
    const large = (to - from + 360) % 360 > 180 ? 1 : 0;
    return `M${p(from)} A${rad} ${rad} 0 ${large} 0 ${p(to)}`;
  };
  return (
    <svg viewBox="0 0 160 140" className="mx-auto h-36 w-auto" aria-hidden>
      {constellationWidths().map((c, i) => (
        <path
          key={c.id}
          d={arc(c.from + 0.8, c.from + c.width - 0.8, R)}
          style={{
            fill: 'none',
            stroke: 'var(--accent)',
            strokeWidth: 9,
            opacity: c.id === 'Oph' ? 1 : i % 2 ? 0.45 : 0.75,
          }}
        />
      ))}
      {Array.from({ length: 12 }, (_, i) => (
        <path
          key={i}
          d={arc(i * 30 + 1.5, i * 30 + 28.5, r)}
          style={{ fill: 'none', stroke: 'var(--muted)', strokeWidth: 5, opacity: 0.6 }}
        />
      ))}
      <circle cx={80} cy={70} r={9} style={{ fill: '#f5a524' }} />
    </svg>
  );
}
