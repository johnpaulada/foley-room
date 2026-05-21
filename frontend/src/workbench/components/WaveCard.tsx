import { useCallback, useEffect, useRef, useState } from "react";
import { Wave } from "./Wave";
import { fmtTime } from "../waveform";
import type { Region, Take } from "../types";

interface WaveCardProps {
  active: Take | null;
  region: Region | null;
  setRegion: (r: Region | null) => void;
  duration: number;
}

export function WaveCard({ active, region, setRegion, duration }: WaveCardProps) {
  const bodyRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const dragRef = useRef<{ startF: number } | null>(null);
  const dragCleanupRef = useRef<(() => void) | null>(null);
  const [playhead, setPlayhead] = useState(0);

  const clipId = active?.clip.id;
  const audioUrl = active?.clip.audio_url;

  // Load source + reset playhead when the active clip changes. Keyed on
  // clipId only: peaks are patched in post-generation, producing a NEW Take
  // with the SAME clip.id — we must not reload/restart audio when that lands.
  useEffect(() => {
    // Deliberate reset-on-key: load the new clip's source and rewind the
    // playhead display whenever the active clip changes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPlayhead(0);
    const audio = audioRef.current;
    if (!audio || !audioUrl) return;
    audio.src = audioUrl;
  }, [clipId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Drive the playhead from real audio playback. Only uses the stable audioRef
  // + setPlayhead, so keying on clipId (with a null-guard) is correct.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !clipId) return;
    const onTime = () => setPlayhead(audio.currentTime / (audio.duration || 1));
    const onEnded = () => setPlayhead(0);
    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("ended", onEnded);
    return () => {
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("ended", onEnded);
    };
  }, [clipId]);

  // Tear down any in-progress drag listeners if we unmount mid-drag.
  useEffect(() => () => dragCleanupRef.current?.(), []);

  const fracFromEvent = useCallback((clientX: number) => {
    const el = bodyRef.current;
    if (!el) return 0;
    const r = el.getBoundingClientRect();
    return Math.max(0, Math.min(1, (clientX - r.left) / r.width));
  }, []);

  const onDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!active) return;
      e.preventDefault();
      const f = fracFromEvent(e.clientX);
      dragRef.current = { startF: f };
      setRegion({ start: f, end: f, active: false });
      const move = (ev: PointerEvent) => {
        const f2 = fracFromEvent(ev.clientX);
        const s = Math.min(dragRef.current!.startF, f2);
        const eF = Math.max(dragRef.current!.startF, f2);
        setRegion({ start: s, end: eF, active: false });
      };
      const teardown = () => {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
        dragCleanupRef.current = null;
      };
      const up = (ev: PointerEvent) => {
        teardown();
        const startF = dragRef.current!.startF;
        const f2 = fracFromEvent(ev.clientX);
        if (Math.abs(f2 - startF) < 0.005) {
          // Tiny drag = click → seek + play (clear region).
          setRegion(null);
          const audio = audioRef.current;
          if (audio) {
            if (isFinite(audio.duration)) {
              audio.currentTime = f2 * audio.duration;
            }
            audio.play().catch(() => {});
          }
        } else {
          const s = Math.min(startF, f2);
          const eF = Math.max(startF, f2);
          setRegion({ start: s, end: eF, active: true });
        }
      };
      dragCleanupRef.current = teardown;
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
    },
    [active, fracFromEvent, setRegion],
  );

  return (
    <div className="foley-wave-card">
      <div className="foley-wave-h">
        <span className="now">▸ NOW HEARING</span>
        <span>take {String(active?.take ?? 1).padStart(2, "0")}</span>
        <span className="right foley-mono">
          seed · {active?.clip.seed.toString(16).slice(0, 6)} · 44.1k · stereo
          {region && (
            <>
              {" · "}
              <span style={{ color: "var(--foley-accent)" }}>
                region {fmtTime(region.start * duration)}–{fmtTime(region.end * duration)}
              </span>
            </>
          )}
        </span>
      </div>
      <div className="foley-wave-body" ref={bodyRef} onPointerDown={onDown}>
        <audio ref={audioRef} />
        {active ? (
          <>
            <Wave peaks={active.peaks ?? []} />
            {region && (
              <>
                <div
                  className="foley-region"
                  style={{ left: `${region.start * 100}%`, width: `${(region.end - region.start) * 100}%` }}
                />
                {region.active && (
                  <div className="foley-region-chip" style={{ left: `${region.start * 100}%` }}>
                    <button type="button" disabled title="region regenerate — coming soon">
                      ↺ regenerate region
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setRegion(null);
                      }}
                    >
                      ×
                    </button>
                  </div>
                )}
              </>
            )}
            <div className="foley-wave-head" style={{ left: `${playhead * 100}%` }} />
          </>
        ) : (
          <span style={{ color: "var(--foley-muted)", fontStyle: "italic" }}>
            nothing recorded yet — press RECORD
          </span>
        )}
      </div>
      <div className="foley-wave-ruler">
        <span>0:00</span>
        <span>{fmtTime(duration / 4)}</span>
        <span>{fmtTime(duration / 2)}</span>
        <span>{fmtTime((duration * 3) / 4)}</span>
        <span>{fmtTime(duration)}</span>
      </div>
    </div>
  );
}
