import { createAsyncThunk, createSlice, nanoid, type PayloadAction } from "@reduxjs/toolkit";
import type { ChartType, LayoutItem, WidgetConfig } from "../types/chartSchemas";
import { fetchDashboard, saveDashboard } from "../api/client";

const LOCAL_STORAGE_KEY = "dashboard-builder:last-dashboard-id";
const DEFAULT_DASHBOARD_NAME = "My Dashboard";

export interface DashboardState {
  dashboardId: string | null;
  name: string;
  widgets: Record<string, WidgetConfig>;
  widgetOrder: string[]; // insertion order, independent of grid position
  layout: LayoutItem[];
  status: "idle" | "loading" | "saving" | "error";
  error: string | null;
  lastSavedAt: string | null;
}

const initialState: DashboardState = {
  dashboardId: null,
  name: DEFAULT_DASHBOARD_NAME,
  widgets: {},
  widgetOrder: [],
  layout: [],
  status: "idle",
  error: null,
  lastSavedAt: null,
};

/** Loads the last-used dashboard (by id in localStorage) from the backend, if any. */
export const loadInitialDashboard = createAsyncThunk(
  "dashboard/loadInitial",
  async () => {
    const savedId = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!savedId) return null;
    try {
      return await fetchDashboard(savedId);
    } catch {
      // Stale id, e.g. dashboard was deleted server-side — fall back to empty.
      window.localStorage.removeItem(LOCAL_STORAGE_KEY);
      return null;
    }
  }
);

export const persistDashboard = createAsyncThunk(
  "dashboard/persist",
  async (_: void, { getState }) => {
    const state = getState() as { dashboard: DashboardState };
    const { dashboardId, name, widgets, widgetOrder, layout } = state.dashboard;
    const payload = {
      id: dashboardId ?? nanoid(),
      name,
      widgets: widgetOrder.map((id) => widgets[id]),
      layout,
    };
    const saved = await saveDashboard(payload);
    window.localStorage.setItem(LOCAL_STORAGE_KEY, saved.id);
    return saved;
  }
);

function defaultLayoutSlot(existing: LayoutItem[]): Pick<LayoutItem, "x" | "y" | "w" | "h"> {
  const w = 4;
  const h = 4;
  const cols = 12;

  if (existing.length === 0) {
    return { x: 0, y: 0, w, h };
  }

  let targetY = 0;
  while (true) {
    for (let targetX = 0; targetX <= cols - w; targetX += w) {
      // Check if rect (targetX, targetY, w, h) overlaps with any item in existing
      const overlaps = existing.some(item => {
        const xOverlap = !(targetX + w <= item.x || targetX >= item.x + item.w);
        const yOverlap = !(targetY + h <= item.y || targetY >= item.y + item.h);
        return xOverlap && yOverlap;
      });

      if (!overlaps) {
        return { x: targetX, y: targetY, w, h };
      }
    }
    // If no slot found on this row, move down by 1 unit
    targetY += 1;
  }
}

const dashboardSlice = createSlice({
  name: "dashboard",
  initialState,
  reducers: {
    addWidget: {
      reducer(state, action: PayloadAction<WidgetConfig>) {
        const widget = action.payload;
        state.widgets[widget.id] = widget;
        state.widgetOrder.push(widget.id);
        state.layout.push({ i: widget.id, ...defaultLayoutSlot(state.layout), minW: 2, minH: 3 });
      },
      prepare(input: { chartType: ChartType; title: string; dataSourceId: string }) {
        return { payload: { id: nanoid(8), ...input } as WidgetConfig };
      },
    },
    removeWidget(state, action: PayloadAction<string>) {
      const id = action.payload;
      delete state.widgets[id];
      state.widgetOrder = state.widgetOrder.filter((w) => w !== id);
      state.layout = state.layout.filter((l) => l.i !== id);
    },
    updateWidgetConfig(
      state,
      action: PayloadAction<{ id: string; changes: Partial<Omit<WidgetConfig, "id">> }>
    ) {
      const { id, changes } = action.payload;
      if (state.widgets[id]) {
        state.widgets[id] = { ...state.widgets[id], ...changes };
      }
    },
    setLayout(state, action: PayloadAction<LayoutItem[]>) {
      // Called on grid drag/resize stop. Merge by id to preserve minW/minH.
      const byId = new Map(state.layout.map((l) => [l.i, l]));
      state.layout = action.payload.map((incoming) => ({
        ...byId.get(incoming.i),
        ...incoming,
      }));
    },
    renameDashboard(state, action: PayloadAction<string>) {
      state.name = action.payload;
    },
    resetDashboard() {
      return initialState;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadInitialDashboard.pending, (state) => {
        state.status = "loading";
      })
      .addCase(loadInitialDashboard.fulfilled, (state, action) => {
        state.status = "idle";
        if (action.payload) {
          const dashboard = action.payload;
          state.dashboardId = dashboard.id;
          state.name = dashboard.name;
          state.widgets = Object.fromEntries(dashboard.widgets.map((w) => [w.id, w]));
          state.widgetOrder = dashboard.widgets.map((w) => w.id);
          state.layout = dashboard.layout;
        }
      })
      .addCase(loadInitialDashboard.rejected, (state, action) => {
        state.status = "error";
        state.error = action.error.message ?? "Failed to load dashboard";
      })
      .addCase(persistDashboard.pending, (state) => {
        state.status = "saving";
      })
      .addCase(persistDashboard.fulfilled, (state, action) => {
        state.status = "idle";
        state.dashboardId = action.payload.id;
        state.lastSavedAt = action.payload.updatedAt ?? new Date().toISOString();
      })
      .addCase(persistDashboard.rejected, (state, action) => {
        state.status = "error";
        state.error = action.error.message ?? "Failed to save dashboard";
      });
  },
});

export const {
  addWidget,
  removeWidget,
  updateWidgetConfig,
  setLayout,
  renameDashboard,
  resetDashboard,
} = dashboardSlice.actions;

export default dashboardSlice.reducer;
