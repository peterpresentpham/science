import { SOLAR_COLOR } from '@/lib/solar';

/** Thẻ Hệ Mặt Trời: tám quỹ đạo nhìn nghiêng */
export function MiniSolar() {
  const planets = [
    ['mercury', 20, 200, 1.8],
    ['venus', 28, 320, 2.6],
    ['earth', 37, 60, 2.8],
    ['mars', 46, 250, 2.2],
    ['jupiter', 61, 150, 6],
    ['saturn', 76, 25, 5],
    ['uranus', 90, 295, 3.8],
    ['neptune', 103, 215, 3.7],
  ] as const;
  return (
    <svg viewBox="0 0 220 110" className="mx-auto h-36 w-auto" aria-hidden>
      {planets.map(([id, r]) => (
        <ellipse
          key={id}
          cx={110}
          cy={55}
          rx={r}
          ry={r * 0.45}
          style={{ fill: 'none', stroke: 'var(--accent)', strokeWidth: 0.8, opacity: 0.4 }}
        />
      ))}
      <circle cx={110} cy={55} r={8} style={{ fill: SOLAR_COLOR.sun }} />
      {planets.map(([id, r, a, size]) => {
        const x = (110 + r * Math.cos((a * Math.PI) / 180)).toFixed(2);
        const y = (55 + r * 0.45 * Math.sin((a * Math.PI) / 180)).toFixed(2);
        return (
          <g key={id}>
            {id === 'saturn' && (
              <ellipse
                cx={x}
                cy={y}
                rx={size * 2}
                ry={size * 0.6}
                transform={`rotate(-18 ${x} ${y})`}
                style={{ fill: 'none', stroke: SOLAR_COLOR.saturn, strokeWidth: 1.6, opacity: 0.8 }}
              />
            )}
            <circle cx={x} cy={y} r={size} style={{ fill: SOLAR_COLOR[id] }} />
          </g>
        );
      })}
    </svg>
  );
}
