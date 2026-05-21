# Foley Room — Backend

FastAPI service that generates sound effects with `stabilityai/stable-audio-3-small-sfx`.

The model runs locally (it is not available on HuggingFace's serverless Inference
API). It is a gated 0.6B-parameter PyTorch model that generates a clip in a few
seconds on an Apple Silicon Mac.

## Setup

1. **Accept the model license.** On
   https://huggingface.co/stabilityai/stable-audio-3-small-sfx, log in and accept
   the Stability AI Community License and the Gemma terms (for the T5Gemma text
   encoder).
2. **Create a HuggingFace access token** (a read token is sufficient) and export it:
   ```bash
   export HF_TOKEN=hf_xxx
   ```
3. **Create the venv and install runtime deps:**
   ```bash
   python3 -m venv .venv
   . .venv/bin/activate
   pip install -r requirements.txt
   ```
4. **Install the inference dependencies** (heavy; only needed to actually generate):
   ```bash
   pip install stable-audio-3 torch torchaudio
   ```
5. **Run the server:**
   ```bash
   HF_TOKEN=$HF_TOKEN uvicorn foley.main:app --reload --port 8000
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
. .venv/bin/activate
pytest
```

The model is mocked in tests, so they run without the `HF_TOKEN`, `torch`, or
`stable-audio-3` installed.
