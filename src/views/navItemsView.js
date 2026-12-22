// The four main pages, shared by the sidebar (desktop) and the bottom menu (mobile).
// needsLogin: logged-out users get the login dialog instead of the page.
export const NAV_ITEMS = [
  { to: "/", label: "Start", icon: "start", end: true },
  { to: "/apparater", label: "Apparater", icon: "appliances", needsLogin: true },
  { to: "/besparing", label: "Besparing", icon: "savings", needsLogin: true },
  { to: "/installningar", label: "Inställningar", icon: "settings" },
];
