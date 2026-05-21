import type { Clip } from "../types";
import { ClipCard } from "./ClipCard";

interface Props {
  clips: Clip[];
  onDelete: (id: string) => void;
}

export function ClipLibrary({ clips, onDelete }: Props) {
  if (clips.length === 0) {
    return <p>No sound effects yet. Describe one above to get started.</p>;
  }
  return (
    <section>
      {clips.map((clip) => (
        <ClipCard key={clip.id} clip={clip} onDelete={onDelete} />
      ))}
    </section>
  );
}
