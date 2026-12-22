import { useT } from "../i18n/language.js";
// VIEW: bar chart of saved kronor per month. The last (selected) month is highlighted.
export default function MonthlySavingsView({ months, empty }) {
  const t = useT();
  const max = Math.max(1, ...months.map((m) => m.value));
  return (
    <div className="card monthly-card">
      <h2>{t("Sparat per månad")}</h2>
      <p className="muted">{t("Jämfört med att köra apparaterna under dyraste timmarna.")}</p>
      <div className="month-bars">
        {months.map((m) => (
          <div key={m.key} className={m.current ? "month-bar current" : "month-bar"}>
            <span className="month-value">{Math.round(m.value)} kr</span>
            <span className="month-fill" style={{ height: `${(m.value / max) * 128.8}px` }} />
            <span className="month-label">{m.label}</span>
          </div>
        ))}
      </div>
      {empty && <p className="chart-empty">{t("Inga körningar loggade än.")}</p>}
    </div>
  );
}
