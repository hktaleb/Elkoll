import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { fetchDayAheadPrices, fetchLastYearTomorrow, fetchPricesForDate, fetchTomorrowPrices } from "./pricesService.js";

export const loadPrices = createAsyncThunk(
  "prices/load",
  async (zone, { rejectWithValue }) => {
    try {
      return await fetchDayAheadPrices(zone);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Tomorrow's prices are published around 13:00. Before that the list is empty.
export const loadTomorrowPrices = createAsyncThunk("prices/loadTomorrow", (zone) =>
  fetchTomorrowPrices(zone)
);

// Last year's prices for tomorrow's date (base for the estimate before 13:00).
export const loadLastYearTomorrow = createAsyncThunk("prices/loadLastYear", (zone) => fetchLastYearTomorrow(zone));

// Prices for the day the user compares today with.
export const loadComparePrices = createAsyncThunk("prices/loadCompare", ({ zone, date }) =>
  fetchPricesForDate(zone, date)
);

// Yesterday's prices (for logging a run that was done yesterday).
export const loadYesterdayPrices = createAsyncThunk("prices/loadYesterday", (zone) => {
  const date = new Date();
  date.setDate(date.getDate() - 1);
  const iso = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  return fetchPricesForDate(zone, iso);
});

const pricesModel = createSlice({
  name: "prices",
  initialState: {
    hours: [], // [{ hour, sekPerKwh }]
    tomorrowHours: [],
    tomorrowChecked: false, // true once we know if tomorrow's prices are published
    lastYearHours: [], // same date last year, for the estimate
    yesterdayHours: [],
    day: "today", // which day the start page shows: "today" | "tomorrow"
    notifyWhenPublished: false, // the user asked to be told when tomorrow's prices arrive
    // Compare today with an earlier day: choice is "yesterday" | "week" | "month" | "date"
    compare: { active: false, choice: "week", date: null, hours: [], status: "idle" },
    isSample: false,
    status: "idle", // idle | loading | succeeded | failed
    error: null,
  },
  reducers: {
    selectDay(state, action) {
      state.day = action.payload;
      if (action.payload === "tomorrow") state.compare.active = false; // comparing is only for today
    },
    startCompare(state) {
      state.compare.active = true;
      state.day = "today";
    },
    stopCompare(state) {
      state.compare.active = false;
    },
    chooseCompare(state, action) {
      // payload: { choice, date }
      state.compare.choice = action.payload.choice;
      state.compare.date = action.payload.date;
    },
    setNotifyWhenPublished(state, action) {
      state.notifyWhenPublished = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadPrices.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(loadPrices.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.hours = action.payload.hours;
        state.isSample = action.payload.isSample;
      })
      .addCase(loadPrices.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? action.error.message;
      })
      .addCase(loadTomorrowPrices.pending, (state) => {
        state.tomorrowHours = [];
        state.tomorrowChecked = false;
      })
      .addCase(loadTomorrowPrices.fulfilled, (state, action) => {
        state.tomorrowHours = action.payload;
        state.tomorrowChecked = true;
      })
      .addCase(loadComparePrices.pending, (state) => {
        state.compare.status = "loading";
        state.compare.hours = [];
      })
      .addCase(loadComparePrices.fulfilled, (state, action) => {
        state.compare.status = "succeeded";
        state.compare.hours = action.payload;
      })
      .addCase(loadComparePrices.rejected, (state) => {
        state.compare.status = "failed";
      })
      .addCase(loadYesterdayPrices.fulfilled, (state, action) => {
        state.yesterdayHours = action.payload;
      })
      .addCase(loadLastYearTomorrow.fulfilled, (state, action) => {
        state.lastYearHours = action.payload;
      });
  },
});

export const { selectDay, setNotifyWhenPublished, startCompare, stopCompare, chooseCompare } = pricesModel.actions;
export default pricesModel.reducer;
