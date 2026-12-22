import { useEffect } from "react";
import { useT } from "../i18n/language.js";

// VIEW: the "Logga körning" dialog. All numbers and texts come from the presenter.
// option: "best" (the cheapest time that day) or "custom" (own start time and length).
export default function LogRunDialogView({
  applianceLabel, day, option, best, startOptions, start, duration, durationError, warning,
  busy, error, submitLabel, onDay, onOption, onStart, onDuration, onSubmit, onClose,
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
        className="dialog dialog-log"
        role="dialog"
        aria-modal="true"
        aria-labelledby="log-title"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
      >
        <div className="dialog-head">
          <div className="dialog-title">
            <h2 id="log-title">{t("Logga körning")}</h2>
            <p>{applianceLabel}</p>
          </div>
          <button type="button" className="dialog-close" aria-label={t("Stäng")} onClick={onClose}>✕</button>
        </div>
        <p className="log-intro">{t("Spara att du har kört apparaten. Elkoll räknar ut vad körningen kostade och hur mycket du sparade jämfört med den dyraste tiden.")}</p>

        <div className="log-group">
          <span className="log-label">{t("Dag")}</span>
          <div className="segmented segmented-lg" role="group" aria-label={t("Dag")}>
            {[["today", t("Idag")], ["yesterday", t("Igår")]].map(([value, text]) => (
              <button key={value} type="button" className={day === value ? "active" : ""} aria-pressed={day === value} onClick={() => onDay(value)}>
                {text}
              </button>
            ))}
          </div>
        </div>

        <span className="log-label">{t("När körde du?")}</span>

        <label className={option === "best" ? "log-option selected" : "log-option"}>
          <input type="radio" name="when" checked={option === "best"} onChange={() => onOption("best")} />
          <span className="log-option-text">
            <strong>{day === "today" ? t("Billigaste tiden idag") : t("Billigaste tiden igår")}</strong>
            <span className="ok">{best ? best.info : t("Hämtar priser …")}</span>
          </span>
          {best && <span className="log-option-time">{best.range}</span>}
        </label>

        <div className={option === "custom" ? "log-option custom selected" : "log-option custom"}>
          <label className="log-option-row">
            <input type="radio" name="when" checked={option === "custom"} onChange={() => onOption("custom")} />
            <span className="log-option-text">
              <strong>{t("Välj starttid och längd")}</strong>
              <span>{option === "custom" ? t("Ange hur länge programmet tar") : t("T.ex. om tvätten tar 47 minuter")}</span>
            </span>
          </label>
          {option === "custom" && (
            <div className="log-fields">
              <label className="field">
                <span>Start</span>
                <select value={start} onChange={(e) => onStart(Number(e.target.value))}>
                  {startOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </label>
              <label className="field">
                <span>{t("Tar")}</span>
                <input value={duration} onChange={(e) => onDuration(e.target.value)} placeholder={t("0 h 47 min")} aria-invalid={Boolean(durationError)} />
                {durationError && <em className="form-error">{t(durationError)}</em>}
              </label>
            </div>
          )}
        </div>

        {warning && (
          <div className="log-warning" role="status">
            <strong>⚠ {warning.title}</strong>
            <span>{warning.text}</span>
          </div>
        )}
        {error && <p className="form-error" role="alert">{t(error)}</p>}

        <hr className="divider" />
        <div className="dialog-buttons">
          <button type="button" className="btn-secondary btn-md" onClick={onClose}>{t("Avbryt")}</button>
          <button type="submit" className="btn-primary btn-md" disabled={busy}>{busy ? t("Sparar …") : submitLabel}</button>
        </div>
      </form>
    </div>
  );
}
