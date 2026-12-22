import { useT } from "../i18n/language.js";
// Placeholder curve shown behind the loading message (typical day: cheap at night, peaks morning/evening).
const SHAPE = [0.6, 0.55, 0.5, 0.47, 0.5, 0.64, 0.92, 1.35, 1.6, 1.28, 1.05, 0.94, 0.88, 0.84, 0.9, 1.1, 1.45, 1.9, 2.1, 1.75, 1.3, 1.0, 0.8, 0.7];
const TICKS = ["2.2", "1.65", "1.1", "0.55", "0"];

// VIEW: the price chart card while the prices are loading (grey bars and a message).
export default function PriceChartLoadingView({ zone }) {
  const t = useT();
  return (
    <div className="card chart-card chart-loading" aria-busy="true">
      <div className="chart-head">
        <div>
          <h2>{t("Elpris per timme (kr/kWh)")}</h2>
          <p className="muted">{t("Inklusive energiskatt och moms. Nätavgift och elbolagets påslag tillkommer.")}</p>
        </div>
        <div className="chart-controls">
          <div className="segmented" role="group" aria-label={t("Välj dag")}>
            <button type="button" className="active" aria-pressed="true" disabled>{t("Idag")}</button>
            <button type="button" aria-pressed="false" disabled>{t("Imorgon")}</button>
          </div>
        </div>
      </div>
      <div className="skeleton-chart" aria-hidden="true">
        <div className="skeleton-ticks">{TICKS.map((t) => <span key={t}>{t}</span>)}</div>
        <div className="skeleton-plot">
          {SHAPE.map((v, i) => <span key={i} style={{ height: `${(v / 2.2) * 100}%` }} />)}
        </div>
        <div className="skeleton-hours">{["00", "04", "08", "12", "16", "20"].map((h) => <span key={h}>{h}</span>)}</div>
      </div>
      <div className="loading-box" role="status">
        <span className="spinner" aria-hidden="true" />
        <p className="loading-title">{t("Hämtar dagens priser för {zone} …", { zone })}</p>
        <p className="loading-sub">{t("Du kan fortsätta använda appen under tiden.")}</p>
      </div>
    </div>
  );
}
