import { useEffect, useRef, useState } from "react";
import { useT } from "../i18n/language.js";

// VIEW: "Radera ditt konto?" – the user confirms with the password.
// The password is local UI state until the presenter gets it through onConfirm.
export default function DeleteAccountDialogView({ householdCode, busy, error, onConfirm, onClose }) {
  const t = useT();
  const [password, setPassword] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && !busy && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [busy, onClose]);

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && !busy && onClose()}>
      <form
        className="dialog dialog-delete"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-title"
        aria-describedby="delete-text"
        onSubmit={(e) => {
          e.preventDefault();
          onConfirm(password);
        }}
      >
        <h2 id="delete-title">{t("Radera ditt konto?")}</h2>
        <p id="delete-text" className="delete-text">
          {t("Dina apparater, loggade körningar och besparingar tas bort för alltid.")}
          {householdCode && " " + t("Du lämnar också hushållet {code}.", { code: householdCode })} {t("Det går inte att ångra.")}
        </p>
        <label className="field">
          <span>{t("Bekräfta med ditt lösenord")}</span>
          <input ref={inputRef} type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        {error && <p className="form-error" role="alert">{t(error)}</p>}
        <hr className="divider" />
        <div className="dialog-buttons">
          <button type="button" className="btn-secondary btn-md" onClick={onClose} disabled={busy}>{t("Avbryt")}</button>
          <button type="submit" className="btn-danger-solid btn-md" disabled={busy || !password}>
            {busy ? t("Raderar …") : t("Radera konto permanent")}
          </button>
        </div>
      </form>
    </div>
  );
}
