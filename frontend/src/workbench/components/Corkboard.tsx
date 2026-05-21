import type React from "react";
import { TakeCard } from "./TakeCard";
import type { Take } from "../types";

interface CorkboardProps {
  takes: Take[];
  activeId: string | null;
  pinned: Set<string>;
  takeTags: Record<string, string[]>;
  setActiveId: (id: string) => void;
  setPinned: React.Dispatch<React.SetStateAction<Set<string>>>;
  setTakeTags: React.Dispatch<React.SetStateAction<Record<string, string[]>>>;
  onAddToScene: (take: Take) => void;
}

export function Corkboard({
  takes, activeId, pinned, takeTags,
  setActiveId, setPinned, setTakeTags, onAddToScene,
}: CorkboardProps) {
  const togglePin = (id: string) => setPinned((s) => {
    const n = new Set(s);
    if (n.has(id)) n.delete(id);
    else n.add(id);
    return n;
  });
  const addTag = (id: string, tag: string) =>
    setTakeTags((m) => ({ ...m, [id]: [...(m[id] || []), tag] }));
  const removeTag = (id: string, tag: string) =>
    setTakeTags((m) => ({ ...m, [id]: (m[id] || []).filter((t) => t !== tag) }));

  const sorted = [...takes].sort((a, b) => {
    const ap = pinned.has(a.clip.id), bp = pinned.has(b.clip.id);
    if (ap !== bp) return ap ? -1 : 1;
    return a.take - b.take;
  });

  return (
    <div className="foley-cork">
      <div className="foley-cork-h">
        <span className="ti">Corkboard</span>
      </div>
      {takes.length === 0 ? (
        <div style={{ color: "var(--foley-muted)", fontStyle: "italic" }}>
          no takes yet — press RECORD to print some
        </div>
      ) : (
        sorted.map((t) => (
          <TakeCard key={t.clip.id} take={t}
            isActive={t.clip.id === activeId}
            isPinned={pinned.has(t.clip.id)}
            tags={takeTags[t.clip.id] || []}
            onSelect={() => setActiveId(t.clip.id)}
            onPin={() => togglePin(t.clip.id)}
            onAddToScene={() => onAddToScene(t)}
            onAddTag={(tag) => addTag(t.clip.id, tag)}
            onRemoveTag={(tag) => removeTag(t.clip.id, tag)}
          />
        ))
      )}
    </div>
  );
}
