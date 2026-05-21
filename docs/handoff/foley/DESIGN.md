# Foley Room — Design System

A warm, tactile design language for a sound-effects generation tool.
The conceit is a **craftsperson's workshop**: paper recipe cards, film-reel
dials, scotch-tape on photo prints, takes pinned to a corkboard, a logbook
in the corner. Every screen should make the user feel like they're at a
workbench making sound, not querying an API.

This file documents the system. Implementation lives in:
`foley-styles.jsx` (CSS, tweakable via custom properties), `foley-ui.jsx`
(reusable components), `foley.jsx` (App composition + Tweaks), and
`shared.jsx` (model wrapper + waveform generator).

---

## 1 · Brand

**Name** — Foley Room. From _foley_, the craft of recording everyday sounds
to layer into film. The product is a small room you walk into, not a
service you call.

**One-liner** — _A sound effects bench._ (Lowercase, mono, in a hairline
border at the top of every screen.)

**Voice** — calm, deliberate, slightly old-fashioned.
- Action verbs: _record_, _print_, _file_, _rummage_, _take_, _scene_,
  _logbook_, _drawer_.
- Avoid: _generate_, _AI_, _model_, _query_, _prompt engineering_.
- Microcopy is sentence-case, often italicized.
  e.g. _"rummage through the drawer…"_ for the search field;
  _"describe a sound, in your own words…"_ for the prompt area.

**What it is not** — a chatbot, a SaaS dashboard, a colorful gradient app,
a synthwave grid.

---

## 2 · Color

All colors flow from CSS custom properties on the `.foley` root so the
Tweaks panel can swap the whole palette in one place. The default is
`cream`; three alternates ship.

### 2.1 Paper tints (tweakable)

| token            | cream     | white     | dusk      | sage      |
|------------------|-----------|-----------|-----------|-----------|
| `--foley-bg`     | `#ece3d0` | `#ecebe5` | `#26211b` | `#dce0d0` |
| `--foley-paper`  | `#fbf6e7` | `#ffffff` | `#2f2922` | `#eef0e2` |
| `--foley-paper-2`| `#f5eddc` | `#f4f2eb` | `#3a3329` | `#e4e7d4` |
| `--foley-cork`   | `#b89265` | `#a89b7c` | `#46362a` | `#7e8a5d` |
| `--foley-ink`    | `#1a1612` | `#1a1612` | `#f1e6cf` | `#1e2418` |
| `--foley-muted`  | `#6b5d44` | `#75695a` | `#a99373` | `#5d6448` |
| `--foley-rule`   | `#c9bb9c` | `#d8d3c4` | `#473d31` | `#b6bba1` |

Rules:
- Backgrounds layer **bg ↓ paper ↓ paper-2** for cards and panels. The
  paper card always sits on `bg`; nested emphasis uses `paper-2`.
- Corkboard is always its own warmer/darker tone — it's a physical object,
  not a panel.
- In `dusk`, ink inverts to a warm cream; everything else stays in the
  same relationships.

### 2.2 Accent (tweakable)

A single accent color carries the brand. It's used for: the RECORD button,
"now hearing" label, the dial fill, region-select highlights, active take
ring, the topbar's double rule, and the export button.

Ship 5 accents:

| swatch | hex      | role                     |
|--------|----------|--------------------------|
| 🔴     | `#b3261e`| **blood red** (default)  |
| 🟢     | `#6b6a3a`| olive                    |
| 🔵     | `#1f5e8a`| deep teal                |
| ⚫     | `#1a1612`| ink (monochrome variant) |
| 🟠     | `#a8431a`| burnt orange             |

The on-accent text color is chosen automatically: dark ink on light
accents, white on dark.

### 2.3 Decorative palette (fixed)

A few colors live outside the tweakable system because they're tied to
physical objects:

| color   | hex       | use                                   |
|---------|-----------|---------------------------------------|
| brass   | `#e9c66f` | session highlight, dial handle, play button, gold pin |
| tape    | `rgba(220,210,160,0.55)` | scotch-tape strips at the top of the recipe card |
| pin red | radial `#d83a30 → #6a120a` | thumbtacks on the corkboard |
| pin gold| radial `#fff0a8 → #b8870f` | thumbtacks on pinned takes |
| sky log | `rgba(80,150,200,0.15)` | logbook ruled lines |

---

## 3 · Typography

Three families, used in lockstep. The serif body & display can be swapped
via Tweaks; mono is fixed.

### 3.1 Stack (default — _Newsreader · Instrument_)

| role                | family                                               | example     |
|---------------------|------------------------------------------------------|-------------|
| `--foley-serif`     | _Newsreader_, "Iowan Old Style", Georgia, serif      | body, prompt, options |
| `--foley-display`   | _Instrument Serif_ italic, Newsreader, serif         | brand, take labels, "Logbook" |
| `--foley-mono`      | _Geist Mono_, JetBrains Mono, SF Mono                | tags, metadata, timecode |

Alternate font sets (tweakable):
- _Lora_ (warmer, single family for serif + display)
- _Fraunces_ (more contemporary, optical sizing)
- _Geist_ sans (clean, modern — breaks the workshop conceit on purpose)

### 3.2 Scale

| size | weight | usage                                     |
|------|--------|-------------------------------------------|
| 9px  | 600    | mono caps labels (LIBRARY, CINEMATIC)     |
| 10px | 500    | mono metadata (seed · sr · ch)            |
| 11px | 400    | secondary mono (frame counter)            |
| 12.5px| 400   | catalog card text                         |
| 13–14px| 400  | body, modifier options                    |
| 18–20px| italic| corkboard take labels, section headings  |
| 22px | 400    | active prompt (recipe card)               |
| 24–28px| italic| brand mark                               |

Body uses a slight tracking adjustment (`letter-spacing: 0.01em` on the
display, none on body). Mono is uppercase with `0.18em` tracking for
caps labels.

### 3.3 Rules

- Hairline rules are `1px` and use `--foley-rule`.
- The topbar uses `border-bottom: 3px double var(--foley-accent)` — the
  double rule is a deliberate "letterpress" tell.
- Cards have `border: 1px solid var(--foley-rule)` and a 1–3px hard offset
  shadow (no soft blur) so they look printed onto the bg.
- The corkboard panel uses two layered repeating-linear-gradients at
  `±45°` for a tweed weave.

---

## 4 · Spacing & density

Density is tweakable (`compact` | `cozy` | `comfy`) and sets two values:

| token         | compact | cozy (default) | comfy |
|---------------|---------|----------------|-------|
| `--foley-pad` | 14px    | 20px           | 26px  |
| `--foley-fs`  | 13px    | 14px           | 15px  |

The base spacing scale is `4 / 8 / 12 / 14 / 16 / 18 / 22 / 24 / 28`.
Use multiples of 4 for padding/gap; resist invented values.

Layout dimensions (fixed):
- Catalog rail: `260px`
- Corkboard rail: `380px`
- Scene strip: `184px` tall
- Topbar: `auto` height (≈64px)
- App min-width: `1180px` (horizontal scroll below this)
- App min-height: `640px`

---

## 5 · Components

### 5.1 Catalog card (left rail)
A preset prompt, styled as an index card.
- Background `--foley-paper`, border `--foley-rule`, `2 / 2` hard shadow.
- Hover lifts `-1px / -1px` and the shadow grows to `3 / 3`.
- Active state: `3 / 3` accent-colored shadow + ink border.
- Two lines max — text + a footer row with `#tag` and duration.

### 5.2 Recipe card (center, top)
The user's working "card."
- Tape strips top-left and top-right (rotated `−3°` and `+2°`).
- Ruled-line background (every 28px) — like school paper.
- Header: ALL-CAPS mono label _"recipe · take 01"_ left, accented
  italic duration right (_"4.0″"_).
- Prompt textarea is invisible (no border, transparent bg) — it's just
  type on paper.
- Modifier rows below the prompt: each is a label + 3 italic options
  with dotted underlines that turn into solid accent underlines when
  selected.
- Bottom row: modifiers · dial · RECORD button.

### 5.3 Dial — film reel
A 148×148 rotary control for duration (1–30s).
- Outer: ink ring + paper inset (so it looks like a film canister cap).
- Arc: muted bg track, accent fill from start to current value.
- Tick marks every 1s; longer ticks every 5s; numeric labels at 1/5/10/15/20/25/30.
- Handle: ink circle with a brass center dot.
- Reels show the current value (_"4.0″"_) in the center, display italic.
- Draggable around the arc with a pointer.

### 5.4 RECORD button
A 96×96 round button.
- Radial-gradient fill of the accent color.
- Heavy `5px` ink border + `0 4px 0 ink` shadow (it sits on the page).
- When generating: gradient swaps to muted browns, pulses 1.1s.
- Press state: translates 3px down + shrinks shadow (real button feel).

### 5.5 Waveform card (center, bottom)
- Same paper treatment as the recipe card, no ruled lines.
- "▸ NOW HEARING" accent caps + take label + metadata row.
- Waveform is filled (ink-pour aesthetic), centered on a hairline midline.
- Single accent playhead line.
- **Region select** — click-drag on the body. A translucent brass-tinted
  rectangle with dashed ink borders shows the region; an ink-colored
  chip "↺ regenerate region" floats above with an inline × to dismiss.

### 5.6 Take card (corkboard)
A take "print" pinned to the corkboard.
- Alternating `−1.2° / +1.4°` rotations for natural variance.
- Pin at the top center: red by default, gold when ★-pinned.
- Hover unrotates and scales to 1.02.
- Italic display label "Take 01" left, mono duration · seed right.
- Mini waveform stroke (vertical lines, not filled).
- Footer row: tag pills + add-tag button + actions (★ pin, ＋ add to scene).
- Pinned takes float to the top of the list.

### 5.7 Scene clip (scene strip)
A clip on a multi-track timeline.
- Paper-colored rectangle on the dark scene strip.
- 1px ink border, ink-shadow underneath.
- Mono label (Take 0X · 4.0s · 0.0s offset) up top, mini-waveform fills
  the rest.
- Draggable horizontally (snaps to 0.1s) and vertically (snaps to lanes).
- Hover reveals a `×` delete button.

### 5.8 Tag pill
Inline classifier on a take.
- Background `#fbe8a7` (soft yellow), ink-on-yellow, `1px` darker yellow
  border, `10px` radius — looks like a label-maker sticker.
- Click to remove (no separate × — the pill itself is the affordance).
- "+ tag" appears as a dashed-border pill of the same shape until the
  user types a value.

### 5.9 Logbook entry
Right rail in `log` tab.
- Sky-blue ruled lines (`rgba(80,150,200,0.15)`) on a paper bg, like a
  bookkeeper's ledger.
- Each entry: mono timestamp · accent glyph + serif prompt · mono meta.
- Click to recall the prompt + duration into the recipe card.

### 5.10 Topbar
Ink-colored, brass session label, double-rule under in the accent color.
A small avatar in brass at the right.

### 5.11 Scene strip (bottom transport)
- Ink background with subtle vertical gradient.
- Three lanes (L1/L2/L3) as dashed-bordered tracks.
- Brass play button (becomes white when playing).
- Brass playhead with a soft glow.
- "PRINT SCENE" button on the right in the accent color, opens an
  export menu (WAV 24/16, MP3, stems, send to Resolve, copy link).
- A film-cells decoration strip along the very bottom edge — alternating
  ink + cream rectangles, the universal "this is film" signifier.

---

## 6 · Iconography & ornament

The system uses **no decorative SVG illustrations**. Iconography comes
from:
- **Real characters** — `▸` for active markers, `★ / ☆` for pin, `＋`
  for add-to-scene, `↺` for inpaint, `·` as a thin separator.
- **Physical metaphors** in CSS — tape strips, thumbtacks (radial
  gradients), film cells (repeating-linear-gradients), cork weave
  (overlapping diagonal stripes), ruled paper (repeating linear gradient).
- **Stamps** — the RECORD button is itself an ornament.

Avoid adding stroke-icon sets (Lucide/Feather) inside the recipe area;
they don't read as workshop. The transport bar may use the standard
play/pause/loop glyphs because those are universal control affordances.

---

## 7 · Motion

Restrained. The product is a workbench, not a launchpad.

| effect            | timing                | easing                              |
|-------------------|-----------------------|-------------------------------------|
| Card hover lift   | `0.1s` shadow, `0.1s` transform | linear                    |
| Take card unrotate| `0.12s` transform     | linear                              |
| RECORD press      | `0.08s` transform & shadow | linear                         |
| RECORD pulse (gen)| `1.1s` infinite       | `ease-in-out`                       |
| Region inpaint progress | `~1s` total      | linear                              |
| Scene clip drag   | none (1:1 pointer)    | —                                   |
| Playhead          | RAF-driven, dt-based  | linear                              |

No spring physics, no parallax, no entrance choreography. Things move
when the user touches them.

---

## 8 · Layout grid

The screen is always a 3-column main + bottom scene strip:

```
┌───────────────────────────────────────────────────────────┐
│ Topbar (brand · tag · tabs · session)                     │
├──────────┬────────────────────────────────┬───────────────┤
│ Catalog  │ Recipe card                    │ Cork / Log    │
│  260px   │   ───────────────              │   tab bar     │
│          │ Waveform card                  │   380px       │
│          │   (region select)              │               │
├──────────┴────────────────────────────────┴───────────────┤
│ Scene strip — 3 lanes + transport · 184px                 │
└───────────────────────────────────────────────────────────┘
```

Rules:
- Catalog and corkboard widths are fixed (presets read at a glance;
  takes are physical objects of a known size).
- Center column fills remaining width (`minmax(0, 1fr)`); content is
  capped at human-readable measure by the recipe card's own padding.
- The scene strip is always at the bottom of the viewport and never
  scrolls off-screen.
- Below 1180px wide, the app horizontally scrolls instead of pinching.

---

## 9 · Tweaks (in-app theming)

The Tweaks panel exposes four knobs. The defaults block in `foley.jsx`
(between the `EDITMODE-BEGIN`/`END` markers) is the source of truth.

| knob       | type   | options                                | default     |
|------------|--------|----------------------------------------|-------------|
| Accent     | color  | red · olive · teal · ink · burnt orange| `#b3261e`   |
| Paper      | radio  | cream · white · dusk · sage            | `cream`     |
| Font       | select | Newsreader · Lora · Fraunces · Geist   | `newsreader`|
| Density    | radio  | compact · cozy · comfy                 | `cozy`      |

The panel is opened from the host toolbar (Tweaks toggle). Changes
persist on disk by being rewritten into the `EDITMODE` block, so
reloads keep the user's last setting.

---

## 10 · Voice & copy patterns

| surface              | copy                                                |
|----------------------|-----------------------------------------------------|
| Catalog search       | _rummage through the drawer…_                      |
| Catalog header       | _Card catalog_ · _20 cards_                        |
| Section headers      | _· cinematic ·_, _· foley ·_, _· ambience ·_       |
| Recipe header        | _recipe · take 01_                                  |
| Prompt placeholder   | _describe a sound, in your own words…_              |
| Modifier groups      | _mic · space · mood · variants_                     |
| Modifier options     | _close · medium · distant_, _dry · room · cathedral_, _intimate · urgent · serene_ |
| Record button        | _RECORD_ (idle) · _REC…_ (busy)                     |
| Waveform header      | _▸ NOW HEARING · take 01_                           |
| Region inpaint chip  | _↺ regenerate region_                               |
| Tab bar              | _· cork board ·_ · _· logbook ·_                    |
| Logbook header       | _Logbook · session of mon dd_                       |
| Scene title          | _scene · N clips across 3 layers_                   |
| Empty scene          | _add takes from the corkboard — they layer here_    |
| Scene export button  | _print scene ⏷_                                     |
| Engine pill          | _engine ready · sa3-small-sfx_                      |

Things to **never** say in this product: _generate_, _AI_, _prompt_,
_model_, _query_, _inference_, _LLM_, _diffusion_. The word the user is
working with is _sound_, not _output_.

---

## 11 · Implementation map

```
shared.jsx          presets, deterministic waveform synth,
                    useGenerationFlow hook (generate + inpaintRegion),
                    fmtTime, classifyPrompt

tweaks-panel.jsx    starter component — host protocol, useTweaks hook,
                    Tweak* form controls

foley-styles.jsx    exports `window.foleyCss` — all CSS as a string,
                    keyed off custom properties so Tweaks can swap

foley-ui.jsx        FoleyWave / FoleyMini / FoleyDial / FoleyCatalog /
                    FoleyRecipe / FoleyWaveCard / FoleyTakeCard /
                    FoleyCorkboard / FoleyLogbook / FoleySceneStrip

foley.jsx           FoleyApp — owns top-level state (mods, playhead,
                    region, pinned, takeTags, rightTab, clips, exportOpen),
                    composes the layout, wires up Tweaks
```

---

## 12 · Don'ts

- Don't introduce a fifth accent. Curate.
- Don't add gradients beyond the dial fill / record button radial.
- Don't add stroke icons inside the recipe card. Use punctuation and
  italic words.
- Don't soften card shadows into blur — hard offset shadows only.
- Don't add a "send to" CTA banner. The export menu is enough.
- Don't replace the dial with a number input. The tactile control is
  the point.
- Don't write any copy in title-case other than the brand mark.
