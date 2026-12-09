import { NavLink } from "react-router-dom";

const TABS = [
  { to: "/", label: "Start", end: true },
  { to: "/apparater", label: "Apparater" },
  { to: "/besparing", label: "Besparing" },
  { to: "/installningar", label: "InstÃ¤llningar" },
];

export default function BottomNav() {
  return (
    <nav className="bottom-nav" aria-label="Huvudmeny">
      {TABS.map((tab) => (
        <NavLink key={tab.to} to={tab.to} end={tab.end} className={({ isActive }) => (isActive ? "active" : "")}>
          {tab.label}
        </NavLink>
      ))}
    </nav>
  );
}
