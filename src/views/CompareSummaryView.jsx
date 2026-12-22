import { useT } from "../i18n/language.js";
// VIEW: grey summary row under the compare chart (averages, difference, cheapest windows).
export default function CompareSummaryView({ status, todayAverage, otherLabel, otherAverage, difference, cheaper, windows }) {
  const t = useT();
  if (status === "loading" || status === "idle") return <p className="compare-summary muted">{t("Hämtar priser att jämföra med …")}</p>;
  if (status === "failed") return <p className="compare-summary error">{t("Kunde inte hämta priserna för den dagen.")}</p>;
  return (
    <dl className="compare-summary">
      <div>
        <dt>{t("Snitt idag")}</dt>
        <dd>{todayAverage.toFixed(2)} kr/kWh</dd>
      </div>
      <div>
        <dt>{t("Snitt {day}", { day: otherLabel })}</dt>
        <dd>{otherAverage.toFixed(2)} kr/kWh</dd>
      </div>
      <div>
        <dt>{t("Skillnad")}</dt>
        <dd className={cheaper ? "better" : "worse"}>{difference}</dd>
      </div>
      <div>
        <dt>{t("Billigaste fönstret")}</dt>
        <dd>{windows}</dd>
      </div>
    </dl>
  );
}
