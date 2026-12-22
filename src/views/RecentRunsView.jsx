import { useState } from "react";
import { useT } from "../i18n/language.js";

const SHOWN = 3;

// VIEW: table of the latest logged runs. "Visa alla" shows the whole list.
export default function RecentRunsView({ title, rows, failed, emptyText }) {
  const t = useT();
  const [all, setAll] = useState(false);
  const shown = all ? rows : rows.slice(0, SHOWN);
  return (
    <div className="card recent-card">
      <div className="recent-head">
        <h2>{title}</h2>
        {rows.length > SHOWN && (
          <button type="button" className="link-btn" onClick={() => setAll(!all)}>
            {all ? t("Visa färre ←") : t("Visa alla {count} →", { count: rows.length })}
          </button>
        )}
      </div>
      {failed && <p className="error list-message" role="alert">{t("Kunde inte hämta dina körningar.")}</p>}
      {failed ? null : rows.length === 0 ? (
        <p className="muted list-message">
          {emptyText ?? t("Du har inte loggat några körningar än. Tryck på Logga körning under Apparater när du kör en apparat.")}
        </p>
      ) : (
        <div className="runs-table" role="table" aria-label={title}>
          <div className="run-row table-head" role="row">
            <span role="columnheader">{t("DATUM")}</span>
            <span role="columnheader">{t("APPARAT")}</span>
            <span role="columnheader">{t("TID")}</span>
            <span role="columnheader">{t("FÖRBRUKNING")}</span>
            <span role="columnheader">{t("BETALT")}</span>
            <span role="columnheader">{t("SPARAT")}</span>
          </div>
          {shown.map((r) => (
            <div key={r.id} className="run-row" role="row">
              <span role="cell">{r.date}</span>
              <span role="cell" className="appliance-name">{r.name}</span>
              <span role="cell">{r.time}</span>
              <span role="cell">{r.kwh}</span>
              <span role="cell">{r.paid}</span>
              <span role="cell" className="saving">{r.saved}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
