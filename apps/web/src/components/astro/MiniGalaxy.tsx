/** Hai nhánh xoắn lôgarit nhìn nghiêng, kèm chấm Mặt Trời */
function arm(start: number, turns: number) {
  const pts: string[] = [];
  for (let i = 0; i <= 60; i++) {
    const a = (i / 60) * turns * 2 * Math.PI;
    const r = 17 * Math.exp(0.235 * a);
    const x = 110 + r * Math.cos(a + start);
    const y = 55 + r * 0.45 * Math.sin(a + start);
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return `M${pts.join('L')}`;
}

/** Thẻ Dải Ngân Hà */
export function MiniGalaxy() {
  const arms = [arm(0, 1.2), arm(Math.PI, 1.2)];
  const minor = [arm(Math.PI / 2, 1.05), arm(-Math.PI / 2, 1.05)];
  return (
    <svg viewBox="0 0 220 110" className="mx-auto h-36 w-auto" aria-hidden>
      {arms.map((d) => (
        <path
          key={d}
          d={d}
          style={{
            fill: 'none',
            stroke: 'var(--accent)',
            strokeWidth: 6,
            strokeLinecap: 'round',
            opacity: 0.3,
          }}
        />
      ))}
      {[...arms, ...minor].map((d, i) => (
        <path
          key={d}
          d={d}
          style={{
            fill: 'none',
            stroke: 'var(--accent)',
            strokeWidth: 1.8,
            strokeDasharray: '1 4',
            strokeLinecap: 'round',
            opacity: i < 2 ? 0.95 : 0.55,
          }}
        />
      ))}
      <ellipse
        cx={110}
        cy={55}
        rx={19}
        ry={6}
        transform="rotate(-14 110 55)"
        style={{ fill: '#ffcf87' }}
      />
      <circle cx={110} cy={77} r={3} style={{ fill: '#ffb347' }} />
      <circle cx={110} cy={77} r={6} style={{ fill: 'none', stroke: '#ffb347', strokeWidth: 1 }} />
    </svg>
  );
}
