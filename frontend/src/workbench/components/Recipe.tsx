import type { Dispatch, SetStateAction } from "react";
import { Dial } from "./Dial";
import type { ModState, Take } from "../types";

const FOLEY_MODS: { key: keyof ModState; label: string; opts: string[] }[] = [
  { key: "mic", label: "mic", opts: ["close", "medium", "distant"] },
  { key: "space", label: "space", opts: ["dry", "room", "cathedral"] },
  { key: "mood", label: "mood", opts: ["intimate", "urgent", "serene"] },
];

export interface RecipeFlow {
  prompt: string;
  setPrompt: (v: string) => void;
  duration: number;
  setDuration: (v: number) => void;
  variantCount: number;
  setVariantCount: (v: number) => void;
  mods: ModState;
  setMods: Dispatch<SetStateAction<ModState>>;
  status: "ready" | "generating";
  active: Take | null;
  generate: () => void;
}

export function Recipe({ flow }: { flow: RecipeFlow }) {
  const busy = flow.status === "generating";
  return (
    <div className="foley-recipe">
      <div className="foley-tape" />
      <div className="foley-tape right" />
      <div className="foley-recipe-h">
        <div className="ti">recipe · take {String(flow.active?.take ?? 1).padStart(2, "0")}</div>
        <div className="take">{flow.duration.toFixed(1)}″</div>
      </div>
      <textarea
        className="foley-prompt-area"
        value={flow.prompt}
        onChange={(e) => flow.setPrompt(e.target.value)}
        placeholder="describe a sound, in your own words…"
        rows={3}
      />
      <div className="foley-recipe-actions">
        <div className="foley-modifiers">
          {FOLEY_MODS.map((m) => (
            <div className="foley-mod-line" key={m.key}>
              <span className="foley-mod-key">{m.label}</span>
              <div className="foley-mod-options">
                {m.opts.map((o) => (
                  <span
                    key={o}
                    className={`foley-mod-opt ${flow.mods[m.key] === o ? "on" : ""}`}
                    onClick={() => flow.setMods((x) => ({ ...x, [m.key]: x[m.key] === o ? null : o }))}
                  >
                    {o}
                  </span>
                ))}
              </div>
            </div>
          ))}
          <div className="foley-mod-line">
            <span className="foley-mod-key">variants</span>
            <div className="foley-mod-options">
              {[1, 2, 3, 4].map((n) => (
                <span
                  key={n}
                  className={`foley-mod-opt ${flow.variantCount === n ? "on" : ""}`}
                  onClick={() => flow.setVariantCount(n)}
                >
                  {n}
                </span>
              ))}
            </div>
          </div>
        </div>
        <Dial value={flow.duration} onChange={flow.setDuration} />
        <button className={`foley-record ${busy ? "busy" : ""}`} onClick={() => flow.generate()} disabled={busy}>
          {busy ? (
            <span>REC…</span>
          ) : (
            <>
              <span className="dot" />
              <span>RECORD</span>
            </>
          )}
        </button>
      </div>
      {busy && (
        <div className="foley-progress">
          <div className="bar" style={{ width: "40%" }} />
        </div>
      )}
    </div>
  );
}
