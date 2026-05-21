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
