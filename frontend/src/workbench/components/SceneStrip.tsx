import { useEffect, useRef } from "react";
import { Mini } from "./Wave";
import { fmtTime } from "../waveform";
import type { SceneClip } from "../types";

const LANES = 3;

const pad2 = (n: number) => String(n).padStart(2, "0");
const pad4 = (n: number) => String(Math.floor(n)).padStart(4, "0");

interface SceneStripProps {
  clips: SceneClip[];
  setClips: React.Dispatch<React.SetStateAction<SceneClip[]>>;
  sceneDur: number;
  playhead: number; // 0..1
  setPlayhead: (f: number) => void;
  playing: boolean;
  setPlaying: React.Dispatch<React.SetStateAction<boolean>>;
  exportOpen: boolean;
  setExportOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

export function SceneStrip({
  clips,
  setClips,
  sceneDur,
  playhead,
  setPlayhead,
  playing,
  setPlaying,
  exportOpen,
  setExportOpen,
}: SceneStripProps) {
  const rulerRef = useRef<HTMLDivElement>(null);
  const dragCleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => () => dragCleanupRef.current?.(), []);

  // Drag a clip horizontally within or across lanes
  const onClipDown = (clip: SceneClip, e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX;
    const startY = e.clientY;
    const startStart = clip.start;
    const startLane = clip.lane;
    const ruler = rulerRef.current;
    if (!ruler) return;
    const rect = ruler.getBoundingClientRect();
    const pxPerSec = rect.width / sceneDur;
    const laneH = (rect.height - 24) / LANES; // approximate; will snap to nearest
    const move = (ev: PointerEvent) => {
      const dxSec = (ev.clientX - startX) / pxPerSec;
      const dyLanes = Math.round((ev.clientY - startY) / laneH);
      const newStart = Math.max(0, Math.round((startStart + dxSec) * 10) / 10);
      const newLane = Math.max(0, Math.min(LANES - 1, startLane + dyLanes));
      setClips((cs) =>
        cs.map((c) => (c.id === clip.id ? { ...c, start: newStart, lane: newLane } : c)),
      );
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      dragCleanupRef.current = null;
    };
    dragCleanupRef.current = up;
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const totalDur = sceneDur;
  const ruler: React.ReactNode[] = [];
  const tickEvery = totalDur > 16 ? 4 : 2;
  for (let s = 0; s <= totalDur; s += tickEvery) {
    ruler.push(<span key={s}>{fmtTime(s)}</span>);
  }

  const onRulerClick = (e: React.MouseEvent) => {
    const r = rulerRef.current?.getBoundingClientRect();
    if (!r) return;
    const f = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    setPlayhead(f);
  };

  return (
    <div className="foley-scene">
      <div className="foley-scene-head">
        <button
          className={`foley-play ${playing ? "playing" : ""}`}
          onClick={() => setPlaying((p) => !p)}
        >
          {playing ? (
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
              <path d="M6 4h4v16H6zM14 4h4v16h-4z" />
            </svg>
          ) : (
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5v14l11-7z" />
            </svg>
          )}
        </button>
        <div className="ti">scene</div>
        <div className="sub">
          · {clips.length} clip{clips.length === 1 ? "" : "s"} across {LANES} layers
        </div>
        <div className="playhead-time">
          {fmtTime(playhead * totalDur)} <span style={{ color: "#7a6f5c" }}>/ {fmtTime(totalDur)}</span>
        </div>
        <div className="r">
          <span className="foley-frame">
            FRAME <b>{pad4(playhead * totalDur * 24)}</b> / {pad4(totalDur * 24)}
          </span>
          <div className="foley-export-wrap">
            <button className="foley-export-btn" onClick={() => setExportOpen((o) => !o)}>
              print scene ⏷
            </button>
            {exportOpen && (
              <div
                className="foley-export-modal"
                title="export — coming soon"
                onMouseLeave={() => setExportOpen(false)}
              >
                <div className="h">export scene as…</div>
                <button>
                  WAV · 24-bit stereo mix<span className="x">⌘E</span>
                </button>
                <button>
                  WAV · 16-bit mono mix<span className="x"></span>
                </button>
                <button>
                  MP3 · 320 kbps mix<span className="x"></span>
                </button>
                <button>
                  Stems · one WAV per layer<span className="x">⌥⌘E</span>
                </button>
                <button>
                  Send mix to Resolve<span className="x"></span>
                </button>
                <button>
                  Copy link to scene<span className="x"></span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="foley-scene-body">
        <div className="foley-scene-ruler" ref={rulerRef}>
          <div className="foley-ruler-row">{ruler}</div>
          <div className="foley-lanes" onClick={onRulerClick}>
            {Array.from({ length: LANES }).map((_, lane) => (
              <div className="foley-lane" key={lane}>
                <span className="lane-no">L{lane + 1}</span>
              </div>
            ))}
            {clips.map((c) => {
              const leftPct = (c.start / totalDur) * 100;
              const widthPct = (c.duration / totalDur) * 100;
              const topPct = (c.lane / LANES) * 100;
              const heightPct = 100 / LANES;
              return (
                <div
                  key={c.id}
                  className="foley-clip"
                  style={{
                    left: `${leftPct}%`,
                    width: `calc(${widthPct}% - 2px)`,
                    top: `calc(${topPct}% + 4px)`,
                    height: `calc(${heightPct}% - 8px)`,
                  }}
                  onPointerDown={(e) => onClipDown(c, e)}
                >
                  <div className="lbl">
                    <b>Take {pad2(c.take)}</b>
                    <span>
                      {c.duration.toFixed(1)}s · {c.start.toFixed(1)}s
                    </span>
                  </div>
                  <div className="mini">
                    <Mini peaks={c.peaks} />
                  </div>
                  <button
                    className="x"
                    onClick={(e) => {
                      e.stopPropagation();
                      setClips((cs) => cs.filter((x) => x.id !== c.id));
                    }}
                  >
                    ×
                  </button>
                </div>
              );
            })}
            <div className="foley-scene-playhead" style={{ left: `${playhead * 100}%` }} />
            {clips.length === 0 && (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <span className="foley-scene-empty">
                  add takes from the corkboard — they layer here
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="foley-cells" />
    </div>
  );
}
