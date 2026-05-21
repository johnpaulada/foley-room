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
    for c in clips:
        assert main.library.path_for(f"{c['id']}.wav").exists()


def test_generate_validation_error(tmp_path, monkeypatch):
    client, _ = make_client(tmp_path, monkeypatch)
    resp = client.post("/api/generate", json={"prompt": ""})
    assert resp.status_code == 422
