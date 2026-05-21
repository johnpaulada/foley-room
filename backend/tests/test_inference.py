import foley.inference as inf


def test_model_not_ready_initially():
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


class FakeModel:
    sample_rate = 44100

    def __init__(self):
        self.calls = []

    def generate(self, **kwargs):
        self.calls.append(kwargs)
        return "FAKE_AUDIO"


def test_load_model_is_singleton(monkeypatch):
    fake = FakeModel()
    monkeypatch.setattr(inf, "_load_pretrained", lambda: fake)
    assert inf.load_model() is fake
    assert inf.load_model() is fake  # cached
    assert inf.model_ready() is True


def test_generate_sfx_calls_model_and_writes(tmp_path, monkeypatch):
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
    assert fake.calls[0]["steps"] == 8
    assert fake.calls[0]["cfg_scale"] == 1.0
    assert saved["audio"] == "FAKE_AUDIO"
    assert saved["sr"] == 44100
    assert saved["path"] == out
