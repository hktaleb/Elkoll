// VIEW: layout of the savings page. The presenter passes in the finished parts.
export default function SavingsView({ header, monthPicker, kpis, chart, comparison, recent }) {
  return (
    <section className="savings-page">
      <div className="settings-head">
        {header}
        {monthPicker}
      </div>
      <div className="kpi-row">{kpis}</div>
      <div className="col">{chart}</div>
      <div className="col">{comparison}</div>
      <div className="full-row">{recent}</div>
    </section>
  );
}
