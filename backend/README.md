# Foley Room — Backend

FastAPI service that generates sound effects with `stabilityai/stable-audio-3-small-sfx`.

The model runs locally (it is not available on HuggingFace's serverless Inference
API). It is a gated 0.6B-parameter PyTorch model that generates a clip in a few
seconds on an Apple Silicon Mac.

Dependencies are managed with [uv](https://docs.astral.sh/uv/). `uv` provisions
the Python interpreter (3.12) and the virtualenv for you — no manual `venv` step.

## Setup

1. **Accept the model license.** On
   https://huggingface.co/stabilityai/stable-audio-3-small-sfx, log in and accept
   the Stability AI Community License and the Gemma terms (for the T5Gemma text
   encoder).
2. **Create a HuggingFace access token** (a read token is sufficient) and export it:
   ```bash
   export HF_TOKEN=hf_xxx
   ```
3. **Install the app dependencies** (creates `.venv` with Python 3.12):
   ```bash
   uv sync
   ```
4. **Install the inference stack** (heavy; only needed to actually generate audio).
   `stable-audio-3` is **not on PyPI** — it lives at
   https://github.com/Stability-AI/stable-audio-3 — so it is intentionally left
   out of `pyproject.toml` to keep the lockfile resolvable. On macOS / Apple
   Silicon the **Small** models (this is `small-sfx`) run on CPU/CoreML and do
   **not** need Flash Attention 2 or CUDA. Because the project's default Torch is
   CUDA-built, install Torch first so you get the macOS wheels, then install the
   library without letting it override Torch:
   ```bash
   uv pip install torch torchaudio
   uv pip install --no-deps "git+https://github.com/Stability-AI/stable-audio-3"
   ```
   > Note: `stable-audio-3`'s exact generation API (the `steps` / `cfg_scale` /
   > `seed` parameter names and how it returns/saves audio) is confirmed against
   > the installed package during integration; `foley/inference.py` is the single
   > place that calls it. A `stable-audio` CLI that writes WAV directly is also
   > available as a fallback.
5. **Run the server:**
   ```bash
   HF_TOKEN=$HF_TOKEN uv run uvicorn foley.main:app --reload --port 8000
   ```

The model downloads on the first generate request and is cached afterward. Clips
and metadata are stored in `library/` (override the location with the
`FOLEY_LIBRARY_DIR` environment variable).

## API

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/api/health` | Report model-ready status |
| `POST` | `/api/generate` | Generate clips from `{prompt, duration, steps, cfg_scale, num_variations}` |
| `GET` | `/api/clips` | List the persisted library (newest first) |
| `GET` | `/api/clips/{id}/audio` | Serve a clip's WAV file |
| `DELETE` | `/api/clips/{id}` | Remove a clip |

## Tests

```bash
uv run pytest
```

The model is mocked in tests, so they run without the `HF_TOKEN`, `torch`, or
`stable-audio-3` installed.
