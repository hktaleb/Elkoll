import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { findMunicipality, zonesForPlace } from "./municipalitiesModel.js";
import { fetchPostcode } from "./postcodeService.js";
import { saveProfile } from "./profileService.js";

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

// Looks up the price area for a postcode (used when creating an account).
export const lookupPostcode = createAsyncThunk("location/lookupPostcode", async (postcode) => {
  const hit = await fetchPostcode(postcode);
  return hit ? zonesForPlace(hit.place, hit.county) : null;
});

// Saves the current place to the account (when logged in), so it follows the user.
export const saveLocation = createAsyncThunk("location/save", async (_, { getState }) => {
  const { auth, location } = getState();
  if (!auth.user) return;
  await saveProfile(auth.user.uid, {
    municipality: location.municipality,
    zone: location.zone,
    postcode: location.postcode ?? null,
  });
});

// MODEL: the user's chosen municipality and the price zone derived from it.
// A municipality split by a zone border has two zones; the user then picks one.
const locationModel = createSlice({
  name: "location",
  initialState: { ...load(), postcode: null, lookup: { status: "idle", result: null, code: null } },
  reducers: {
    selectMunicipality(state, action) {
      const m = findMunicipality(action.payload);
      if (!m) return;
      state.municipality = m.name;
      state.zones = m.zones;
      state.zone = m.zones[0];
      state.postcode = null; // a place picked on Start replaces the postcode
      save(state);
    },
    selectZone(state, action) {
      if (state.zones.includes(action.payload)) {
        state.zone = action.payload;
        save(state);
      }
    },
    // Use the postcode result as the user's location (after creating an account).
    applyPostcode(state) {
      const result = state.lookup.result;
      if (!result) return;
      const m = result.municipality && findMunicipality(result.municipality);
      if (m) {
        state.municipality = m.name;
        state.zones = m.zones;
      } else {
        state.zones = result.zones;
      }
      state.zone = result.zones[0];
      state.postcode = state.lookup.code;
      save(state);
    },
    clearPostcode(state) {
      state.lookup = { status: "idle", result: null, code: null };
    },
    // The user's saved place arrived from Firestore.
    profileLocationLoaded(state, action) {
      const { municipality, zone, postcode } = action.payload;
      const m = municipality && findMunicipality(municipality);
      if (m) {
        state.municipality = m.name;
        state.zones = m.zones;
      }
      if (zone) {
        state.zone = zone;
        if (!state.zones.includes(zone)) state.zones = [zone];
      }
      state.postcode = postcode ?? null;
      save(state);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(lookupPostcode.pending, (state, action) => {
        state.lookup = { status: "loading", result: null, code: action.meta.arg };
      })
      .addCase(lookupPostcode.fulfilled, (state, action) => {
        state.lookup = { status: action.payload ? "found" : "notFound", result: action.payload, code: action.meta.arg };
      })
      .addCase(lookupPostcode.rejected, (state, action) => {
        state.lookup = { status: "failed", result: null, code: action.meta.arg };
      });
  },
});

export const { selectMunicipality, selectZone, applyPostcode, clearPostcode, profileLocationLoaded } = locationModel.actions;
export default locationModel.reducer;
