import { useT } from "../i18n/language.js";
// VIEW: the "Konto" card. Logged out: why to log in, with two buttons.
// Logged in: the user, with "Radera konto" and "Logga ut".
export default function AccountCardView({ user, onLogin, onCreateAccount, onDeleteAccount, onLogout }) {
  const t = useT();
  return (
    <div className="card settings-card account-card">
      <p className="eyebrow">{t("KONTO")}</p>
      {user ? (
        <div className="row-between">
          <div className="account-user">
            <span className="avatar avatar-lg" aria-hidden="true">{user.name.charAt(0).toUpperCase()}</span>
            <div>
              <p className="row-title">{user.name}</p>
              <p className="account-email">{user.email}</p>
            </div>
          </div>
          <div className="button-row">
            <button type="button" className="btn-secondary btn-md btn-danger" onClick={onDeleteAccount}>{t("Radera konto")}</button>
            <button type="button" className="btn-secondary btn-md" onClick={onLogout}>{t("Logga ut")}</button>
          </div>
        </div>
      ) : (
        <div className="row-between">
          <div>
            <p className="row-title">{t("Du är inte inloggad")}</p>
            <p className="row-sub">{t("Logga in för att spara apparater, priströskel och hushåll.")}</p>
          </div>
          <div className="button-row">
            <button type="button" className="btn-secondary btn-md" onClick={onCreateAccount}>{t("Skapa konto")}</button>
            <button type="button" className="btn-primary btn-md" onClick={onLogin}>{t("Logga in")}</button>
          </div>
        </div>
      )}
    </div>
  );
}
