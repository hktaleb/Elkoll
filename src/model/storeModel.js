import { configureStore } from "@reduxjs/toolkit";
import pricesReducer from "./pricesModel.js";
import locationReducer, { profileLocationLoaded } from "./locationModel.js";
import weatherReducer from "./weatherModel.js";
import authReducer, { userChanged } from "./authModel.js";
import settingsReducer, { profileSettingsLoaded, settingsReset } from "./settingsModel.js";
import appliancesReducer, { syncAppliances } from "./appliancesModel.js";
import runsReducer, { syncRuns, syncZoneStats } from "./runsModel.js";
import householdReducer, { outgoingChanged, syncHousehold } from "./householdModel.js";
import { listenToAuth } from "./authService.js";
import { listenToProfile, saveProfile } from "./profileService.js";
import { createHousehold, deleteJoinRequest, leaveHousehold, listenToOwnRequest } from "./householdService.js";
import { showToast } from "./authModel.js";
import { deleteField } from "firebase/firestore";

// MODEL: the single source of truth for app state.
export const store = configureStore({
  reducer: {
    prices: pricesReducer,
    weather: weatherReducer,
    location: locationReducer,
    auth: authReducer,
    settings: settingsReducer,
    appliances: appliancesReducer,
    runs: runsReducer,
    household: householdReducer,
  },
});

// ---- Persistence: follow the logged-in user's data in Firestore ----

let stopAll = () => {};

function followUser(user) {
  const stops = [syncAppliances(store.dispatch, user.uid), syncRuns(store.dispatch, user.uid)];
  let stopHousehold = () => {};
  let householdId = null;
  let creatingHousehold = false;
  let stopRequest = () => {};
  let followedRequest = null; // "householdId" of the user's own pending request

  // Gives the user a new own household (first login, or after being taken out of one).
  async function startOwnHousehold() {
    if (creatingHousehold || store.getState().auth.deleting) return;
    creatingHousehold = true;
    try {
      const id = await createHousehold(user.uid, user.name);
      await saveProfile(user.uid, { householdId: id });
    } finally {
      creatingHousehold = false;
    }
  }

  // The user's own request to join another household: switch when it is approved.
  function followOwnRequest(pending) {
    const key = pending?.householdId ?? null;
    if (key === followedRequest) return;
    followedRequest = key;
    stopRequest();
    stopRequest = () => {};
    store.dispatch(outgoingChanged(pending ?? null));
    if (!pending) return;
    stopRequest = listenToOwnRequest(
      pending.householdId,
      user.uid,
      async (request) => {
        if (request?.status === "approved") {
          const oldId = householdId;
          await saveProfile(user.uid, { householdId: pending.householdId, pendingJoin: deleteField() });
          await deleteJoinRequest(pending.householdId, user.uid).catch(() => {});
          if (oldId && oldId !== pending.householdId) await leaveHousehold(oldId, user.uid).catch(() => {});
          store.dispatch(showToast({ text: "✓ Du är nu med i hushållet {code}", params: { code: pending.code } }));
        } else if (request?.status === "declined" || !request) {
          await saveProfile(user.uid, { pendingJoin: deleteField() });
          if (request) {
            await deleteJoinRequest(pending.householdId, user.uid).catch(() => {});
            store.dispatch(showToast({ text: "Hushållet {code} tackade nej till din förfrågan", params: { code: pending.code } }));
          }
        }
      },
      () => {}
    );
  }

  stops.push(
    listenToProfile(
      user.uid,
      async (profile) => {
        const { location, settings, auth } = store.getState();
        if (auth.deleting) return; // the account is being deleted: do not create anything again
        if (!profile) {
          // First login: create the profile from what the user has chosen so far.
          await saveProfile(user.uid, {
            name: user.name,
            email: user.email,
            municipality: location.municipality,
            zone: location.zone,
            postcode: location.postcode,
            threshold: settings.threshold,
            warnExpensive: settings.warnExpensive,
            theme: settings.theme,
            language: settings.language,
          });
          return;
        }
        store.dispatch(profileSettingsLoaded(profile));
        store.dispatch(profileLocationLoaded(profile));
        followOwnRequest(profile.pendingJoin);
        if (!profile.householdId) {
          // Every user starts with an own household (they can join another one later).
          await startOwnHousehold();
        } else if (profile.householdId !== householdId) {
          householdId = profile.householdId;
          stopHousehold();
          // If the household disappears or the user is taken out of it: start an own one again.
          stopHousehold = syncHousehold(store.dispatch, householdId, () => {
            stopHousehold();
            householdId = null;
            startOwnHousehold();
          });
        }
      },
      () => {}
    )
  );
  return () => {
    stops.forEach((stop) => stop());
    stopHousehold();
    stopRequest();
  };
}

listenToAuth((user) => {
  store.dispatch(userChanged(user));
  stopAll();
  if (user) {
    stopAll = followUser(user);
  } else {
    stopAll = () => {};
    syncAppliances(store.dispatch, null);
    syncRuns(store.dispatch, null);
    syncHousehold(store.dispatch, null);
    store.dispatch(settingsReset());
  }
});

// The shared average for the user's price area and the month shown on the savings page.
let stopZoneStats = () => {};
let followed = "";
store.subscribe(() => {
  const { auth, location, runs } = store.getState();
  const key = auth.user ? `${location.zone}_${runs.month}` : "";
  if (key === followed) return;
  followed = key;
  stopZoneStats();
  stopZoneStats = key ? syncZoneStats(store.dispatch, location.zone, runs.month) : () => {};
});
