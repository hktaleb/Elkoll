import { useEffect, useState } from "react";
import { useT } from "../i18n/language.js";

// VIEW: search for a municipality; the price zone (elområde) follows from it.
// All data comes as props: the view does not know the model.
// onSelectMunicipality(name) returns false if no municipality has that name.
export default function LocationView({ location, municipalityNames, zoneLabels, onSelectMunicipality, onSelectZone }) {
  const t = useT();
  const [text, setText] = useState(location.municipality);
  const [unknown, setUnknown] = useState(false);
  const [open, setOpen] = useState(false); // the suggestion list under the field
  const [active, setActive] = useState(0); // highlighted suggestion (arrow keys)

  // Keep the chosen municipality visible in the field.
  useEffect(() => {
    setText(location.municipality);
  }, [location.municipality]);

  function submit(value) {
    const found = onSelectMunicipality(value);
    setUnknown(!found && value.trim() !== "");
    setOpen(false);
  }

  // Suggestions: names that start with the text first, then names that contain it. At most 6.
  // (Own list instead of <datalist>, which many mobile browsers do not show.)
  const query = text.trim().toLowerCase();
  const suggestions =
    query === "" || text === location.municipality
      ? []
      : [
          ...municipalityNames.filter((n) => n.toLowerCase().startsWith(query)),
          ...municipalityNames.filter((n) => !n.toLowerCase().startsWith(query) && n.toLowerCase().includes(query)),
        ].slice(0, 6);
  const showList = open && suggestions.length > 0;

  return (
    <div className="card location">
      <p className="eyebrow">{t("PLATS")}</p>
      <form
        className="location-form"
        onSubmit={(e) => {
          e.preventDefault();
          submit(showList ? suggestions[active] : text);
        }}
      >
        <div className="location-field">
          <input
            type="search"
            role="combobox"
            aria-expanded={showList}
            aria-controls="municipality-list"
            aria-autocomplete="list"
            autoComplete="off"
            placeholder={t("Sök kommun, t.ex. Malmö")}
            aria-label={t("Sök kommun")}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setUnknown(false);
              setOpen(true);
              setActive(0);
            }}
            onKeyDown={(e) => {
              if (!showList) return;
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((active + 1) % suggestions.length);
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((active - 1 + suggestions.length) % suggestions.length);
              } else if (e.key === "Escape") {
                setOpen(false);
              }
            }}
            onFocus={(e) => e.target.select()}
            onBlur={() => setOpen(false)}
          />
          {showList && (
            <ul className="location-suggestions" id="municipality-list" role="listbox">
              {suggestions.map((n, i) => (
                <li
                  key={n}
                  role="option"
                  aria-selected={i === active}
                  className={i === active ? "active" : ""}
                  // mousedown (not click) so the choice happens before the field loses focus
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setText(n);
                    submit(n);
                  }}
                >
                  {n}
                </li>
              ))}
            </ul>
          )}
        </div>
        <button type="submit" className="btn-primary">{t("Välj")}</button>
      </form>
      {unknown && <p className="error small">{t("Hittar ingen kommun med det namnet.")}</p>}
      <p className="location-chosen">
        <strong>{location.municipality}</strong> · {zoneLabels[location.zone]}
      </p>
      {location.zones.length > 1 && (
        <div className="zone-choice">
          <p className="muted small">
            {t("{place} ligger i två elområden. Välj det som står på din elräkning:", { place: location.municipality })}
          </p>
          {location.zones.map((z) => (
            <button
              key={z}
              type="button"
              className={z === location.zone ? "zone-btn active" : "zone-btn"}
              onClick={() => onSelectZone(z)}
            >
              {zoneLabels[z]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
