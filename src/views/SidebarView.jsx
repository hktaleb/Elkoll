import { NavLink } from "react-router-dom";
import { NAV_ITEMS } from "./navItemsView.js";
import { NAV_ICONS } from "./navIconsView.jsx";
import { useT } from "../i18n/language.js";

// VIEW: left sidebar on wide screens. Logged out: account buttons at the bottom.
// Logged in: the user's name and e-mail at the bottom.
// badges: a red number per page, e.g. { "/installningar": 1 } for a new request to join the household.
export default function SidebarView({ user, badges = {}, onLogin, onCreateAccount, onNeedLogin }) {
  const t = useT();
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">
          <rect width="36" height="36" rx="9" fill="#2563EB" />
          <polygon points="20,6 10,20 17,20 15,30 26,15 19,15" fill="#ffffff" />
        </svg>
        <span>Elkoll</span>
      </div>

      <nav className="sidebar-nav" aria-label={t("Huvudmeny")}>
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) => (isActive ? "active" : "")}
            onClick={(e) => {
              if (item.needsLogin && !user) {
                e.preventDefault();
                onNeedLogin(item.to);
              }
            }}
          >
            <svg className="nav-icon" width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">{NAV_ICONS[item.icon]}</svg>
            {t(item.label)}
            {badges[item.to] > 0 && (
              <span className="nav-badge" aria-label={t("{count} ny", { count: badges[item.to] })}>{badges[item.to]}</span>
            )}
          </NavLink>
        ))}
      </nav>

      {user && (
        <div className="sidebar-user">
          <span className="avatar" aria-hidden="true">{user.name.charAt(0).toUpperCase()}</span>
          <div>
            <p className="user-name">{user.name}</p>
            <p className="user-email">{user.email}</p>
          </div>
        </div>
      )}

      {!user && (
        <div className="sidebar-account">
          <p>{t("Logga in för att spara apparater och se din besparing.")}</p>
          <button type="button" className="btn-primary" onClick={onLogin}>{t("Logga in")}</button>
          <button type="button" className="btn-secondary" onClick={onCreateAccount}>{t("Skapa konto")}</button>
        </div>
      )}
    </aside>
  );
}
