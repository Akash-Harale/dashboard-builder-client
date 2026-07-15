import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { ChartTypeMeta } from "../types/chartSchemas";
import { fetchRegistry } from "../api/client";

export interface RegistryState {
  chartTypes: ChartTypeMeta[];
  status: "idle" | "loading" | "error";
  error: string | null;
}

const initialState: RegistryState = {
  chartTypes: [],
  status: "idle",
  error: null,
};

export const loadRegistry = createAsyncThunk("registry/load", async () => {
  return await fetchRegistry();
});

const registrySlice = createSlice({
  name: "registry",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadRegistry.pending, (state) => {
        state.status = "loading";
      })
      .addCase(loadRegistry.fulfilled, (state, action) => {
        state.status = "idle";
        state.chartTypes = action.payload;
      })
      .addCase(loadRegistry.rejected, (state, action) => {
        state.status = "error";
        state.error = action.error.message ?? "Failed to load chart type registry";
      });
  },
});

export default registrySlice.reducer;
