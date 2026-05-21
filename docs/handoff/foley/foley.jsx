// Foley Room v2 — main App composition.
// Owns: layout, tweak defaults & wiring, top-level state (mods, playhead,
// scene clips, pinned takes, tags, right-rail tab, export menu), and the
// Tweaks panel.

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "accent": "#b3261e",
  "paperTint": "cream",
  "fontFamily": "newsreader",
  "density": "cozy"
}/*EDITMODE-END*/;

// Map tweak.fontFamily key → CSS stack pair (serif body + display)
const FONT_PRESETS = {
  newsreader: {
    serif: "'Newsreader','Iowan Old Style',Georgia,serif",
    display: "'Instrument Serif','Newsreader',serif",
    label: 'Newsreader · Instrument',
  },
  lora: {
    serif: "'Lora',Georgia,serif",
    display: "'Lora',Georgia,serif",
    label: 'Lora',
  },
  fraunces: {
    serif: "'Fraunces',Georgia,serif",
    display: "'Fraunces',Georgia,serif",
    label: 'Fraunces',
  },
  geist: {
    serif: "'Geist',-apple-system,sans-serif",
    display: "'Geist',-apple-system,sans-serif",
    label: 'Geist (sans)',
  },
};

const ACCENT_OPTIONS = [
  '#b3261e', // blood red
  '#6b6a3a', // olive
  '#1f5e8a', // deep teal
  '#1a1612', // ink
  '#a8431a', // burnt orange
];

const PAPER_TINTS = ['cream', 'white', 'dusk', 'sage'];

function FoleyApp() {
  // Inject CSS once
  React.useEffect(() => {
    if (document.getElementById('foley-css')) return;
    const s = document.createElement('style');
    s.id = 'foley-css';
    s.textContent = window.foleyCss;
    document.head.appendChild(s);
  }, []);

  // Tweaks (color/typography/density/tint)
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);

  // The shared generation hook
  const flow = window.useGenerationFlow(
    'crumpling a piece of newspaper close to mic',
    4,
    4,
  );

  const [mods, setMods] = React.useState({ mic: 'close', space: 'dry', mood: 'intimate' });
  const [search, setSearch] = React.useState('');
  const [activePresetId, setActivePresetId] = React.useState(null);

  // Playhead — drives the scene strip; the waveform card uses its own slice.
  const [playhead, setPlayhead] = React.useState(0);
  const [playing, setPlaying] = React.useState(false);
  const [region, setRegion] = React.useState(null); // {start, end, active}

  // Corkboard state
  const [pinned, setPinned] = React.useState(() => new Set());
  const [takeTags, setTakeTags] = React.useState(() => ({}));
  const [rightTab, setRightTab] = React.useState('cork'); // 'cork' | 'log'

  // Scene strip state
  const [clips, setClips] = React.useState(() => [
    // Seed with one clip from the initial take so the strip isn't empty
  ]);
  const [exportOpen, setExportOpen] = React.useState(false);

  // Seed one default clip from the initial active take, once
  React.useEffect(() => {
    if (clips.length === 0 && flow.active) {
      setClips([{
        id: 'c-seed-' + flow.active.id,
        take: flow.active.take,
        samples: flow.active.samples,
        start: 0,
        duration: flow.duration,
        lane: 0,
      }]);
    }
  }, []); // eslint-disable-line

  const sceneDur = React.useMemo(() => Math.max(8, sceneLength(clips)), [clips]);

  // Scene playhead animation
  React.useEffect(() => {
    if (!playing) return;
    let raf, last = performance.now();
    const tick = (now) => {
      const dt = (now - last) / 1000; last = now;
      setPlayhead((p) => {
        const n = p + dt / sceneDur;
        if (n >= 1) { setPlaying(false); return 1; }
        return n;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, sceneDur]);

  // Reset region when active take changes
  React.useEffect(() => { setRegion(null); }, [flow.activeId]);

  const applyPreset = (preset, key) => {
    flow.setPrompt(preset.text);
    flow.setDuration(preset.dur);
    setActivePresetId(key);
  };

  const onAddToScene = (v) => {
    // Append to L1 at the end of all L1 clips
    const lane = 0;
    const onLane = clips.filter((c) => c.lane === lane);
    const start = onLane.reduce((m, c) => Math.max(m, c.start + c.duration), 0);
    const id = 'c-' + v.id + '-' + Date.now();
    setClips((cs) => [...cs, { id, take: v.take, samples: v.samples, duration: v.duration, start, lane }]);
  };

  const onRecallEntry = (h) => {
    flow.setPrompt(h.prompt);
    flow.setDuration(h.duration);
  };

  // Apply tweaks to the root via data-attrs + style vars
  const rootStyle = React.useMemo(() => {
    const fp = FONT_PRESETS[t.fontFamily] || FONT_PRESETS.newsreader;
    const onAccent = isLight(t.accent) ? '#1a1612' : '#fff';
    return {
      '--foley-accent': t.accent,
      '--foley-on-accent': onAccent,
      '--foley-serif': fp.serif,
      '--foley-display': fp.display,
    };
  }, [t.accent, t.fontFamily]);

  const enrichedHistory = flow.history.map((h) => ({ ...h, n: flow.variationCount }));

  return (
    <div className="foley" data-tint={t.paperTint} data-density={t.density} style={rootStyle}>
      {/* TOP BAR */}
      <div className="foley-topbar">
        <div className="foley-brand">Foley <b>Room</b></div>
        <span className="foley-tag">a sound effects bench</span>
        <div className="foley-tabs">
          <button className="foley-tab on">workbench</button>
          <button className="foley-tab" title="not in this prototype">scenes</button>
          <button className="foley-tab" title="not in this prototype">library</button>
        </div>
        <div className="foley-top-right">
          <span><span className="engine-dot" />engine ready · sa3-small-sfx</span>
          <span className="session">session · <span style={{color:'#e9c66f'}}>rooftop chase v3</span></span>
          <span className="foley-avatar">a</span>
        </div>
      </div>

      {/* MAIN GRID */}
      <div className="foley-main">
        <FoleyCatalog search={search} setSearch={setSearch}
                      applyPreset={applyPreset} activePresetId={activePresetId} />

        <div className="foley-stage foley-paper-bg">
          <FoleyRecipe flow={flow} mods={mods} setMods={setMods} />
          <FoleyWaveCard flow={flow} playhead={playhead} region={region} setRegion={setRegion} />
        </div>

        <div className="foley-cork-wrap">
          <div className="foley-cork-tabs">
            <button className={`foley-cork-tab ${rightTab === 'cork' ? 'on' : ''}`}
                    onClick={() => setRightTab('cork')}>· cork board ·</button>
            <button className={`foley-cork-tab ${rightTab === 'log' ? 'on' : ''}`}
                    onClick={() => setRightTab('log')}>· logbook ·</button>
          </div>
          {rightTab === 'cork'
            ? <FoleyCorkboard flow={flow} pinned={pinned} setPinned={setPinned}
                              takeTags={takeTags} setTakeTags={setTakeTags}
                              onAddToScene={onAddToScene} />
            : <FoleyLogbook entries={enrichedHistory} onRecall={onRecallEntry} />}
        </div>
      </div>

      {/* SCENE STRIP */}
      <FoleySceneStrip
        clips={clips} setClips={setClips}
        sceneDur={sceneDur}
        playhead={playhead} setPlayhead={setPlayhead}
        playing={playing} setPlaying={setPlaying}
        exportOpen={exportOpen} setExportOpen={setExportOpen}
      />

      {/* TWEAKS */}
      <TweaksPanel title="Tweaks">
        <TweakSection label="Theme" />
        <TweakColor label="Accent" value={t.accent} options={ACCENT_OPTIONS}
                    onChange={(v) => setTweak('accent', v)} />
        <TweakRadio label="Paper" value={t.paperTint} options={PAPER_TINTS}
                    onChange={(v) => setTweak('paperTint', v)} />
        <TweakSection label="Typography" />
        <TweakSelect label="Font" value={t.fontFamily}
                     options={Object.keys(FONT_PRESETS).map((k) => ({ value: k, label: FONT_PRESETS[k].label }))}
                     onChange={(v) => setTweak('fontFamily', v)} />
        <TweakSection label="Density" />
        <TweakRadio label="Density" value={t.density} options={['compact', 'cozy', 'comfy']}
                    onChange={(v) => setTweak('density', v)} />
      </TweaksPanel>
    </div>
  );
}

// Simple sRGB luminance check — true if accent is light enough that on-accent
// text needs to be dark.
function isLight(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
  if (!m) return false;
  const v = parseInt(m[1], 16);
  const r = (v >> 16) & 255, g = (v >> 8) & 255, b = v & 255;
  return (r * 0.299 + g * 0.587 + b * 0.114) > 170;
}

ReactDOM.createRoot(document.getElementById('foley-root')).render(<FoleyApp />);
