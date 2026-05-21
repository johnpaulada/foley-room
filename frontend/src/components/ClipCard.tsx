import type { Clip } from "../types";

interface Props {
  clip: Clip;
  onDelete: (id: string) => void;
}

export function ClipCard({ clip, onDelete }: Props) {
  return (
    <article>
      <p>{clip.prompt}</p>
      <small>
        {clip.duration}s · {clip.steps} steps · cfg {clip.cfg_scale} · seed{" "}
        {clip.seed}
      </small>
      <audio data-testid={`audio-${clip.id}`} src={clip.audio_url} controls />
      <a href={clip.audio_url} download={`${clip.id}.wav`}>
        Download
      </a>
      <button onClick={() => onDelete(clip.id)}>Delete</button>
    </article>
  );
}
