import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { saveProfile } from "./profileService.js";

// MODEL: user settings.
// threshold (kr/kWh) colours the chart and decides "Under/Över din tröskel"; 1.50 when logged out.
// Logged out, theme and language are kept in this browser; logged in, everything is saved
// in the user's profile in Firestore.
const KEY = "elkoll.settings";
const DEFAULT = { threshold: 1.5, warnExpensive: true, theme: "light", language: "sv" };
const SAVED_FIELDS = ["threshold", "warnExpensive", "theme", "language"];

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return { ...DEFAULT, theme: saved?.theme ?? DEFAULT.theme, language: saved?.language ?? DEFAULT.language };
  } catch {
    return DEFAULT;
  }
}

function saveLocal(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ theme: state.theme, language: state.language }));
  } catch {
    /* storage unavailable */
  }
}

// Changes one or more settings: shown at once, then saved to the account if logged in.
export const updateSettings = createAsyncThunk("settings/update", async (changes, { getState, dispatch }) => {
  dispatch(settingsModel.actions.settingsChanged(changes));
  const uid = getState().auth.user?.uid;
  if (uid) await saveProfile(uid, changes);
});

const settingsModel = createSlice({
  name: "settings",
  initialState: { ...load(), saveFailed: false },
  reducers: {
    settingsChanged(state, action) {
      Object.assign(state, action.payload);
      saveLocal(state);
    },
    // The user's saved settings arrived from Firestore.
    profileSettingsLoaded(state, action) {
      for (const field of SAVED_FIELDS) {
        if (action.payload[field] !== undefined) state[field] = action.payload[field];
      }
      saveLocal(state);
    },
    // Logged out: back to the default threshold (theme and language stay in this browser).
    settingsReset(state) {
      state.threshold = DEFAULT.threshold;
      state.warnExpensive = DEFAULT.warnExpensive;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(updateSettings.fulfilled, (state) => {
        state.saveFailed = false;
      })
      .addCase(updateSettings.rejected, (state) => {
        state.saveFailed = true;
      })
      // Logging out also goes back to the default threshold
      .addCase("auth/logout/fulfilled", (state) => {
        state.threshold = DEFAULT.threshold;
        state.warnExpensive = DEFAULT.warnExpensive;
      });
  },
});

export const { profileSettingsLoaded, settingsReset } = settingsModel.actions;
export default settingsModel.reducer;
