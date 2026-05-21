import type { Clip } from "../types";
import { ClipCard } from "./ClipCard";

interface Props {
  clips: Clip[];
  onDelete: (id: string) => void;
}

export function ClipLibrary({ clips, onDelete }: Props) {
  if (clips.length === 0) {
    return (
      <p className="library__empty">
        No sound effects yet. Describe one above to get started.
      </p>
    );
  }
  return (
    <section className="library">
      <div className="library__head">
        <h2 className="library__title">Library</h2>
        <span className="library__count">
          {clips.length} {clips.length === 1 ? "clip" : "clips"}
        </span>
      </div>
      <div className="library__grid">
        {clips.map((clip) => (
          <ClipCard key={clip.id} clip={clip} onDelete={onDelete} />
        ))}
      </div>
    </section>
  );
}
