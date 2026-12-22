import { useState } from "react";
import { useT } from "../i18n/language.js";

// VIEW: form to add an appliance. The form text is local UI state until it is saved.
export default function AddApplianceView({ saving, error, onSave }) {
  const t = useT();
  const [name, setName] = useState("");
  const [kw, setKw] = useState("2.0");
  const [hours, setHours] = useState("1.5");

  return (
    <form
      className="card settings-card add-appliance"
      onSubmit={async (e) => {
        e.preventDefault();
        const toNumber = (text) => Number(String(text).replace(",", "."));
        const ok = await onSave({ name: name.trim(), kw: toNumber(kw), hours: toNumber(hours) });
        if (ok) setName("");
      }}
    >
      <p className="eyebrow">{t("LÄGG TILL APPARAT")}</p>
      <label className="field">
        <span>{t("Namn")}</span>
        <input type="text" placeholder={t("t.ex. Värmepump")} value={name} onChange={(e) => setName(e.target.value)} required />
      </label>
      <div className="field-pair">
        <label className="field">
          <span>{t("Effekt")}</span>
          <div className="unit-field">
            <input type="text" inputMode="decimal" pattern="[0-9]+([.,][0-9]+)?" aria-label={t("Effekt i kW")} value={kw} onChange={(e) => setKw(e.target.value)} required />
            <span>kW</span>
          </div>
        </label>
        <label className="field">
          <span>{t("Körtid")}</span>
          <div className="unit-field">
            <input type="text" inputMode="decimal" pattern="[0-9]+([.,][0-9]+)?" aria-label={t("Körtid i timmar")} value={hours} onChange={(e) => setHours(e.target.value)} required />
            <span>h</span>
          </div>
        </label>
      </div>
      <p className="caption">{t("Effekten står i manualen.")}</p>
      {error && <p className="form-error" role="alert">{t(error)}</p>}
      <button type="submit" className="btn-primary btn-md add-btn" disabled={saving}>
        {saving ? t("Sparar…") : t("+ Spara apparat")}
      </button>
    </form>
  );
}
