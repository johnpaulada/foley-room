import type { ModState } from "./types";

export function fmtTime(s: number): string {
  if (!isFinite(s)) return "0:00.0";
  const m = Math.floor(s / 60);
  const sec = s - m * 60;
  return `${m}:${sec.toFixed(1).padStart(4, "0")}`;
}

const MOD_SUFFIX: Record<keyof ModState, (v: string) => string> = {
  mic: (v) => `${v} mic`,
  space: (v) => v,
  mood: (v) => v,
};

export function applyModifiers(prompt: string, mods: ModState): string {
  const parts = (Object.keys(MOD_SUFFIX) as (keyof ModState)[])
    .map((k) => (mods[k] ? MOD_SUFFIX[k](mods[k] as string) : null))
    .filter((x): x is string => x !== null);
  return parts.length ? `${prompt} · ${parts.join(" · ")}` : prompt;
}

export function peaksFromChannel(data: Float32Array, buckets: number): number[] {
  const out = new Array(buckets).fill(0);
  if (data.length === 0) return out;
  const size = data.length / buckets;
  for (let b = 0; b < buckets; b++) {
    const start = Math.floor(b * size);
    const end = Math.min(data.length, Math.floor((b + 1) * size) || start + 1);
    let peak = 0;
    for (let i = start; i < end; i++) {
      const a = Math.abs(data[i]);
      if (a > peak) peak = a;
    }
    out[b] = peak;
  }
  return out;
}
