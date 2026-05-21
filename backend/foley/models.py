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
