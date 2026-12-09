import { useEffect, useState } from "react";
import { MUNICIPALITY_NAMES, ZONE_LABELS, findMunicipality } from "../model/municipalities.js";

// VIEW: search for a municipality; the price zone (elområde) follows from it.
export default function LocationView({ location, onSelectMunicipality, onSelectZone }) {
  const [text, setText] = useState(location.municipality);
  const [unknown, setUnknown] = useState(false);

  // Keep the chosen municipality visible in the field.
  useEffect(() => {
    setText(location.municipality);
  }, [location.municipality]);

  function submit(value) {
    const m = findMunicipality(value);
    if (m) {
      onSelectMunicipality(m.name);
      setUnknown(false);
    } else {
      setUnknown(value.trim() !== "");
    }
  }

  return (
    <div className="card location">
      <p className="eyebrow">PLATS</p>
      <form
        className="location-form"
        onSubmit={(e) => {
          e.preventDefault();
          submit(text);
        }}
      >
        <input
          type="search"
          list="municipalities"
          placeholder="Sök kommun, t.ex. Malmö"
          aria-label="Sök kommun"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setUnknown(false);
            // Picking a suggestion from the list (not typing) selects it directly.
            const typed = e.nativeEvent.inputType?.startsWith("insert") && e.nativeEvent.inputType !== "insertReplacementText";
            if (!typed && !e.nativeEvent.inputType?.startsWith("delete") && MUNICIPALITY_NAMES.includes(e.target.value)) {
              submit(e.target.value);
            }
          }}
          onFocus={(e) => e.target.select()}
        />
        <datalist id="municipalities">
          {MUNICIPALITY_NAMES.map((n) => (
            <option key={n} value={n} />
          ))}
        </datalist>
        <button type="submit">Välj</button>
      </form>
      {unknown && <p className="error small">Hittar ingen kommun med det namnet.</p>}
      <p>
        <strong>{location.municipality}</strong> · {ZONE_LABELS[location.zone]}
      </p>
      {location.zones.length > 1 && (
        <div className="zone-choice">
          <p className="muted small">
            {location.municipality} ligger i två elområden. Välj det som står på din elräkning:
          </p>
          {location.zones.map((z) => (
            <button
              key={z}
              type="button"
              className={z === location.zone ? "zone-btn active" : "zone-btn"}
              onClick={() => onSelectZone(z)}
            >
              {ZONE_LABELS[z]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
