import { useT } from "../i18n/language.js";
// VIEW: the "Hushåll" card.
// Logged out: explains households. Logged in: the household code, its members,
// requests to join it, and the user's own pending request to join another household.
export default function HouseholdView({
  user, household, copied, requests, outgoing,
  onLogin, onCopyCode, onJoin, onLeave, onCancelRequest, onApprove, onDecline,
}) {
  const t = useT();
  return (
    <div className="card settings-card household-card">
      <p className="eyebrow">{t("HUSHÅLL")}</p>
      {!user && (
        <>
          <p className="card-text">
            {t("Med ett konto kan du skapa ett hushåll eller gå med i ett, så ser ni samma apparater och besparing.")}
          </p>
          <button type="button" className="btn-secondary btn-md" onClick={onLogin}>{t("Logga in")}</button>
        </>
      )}
      {user && !household.code && (
        <p className="card-text muted">{household.status === "failed" ? t("Kunde inte hämta hushållet.") : t("Hämtar hushållet…")}</p>
      )}
      {user && household.code && (
        <>
          {outgoing && (
            <div className="pending-box" role="status">
              <strong>{t("⏳ Väntar på godkännande")}</strong>
              <span>{t("Du har bett om att gå med i hushåll {code}. Ägaren får en notis och behöver godkänna dig.", { code: outgoing.code })}</span>
              <button type="button" className="danger-link small" onClick={onCancelRequest}>{t("Avbryt förfrågan")}</button>
            </div>
          )}
          {requests.map((r) => (
            <div key={r.uid} className="request-box">
              <div className="request-row">
                <span className="avatar" style={{ background: r.color }} aria-hidden="true">{r.initial}</span>
                <div>
                  <p className="request-title">{r.title}</p>
                  <p className="request-sub">{r.sub}</p>
                </div>
              </div>
              <div className="request-buttons">
                <button type="button" className="btn-secondary btn-sm2" onClick={() => onDecline(r.uid)}>{t("Neka")}</button>
                <button type="button" className="btn-primary btn-sm2" onClick={() => onApprove(r.uid)}>{t("Godkänn")}</button>
              </div>
            </div>
          ))}
          <div className="code-row">
            <span className="household-code">{household.code}</span>
            <button type="button" className={copied ? "btn-secondary btn-md btn-copied" : "btn-secondary btn-md"} onClick={onCopyCode}>
              {copied ? t("✓ Kopierad") : t("Kopiera")}
            </button>
          </div>
          <p className="caption">{t("Dela koden så ser alla i hushållet samma apparater och besparing.")}</p>
          <ul className="members">
            {household.members.map((m) => (
              <li key={m.uid}>
                <span className="avatar" style={{ background: m.color }} aria-hidden="true">{m.name.charAt(0).toUpperCase()}</span>
                <span className="member-name">{m.name}</span>
                <span className={m.isNew ? "member-role new" : "member-role"}>{m.roleText}</span>
              </li>
            ))}
          </ul>
          <div className="button-row">
            <button type="button" className="btn-secondary btn-md" onClick={onJoin} disabled={Boolean(outgoing)}>
              {t("Gå med i ett annat hushåll")}
            </button>
            <button type="button" className="btn-secondary btn-md btn-danger" onClick={onLeave} disabled={household.members.length <= 1}>
              {t("Lämna")}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
