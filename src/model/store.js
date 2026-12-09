import { configureStore } from "@reduxjs/toolkit";
import pricesReducer from "./pricesSlice.js";
import locationReducer from "./locationSlice.js";
import weatherReducer from "./weatherSlice.js";

// MODEL: the single source of truth for app state.
// TODO: add appliancesSlice, settingsSlice, authSlice, householdSlice.
export const store = configureStore({
  reducer: {
    prices: pricesReducer,
    weather: weatherReducer,
    location: locationReducer,
  },
});
