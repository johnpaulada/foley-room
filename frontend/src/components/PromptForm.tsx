import { useState } from "react";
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

  return (
    <form
      className="console"
      onSubmit={(e) => {
        e.preventDefault();
        if (!prompt.trim()) return;
        onGenerate({
          prompt: prompt.trim(),
          duration,
          steps,
          cfg_scale: cfgScale,
          num_variations: numVariations,
        });
      }}
    >
      <div className="console__prompt">
        <label className="eyebrow" htmlFor="prompt">
          Prompt
        </label>
        <textarea
          id="prompt"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g. chugging train coming into station with horn"
        />
      </div>

      <div className="console__faders">
        <div className="fader">
          <label className="fader__label" htmlFor="duration">
            <span>Duration</span>
            <span className="fader__value">{duration}s</span>
          </label>
          <input
            id="duration"
            type="range"
            min={1}
            max={11}
            step={0.5}
            value={duration}
            onChange={(e) => setDuration(Number(e.target.value))}
          />
        </div>

        <div className="fader">
          <label className="fader__label" htmlFor="variations">
            <span>Variations</span>
            <span className="fader__value">{numVariations}</span>
          </label>
          <input
            id="variations"
            type="range"
            min={1}
            max={4}
            value={numVariations}
            onChange={(e) => setNumVariations(Number(e.target.value))}
          />
        </div>
      </div>

      <button
        type="button"
        className="console__advanced-toggle"
        aria-expanded={showAdvanced}
        onClick={() => setShowAdvanced((v) => !v)}
      >
        {showAdvanced ? "Hide advanced" : "Advanced"}
      </button>
      {showAdvanced && (
        <div className="console__advanced">
          <div className="fader">
            <label className="fader__label" htmlFor="steps">
              <span>Steps</span>
              <span className="fader__value">{steps}</span>
            </label>
            <input
              id="steps"
              type="range"
              min={1}
              max={100}
              value={steps}
              onChange={(e) => setSteps(Number(e.target.value))}
            />
          </div>
          <div className="fader">
            <label className="fader__label" htmlFor="cfg">
              <span>CFG scale</span>
              <span className="fader__value">{cfgScale}</span>
            </label>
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
        </div>
      )}

      <div className="console__submit">
        <button type="submit" className="btn btn--primary" disabled={busy}>
          {busy ? "Generating…" : "Generate"}
        </button>
      </div>
    </form>
  );
}
