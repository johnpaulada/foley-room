# Foley Room Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a local web app that generates sound effects from a text prompt using `stabilityai/stable-audio-3-small-sfx`, with a disk-persisted library.

**Architecture:** Python/FastAPI backend holds the model in-process (lazy singleton) and runs inference synchronously, persisting each clip's WAV + metadata to disk. A Vite + React + TS frontend calls the JSON API and renders a prompt form plus the persisted clip library. All torch/model code is isolated behind `inference.py` so the API and tests never touch torch directly.

**Tech Stack:** Python 3.11+, FastAPI, Uvicorn, Pydantic v2, pytest; `stable-audio-3` (PyTorch) for inference; Vite, React 18, TypeScript, Vitest, React Testing Library on the frontend.

---

## File Structure

**Backend (`backend/`)**
- `requirements.txt` — runtime + test dependencies
- `pytest.ini` — pytest config
- `foley/__init__.py`
- `foley/config.py` — settings (library directory)
- `foley/models.py` — Pydantic request/response models + `Clip` dataclass
- `foley/storage.py` — disk-backed library (metadata index + WAV files)
- `foley/inference.py` — model wrapper (only module importing torch)
- `foley/main.py` — FastAPI app + endpoints
- `tests/test_storage.py`
- `tests/test_api.py`
- `README.md` — model gating setup steps

**Frontend (`frontend/`)** — scaffolded by Vite
- `src/api.ts` — typed API client
- `src/types.ts` — shared TS types
- `src/components/PromptForm.tsx`
- `src/components/ClipLibrary.tsx`
- `src/components/ClipCard.tsx`
- `src/components/SetupBanner.tsx`
- `src/App.tsx`
- `src/api.test.ts`, `src/components/PromptForm.test.tsx`, `src/components/ClipLibrary.test.tsx`
- `vite.config.ts` — dev proxy `/api` → backend

---

## Phase 1 — Backend: storage layer

### Task 1: Project skeleton + dependencies

**Files:**
- Create: `backend/requirements.txt`
- Create: `backend/pytest.ini`
- Create: `backend/foley/__init__.py`
- Create: `backend/foley/config.py`

- [ ] **Step 1: Create `backend/requirements.txt`**

```
fastapi==0.115.6
uvicorn[standard]==0.34.0
pydantic==2.10.4
pytest==8.3.4
httpx==0.28.1
```

(`stable-audio-3` and `torch` are installed separately during the integration task — they are heavy and not needed for the unit-tested layers.)

- [ ] **Step 2: Create `backend/pytest.ini`**

```ini
[pytest]
testpaths = tests
pythonpath = .
```

- [ ] **Step 3: Create `backend/foley/__init__.py`** (empty file)

```python
```

- [ ] **Step 4: Create `backend/foley/config.py`**

```python
import os
from pathlib import Path


def library_dir() -> Path:
    """Directory where generated clips and the metadata index live."""
    return Path(os.environ.get("FOLEY_LIBRARY_DIR", "library"))
```

- [ ] **Step 5: Create and activate a venv, install deps**

Run:
```bash
cd backend && python3 -m venv .venv && . .venv/bin/activate && pip install -r requirements.txt
```
Expected: installs succeed.

- [ ] **Step 6: Commit**

```bash
git add backend/requirements.txt backend/pytest.ini backend/foley/__init__.py backend/foley/config.py
git commit -m "chore: backend skeleton and config"
```

---

### Task 2: `Clip` model

**Files:**
- Create: `backend/foley/models.py`
- Test: `backend/tests/test_storage.py`

- [ ] **Step 1: Write the failing test**

Create `backend/tests/test_storage.py`:
```python
from foley.models import Clip


def test_clip_roundtrips_to_dict():
    clip = Clip(
        id="abc",
        prompt="rain on a tin roof",
        duration=7.0,
        steps=8,
        cfg_scale=1.0,
        seed=42,
        created_at=1716200000.0,
        filename="abc.wav",
    )
    d = clip.to_dict()
    assert d["id"] == "abc"
    assert d["prompt"] == "rain on a tin roof"
    assert Clip.from_dict(d) == clip
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd backend && . .venv/bin/activate && pytest tests/test_storage.py::test_clip_roundtrips_to_dict -v`
Expected: FAIL with `ModuleNotFoundError: No module named 'foley.models'`.

- [ ] **Step 3: Write minimal implementation**

Create `backend/foley/models.py`:
```python
from __future__ import annotations

from dataclasses import dataclass, asdict


@dataclass
class Clip:
    id: str
    prompt: str
    duration: float
    steps: int
    cfg_scale: float
    seed: int
    created_at: float
    filename: str

    def to_dict(self) -> dict:
        return asdict(self)

    @classmethod
    def from_dict(cls, d: dict) -> "Clip":
        return cls(
            id=d["id"],
            prompt=d["prompt"],
            duration=d["duration"],
            steps=d["steps"],
            cfg_scale=d["cfg_scale"],
            seed=d["seed"],
            created_at=d["created_at"],
            filename=d["filename"],
        )
```

- [ ] **Step 4: Run test to verify it passes**

Run: `pytest tests/test_storage.py::test_clip_roundtrips_to_dict -v`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add backend/foley/models.py backend/tests/test_storage.py
git commit -m "feat: add Clip model"
```

---

### Task 3: `Library.add` and `list`

**Files:**
- Create: `backend/foley/storage.py`
- Test: `backend/tests/test_storage.py`

- [ ] **Step 1: Write the failing test**

Append to `backend/tests/test_storage.py`:
```python
from foley.storage import Library


def test_add_and_list(tmp_path):
    lib = Library(tmp_path)
    clip = lib.add(
        prompt="thunderclap",
        duration=5.0,
        steps=8,
        cfg_scale=1.0,
        seed=7,
    )
    assert clip.id
    assert clip.filename == f"{clip.id}.wav"
    listed = lib.list()
    assert len(listed) == 1
    assert listed[0].prompt == "thunderclap"


def test_list_newest_first(tmp_path):
    lib = Library(tmp_path)
    first = lib.add(prompt="a", duration=1.0, steps=8, cfg_scale=1.0, seed=1)
    second = lib.add(prompt="b", duration=1.0, steps=8, cfg_scale=1.0, seed=2)
    ids = [c.id for c in lib.list()]
    assert ids == [second.id, first.id]
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pytest tests/test_storage.py -v`
Expected: FAIL with `ModuleNotFoundError: No module named 'foley.storage'`.

- [ ] **Step 3: Write minimal implementation**

Create `backend/foley/storage.py`:
```python
from __future__ import annotations

import json
import time
import uuid
from pathlib import Path

from foley.models import Clip


class Library:
    """Disk-backed store of generated clips.

    Metadata lives in `<root>/library.json`; each clip's audio is `<root>/<id>.wav`.
    """

    def __init__(self, root: Path):
        self.root = Path(root)
        self.root.mkdir(parents=True, exist_ok=True)
        self.index_path = self.root / "library.json"
        self._clips: list[Clip] = self._load()

    def _load(self) -> list[Clip]:
        if not self.index_path.exists():
            return []
        raw = json.loads(self.index_path.read_text())
        return [Clip.from_dict(d) for d in raw]

    def _save(self) -> None:
        self.index_path.write_text(
            json.dumps([c.to_dict() for c in self._clips], indent=2)
        )

    def path_for(self, filename: str) -> Path:
        return self.root / filename

    def add(
        self,
        prompt: str,
        duration: float,
        steps: int,
        cfg_scale: float,
        seed: int,
    ) -> Clip:
        clip_id = uuid.uuid4().hex
        clip = Clip(
            id=clip_id,
            prompt=prompt,
            duration=duration,
            steps=steps,
            cfg_scale=cfg_scale,
            seed=seed,
            created_at=time.time(),
            filename=f"{clip_id}.wav",
        )
        self._clips.append(clip)
        self._save()
        return clip

    def list(self) -> list[Clip]:
        return sorted(self._clips, key=lambda c: c.created_at, reverse=True)
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `pytest tests/test_storage.py -v`
Expected: PASS (all storage tests).

- [ ] **Step 5: Commit**

```bash
git add backend/foley/storage.py backend/tests/test_storage.py
git commit -m "feat: add Library add/list"
```

---

### Task 4: `Library` persistence across reload + `get` + `delete`

**Files:**
- Modify: `backend/foley/storage.py`
- Test: `backend/tests/test_storage.py`

- [ ] **Step 1: Write the failing tests**

Append to `backend/tests/test_storage.py`:
```python
def test_persists_across_reload(tmp_path):
    lib = Library(tmp_path)
    clip = lib.add(prompt="wind", duration=3.0, steps=8, cfg_scale=1.0, seed=9)
    reopened = Library(tmp_path)
    assert [c.id for c in reopened.list()] == [clip.id]


def test_get_returns_clip_or_none(tmp_path):
    lib = Library(tmp_path)
    clip = lib.add(prompt="footsteps", duration=2.0, steps=8, cfg_scale=1.0, seed=3)
    assert lib.get(clip.id).prompt == "footsteps"
    assert lib.get("missing") is None


def test_delete_removes_record_and_file(tmp_path):
    lib = Library(tmp_path)
    clip = lib.add(prompt="door slam", duration=2.0, steps=8, cfg_scale=1.0, seed=4)
    lib.path_for(clip.filename).write_bytes(b"fake wav")
    assert lib.delete(clip.id) is True
    assert lib.get(clip.id) is None
    assert not lib.path_for(clip.filename).exists()
    assert lib.delete(clip.id) is False
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `pytest tests/test_storage.py -v`
Expected: FAIL with `AttributeError: 'Library' object has no attribute 'get'`.

- [ ] **Step 3: Add `get` and `delete` to `Library`**

Append these methods inside the `Library` class in `backend/foley/storage.py`:
```python
    def get(self, clip_id: str) -> Clip | None:
        for clip in self._clips:
            if clip.id == clip_id:
                return clip
        return None

    def delete(self, clip_id: str) -> bool:
        clip = self.get(clip_id)
        if clip is None:
            return False
        self._clips.remove(clip)
        self._save()
        audio = self.path_for(clip.filename)
        if audio.exists():
            audio.unlink()
        return True
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `pytest tests/test_storage.py -v`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add backend/foley/storage.py backend/tests/test_storage.py
git commit -m "feat: add Library persistence, get, delete"
```

---

## Phase 2 — Backend: inference wrapper

### Task 5: Device selection + lazy model state

**Files:**
- Create: `backend/foley/inference.py`
- Test: `backend/tests/test_inference.py`

- [ ] **Step 1: Write the failing test**

Create `backend/tests/test_inference.py`:
```python
import foley.inference as inf


def test_model_not_ready_initially():
    inf.reset()
    assert inf.model_ready() is False


def test_select_device_prefers_mps(monkeypatch):
    fake_torch = type("T", (), {})()
    fake_torch.backends = type("B", (), {})()
    fake_torch.backends.mps = type("M", (), {"is_available": staticmethod(lambda: True)})()
    fake_torch.cuda = type("C", (), {"is_available": staticmethod(lambda: False)})()
    monkeypatch.setattr(inf, "_import_torch", lambda: fake_torch)
    assert inf.select_device() == "mps"


def test_select_device_falls_back_to_cpu(monkeypatch):
    fake_torch = type("T", (), {})()
    fake_torch.backends = type("B", (), {})()
    fake_torch.backends.mps = type("M", (), {"is_available": staticmethod(lambda: False)})()
    fake_torch.cuda = type("C", (), {"is_available": staticmethod(lambda: False)})()
    monkeypatch.setattr(inf, "_import_torch", lambda: fake_torch)
    assert inf.select_device() == "cpu"
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pytest tests/test_inference.py -v`
Expected: FAIL with `ModuleNotFoundError: No module named 'foley.inference'`.

- [ ] **Step 3: Write minimal implementation**

Create `backend/foley/inference.py`:
```python
from __future__ import annotations

import os
from pathlib import Path

_model = None  # loaded lazily on first generate


def _import_torch():
    import torch  # imported lazily so unit tests need not install it

    return torch


def select_device() -> str:
    torch = _import_torch()
    if torch.backends.mps.is_available():
        return "mps"
    if torch.cuda.is_available():
        return "cuda"
    return "cpu"


def model_ready() -> bool:
    return _model is not None


def reset() -> None:
    """Clear loaded model state (used by tests)."""
    global _model
    _model = None
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `pytest tests/test_inference.py -v`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add backend/foley/inference.py backend/tests/test_inference.py
git commit -m "feat: add inference device selection and lazy state"
```

---

### Task 6: `load_model` (lazy singleton) + `generate_sfx`

**Files:**
- Modify: `backend/foley/inference.py`
- Test: `backend/tests/test_inference.py`

> Integration note: the documented `stable-audio-3` call is
> `StableAudioModel.from_pretrained("small-sfx").generate(prompt=..., duration=...)`.
> We pass `steps` and `cfg_scale` through as keyword args. If the installed
> library names these differently, Task 12 (integration) is the single place to
> reconcile the call — the interface below stays the same.

- [ ] **Step 1: Write the failing tests**

Append to `backend/tests/test_inference.py`:
```python
class FakeModel:
    sample_rate = 44100

    def __init__(self):
        self.calls = []

    def generate(self, **kwargs):
        self.calls.append(kwargs)
        return "FAKE_AUDIO"


def test_load_model_is_singleton(monkeypatch):
    inf.reset()
    fake = FakeModel()
    monkeypatch.setattr(inf, "_load_pretrained", lambda: fake)
    assert inf.load_model() is fake
    assert inf.load_model() is fake  # cached
    assert inf.model_ready() is True


def test_generate_sfx_calls_model_and_writes(tmp_path, monkeypatch):
    inf.reset()
    fake = FakeModel()
    monkeypatch.setattr(inf, "_load_pretrained", lambda: fake)
    saved = {}
    monkeypatch.setattr(
        inf, "_save_wav", lambda audio, sr, path: saved.update(audio=audio, sr=sr, path=path)
    )
    monkeypatch.setattr(inf, "_seed_everything", lambda seed: None)

    out = tmp_path / "clip.wav"
    result = inf.generate_sfx(
        prompt="cat meow", duration=4.0, steps=8, cfg_scale=1.0, seed=11, out_path=out
    )
    assert result == out
    assert fake.calls[0]["prompt"] == "cat meow"
    assert fake.calls[0]["duration"] == 4.0
    assert saved["audio"] == "FAKE_AUDIO"
    assert saved["sr"] == 44100
    assert saved["path"] == out
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `pytest tests/test_inference.py -v`
Expected: FAIL with `AttributeError: module 'foley.inference' has no attribute 'load_model'`.

- [ ] **Step 3: Write the implementation**

Append to `backend/foley/inference.py`:
```python
def _load_pretrained():
    """Load the gated model. Isolated so tests can monkeypatch it."""
    from stable_audio_3 import StableAudioModel

    token = os.environ.get("HF_TOKEN")
    return StableAudioModel.from_pretrained("small-sfx", token=token)


def load_model():
    global _model
    if _model is None:
        _model = _load_pretrained()
    return _model


def _seed_everything(seed: int) -> None:
    torch = _import_torch()
    torch.manual_seed(seed)


def _save_wav(audio, sample_rate: int, path: Path) -> None:
    import torchaudio

    torchaudio.save(str(path), audio, sample_rate)


def generate_sfx(
    prompt: str,
    duration: float,
    steps: int,
    cfg_scale: float,
    seed: int,
    out_path: Path,
) -> Path:
    model = load_model()
    _seed_everything(seed)
    audio = model.generate(
        prompt=prompt,
        duration=duration,
        steps=steps,
        cfg_scale=cfg_scale,
    )
    _save_wav(audio, model.sample_rate, out_path)
    return out_path
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `pytest tests/test_inference.py -v`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add backend/foley/inference.py backend/tests/test_inference.py
git commit -m "feat: add lazy model loader and generate_sfx"
```

---

## Phase 3 — Backend: API

### Task 7: Request/response schemas

**Files:**
- Modify: `backend/foley/models.py`
- Test: `backend/tests/test_api.py`

- [ ] **Step 1: Write the failing test**

Create `backend/tests/test_api.py`:
```python
from foley.models import GenerateRequest, ClipOut
from foley.storage import Library


def test_generate_request_defaults():
    req = GenerateRequest(prompt="rain")
    assert req.duration == 7.0
    assert req.steps == 8
    assert req.cfg_scale == 1.0
    assert req.num_variations == 1


def test_generate_request_validates_bounds():
    import pytest
    from pydantic import ValidationError

    with pytest.raises(ValidationError):
        GenerateRequest(prompt="x", num_variations=0)
    with pytest.raises(ValidationError):
        GenerateRequest(prompt="", duration=7.0)


def test_clip_out_from_clip(tmp_path):
    lib = Library(tmp_path)
    clip = lib.add(prompt="bird", duration=2.0, steps=8, cfg_scale=1.0, seed=1)
    out = ClipOut.from_clip(clip)
    assert out.id == clip.id
    assert out.audio_url == f"/api/clips/{clip.id}/audio"
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pytest tests/test_api.py -v`
Expected: FAIL with `ImportError: cannot import name 'GenerateRequest'`.

- [ ] **Step 3: Add Pydantic schemas**

Append to `backend/foley/models.py`:
```python
from pydantic import BaseModel, Field


class GenerateRequest(BaseModel):
    prompt: str = Field(min_length=1, max_length=1000)
    duration: float = Field(default=7.0, gt=0, le=11)
    steps: int = Field(default=8, ge=1, le=100)
    cfg_scale: float = Field(default=1.0, ge=0, le=15)
    num_variations: int = Field(default=1, ge=1, le=4)


class ClipOut(BaseModel):
    id: str
    prompt: str
    duration: float
    steps: int
    cfg_scale: float
    seed: int
    created_at: float
    audio_url: str

    @classmethod
    def from_clip(cls, clip: "Clip") -> "ClipOut":
        return cls(
            id=clip.id,
            prompt=clip.prompt,
            duration=clip.duration,
            steps=clip.steps,
            cfg_scale=clip.cfg_scale,
            seed=clip.seed,
            created_at=clip.created_at,
            audio_url=f"/api/clips/{clip.id}/audio",
        )
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `pytest tests/test_api.py -v`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add backend/foley/models.py backend/tests/test_api.py
git commit -m "feat: add API request/response schemas"
```

---

### Task 8: FastAPI app — health + generate

**Files:**
- Create: `backend/foley/main.py`
- Test: `backend/tests/test_api.py`

- [ ] **Step 1: Write the failing tests**

Append to `backend/tests/test_api.py`:
```python
from fastapi.testclient import TestClient


def make_client(tmp_path, monkeypatch):
    monkeypatch.setenv("FOLEY_LIBRARY_DIR", str(tmp_path))
    import importlib
    import foley.main as main

    importlib.reload(main)

    def fake_generate(prompt, duration, steps, cfg_scale, seed, out_path):
        out_path.write_bytes(b"RIFF0000WAVE")
        return out_path

    monkeypatch.setattr(main.inference, "generate_sfx", fake_generate)
    monkeypatch.setattr(main.inference, "model_ready", lambda: True)
    return TestClient(main.app), main


def test_health_reports_model_state(tmp_path, monkeypatch):
    client, _ = make_client(tmp_path, monkeypatch)
    resp = client.get("/api/health")
    assert resp.status_code == 200
    assert resp.json()["model_ready"] is True


def test_generate_creates_variations(tmp_path, monkeypatch):
    client, main = make_client(tmp_path, monkeypatch)
    resp = client.post("/api/generate", json={"prompt": "rain", "num_variations": 2})
    assert resp.status_code == 200
    clips = resp.json()
    assert len(clips) == 2
    assert clips[0]["prompt"] == "rain"
    # files written
    for c in clips:
        assert main.library.path_for(f"{c['id']}.wav").exists()


def test_generate_validation_error(tmp_path, monkeypatch):
    client, _ = make_client(tmp_path, monkeypatch)
    resp = client.post("/api/generate", json={"prompt": ""})
    assert resp.status_code == 422
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `pytest tests/test_api.py -v`
Expected: FAIL with `ModuleNotFoundError: No module named 'foley.main'`.

- [ ] **Step 3: Write the implementation**

Create `backend/foley/main.py`:
```python
from __future__ import annotations

import random

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from foley import inference
from foley.config import library_dir
from foley.models import ClipOut, GenerateRequest
from foley.storage import Library

app = FastAPI(title="Foley Room")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

library = Library(library_dir())


@app.get("/api/health")
def health() -> dict:
    return {"model_ready": inference.model_ready()}


@app.post("/api/generate", response_model=list[ClipOut])
def generate(req: GenerateRequest) -> list[ClipOut]:
    results: list[ClipOut] = []
    for _ in range(req.num_variations):
        seed = random.randint(0, 2**31 - 1)
        clip = library.add(
            prompt=req.prompt,
            duration=req.duration,
            steps=req.steps,
            cfg_scale=req.cfg_scale,
            seed=seed,
        )
        try:
            inference.generate_sfx(
                prompt=req.prompt,
                duration=req.duration,
                steps=req.steps,
                cfg_scale=req.cfg_scale,
                seed=seed,
                out_path=library.path_for(clip.filename),
            )
        except ImportError as exc:
            library.delete(clip.id)
            raise HTTPException(
                status_code=503,
                detail=(
                    "Model unavailable. Accept the license on the model page "
                    "and set HF_TOKEN, then install stable-audio-3."
                ),
            ) from exc
        except Exception as exc:  # generation failed; don't keep a broken clip
            library.delete(clip.id)
            raise HTTPException(status_code=500, detail=f"Generation failed: {exc}") from exc
        results.append(ClipOut.from_clip(clip))
    return results
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `pytest tests/test_api.py -v`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add backend/foley/main.py backend/tests/test_api.py
git commit -m "feat: add health and generate endpoints"
```

---

### Task 9: List, serve audio, delete endpoints

**Files:**
- Modify: `backend/foley/main.py`
- Test: `backend/tests/test_api.py`

- [ ] **Step 1: Write the failing tests**

Append to `backend/tests/test_api.py`:
```python
def test_list_clips(tmp_path, monkeypatch):
    client, _ = make_client(tmp_path, monkeypatch)
    client.post("/api/generate", json={"prompt": "rain"})
    resp = client.get("/api/clips")
    assert resp.status_code == 200
    assert len(resp.json()) == 1


def test_get_audio(tmp_path, monkeypatch):
    client, _ = make_client(tmp_path, monkeypatch)
    clip = client.post("/api/generate", json={"prompt": "rain"}).json()[0]
    resp = client.get(f"/api/clips/{clip['id']}/audio")
    assert resp.status_code == 200
    assert resp.headers["content-type"] == "audio/wav"


def test_get_audio_missing(tmp_path, monkeypatch):
    client, _ = make_client(tmp_path, monkeypatch)
    assert client.get("/api/clips/nope/audio").status_code == 404


def test_delete_clip(tmp_path, monkeypatch):
    client, _ = make_client(tmp_path, monkeypatch)
    clip = client.post("/api/generate", json={"prompt": "rain"}).json()[0]
    assert client.delete(f"/api/clips/{clip['id']}").status_code == 204
    assert client.get("/api/clips").json() == []
    assert client.delete(f"/api/clips/{clip['id']}").status_code == 404
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `pytest tests/test_api.py -v`
Expected: FAIL (404/405 — routes not defined).

- [ ] **Step 3: Add the endpoints**

Append to `backend/foley/main.py`:
```python
from fastapi import Response
from fastapi.responses import FileResponse


@app.get("/api/clips", response_model=list[ClipOut])
def list_clips() -> list[ClipOut]:
    return [ClipOut.from_clip(c) for c in library.list()]


@app.get("/api/clips/{clip_id}/audio")
def get_audio(clip_id: str) -> FileResponse:
    clip = library.get(clip_id)
    if clip is None:
        raise HTTPException(status_code=404, detail="Clip not found")
    path = library.path_for(clip.filename)
    if not path.exists():
        raise HTTPException(status_code=404, detail="Audio file missing")
    return FileResponse(path, media_type="audio/wav", filename=clip.filename)


@app.delete("/api/clips/{clip_id}", status_code=204)
def delete_clip(clip_id: str) -> Response:
    if not library.delete(clip_id):
        raise HTTPException(status_code=404, detail="Clip not found")
    return Response(status_code=204)
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `pytest tests/test_api.py -v`
Expected: PASS (full backend suite).

- [ ] **Step 5: Commit**

```bash
git add backend/foley/main.py backend/tests/test_api.py
git commit -m "feat: add list, audio, delete endpoints"
```

---

## Phase 4 — Frontend: scaffold + API client

### Task 10: Vite scaffold + dev proxy + API client

**Files:**
- Create: `frontend/` (Vite React-TS template)
- Create: `frontend/src/types.ts`
- Create: `frontend/src/api.ts`
- Modify: `frontend/vite.config.ts`
- Test: `frontend/src/api.test.ts`

- [ ] **Step 1: Scaffold the frontend**

Run:
```bash
cd /Users/mochi/Projects/stable-audio && npm create vite@latest frontend -- --template react-ts && cd frontend && npm install && npm install -D vitest @testing-library/react @testing-library/jest-dom jsdom
```
Expected: project created, deps installed.

- [ ] **Step 2: Configure Vitest + dev proxy**

Replace `frontend/vite.config.ts` with:
```ts
/// <reference types="vitest" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: { "/api": "http://localhost:8000" },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./src/setupTests.ts",
  },
});
```

Create `frontend/src/setupTests.ts`:
```ts
import "@testing-library/jest-dom";
```

- [ ] **Step 3: Create shared types**

Create `frontend/src/types.ts`:
```ts
export interface Clip {
  id: string;
  prompt: string;
  duration: number;
  steps: number;
  cfg_scale: number;
  seed: number;
  created_at: number;
  audio_url: string;
}

export interface GenerateParams {
  prompt: string;
  duration: number;
  steps: number;
  cfg_scale: number;
  num_variations: number;
}
```

- [ ] **Step 4: Write the failing test**

Create `frontend/src/api.test.ts`:
```ts
import { describe, it, expect, vi, beforeEach } from "vitest";
import { listClips, generate, deleteClip } from "./api";

beforeEach(() => {
  vi.restoreAllMocks();
});

describe("api", () => {
  it("listClips fetches /api/clips", async () => {
    const fake = [{ id: "1", prompt: "rain", audio_url: "/api/clips/1/audio" }];
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: true, json: async () => fake })
    );
    const clips = await listClips();
    expect(clips).toEqual(fake);
    expect(fetch).toHaveBeenCalledWith("/api/clips");
  });

  it("generate posts params", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: true, json: async () => [] })
    );
    await generate({
      prompt: "rain",
      duration: 7,
      steps: 8,
      cfg_scale: 1,
      num_variations: 1,
    });
    const [url, opts] = (fetch as any).mock.calls[0];
    expect(url).toBe("/api/generate");
    expect(opts.method).toBe("POST");
  });

  it("generate throws with server detail on error", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 503,
        json: async () => ({ detail: "set HF_TOKEN" }),
      })
    );
    await expect(
      generate({ prompt: "x", duration: 7, steps: 8, cfg_scale: 1, num_variations: 1 })
    ).rejects.toThrow("set HF_TOKEN");
  });

  it("deleteClip calls DELETE", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true }));
    await deleteClip("abc");
    expect(fetch).toHaveBeenCalledWith("/api/clips/abc", { method: "DELETE" });
  });
});
```

- [ ] **Step 5: Run test to verify it fails**

Run: `cd frontend && npx vitest run src/api.test.ts`
Expected: FAIL — `./api` has no exports yet.

- [ ] **Step 6: Implement the API client**

Create `frontend/src/api.ts`:
```ts
import type { Clip, GenerateParams } from "./types";

async function detail(resp: Response): Promise<string> {
  try {
    const body = await resp.json();
    return body.detail ?? `Request failed (${resp.status})`;
  } catch {
    return `Request failed (${resp.status})`;
  }
}

export async function listClips(): Promise<Clip[]> {
  const resp = await fetch("/api/clips");
  if (!resp.ok) throw new Error(await detail(resp));
  return resp.json();
}

export async function generate(params: GenerateParams): Promise<Clip[]> {
  const resp = await fetch("/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  if (!resp.ok) throw new Error(await detail(resp));
  return resp.json();
}

export async function deleteClip(id: string): Promise<void> {
  const resp = await fetch(`/api/clips/${id}`, { method: "DELETE" });
  if (!resp.ok) throw new Error(await detail(resp));
}

export async function getHealth(): Promise<{ model_ready: boolean }> {
  const resp = await fetch("/api/health");
  if (!resp.ok) throw new Error(await detail(resp));
  return resp.json();
}
```

- [ ] **Step 7: Run test to verify it passes**

Run: `npx vitest run src/api.test.ts`
Expected: PASS.

- [ ] **Step 8: Commit**

```bash
git add frontend/package.json frontend/package-lock.json frontend/vite.config.ts frontend/src/setupTests.ts frontend/src/types.ts frontend/src/api.ts frontend/src/api.test.ts
git commit -m "feat: scaffold frontend with API client"
```

---

## Phase 5 — Frontend: components

### Task 11: PromptForm component

**Files:**
- Create: `frontend/src/components/PromptForm.tsx`
- Test: `frontend/src/components/PromptForm.test.tsx`

- [ ] **Step 1: Write the failing test**

Create `frontend/src/components/PromptForm.test.tsx`:
```tsx
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { PromptForm } from "./PromptForm";

describe("PromptForm", () => {
  it("submits prompt and params", () => {
    const onGenerate = vi.fn();
    render(<PromptForm onGenerate={onGenerate} busy={false} />);
    fireEvent.change(screen.getByLabelText(/prompt/i), {
      target: { value: "thunder" },
    });
    fireEvent.click(screen.getByRole("button", { name: /generate/i }));
    expect(onGenerate).toHaveBeenCalledWith(
      expect.objectContaining({ prompt: "thunder", num_variations: 1 })
    );
  });

  it("disables generate when busy", () => {
    render(<PromptForm onGenerate={vi.fn()} busy={true} />);
    expect(screen.getByRole("button", { name: /generating/i })).toBeDisabled();
  });

  it("does not submit an empty prompt", () => {
    const onGenerate = vi.fn();
    render(<PromptForm onGenerate={onGenerate} busy={false} />);
    fireEvent.click(screen.getByRole("button", { name: /generate/i }));
    expect(onGenerate).not.toHaveBeenCalled();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/components/PromptForm.test.tsx`
Expected: FAIL — `./PromptForm` not found.

- [ ] **Step 3: Implement the component**

Create `frontend/src/components/PromptForm.tsx`:
```tsx
import { useState } from "react";
import type { GenerateParams } from "../types";

interface Props {
  onGenerate: (params: GenerateParams) => void;
  busy: boolean;
}

export function PromptForm({ onGenerate, busy }: Props) {
  const [prompt, setPrompt] = useState("");
  const [duration, setDuration] = useState(7);
  const [numVariations, setNumVariations] = useState(1);
  const [steps, setSteps] = useState(8);
  const [cfgScale, setCfgScale] = useState(1);
  const [showAdvanced, setShowAdvanced] = useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!prompt.trim()) return;
    onGenerate({
      prompt: prompt.trim(),
      duration,
      steps,
      cfg_scale: cfgScale,
      num_variations: numVariations,
    });
  }

  return (
    <form onSubmit={submit}>
      <label htmlFor="prompt">Prompt</label>
      <textarea
        id="prompt"
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="e.g. chugging train coming into station with horn"
      />

      <label htmlFor="duration">Duration: {duration}s</label>
      <input
        id="duration"
        type="range"
        min={1}
        max={11}
        step={0.5}
        value={duration}
        onChange={(e) => setDuration(Number(e.target.value))}
      />

      <label htmlFor="variations">Variations: {numVariations}</label>
      <input
        id="variations"
        type="range"
        min={1}
        max={4}
        value={numVariations}
        onChange={(e) => setNumVariations(Number(e.target.value))}
      />

      <button type="button" onClick={() => setShowAdvanced((v) => !v)}>
        {showAdvanced ? "Hide advanced" : "Advanced"}
      </button>
      {showAdvanced && (
        <div>
          <label htmlFor="steps">Steps: {steps}</label>
          <input
            id="steps"
            type="range"
            min={1}
            max={100}
            value={steps}
            onChange={(e) => setSteps(Number(e.target.value))}
          />
          <label htmlFor="cfg">CFG scale: {cfgScale}</label>
          <input
            id="cfg"
            type="range"
            min={0}
            max={15}
            step={0.5}
            value={cfgScale}
            onChange={(e) => setCfgScale(Number(e.target.value))}
          />
        </div>
      )}

      <button type="submit" disabled={busy}>
        {busy ? "Generating…" : "Generate"}
      </button>
    </form>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/components/PromptForm.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add frontend/src/components/PromptForm.tsx frontend/src/components/PromptForm.test.tsx
git commit -m "feat: add PromptForm component"
```

---

### Task 12: ClipCard + ClipLibrary components

**Files:**
- Create: `frontend/src/components/ClipCard.tsx`
- Create: `frontend/src/components/ClipLibrary.tsx`
- Test: `frontend/src/components/ClipLibrary.test.tsx`

- [ ] **Step 1: Write the failing test**

Create `frontend/src/components/ClipLibrary.test.tsx`:
```tsx
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { ClipLibrary } from "./ClipLibrary";
import type { Clip } from "../types";

const clip: Clip = {
  id: "1",
  prompt: "rain on tin roof",
  duration: 7,
  steps: 8,
  cfg_scale: 1,
  seed: 42,
  created_at: 1716200000,
  audio_url: "/api/clips/1/audio",
};

describe("ClipLibrary", () => {
  it("shows empty state when no clips", () => {
    render(<ClipLibrary clips={[]} onDelete={vi.fn()} />);
    expect(screen.getByText(/no sound effects yet/i)).toBeInTheDocument();
  });

  it("renders a clip's prompt and audio player", () => {
    render(<ClipLibrary clips={[clip]} onDelete={vi.fn()} />);
    expect(screen.getByText("rain on tin roof")).toBeInTheDocument();
    expect(screen.getByTestId("audio-1")).toHaveAttribute(
      "src",
      "/api/clips/1/audio"
    );
  });

  it("calls onDelete when delete clicked", () => {
    const onDelete = vi.fn();
    render(<ClipLibrary clips={[clip]} onDelete={onDelete} />);
    fireEvent.click(screen.getByRole("button", { name: /delete/i }));
    expect(onDelete).toHaveBeenCalledWith("1");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/components/ClipLibrary.test.tsx`
Expected: FAIL — components not found.

- [ ] **Step 3: Implement ClipCard**

Create `frontend/src/components/ClipCard.tsx`:
```tsx
import type { Clip } from "../types";

interface Props {
  clip: Clip;
  onDelete: (id: string) => void;
}

export function ClipCard({ clip, onDelete }: Props) {
  return (
    <article>
      <p>{clip.prompt}</p>
      <small>
        {clip.duration}s · {clip.steps} steps · cfg {clip.cfg_scale} · seed{" "}
        {clip.seed}
      </small>
      <audio data-testid={`audio-${clip.id}`} src={clip.audio_url} controls />
      <a href={clip.audio_url} download={`${clip.id}.wav`}>
        Download
      </a>
      <button onClick={() => onDelete(clip.id)}>Delete</button>
    </article>
  );
}
```

- [ ] **Step 4: Implement ClipLibrary**

Create `frontend/src/components/ClipLibrary.tsx`:
```tsx
import type { Clip } from "../types";
import { ClipCard } from "./ClipCard";

interface Props {
  clips: Clip[];
  onDelete: (id: string) => void;
}

export function ClipLibrary({ clips, onDelete }: Props) {
  if (clips.length === 0) {
    return <p>No sound effects yet. Describe one above to get started.</p>;
  }
  return (
    <section>
      {clips.map((clip) => (
        <ClipCard key={clip.id} clip={clip} onDelete={onDelete} />
      ))}
    </section>
  );
}
```

- [ ] **Step 5: Run test to verify it passes**

Run: `npx vitest run src/components/ClipLibrary.test.tsx`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add frontend/src/components/ClipCard.tsx frontend/src/components/ClipLibrary.tsx frontend/src/components/ClipLibrary.test.tsx
git commit -m "feat: add ClipCard and ClipLibrary components"
```

---

### Task 13: SetupBanner + App wiring

**Files:**
- Create: `frontend/src/components/SetupBanner.tsx`
- Modify: `frontend/src/App.tsx`
- Modify: `frontend/src/main.tsx` (remove default styles import if it errors)

- [ ] **Step 1: Implement SetupBanner**

Create `frontend/src/components/SetupBanner.tsx`:
```tsx
interface Props {
  message: string;
  onDismiss: () => void;
}

export function SetupBanner({ message, onDismiss }: Props) {
  return (
    <div role="alert">
      <span>{message}</span>
      <button onClick={onDismiss}>Dismiss</button>
    </div>
  );
}
```

- [ ] **Step 2: Wire up App**

Replace `frontend/src/App.tsx` with:
```tsx
import { useEffect, useState } from "react";
import { PromptForm } from "./components/PromptForm";
import { ClipLibrary } from "./components/ClipLibrary";
import { SetupBanner } from "./components/SetupBanner";
import { listClips, generate, deleteClip } from "./api";
import type { Clip, GenerateParams } from "./types";

export default function App() {
  const [clips, setClips] = useState<Clip[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listClips().then(setClips).catch((e) => setError(e.message));
  }, []);

  async function handleGenerate(params: GenerateParams) {
    setBusy(true);
    setError(null);
    try {
      const created = await generate(params);
      setClips((prev) => [...created, ...prev]);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id: string) {
    await deleteClip(id);
    setClips((prev) => prev.filter((c) => c.id !== id));
  }

  return (
    <main>
      <h1>Foley Room</h1>
      {error && <SetupBanner message={error} onDismiss={() => setError(null)} />}
      <PromptForm onGenerate={handleGenerate} busy={busy} />
      <ClipLibrary clips={clips} onDelete={handleDelete} />
    </main>
  );
}
```

- [ ] **Step 3: Verify the full frontend test suite passes**

Run: `npx vitest run`
Expected: PASS (api + PromptForm + ClipLibrary).

- [ ] **Step 4: Verify it builds**

Run: `npm run build`
Expected: build succeeds with no type errors.

- [ ] **Step 5: Commit**

```bash
git add frontend/src/components/SetupBanner.tsx frontend/src/App.tsx frontend/src/main.tsx
git commit -m "feat: wire up App with generation flow"
```

---

## Phase 6 — Integration, design, docs

### Task 14: Install the model + real end-to-end generation

**Files:**
- Modify: `backend/requirements.txt` (add inference deps)
- Modify: `backend/foley/inference.py` (only if the real library's `generate` signature differs)
- Create: `backend/README.md`

- [ ] **Step 1: Complete model gating (manual, by the user)**

On the model page (`https://huggingface.co/stabilityai/stable-audio-3-small-sfx`):
accept the Stability AI Community License + Gemma terms, create an HF token, then:
```bash
export HF_TOKEN=hf_xxx
```

- [ ] **Step 2: Install inference dependencies**

Run:
```bash
cd backend && . .venv/bin/activate && pip install stable-audio-3 torch torchaudio
```
Expected: installs succeed. Add the resolved versions to `backend/requirements.txt`.

- [ ] **Step 3: Start the backend**

Run: `cd backend && . .venv/bin/activate && HF_TOKEN=$HF_TOKEN uvicorn foley.main:app --reload --port 8000`
Expected: server starts; first generate triggers the (one-time) model download.

- [ ] **Step 4: Real generation smoke test**

Run:
```bash
curl -s -X POST localhost:8000/api/generate \
  -H 'Content-Type: application/json' \
  -d '{"prompt":"chugging train coming into station with horn","duration":7}' | head
```
Expected: JSON with one clip record; a WAV file appears in `backend/library/`.
If the real `generate` call rejects `steps`/`cfg_scale`, adjust the keyword names
in `generate_sfx` (`backend/foley/inference.py`) to match the installed library —
this is the only spot that touches the model's call signature.

- [ ] **Step 5: Write `backend/README.md`**

```markdown
# Foley Room — Backend

FastAPI service that generates sound effects with `stable-audio-3-small-sfx`.

## Setup

1. Accept the model license at
   https://huggingface.co/stabilityai/stable-audio-3-small-sfx
   (Stability AI Community License + Gemma terms).
2. Create a HuggingFace access token and export it:
   `export HF_TOKEN=hf_xxx`
3. Create the venv and install deps:
   `python3 -m venv .venv && . .venv/bin/activate && pip install -r requirements.txt`
4. Run: `uvicorn foley.main:app --reload --port 8000`

The model downloads on the first generate request and is cached afterward.
Clips and metadata are stored in `library/` (override with `FOLEY_LIBRARY_DIR`).

## Tests

`pytest` — the model is mocked, so tests need neither the token nor torch.
```

- [ ] **Step 6: Commit**

```bash
git add backend/requirements.txt backend/foley/inference.py backend/README.md
git commit -m "docs: model gating setup and integration"
```

---

### Task 15: Manual end-to-end + visual design pass

**Files:**
- Modify: frontend styling files (per `hallmark`/`ui` skills)

- [ ] **Step 1: Run both servers and verify the golden path in a browser**

Run (two terminals):
```bash
cd backend && . .venv/bin/activate && HF_TOKEN=$HF_TOKEN uvicorn foley.main:app --port 8000
cd frontend && npm run dev
```
Open the dev URL. Verify: enter a prompt → Generate → clip appears, plays, downloads;
reload the page → the clip is still there (loaded from disk); delete → it disappears.

- [ ] **Step 2: Verify error path**

Temporarily unset `HF_TOKEN` / stop the backend and confirm the UI shows the
setup/error banner rather than failing silently.

- [ ] **Step 3: Apply placeholder visual design**

Invoke the `hallmark` skill, then the `ui` skill, to style the existing
components (`App.tsx`, `PromptForm`, `ClipLibrary`, `ClipCard`, `SetupBanner`)
into a clean placeholder look. Do not change component props or the data flow —
styling only. Re-run `npx vitest run` afterward to confirm tests still pass.

- [ ] **Step 4: Commit**

```bash
git add frontend/
git commit -m "style: placeholder visual design for Foley Room"
```

---

## Self-Review

**Spec coverage:**
- Python API + React UI → Tasks 1–13. ✓
- Local in-process lazy model → Tasks 5, 6. ✓
- `HF_TOKEN` + gating docs → Task 14. ✓
- Controls (duration, variations, steps+cfg advanced) → Task 11; backend bounds Task 7. ✓
- Persisted disk library, reload on launch → Tasks 3, 4; `GET /api/clips` Task 9; App load Task 13. ✓
- Endpoints generate/clips/audio/delete/health → Tasks 8, 9. ✓
- Error handling 503 (gating) / 500 (failure) → Task 8; UI banner Tasks 13, 15. ✓
- Testing: storage units, validation, mocked generate smoke, frontend component tests → Tasks 3–4, 7–13. ✓
- Placeholder design via hallmark/ui → Task 15. ✓

**Type consistency:** `generate_sfx(prompt, duration, steps, cfg_scale, seed, out_path)` is defined in Task 6 and called identically in Task 8 and mocked with the same signature in Task 8's test. `Library.add(prompt, duration, steps, cfg_scale, seed)` is consistent across Tasks 3, 4, 8. `ClipOut.audio_url` matches the route in Task 9 and the frontend `Clip.audio_url`. `GenerateParams`/`GenerateRequest` fields match. ✓

**Placeholder scan:** No TBD/TODO; every code step has complete code. The one real-world unknown (the model's exact `generate` kwarg names) is called out explicitly in Tasks 6 and 14 with a concrete reconciliation point, not left vague. ✓
