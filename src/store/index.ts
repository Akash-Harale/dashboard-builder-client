import { configureStore } from "@reduxjs/toolkit";
import dashboardReducer from "./dashboardSlice";
import registryReducer from "./registrySlice";

export const store = configureStore({
  reducer: {
    dashboard: dashboardReducer,
    registry: registryReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
