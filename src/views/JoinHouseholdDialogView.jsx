import { useEffect, useRef, useState } from "react";
import { useT } from "../i18n/language.js";

// VIEW: "Gå med i ett hushåll" – the user types the code they got from the owner.
// The code is local UI state until the presenter gets it through onSend.
export default function JoinHouseholdDialogView({ currentCode, busy, error, onSend, onClose }) {
  const t = useT();
  const [code, setCode] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form
        className="dialog dialog-join"
        role="dialog"
        aria-modal="true"
        aria-labelledby="join-title"
        onSubmit={(e) => {
          e.preventDefault();
          onSend(code);
        }}
      >
        <h2 id="join-title">{t("Gå med i ett hushåll")}</h2>
        <p className="delete-text">
          {t("Be den som äger hushållet om koden. Ägaren måste godkänna dig innan ni delar apparater och besparing.")}
        </p>
        <label className="field">
          <span>{t("Hushållskod")}</span>
          <input ref={inputRef} type="text" placeholder={t("ELK-0000")} autoComplete="off" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} required />
        </label>
        {currentCode && (
          <p className="join-info">{t("Du lämnar ditt nuvarande hushåll ({code}) först när du blir godkänd.", { code: currentCode })}</p>
        )}
        {error && <p className="form-error" role="alert">{t(error)}</p>}
        <hr className="divider" />
        <div className="dialog-buttons">
          <button type="button" className="btn-secondary btn-md" onClick={onClose}>{t("Avbryt")}</button>
          <button type="submit" className="btn-primary btn-md" disabled={busy || !code.trim()}>
            {busy ? t("Skickar …") : t("Skicka förfrågan")}
          </button>
        </div>
      </form>
    </div>
  );
}
