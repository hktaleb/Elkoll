import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { deleteRun, listenToRuns, listenToZoneStats, saveRun } from "./runsService.js";
import { showToast } from "./authModel.js";
import { addHouseholdSaving } from "./householdService.js";

// "2026-12" for a date.
export const monthKey = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

// Firestore keeps retrying a write it cannot send; give up after a while so the user gets feedback.
const SAVE_TIMEOUT_MS = 10000;
const withTimeout = (promise) =>
  Promise.race([promise, new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), SAVE_TIMEOUT_MS))]);

// Logs a run (payload: the run without id, plus toastText). On success a toast with "Ångra" is shown.
// The household's savings per member and month (shown on the savings page). Best effort:
// the run itself is already saved if this fails.
function countForHousehold(householdId, uid, run, sign) {
  if (!householdId || !run.saved) return Promise.resolve();
  return addHouseholdSaving(householdId, monthKey(new Date(run.date)), uid, sign * run.saved).catch(() => {});
}

export const logRun = createAsyncThunk("runs/log", async ({ toast, ...run }, { getState, dispatch, rejectWithValue }) => {
  const { auth, location, household } = getState();
  if (!auth.user) return rejectWithValue("Logga in för att logga körningar.");
  try {
    const id = await withTimeout(saveRun(auth.user.uid, location.zone, run));
    countForHousehold(household.id, auth.user.uid, run, 1);
    dispatch(showToast({ ...toast, action: "Ångra", undo: { type: "run", id } }));
    return { ...run, id };
  } catch {
    return rejectWithValue("Kunde inte spara körningen. Försök igen.");
  }
});

// "Ångra" in the toast: removes the run that was just logged.
export const undoRun = createAsyncThunk("runs/undo", async (runId, { getState }) => {
  const { auth, location, runs, household } = getState();
  const run = runs.items.find((r) => r.id === runId) ?? runs.lastLogged;
  if (!auth.user || !run) return;
  await withTimeout(deleteRun(auth.user.uid, location.zone, run));
  await countForHousehold(household.id, auth.user.uid, run, -1);
});


// MODEL: the user's logged runs, the month shown on the savings page,
// and the average for others in the same price area that month.
const runsModel = createSlice({
  name: "runs",
  initialState: {
    items: [], // [{ id, name, date (ms), startHour, endHour, kwh, paid, saved, inCheapest }]
    status: "idle", // idle | loading | ready | failed
    month: monthKey(new Date()),
    zoneStats: null, // { users, kwh, paid } for zone + month, or null
    logging: false,
    logError: null,
    lastLogged: null, // the run just logged (for "Ångra")
  },
  reducers: {
    runsLoading(state) {
      state.status = "loading";
    },
    runsChanged(state, action) {
      state.items = action.payload;
      state.status = "ready";
    },
    runsFailed(state) {
      state.status = "failed";
    },
    runsCleared(state) {
      state.items = [];
      state.status = "idle";
      state.zoneStats = null;
    },
    selectMonth(state, action) {
      state.month = action.payload;
    },
    zoneStatsChanged(state, action) {
      state.zoneStats = action.payload;
    },
    clearLogError(state) {
      state.logError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(logRun.pending, (state) => {
        state.logging = true;
        state.logError = null;
      })
      .addCase(logRun.fulfilled, (state, action) => {
        state.logging = false;
        state.lastLogged = action.payload;
      })
      .addCase(logRun.rejected, (state, action) => {
        state.logging = false;
        state.logError = action.payload;
      })
      .addCase(undoRun.fulfilled, (state) => {
        state.lastLogged = null;
      });
  },
});

export const { runsLoading, runsChanged, runsFailed, runsCleared, selectMonth, zoneStatsChanged, clearLogError } =
  runsModel.actions;

// Follows the logged-in user's runs in Firestore. Returns a function that stops listening.
export function syncRuns(dispatch, uid) {
  if (!uid) {
    dispatch(runsCleared());
    return () => {};
  }
  dispatch(runsLoading());
  return listenToRuns(uid, (items) => dispatch(runsChanged(items)), () => dispatch(runsFailed()));
}

// Follows the shared average for a price area and month.
export function syncZoneStats(dispatch, zone, month) {
  return listenToZoneStats(zone, month, (stats) => dispatch(zoneStatsChanged(stats)), () => dispatch(zoneStatsChanged(null)));
}

export default runsModel.reducer;
