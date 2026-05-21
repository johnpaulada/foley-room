import { useState } from "react";
import type { FormEvent } from "react";
import type { GenerateParams } from "../types";

interface Props {
  onGenerate: (params: GenerateParams) => void;
  busy: boolean;
}

export function PromptForm({ onGenerate, busy }: Props) {
  const [prompt, setPrompt] = useState("");
  const [duration, setDuration] = useState(7);
  const [numVariations, setNumVariations] = useState(1);
  const [steps, setSteps] = useState(8);
  const [cfgScale, setCfgScale] = useState(1);
  const [showAdvanced, setShowAdvanced] = useState(false);

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!prompt.trim()) return;
    onGenerate({
      prompt: prompt.trim(),
      duration,
      steps,
      cfg_scale: cfgScale,
      num_variations: numVariations,
    });
  }

  return (
    <form onSubmit={submit}>
      <label htmlFor="prompt">Prompt</label>
      <textarea
        id="prompt"
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="e.g. chugging train coming into station with horn"
      />

      <label htmlFor="duration">Duration: {duration}s</label>
      <input
        id="duration"
        type="range"
        min={1}
        max={11}
        step={0.5}
        value={duration}
        onChange={(e) => setDuration(Number(e.target.value))}
      />

      <label htmlFor="variations">Variations: {numVariations}</label>
      <input
        id="variations"
        type="range"
        min={1}
        max={4}
        value={numVariations}
        onChange={(e) => setNumVariations(Number(e.target.value))}
      />

      <button type="button" onClick={() => setShowAdvanced((v) => !v)}>
        {showAdvanced ? "Hide advanced" : "Advanced"}
      </button>
      {showAdvanced && (
        <div>
          <label htmlFor="steps">Steps: {steps}</label>
          <input
            id="steps"
            type="range"
            min={1}
            max={100}
            value={steps}
            onChange={(e) => setSteps(Number(e.target.value))}
          />
          <label htmlFor="cfg">CFG scale: {cfgScale}</label>
          <input
            id="cfg"
            type="range"
            min={0}
            max={15}
            step={0.5}
            value={cfgScale}
            onChange={(e) => setCfgScale(Number(e.target.value))}
          />
        </div>
      )}

      <button type="submit" disabled={busy}>
        {busy ? "Generating…" : "Generate"}
      </button>
    </form>
  );
}
