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
