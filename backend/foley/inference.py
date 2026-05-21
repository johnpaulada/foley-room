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
    """Load the gated model on the best available device. Authentication uses
    the HF_TOKEN environment variable, which huggingface_hub reads automatically
    for gated downloads. Isolated so tests can monkeypatch it."""
    from stable_audio_3 import StableAudioModel

    device = select_device()
    # fp16 is fine on mps/cuda but unsupported on CPU.
    return StableAudioModel.from_pretrained(
        "small-sfx", device=device, model_half=device != "cpu"
    )


def load_model():
    global _model
    if _model is None:
        _model = _load_pretrained()
    return _model


def _sample_rate(model) -> int:
    """Stable Audio 3 exposes the output sample rate via model_config."""
    return int(model.model_config["sample_rate"])


def _save_wav(audio, sample_rate: int, path: Path) -> None:
    import torchaudio

    tensor = audio
    if tensor.dim() == 3:  # [batch, channels, samples] -> [channels, samples]
        tensor = tensor[0]
    tensor = tensor.to("cpu").float().clamp(-1, 1)
    torchaudio.save(str(path), tensor, sample_rate)


def generate_sfx(
    prompt: str,
    duration: float,
    steps: int,
    cfg_scale: float,
    seed: int,
    out_path: Path,
) -> Path:
    model = load_model()
    audio = model.generate(
        prompt=prompt,
        duration=duration,
        steps=steps,
        cfg_scale=cfg_scale,
        seed=seed,
    )
    _save_wav(audio, _sample_rate(model), out_path)
    return out_path
