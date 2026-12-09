import { createSlice } from "@reduxjs/toolkit";
import { findMunicipality } from "./municipalities.js";

const KEY = "elkoll.location";
const DEFAULT = { municipality: "Stockholm", zones: ["SE3"], zone: "SE3" };

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    const m = saved && findMunicipality(saved.municipality);
    if (m && m.zones.includes(saved.zone)) {
      return { municipality: m.name, zones: m.zones, zone: saved.zone };
    }
  } catch {
    /* no saved location, or storage unavailable */
  }
  return DEFAULT;
}

function save(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ municipality: state.municipality, zone: state.zone }));
  } catch {
    /* ignore */
  }
}

// MODEL: the user's chosen municipality and the price zone derived from it.
// A municipality split by a zone border has two zones; the user then picks one.
const locationSlice = createSlice({
  name: "location",
  initialState: load(),
  reducers: {
    selectMunicipality(state, action) {
      const m = findMunicipality(action.payload);
      if (!m) return;
      state.municipality = m.name;
      state.zones = m.zones;
      state.zone = m.zones[0];
      save(state);
    },
    selectZone(state, action) {
      if (state.zones.includes(action.payload)) {
        state.zone = action.payload;
        save(state);
      }
    },
  },
});

export const { selectMunicipality, selectZone } = locationSlice.actions;
export default locationSlice.reducer;
