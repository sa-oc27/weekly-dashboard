export default function CompassGauge({
  value,
  label,
  sublabel,
}: {
  value: number; // 0-100
  label: string;
  sublabel?: string;
}) {
  const size = 168;
  const stroke = 10;
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, value));
  const dash = (pct / 100) * circumference;
  const needleAngle = -90 + (pct / 100) * 360;

  const ticks = Array.from({ length: 24 }, (_, i) => i);

  return (
    <div className="relative flex flex-col items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="absolute inset-0 animate-needle" style={{ transformOrigin: "50% 50%" }}>
        {/* tick marks like a compass rose */}
        {ticks.map((t) => {
          const angle = (t / 24) * 360;
          const isMajor = t % 6 === 0;
          const inner = r - (isMajor ? 8 : 4);
          const outer = r + 2;
          const rad = (angle * Math.PI) / 180;
          const cx = size / 2;
          const cy = size / 2;
          return (
            <line
              key={t}
              x1={cx + inner * Math.cos(rad)}
              y1={cy + inner * Math.sin(rad)}
              x2={cx + outer * Math.cos(rad)}
              y2={cy + outer * Math.sin(rad)}
              stroke="var(--color-hull-600)"
              strokeWidth={isMajor ? 1.5 : 1}
            />
          );
        })}
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-hull-700)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--color-brass-500)"
          strokeWidth={stroke}
          strokeDasharray={`${dash} ${circumference}`}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: "stroke-dasharray 0.8s cubic-bezier(0.22,1,0.36,1)" }}
        />
        {/* needle */}
        <g style={{ transform: `rotate(${needleAngle}deg)`, transformOrigin: `${size / 2}px ${size / 2}px`, transition: "transform 0.9s cubic-bezier(0.22,1,0.36,1)" }}>
          <line x1={size / 2} y1={size / 2} x2={size / 2 + r - 16} y2={size / 2} stroke="var(--color-coral-500)" strokeWidth={2} />
          <circle cx={size / 2} cy={size / 2} r={4} fill="var(--color-coral-500)" />
        </g>
      </svg>
      <div className="relative flex flex-col items-center">
        <span className="font-display font-mono text-3xl font-bold text-fog-100">{Math.round(pct)}%</span>
        <span className="text-[11px] font-medium text-fog-500 mt-0.5 text-center max-w-[100px]">{label}</span>
        {sublabel && <span className="text-[10px] font-mono text-brass-400 mt-0.5">{sublabel}</span>}
      </div>
    </div>
  );
}
