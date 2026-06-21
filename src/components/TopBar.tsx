export function TopBar() {
  return (
    <header className="topbar">
      <div className="brand">
        <span className="brand-sigil" aria-hidden />
        <div className="brand-text">
          <h1 className="brand-title">Ember</h1>
          <p className="brand-tag">
            A journal that remembers — and notices what you can't ·
            <span className="brand-built"> built on HydraDB</span>
          </p>
        </div>
      </div>
    </header>
  );
}
