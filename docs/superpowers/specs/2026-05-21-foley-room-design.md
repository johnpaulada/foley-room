# Foley Room — Design Spec

**Date:** 2026-05-21
**Status:** Approved

## Summary

Foley Room is a local web app that turns a text prompt into sound effects using
the `stabilityai/stable-audio-3-small-sfx` model. The user types a prompt, tunes
a few generation controls, and gets one or more WAV clips that are saved to a
persistent on-disk library ("the room").

The model runs **locally** — it is not available on HuggingFace's serverless
Inference API. It is a 0.6B-parameter PyTorch model that generates a clip in a
few seconds on an Apple Silicon Mac.

This spec covers a functional prototype. The visual design is intentionally a
placeholder (built via the `hallmark`/`ui` skills) until the real design lands.

## Goals

- Prompt + controls in → generated SFX out, played and downloadable in the browser.
- Generated clips persist on disk and reload when the app restarts.
- Model integration isolated behind a clean interface so it is testable and
  swappable.

## Non-Goals (YAGNI)

- No background job queue / polling (generation is a few seconds, single-user, local).
- No multi-user accounts, auth, or hosting concerns.
- No audio editing / inpainting features (model supports it; out of scope here).
- No final visual design — placeholder UI only.

## Architecture

Two parts:

1. **Backend** — Python + FastAPI. Loads the model and exposes a small JSON API.
   The model is held in-process as a lazy-loaded singleton; inference runs
   synchronously per request.
2. **Frontend** — Vite + React + TypeScript single-page app that calls the API.

```
[React SPA] --HTTP--> [FastAPI] --> [inference.py: stable-audio-3 model]
                          |
                          v
                   [storage.py: library/ on disk]
```

### Why in-process synchronous inference

Generation takes only a few seconds on the target hardware and this is a
single-user local tool, so a queue or subprocess-per-request adds complexity
without benefit. The model is loaded once (lazy, on first generate) and reused.

## Backend (`backend/`)

### `inference.py` — model wrapper (isolation boundary)

The only module that imports torch / the model library. Everything else depends
on this interface, never on torch directly.

```
generate_sfx(prompt: str, duration: float, steps: int,
             cfg_scale: float, seed: int) -> Path   # path to a written WAV
```

- Loads `stable-audio-3` via `StableAudioModel.from_pretrained("small-sfx")` as a
  lazy singleton. Primary library: `stable-audio-3`; `stable-audio-tools` is the
  documented fallback if the primary is unavailable.
- Device selection: MPS on Apple Silicon, CUDA if present, else CPU.
- Reads `HF_TOKEN` from the environment for the gated download.
- Exposes a `model_ready()` / load-status helper so the API can report readiness.

### `storage.py` — persistent library

- Directory `library/` holds one WAV per clip plus a metadata store.
- Clip record: `id`, `prompt`, `duration`, `steps`, `cfg_scale`, `seed`,
  `created_at`, `filename`.
- Metadata persisted as JSON (a `library.json` index or per-clip sidecar files).
- Loaded on launch so the room survives restarts.
- Operations: `add_clip(...)`, `list_clips()`, `get_clip(id)`, `delete_clip(id)`.

### `main.py` — API

| Method | Path | Purpose |
|---|---|---|
| `POST` | `/api/generate` | Generate `num_variations` clips (random seed each), save, return records |
| `GET` | `/api/clips` | List the full persisted library (restores the room on reload) |
| `GET` | `/api/clips/{id}/audio` | Serve a clip's WAV file |
| `DELETE` | `/api/clips/{id}` | Remove a clip (file + metadata) |
| `GET` | `/api/health` | Report model-ready status |

`POST /api/generate` request body:

```
{ "prompt": str, "duration": float, "steps": int,
  "cfg_scale": float, "num_variations": int }
```

It loops `num_variations` times, calling `generate_sfx` with a fresh random seed
each time, persists each result via `storage.py`, and returns the new clip records.

## Frontend (`frontend/`)

- **Prompt** textarea + **Generate** button.
- **Controls:**
  - Duration slider (seconds).
  - Number-of-variations selector (e.g. 1–4).
  - **Advanced** disclosure containing diffusion **steps** and **CFG scale** sliders.
- **Library view:** persisted clips, each with an inline audio player, the prompt
  and params shown, a download action, and a delete action.
- On load, fetches `/api/clips` to repopulate the library.
- Polls / reads `/api/health` to show a "model loading…" state on first use.
- Visual design is placeholder via `hallmark`/`ui` until the real design arrives.

## Data Flow

1. User enters prompt + params, clicks Generate.
2. Frontend `POST`s to `/api/generate`.
3. Backend generates N clips, writes WAV + metadata to disk, returns records.
4. Frontend prepends the new clips to the library.
5. On reload, frontend `GET`s `/api/clips` to restore the room from disk.

## Error Handling

- **Gating not set up** (no `HF_TOKEN` / license not accepted): `/api/generate`
  returns `503` with a clear message ("accept the model license and set
  `HF_TOKEN`"). The UI shows a setup banner with the steps.
- **Generation failure:** `500` with a message; the UI surfaces an error and adds
  no clip to the library.
- **First-run model download is slow:** server starts fast (lazy load); `/api/health`
  reports not-ready; UI shows a loading state rather than appearing broken.

## Testing

- **Backend:**
  - Unit tests for `storage.py` (add/list/get/delete, persistence across reload).
  - Request validation tests for `/api/generate`.
  - Generate-endpoint smoke test with `inference` **mocked** (model is heavy and
    gated) verifying files are written and records returned.
- **Frontend:** component tests for the prompt form and library rendering against
  a mocked API.
- **Manual:** real end-to-end generation verified once gating is completed
  (license accepted + `HF_TOKEN` set).

## Setup Prerequisites (model gating)

Before first real generation, the user must:

1. Accept the license on the model page (Stability AI Community License + Gemma
   terms for the T5Gemma text encoder).
2. Create an HF access token.
3. Set `HF_TOKEN` in the backend environment.

These will be documented in the backend README.
