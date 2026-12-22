import { useEffect, useRef, useState } from "react";
import { useT } from "../i18n/language.js";

// VIEW: the "Logga in" dialog over the page. The form text is local UI state;
// logging in is done by the presenter through onSubmit.
export default function LoginDialogView({ busy, error, resetSent, intro, onSubmit, onClose, onCreateAccount, onForgotPassword }) {
  const t = useT();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const emailRef = useRef(null);

  useEffect(() => {
    emailRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="login-title"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit(email, password);
        }}
      >
        <div className="dialog-head">
          <h2 id="login-title">{t("Logga in")}</h2>
          <button type="button" className="dialog-close" aria-label={t("Stäng")} onClick={onClose}>✕</button>
        </div>
        <p className="dialog-intro">{intro}</p>

        <label className="field">
          <span>{t("E-post")}</span>
          <input
            ref={emailRef}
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
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)} aria-pressed={showPassword}>
              {showPassword ? t("Dölj") : t("Visa")}
            </button>
          </div>
        </label>

        <button type="button" className="link-btn" onClick={() => onForgotPassword(email)}>
          {t("Glömt lösenordet?")}
        </button>
        {resetSent && <p className="form-ok" role="status">{t("Vi har skickat en länk för nytt lösenord till {email}.", { email })}</p>}
        {error && <p className="form-error" role="alert">{t(error)}</p>}

        <button type="submit" className="btn-primary btn-block" disabled={busy}>
          {busy ? t("Loggar in…") : t("Logga in")}
        </button>

        <p className="dialog-foot">
          {t("Ny här?")} <button type="button" className="link-btn" onClick={onCreateAccount}>{t("Skapa konto")}</button>
        </p>
      </form>
    </div>
  );
}
