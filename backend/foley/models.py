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
