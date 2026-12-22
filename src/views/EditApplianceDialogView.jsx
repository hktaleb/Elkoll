import { useEffect } from "react";
import { useT } from "../i18n/language.js";

// VIEW: the "Ändra apparat" dialog. The field values live in the presenter,
// which also works out the preview line ("Bästa tid idag: 02–04 · spara 6.14 kr").
export default function EditApplianceDialogView({
  name, kw, hours, preview, busy, error, onName, onKw, onHours, onSave, onRemove, onClose,
}) {
  const t = useT();
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form
        className="dialog dialog-edit"
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-title"
        onSubmit={(e) => {
          e.preventDefault();
          onSave();
        }}
      >
        <div className="dialog-head">
          <h2 id="edit-title">{t("Ändra apparat")}</h2>
          <button type="button" className="dialog-close" aria-label={t("Stäng")} onClick={onClose}>✕</button>
        </div>

        <label className="field">
          <span>{t("Namn")}</span>
          <input type="text" value={name} onChange={(e) => onName(e.target.value)} required />
        </label>
        <div className="field-pair">
          <label className="field">
            <span>{t("Effekt")}</span>
            <div className="unit-field">
              <input type="text" inputMode="decimal" aria-label={t("Effekt i kW")} value={kw} onChange={(e) => onKw(e.target.value)} required />
              <span>kW</span>
            </div>
          </label>
          <label className="field">
            <span>{t("Körtid")}</span>
            <div className="unit-field">
              <input type="text" inputMode="decimal" aria-label={t("Körtid i timmar")} value={hours} onChange={(e) => onHours(e.target.value)} required />
              <span>h</span>
            </div>
          </label>
        </div>

        {preview && <p className="edit-preview">{preview}</p>}
        {error && <p className="form-error" role="alert">{t(error)}</p>}

        <hr className="divider" />
        <div className="dialog-buttons spread">
          <button type="button" className="danger-link" onClick={onRemove} disabled={busy}>{t("Ta bort apparat")}</button>
          <div className="dialog-buttons">
            <button type="button" className="btn-secondary btn-md" onClick={onClose}>{t("Avbryt")}</button>
            <button type="submit" className="btn-primary btn-md" disabled={busy}>{busy ? t("Sparar …") : t("Spara ändringar")}</button>
          </div>
        </div>
      </form>
    </div>
  );
}
