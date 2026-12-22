import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { listenToAppliances, removeAppliance, restoreAppliance, saveAppliance, updateAppliance } from "./appliancesService.js";

// Firestore keeps retrying a write it cannot send; give up after a while so the user gets feedback.
const SAVE_TIMEOUT_MS = 10000;
const withTimeout = (promise) =>
  Promise.race([promise, new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), SAVE_TIMEOUT_MS))]);

// MODEL: the signed-in user's appliances (name, power in kW, run time in hours).
export const addAppliance = createAsyncThunk("appliances/add", async (appliance, { getState, rejectWithValue }) => {
  const uid = getState().auth.user?.uid;
  if (!uid) return rejectWithValue("Logga in för att spara apparater.");
  try {
    return await withTimeout(saveAppliance(uid, appliance)); // the new id
  } catch {
    return rejectWithValue("Kunde inte spara apparaten. Försök igen.");
  }
});

// Saves changed name, power or run time. payload: { id, name, kw, hours }
export const editAppliance = createAsyncThunk("appliances/edit", async ({ id, ...changes }, { getState, rejectWithValue }) => {
  const uid = getState().auth.user?.uid;
  if (!uid) return rejectWithValue("Logga in för att ändra apparater.");
  try {
    await withTimeout(updateAppliance(uid, id, changes));
  } catch {
    return rejectWithValue("Kunde inte spara ändringarna. Försök igen.");
  }
});

// Removes an appliance. Returns it so that "Ångra" can put it back.
export const deleteAppliance = createAsyncThunk("appliances/delete", async (id, { getState, rejectWithValue }) => {
  const { auth, appliances } = getState();
  const appliance = appliances.items.find((a) => a.id === id);
  if (!auth.user || !appliance) return rejectWithValue("Kunde inte ta bort apparaten.");
  try {
    await withTimeout(removeAppliance(auth.user.uid, id));
    return appliance;
  } catch {
    return rejectWithValue("Kunde inte ta bort apparaten. Försök igen.");
  }
});

// "Ångra" after a removal.
export const undoDeleteAppliance = createAsyncThunk("appliances/undoDelete", async (appliance, { getState }) => {
  const uid = getState().auth.user?.uid;
  if (uid) await withTimeout(restoreAppliance(uid, appliance));
});

const appliancesModel = createSlice({
  name: "appliances",
  initialState: {
    items: [], // [{ id, name, kw, hours }]
    status: "idle", // idle | loading | ready | failed
    error: null,
    saving: false,
    saveError: null,
    selectedId: null,
    justAddedId: null, // gets the green "NY" mark in the list
    editSaving: false,
    editError: null,
  },
  reducers: {
    appliancesLoading(state) {
      state.status = "loading";
      state.error = null;
    },
    appliancesChanged(state, action) {
      state.items = action.payload;
      state.status = "ready";
      if (!state.items.some((a) => a.id === state.selectedId)) state.selectedId = state.items[0]?.id ?? null;
    },
    appliancesFailed(state) {
      state.status = "failed";
      state.error = "Kunde inte hämta dina apparater.";
    },
    appliancesCleared(state) {
      state.items = [];
      state.status = "idle";
      state.selectedId = null;
    },
    selectAppliance(state, action) {
      state.selectedId = action.payload;
      state.justAddedId = null;
    },
    clearEditError(state) {
      state.editError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(addAppliance.pending, (state) => {
        state.saving = true;
        state.saveError = null;
      })
      .addCase(addAppliance.fulfilled, (state, action) => {
        state.saving = false;
        state.justAddedId = action.payload;
      })
      .addCase(addAppliance.rejected, (state, action) => {
        state.saving = false;
        state.saveError = action.payload;
      })
      .addCase(editAppliance.pending, (state) => {
        state.editSaving = true;
        state.editError = null;
      })
      .addCase(deleteAppliance.pending, (state) => {
        state.editSaving = true;
        state.editError = null;
      })
      .addCase(editAppliance.fulfilled, (state) => {
        state.editSaving = false;
      })
      .addCase(deleteAppliance.fulfilled, (state) => {
        state.editSaving = false;
      })
      .addCase(editAppliance.rejected, (state, action) => {
        state.editSaving = false;
        state.editError = action.payload;
      })
      .addCase(deleteAppliance.rejected, (state, action) => {
        state.editSaving = false;
        state.editError = action.payload;
      });
  },
});

export const { appliancesLoading, appliancesChanged, appliancesFailed, appliancesCleared, selectAppliance, clearEditError } =
  appliancesModel.actions;

// Follows the logged-in user's appliances in Firestore. Returns a function that stops listening.
export function syncAppliances(dispatch, uid) {
  if (!uid) {
    dispatch(appliancesCleared());
    return () => {};
  }
  dispatch(appliancesLoading());
  return listenToAppliances(
    uid,
    (items) => dispatch(appliancesChanged(items)),
    () => dispatch(appliancesFailed())
  );
}

export default appliancesModel.reducer;
