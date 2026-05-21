import { PROMPT_PRESETS, type PresetItem } from "../presets";

interface CatalogProps {
  search: string;
  setSearch: (v: string) => void;
  applyPreset: (item: { text: string; dur: number }, key: string) => void;
  activePresetId: string | null;
}

export function Catalog({ search, setSearch, applyPreset, activePresetId }: CatalogProps) {
  const filtered = (items: PresetItem[]) =>
    !search
      ? items
      : items.filter((it) => it.text.toLowerCase().includes(search.toLowerCase()));
  return (
    <div className="foley-catalog">
      <div className="foley-cat-h">
        <div className="ti">Card catalog</div>
        <div className="num">{PROMPT_PRESETS.reduce((a, c) => a + c.items.length, 0)} cards</div>
      </div>
      <div className="foley-cat-search">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="rummage through the drawer…"
        />
      </div>
      <div className="foley-cat-list">
        {PROMPT_PRESETS.map((cat) => {
          const items = filtered(cat.items);
          if (!items.length) return null;
          return (
            <div className="foley-cat-section" key={cat.category}>
              <div className="foley-cat-section-h">
                <span>· {cat.category} ·</span>
                <span>{items.length}</span>
              </div>
              {items.map((it) => {
                const key = `${cat.category}:${it.text}`;
                return (
                  <div
                    key={key}
                    className={`foley-card ${activePresetId === key ? "active" : ""}`}
                    onClick={() => applyPreset(it, key)}
                  >
                    <div className="text">{it.text}</div>
                    <div className="meta">
                      <span>#{cat.tag}</span>
                      <span>{it.dur}s</span>
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}
