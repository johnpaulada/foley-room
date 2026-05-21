# Foley Room — Workbench Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the current simple generator UI with the "Workbench" single-screen app from the Claude Design handoff (`Foley Room.html`), recreated pixel-faithfully in React + TypeScript, with the recipe card / dial / RECORD / corkboard wired to real backend generation and audio playback.

**Architecture:** A new `src/workbench/` module owns the whole screen. A `useGenerationFlow` hook bridges the recipe controls to the existing `POST /api/generate` endpoint and turns the returned `Clip[]` into "takes." Real waveforms are drawn by decoding each clip's WAV with the Web Audio API and downsampling to peaks. The workshop visual language is ported verbatim from the prototype CSS into a single `foley.css` scoped under `.foley`. Features with no backend support (region inpaint, scene-mix playback/export) are built as **clearly inert** UI; session-only extras (pins, tags, logbook history) work in-session without persistence.

**Tech Stack:** React 19, TypeScript, Vite 8, Vitest + React Testing Library + jsdom (all already configured). Backend unchanged (FastAPI, `POST /api/generate`, `GET /api/clips`, `GET /api/clips/{id}/audio`, `DELETE /api/clips/{id}`).

---

## Reference material (read before porting)

The original prototype is committed at `docs/handoff/foley/`:
- `DESIGN.md` — the design system (color, type, spacing, component specs, voice).
- `foley-styles.jsx` — the entire CSS as a string (`foleyCss`). **Port this verbatim** into `frontend/src/workbench/foley.css`.
- `foley-ui.jsx` — every component (`FoleyWave`, `FoleyMini`, `FoleyDial`, `FoleyCatalog`, `FoleyRecipe`, `FoleyWaveCard`, `FoleyTakeCard`, `FoleyCorkboard`, `FoleyLogbook`, `FoleySceneStrip`). **Port the JSX/SVG markup verbatim**; rewrite behavior per the functional matrix below.
- `foley.jsx` — the top-level composition + state (`FoleyApp`).
- `shared.jsx` — `PROMPT_PRESETS` (port verbatim), `fmtTime` (port), and the fake-waveform synth (DO NOT port — replaced by real decoded waveforms).
- `Foley Room.html` — the mount shell (fonts list, `#foley-root`, `min-width:1180px`).

When a step says "port markup verbatim," copy class names, element structure, SVG paths, and inline styles exactly from `foley-ui.jsx` so the rendered pixels match. Only the behavior (event handlers, data source) changes.

---

## Functional matrix (authoritative — resolve any ambiguity here)

**REAL (wired to backend + real audio):**
- Recipe: prompt textarea, duration dial, variant count, RECORD button.
- Dial duration range **1–11s** (NOT the prototype's 1–30 — the model's real max is 11s). Snap to 0.5.
- Variant count **1–4** (NOT the prototype's 1–6 — backend `num_variations` max is 4).
- `steps` and `cfg_scale` are NOT exposed in the UI; send backend defaults (`steps: 8`, `cfg_scale: 1`).
- Modifiers (mic/space/mood): selected options are appended to the prompt text sent to the model (e.g. `"<prompt> · close mic · dry · intimate"`).
- RECORD → `POST /api/generate` → returns `Clip[]`; each clip becomes a take (take number = 1-based index in the batch).
- Catalog presets: clicking fills the recipe prompt + duration (client-side only; no backend needed).
- Corkboard: shows the current batch's takes; each plays its real audio via `audio_url`.
- Waveform card: draws the **real** decoded waveform of the active take; click-to-seek + playhead driven by real `<audio>` playback.

**SESSION-ONLY (functional in-session, no backend persistence):**
- Pins (★) and tags on takes — in-memory React state.
- Logbook — in-session generation history; clicking an entry recalls its prompt + duration.

**INERT (rendered pixel-faithfully, clearly non-functional):**
- Region-select inpaint: drag still draws the region rectangle; the "↺ regenerate region" chip renders **disabled** with `title="region regenerate — coming soon"` and calls nothing.
- Scene strip: add-from-corkboard / drag / delete clips work as **client-side visual** state; the transport play button animates the playhead only (no mixed audio — matches the prototype, which never mixed audio); the "print scene" export menu opens but every item is a no-op (matches prototype).
- Topbar tabs `scenes` / `library`: inert (as in prototype).

**OUT OF SCOPE:**
- The Tweaks panel (`tweaks-panel.jsx`) — it is a Claude Design host-protocol artifact, not part of the product. Bake in the default theme (cream paper, blood-red accent, Newsreader/Instrument/Geist Mono, cozy density) and ship no panel. The CSS tint/density variants are still ported (they're harmless), just never toggled.

---

## File structure

**Created:**
- `frontend/src/workbench/foley.css` — ported workshop styles (verbatim from `foley-styles.jsx`).
- `frontend/src/workbench/presets.ts` — `PROMPT_PRESETS` (ported from `shared.jsx`).
- `frontend/src/workbench/waveform.ts` — `decodeClipPeaks(url)`, `peaksFromChannel(data, buckets)`, `fmtTime(s)`, `applyModifiers(prompt, mods)`.
- `frontend/src/workbench/dialMath.ts` — pure dial geometry: `valueToAngle`, `angleToValue`, `arcPath`.
- `frontend/src/workbench/useGenerationFlow.ts` — generation hook (prompt/duration/variants/status/takes/history + `generate()`).
- `frontend/src/workbench/types.ts` — `Take`, `ModState`, `SceneClip`, `LogEntry`, `Region`.
- `frontend/src/workbench/Workbench.tsx` — top composition + top-level state.
- `frontend/src/workbench/components/TopBar.tsx`
- `frontend/src/workbench/components/Wave.tsx` — `Wave` (filled) + `Mini` (stroke) renderers.
- `frontend/src/workbench/components/Dial.tsx`
- `frontend/src/workbench/components/Catalog.tsx`
- `frontend/src/workbench/components/Recipe.tsx`
- `frontend/src/workbench/components/WaveCard.tsx`
- `frontend/src/workbench/components/TakeCard.tsx`
- `frontend/src/workbench/components/Corkboard.tsx`
- `frontend/src/workbench/components/Logbook.tsx`
- `frontend/src/workbench/components/SceneStrip.tsx`
- Test files colocated: `*.test.ts(x)` next to the unit under test.

**Modified:**
- `frontend/src/App.tsx` — render `<Workbench />` only.
- `frontend/src/main.tsx` — import `./workbench/foley.css` instead of the old `./index.css`; keep `<StrictMode>`.
- `frontend/index.html` — swap font links to Instrument Serif + Newsreader + Geist Mono + Geist; root keeps `#root`.
- `frontend/src/types.ts` — keep `Clip` and `GenerateParams` (unchanged; reused by the hook).

**Deleted:**
- `frontend/src/components/PromptForm.tsx` + `.test.tsx`
- `frontend/src/components/ClipLibrary.tsx` + `.test.tsx`
- `frontend/src/components/ClipCard.tsx`
- `frontend/src/components/SetupBanner.tsx`
- `frontend/src/tokens.css`, `frontend/src/index.css`, `frontend/src/App.css`
- `frontend/src/assets/hero.png` (Hallmark placeholder)
- `frontend/.hallmark/` (old design memory — no longer the design)

`frontend/src/api.ts` and `frontend/src/api.test.ts` are **kept unchanged**.

---

## Phase A — Teardown + scaffolding

### Task A1: Persist a working baseline + remove the old design

**Files:**
- Delete: `frontend/src/components/PromptForm.tsx`, `frontend/src/components/PromptForm.test.tsx`, `frontend/src/components/ClipLibrary.tsx`, `frontend/src/components/ClipLibrary.test.tsx`, `frontend/src/components/ClipCard.tsx`, `frontend/src/components/SetupBanner.tsx`, `frontend/src/tokens.css`, `frontend/src/index.css`, `frontend/src/App.css`, `frontend/src/assets/hero.png`
- Delete dir: `frontend/.hallmark/`

- [ ] **Step 1: Confirm clean git state, then remove old files**

```bash
cd frontend
git rm src/components/PromptForm.tsx src/components/PromptForm.test.tsx \
       src/components/ClipLibrary.tsx src/components/ClipLibrary.test.tsx \
       src/components/ClipCard.tsx src/components/SetupBanner.tsx \
       src/tokens.css src/index.css src/App.css src/assets/hero.png
git rm -r .hallmark
```

- [ ] **Step 2: Stub `main.tsx` and `App.tsx` so the app still compiles**

`frontend/src/main.tsx`:
```tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./workbench/foley.css";
import App from "./App.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

`frontend/src/App.tsx`:
```tsx
import { Workbench } from "./workbench/Workbench";

export default function App() {
  return <Workbench />;
}
```

- [ ] **Step 3: Create placeholder files so imports resolve**

Create `frontend/src/workbench/foley.css` (empty for now) and `frontend/src/workbench/Workbench.tsx`:
```tsx
export function Workbench() {
  return <div className="foley">Workbench (scaffolding)</div>;
}
```

- [ ] **Step 4: Verify the test suite still runs (old UI tests gone, api.test remains)**

Run: `npm test`
Expected: PASS (only `src/api.test.ts` remains; no missing-import errors).

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "chore: remove Hallmark generator UI ahead of workbench redesign"
```

### Task A2: Swap fonts in `index.html`

**Files:**
- Modify: `frontend/index.html`

- [ ] **Step 1: Replace the `<head>` font links and title**

Set `<title>Foley Room — SFX Generator</title>` and replace any existing Google Fonts `<link>`s with:
```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif&family=Newsreader:ital,wght@0,400;0,500;0,600;1,400&family=Geist+Mono:wght@400;500;600&family=Geist:wght@400;500;600;700&display=swap" rel="stylesheet" />
```

- [ ] **Step 2: Verify dev server boots**

Run: `npm run dev` (then Ctrl-C). Expected: Vite starts with no errors; page shows "Workbench (scaffolding)".

- [ ] **Step 3: Commit**

```bash
git add index.html && git commit -m "chore: load workshop font stack"
```

### Task A3: Port the workshop CSS verbatim

**Files:**
- Modify: `frontend/src/workbench/foley.css`
- Reference: `docs/handoff/foley/foley-styles.jsx`

- [ ] **Step 1: Copy the CSS body**

Open `docs/handoff/foley/foley-styles.jsx`. Copy everything **inside** the `const foleyCss = \`` … `\`;` template literal (lines 22–380) into `frontend/src/workbench/foley.css`. Drop the surrounding JS (`const foleyCss =`, the backticks, `window.foleyCss = foleyCss;`). The result is plain CSS starting at `.foley {` and ending with the `.foley-cells` rule.

- [ ] **Step 2: Add a root reset for the mount**

Prepend these rules (the prototype had them in `Foley Room.html`'s inline `<style>`):
```css
html, body, #root { height: 100%; }
body { margin: 0; padding: 0; background: #ece3d0; font-family: "Newsreader", Georgia, serif; }
#root { overflow-x: auto; overflow-y: hidden; }
```

- [ ] **Step 3: Verify the build typechecks (CSS import is side-effect only)**

Run: `npm run build`
Expected: PASS (tsc + vite build succeed).

- [ ] **Step 4: Commit**

```bash
git add src/workbench/foley.css && git commit -m "feat: port workshop CSS design system"
```

---

## Phase B — Pure utilities + generation hook (strict TDD)

### Task B1: `fmtTime` + `applyModifiers` + presets

**Files:**
- Create: `frontend/src/workbench/waveform.ts` (start with the pure helpers)
- Create: `frontend/src/workbench/presets.ts`
- Test: `frontend/src/workbench/waveform.test.ts`

- [ ] **Step 1: Write the failing test**

`frontend/src/workbench/waveform.test.ts`:
```ts
import { describe, it, expect } from "vitest";
import { fmtTime, applyModifiers, peaksFromChannel } from "./waveform";

describe("fmtTime", () => {
  it("formats seconds as m:ss.s", () => {
    expect(fmtTime(0)).toBe("0:00.0");
    expect(fmtTime(3.4)).toBe("0:03.4");
    expect(fmtTime(75)).toBe("1:15.0");
  });
  it("handles non-finite", () => {
    expect(fmtTime(NaN)).toBe("0:00.0");
  });
});

describe("applyModifiers", () => {
  it("appends selected modifier phrases to the prompt", () => {
    const out = applyModifiers("door slam", { mic: "close", space: "dry", mood: "urgent" });
    expect(out).toBe("door slam · close mic · dry · urgent");
  });
  it("ignores null/empty selections", () => {
    expect(applyModifiers("rain", { mic: null, space: null, mood: null })).toBe("rain");
    expect(applyModifiers("rain", { mic: "distant", space: null, mood: null })).toBe("rain · distant mic");
  });
});

describe("peaksFromChannel", () => {
  it("downsamples to the requested bucket count of absolute peaks", () => {
    const data = new Float32Array([0, 0.5, -1, 0.2, 0.9, -0.3, 0.1, 0.4]);
    const peaks = peaksFromChannel(data, 4);
    expect(peaks).toHaveLength(4);
    expect(peaks[0]).toBeCloseTo(0.5);
    expect(peaks[1]).toBeCloseTo(1);
    expect(peaks[2]).toBeCloseTo(0.9);
    expect(peaks[3]).toBeCloseTo(0.4);
  });
  it("returns zeros for empty input", () => {
    expect(peaksFromChannel(new Float32Array([]), 3)).toEqual([0, 0, 0]);
  });
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `npm test -- waveform`
Expected: FAIL ("does not provide an export named …").

- [ ] **Step 3: Implement the helpers**

`frontend/src/workbench/waveform.ts`:
```ts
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
```

Create `frontend/src/workbench/presets.ts` by porting `PROMPT_PRESETS` verbatim from `docs/handoff/foley/shared.jsx` (lines 7–58) as a typed const:
```ts
export interface PresetItem { text: string; dur: number; }
export interface PresetCategory { category: string; tag: string; items: PresetItem[]; }

export const PROMPT_PRESETS: PresetCategory[] = [
  // ...copy all five categories exactly from shared.jsx...
];
```

- [ ] **Step 4: Run to verify pass**

Run: `npm test -- waveform`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/workbench/waveform.ts src/workbench/waveform.test.ts src/workbench/presets.ts
git commit -m "feat: workshop time/modifier/peak helpers + presets"
```

### Task B2: `types.ts` (workbench view-models)

**Files:**
- Create: `frontend/src/workbench/types.ts`

- [ ] **Step 1: Define the types (no test — pure declarations)**

```ts
import type { Clip } from "../types";

export interface Take {
  clip: Clip;          // backend record (id, prompt, duration, seed, audio_url, …)
  take: number;        // 1-based index within its generation batch
  peaks: number[];     // decoded amplitude peaks for drawing; [] until decoded
}

export interface ModState {
  mic: string | null;
  space: string | null;
  mood: string | null;
}

export interface LogEntry {
  prompt: string;
  duration: number;
  n: number;
  ts: number;
}

export interface SceneClip {
  id: string;
  take: number;
  peaks: number[];
  start: number;     // seconds
  duration: number;  // seconds
  lane: number;      // 0..2
}

export interface Region {
  start: number;     // 0..1 fraction
  end: number;       // 0..1 fraction
  active: boolean;
}
```

- [ ] **Step 2: Verify typecheck**

Run: `npx tsc -b`
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add src/workbench/types.ts && git commit -m "feat: workbench view-model types"
```

### Task B3: `dialMath.ts` (film-reel geometry, strict TDD)

**Files:**
- Create: `frontend/src/workbench/dialMath.ts`
- Test: `frontend/src/workbench/dialMath.test.ts`
- Reference: `docs/handoff/foley/foley-ui.jsx` lines 51–80 (the angle math).

- [ ] **Step 1: Write the failing test**

```ts
import { describe, it, expect } from "vitest";
import { valueToAngle, angleToValue } from "./dialMath";

const MIN = 1, MAX = 11;            // workbench duration range
const START = -210, END = 30;

describe("dial geometry", () => {
  it("maps min value to the start angle", () => {
    expect(valueToAngle(MIN, MIN, MAX)).toBeCloseTo(START);
  });
  it("maps max value to the end angle", () => {
    expect(valueToAngle(MAX, MIN, MAX)).toBeCloseTo(END);
  });
  it("round-trips a mid value", () => {
    const a = valueToAngle(6, MIN, MAX);
    expect(angleToValue(a, MIN, MAX)).toBeCloseTo(6);
  });
  it("clamps and snaps to 0.5 from an angle", () => {
    expect(angleToValue(START - 999, MIN, MAX)).toBe(MIN);
    expect(angleToValue(END + 999, MIN, MAX)).toBe(MAX);
  });
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `npm test -- dialMath`
Expected: FAIL (no exports).

- [ ] **Step 3: Implement**

```ts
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
```

- [ ] **Step 4: Run to verify pass**

Run: `npm test -- dialMath`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/workbench/dialMath.ts src/workbench/dialMath.test.ts
git commit -m "feat: film-reel dial geometry"
```

### Task B4: `decodeClipPeaks` (audio decode → peaks)

**Files:**
- Modify: `frontend/src/workbench/waveform.ts` (add the decode function + cache)

> Note: `AudioContext.decodeAudioData` is not available in jsdom, so this function is **not unit-tested**; its pure core (`peaksFromChannel`) already is. Keep the impure shell thin.

- [ ] **Step 1: Add the decode helper**

Append to `frontend/src/workbench/waveform.ts`:
```ts
const PEAK_BUCKETS = 240;
const peakCache = new Map<string, number[]>();

let ctx: AudioContext | null = null;
function audioCtx(): AudioContext {
  if (!ctx) ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
  return ctx;
}

export async function decodeClipPeaks(id: string, url: string): Promise<number[]> {
  const cached = peakCache.get(id);
  if (cached) return cached;
  const resp = await fetch(url);
  const buf = await resp.arrayBuffer();
  const audio = await audioCtx().decodeAudioData(buf);
  const peaks = peaksFromChannel(audio.getChannelData(0), PEAK_BUCKETS);
  peakCache.set(id, peaks);
  return peaks;
}
```

- [ ] **Step 2: Verify typecheck + existing tests still pass**

Run: `npm test -- waveform`
Expected: PASS (no new tests; existing ones unaffected).

- [ ] **Step 3: Commit**

```bash
git add src/workbench/waveform.ts && git commit -m "feat: decode clip audio to waveform peaks"
```

### Task B5: `useGenerationFlow` hook (TDD with mocked api)

**Files:**
- Create: `frontend/src/workbench/useGenerationFlow.ts`
- Test: `frontend/src/workbench/useGenerationFlow.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import { useGenerationFlow } from "./useGenerationFlow";
import * as api from "../api";
import type { Clip } from "../types";

function clip(id: string, seed: number): Clip {
  return { id, prompt: "x", duration: 4, steps: 8, cfg_scale: 1, seed,
           created_at: Date.now(), audio_url: `/api/clips/${id}/audio` };
}

beforeEach(() => {
  vi.restoreAllMocks();
  // jsdom has no AudioContext; stub decode so the hook resolves peaks to [].
  vi.spyOn(api, "generate");
});

describe("useGenerationFlow", () => {
  it("maps controls to the backend request and builds takes", async () => {
    vi.spyOn(api, "generate").mockResolvedValue([clip("a", 11), clip("b", 22)]);
    const { result } = renderHook(() => useGenerationFlow("door slam", 4, 2));

    await act(async () => { await result.current.generate(); });

    expect(api.generate).toHaveBeenCalledWith({
      prompt: "door slam", duration: 4, steps: 8, cfg_scale: 1, num_variations: 2,
    });
    await waitFor(() => expect(result.current.takes).toHaveLength(2));
    expect(result.current.takes[0].take).toBe(1);
    expect(result.current.takes[1].take).toBe(2);
    expect(result.current.activeId).toBe("a");
    expect(result.current.status).toBe("ready");
  });

  it("appends modifiers to the prompt when provided", async () => {
    vi.spyOn(api, "generate").mockResolvedValue([clip("a", 1)]);
    const { result } = renderHook(() => useGenerationFlow("rain", 5, 1));
    act(() => result.current.setMods({ mic: "distant", space: null, mood: "serene" }));
    await act(async () => { await result.current.generate(); });
    expect(api.generate).toHaveBeenCalledWith(expect.objectContaining({
      prompt: "rain · distant mic · serene",
    }));
  });

  it("records a logbook entry per generation", async () => {
    vi.spyOn(api, "generate").mockResolvedValue([clip("a", 1)]);
    const { result } = renderHook(() => useGenerationFlow("rain", 5, 1));
    await act(async () => { await result.current.generate(); });
    expect(result.current.history[0]).toMatchObject({ prompt: "rain", duration: 5, n: 1 });
  });

  it("surfaces errors and resets status", async () => {
    vi.spyOn(api, "generate").mockRejectedValue(new Error("503 model loading"));
    const { result } = renderHook(() => useGenerationFlow("rain", 5, 1));
    await act(async () => { await result.current.generate(); });
    expect(result.current.error).toMatch(/model loading/);
    expect(result.current.status).toBe("ready");
  });
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `npm test -- useGenerationFlow`
Expected: FAIL (no export).

- [ ] **Step 3: Implement the hook**

`frontend/src/workbench/useGenerationFlow.ts`:
```ts
import { useCallback, useState } from "react";
import { generate as apiGenerate } from "../api";
import { applyModifiers, decodeClipPeaks } from "./waveform";
import type { ModState, Take, LogEntry } from "./types";

const DEFAULT_MODS: ModState = { mic: null, space: null, mood: null };
const STEPS = 8;
const CFG = 1;

export function useGenerationFlow(initialPrompt: string, initialDuration: number, initialVariants = 4) {
  const [prompt, setPrompt] = useState(initialPrompt);
  const [duration, setDuration] = useState(initialDuration);
  const [variantCount, setVariantCount] = useState(initialVariants);
  const [mods, setMods] = useState<ModState>(DEFAULT_MODS);
  const [status, setStatus] = useState<"ready" | "generating">("ready");
  const [takes, setTakes] = useState<Take[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [history, setHistory] = useState<LogEntry[]>([]);
  const [error, setError] = useState<string | null>(null);

  const generate = useCallback(async () => {
    if (status === "generating") return;
    setStatus("generating");
    setError(null);
    try {
      const clips = await apiGenerate({
        prompt: applyModifiers(prompt, mods),
        duration,
        steps: STEPS,
        cfg_scale: CFG,
        num_variations: variantCount,
      });
      const fresh: Take[] = clips.map((clip, i) => ({ clip, take: i + 1, peaks: [] }));
      setTakes(fresh);
      setActiveId(fresh[0]?.clip.id ?? null);
      setHistory((h) => [{ prompt, duration, n: variantCount, ts: Date.now() }, ...h].slice(0, 12));
      // Decode peaks in the background; update takes as each resolves.
      fresh.forEach((t) => {
        decodeClipPeaks(t.clip.id, t.clip.audio_url)
          .then((peaks) => setTakes((cur) => cur.map((x) => (x.clip.id === t.clip.id ? { ...x, peaks } : x))))
          .catch(() => undefined);
      });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setStatus("ready");
    }
  }, [prompt, duration, variantCount, mods, status]);

  const active = takes.find((t) => t.clip.id === activeId) ?? takes[0] ?? null;

  return {
    prompt, setPrompt, duration, setDuration, variantCount, setVariantCount,
    mods, setMods, status, takes, setTakes, activeId, setActiveId, active,
    history, error, generate,
  };
}
```

- [ ] **Step 4: Run to verify pass**

Run: `npm test -- useGenerationFlow`
Expected: PASS (decode runs but `fetch`/`AudioContext` are absent in jsdom — the `.catch` swallows it; assertions don't depend on peaks).

- [ ] **Step 5: Commit**

```bash
git add src/workbench/useGenerationFlow.ts src/workbench/useGenerationFlow.test.ts
git commit -m "feat: generation flow hook wired to backend"
```

---

## Phase C — Leaf components (TDD behavior + verbatim markup)

### Task C1: `Wave` + `Mini` renderers

**Files:**
- Create: `frontend/src/workbench/components/Wave.tsx`
- Test: `frontend/src/workbench/components/Wave.test.tsx`
- Reference: `docs/handoff/foley/foley-ui.jsx` lines 9–45 (`FoleyWave`, `FoleyMini`).

- [ ] **Step 1: Write the failing test**

```tsx
import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { Wave, Mini } from "./Wave";

describe("Wave", () => {
  it("renders an svg path when given peaks", () => {
    const { container } = render(<Wave peaks={[0.1, 0.5, 0.9, 0.3]} />);
    expect(container.querySelector("svg.foley-wave-svg path")).toBeTruthy();
  });
  it("renders nothing for empty peaks", () => {
    const { container } = render(<Wave peaks={[]} />);
    expect(container.querySelector("svg")).toBeNull();
  });
});

describe("Mini", () => {
  it("renders a stroked svg for peaks", () => {
    const { container } = render(<Mini peaks={[0.2, 0.8]} />);
    expect(container.querySelector("svg path")).toBeTruthy();
  });
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `npm test -- components/Wave`
Expected: FAIL.

- [ ] **Step 3: Implement (port the SVG math from `FoleyWave`/`FoleyMini`, swap `samples`→`peaks`)**

```tsx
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
```

- [ ] **Step 4: Run to verify pass**

Run: `npm test -- components/Wave`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/workbench/components/Wave.tsx src/workbench/components/Wave.test.tsx
git commit -m "feat: waveform renderers"
```

### Task C2: `Dial`

**Files:**
- Create: `frontend/src/workbench/components/Dial.tsx`
- Test: `frontend/src/workbench/components/Dial.test.tsx`
- Reference: `docs/handoff/foley/foley-ui.jsx` lines 51–131; use `dialMath.ts` for geometry.

- [ ] **Step 1: Write the failing test**

```tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Dial } from "./Dial";

describe("Dial", () => {
  it("shows the current value with a trailing ″", () => {
    render(<Dial value={6} onChange={() => {}} />);
    expect(screen.getByText("6.0″")).toBeTruthy();
  });
  it("renders within a 1..11 range (max tick label present)", () => {
    const { container } = render(<Dial value={4} onChange={() => {}} />);
    const labels = [...container.querySelectorAll("text")].map((t) => t.textContent);
    expect(labels).toContain("11");
  });
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `npm test -- components/Dial`
Expected: FAIL.

- [ ] **Step 3: Implement**

Port `FoleyDial` markup verbatim but: `min=1 max=11`; compute `angle` via `valueToAngle`, handle via `arcPath`; in `onPointer` convert with `angleToValue`; tick loop `for (let i=1;i<=11;i++)` with long ticks at `i % 5 === 0`; label set `[1, 5, 10, 11]` (replace the prototype's `[1,5,10,15,20,25,30]` since max is 11). Keep the `<circle>` reel layers, brass handle dot, and the centered display value `{value.toFixed(1)}″` exactly.

- [ ] **Step 4: Run to verify pass**

Run: `npm test -- components/Dial`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/workbench/components/Dial.tsx src/workbench/components/Dial.test.tsx
git commit -m "feat: film-reel duration dial"
```

### Task C3: `Catalog`

**Files:**
- Create: `frontend/src/workbench/components/Catalog.tsx`
- Test: `frontend/src/workbench/components/Catalog.test.tsx`
- Reference: `docs/handoff/foley/foley-ui.jsx` lines 137–178.

- [ ] **Step 1: Write the failing test**

```tsx
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Catalog } from "./Catalog";

describe("Catalog", () => {
  it("filters cards by the search box", () => {
    render(<Catalog search="" setSearch={() => {}} applyPreset={() => {}} activePresetId={null} />);
    expect(screen.getByText(/rummage through the drawer/i)).toBeTruthy();
    expect(screen.getByText(/distant thunder rolling over wet asphalt/i)).toBeTruthy();
  });
  it("calls applyPreset with the clicked item", () => {
    const applyPreset = vi.fn();
    render(<Catalog search="" setSearch={() => {}} applyPreset={applyPreset} activePresetId={null} />);
    fireEvent.click(screen.getByText(/distant thunder rolling over wet asphalt/i));
    expect(applyPreset).toHaveBeenCalledWith(
      expect.objectContaining({ text: "distant thunder rolling over wet asphalt", dur: 8 }),
      expect.any(String),
    );
  });
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `npm test -- components/Catalog`
Expected: FAIL.

- [ ] **Step 3: Implement**

Port `FoleyCatalog` verbatim, importing `PROMPT_PRESETS` from `../presets`. Props:
```ts
interface CatalogProps {
  search: string;
  setSearch: (v: string) => void;
  applyPreset: (item: { text: string; dur: number }, key: string) => void;
  activePresetId: string | null;
}
```
Filtering and the `${cat.category}-${i}` key scheme stay identical.

- [ ] **Step 4: Run to verify pass**

Run: `npm test -- components/Catalog`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/workbench/components/Catalog.tsx src/workbench/components/Catalog.test.tsx
git commit -m "feat: preset card catalog"
```

### Task C4: `TakeCard`

**Files:**
- Create: `frontend/src/workbench/components/TakeCard.tsx`
- Test: `frontend/src/workbench/components/TakeCard.test.tsx`
- Reference: `docs/handoff/foley/foley-ui.jsx` lines 343–394.

- [ ] **Step 1: Write the failing test**

```tsx
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { TakeCard } from "./TakeCard";
import type { Take } from "../types";

const take: Take = {
  clip: { id: "a", prompt: "x", duration: 4, steps: 8, cfg_scale: 1, seed: 123,
          created_at: 0, audio_url: "/api/clips/a/audio" },
  take: 1, peaks: [0.2, 0.6, 0.4],
};

function setup(over: Partial<React.ComponentProps<typeof TakeCard>> = {}) {
  const props = {
    take, isActive: false, isPinned: false, tags: [] as string[],
    onSelect: vi.fn(), onPin: vi.fn(), onAddToScene: vi.fn(),
    onAddTag: vi.fn(), onRemoveTag: vi.fn(),
    ...over,
  };
  render(<TakeCard {...props} />);
  return props;
}

describe("TakeCard", () => {
  it("shows the take label and duration", () => {
    setup();
    expect(screen.getByText("Take 01")).toBeTruthy();
    expect(screen.getByText(/4\.0s/)).toBeTruthy();
  });
  it("toggles pin via the ☆ button", () => {
    const p = setup();
    fireEvent.click(screen.getByTitle("pin"));
    expect(p.onPin).toHaveBeenCalled();
  });
  it("adds a tag on Enter", () => {
    const p = setup();
    fireEvent.click(screen.getByText("+ tag"));
    const input = screen.getByPlaceholderText("tag…");
    fireEvent.change(input, { target: { value: "#wide" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(p.onAddTag).toHaveBeenCalledWith("wide");
  });
  it("removes a tag when its pill is clicked", () => {
    const p = setup({ tags: ["wide"] });
    fireEvent.click(screen.getByText("#wide"));
    expect(p.onRemoveTag).toHaveBeenCalledWith("wide");
  });
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `npm test -- components/TakeCard`
Expected: FAIL.

- [ ] **Step 3: Implement**

Port `FoleyTakeCard` verbatim. Replace `<FoleyMini samples={v.samples} />` with `<Mini peaks={take.peaks} />`. The duration/seed line: `{take.clip.duration.toFixed(1)}s · {(take.clip.seed % 999).toString().padStart(3,"0")}`. Keep the tag-input local state, pin button `★/☆`, and the `＋` add-to-scene button. Props mirror the test's `setup`.

- [ ] **Step 4: Run to verify pass**

Run: `npm test -- components/TakeCard`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/workbench/components/TakeCard.tsx src/workbench/components/TakeCard.test.tsx
git commit -m "feat: corkboard take card"
```

---

## Phase D — Composite components

### Task D1: `Recipe`

**Files:**
- Create: `frontend/src/workbench/components/Recipe.tsx`
- Test: `frontend/src/workbench/components/Recipe.test.tsx`
- Reference: `docs/handoff/foley/foley-ui.jsx` lines 184–247.

- [ ] **Step 1: Write the failing test**

```tsx
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Recipe } from "./Recipe";

function flowStub(over = {}) {
  return {
    prompt: "door slam", setPrompt: vi.fn(),
    duration: 4, setDuration: vi.fn(),
    variantCount: 2, setVariantCount: vi.fn(),
    mods: { mic: null, space: null, mood: null }, setMods: vi.fn(),
    status: "ready" as const, generate: vi.fn(),
    active: null,
    ...over,
  };
}

describe("Recipe", () => {
  it("renders the prompt text in the textarea", () => {
    render(<Recipe flow={flowStub()} />);
    expect((screen.getByPlaceholderText(/describe a sound/i) as HTMLTextAreaElement).value).toBe("door slam");
  });
  it("RECORD triggers generate()", () => {
    const flow = flowStub();
    render(<Recipe flow={flow} />);
    fireEvent.click(screen.getByText(/record/i));
    expect(flow.generate).toHaveBeenCalled();
  });
  it("shows REC… and disables while generating", () => {
    const flow = flowStub({ status: "generating" });
    render(<Recipe flow={flow} />);
    expect(screen.getByText(/REC…/)).toBeTruthy();
  });
  it("offers variant counts 1..4 only", () => {
    render(<Recipe flow={flowStub()} />);
    expect(screen.queryByText("5")).toBeNull();
    expect(screen.getByText("4")).toBeTruthy();
  });
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `npm test -- components/Recipe`
Expected: FAIL.

- [ ] **Step 3: Implement**

Port `FoleyRecipe` verbatim with these changes:
- `FOLEY_MODS` unchanged (mic/space/mood with the same options).
- Variant row maps over `[1,2,3,4]` (NOT `[1,2,3,4,5,6]`).
- Mods come from `flow.mods` / `flow.setMods` (the hook owns them now), e.g. `flow.mods[m.key]`, `flow.setMods((x) => ({ ...x, [m.key]: x[m.key] === o ? null : o }))`.
- `<FoleyDial>` → `<Dial value={flow.duration} onChange={flow.setDuration} />`.
- Take label uses `flow.active?.take ?? 1`.
- Keep the tape strips, ruled-paper card, RECORD button (`busy` class), and progress bar markup. The progress bar can render a thin indeterminate fill while `status==="generating"` (no numeric progress from the backend — render the bar element so the busy state reads, width fixed e.g. 40%).

Define a `Flow` prop type matching the hook's return (import `ReturnType<typeof useGenerationFlow>` or a structural subset).

- [ ] **Step 4: Run to verify pass**

Run: `npm test -- components/Recipe`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/workbench/components/Recipe.tsx src/workbench/components/Recipe.test.tsx
git commit -m "feat: recipe card wired to generation"
```

### Task D2: `WaveCard` (real playback + inert inpaint)

**Files:**
- Create: `frontend/src/workbench/components/WaveCard.tsx`
- Test: `frontend/src/workbench/components/WaveCard.test.tsx`
- Reference: `docs/handoff/foley/foley-ui.jsx` lines 253–337.

- [ ] **Step 1: Write the failing test**

```tsx
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { WaveCard } from "./WaveCard";
import type { Take } from "../types";

const active: Take = {
  clip: { id: "a", prompt: "x", duration: 4, steps: 8, cfg_scale: 1, seed: 0xabcdef,
          created_at: 0, audio_url: "/api/clips/a/audio" },
  take: 3, peaks: [0.1, 0.5, 0.9],
};

describe("WaveCard", () => {
  it("labels the active take in NOW HEARING", () => {
    render(<WaveCard active={active} region={null} setRegion={vi.fn()} duration={4} />);
    expect(screen.getByText(/NOW HEARING/i)).toBeTruthy();
    expect(screen.getByText("take 03")).toBeTruthy();
  });
  it("renders the inpaint chip as a disabled, coming-soon control when a region is active", () => {
    render(<WaveCard active={active} region={{ start: 0.2, end: 0.6, active: true }} setRegion={vi.fn()} duration={4} />);
    const chip = screen.getByText(/regenerate region/i).closest("button, [role='button'], div") as HTMLElement;
    expect(chip).toBeTruthy();
    expect(screen.getByTitle(/coming soon/i)).toBeTruthy();
  });
  it("shows an empty hint when there is no active take", () => {
    render(<WaveCard active={null} region={null} setRegion={vi.fn()} duration={4} />);
    expect(screen.getByText(/nothing recorded yet/i)).toBeTruthy();
  });
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `npm test -- components/WaveCard`
Expected: FAIL.

- [ ] **Step 3: Implement**

Port `FoleyWaveCard` markup. Changes:
- Props: `{ active: Take | null; region: Region | null; setRegion: (r: Region | null) => void; duration: number }`.
- Audio: hold a `useRef<HTMLAudioElement>` plus local `playhead` state (0..1). On mount / when `active` changes, set `audio.src = active.clip.audio_url`. Clicking the wave body (a true click, not a region drag) seeks: set `audio.currentTime = frac * audio.duration` and toggle play/pause. Drive the playhead from the audio's `timeupdate` event: `playhead = audio.currentTime / audio.duration`. Render `<audio>` hidden.
- Waveform: `<Wave peaks={active?.peaks ?? []} />`.
- Region select: keep the pointer-drag that sets `region` (visual). The "↺ regenerate region" element is rendered as a **disabled** button with `title="region regenerate — coming soon"` and **no** click handler that calls the backend (the dismiss `×` still clears the region). This is the inert marker.
- Meta line: `seed · {active?.clip.seed.toString(16).slice(0,6)} · 44.1k · stereo`, plus the region range when present.
- When `active` is null, render the card with a muted italic hint `nothing recorded yet — press RECORD` inside `.foley-wave-body`.

- [ ] **Step 4: Run to verify pass**

Run: `npm test -- components/WaveCard`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/workbench/components/WaveCard.tsx src/workbench/components/WaveCard.test.tsx
git commit -m "feat: waveform card with real playback; inert inpaint"
```

### Task D3: `Corkboard`

**Files:**
- Create: `frontend/src/workbench/components/Corkboard.tsx`
- Test: `frontend/src/workbench/components/Corkboard.test.tsx`
- Reference: `docs/handoff/foley/foley-ui.jsx` lines 396–431.

- [ ] **Step 1: Write the failing test**

```tsx
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { Corkboard } from "./Corkboard";
import type { Take } from "../types";

const mk = (id: string, take: number): Take => ({
  clip: { id, prompt: "x", duration: 4, steps: 8, cfg_scale: 1, seed: take,
          created_at: 0, audio_url: `/api/clips/${id}/audio` },
  take, peaks: [0.3],
});

describe("Corkboard", () => {
  it("lists every take, pinned ones first", () => {
    render(
      <Corkboard
        takes={[mk("a", 1), mk("b", 2), mk("c", 3)]}
        activeId="a" pinned={new Set(["c"])} takeTags={{}}
        setActiveId={vi.fn()} setPinned={vi.fn()} setTakeTags={vi.fn()} onAddToScene={vi.fn()}
      />,
    );
    const labels = screen.getAllByText(/^Take \d\d$/).map((n) => n.textContent);
    expect(labels[0]).toBe("Take 03"); // pinned floats up
  });
  it("renders nothing-yet hint with no takes", () => {
    render(
      <Corkboard takes={[]} activeId={null} pinned={new Set()} takeTags={{}}
        setActiveId={vi.fn()} setPinned={vi.fn()} setTakeTags={vi.fn()} onAddToScene={vi.fn()} />,
    );
    expect(screen.getByText(/no takes yet/i)).toBeTruthy();
  });
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `npm test -- components/Corkboard`
Expected: FAIL.

- [ ] **Step 3: Implement**

Port `FoleyCorkboard`. It owns the pin/tag toggle helpers (operating on the passed `pinned`/`setPinned`, `takeTags`/`setTakeTags`). Sort pinned-first then by `take`. Map to `<TakeCard>`. Add the `· cork board ·` header (`.foley-cork-h`) with title "Corkboard". When `takes` is empty render a muted hint `no takes yet — press RECORD to print some`.

- [ ] **Step 4: Run to verify pass**

Run: `npm test -- components/Corkboard`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/workbench/components/Corkboard.tsx src/workbench/components/Corkboard.test.tsx
git commit -m "feat: corkboard panel"
```

### Task D4: `Logbook`

**Files:**
- Create: `frontend/src/workbench/components/Logbook.tsx`
- Test: `frontend/src/workbench/components/Logbook.test.tsx`
- Reference: `docs/handoff/foley/foley-ui.jsx` lines 437–472.

- [ ] **Step 1: Write the failing test**

```tsx
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Logbook } from "./Logbook";

describe("Logbook", () => {
  it("renders entries and recalls on click", () => {
    const onRecall = vi.fn();
    render(<Logbook entries={[{ prompt: "rain on tin roof", duration: 6, n: 3, ts: Date.now() }]} onRecall={onRecall} />);
    fireEvent.click(screen.getByText(/rain on tin roof/));
    expect(onRecall).toHaveBeenCalledWith(expect.objectContaining({ prompt: "rain on tin roof", duration: 6 }));
  });
  it("shows the empty state", () => {
    render(<Logbook entries={[]} onRecall={vi.fn()} />);
    expect(screen.getByText(/nothing recorded yet today/i)).toBeTruthy();
  });
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `npm test -- components/Logbook`
Expected: FAIL.

- [ ] **Step 3: Implement**

Port `FoleyLogbook` verbatim (the `fmt(ts)` relative-time helper, `LOG_GLYPHS`, the ruled-ledger markup). Props: `{ entries: LogEntry[]; onRecall: (e: LogEntry) => void }`. Meta line: `{e.duration.toFixed(1)}s · {e.n} takes`.

- [ ] **Step 4: Run to verify pass**

Run: `npm test -- components/Logbook`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/workbench/components/Logbook.tsx src/workbench/components/Logbook.test.tsx
git commit -m "feat: session logbook"
```

### Task D5: `SceneStrip` (inert transport/export, live client-side clips)

**Files:**
- Create: `frontend/src/workbench/components/SceneStrip.tsx`
- Test: `frontend/src/workbench/components/SceneStrip.test.tsx`
- Reference: `docs/handoff/foley/foley-ui.jsx` lines 478–611.

- [ ] **Step 1: Write the failing test**

```tsx
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { SceneStrip } from "./SceneStrip";
import type { SceneClip } from "../types";

const clip: SceneClip = { id: "c1", take: 1, peaks: [0.3], start: 0, duration: 4, lane: 0 };

function setup(over = {}) {
  const props = {
    clips: [clip] as SceneClip[], setClips: vi.fn(),
    sceneDur: 8, playhead: 0, setPlayhead: vi.fn(),
    playing: false, setPlaying: vi.fn(),
    exportOpen: false, setExportOpen: vi.fn(),
    ...over,
  };
  render(<SceneStrip {...props} />);
  return props;
}

describe("SceneStrip", () => {
  it("summarizes clip + layer counts", () => {
    setup();
    expect(screen.getByText(/1 clip across 3 layers/i)).toBeTruthy();
  });
  it("deletes a clip via its × button", () => {
    const p = setup();
    fireEvent.click(screen.getByText("×"));
    expect(p.setClips).toHaveBeenCalled();
  });
  it("opens the (inert) export menu", () => {
    const p = setup();
    fireEvent.click(screen.getByText(/print scene/i));
    expect(p.setExportOpen).toHaveBeenCalled();
  });
  it("shows the empty hint with no clips", () => {
    setup({ clips: [] });
    expect(screen.getByText(/add takes from the corkboard/i)).toBeTruthy();
  });
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `npm test -- components/SceneStrip`
Expected: FAIL.

- [ ] **Step 3: Implement**

Port `FoleySceneStrip` markup verbatim (head with play button, scene title, frame counter, export wrap; the lanes + ruler; clips with `Mini`; film cells). Behavior:
- Clip drag (`onClipDown`), delete `×`, ruler click→`setPlayhead`: keep these (client-side visual state).
- Play button: toggles `playing` and the playhead RAF animation lives in the parent (`Workbench`); here just call `setPlaying`. This animates the playhead **only** — no audio mixing (inert, matches prototype).
- Export menu: opens on click; every `<button>` inside is inert (no handler). Leave a `title="export — coming soon"` on the menu container as the inert marker.
- `<FoleyMini>` → `<Mini peaks={c.peaks} />`. Pluralize "clip"/"clips".

- [ ] **Step 4: Run to verify pass**

Run: `npm test -- components/SceneStrip`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/workbench/components/SceneStrip.tsx src/workbench/components/SceneStrip.test.tsx
git commit -m "feat: scene strip (client-side clips, inert transport/export)"
```

### Task D6: `TopBar`

**Files:**
- Create: `frontend/src/workbench/components/TopBar.tsx`
- Test: `frontend/src/workbench/components/TopBar.test.tsx`
- Reference: `docs/handoff/foley/foley.jsx` lines 159–173.

- [ ] **Step 1: Write the failing test**

```tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { TopBar } from "./TopBar";

describe("TopBar", () => {
  it("renders brand, tag, and engine status", () => {
    render(<TopBar />);
    expect(screen.getByText("Room")).toBeTruthy();
    expect(screen.getByText(/a sound effects bench/i)).toBeTruthy();
    expect(screen.getByText(/engine ready · sa3-small-sfx/i)).toBeTruthy();
  });
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `npm test -- components/TopBar`
Expected: FAIL.

- [ ] **Step 3: Implement**

Port the `.foley-topbar` block verbatim. The `workbench` tab is `on`; `scenes`/`library` tabs render with `title="not in this prototype"` (inert). Keep the engine dot, session label, brass avatar `a`.

- [ ] **Step 4: Run to verify pass**

Run: `npm test -- components/TopBar`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/workbench/components/TopBar.tsx src/workbench/components/TopBar.test.tsx
git commit -m "feat: workbench topbar"
```

---

## Phase E — Composition + integration

### Task E1: `Workbench` composition + top-level state

**Files:**
- Modify: `frontend/src/workbench/Workbench.tsx`
- Test: `frontend/src/workbench/Workbench.test.tsx`
- Reference: `docs/handoff/foley/foley.jsx` (the `FoleyApp` body, lines 47–226).

- [ ] **Step 1: Write the failing integration test**

```tsx
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { Workbench } from "./Workbench";
import * as api from "../api";
import type { Clip } from "../types";

const clip = (id: string): Clip => ({
  id, prompt: "door slam", duration: 4, steps: 8, cfg_scale: 1, seed: 7,
  created_at: Date.now(), audio_url: `/api/clips/${id}/audio`,
});

beforeEach(() => vi.restoreAllMocks());

describe("Workbench", () => {
  it("generates takes and shows them on the corkboard", async () => {
    vi.spyOn(api, "generate").mockResolvedValue([clip("a"), clip("b")]);
    render(<Workbench />);
    fireEvent.click(screen.getByText(/record/i));
    await waitFor(() => expect(screen.getByText("Take 01")).toBeTruthy());
    expect(screen.getByText("Take 02")).toBeTruthy();
  });

  it("applies a preset prompt from the catalog", () => {
    render(<Workbench />);
    fireEvent.click(screen.getByText(/distant thunder rolling over wet asphalt/i));
    expect((screen.getByPlaceholderText(/describe a sound/i) as HTMLTextAreaElement).value)
      .toBe("distant thunder rolling over wet asphalt");
  });

  it("switches the right rail to the logbook", async () => {
    vi.spyOn(api, "generate").mockResolvedValue([clip("a")]);
    render(<Workbench />);
    fireEvent.click(screen.getByText(/record/i));
    await waitFor(() => expect(screen.getByText("Take 01")).toBeTruthy());
    fireEvent.click(screen.getByText(/· logbook ·/i));
    expect(screen.getByText(/Logbook/)).toBeTruthy();
  });
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `npm test -- workbench/Workbench`
Expected: FAIL.

- [ ] **Step 3: Implement the composition**

Port `FoleyApp` structure into `Workbench`:
- Root `<div className="foley" data-tint="cream" data-density="cozy">`. (No `style` var injection, no Tweaks panel.)
- `const flow = useGenerationFlow("crumpling a piece of newspaper close to mic", 4, 4);`
- Local state: `search`, `activePresetId`, `playhead`, `playing`, `region`, `pinned: Set<string>`, `takeTags: Record<string,string[]>`, `rightTab: "cork" | "log"`, `clips: SceneClip[]`, `exportOpen`.
- `applyPreset(item, key)`: `flow.setPrompt(item.text); flow.setDuration(item.dur); setActivePresetId(key)`.
- `onAddToScene(take)`: append a `SceneClip` to lane 0 at the end (same logic as prototype, using `take.clip.duration`, `take.peaks`).
- `onRecall(entry)`: `flow.setPrompt(entry.prompt); flow.setDuration(entry.duration)`.
- `sceneDur = Math.max(8, ...clips end times)`.
- Playhead RAF effect while `playing` (ported from `foley.jsx` lines 104–118) — playhead-only animation, no audio.
- Reset `region` to null when `flow.activeId` changes.
- Render: `<TopBar />`, then `.foley-main` grid → `<Catalog>`, `.foley-stage.foley-paper-bg` → `<Recipe flow={flow}/>` + `<WaveCard active={flow.active} region={region} setRegion={setRegion} duration={flow.duration}/>`, then `.foley-cork-wrap` with the cork/log tab buttons → `<Corkboard>` or `<Logbook entries={flow.history} onRecall={onRecall}/>`. Then `<SceneStrip>`.
- Surface `flow.error` as a small inert banner above the stage (e.g. a `.foley-wave-h` styled note) — keep it simple: a `<div role="alert">` with the message and a dismiss that calls `flow` (add a `clearError` or just conditionally render when `flow.error`).

- [ ] **Step 4: Run to verify pass**

Run: `npm test -- workbench/Workbench`
Expected: PASS.

- [ ] **Step 5: Run the full suite + typecheck + build**

Run: `npm test && npx tsc -b && npm run build`
Expected: all PASS.

- [ ] **Step 6: Commit**

```bash
git add src/workbench/Workbench.tsx src/workbench/Workbench.test.tsx
git commit -m "feat: compose the Foley Room workbench"
```

### Task E2: Manual browser verification against the real backend

**Files:** none (verification only).

- [ ] **Step 1: Start both servers**

From repo root: `mise run dev` (backend on :8000 with `HF_TOKEN` exported, frontend on :5173).

- [ ] **Step 2: Verify the golden path in the browser at http://localhost:5173**

Check, and note any deviation from `DESIGN.md`:
- Layout: topbar (double-rule accent), 260px catalog | center stage | 380px cork/log, scene strip pinned at bottom, film cells along the very bottom. Horizontal scroll below 1180px.
- Type a prompt (or click a catalog preset), set the dial, pick a variant count, press **RECORD**. The button shows the busy/pulse state, then takes appear on the corkboard with **real** waveforms.
- Click a take → it loads into NOW HEARING; click the waveform → audio **plays** and the playhead tracks.
- Pin (★) a take → it floats to the top and shows the gold pin. Add/remove a tag.
- Drag-select on the waveform → region highlight appears; the "regenerate region" chip is visibly disabled (coming soon).
- Add a take to the scene (＋) → a clip appears on lane 1; drag it; delete it. Press the scene play → playhead animates (no audio — expected). Open "print scene" → menu opens, items inert.
- Switch to the logbook tab → the generation shows; click it → prompt + duration recall into the recipe.

- [ ] **Step 3: Verify duration/variant caps**

Confirm the dial maxes at 11s and variants stop at 4 (no 5/6). Generate at 11s / 4 variants → backend returns 4 clips, no 422.

- [ ] **Step 4: If anything is visually off, fix CSS/markup against `DESIGN.md` and the prototype, then re-verify. Commit any fixes.**

```bash
git add -A && git commit -m "fix: workbench visual parity adjustments"
```

---

## Phase F — Cleanup

### Task F1: Final sweep

- [ ] **Step 1: Confirm no dead references to the old UI remain**

Run: `cd frontend && grep -rn "PromptForm\|ClipLibrary\|ClipCard\|SetupBanner\|tokens.css\|index.css\|hallmark" src index.html`
Expected: no matches (other than incidental).

- [ ] **Step 2: Full green check**

Run: `npm test && npx tsc -b && npm run lint && npm run build`
Expected: all PASS.

- [ ] **Step 3: Commit any final cleanup**

```bash
git add -A && git commit -m "chore: remove dead references after workbench redesign"
```

---

## Self-review notes

- **Spec coverage:** Every component in `DESIGN.md` §5 maps to a task — Catalog (C3), Recipe (D1), Dial (C2), RECORD (in Recipe), Waveform card + region select (D2), Take card (C4), Corkboard (D3), Scene clip + strip (D5), Tag pill (C4), Logbook (D4), Topbar (D6), Scene strip transport (D5). Tweaks (§9) is explicitly out of scope per the functional matrix.
- **Backend reconciliation:** duration capped at 11s (Dial C2 + matrix), variants capped at 4 (Recipe D1 + matrix), steps/cfg defaulted server-side (hook B5). These are the only behavioral departures from the prototype and are called out wherever they appear.
- **Type consistency:** `Take` (with `.clip`, `.take`, `.peaks`), `ModState`, `SceneClip`, `Region`, `LogEntry` are defined once in B2 and used consistently. The hook's return shape is the `flow` prop consumed by Recipe (D1) and WaveCard (D2 via `flow.active`).
- **Inert markers:** inpaint chip (D2), scene transport/export (D5), topbar tabs (D6) all rendered but clearly non-functional, with `title` hints — satisfying the "visual-only for now" decision.
