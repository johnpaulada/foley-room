export const DIAL_START = -210;
export const DIAL_END = 30;
const SWEEP = DIAL_END - DIAL_START;

export function valueToAngle(value: number, min: number, max: number): number {
  return DIAL_START + ((value - min) / (max - min)) * SWEEP;
}

export function angleToValue(angle: number, min: number, max: number): number {
  const clamped = Math.max(DIAL_START, Math.min(DIAL_END, angle));
  const v = min + ((clamped - DIAL_START) / SWEEP) * (max - min);
  return Math.max(min, Math.min(max, Math.round(v * 2) / 2));
}

export function arcPath(a0: number, a1: number, cx: number, cy: number, r: number): string {
  const r0 = (a0 * Math.PI) / 180;
  const r1 = (a1 * Math.PI) / 180;
  const large = a1 - a0 > 180 ? 1 : 0;
  return `M ${cx + r * Math.cos(r0)} ${cy + r * Math.sin(r0)} A ${r} ${r} 0 ${large} 1 ${cx + r * Math.cos(r1)} ${cy + r * Math.sin(r1)}`;
}
