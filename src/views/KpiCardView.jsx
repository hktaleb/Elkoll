// VIEW: one key figure card (label, big value, small note, optional split bar).
export default function KpiCardView({ label, value, note, noteTone, split }) {
  return (
    <div className="card kpi-card">
      <p className="kpi-label">{label}</p>
      <p className="kpi-value">{value}</p>
      {note && <p className={noteTone === "good" ? "kpi-note good" : "kpi-note"}>{note}</p>}
      {split && (
        <div className="split-bar" aria-hidden="true">
          {split.map((s) => (
            <span key={s.name} style={{ flexGrow: s.value, background: s.color }} />
          ))}
        </div>
      )}
    </div>
  );
}
