import { useState } from "react";
import { useT } from "../i18n/language.js";

const PIN = (
  <svg width="16" height="22" viewBox="0 0 16 22">
    <path d="M8 1a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7z" fill="none" stroke="#2563EB" strokeWidth="2" />
    <circle cx="8" cy="8" r="2.5" fill="none" stroke="#2563EB" strokeWidth="2" />
  </svg>
);

// VIEW: the "Plats" card.
// Logged out the row opens Start (where the place is chosen).
// Logged in the row shows the postcode; clicking it lets the user change the postcode.
export default function LocationSettingView({ label, value, caption, editable, lookupText, lookupOk, onOpen, onPostcodeChange, onSave }) {
  const t = useT();
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState("");

  return (
    <div className="card settings-card">
      <p className="eyebrow">{t("PLATS")}</p>
      {editing ? (
        <form
          className="place-row place-edit"
          onSubmit={(e) => {
            e.preventDefault();
            if (lookupOk) {
              onSave();
              setEditing(false);
            }
          }}
        >
          <span className="place-icon" aria-hidden="true">{PIN}</span>
          <label className="place-edit-field">
            <span className="sr-only">{t("Postnummer")}</span>
            <input
              autoFocus
              inputMode="numeric"
              placeholder="123 45"
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                onPostcodeChange(e.target.value);
              }}
            />
          </label>
          <span className={lookupOk ? "hint zone" : "hint"}>{lookupText}</span>
          <button type="button" className="btn-secondary btn-sm" onClick={() => setEditing(false)}>{t("Avbryt")}</button>
          <button type="submit" className="btn-primary btn-sm" disabled={!lookupOk}>{t("Spara")}</button>
        </form>
      ) : (
        <button type="button" className="place-row" onClick={editable ? () => setEditing(true) : onOpen}>
          <span className="place-icon" aria-hidden="true">{PIN}</span>
          <span className="place-label">{label}</span>
          <span className="place-value">{value}</span>
          <span className="place-chevron" aria-hidden="true">›</span>
        </button>
      )}
      <p className="caption">{caption}</p>
    </div>
  );
}
