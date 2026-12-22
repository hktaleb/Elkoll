import { useT } from "../i18n/language.js";
// VIEW: details for the selected appliance: best time, a small price curve and the saving.
export default function BestTimeView({ detail, onLogRun, onEdit }) {
  const t = useT();
  return (
    <div className="card best-time">
      <p className="eyebrow">{t("BÄSTA TIDEN")} · {detail.name.toUpperCase()}</p>
      <div className="best-window">
        <span className="best-range">{detail.window}</span>
        {detail.when && <span className="best-when">{detail.when}</span>}
      </div>
      <p className="best-info">{detail.info}</p>
      <div className="mini-curve" aria-hidden="true">
        {detail.bars.map((b) => (
          <span key={b.hour} className={b.inWindow ? "in-window" : ""} style={{ height: `${b.percent}%` }} />
        ))}
      </div>
      {detail.bars.length > 0 && (
        <div className="mini-axis" aria-hidden="true">
          {[0, Math.floor(detail.bars.length / 2), detail.bars.length - 1].map((i) => (
            <span key={i}>{String(detail.bars[i].hour).padStart(2, "0")}:00</span>
          ))}
        </div>
      )}
      <p className="saving-box">
        <strong>{t("Spara {amount}", { amount: detail.saving })}</strong> {t("jämfört med dyraste tiden ({range})", { range: detail.worstWindow })}
      </p>
      {detail.windNote && <p className="caption">{detail.windNote}</p>}
      <div className="button-row">
        {detail.loggedToday ? (
          <button type="button" className="btn-logged btn-md" onClick={onLogRun} title={t("Logga en körning till")}>{t("✓ Loggad")}</button>
        ) : (
          <button type="button" className="btn-primary btn-md" onClick={onLogRun}>{t("Logga körning")}</button>
        )}
        <button type="button" className="btn-secondary btn-md" onClick={onEdit}>{t("Ändra apparat")}</button>
      </div>
    </div>
  );
}
