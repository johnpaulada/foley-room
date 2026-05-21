import { useEffect, useMemo, useState } from "react";
import { useGenerationFlow } from "./useGenerationFlow";
import { TopBar } from "./components/TopBar";
import { Catalog } from "./components/Catalog";
import { Recipe } from "./components/Recipe";
import { WaveCard } from "./components/WaveCard";
import { Corkboard } from "./components/Corkboard";
import { Logbook } from "./components/Logbook";
import { SceneStrip } from "./components/SceneStrip";
import type { SceneClip, Region, LogEntry, Take } from "./types";

const SCENE_DUR_MIN = 8;

export function Workbench() {
  const flow = useGenerationFlow("crumpling a piece of newspaper close to mic", 4, 4);
  const [search, setSearch] = useState("");
  const [activePresetId, setActivePresetId] = useState<string | null>(null);
  const [playhead, setPlayhead] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [region, setRegion] = useState<Region | null>(null);
  const [pinned, setPinned] = useState<Set<string>>(() => new Set());
  const [takeTags, setTakeTags] = useState<Record<string, string[]>>({});
  const [rightTab, setRightTab] = useState<"cork" | "log">("cork");
  const [clips, setClips] = useState<SceneClip[]>([]);
  const [exportOpen, setExportOpen] = useState(false);

  const sceneDur = useMemo(
    () => Math.max(SCENE_DUR_MIN, ...clips.map((c) => c.start + c.duration)),
    [clips],
  );

  const applyPreset = (item: { text: string; dur: number }, key: string) => {
    flow.setPrompt(item.text);
    flow.setDuration(Math.min(11, item.dur));
    setActivePresetId(key);
  };

  const onRecall = (entry: LogEntry) => {
    flow.setPrompt(entry.prompt);
    flow.setDuration(Math.min(11, entry.duration));
  };

  const onAddToScene = (take: Take) => {
    const lane = 0;
    const onLane = clips.filter((c) => c.lane === lane);
    const start = onLane.reduce((m, c) => Math.max(m, c.start + c.duration), 0);
    const id = `c-${take.clip.id}-${Date.now()}`;
    setClips((cs) => [
      ...cs,
      { id, take: take.take, peaks: take.peaks, duration: take.clip.duration, start, lane },
    ]);
  };

  // Scene playhead animation
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setPlayhead((p) => {
        const n = p + dt / sceneDur;
        if (n >= 1) {
          setPlaying(false);
          return 1;
        }
        return n;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, sceneDur]);

  // Deliberate reset-on-key: clear any selected region when the active take changes.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRegion(null);
  }, [flow.activeId]);

  return (
    <div className="foley" data-tint="cream" data-density="cozy">
      <TopBar />
      <div className="foley-main">
        <Catalog search={search} setSearch={setSearch} applyPreset={applyPreset} activePresetId={activePresetId} />
        <div className="foley-stage foley-paper-bg">
          {flow.error && (
            <div role="alert" className="foley-wave-h" style={{ color: "var(--foley-accent)" }}>
              {flow.error}
            </div>
          )}
          <Recipe flow={flow} />
          <WaveCard active={flow.active} region={region} setRegion={setRegion} duration={flow.duration} />
        </div>
        <div className="foley-cork-wrap">
          <div className="foley-cork-tabs">
            <button className={`foley-cork-tab ${rightTab === "cork" ? "on" : ""}`} onClick={() => setRightTab("cork")}>· cork board ·</button>
            <button className={`foley-cork-tab ${rightTab === "log" ? "on" : ""}`} onClick={() => setRightTab("log")}>· logbook ·</button>
          </div>
          {rightTab === "cork" ? (
            <Corkboard
              takes={flow.takes}
              activeId={flow.activeId}
              pinned={pinned}
              takeTags={takeTags}
              setActiveId={flow.setActiveId}
              setPinned={setPinned}
              setTakeTags={setTakeTags}
              onAddToScene={onAddToScene}
            />
          ) : (
            <Logbook entries={flow.history} onRecall={onRecall} />
          )}
        </div>
      </div>
      <SceneStrip
        clips={clips}
        setClips={setClips}
        sceneDur={sceneDur}
        playhead={playhead}
        setPlayhead={setPlayhead}
        playing={playing}
        setPlaying={setPlaying}
        exportOpen={exportOpen}
        setExportOpen={setExportOpen}
      />
    </div>
  );
}
