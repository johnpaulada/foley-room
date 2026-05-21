import { useCallback, useEffect, useRef, useState } from "react";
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
  const statusRef = useRef(status);
  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  const generate = useCallback(async () => {
    if (statusRef.current === "generating") return;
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
      // Safe across rapid re-generations: clip IDs are backend-generated UUIDs, so a stale decode for a discarded batch matches nothing in cur.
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
  }, [prompt, duration, variantCount, mods]);

  const active = takes.find((t) => t.clip.id === activeId) ?? takes[0] ?? null;

  return {
    prompt, setPrompt, duration, setDuration, variantCount, setVariantCount,
    mods, setMods, status, takes, setTakes, activeId, setActiveId, active,
    history, error, generate,
  };
}
