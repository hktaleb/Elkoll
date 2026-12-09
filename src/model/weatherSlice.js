import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { fetchCurrentWeather } from "./weatherSource.js";

export const loadWeather = createAsyncThunk(
  "weather/load",
  async (municipality, { rejectWithValue }) => {
    try {
      return await fetchCurrentWeather(municipality);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const weatherSlice = createSlice({
  name: "weather",
  initialState: { current: null, status: "idle", error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadWeather.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(loadWeather.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.current = action.payload;
      })
      .addCase(loadWeather.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? action.error.message;
      });
  },
});

export default weatherSlice.reducer;
