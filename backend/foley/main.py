from __future__ import annotations

import random

from fastapi import FastAPI, HTTPException, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse

from foley import inference
from foley.config import library_dir
from foley.models import ClipOut, GenerateRequest
from foley.storage import Library

app = FastAPI(title="Foley Room")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

library = Library(library_dir())


@app.get("/api/health")
def health() -> dict:
    return {"model_ready": inference.model_ready()}


@app.post("/api/generate", response_model=list[ClipOut])
def generate(req: GenerateRequest) -> list[ClipOut]:
    results: list[ClipOut] = []
    for _ in range(req.num_variations):
        seed = random.randint(0, 2**31 - 1)
        clip = library.add(
            prompt=req.prompt,
            duration=req.duration,
            steps=req.steps,
            cfg_scale=req.cfg_scale,
            seed=seed,
        )
        try:
            inference.generate_sfx(
                prompt=req.prompt,
                duration=req.duration,
                steps=req.steps,
                cfg_scale=req.cfg_scale,
                seed=seed,
                out_path=library.path_for(clip.filename),
            )
        except ImportError as exc:
            library.delete(clip.id)
            raise HTTPException(
                status_code=503,
                detail=(
                    "Model unavailable. Accept the license on the model page "
                    "and set HF_TOKEN, then install stable-audio-3."
                ),
            ) from exc
        except Exception as exc:
            library.delete(clip.id)
            raise HTTPException(status_code=500, detail=f"Generation failed: {exc}") from exc
        results.append(ClipOut.from_clip(clip))
    return results


@app.get("/api/clips", response_model=list[ClipOut])
def list_clips() -> list[ClipOut]:
    return [ClipOut.from_clip(c) for c in library.list()]


@app.get("/api/clips/{clip_id}/audio")
def get_audio(clip_id: str) -> FileResponse:
    clip = library.get(clip_id)
    if clip is None:
        raise HTTPException(status_code=404, detail="Clip not found")
    path = library.path_for(clip.filename)
    if not path.exists():
        raise HTTPException(status_code=404, detail="Audio file missing")
    return FileResponse(path, media_type="audio/wav", filename=clip.filename)


@app.delete("/api/clips/{clip_id}", status_code=204)
def delete_clip(clip_id: str) -> Response:
    if not library.delete(clip_id):
        raise HTTPException(status_code=404, detail="Clip not found")
    return Response(status_code=204)
