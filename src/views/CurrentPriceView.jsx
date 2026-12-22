import { useT } from "../i18n/language.js";
// VIEW: the price this hour, compared with the threshold and the daily average.
export default function CurrentPriceView({ hourRange, price, underThreshold, percent, change, nextWindow }) {
  const t = useT();
  const parts = [];
  if (percent !== null) parts.push(t(percent <= 0 ? "{percent} % under dagens snitt." : "{percent} % över dagens snitt.", { percent: Math.abs(percent) }));
  const sentence = [];
  if (change) sentence.push(t(change.rising ? "priset stiger från kl {hour}" : "priset sjunker från kl {hour}", { hour: change.hour }));
  if (nextWindow) sentence.push(t("nästa billiga fönster är {window}", { window: nextWindow }));
  if (sentence.length) {
    const text = sentence.join(" – ");
    parts.push(text.charAt(0).toUpperCase() + text.slice(1) + ".");
  }

  return (
    <div className="card">
      <p className="eyebrow">{t("JUST NU · KL {range}", { range: hourRange })}</p>
      <div className="price-row">
        <p className="price-now">{price.toFixed(2)} kr/kWh</p>
        <span className={underThreshold ? "status-badge under" : "status-badge over"}>
          {underThreshold ? t("Under din tröskel") : t("Över din tröskel")}
        </span>
      </div>
      {parts.length > 0 && <p className="muted small">{parts.join(" ")}</p>}
    </div>
  );
}
