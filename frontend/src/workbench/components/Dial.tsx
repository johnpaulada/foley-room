import { useCallback, useRef } from "react";
import { DIAL_START, DIAL_END, valueToAngle, angleToValue, arcPath } from "../dialMath";

interface DialProps {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
}

export function Dial({ value, onChange, min = 1, max = 11 }: DialProps) {
  const r = 64;
  const cx = 74,
    cy = 74;
  const angle = valueToAngle(value, min, max);
  const rad = (angle * Math.PI) / 180;
  const hx = cx + r * Math.cos(rad);
  const hy = cy + r * Math.sin(rad);

  const ref = useRef<SVGSVGElement>(null);
  const onPointer = useCallback(
    (e: PointerEvent | React.PointerEvent) => {
      if (!ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const x = e.clientX - rect.left - cx * (rect.width / 148);
      const y = e.clientY - rect.top - cy * (rect.height / 148);
      let a = (Math.atan2(y, x) * 180) / Math.PI;
      while (a < DIAL_START - 30) a += 360;
      while (a > DIAL_END + 30) a -= 360;
      onChange(angleToValue(a, min, max));
    },
    [onChange, min, max],
  );
  const onDown = (e: React.PointerEvent) => {
    e.preventDefault();
    onPointer(e);
    const up = () => {
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", onPointer);
    window.addEventListener("pointerup", up);
  };

  const ticks = [];
  for (let i = 1; i <= 11; i++) {
    const t = valueToAngle(i, min, max);
    const tr = (t * Math.PI) / 180;
    const innerR = i % 5 === 0 ? r - 9 : r - 5;
    ticks.push(
      <line
        key={i}
        x1={cx + innerR * Math.cos(tr)}
        y1={cy + innerR * Math.sin(tr)}
        x2={cx + (r - 1) * Math.cos(tr)}
        y2={cy + (r - 1) * Math.sin(tr)}
        stroke="var(--foley-muted)"
        strokeWidth={i % 5 === 0 ? 1.2 : 0.6}
      />,
    );
  }
  const labels = [];
  for (const i of [1, 5, 10, 11]) {
    const t = valueToAngle(i, min, max);
    const tr = (t * Math.PI) / 180;
    const lr = r - 18;
    labels.push(
      <text
        key={i}
        x={cx + lr * Math.cos(tr)}
        y={cy + lr * Math.sin(tr) + 3}
        textAnchor="middle"
        fontSize="7"
        fontFamily="var(--foley-mono)"
        fill="var(--foley-muted)"
      >
        {i}
      </text>,
    );
  }
  return (
    <div className="foley-dial">
      <svg ref={ref} className="foley-dial-svg" viewBox="0 0 148 148" onPointerDown={onDown}>
        <circle cx={cx} cy={cy} r={r + 8} fill="var(--foley-ink)" />
        <circle cx={cx} cy={cy} r={r + 4} fill="#3a3024" />
        <circle cx={cx} cy={cy} r={r} fill="var(--foley-paper)" />
        <path d={arcPath(DIAL_START, DIAL_END, cx, cy, r)} stroke="var(--foley-paper-2)" strokeWidth="4" fill="none" />
        <path
          d={arcPath(DIAL_START, angle, cx, cy, r)}
          stroke="var(--foley-accent)"
          strokeWidth="4"
          fill="none"
          strokeLinecap="round"
        />
        {ticks}
        {labels}
        <circle cx={hx} cy={hy} r="6" fill="var(--foley-ink)" />
        <circle cx={hx} cy={hy} r="3" fill="#e9c66f" />
        <circle cx={cx} cy={cy} r="3" fill="var(--foley-ink)" />
        <text
          x={cx}
          y={cy + 28}
          textAnchor="middle"
          fontFamily="var(--foley-display)"
          fontStyle="italic"
          fontSize="18"
          fill="var(--foley-ink)"
        >
          {value.toFixed(1)}″
        </text>
      </svg>
    </div>
  );
}
