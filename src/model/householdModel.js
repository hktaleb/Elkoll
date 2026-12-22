import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  approveJoinRequest,
  declineJoinRequest,
  deleteJoinRequest,
  findHouseholdByCode,
  leaveHousehold,
  listenToHousehold,
  listenToJoinRequests,
  sendJoinRequest,
  undoApprove,
} from "./householdService.js";
import { saveProfile } from "./profileService.js";
import { showToast } from "./authModel.js";

// The colour of a household member (also used for a person who asks to join). Re-exported here so
// presenters only talk to the application state, never to the persistence layer.
export { memberColor } from "./householdService.js";
import { deleteField } from "firebase/firestore";

// "elk 7730" / "ELK7730" / "7730" -> "ELK-7730"
export function normalizeCode(text) {
  const digits = String(text).replace(/\D/g, "");
  return digits.length === 4 ? `ELK-${digits}` : null;
}

// Asks to join the household with the code. The request is remembered in the profile
// (pendingJoin) so that the app can follow it until the owner answers.
export const joinHousehold = createAsyncThunk("household/join", async (text, { getState, dispatch, rejectWithValue }) => {
  const { auth, household } = getState();
  const code = normalizeCode(text);
  if (!code) return rejectWithValue("Skriv koden som ELK och fyra siffror, t.ex. ELK-7730.");
  if (code === household.code) return rejectWithValue("Det är koden till ditt eget hushåll.");
  try {
    const householdId = await findHouseholdByCode(code);
    if (!householdId) return rejectWithValue("Hittade inget hushåll med den koden.");
    await sendJoinRequest(householdId, { uid: auth.user.uid, name: auth.user.name, email: auth.user.email, code });
    await saveProfile(auth.user.uid, { pendingJoin: { householdId, code } });
    dispatch(showToast({ text: "✓ Förfrågan skickad till hushåll {code}", params: { code } }));
    return { householdId, code };
  } catch {
    return rejectWithValue("Kunde inte skicka förfrågan. Försök igen.");
  }
});

export const cancelJoinRequest = createAsyncThunk("household/cancelJoin", async (_, { getState }) => {
  const { auth, household } = getState();
  const pending = household.outgoing;
  if (!pending) return;
  await deleteJoinRequest(pending.householdId, auth.user.uid).catch(() => {});
  await saveProfile(auth.user.uid, { pendingJoin: deleteField() });
});

export const approveRequest = createAsyncThunk("household/approve", async (request, { getState, dispatch }) => {
  const { household } = getState();
  await approveJoinRequest(household.id, request, household.members.length);
  const firstName = request.name.split(" ")[0];
  dispatch(showToast({ text: "✓ {name} är nu med i hushållet", params: { name: firstName }, action: "Ångra", undo: { type: "approvedMember", uid: request.uid } }));
});

export const declineRequest = createAsyncThunk("household/decline", async (uid, { getState }) => {
  await declineJoinRequest(getState().household.id, uid);
});

// "Lämna": the user leaves the household and gets an own one again (see storeModel.js).
export const leaveCurrentHousehold = createAsyncThunk("household/leave", async (_, { getState, dispatch }) => {
  const { auth, household } = getState();
  await leaveHousehold(household.id, auth.user.uid);
  dispatch(showToast({ text: "Du har lämnat hushållet {code}", params: { code: household.code } }));
});

// "Ångra" after approving someone.
export const undoApproval = createAsyncThunk("household/undoApprove", async (uid, { getState }) => {
  await undoApprove(getState().household.id, uid);
});

const empty = { id: null, code: null, ownerUid: null, members: [], savings: {}, requests: [], outgoing: null, status: "idle" };

// MODEL: the household the user belongs to (code, members, savings), requests to join it,
// and the user's own request to join another household (outgoing).
const householdModel = createSlice({
  name: "household",
  initialState: { ...empty, joining: false, joinError: null },
  reducers: {
    householdLoading(state) {
      state.status = "loading";
    },
    householdChanged(state, action) {
      const h = action.payload;
      if (!h) return { ...state, ...empty, outgoing: state.outgoing, status: "ready" };
      state.id = h.id;
      state.code = h.code;
      state.ownerUid = h.ownerUid;
      state.savings = h.savings ?? {}; // { "2026-12": { uid: kronor } }
      state.members = Object.entries(h.members ?? {})
        .map(([uid, m]) => ({ uid, name: m.name, role: m.role, color: m.color, joined: m.joined ?? 0 }))
        .sort((a, b) => (a.role === "owner" ? -1 : b.role === "owner" ? 1 : a.joined - b.joined));
      state.status = "ready";
    },
    householdFailed(state) {
      state.status = "failed";
    },
    householdCleared() {
      return { ...empty, joining: false, joinError: null };
    },
    requestsChanged(state, action) {
      state.requests = action.payload;
    },
    // The user's own request: { householdId, code } or null.
    outgoingChanged(state, action) {
      state.outgoing = action.payload;
    },
    clearJoinError(state) {
      state.joinError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(joinHousehold.pending, (state) => {
        state.joining = true;
        state.joinError = null;
      })
      .addCase(joinHousehold.fulfilled, (state, action) => {
        state.joining = false;
        state.outgoing = action.payload;
      })
      .addCase(joinHousehold.rejected, (state, action) => {
        state.joining = false;
        state.joinError = action.payload;
      })
      .addCase(cancelJoinRequest.fulfilled, (state) => {
        state.outgoing = null;
      });
  },
});

export const { householdLoading, householdChanged, householdFailed, householdCleared, requestsChanged, outgoingChanged, clearJoinError } =
  householdModel.actions;

// Follows one household and its join requests. Returns a function that stops listening.
// onLost is called if the household is gone or the user is no longer a member of it.
export function syncHousehold(dispatch, id, onLost = () => {}) {
  if (!id) {
    dispatch(householdCleared());
    return () => {};
  }
  dispatch(householdLoading());
  const stopHousehold = listenToHousehold(
    id,
    (h) => (h ? dispatch(householdChanged(h)) : onLost()),
    () => onLost() // permission denied: the user was taken out of the household
  );
  const stopRequests = listenToJoinRequests(id, (r) => dispatch(requestsChanged(r)), () => dispatch(requestsChanged([])));
  return () => {
    stopHousehold();
    stopRequests();
  };
}

export default householdModel.reducer;
