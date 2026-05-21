export function TopBar() {
  return (
    <div className="foley-topbar">
      <div className="foley-brand">
        Foley <b>Room</b>
      </div>
      <span className="foley-tag">a sound effects bench</span>
      <div className="foley-tabs">
        <button className="foley-tab on">workbench</button>
        <button className="foley-tab" title="not in this prototype">
          scenes
        </button>
        <button className="foley-tab" title="not in this prototype">
          library
        </button>
      </div>
      <div className="foley-top-right">
        <span>
          <span className="engine-dot" />
          engine ready · sa3-small-sfx
        </span>
        <span className="session">
          session · <span style={{ color: "#e9c66f" }}>rooftop chase v3</span>
        </span>
        <span className="foley-avatar">a</span>
      </div>
    </div>
  );
}
