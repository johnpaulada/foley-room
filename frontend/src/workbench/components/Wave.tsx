interface WaveProps { peaks: number[]; color?: string; }

export function Wave({ peaks, color = "var(--foley-ink)" }: WaveProps) {
  if (!peaks || !peaks.length) return null;
  const W = 1000, H = 100, mid = H / 2;
  const step = W / peaks.length;
  let top = `M 0 ${mid}`;
  let bot = "";
  for (let i = 0; i < peaks.length; i++) {
    const x = i * step;
    const amp = peaks[i] * (mid - 4);
    top += ` L ${x.toFixed(1)} ${(mid - amp).toFixed(1)}`;
    bot = ` L ${x.toFixed(1)} ${(mid + amp).toFixed(1)}` + bot;
  }
  top += ` L ${W} ${mid}` + bot + " Z";
  return (
    <svg className="foley-wave-svg" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
      <line x1="0" y1={mid} x2={W} y2={mid} stroke="var(--foley-rule)" strokeWidth="0.5" />
      <path d={top} fill={color} opacity="0.92" />
    </svg>
  );
}

export function Mini({ peaks, color = "var(--foley-ink)" }: WaveProps) {
  if (!peaks || !peaks.length) return null;
  const W = 1000, H = 36, mid = H / 2;
  const step = W / peaks.length;
  let path = "";
  for (let i = 0; i < peaks.length; i++) {
    const x = i * step;
    const amp = peaks[i] * (mid - 1);
    path += `M ${x.toFixed(1)} ${(mid - amp).toFixed(1)} L ${x.toFixed(1)} ${(mid + amp).toFixed(1)} `;
  }
  return (
    <svg className="foley-wave-svg" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
      <path d={path} stroke={color} strokeWidth="1" strokeLinecap="round" fill="none" opacity="0.85" />
    </svg>
  );
}
