import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { authErrorMessage, confirmPassword, deleteAccount, logIn, logOut, resetPassword, signUp } from "./authService.js";
import { deleteUserData } from "./profileService.js";
import { deleteJoinRequest, leaveHousehold } from "./householdService.js";

// MODEL: the signed-in user (null = logged out) and which account dialog is open.
export const loginUser = createAsyncThunk("auth/login", async ({ email, password }, { rejectWithValue }) => {
  try {
    return await logIn(email, password);
  } catch (error) {
    return rejectWithValue(authErrorMessage(error.code));
  }
});

export const signUpUser = createAsyncThunk("auth/signUp", async ({ name, email, password }, { rejectWithValue }) => {
  try {
    return await signUp(name, email, password);
  } catch (error) {
    return rejectWithValue(authErrorMessage(error.code));
  }
});

// Deletes the account: confirm the password, leave the household, delete all saved data,
// and last the login itself (Firestore only lets a logged-in user delete their data).
export const deleteUserAccount = createAsyncThunk("auth/deleteAccount", async (password, { getState, rejectWithValue }) => {
  const { auth, household } = getState();
  try {
    await confirmPassword(password);
  } catch (error) {
    const wrong = ["auth/invalid-credential", "auth/wrong-password", "auth/missing-password"].includes(error.code);
    return rejectWithValue(wrong ? "Fel lösenord. Försök igen." : authErrorMessage(error.code));
  }
  try {
    if (household.outgoing) await deleteJoinRequest(household.outgoing.householdId, auth.user.uid).catch(() => {});
    if (household.id) await leaveHousehold(household.id, auth.user.uid);
    await deleteUserData(auth.user.uid);
    await deleteAccount();
  } catch (error) {
    return rejectWithValue(error.code?.startsWith("auth/") ? authErrorMessage(error.code) : "Kunde inte radera kontot. Försök igen.");
  }
});

export const logoutUser = createAsyncThunk("auth/logout", () => logOut());

export const sendPasswordReset = createAsyncThunk("auth/reset", async (email, { rejectWithValue }) => {
  try {
    await resetPassword(email);
  } catch (error) {
    return rejectWithValue(authErrorMessage(error.code));
  }
});

const authModel = createSlice({
  name: "auth",
  initialState: {
    user: null,
    checked: false, // false until Firebase has told us if someone is logged in
    dialog: null, // null | "login" | "signup"
    redirect: null, // page to open after logging in, e.g. "/apparater"
    status: "idle", // idle | loading
    error: null,
    resetSent: false,
    deleting: false, // true while the account is being deleted
    toast: null, // short message at the bottom of the page, e.g. after deleting the account
  },
  reducers: {
    userChanged(state, action) {
      state.user = action.payload;
      state.checked = true;
    },
    // payload: "login" | "signup", or { type, redirect } when the user tried to open
    // a page that needs an account (the dialog then explains why).
    openDialog(state, action) {
      const { type, redirect = null } =
        typeof action.payload === "string" ? { type: action.payload } : action.payload;
      state.dialog = type;
      state.redirect = redirect;
      state.error = null;
      state.resetSent = false;
    },
    showToast(state, action) {
      state.toast = action.payload;
    },
    hideToast(state) {
      state.toast = null;
    },
    closeDialog(state) {
      state.dialog = null;
      state.redirect = null;
      state.error = null;
      state.resetSent = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.status = "idle";
        state.user = action.payload;
        state.dialog = null;
        state.redirect = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.status = "idle";
        state.error = action.payload;
      })
      .addCase(signUpUser.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(signUpUser.fulfilled, (state, action) => {
        state.status = "idle";
        state.user = action.payload;
        state.dialog = null;
      })
      .addCase(signUpUser.rejected, (state, action) => {
        state.status = "idle";
        state.error = action.payload;
      })
      .addCase(deleteUserAccount.pending, (state) => {
        state.deleting = true;
        state.error = null;
      })
      .addCase(deleteUserAccount.fulfilled, (state) => {
        state.deleting = false;
        state.user = null;
        state.toast = "Ditt konto och all din data är raderad.";
      })
      .addCase(deleteUserAccount.rejected, (state, action) => {
        state.deleting = false;
        state.error = action.payload;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
      })
      .addCase(sendPasswordReset.fulfilled, (state) => {
        state.resetSent = true;
        state.error = null;
      })
      .addCase(sendPasswordReset.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const { userChanged, openDialog, closeDialog, showToast, hideToast } = authModel.actions;

export default authModel.reducer;
