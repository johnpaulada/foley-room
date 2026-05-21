// Shared utilities for all three SFX generator prototypes.
// - PROMPT_PRESETS: realistic sample prompts grouped by category
// - generateWaveform(seed, length): deterministic pseudo-random waveform samples
// - useGenerationFlow(): hook that simulates the "generating..." latency and
//   produces N variations of waveform data, like a real model call would.

const PROMPT_PRESETS = [
  {
    category: 'Cinematic',
    tag: 'cine',
    items: [
      { text: 'chugging steam train pulling into station with low horn', dur: 7 },
      { text: 'distant thunder rolling over wet asphalt', dur: 8 },
      { text: 'cathedral door slamming shut, dust falling', dur: 4 },
      { text: 'spaceship landing thrusters, hydraulic hiss', dur: 6 },
      { text: 'sword unsheathed slowly, metal ring decay', dur: 3 },
    ],
  },
  {
    category: 'Foley',
    tag: 'foley',
    items: [
      { text: 'footsteps on gravel, slow pace, hesitant', dur: 5 },
      { text: 'pouring water into ceramic mug', dur: 4 },
      { text: 'crumpling a piece of newspaper close to mic', dur: 3 },
      { text: 'cloth rustle, denim shifting on wood', dur: 3 },
    ],
  },
  {
    category: 'Ambience',
    tag: 'amb',
    items: [
      { text: 'rainforest dawn chorus, distant howler monkeys', dur: 12 },
      { text: 'subway platform, faraway train approaching', dur: 10 },
      { text: 'cafe interior with light chatter and espresso machine', dur: 15 },
      { text: 'wind through dry corn stalks, intermittent gusts', dur: 9 },
    ],
  },
  {
    category: 'UI / Game',
    tag: 'ui',
    items: [
      { text: 'crystalline notification chime, two notes', dur: 2 },
      { text: 'arcade coin pickup, bright and pixelated', dur: 1 },
      { text: 'menu hover, soft synth pluck', dur: 1 },
      { text: 'level complete fanfare, four-note brass', dur: 3 },
    ],
  },
  {
    category: 'Creature',
    tag: 'crt',
    items: [
      { text: 'low guttural growl from large beast, wet throat', dur: 4 },
      { text: 'insect wings beating rapidly, close to mic', dur: 3 },
      { text: 'whale call, deep low frequency, long decay', dur: 9 },
    ],
  },
];

// Mulberry32 — small deterministic PRNG so the "same prompt → same waveform"
// illusion holds when you re-render or replay a clip.
function mulberry32(seed) {
  return function () {
    let t = (seed += 0x6D2B79F5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(s) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  }
  return h >>> 0;
}

// Returns an array of {peak} samples in -1..1, simulating audio amplitude.
// Shapes the envelope by the loose category of the prompt, so a "thunder"
// prompt looks meatier than a "chime" prompt — believable variety.
function generateWaveform(seed, length = 240, opts = {}) {
  const rand = mulberry32(seed);
  const samples = new Array(length);
  // Pick a few "events" to cluster peaks around
  const eventCount = 1 + Math.floor(rand() * 4);
  const events = [];
  for (let i = 0; i < eventCount; i++) {
    events.push({
      pos: rand() * length,
      width: 12 + rand() * 60,
      amp: 0.45 + rand() * 0.55,
    });
  }
  const baseNoise = opts.baseNoise ?? 0.12;
  const punch = opts.punch ?? 1;
  for (let i = 0; i < length; i++) {
    let v = (rand() * 2 - 1) * baseNoise;
    for (const e of events) {
      const d = Math.abs(i - e.pos) / e.width;
      if (d < 3) {
        const env = Math.exp(-d * d) * e.amp * punch;
        v += (rand() * 2 - 1) * env;
      }
    }
    // Soft clip
    v = Math.tanh(v * 1.4);
    samples[i] = v;
  }
  return samples;
}

function classifyPrompt(text) {
  const t = text.toLowerCase();
  if (/thunder|explos|crash|slam|engine|train|ship|beast|roar/.test(t)) return { punch: 1.3, baseNoise: 0.18 };
  if (/chime|click|pluck|coin|notif|pop/.test(t)) return { punch: 0.85, baseNoise: 0.05 };
  if (/rain|wind|forest|cafe|ambien|chatter/.test(t)) return { punch: 0.55, baseNoise: 0.4 };
  return { punch: 1, baseNoise: 0.14 };
}

function generateVariations(prompt, duration, n = 4) {
  const shape = classifyPrompt(prompt);
  const baseSeed = hashString(prompt + '|' + duration);
  const out = [];
  for (let i = 0; i < n; i++) {
    const len = Math.max(60, Math.min(360, Math.round(duration * 28 + i * 3)));
    out.push({
      id: `${baseSeed}-${i}`,
      take: i + 1,
      seed: baseSeed + i * 9973,
      duration,
      samples: generateWaveform(baseSeed + i * 9973, len, shape),
    });
  }
  return out;
}

// Hook: encapsulates the "click generate → 1.5s wait → results appear" cycle
// so every prototype has the same realistic latency.
function useGenerationFlow(initialPrompt, initialDuration, initialVariationCount = 4) {
  const [prompt, setPrompt] = React.useState(initialPrompt);
  const [duration, setDuration] = React.useState(initialDuration);
  const [variationCount, setVariationCount] = React.useState(initialVariationCount);
  const [status, setStatus] = React.useState('ready'); // ready | generating | done
  const [progress, setProgress] = React.useState(0);
  const [variations, setVariations] = React.useState(() => generateVariations(initialPrompt, initialDuration, initialVariationCount));
  const [activeId, setActiveId] = React.useState(() => variations[0]?.id);
  const [history, setHistory] = React.useState(() => [
    { prompt: initialPrompt, duration: initialDuration, ts: Date.now() - 4 * 60 * 1000 },
  ]);

  const generate = React.useCallback(() => {
    if (status === 'generating') return;
    setStatus('generating');
    setProgress(0);
    const start = performance.now();
    const total = 1400 + Math.random() * 600;
    const tick = () => {
      const p = Math.min(1, (performance.now() - start) / total);
      setProgress(p);
      if (p < 1) {
        requestAnimationFrame(tick);
      } else {
        const next = generateVariations(prompt, duration, variationCount);
        setVariations(next);
        setActiveId(next[0].id);
        setHistory((h) => [{ prompt, duration, ts: Date.now() }, ...h].slice(0, 12));
        setStatus('done');
      }
    };
    requestAnimationFrame(tick);
  }, [prompt, duration, variationCount, status]);

  const active = variations.find((v) => v.id === activeId) || variations[0];

  // Replace a portion of the active take's samples — used by region-select
  // "regenerate this region" (inpainting). Keeps the rest of the waveform.
  const inpaintRegion = React.useCallback((startFrac, endFrac) => {
    setStatus('generating');
    setProgress(0);
    const start = performance.now();
    const total = 900 + Math.random() * 500;
    const tick = () => {
      const p = Math.min(1, (performance.now() - start) / total);
      setProgress(p);
      if (p < 1) {
        requestAnimationFrame(tick);
      } else {
        setVariations((vars) => vars.map((v) => {
          if (v.id !== activeId) return v;
          const shape = classifyPrompt(prompt);
          const newSeed = (v.seed ^ Math.floor(performance.now())) >>> 0;
          const fresh = generateWaveform(newSeed, v.samples.length, shape);
          const i0 = Math.floor(startFrac * v.samples.length);
          const i1 = Math.floor(endFrac * v.samples.length);
          const next = v.samples.slice();
          for (let i = i0; i < i1; i++) next[i] = fresh[i];
          return { ...v, samples: next, seed: newSeed };
        }));
        setStatus('done');
      }
    };
    requestAnimationFrame(tick);
  }, [activeId, prompt]);

  return {
    prompt, setPrompt,
    duration, setDuration,
    variationCount, setVariationCount,
    status, progress,
    variations, setVariations, activeId, setActiveId, active,
    history,
    generate, inpaintRegion,
  };
}

// Format seconds as 0:00.0
function fmtTime(s) {
  if (!isFinite(s)) return '0:00.0';
  const m = Math.floor(s / 60);
  const sec = s - m * 60;
  return `${m}:${sec.toFixed(1).padStart(4, '0')}`;
}

Object.assign(window, {
  PROMPT_PRESETS,
  generateWaveform,
  generateVariations,
  useGenerationFlow,
  hashString,
  mulberry32,
  fmtTime,
  classifyPrompt,
});
