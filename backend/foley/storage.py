from __future__ import annotations

import itertools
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
        # Monotonic insertion counter used as a stable tiebreak when two clips
        # share an identical `created_at` (time.time() can return equal values
        # for rapid successive adds). Seeded past the number of loaded clips so
        # ordering stays consistent across reloads.
        self._seq = itertools.count(len(self._clips))
        self._order: dict[str, int] = {
            clip.id: i for i, clip in enumerate(self._clips)
        }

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
        self._order[clip.id] = next(self._seq)
        self._save()
        return clip

    def list(self) -> list[Clip]:
        return sorted(
            self._clips,
            key=lambda c: (c.created_at, self._order.get(c.id, 0)),
            reverse=True,
        )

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
