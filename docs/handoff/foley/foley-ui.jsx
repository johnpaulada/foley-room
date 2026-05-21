// Foley Room v2 — reusable UI parts.
// All depend on shared.jsx (PROMPT_PRESETS, generateVariations, fmtTime).
// Composition lives in foley.jsx.

// ─────────────────────────────────────────────────────────────────────────────
// Waveform renderers
// ─────────────────────────────────────────────────────────────────────────────

function FoleyWave({ samples, color = 'var(--foley-ink)' }) {
  if (!samples || !samples.length) return null;
  const W = 1000, H = 100, mid = H / 2;
  const step = W / samples.length;
  let top = `M 0 ${mid}`;
  let bot = '';
  for (let i = 0; i < samples.length; i++) {
    const x = i * step;
    const amp = Math.abs(samples[i]) * (mid - 4);
    top += ` L ${x.toFixed(1)} ${(mid - amp).toFixed(1)}`;
    bot = ` L ${x.toFixed(1)} ${(mid + amp).toFixed(1)}` + bot;
  }
  top += ` L ${W} ${mid}` + bot + ' Z';
  return (
    <svg className="foley-wave-svg" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
      <line x1="0" y1={mid} x2={W} y2={mid} stroke="var(--foley-rule)" strokeWidth="0.5" />
      <path d={top} fill={color} opacity="0.92" />
    </svg>
  );
}

function FoleyMini({ samples, color = 'var(--foley-ink)' }) {
  if (!samples) return null;
  const W = 1000, H = 36, mid = H / 2;
  const step = W / samples.length;
  let path = '';
  for (let i = 0; i < samples.length; i++) {
    const x = i * step;
    const amp = Math.abs(samples[i]) * (mid - 1);
    path += `M ${x.toFixed(1)} ${(mid - amp).toFixed(1)} L ${x.toFixed(1)} ${(mid + amp).toFixed(1)} `;
  }
  return (
    <svg className="foley-wave-svg" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
      <path d={path} stroke={color} strokeWidth="1" strokeLinecap="round" fill="none" opacity="0.85" />
    </svg>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Film-reel rotary dial — drag around the arc to set duration 1..30s.
// ─────────────────────────────────────────────────────────────────────────────

function FoleyDial({ value, min = 1, max = 30, onChange }) {
  const r = 64;
  const cx = 74, cy = 74;
  const startAngle = -210;
  const endAngle = 30;
  const sweep = endAngle - startAngle;
  const angle = startAngle + ((value - min) / (max - min)) * sweep;
  const rad = (angle * Math.PI) / 180;
  const hx = cx + r * Math.cos(rad);
  const hy = cy + r * Math.sin(rad);
  const arcPath = (a0, a1) => {
    const r0 = (a0 * Math.PI) / 180;
    const r1 = (a1 * Math.PI) / 180;
    const large = a1 - a0 > 180 ? 1 : 0;
    return `M ${cx + r * Math.cos(r0)} ${cy + r * Math.sin(r0)} A ${r} ${r} 0 ${large} 1 ${cx + r * Math.cos(r1)} ${cy + r * Math.sin(r1)}`;
  };

  const ref = React.useRef(null);
  const onPointer = React.useCallback((e) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = e.clientX - rect.left - cx * (rect.width / 148);
    const y = e.clientY - rect.top - cy * (rect.height / 148);
    let a = (Math.atan2(y, x) * 180) / Math.PI;
    while (a < startAngle - 30) a += 360;
    while (a > endAngle + 30) a -= 360;
    const clamped = Math.max(startAngle, Math.min(endAngle, a));
    const v = min + ((clamped - startAngle) / sweep) * (max - min);
    onChange(Math.round(v * 2) / 2);
  }, [onChange, min, max]);
  const onDown = (e) => {
    e.preventDefault();
    onPointer(e);
    const up = () => {
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', onPointer);
    window.addEventListener('pointerup', up);
  };

  const ticks = [];
  for (let i = min; i <= max; i++) {
    const t = startAngle + ((i - min) / (max - min)) * sweep;
    const tr = (t * Math.PI) / 180;
    const innerR = i % 5 === 0 ? r - 9 : r - 5;
    ticks.push(<line key={i}
      x1={cx + innerR * Math.cos(tr)} y1={cy + innerR * Math.sin(tr)}
      x2={cx + (r - 1) * Math.cos(tr)} y2={cy + (r - 1) * Math.sin(tr)}
      stroke="var(--foley-muted)" strokeWidth={i % 5 === 0 ? 1.2 : 0.6} />);
  }
  const labels = [];
  for (const i of [1, 5, 10, 15, 20, 25, 30]) {
    const t = startAngle + ((i - min) / (max - min)) * sweep;
    const tr = (t * Math.PI) / 180;
    const lr = r - 18;
    labels.push(
      <text key={i} x={cx + lr * Math.cos(tr)} y={cy + lr * Math.sin(tr) + 3}
            textAnchor="middle" fontSize="7" fontFamily="var(--foley-mono)" fill="var(--foley-muted)">
        {i}
      </text>
    );
  }
  return (
    <div className="foley-dial">
      <svg ref={ref} className="foley-dial-svg" viewBox="0 0 148 148" onPointerDown={onDown}>
        <circle cx={cx} cy={cy} r={r + 8} fill="var(--foley-ink)" />
        <circle cx={cx} cy={cy} r={r + 4} fill="#3a3024" />
        <circle cx={cx} cy={cy} r={r} fill="var(--foley-paper)" />
        <path d={arcPath(startAngle, endAngle)} stroke="var(--foley-paper-2)" strokeWidth="4" fill="none" />
        <path d={arcPath(startAngle, angle)} stroke="var(--foley-accent)" strokeWidth="4" fill="none" strokeLinecap="round" />
        {ticks}{labels}
        <circle cx={hx} cy={hy} r="6" fill="var(--foley-ink)" />
        <circle cx={hx} cy={hy} r="3" fill="#e9c66f" />
        <circle cx={cx} cy={cy} r="3" fill="var(--foley-ink)" />
        <text x={cx} y={cy + 28} textAnchor="middle" fontFamily="var(--foley-display)"
              fontStyle="italic" fontSize="18" fill="var(--foley-ink)">{value.toFixed(1)}″</text>
      </svg>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Card catalog (left rail)
// ─────────────────────────────────────────────────────────────────────────────

function FoleyCatalog({ search, setSearch, applyPreset, activePresetId }) {
  const filtered = (items) => !search ? items
    : items.filter((it) => it.text.toLowerCase().includes(search.toLowerCase()));
  return (
    <div className="foley-catalog">
      <div className="foley-cat-h">
        <div className="ti">Card catalog</div>
        <div className="num">{PROMPT_PRESETS.reduce((a, c) => a + c.items.length, 0)} cards</div>
      </div>
      <div className="foley-cat-search">
        <input value={search} onChange={(e) => setSearch(e.target.value)}
               placeholder="rummage through the drawer…" />
      </div>
      <div className="foley-cat-list">
        {PROMPT_PRESETS.map((cat) => {
          const items = filtered(cat.items);
          if (!items.length) return null;
          return (
            <div className="foley-cat-section" key={cat.category}>
              <div className="foley-cat-section-h">
                <span>· {cat.category} ·</span><span>{items.length}</span>
              </div>
              {items.map((it, i) => {
                const key = `${cat.category}-${i}`;
                return (
                  <div key={key}
                       className={`foley-card ${activePresetId === key ? 'active' : ''}`}
                       onClick={() => applyPreset(it, key)}>
                    <div className="text">{it.text}</div>
                    <div className="meta">
                      <span>#{cat.tag}</span><span>{it.dur}s</span>
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Recipe card — prompt + modifiers + dial + record button
// ─────────────────────────────────────────────────────────────────────────────

const FOLEY_MODS = [
  { key: 'mic', label: 'mic', opts: ['close', 'medium', 'distant'] },
  { key: 'space', label: 'space', opts: ['dry', 'room', 'cathedral'] },
  { key: 'mood', label: 'mood', opts: ['intimate', 'urgent', 'serene'] },
];

function FoleyRecipe({ flow, mods, setMods }) {
  const busy = flow.status === 'generating';
  return (
    <div className="foley-recipe">
      <div className="foley-tape" />
      <div className="foley-tape right" />
      <div className="foley-recipe-h">
        <div className="ti">recipe · take {String(flow.active?.take || 1).padStart(2,'0')}</div>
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
                  <span key={o}
                        className={`foley-mod-opt ${mods[m.key] === o ? 'on' : ''}`}
                        onClick={() => setMods((x) => ({...x, [m.key]: x[m.key] === o ? null : o}))}>
                    {o}
                  </span>
                ))}
              </div>
            </div>
          ))}
          <div className="foley-mod-line">
            <span className="foley-mod-key">variants</span>
            <div className="foley-mod-options">
              {[1,2,3,4,5,6].map((n) => (
                <span key={n}
                      className={`foley-mod-opt ${flow.variationCount === n ? 'on' : ''}`}
                      onClick={() => flow.setVariationCount(n)}>{n}</span>
              ))}
            </div>
          </div>
        </div>
        <FoleyDial value={flow.duration} onChange={flow.setDuration} />
        <button className={`foley-record ${busy ? 'busy' : ''}`}
                onClick={() => flow.generate()} disabled={busy}>
          {busy ? <span>REC…</span> : <><span className="dot" /><span>RECORD</span></>}
        </button>
      </div>
      {busy && (
        <div className="foley-progress">
          <div className="bar" style={{width:`${flow.progress*100}%`}} />
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Waveform card — display + region select → inpaint
// ─────────────────────────────────────────────────────────────────────────────

function FoleyWaveCard({ flow, playhead, region, setRegion }) {
  const bodyRef = React.useRef(null);
  const dragRef = React.useRef(null);

  const fracFromEvent = (e) => {
    const r = bodyRef.current.getBoundingClientRect();
    return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
  };

  const onDown = (e) => {
    if (flow.status === 'generating') return;
    e.preventDefault();
    const f = fracFromEvent(e);
    dragRef.current = { startF: f };
    setRegion({ start: f, end: f, active: false });
    const move = (ev) => {
      const f2 = fracFromEvent(ev);
      const s = Math.min(dragRef.current.startF, f2);
      const eF = Math.max(dragRef.current.startF, f2);
      setRegion({ start: s, end: eF, active: false });
    };
    const up = (ev) => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      const f2 = fracFromEvent(ev);
      if (Math.abs(f2 - dragRef.current.startF) < 0.005) {
        // tiny drag = treat as click → seek (clear region)
        setRegion(null);
      } else {
        const s = Math.min(dragRef.current.startF, f2);
        const eF = Math.max(dragRef.current.startF, f2);
        setRegion({ start: s, end: eF, active: true });
      }
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

  const inpaintHere = () => {
    if (!region) return;
    flow.inpaintRegion(region.start, region.end);
    setRegion(null);
  };

  return (
    <div className="foley-wave-card">
      <div className="foley-wave-h">
        <span className="now">▸ NOW HEARING</span>
        <span>take {String(flow.active?.take || 1).padStart(2,'0')}</span>
        <span className="right foley-mono">
          seed · {flow.active?.seed?.toString(16).slice(0,6)} · 44.1k · stereo
          {region && (
            <> · <span style={{color:'var(--foley-accent)'}}>region {fmtTime(region.start * flow.duration)}–{fmtTime(region.end * flow.duration)}</span></>
          )}
        </span>
      </div>
      <div className="foley-wave-body" ref={bodyRef} onPointerDown={onDown}>
        <FoleyWave samples={flow.active?.samples || []} />
        {region && (
          <>
            <div className="foley-region"
                 style={{ left: `${region.start*100}%`, width: `${(region.end-region.start)*100}%` }}>
            </div>
            {region.active && (
              <div className="foley-region-chip"
                   style={{ left: `${region.start*100}%` }}
                   onClick={inpaintHere}>
                ↺ regenerate region
                <button onClick={(e) => { e.stopPropagation(); setRegion(null); }}>×</button>
              </div>
            )}
          </>
        )}
        <div className="foley-wave-head" style={{ left: `${playhead * 100}%` }} />
      </div>
      <div className="foley-wave-ruler">
        <span>0:00</span>
        <span>{fmtTime(flow.duration / 4)}</span>
        <span>{fmtTime(flow.duration / 2)}</span>
        <span>{fmtTime(flow.duration * 3/4)}</span>
        <span>{fmtTime(flow.duration)}</span>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Corkboard — takes with tags, pin/favorite, "add to scene"
// ─────────────────────────────────────────────────────────────────────────────

function FoleyTakeCard({ v, isActive, isPinned, tags, onSelect, onPin, onAddToScene, onAddTag, onRemoveTag, prompt }) {
  const [adding, setAdding] = React.useState(false);
  const [draft, setDraft] = React.useState('');
  const submit = () => {
    const cleaned = draft.trim().replace(/^#/, '');
    if (cleaned) onAddTag(cleaned);
    setDraft('');
    setAdding(false);
  };
  return (
    <div className={`foley-take ${isActive ? 'active' : ''} ${isPinned ? 'pinned' : ''}`}
         onClick={onSelect}>
      <div className="foley-pin" />
      <div className="h">
        <span className="lbl">Take {String(v.take).padStart(2,'0')}</span>
        <span className="dur">{v.duration.toFixed(1)}s · {(v.seed % 999).toString().padStart(3,'0')}</span>
      </div>
      <div className="mini"><FoleyMini samples={v.samples} /></div>
      <div className="footrow">
        <div className="tags">
          {tags.map((t) => (
            <span key={t} className="foley-tag-pill x"
                  onClick={(e) => { e.stopPropagation(); onRemoveTag(t); }}>
              #{t}
            </span>
          ))}
          {adding ? (
            <div className="foley-tag-input" onClick={(e) => e.stopPropagation()}>
              <input autoFocus value={draft}
                     onChange={(e) => setDraft(e.target.value)}
                     onKeyDown={(e) => {
                       if (e.key === 'Enter') submit();
                       if (e.key === 'Escape') { setAdding(false); setDraft(''); }
                     }}
                     onBlur={submit}
                     placeholder="tag…" />
            </div>
          ) : (
            <button className="foley-tag-add"
                    onClick={(e) => { e.stopPropagation(); setAdding(true); }}>+ tag</button>
          )}
        </div>
        <div className="foley-take-actions" onClick={(e) => e.stopPropagation()}>
          <button title="pin" className={isPinned ? 'on' : ''} onClick={onPin}>
            {isPinned ? '★' : '☆'}
          </button>
          <button title="add to scene" onClick={onAddToScene}>＋</button>
        </div>
      </div>
    </div>
  );
}

function FoleyCorkboard({ flow, pinned, setPinned, takeTags, setTakeTags, onAddToScene }) {
  const setActive = (id) => flow.setActiveId(id);
  const togglePin = (id) => setPinned((s) => {
    const next = new Set(s);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    return next;
  });
  const addTag = (id, tag) => setTakeTags((m) => ({ ...m, [id]: [...(m[id] || []), tag] }));
  const removeTag = (id, tag) => setTakeTags((m) => ({ ...m, [id]: (m[id] || []).filter((t) => t !== tag) }));

  // pinned first
  const sorted = [...flow.variations].sort((a, b) => {
    const ap = pinned.has(a.id), bp = pinned.has(b.id);
    if (ap !== bp) return ap ? -1 : 1;
    return a.take - b.take;
  });

  return (
    <div className="foley-cork">
      {sorted.map((v) => (
        <FoleyTakeCard key={v.id} v={v}
          prompt={flow.prompt}
          isActive={v.id === flow.activeId}
          isPinned={pinned.has(v.id)}
          tags={takeTags[v.id] || []}
          onSelect={() => setActive(v.id)}
          onPin={() => togglePin(v.id)}
          onAddToScene={() => onAddToScene(v)}
          onAddTag={(t) => addTag(v.id, t)}
          onRemoveTag={(t) => removeTag(v.id, t)}
        />
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Logbook — handwritten session log
// ─────────────────────────────────────────────────────────────────────────────

const LOG_GLYPHS = ['※', '✻', '✶', '✱', '◈', '✿', '✦'];

function FoleyLogbook({ entries, onRecall }) {
  const fmt = (ts) => {
    const mins = Math.max(0, Math.round((Date.now() - ts) / 60000));
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    if (mins < 60 * 24) return `${Math.round(mins/60)}h ago`;
    return `${Math.round(mins/(60*24))}d ago`;
  };
  return (
    <div className="foley-log">
      <h3 className="foley-log-h">
        Logbook
        <span className="sub">· session of {new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' }).toLowerCase()}</span>
      </h3>
      {entries.map((h, i) => (
        <div key={i} className="foley-log-entry" onClick={() => onRecall(h)}>
          <span className="foley-log-time">{fmt(h.ts)}</span>
          <div className="foley-log-body">
            <div className="foley-log-prompt">
              <span className="foley-log-glyph">{LOG_GLYPHS[i % LOG_GLYPHS.length]} </span>
              {h.prompt}
            </div>
            <div className="foley-log-meta">{h.duration.toFixed(1)}s · {h.n ?? 4} takes</div>
          </div>
        </div>
      ))}
      {entries.length === 0 && (
        <div style={{color:'var(--foley-muted)',fontStyle:'italic',fontFamily:'var(--foley-serif)',padding:'12px 0'}}>
          nothing recorded yet today.
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Scene strip — multi-lane timeline for layered SFX clips
// ─────────────────────────────────────────────────────────────────────────────

const LANES = 3;
const SCENE_DUR_MIN = 8;

function sceneLength(clips) {
  return Math.max(SCENE_DUR_MIN, ...clips.map((c) => c.start + c.duration));
}

function FoleySceneStrip({ clips, setClips, sceneDur, playhead, setPlayhead, playing, setPlaying, onExportClick, exportOpen, setExportOpen }) {
  const rulerRef = React.useRef(null);

  // Drag a clip horizontally within or across lanes
  const onClipDown = (clip, e) => {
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
    const move = (ev) => {
      const dxSec = (ev.clientX - startX) / pxPerSec;
      const dyLanes = Math.round((ev.clientY - startY) / laneH);
      const newStart = Math.max(0, Math.round((startStart + dxSec) * 10) / 10);
      const newLane = Math.max(0, Math.min(LANES - 1, startLane + dyLanes));
      setClips((cs) => cs.map((c) => c.id === clip.id ? { ...c, start: newStart, lane: newLane } : c));
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

  const totalDur = sceneDur;
  const ruler = [];
  const tickEvery = totalDur > 16 ? 4 : 2;
  for (let s = 0; s <= totalDur; s += tickEvery) {
    ruler.push(<span key={s}>{fmtTime(s)}</span>);
  }

  const onRulerClick = (e) => {
    const r = rulerRef.current.getBoundingClientRect();
    const f = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    setPlayhead(f);
  };

  return (
    <div className="foley-scene">
      <div className="foley-scene-head">
        <button className={`foley-play ${playing ? 'playing' : ''}`}
                onClick={() => setPlaying((p) => !p)}>
          {playing
            ? <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>
            : <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>}
        </button>
        <div className="ti">scene</div>
        <div className="sub">· {clips.length} clip{clips.length === 1 ? '' : 's'} across {LANES} layers</div>
        <div className="playhead-time">
          {fmtTime(playhead * totalDur)} <span style={{color:'#7a6f5c'}}>/ {fmtTime(totalDur)}</span>
        </div>
        <div className="r">
          <span className="foley-frame">FRAME <b>{String(Math.floor(playhead * totalDur * 24)).padStart(4,'0')}</b> / {String(Math.floor(totalDur * 24)).padStart(4,'0')}</span>
          <div className="foley-export-wrap">
            <button className="foley-export-btn" onClick={() => setExportOpen((o) => !o)}>
              print scene ⏷
            </button>
            {exportOpen && (
              <div className="foley-export-modal" onMouseLeave={() => setExportOpen(false)}>
                <div className="h">export scene as…</div>
                <button>WAV · 24-bit stereo mix<span className="x">⌘E</span></button>
                <button>WAV · 16-bit mono mix<span className="x"></span></button>
                <button>MP3 · 320 kbps mix<span className="x"></span></button>
                <button>Stems · one WAV per layer<span className="x">⌥⌘E</span></button>
                <button>Send mix to Resolve<span className="x"></span></button>
                <button>Copy link to scene<span className="x"></span></button>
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
                <div key={c.id}
                     className="foley-clip"
                     style={{
                       left: `${leftPct}%`,
                       width: `calc(${widthPct}% - 2px)`,
                       top: `calc(${topPct}% + 4px)`,
                       height: `calc(${heightPct}% - 8px)`,
                     }}
                     onPointerDown={(e) => onClipDown(c, e)}>
                  <div className="lbl">
                    <b>Take {String(c.take).padStart(2,'0')}</b>
                    <span>{c.duration.toFixed(1)}s · {c.start.toFixed(1)}s</span>
                  </div>
                  <div className="mini"><FoleyMini samples={c.samples} color="var(--foley-ink)" /></div>
                  <button className="x" onClick={(e) => {
                    e.stopPropagation();
                    setClips((cs) => cs.filter((x) => x.id !== c.id));
                  }}>×</button>
                </div>
              );
            })}
            <div className="foley-scene-playhead" style={{ left: `${playhead * 100}%` }} />
            {clips.length === 0 && (
              <div style={{position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center'}}>
                <span className="foley-scene-empty">add takes from the corkboard — they layer here</span>
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="foley-cells" />
    </div>
  );
}

window.FoleyWave = FoleyWave;
window.FoleyMini = FoleyMini;
window.FoleyDial = FoleyDial;
window.FoleyCatalog = FoleyCatalog;
window.FoleyRecipe = FoleyRecipe;
window.FoleyWaveCard = FoleyWaveCard;
window.FoleyCorkboard = FoleyCorkboard;
window.FoleyLogbook = FoleyLogbook;
window.FoleySceneStrip = FoleySceneStrip;
window.sceneLength = sceneLength;
