import { configureStore } from "@reduxjs/toolkit";
import inventoryReducer from "./slices/inventorySlice";
import ordersReducer from "./slices/ordersSlice";
import alertsReducer from "./slices/alertsSlice";
import uiReducer from "./slices/uiSlice";
import { alertsMiddleware } from "./middleware/alertsMiddleware";

// Define the store without middleware first
const storeConfig = {
  reducer: {
    inventory: inventoryReducer,
    orders: ordersReducer,
    alerts: alertsReducer,
    ui: uiReducer,
  },
};

export const store = configureStore({
  ...storeConfig,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ["persist/PERSIST"],
      },
    }).concat(alertsMiddleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// Typed hooks
import { useDispatch, useSelector, TypedUseSelectorHook } from "react-redux";

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
