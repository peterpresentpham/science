/** Thẻ nhật thực, nguyệt thực: các pha từ chạm tới toàn phần, giữa là nhật hoa */
export function MiniEclipse() {
  const phases = [-2, -1, 0, 1, 2];
  return (
    <svg viewBox="0 0 220 110" className="mx-auto h-36 w-auto" aria-hidden>
      <defs>
        <radialGradient id="mini-corona">
          <stop offset="45%" stopColor="#fff" stopOpacity={0.95} />
          <stop offset="62%" stopColor="#ffe2b0" stopOpacity={0.45} />
          <stop offset="100%" stopColor="#ffb347" stopOpacity={0} />
        </radialGradient>
        {phases.map((i) => (
          <mask key={i} id={`mini-ecl${i}`}>
            <rect width={220} height={110} fill="#fff" />
            <circle cx={110 + i * 40 - i * 7.5} cy={55} r={14.5} fill="#000" />
          </mask>
        ))}
      </defs>
      {phases.map((i) =>
        i === 0 ? (
          <g key={i}>
            <circle cx={110} cy={55} r={32} fill="url(#mini-corona)" />
            <circle cx={110} cy={55} r={14.5} style={{ fill: 'var(--surface)' }} />
          </g>
        ) : (
          <circle
            key={i}
            cx={110 + i * 40}
            cy={55}
            r={14}
            mask={`url(#mini-ecl${i})`}
            style={{ fill: '#ffb347' }}
          />
        )
      )}
    </svg>
  );
}
