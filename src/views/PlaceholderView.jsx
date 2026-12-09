// VIEW: temporary screen for features that are planned but not built yet.
export default function PlaceholderView({ title, planned }) {
  return (
    <section>
      <header className="page-header">
        <p className="eyebrow">ELKOLL</p>
        <h1>{title}</h1>
      </header>
      <div className="card">
        <p className="muted">Kommer snart.</p>
        <p>{planned}</p>
      </div>
    </section>
  );
}
