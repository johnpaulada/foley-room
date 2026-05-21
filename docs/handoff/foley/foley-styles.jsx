// Foley Room v2 — CSS. Exported as a single string + injected at component
// mount (so the prototype is self-contained even when bundled).
//
// Tweakable surfaces are CSS custom properties on .foley (set by the App in
// response to the Tweaks panel):
//   --foley-accent       primary accent color (red default)
//   --foley-paper        paper / card background
//   --foley-paper-2      slightly stronger paper for emphasis
//   --foley-bg           page background (warmer/cooler/darker than paper)
//   --foley-cork         corkboard background
//   --foley-ink          primary text (ink)
//   --foley-muted        secondary text
//   --foley-rule         hairline rule color
//   --foley-serif        body serif font
//   --foley-display      display serif (italic headings, takes)
//   --foley-mono         label / metadata mono font
//   --foley-pad          density base padding in px
//   --foley-fs           density base font size in px
//   --foley-on-accent    text color used on accent fills

const foleyCss = `
.foley {
  --foley-accent:#b3261e;
  --foley-paper:#fbf6e7;
  --foley-paper-2:#f5eddc;
  --foley-bg:#ece3d0;
  --foley-cork:#b89265;
  --foley-ink:#1a1612;
  --foley-muted:#6b5d44;
  --foley-rule:#c9bb9c;
  --foley-serif:'Newsreader','Iowan Old Style',Georgia,serif;
  --foley-display:'Instrument Serif','Newsreader',serif;
  --foley-mono:'Geist Mono','JetBrains Mono','SF Mono',monospace;
  --foley-pad:20px;
  --foley-fs:14px;
  --foley-on-accent:#fff;
  position:relative; width:100%; height:100%; min-width:1180px; min-height:640px;
  background:var(--foley-bg); color:var(--foley-ink);
  font-family:var(--foley-serif); font-size:var(--foley-fs);
  display:flex; flex-direction:column; overflow:hidden;
}

/* paper tints (tweak: paperTint) */
.foley[data-tint="cream"]   { --foley-bg:#ece3d0; --foley-paper:#fbf6e7; --foley-paper-2:#f5eddc; --foley-cork:#b89265; --foley-rule:#c9bb9c; --foley-ink:#1a1612; --foley-muted:#6b5d44; }
.foley[data-tint="white"]   { --foley-bg:#ecebe5; --foley-paper:#ffffff; --foley-paper-2:#f4f2eb; --foley-cork:#a89b7c; --foley-rule:#d8d3c4; --foley-ink:#1a1612; --foley-muted:#75695a; }
.foley[data-tint="dusk"]    { --foley-bg:#26211b; --foley-paper:#2f2922; --foley-paper-2:#3a3329; --foley-cork:#46362a; --foley-rule:#473d31; --foley-ink:#f1e6cf; --foley-muted:#a99373; }
.foley[data-tint="sage"]    { --foley-bg:#dce0d0; --foley-paper:#eef0e2; --foley-paper-2:#e4e7d4; --foley-cork:#7e8a5d; --foley-rule:#b6bba1; --foley-ink:#1e2418; --foley-muted:#5d6448; }

/* density (tweak: density) */
.foley[data-density="compact"] { --foley-pad:14px; --foley-fs:13px; }
.foley[data-density="cozy"]    { --foley-pad:20px; --foley-fs:14px; }
.foley[data-density="comfy"]   { --foley-pad:26px; --foley-fs:15px; }

.foley *, .foley *::before, .foley *::after { box-sizing:border-box; }
.foley *::-webkit-scrollbar { width:8px; height:8px; }
.foley *::-webkit-scrollbar-thumb { background:var(--foley-rule); border-radius:4px; }
.foley *::-webkit-scrollbar-track { background:transparent; }
.foley button, .foley input, .foley textarea { font: inherit; color: inherit; }
.foley a { color:inherit; }
.foley-mono { font-family:var(--foley-mono); }
.foley-display { font-family:var(--foley-display); font-style:italic; }

/* ──────────────────────────────────────────── TOP BAR */
.foley-topbar { flex:0 0 auto; display:flex; align-items:center; padding:14px 24px; gap:18px;
  background:var(--foley-ink); color:#f3ead4; border-bottom:3px double var(--foley-accent);
  white-space:nowrap; }
.foley-brand { font-family:var(--foley-display); font-size:28px; font-style:italic;
  letter-spacing:0.01em; white-space:nowrap; flex-shrink:0; }
.foley-brand b { font-style:normal; color:#e9c66f; font-weight:400; }
.foley-tag { font-family:var(--foley-mono); font-size:10px; letter-spacing:0.18em; color:#bdaf91;
  text-transform:uppercase; padding:3px 8px; border:1px solid #4a4035; border-radius:2px;
  white-space:nowrap; flex-shrink:0; }
.foley-tabs { display:flex; gap:2px; margin-left:14px; flex-shrink:0; }
.foley-tab { background:transparent; border:none; color:#bdaf91; padding:6px 12px; cursor:pointer;
  font-family:var(--foley-mono); font-size:11px; letter-spacing:0.14em; text-transform:uppercase;
  border-bottom:2px solid transparent; }
.foley-tab.on { color:#f3ead4; border-bottom-color:#e9c66f; }
.foley-tab:hover { color:#f3ead4; }
.foley-top-right { margin-left:auto; display:flex; gap:18px; align-items:center;
  font-family:var(--foley-mono); font-size:11px; color:#bdaf91; flex-shrink:0;
  white-space:nowrap; }
.foley-top-right > * { white-space:nowrap; flex-shrink:0; }
.foley-top-right .session { color:#f3ead4; }
.foley-top-right .engine-dot { display:inline-block; width:6px; height:6px; border-radius:50%;
  background:#7bd28a; box-shadow:0 0 4px #7bd28a; margin-right:6px; vertical-align:1px; }
.foley-avatar { width:26px; height:26px; border-radius:50%; background:#e9c66f; color:#1a1612;
  display:flex; align-items:center; justify-content:center; font-family:var(--foley-display);
  font-style:italic; font-size:14px; }

/* ──────────────────────────────────────────── MAIN GRID */
.foley-main { flex:1; display:grid;
  grid-template-columns: 260px minmax(0,1fr) 380px;
  min-height:0; overflow:hidden; }

/* paper texture for stage / catalog / corkboard */
.foley-paper-bg {
  background-color:var(--foley-paper-2);
  background-image:
    radial-gradient(circle at 20% 30%, rgba(190,170,130,0.08) 0%, transparent 40%),
    radial-gradient(circle at 80% 70%, rgba(190,170,130,0.06) 0%, transparent 50%),
    repeating-linear-gradient(0deg, rgba(0,0,0,0.012) 0, rgba(0,0,0,0.012) 1px, transparent 1px, transparent 3px);
}
.foley[data-tint="dusk"] .foley-paper-bg {
  background-image:
    radial-gradient(circle at 20% 30%, rgba(255,220,180,0.04) 0%, transparent 40%),
    radial-gradient(circle at 80% 70%, rgba(255,220,180,0.03) 0%, transparent 50%);
}

/* ──────────────────────────────────────────── CATALOG (left) */
.foley-catalog { border-right:1px solid var(--foley-rule); display:flex; flex-direction:column;
  overflow:hidden; background:var(--foley-paper-2); }
.foley-cat-h { padding:14px 18px 8px; display:flex; align-items:baseline; justify-content:space-between; }
.foley-cat-h .ti { font-family:var(--foley-display); font-size:20px; font-style:italic; }
.foley-cat-h .num { font-family:var(--foley-mono); font-size:10px; color:var(--foley-muted); }
.foley-cat-search { margin:0 16px 10px; }
.foley-cat-search input { width:100%; background:transparent; border:none;
  border-bottom:1px solid var(--foley-ink); padding:6px 4px;
  font-family:var(--foley-serif); font-size:13px; outline:none; font-style:italic; color:var(--foley-ink); }
.foley-cat-search input::placeholder { color:var(--foley-muted); opacity:0.7; }
.foley-cat-list { flex:1; overflow-y:auto; padding:4px 12px 16px; display:flex; flex-direction:column; gap:6px; }
.foley-cat-section { display:flex; flex-direction:column; gap:5px; margin-top:8px; }
.foley-cat-section-h { font-family:var(--foley-mono); font-size:9px; letter-spacing:0.2em;
  color:var(--foley-muted); padding:4px 4px; text-transform:uppercase;
  display:flex; justify-content:space-between; }
.foley-card { background:var(--foley-paper); border:1px solid var(--foley-rule); border-radius:2px;
  padding:8px 10px; cursor:pointer; transition: transform .1s, box-shadow .12s; position:relative;
  box-shadow: 1px 1px 0 rgba(0,0,0,0.04); }
.foley-card:hover { transform: translate(-1px,-1px); box-shadow: 3px 3px 0 rgba(0,0,0,0.06); }
.foley-card.active { background:var(--foley-paper); border-color:var(--foley-ink);
  box-shadow: 3px 3px 0 var(--foley-accent); }
.foley-card .text { font-size:12.5px; line-height:1.35; color:var(--foley-ink); }
.foley-card .meta { display:flex; justify-content:space-between; margin-top:4px;
  font-family:var(--foley-mono); font-size:9.5px; color:var(--foley-muted); letter-spacing:0.04em; }

/* ──────────────────────────────────────────── STAGE (center) */
.foley-stage { padding:18px 22px 14px; display:flex; flex-direction:column; gap:12px;
  min-height:0; min-width:0; overflow-y:auto; }

/* RECIPE CARD */
.foley-recipe { background:var(--foley-paper); border:1px solid var(--foley-rule);
  border-radius:3px; padding:20px 24px; position:relative; flex:0 0 auto;
  box-shadow: 0 1px 0 rgba(0,0,0,0.04), 0 8px 24px -10px rgba(60,40,20,0.18);
  background-image: repeating-linear-gradient(0deg, transparent 0, transparent 27px,
    rgba(180,120,80,0.07) 27px, rgba(180,120,80,0.07) 28px); }
.foley[data-tint="dusk"] .foley-recipe {
  background-image: repeating-linear-gradient(0deg, transparent 0, transparent 27px,
    rgba(233,198,111,0.06) 27px, rgba(233,198,111,0.06) 28px); }
.foley-tape { position:absolute; width:64px; height:18px; background:rgba(220,210,160,0.55);
  border:1px solid rgba(0,0,0,0.04); top:-8px; left:24px; transform: rotate(-3deg);
  box-shadow: 0 1px 2px rgba(0,0,0,0.08); }
.foley-tape.right { left:auto; right:24px; transform: rotate(2deg); }
.foley-recipe-h { display:flex; align-items:baseline; justify-content:space-between; margin-bottom:14px; }
.foley-recipe-h .ti { font-family:var(--foley-mono); font-size:10px; letter-spacing:0.22em;
  color:var(--foley-muted); text-transform:uppercase; }
.foley-recipe-h .take { font-family:var(--foley-display); font-size:22px; color:var(--foley-accent); }
.foley-prompt-area { width:100%; background:transparent; border:none; outline:none; resize:none;
  font-family:var(--foley-serif); font-size:22px; line-height:1.35; color:var(--foley-ink);
  min-height:90px; padding:0; font-weight:400; }
.foley-prompt-area::placeholder { color:var(--foley-muted); font-style:italic; opacity:0.6; }
.foley-recipe-actions { display:flex; align-items:center; gap:18px; margin-top:16px; flex-wrap:nowrap; }
.foley-modifiers { flex:1; display:flex; flex-direction:column; gap:6px; }
.foley-mod-line { display:flex; align-items:baseline; gap:8px; font-size:11px; }
.foley-mod-key { font-family:var(--foley-mono); font-size:10px; letter-spacing:0.12em;
  color:var(--foley-muted); text-transform:uppercase; min-width:64px; }
.foley-mod-options { display:flex; gap:10px; flex-wrap:nowrap; }
.foley-mod-opt { font-family:var(--foley-serif); font-size:13px; cursor:pointer; padding:0 4px;
  border-bottom:1px dotted var(--foley-rule); color:var(--foley-muted); font-style:italic; }
.foley-mod-opt:hover { color:var(--foley-ink); border-bottom-color:var(--foley-ink); }
.foley-mod-opt.on { color:var(--foley-accent); border-bottom:1px solid var(--foley-accent); font-style:normal; }

/* Film-reel dial */
.foley-dial { width:148px; height:148px; flex:0 0 auto; }
.foley-dial-svg { width:100%; height:100%; cursor:pointer; touch-action:none; }

/* RECORD button */
.foley-record { width:96px; height:96px; border-radius:50%; border:5px solid var(--foley-ink);
  background:radial-gradient(circle at 35% 35%, color-mix(in srgb, var(--foley-accent) 100%, white 22%), var(--foley-accent));
  color:var(--foley-on-accent); font-family:var(--foley-mono); font-size:11px; letter-spacing:0.16em;
  cursor:pointer; box-shadow: 0 4px 0 var(--foley-ink), 0 6px 14px rgba(0,0,0,0.2);
  transition: transform .08s, box-shadow .08s, filter .12s; display:flex; align-items:center;
  justify-content:center; flex-direction:column; gap:2px; flex-shrink:0; }
.foley-record:hover { filter:brightness(1.05); }
.foley-record:active, .foley-record.busy {
  transform: translateY(3px); box-shadow: 0 1px 0 var(--foley-ink), 0 2px 6px rgba(0,0,0,0.18); }
.foley-record.busy { background:radial-gradient(circle at 35% 35%, #6b5d44, #3a3024);
  animation: foleyPulse 1.1s ease-in-out infinite; }
@keyframes foleyPulse { 0%,100% { filter:brightness(0.9) } 50% { filter:brightness(1.2) } }
.foley-record .dot { width:10px; height:10px; background:#fff; border-radius:50%; }
.foley-progress { height:2px; background:rgba(0,0,0,0.08); margin-top:10px; border-radius:2px; overflow:hidden; }
.foley-progress .bar { height:100%; background:var(--foley-accent); transition: width .12s; }

/* WAVEFORM CARD */
.foley-wave-card { background:var(--foley-paper); border:1px solid var(--foley-rule);
  border-radius:3px; padding:16px 20px; flex:1 1 220px; display:flex; flex-direction:column;
  gap:10px; min-height:220px; position:relative; overflow:hidden;
  box-shadow: 0 1px 0 rgba(0,0,0,0.04), 0 4px 16px -10px rgba(60,40,20,0.12); }
.foley-wave-h { display:flex; align-items:baseline; gap:10px; font-family:var(--foley-mono);
  font-size:10px; letter-spacing:0.18em; color:var(--foley-muted); text-transform:uppercase; }
.foley-wave-h .now { color:var(--foley-accent); }
.foley-wave-h .right { margin-left:auto; color:var(--foley-muted); letter-spacing:0.1em; }
.foley-wave-body { flex:1; position:relative; min-height:60px; cursor:crosshair; user-select:none; }
.foley-wave-svg { width:100%; height:100%; display:block; }
.foley-wave-head { position:absolute; top:0; bottom:0; width:1.5px; background:var(--foley-accent);
  pointer-events:none; }
.foley-region { position:absolute; top:0; bottom:0; background:rgba(233,198,111,0.32);
  border-left:1px dashed var(--foley-ink); border-right:1px dashed var(--foley-ink); pointer-events:none; }
.foley-region-chip { position:absolute; top:-32px; left:0; background:var(--foley-ink); color:#f3ead4;
  font-family:var(--foley-mono); font-size:10px; letter-spacing:0.12em; padding:5px 10px; border-radius:2px;
  display:flex; gap:8px; align-items:center; box-shadow:0 4px 12px rgba(0,0,0,0.2);
  pointer-events:auto; cursor:pointer; white-space:nowrap; }
.foley-region-chip:hover { background:var(--foley-accent); }
.foley-region-chip button { background:transparent; border:none; color:#bdaf91; cursor:pointer;
  padding:0 0 0 6px; font-size:12px; }
.foley-wave-ruler { display:flex; justify-content:space-between; padding:0 4px;
  font-family:var(--foley-mono); font-size:9px; color:var(--foley-muted); }

/* ──────────────────────────────────────────── CORKBOARD / LOGBOOK (right) */
.foley-cork-wrap { border-left:1px solid var(--foley-rule); display:flex; flex-direction:column;
  min-height:0; overflow:hidden; }
.foley-cork-tabs { display:flex; background:var(--foley-ink); }
.foley-cork-tab { flex:1; background:transparent; border:none; color:#bdaf91; padding:10px 12px;
  cursor:pointer; font-family:var(--foley-mono); font-size:10px; letter-spacing:0.18em;
  text-transform:uppercase; }
.foley-cork-tab.on { color:#f3ead4; background:rgba(255,255,255,0.05); }

/* corkboard panel */
.foley-cork { flex:1; padding:18px 16px; overflow-y:auto; position:relative;
  background-color:var(--foley-cork);
  background-image:
    radial-gradient(circle at 22% 18%, rgba(40,25,10,0.15) 0%, transparent 6%),
    radial-gradient(circle at 78% 38%, rgba(40,25,10,0.12) 0%, transparent 5%),
    radial-gradient(circle at 38% 72%, rgba(40,25,10,0.13) 0%, transparent 7%),
    radial-gradient(circle at 88% 88%, rgba(40,25,10,0.1)  0%, transparent 5%),
    radial-gradient(circle at 12% 90%, rgba(40,25,10,0.13) 0%, transparent 5%),
    repeating-linear-gradient(45deg, rgba(60,40,20,0.05) 0 1px, transparent 1px 4px),
    repeating-linear-gradient(-45deg, rgba(60,40,20,0.05) 0 1px, transparent 1px 4px);
  display:flex; flex-direction:column; gap:14px; }
.foley-cork-h { font-family:var(--foley-mono); font-size:10px; letter-spacing:0.2em;
  color:#3a2818; text-transform:uppercase; display:flex; justify-content:space-between;
  align-items:baseline; padding:0 6px; }
.foley-cork-h .ti { font-family:var(--foley-display); font-style:italic; font-size:20px;
  letter-spacing:0; text-transform:none; color:#f5e8c8; text-shadow:1px 1px 0 rgba(0,0,0,0.2); }

.foley-take { background:var(--foley-paper); border:1px solid var(--foley-rule); padding:10px 12px;
  cursor:pointer; position:relative; box-shadow: 2px 4px 6px rgba(0,0,0,0.2);
  transition: transform .12s, box-shadow .12s; }
.foley-take:nth-child(odd) { transform: rotate(-1.2deg); }
.foley-take:nth-child(even) { transform: rotate(1.4deg); }
.foley-take:hover { transform: rotate(0deg) scale(1.02); z-index:2; }
.foley-take.active { box-shadow: 2px 4px 6px rgba(0,0,0,0.2), 0 0 0 2px var(--foley-accent); }
.foley-take.pinned { box-shadow: 2px 4px 6px rgba(0,0,0,0.2), 0 0 0 2px #e9c66f; }
.foley-take.pinned.active { box-shadow: 2px 4px 6px rgba(0,0,0,0.2), 0 0 0 2px var(--foley-accent); }
.foley-pin { position:absolute; top:-7px; left:50%; transform:translateX(-50%); width:14px; height:14px;
  border-radius:50%; background:radial-gradient(circle at 35% 35%, #d83a30, #6a120a);
  box-shadow:0 2px 3px rgba(0,0,0,0.4); z-index:3; }
.foley-take.pinned .foley-pin { background:radial-gradient(circle at 35% 35%, #fff0a8, #b8870f); }
.foley-take .h { display:flex; justify-content:space-between; align-items:baseline; margin-bottom:6px; }
.foley-take .h .lbl { font-family:var(--foley-display); font-style:italic; font-size:18px;
  color:var(--foley-accent); }
.foley-take .h .dur { font-family:var(--foley-mono); font-size:10px; color:var(--foley-muted); }
.foley-take .mini { height:34px; }
.foley-take .footrow { display:flex; align-items:center; gap:6px; margin-top:8px; min-width:0; }
.foley-take .tags { flex:1; display:flex; flex-wrap:wrap; gap:4px; min-width:0; align-items:center; }
.foley-tag-pill { font-family:var(--foley-serif); font-size:11px; padding:1px 7px;
  background:#fbe8a7; color:#5a4a2a; border:1px solid #e0c478; border-radius:10px;
  font-style:italic; cursor:default; }
.foley-tag-pill.x { cursor:pointer; }
.foley-tag-pill.x:hover { background:#f8dc88; }
.foley-tag-add { font-family:var(--foley-mono); font-size:10px; color:var(--foley-muted);
  background:transparent; border:1px dashed var(--foley-rule); padding:1px 7px; border-radius:10px;
  cursor:pointer; white-space:nowrap; flex-shrink:0; }
.foley-tag-add:hover { color:var(--foley-ink); border-color:var(--foley-ink); }
.foley-take-actions { display:flex; gap:4px; flex-shrink:0; }
.foley-take-actions button { width:22px; height:22px; padding:0; border-radius:11px;
  background:transparent; border:1px solid transparent; cursor:pointer; color:var(--foley-muted);
  display:flex; align-items:center; justify-content:center; font-family:var(--foley-mono); font-size:11px; }
.foley-take-actions button:hover { background:rgba(0,0,0,0.06); color:var(--foley-ink); }
.foley-take-actions button.on { color:#b8870f; }
.foley-tag-input { display:flex; gap:4px; }
.foley-tag-input input { flex:1; font-family:var(--foley-serif); font-style:italic; font-size:11px;
  background:#fff; border:1px solid var(--foley-rule); border-radius:10px; padding:1px 7px; outline:none;
  color:var(--foley-ink); min-width:0; }
.foley-tag-input input:focus { border-color:var(--foley-accent); }

/* LOGBOOK panel */
.foley-log { flex:1; padding:20px 22px; overflow-y:auto; background:var(--foley-paper-2);
  background-image: repeating-linear-gradient(0deg, transparent 0, transparent 26px,
    rgba(80,150,200,0.15) 26px, rgba(80,150,200,0.15) 27px); }
.foley[data-tint="dusk"] .foley-log {
  background-image: repeating-linear-gradient(0deg, transparent 0, transparent 26px,
    rgba(150,200,230,0.12) 26px, rgba(150,200,230,0.12) 27px); }
.foley-log-h { font-family:var(--foley-display); font-style:italic; font-size:24px;
  margin:0 0 14px 0; padding-bottom:4px; border-bottom:1px solid var(--foley-ink); }
.foley-log-h .sub { font-family:var(--foley-mono); font-size:10px; letter-spacing:0.18em;
  color:var(--foley-muted); text-transform:uppercase; font-style:normal; margin-left:8px; }
.foley-log-entry { padding:6px 0 8px; border-bottom:1px dashed var(--foley-rule);
  cursor:pointer; display:flex; gap:10px; align-items:baseline; }
.foley-log-entry:hover { background:rgba(255,255,255,0.4); }
.foley-log-time { font-family:var(--foley-mono); font-size:10px; color:var(--foley-muted);
  min-width:60px; padding-top:2px; }
.foley-log-body { flex:1; }
.foley-log-prompt { font-family:var(--foley-serif); font-size:14px; line-height:1.35; color:var(--foley-ink); }
.foley-log-meta { font-family:var(--foley-mono); font-size:10px; color:var(--foley-muted);
  margin-top:2px; }
.foley-log-glyph { color:var(--foley-accent); font-family:var(--foley-display); font-style:italic; font-size:16px; }

/* ──────────────────────────────────────────── SCENE STRIP (bottom) */
.foley-scene { flex:0 0 auto; height:184px; background:var(--foley-ink);
  border-top:3px solid var(--foley-ink); color:#f3ead4; display:flex; flex-direction:column;
  background-image: linear-gradient(180deg, #2a221a, #1a1612); }
.foley-scene-head { display:flex; align-items:center; padding:8px 18px; gap:12px;
  border-bottom:1px solid rgba(255,255,255,0.06); white-space:nowrap; flex-wrap:nowrap; }
.foley-scene-head .ti { font-family:var(--foley-display); font-style:italic; font-size:18px;
  color:#f3ead4; white-space:nowrap; flex-shrink:0; }
.foley-scene-head .sub { font-family:var(--foley-mono); font-size:10px; letter-spacing:0.18em;
  color:#bdaf91; text-transform:uppercase; white-space:nowrap; flex-shrink:1; min-width:0;
  overflow:hidden; text-overflow:ellipsis; }
.foley-scene-head .r { margin-left:auto; display:flex; gap:10px; align-items:center; }

.foley-play { width:38px; height:38px; border-radius:50%; background:#e9c66f; border:none;
  color:#1a1612; cursor:pointer; display:flex; align-items:center; justify-content:center;
  flex-shrink:0; box-shadow:0 2px 8px rgba(0,0,0,0.3); }
.foley-play.playing { background:#fff; }
.foley-play.small { width:28px; height:28px; }
.foley-frame { font-family:var(--foley-mono); font-size:11px; color:#bdaf91; min-width:130px;
  font-variant-numeric:tabular-nums; }
.foley-frame b { color:#f3ead4; }
.foley-export-btn { background:var(--foley-accent); color:var(--foley-on-accent); border:none;
  padding:8px 16px; border-radius:2px; font-family:var(--foley-mono); font-size:11px;
  letter-spacing:0.14em; text-transform:uppercase; cursor:pointer; display:flex;
  align-items:center; gap:8px; }
.foley-export-btn:hover { filter:brightness(1.1); }
.foley-export-modal { position:absolute; right:0; bottom:calc(100% + 8px); background:var(--foley-paper);
  border:1px solid var(--foley-ink); padding:8px; min-width:240px; box-shadow:4px 4px 0 rgba(0,0,0,0.3);
  z-index:30; color:var(--foley-ink); }
.foley-export-modal .h { font-family:var(--foley-mono); font-size:10px; letter-spacing:0.18em;
  color:var(--foley-muted); padding:6px 10px; text-transform:uppercase; }
.foley-export-modal button { display:flex; justify-content:space-between; width:100%;
  padding:8px 10px; border:none; background:transparent; cursor:pointer;
  font-family:var(--foley-serif); font-size:13px; text-align:left; color:var(--foley-ink); }
.foley-export-modal button:hover { background:var(--foley-paper-2); }
.foley-export-modal button .x { font-family:var(--foley-mono); font-size:10px; color:var(--foley-muted); }
.foley-export-wrap { position:relative; }

.foley-scene-body { flex:1; display:flex; min-height:0; }
.foley-scene-ruler { flex:1; display:flex; flex-direction:column; padding:8px 18px 12px;
  position:relative; min-width:0; }
.foley-ruler-row { display:flex; justify-content:space-between; font-family:var(--foley-mono);
  font-size:9px; color:#7a6f5c; margin-bottom:4px; padding:0 2px; }
.foley-lanes { flex:1; display:flex; flex-direction:column; gap:4px; position:relative; }
.foley-lane { flex:1; background:rgba(255,255,255,0.03); border:1px dashed rgba(255,255,255,0.08);
  border-radius:2px; position:relative; min-height:32px; }
.foley-lane .lane-no { position:absolute; left:6px; top:50%; transform:translateY(-50%);
  font-family:var(--foley-mono); font-size:9px; color:rgba(255,255,255,0.12); letter-spacing:0.1em; }
.foley-clip { position:absolute; top:2px; bottom:2px; background:var(--foley-paper);
  border:1px solid var(--foley-ink); border-radius:2px; padding:3px 6px;
  display:flex; flex-direction:column; gap:2px; cursor:grab; overflow:hidden;
  box-shadow:0 2px 6px rgba(0,0,0,0.4); color:var(--foley-ink); }
.foley-clip.dragging { cursor:grabbing; z-index:4; }
.foley-clip .lbl { font-family:var(--foley-mono); font-size:9px; letter-spacing:0.06em;
  color:var(--foley-muted); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
  display:flex; justify-content:space-between; align-items:baseline; }
.foley-clip .lbl b { font-family:var(--foley-display); font-style:italic; font-size:13px;
  font-weight:400; color:var(--foley-accent); letter-spacing:0; }
.foley-clip .mini { flex:1; min-height:0; }
.foley-clip .x { position:absolute; top:1px; right:2px; width:14px; height:14px; border-radius:7px;
  background:transparent; border:none; color:var(--foley-muted); cursor:pointer;
  font-family:var(--foley-mono); font-size:10px; padding:0; opacity:0; }
.foley-clip:hover .x { opacity:1; }
.foley-clip .x:hover { background:var(--foley-accent); color:#fff; }
.foley-scene-head .playhead-time { font-family:var(--foley-mono); font-size:11px; color:#f3ead4; }
.foley-scene-playhead { position:absolute; top:0; bottom:0; width:1.5px; background:#e9c66f;
  pointer-events:none; box-shadow:0 0 6px rgba(233,198,111,0.6); }
.foley-scene-empty { font-family:var(--foley-display); font-style:italic; color:rgba(243,234,212,0.4);
  font-size:14px; }

/* film cells decoration along the bottom edge */
.foley-cells { height:14px; background-image: repeating-linear-gradient(90deg,
  #1a1612 0 18px, #f3ead4 18px 24px, #1a1612 24px 42px); border-top:1px solid #1a1612; }
`;

window.foleyCss = foleyCss;
