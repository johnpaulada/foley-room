import type { Clip } from "../types";

interface Props {
  clip: Clip;
  onDelete: (id: string) => void;
}

export function ClipCard({ clip, onDelete }: Props) {
  return (
    <article className="clip">
      <p className="clip__prompt">{clip.prompt}</p>
      <small className="clip__meta">
        {clip.duration}s · {clip.steps} steps · cfg {clip.cfg_scale} · seed{" "}
        {clip.seed}
      </small>
      <audio
        className="clip__audio"
        data-testid={`audio-${clip.id}`}
        src={clip.audio_url}
        controls
      />
      <div className="clip__actions">
        <a
          className="clip__download"
          href={clip.audio_url}
          download={`${clip.id}.wav`}
        >
          Download
        </a>
        <button
          className="btn btn--danger btn--sm"
          onClick={() => onDelete(clip.id)}
        >
          Delete
        </button>
      </div>
    </article>
  );
}
