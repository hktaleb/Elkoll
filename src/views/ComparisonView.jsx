import { useT } from "../i18n/language.js";
// VIEW: the user's average price compared with others in the same price area.
export default function ComparisonView({ zone, headline, you, others, maxPrice, liveText, tip }) {
  const t = useT();
  const width = (v) => `${Math.max(4, (v / maxPrice) * 100)}%`;
  return (
    <div className="card comparison-card">
      <p className="eyebrow">{t("DU JÄMFÖRT MED ANDRA I {zone}", { zone })}</p>
      <p className="comparison-headline">{headline}</p>
      {you !== null && others !== null && (
        <div className="compare-bars">
          <div className="compare-row">
            <span>{t("Du")}</span>
            <span className="compare-track"><span className="compare-fill you" style={{ width: width(you) }} /></span>
            <strong>{you.toFixed(2)} kr</strong>
          </div>
          <div className="compare-row">
            <span>{t("Andra")}</span>
            <span className="compare-track"><span className="compare-fill others" style={{ width: width(others) }} /></span>
            <strong>{others.toFixed(2)} kr</strong>
          </div>
        </div>
      )}
      {liveText && (
        <p className="live-status"><span className="live-dot" aria-hidden="true" />{liveText}</p>
      )}
      {tip && <p className="info-bar tip">{tip}</p>}
    </div>
  );
}
