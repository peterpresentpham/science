import type { Reaction, Species } from '@science/data/reaction';
import { useId } from 'react';

import { clamp01, mixColor, rgba, solidColor } from '@/lib/lab/color';

/*
 * Ống nghiệm SVG vẽ trên nền tối (bàn thí nghiệm), để kết tủa trắng, bọt khí, dung dịch trong suốt
 * và ánh sáng đều nhìn thấy được. Mọi hiện tượng đọc từ dữ liệu phản ứng; `progress` (0..1) là tiến độ.
 * Toạ độ: ống rộng 80 (x 60..140), miệng y = 20, đáy bo tròn tới y = 270, mực chất lỏng y = 100.
 */
const TUBE = 'M60 20 V230 A40 40 0 0 0 140 230 V20';
const TUBE_FILL = `${TUBE} Z`;
const LEVEL = 100;
const BOTTOM = 270;
const GLASS = '#e3e9f0';
/** Giai đoạn rót/nhỏ chất thứ hai vào ống (phần đầu của hoạt cảnh) */
const POUR_END = 0.22;

/** Số ngẫu nhiên giả (xác định theo chỉ số) để mỗi lần vẽ giống nhau. */
const seeded = (i: number, salt = 0) => {
  const x = Math.sin((i + 1) * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

const ease = (t: number) => t * t * (3 - 2 * t);
const BUBBLES = { slow: 8, moderate: 18, vigorous: 34 } as const;
const GLOW = { glow: 0.55, bright: 0.85, blinding: 1 } as const;
const SOLID_FORMS = ['strip', 'wire', 'granule', 'piece', 'powder'] as const;

/** Chất rắn cho vào ống: vẽ theo dạng (thanh, dây, hạt, miếng, bột). */
function SolidShape({ s, i }: { s: Species; i: number }) {
  const fill = solidColor(s.color);
  const x0 = 80 + i * 18;
  switch (s.form) {
    case 'strip':
      return <rect x={x0} y={LEVEL - 22} width="10" height="150" rx="2" fill={fill} />;
    case 'wire': {
      const pts = Array.from(
        { length: 9 },
        (_, k) => `${x0 + (k % 2 ? 14 : 0)},${LEVEL + 10 + k * 16}`
      );
      return (
        <polyline
          points={pts.join(' ')}
          fill="none"
          stroke={fill}
          strokeWidth="4"
          strokeLinejoin="round"
        />
      );
    }
    case 'granule':
      return (
        <g fill={fill}>
          {[0, 1, 2, 3].map((k) => (
            <circle
              key={k}
              cx={x0 + (k % 2) * 16}
              cy={BOTTOM - 14 - Math.floor(k / 2) * 14}
              r="7"
            />
          ))}
        </g>
      );
    case 'piece':
      return <path d={`M${x0} ${BOTTOM - 8} l6 -18 l16 -4 l8 14 l-8 12 z`} fill={fill} />;
    case 'powder':
      return (
        <g fill={fill}>
          {Array.from({ length: 22 }, (_, k) => (
            <circle
              key={k}
              cx={72 + seeded(k, i + 1) * 56}
              cy={BOTTOM - 4 - seeded(k, i + 7) * 14}
              r={1.6 + seeded(k, 3) * 1.4}
            />
          ))}
        </g>
      );
    default:
      return null;
  }
}

export function TestTube({
  reaction,
  progress,
  heated,
  animate,
}: {
  reaction: Reaction;
  progress: number;
  /** Đã bật đèn cồn (hiển thị ngọn lửa dưới ống) */
  heated: boolean;
  /** false: giảm chuyển động hoặc đang tạm dừng, không có bọt/hơi nước chuyển động */
  animate: boolean;
}) {
  const uid = useId().replace(/:/g, '');
  const o = reaction.observations;
  const p = clamp01(progress);
  const started = p > 0;
  const hasLiquid =
    reaction.reactants.some((s) => s.state === 'aq' || s.state === 'l') ||
    reaction.products.some((s) => s.state === 'aq' || s.state === 'l') ||
    !!o.solutionBefore ||
    !!o.solutionAfter;
  const before = o.solutionBefore ?? reaction.reactants.find((s) => s.state === 'aq')?.color;
  const baseLiquid = mixColor(before, before, 0);
  // Màu mới lan từ mặt xuống đáy theo mép lượn sóng, mờ dần chứ không đổi đều toàn ống
  const frontT = ease(clamp01((p - POUR_END * 0.5) / 0.6));
  const frontY = LEVEL + (BOTTOM - LEVEL + 30) * frontT;
  const amp = 9 * (1 - frontT);
  const afterLiquid = o.solutionAfter ? mixColor(o.solutionAfter, o.solutionAfter, 1) : null;
  const solids = reaction.reactants.filter(
    (s) => s.state === 's' && (SOLID_FORMS as readonly string[]).includes(s.form ?? '')
  );
  const gasReactant = reaction.reactants.find((s) => s.state === 'g' && s.color);
  const precipitate = o.precipitate;
  const layer = precipitate?.settles ? 44 * ease(clamp01((p - 0.2) / 0.7)) : 0;
  // Kết tủa lắng: có "đám mây" đục lúc đang tạo thành, rồi trong dần khi lắng xuống
  const cloud = !precipitate
    ? 0
    : precipitate.settles
      ? 0.85 * Math.sin(Math.PI * clamp01((p - 0.05) / 0.75))
      : ease(clamp01((p - 0.1) / 0.6));
  const bubbleCount = o.gas ? Math.round(BUBBLES[o.gas.rate] * (p >= 1 ? 0.5 : 1)) : 0;
  const glow = o.light ? GLOW[o.light.intensity] * Math.sin(Math.PI * clamp01(p)) : 0;
  const heat = o.heat === 'none' ? 0 : ease(clamp01(p));

  // Chất thứ hai được nhỏ/thả vào ống trong giai đoạn đầu
  const dropped = reaction.reactants.find(
    (s) => s.state === 's' && (s.form === 'piece' || s.form === 'granule' || s.form === 'powder')
  );
  const hasWet = reaction.reactants.some((s) => s.state === 'aq' || s.state === 'l');
  const added =
    dropped && hasWet
      ? dropped
      : reaction.reactants.length > 1
        ? reaction.reactants[1]!
        : reaction.reactants[0]!;
  // Mảnh kim loại hoạt động mạnh thả vào nước: chạy lăn trên mặt (như Na)
  const skates =
    added === dropped && dropped?.form === 'piece' && o.gas?.rate === 'vigorous' && p > POUR_END;
  const temp = Math.round(25 + (o.heat === 'exo' ? (o.light ? 55 : 30) : -22) * heat);
  const burning = !!o.light && !hasLiquid;
  const pouring = started && p < POUR_END;
  const pourT = clamp01(p / POUR_END);
  const dropColor = solidColor(added.color, '#dfe9f2');
  const mercury =
    o.heat === 'exo' ? 0.45 + 0.4 * heat : o.heat === 'endo' ? 0.45 - 0.3 * heat : 0.45;

  return (
    <svg viewBox="0 -34 200 334" className="mx-auto h-auto w-full max-w-[16rem]" aria-hidden>
      <defs>
        <clipPath id={`tube-${uid}`}>
          <path d={TUBE_FILL} />
        </clipPath>
        <radialGradient id={`glow-${uid}`}>
          <stop offset="0" stopColor={o.light ? rgba(o.light.color, 1) : '#fff'} stopOpacity="1" />
          <stop
            offset="0.55"
            stopColor={o.light ? rgba(o.light.color, 1) : '#fff'}
            stopOpacity="0.35"
          />
          <stop offset="1" stopColor={o.light ? rgba(o.light.color, 1) : '#fff'} stopOpacity="0" />
        </radialGradient>
        <filter id={`soft-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
        <radialGradient id={`warm-${uid}`}>
          <stop offset="0" stopColor="#ff8a2b" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ff8a2b" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Quầng sáng và tia khi cháy/loé sáng */}
      {o.light && glow > 0 && (
        <g style={{ mixBlendMode: 'screen' }}>
          <circle cx="100" cy="150" r="115" fill={`url(#glow-${uid})`} opacity={glow} />
          {o.light.intensity !== 'glow' &&
            Array.from({ length: 14 }, (_, k) => {
              const a = (k / 14) * Math.PI * 2;
              // chỉ vẽ tia toả ngang hai bên, không đè lên thành ống
              if (Math.abs(Math.cos(a)) < 0.6) return null;
              return (
                <line
                  key={k}
                  x1={100 + Math.cos(a) * 58}
                  y1={150 + Math.sin(a) * 58}
                  x2={100 + Math.cos(a) * (76 + seeded(k, 11) * 24)}
                  y2={150 + Math.sin(a) * (76 + seeded(k, 11) * 24)}
                  stroke={rgba(o.light!.color, 1)}
                  strokeWidth="2"
                  strokeLinecap="round"
                  opacity={glow * 0.8}
                />
              );
            })}
        </g>
      )}
      {o.heat === 'exo' && (
        <ellipse
          cx="100"
          cy="245"
          rx="96"
          ry="62"
          fill={`url(#warm-${uid})`}
          opacity={heat * 0.85}
        />
      )}

      {/* Ống nhỏ giọt phía trên ống, chỉ hiện lúc đang cho chất thứ hai vào */}
      {pouring && added.state !== 'g' && (
        <g>
          <path
            d="M96 -34 h8 v26 l-3 12 h-2 l-3 -12 z"
            fill="#c9d3dd"
            opacity="0.9"
            stroke={GLASS}
            strokeWidth="1"
          />
          <circle cx="100" cy="-36" r="9" fill="#6b7480" />
        </g>
      )}
      {pouring && added.state === 'l' && pourT > 0.08 && pourT < 0.92 && (
        <path d={`M100 4 V${LEVEL}`} stroke={dropColor} strokeWidth="3.5" strokeLinecap="round" />
      )}
      {/* Ống dẫn khí: sục khí thành chuỗi bọt từ đầu ống */}
      {added.state === 'g' && started && p < 0.85 && (
        <g>
          <path
            d="M156 -28 H104 V238"
            fill="none"
            stroke={GLASS}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {Array.from({ length: 7 }, (_, k) => {
            const t = (p * 9 + k / 7) % 1;
            return (
              <circle
                key={k}
                cx={100 + Math.sin(t * 9 + k) * 6}
                cy={236 - t * 130}
                r={2 + seeded(k, 21) * 2.5}
                fill="rgba(255,255,255,0.18)"
                stroke={added.color ? rgba(added.color, 1) : '#ffffff'}
                strokeWidth="1.4"
              />
            );
          })}
        </g>
      )}
      {pouring && added.state !== 'g' && (
        <g>
          {Array.from({ length: 4 }, (_, k) => {
            const t = clamp01(pourT * 1.6 - k * 0.22);
            const y = 4 + t * (LEVEL - 4);
            return t > 0 && t < 1 ? (
              added.state === 's' ? (
                <rect
                  key={k}
                  x={96 + (k % 2) * 5}
                  y={y}
                  width="7"
                  height="7"
                  rx="1.5"
                  fill={dropColor}
                />
              ) : (
                <path
                  key={k}
                  d={`M100 ${y - 6} q5 7 0 11 q-5 -4 0 -11 z`}
                  fill={dropColor}
                  stroke={GLASS}
                  strokeWidth="0.6"
                />
              )
            ) : null;
          })}
          {added.state === 's' &&
            pourT > 0.45 &&
            Array.from({ length: 6 }, (_, k) => {
              const t = (pourT - 0.45) / 0.55;
              const dir = k % 2 ? 1 : -1;
              return (
                <circle
                  key={k}
                  cx={100 + dir * (6 + t * (14 + seeded(k, 31) * 18))}
                  cy={LEVEL - Math.sin(Math.PI * t) * (14 + seeded(k, 32) * 16)}
                  r="1.8"
                  fill={GLASS}
                  opacity={1 - t * 0.6}
                />
              );
            })}
          {pourT > 0.35 && (
            <ellipse
              cx="100"
              cy={LEVEL}
              rx={6 + (pourT - 0.35) * 40}
              ry={2 + (pourT - 0.35) * 5}
              fill="none"
              stroke={GLASS}
              strokeWidth="1.2"
              opacity={1 - pourT}
            />
          )}
        </g>
      )}

      <g clipPath={`url(#tube-${uid})`}>
        {gasReactant && (
          <rect
            x="60"
            y="20"
            width="80"
            height={LEVEL - 20}
            fill={solidColor(gasReactant.color)}
            opacity="0.45"
          />
        )}
        {hasLiquid && (
          <>
            <rect x="60" y={LEVEL} width="80" height={BOTTOM - LEVEL} fill={baseLiquid} />
            {afterLiquid && started && (
              <path
                d={`M40 ${LEVEL} H160 V${frontY} q-20 ${amp} -40 0 t-40 0 t-40 0 Z`}
                fill={afterLiquid}
                filter={`url(#soft-${uid})`}
              />
            )}
            {/* Vệt màu của chất vừa nhỏ vào, loang xuống từ chỗ nhỏ */}
            {pouring && added.state !== 'g' && pourT > 0.3 && (
              <ellipse
                cx="100"
                cy={LEVEL + 6 + (pourT - 0.3) * 60}
                rx={5 + (pourT - 0.3) * 14}
                ry={10 + (pourT - 0.3) * 30}
                fill={dropColor}
                opacity={0.55}
                filter={`url(#soft-${uid})`}
              />
            )}
          </>
        )}
        {cloud > 0 && precipitate && (
          <rect
            x="60"
            y={LEVEL}
            width="80"
            height={BOTTOM - LEVEL}
            fill={rgba(precipitate.color, Math.min(1, 0.95 * cloud))}
          />
        )}
        {solids.map((s, i) =>
          s === added && s === dropped && (skates || pouring) ? null : (
            <SolidShape key={s.formula} s={s} i={i} />
          )
        )}
        {/* Ngọn lửa khi cháy trong khí (S, P, Fe, Mg, CH₄ trong O₂) */}
        {burning && o.light && started && (
          <g style={{ mixBlendMode: 'screen' }}>
            {[-16, 0, 16].map((dx, k) => {
              const h =
                (28 + GLOW[o.light!.intensity] * 70) *
                Math.sin(Math.PI * clamp01(p)) *
                (k === 1 ? 1 : 0.7);
              const sway = animate ? Math.sin(p * 60 + k * 2) * 4 : 0;
              const bx = 100 + dx;
              return h > 1 ? (
                <g key={k}>
                  <path
                    d={`M${bx - 10} ${BOTTOM - 20} Q${bx - 12 + sway} ${BOTTOM - 20 - h * 0.6} ${bx + sway} ${BOTTOM - 20 - h} Q${bx + 12 + sway} ${BOTTOM - 20 - h * 0.6} ${bx + 10} ${BOTTOM - 20} Z`}
                    fill={rgba(o.light!.color, 0.9)}
                  />
                  <path
                    d={`M${bx - 4} ${BOTTOM - 20} Q${bx - 5 + sway} ${BOTTOM - 20 - h * 0.35} ${bx + sway} ${BOTTOM - 20 - h * 0.55} Q${bx + 5 + sway} ${BOTTOM - 20 - h * 0.35} ${bx + 4} ${BOTTOM - 20} Z`}
                    fill="rgba(255,255,255,0.85)"
                  />
                </g>
              ) : null;
            })}
          </g>
        )}
        {/* Mảnh kim loại chạy trên mặt nước, nhỏ dần */}
        {skates && added.state === 's' && (
          <g>
            <circle
              cx={100 + Math.sin(p * 22) * 26 * (1 - p * 0.3)}
              cy={LEVEL - 2}
              r={Math.max(1.5, 7 * (1 - 0.85 * ease(clamp01((p - POUR_END) / 0.75))))}
              fill={solidColor(added.color)}
              stroke="#ffffff"
              strokeOpacity="0.6"
            />
            <circle
              cx={100 + Math.sin(p * 22) * 26 * (1 - p * 0.3)}
              cy={LEVEL - 9}
              r="1.6"
              fill="#ffffff"
              opacity={p < 0.9 ? 0.8 : 0}
            />
          </g>
        )}
        {/* Hạt kết tủa đang rơi, rồi lắng thành lớp ở đáy */}
        {precipitate?.settles && started && p < 1 && (
          <g fill={rgba(precipitate.color, 1)}>
            {Array.from({ length: 42 }, (_, k) => {
              const fall = clamp01((p - 0.04 - seeded(k, 2) * 0.35) / 0.5);
              return (
                <circle
                  key={k}
                  cx={66 + seeded(k, 1) * 68}
                  cy={LEVEL + 8 + fall * (BOTTOM - LEVEL - 8 - layer)}
                  r={2 + seeded(k, 4) * 3}
                  opacity={fall > 0 ? 0.95 : 0}
                />
              );
            })}
          </g>
        )}
        {layer > 0 && precipitate && (
          <path
            d={
              precipitate.texture === 'crystalline'
                ? `M60 ${BOTTOM + 10} V${BOTTOM - layer + 6} l8 -6 l8 6 l8 -6 l8 6 l8 -6 l8 6 l8 -6 l8 6 l8 -6 l8 6 V${BOTTOM + 10} Z`
                : precipitate.texture === 'gelatinous'
                  ? `M60 ${BOTTOM + 10} V${BOTTOM - layer} q10 -9 20 0 t20 0 t20 0 t20 0 V${BOTTOM + 10} Z`
                  : `M60 ${BOTTOM + 10} V${BOTTOM - layer} H140 V${BOTTOM + 10} Z`
            }
            fill={rgba(precipitate.color, 1)}
          />
        )}
        {/* Bọt khí nổi lên; tạm dừng/giảm chuyển động thì đứng yên */}
        {o.gas &&
          hasLiquid &&
          started &&
          animate &&
          Array.from({ length: bubbleCount }, (_, k) => {
            const x = 68 + seeded(k, 5) * 64;
            const dur = (1.4 + seeded(k, 6) * 1.6).toFixed(2);
            const begin = (seeded(k, 7) * 2).toFixed(2);
            return (
              <circle
                key={k}
                cx={x}
                r={2.4 + seeded(k, 8) * 3.6}
                fill="rgba(255,255,255,0.14)"
                stroke={o.gas!.color ? rgba(o.gas!.color, 1) : '#ffffff'}
                strokeWidth="1.6"
                opacity="0.95"
              >
                <animate
                  attributeName="cy"
                  from={BOTTOM - 8}
                  to={LEVEL - 2}
                  dur={`${dur}s`}
                  begin={`${begin}s`}
                  repeatCount="indefinite"
                />
              </circle>
            );
          })}
        {o.gas && hasLiquid && started && !animate && (
          <g fill="rgba(255,255,255,0.14)" stroke="#ffffff" strokeWidth="1.6" opacity="0.9">
            {Array.from({ length: Math.min(bubbleCount, 16) }, (_, k) => (
              <circle
                key={k}
                cx={70 + seeded(k, 5) * 60}
                cy={LEVEL + 10 + seeded(k, 9) * 150}
                r={2.4 + seeded(k, 8) * 3.6}
              />
            ))}
          </g>
        )}
        {/* Lớp bọt nổi trên mặt khi khí thoát mạnh */}
        {o.gas && hasLiquid && o.gas.rate !== 'slow' && started && (
          <g fill="rgba(255,255,255,0.75)">
            {Array.from({ length: 12 }, (_, k) => (
              <circle
                key={k}
                cx={64 + k * 6.2}
                cy={LEVEL - 1 - seeded(k, 12) * 4}
                r={2.2 + seeded(k, 13) * 2.4}
                opacity={clamp01(p * 3) * (p >= 1 ? 0.5 : 1)}
              />
            ))}
          </g>
        )}
        {/* Khí màu (Cl₂, NO₂…) tích tụ ở khoảng trống phía trên */}
        {o.gas?.color && p > 0.4 && (
          <rect
            x="60"
            y="20"
            width="80"
            height={LEVEL - 20}
            fill={rgba(o.gas.color, 0.6 * ease((p - 0.4) / 0.6))}
          />
        )}
        {o.gas && !hasLiquid && started && p < 1 && (
          <g fill={o.gas.color ? rgba(o.gas.color, 0.25) : 'rgba(255,255,255,0.16)'}>
            {Array.from({ length: 10 }, (_, k) => {
              const t = (p * 3 + seeded(k, 41)) % 1;
              return (
                <circle
                  key={k}
                  cx={78 + seeded(k, 42) * 44 + Math.sin(t * 6 + k) * 8}
                  cy={BOTTOM - 30 - t * 200}
                  r={6 + t * 12}
                  opacity={1 - t}
                />
              );
            })}
          </g>
        )}
        {hasLiquid && <rect x="60" y={LEVEL} width="80" height="3" fill="#ffffff" opacity="0.4" />}
      </g>

      {/* Thành ống */}
      <path
        d={TUBE}
        fill="none"
        stroke={GLASS}
        strokeOpacity="0.85"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M68 30 V225"
        stroke="#ffffff"
        strokeOpacity="0.3"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {o.heat === 'endo' && (
        <path
          d={TUBE}
          fill="none"
          stroke="#bfe6ff"
          strokeWidth="7"
          strokeOpacity={heat * 0.8}
          strokeLinecap="round"
        />
      )}

      {/* Hơi nước bốc lên khi toả nhiệt */}
      {o.heat === 'exo' && started && animate && (
        <g fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity={heat * 0.5}>
          {[84, 100, 116].map((x, k) => (
            <path key={x} d={`M${x} 14 q-6 -10 0 -20 q6 -10 0 -20`}>
              <animate
                attributeName="opacity"
                values="0;0.7;0"
                dur={`${1.6 + k * 0.4}s`}
                repeatCount="indefinite"
              />
            </path>
          ))}
        </g>
      )}

      {/* Nhiệt kế (định tính): thuỷ ngân dâng khi toả nhiệt, tụt khi thu nhiệt */}
      {o.heat !== 'none' && (
        <g>
          <rect
            x="164"
            y="40"
            width="10"
            height="190"
            rx="5"
            fill="none"
            stroke={GLASS}
            strokeOpacity="0.7"
            strokeWidth="2"
          />
          <circle cx="169" cy="236" r="9" fill={o.heat === 'exo' ? '#ff5a4d' : '#59b8ff'} />
          <text x="169" y="257" textAnchor="middle" fontSize="11" fontWeight="600" fill="#e3e9f0">
            {`${temp}°C`}
          </text>
          <rect
            x="166.5"
            y={230 - 186 * mercury}
            width="5"
            height={186 * mercury}
            fill={o.heat === 'exo' ? '#ff5a4d' : '#59b8ff'}
          />
        </g>
      )}

      {/* Đèn cồn */}
      {heated && (
        <g>
          <rect x="82" y="284" width="36" height="14" rx="3" fill="#8c95a1" />
          <path d="M100 282 q-12 -16 0 -34 q12 18 0 34 z" fill="#ff9d3c" opacity="0.95">
            {animate && (
              <animate
                attributeName="opacity"
                values="0.95;0.6;0.95"
                dur="0.6s"
                repeatCount="indefinite"
              />
            )}
          </path>
        </g>
      )}
    </svg>
  );
}
