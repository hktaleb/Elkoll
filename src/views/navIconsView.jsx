// Icon shapes for the four menu items (filled, with a thin dark outline, as in the prototype).
// Only data (SVG shapes), like navItemsView.js: the sidebar and the bottom menu each draw their own <svg>.
export const NAV_ICONS = {
  start: <path d="M10 2.5 2.5 9v8.5h5.5v-5h4v5h5.5V9z" />,
  appliances: (
    <>
      <rect x="6.5" y="2" width="2" height="5" rx="1" />
      <rect x="11.5" y="2" width="2" height="5" rx="1" />
      <path d="M3.5 7h13v2.5a6.5 6.5 0 0 1-5 6.3V18.5h-3v-2.7a6.5 6.5 0 0 1-5-6.3z" />
    </>
  ),
  savings: (
    <>
      <rect x="2.5" y="12" width="3.5" height="6" />
      <rect x="8.25" y="8" width="3.5" height="10" />
      <rect x="14" y="3" width="3.5" height="15" />
    </>
  ),
  settings: (
    <>
      <rect x="2" y="5" width="16" height="1.6" />
      <rect x="2" y="13.4" width="16" height="1.6" />
      <rect x="5" y="2.5" width="3.5" height="6.6" rx="0.5" />
      <rect x="11.5" y="10.9" width="3.5" height="6.6" rx="0.5" />
    </>
  ),
};
