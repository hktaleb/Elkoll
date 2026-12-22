import { useEffect, useRef, useState } from "react";
import { useT } from "../i18n/language.js";

const MIN_PASSWORD = 8;

// VIEW: the "Skapa konto" dialog. The form text is local UI state; the presenter
// looks up the price area for the postcode and creates the account.
export default function SignupDialogView({
  busy, error, postcodeStatus, postcodeZone, onPostcodeChange, onSubmit, onClose, onLogin,
}) {
  const t = useT();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [postcode, setPostcode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const nameRef = useRef(null);
  const passwordOk = password.length >= MIN_PASSWORD;

  useEffect(() => {
    nameRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const postcodeHint = {
    found: t("Elområde: {zone} – räknas ut automatiskt", { zone: postcodeZone }),
    loading: t("Söker elområde…"),
    notFound: t("Hittar inte postnumret. Kontrollera siffrorna."),
    failed: t("Kunde inte hämta elområdet. Du kan välja plats på startsidan."),
  }[postcodeStatus] ?? t("Elområdet räknas ut automatiskt");

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form
        className="dialog dialog-wide"
        role="dialog"
        aria-modal="true"
        aria-labelledby="signup-title"
        onSubmit={(e) => {
          e.preventDefault();
          if (passwordOk) onSubmit({ name, email, password, postcode });
        }}
      >
        <div className="dialog-head">
          <h2 id="signup-title">{t("Skapa konto")}</h2>
          <button type="button" className="dialog-close" aria-label={t("Stäng")} onClick={onClose}>✕</button>
        </div>
        <p className="dialog-intro">{t("Spara dina apparater och följ hur mycket du sparar. Det är gratis.")}</p>

        <label className="field">
          <span>{t("Namn")}</span>
          <input ref={nameRef} type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} required />
        </label>

        <label className="field">
          <span>{t("E-post")}</span>
          <input
            type="email"
            autoComplete="email"
            placeholder={t("namn@exempel.se")}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>

        <label className="field">
          <span>{t("Lösenord")}</span>
          <div className="input-with-action">
            <input
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-describedby="password-hint"
              required
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)} aria-pressed={showPassword}>
              {showPassword ? t("Dölj") : t("Visa")}
            </button>
          </div>
          <small id="password-hint" className={passwordOk ? "hint ok" : "hint"}>
            {passwordOk ? t("✓ Minst 8 tecken") : t("Minst 8 tecken")}
          </small>
        </label>

        <label className="field">
          <span>{t("Postnummer")}</span>
          <input
            type="text"
            inputMode="numeric"
            autoComplete="postal-code"
            placeholder="123 45"
            value={postcode}
            onChange={(e) => {
              setPostcode(e.target.value);
              onPostcodeChange(e.target.value);
            }}
            aria-describedby="postcode-hint"
            required
          />
          <small id="postcode-hint" className={postcodeStatus === "found" ? "hint zone" : "hint"}>
            {postcodeHint}
          </small>
        </label>

        {error && <p className="form-error" role="alert">{t(error)}</p>}

        <button type="submit" className="btn-primary btn-block" disabled={busy || !passwordOk}>
          {busy ? t("Skapar konto…") : t("Skapa konto")}
        </button>

        <p className="dialog-foot">
          {t("Har du redan ett konto?")} <button type="button" className="link-btn" onClick={onLogin}>{t("Logga in")}</button>
        </p>
      </form>
    </div>
  );
}
