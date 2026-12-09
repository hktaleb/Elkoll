import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { fetchDayAheadPrices } from "./pricesSource.js";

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

const pricesSlice = createSlice({
  name: "prices",
  initialState: {
    hours: [], // [{ hour, sekPerKwh }]
    isSample: false,
    status: "idle", // idle | loading | succeeded | failed
    error: null,
  },
  reducers: {},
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
      });
  },
});

export default pricesSlice.reducer;
