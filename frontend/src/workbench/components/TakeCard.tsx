import { useState } from "react";
import { Mini } from "./Wave";
import type { Take } from "../types";

interface TakeCardProps {
  take: Take;
  isActive: boolean;
  isPinned: boolean;
  tags: string[];
  onSelect: () => void;
  onPin: () => void;
  onAddToScene: () => void;
  onAddTag: (tag: string) => void;
  onRemoveTag: (tag: string) => void;
}

export function TakeCard({
  take, isActive, isPinned, tags,
  onSelect, onPin, onAddToScene, onAddTag, onRemoveTag,
}: TakeCardProps) {
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState("");
  const submit = () => {
    const cleaned = draft.trim().replace(/^#/, "");
    if (cleaned) onAddTag(cleaned);
    setDraft("");
    setAdding(false);
  };
  return (
    <div className={`foley-take ${isActive ? "active" : ""} ${isPinned ? "pinned" : ""}`}
         onClick={onSelect}>
      <div className="foley-pin" />
      <div className="h">
        <span className="lbl">Take {String(take.take).padStart(2, "0")}</span>
        <span className="dur">{take.clip.duration.toFixed(1)}s · {(take.clip.seed % 999).toString().padStart(3, "0")}</span>
      </div>
      <div className="mini"><Mini peaks={take.peaks} /></div>
      <div className="footrow">
        <div className="tags">
          {tags.map((t) => (
            <span key={t} className="foley-tag-pill x"
                  onClick={(e) => { e.stopPropagation(); onRemoveTag(t); }}>
              #{t}
            </span>
          ))}
          {adding ? (
            <div className="foley-tag-input" onClick={(e) => e.stopPropagation()}>
              <input autoFocus value={draft}
                     onChange={(e) => setDraft(e.target.value)}
                     onKeyDown={(e) => {
                       if (e.key === "Enter") submit();
                       if (e.key === "Escape") { setAdding(false); setDraft(""); }
                     }}
                     onBlur={submit}
                     placeholder="tag…" />
            </div>
          ) : (
            <button className="foley-tag-add"
                    onClick={(e) => { e.stopPropagation(); setAdding(true); }}>+ tag</button>
          )}
        </div>
        <div className="foley-take-actions" onClick={(e) => e.stopPropagation()}>
          <button title="pin" className={isPinned ? "on" : ""} onClick={onPin}>
            {isPinned ? "★" : "☆"}
          </button>
          <button title="add to scene" onClick={onAddToScene}>＋</button>
        </div>
      </div>
    </div>
  );
}
