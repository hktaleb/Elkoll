import { useT } from "../i18n/language.js";
// VIEW: table of the user's appliances with the best time today and the saving.
// Clicking a row selects it (details are shown in the side column).
export default function ApplianceListView({ rows, zone, selectedId, status, error, onSelect, onLogRun }) {
  const t = useT();
  return (
    <div className="card appliance-list">
      <div className="list-head">
        <h2>{t("Dina apparater")}</h2>
        <p>{t("Bästa tid räknas fram från dagens timpriser i {zone}. Klicka på en apparat för att se detaljer.", { zone })}</p>
        <p>{t("Tryck på Logga körning när du har kört en apparat, så räknar Elkoll ut vad det kostade och hur mycket du sparade.")}</p>
      </div>

      {status === "loading" && <p className="muted list-message" role="status">{t("Hämtar dina apparater…")}</p>}
      {status === "failed" && <p className="error list-message" role="alert">{t(error)}</p>}
      {status === "ready" && rows.length === 0 && (
        <p className="muted list-message">{t("Du har inga apparater än. Lägg till din första till höger.")}</p>
      )}

      {rows.length > 0 && (
        <div className="appliance-table" role="table" aria-label={t("Dina apparater")}>
          <div className="appliance-row table-head" role="row">
            <span role="columnheader">{t("APPARAT")}</span>
            <span role="columnheader">{t("EFFEKT")}</span>
            <span role="columnheader">{t("KÖRTID")}</span>
            <span role="columnheader">{t("BÄSTA TID IDAG")}</span>
            <span role="columnheader">{t("SPARA")}</span>
            <span />
          </div>
          {rows.map((r) => (
            <div
              key={r.id}
              role="row"
              tabIndex={0}
              aria-selected={r.id === selectedId}
              className={["appliance-row", r.id === selectedId && "selected", r.isNew && "new"].filter(Boolean).join(" ")}
              onClick={() => onSelect(r.id)}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onSelect(r.id)}
            >
              <span role="cell" className="appliance-name">
                {r.name}
                {r.isNew && <span className="new-badge">{t("NY")}</span>}
              </span>
              <span role="cell">{r.power}</span>
              <span role="cell">{r.runTime}</span>
              <span role="cell"><span className="time-chip">{r.window ?? "–"}</span></span>
              <span role="cell" className="saving">{r.saving ?? "–"}</span>
              <span role="cell" className="row-action">
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    onLogRun(r.id);
                  }}
                >
                  {t("Logga körning")}
                </button>
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
