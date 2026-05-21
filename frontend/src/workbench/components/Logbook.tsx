import { useEffect, useState } from "react";
import type { LogEntry } from "../types";

const LOG_GLYPHS = ["※", "✻", "✶", "✱", "◈", "✿", "✦"];

interface LogbookProps {
  entries: LogEntry[];
  onRecall: (entry: LogEntry) => void;
}

export function Logbook({ entries, onRecall }: LogbookProps) {
  // "x ago" labels are relative to the current time, but reading the clock
  // during render is impure. Sample it on mount and tick once a minute so the
  // labels stay roughly fresh without a per-render side effect.
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(id);
  }, []);
  const fmt = (ts: number) => {
    const mins = Math.max(0, Math.round((now - ts) / 60000));
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    if (mins < 60 * 24) return `${Math.round(mins / 60)}h ago`;
    return `${Math.round(mins / (60 * 24))}d ago`;
  };
  return (
    <div className="foley-log">
      <h3 className="foley-log-h">
        Logbook
        <span className="sub">· session of {new Date().toLocaleDateString(undefined, { month: "short", day: "numeric" }).toLowerCase()}</span>
      </h3>
      {entries.map((e, i) => (
        <div key={i} className="foley-log-entry" onClick={() => onRecall(e)}>
          <span className="foley-log-time">{fmt(e.ts)}</span>
          <div className="foley-log-body">
            <div className="foley-log-prompt">
              <span className="foley-log-glyph">{LOG_GLYPHS[i % LOG_GLYPHS.length]} </span>
              {e.prompt}
            </div>
            <div className="foley-log-meta">{e.duration.toFixed(1)}s · {e.n} takes</div>
          </div>
        </div>
      ))}
      {entries.length === 0 && (
        <div style={{ color: "var(--foley-muted)", fontStyle: "italic", fontFamily: "var(--foley-serif)", padding: "12px 0" }}>
          nothing recorded yet today.
        </div>
      )}
    </div>
  );
}
