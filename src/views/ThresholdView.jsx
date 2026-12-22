import { useT } from "../i18n/language.js";
const MAX = 6.0; // highest threshold the user can choose (kr/kWh)

// VIEW: the "Priströskel" card. Logged out everything is shown but locked (greyed out).
export default function ThresholdView({ locked, threshold, warn, onThresholdChange, onWarnChange }) {
  const t = useT();
  const percent = Math.min(100, (threshold / MAX) * 100);
  return (
    <div className="card settings-card threshold-card">
      <p className="eyebrow">{t("PRISTRÖSKEL")}</p>
      {locked && <p className="info-bar">{t("Standard 1.50 kr/kWh. Logga in för att ändra tröskel och varningar.")}</p>}

      <div className={locked ? "locked" : ""} aria-disabled={locked}>
        <div className="row-between">
          <div>
            <p className="setting-title">{t("Markera dyra timmar")}</p>
            <p className="setting-sub">{t("Timmar över tröskeln visas i orange i diagrammet på Start.")}</p>
          </div>
          <label className="unit-input">
            <input
              type="text"
              inputMode="decimal"
              key={threshold}
              defaultValue={threshold.toFixed(2)}
              disabled={locked}
              aria-label={t("Priströskel i kr per kWh")}
              onBlur={(e) => {
                const value = Number(e.target.value.replace(",", "."));
                if (value >= 0 && value <= MAX) onThresholdChange(value);
                else e.target.value = threshold.toFixed(2);
              }}
              onKeyDown={(e) => e.key === "Enter" && e.target.blur()}
            />
            <span>{t("kr/kWh")}</span>
          </label>
        </div>

        <div className="slider">
          <input
            type="range"
            min="0"
            max={MAX}
            step="0.05"
            value={threshold}
            disabled={locked}
            aria-label={t("Priströskel")}
            style={{ "--fill": `${percent}%` }}
            onChange={(e) => onThresholdChange(Number(e.target.value))}
          />
          <div className="slider-scale"><span>0.00</span><span>{(MAX / 2).toFixed(2)}</span><span>{MAX.toFixed(2)}</span></div>
        </div>

        <ul className="square-legend">
          <li><span style={{ background: "#2563EB" }} />{t("Billigast")}</li>
          <li><span style={{ background: "#F59E0B" }} />{t("Över tröskeln")}</li>
          <li><span style={{ background: "#DC2626" }} />{t("Dyrast")}</li>
        </ul>

        <hr className="divider" />

        <div className="row-between">
          <div>
            <p className="setting-title">{t("Varna vid dyr körning")}</p>
            <p className="setting-sub">{t("Visa en varning om du loggar en körning när priset är över tröskeln.")}</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={warn}
            aria-label={t("Varna vid dyr körning")}
            className={warn ? "switch on" : "switch"}
            disabled={locked}
            onClick={() => onWarnChange(!warn)}
          />
        </div>
      </div>
    </div>
  );
}
