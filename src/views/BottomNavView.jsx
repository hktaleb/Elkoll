import { NavLink } from "react-router-dom";
import { NAV_ITEMS } from "./navItemsView.js";
import { NAV_ICONS } from "./navIconsView.jsx";
import { useT } from "../i18n/language.js";

// VIEW: bottom menu, shown on mobile only (the sidebar replaces it on wide screens).
export default function BottomNavView({ user, badges = {}, onNeedLogin }) {
  const t = useT();
  return (
    <nav className="bottom-nav" aria-label={t("Huvudmeny")}>
      {NAV_ITEMS.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          end={tab.end}
          className={({ isActive }) => (isActive ? "active" : "")}
          onClick={(e) => {
            if (tab.needsLogin && !user) {
              e.preventDefault();
              onNeedLogin(tab.to);
            }
          }}
        >
          <svg className="nav-icon" width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">{NAV_ICONS[tab.icon]}</svg>
          <span>{t(tab.label)}</span>
          {badges[tab.to] > 0 && <span className="nav-badge" aria-label={t("{count} ny", { count: badges[tab.to] })}>{badges[tab.to]}</span>}
        </NavLink>
      ))}
    </nav>
  );
}
