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
