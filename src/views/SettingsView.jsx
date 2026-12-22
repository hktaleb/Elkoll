// VIEW: layout of the settings page. The presenter passes in the finished cards.
export default function SettingsView({ header, status, left, right }) {
  return (
    <section className="settings-page">
      <div className="settings-head">
        {header}
        {status}
      </div>
      <div className="col">{left}</div>
      <div className="col">{right}</div>
    </section>
  );
}
