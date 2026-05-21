from __future__ import annotations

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


def _load_pretrained():
    """Load the gated model. Authentication uses the HF_TOKEN environment
    variable, which huggingface_hub reads automatically for gated downloads.
    Isolated so tests can monkeypatch it."""
    from stable_audio_3 import StableAudioModel

    return StableAudioModel.from_pretrained("small-sfx")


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
