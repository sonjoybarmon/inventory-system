import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Alert } from "../../types";

interface AlertsState {
  alerts: Alert[];
  loading: boolean;
  error: string | null;
}

const initialState: AlertsState = {
  alerts: [],
  loading: false,
  error: null,
};

const alertsSlice = createSlice({
  name: "alerts",
  initialState,
  reducers: {
    generateAlerts: (
      state,
      action: PayloadAction<{
        products: Array<{ id: string; name: string; stock_quantity: number }>;
      }>,
    ) => {
      const { products } = action.payload;
      const newAlerts: Alert[] = [];

      products.forEach((product) => {
        if (product.stock_quantity === 0) {
          newAlerts.push({
            id: `alert-${product.id}-out`,
            product_id: product.id,
            product_name: product.name,
            type: "out_of_stock",
            message: `${product.name} is out of stock`,
            created_at: new Date().toISOString(),
            acknowledged: false,
          });
        } else if (product.stock_quantity <= 5) {
          newAlerts.push({
            id: `alert-${product.id}-low`,
            product_id: product.id,
            product_name: product.name,
            type: "low_stock",
            message: `${product.name} is running low (${product.stock_quantity} remaining) - Below threshold of 5`,
            created_at: new Date().toISOString(),
            acknowledged: false,
          });
        }
      });

      state.alerts = newAlerts;
    },

    acknowledgeAlert: (state, action: PayloadAction<string>) => {
      const alert = state.alerts.find((a) => a.id === action.payload);
      if (alert) {
        alert.acknowledged = true;
      }
    },

    acknowledgeAllAlerts: (state) => {
      state.alerts.forEach((alert) => {
        alert.acknowledged = true;
      });
    },

    dismissAlert: (state, action: PayloadAction<string>) => {
      state.alerts = state.alerts.filter(
        (alert) => alert.id !== action.payload,
      );
    },

    addAlert: (
      state,
      action: PayloadAction<Omit<Alert, "id" | "created_at">>,
    ) => {
      const newAlert: Alert = {
        ...action.payload,
        id: `alert-${Date.now()}`,
        created_at: new Date().toISOString(),
      };
      state.alerts.push(newAlert);
    },

    removeAlertsForProduct: (state, action: PayloadAction<string>) => {
      state.alerts = state.alerts.filter(
        (alert) => alert.product_id !== action.payload,
      );
    },

    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },

    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },

    clearError: (state) => {
      state.error = null;
    },
  },
});

export const {
  generateAlerts,
  acknowledgeAlert,
  acknowledgeAllAlerts,
  dismissAlert,
  addAlert,
  removeAlertsForProduct,
  setLoading,
  setError,
  clearError,
} = alertsSlice.actions;

export default alertsSlice.reducer;

// Selectors
export const selectAllAlerts = (state: { alerts: AlertsState }) =>
  state.alerts.alerts;
export const selectAlertsLoading = (state: { alerts: AlertsState }) =>
  state.alerts.loading;
export const selectAlertsError = (state: { alerts: AlertsState }) =>
  state.alerts.error;

export const selectUnacknowledgedAlerts = (state: { alerts: AlertsState }) =>
  state.alerts.alerts.filter((alert) => !alert.acknowledged);

export const selectAcknowledgedAlerts = (state: { alerts: AlertsState }) =>
  state.alerts.alerts.filter((alert) => alert.acknowledged);

export const selectAlertsByType = (
  state: { alerts: AlertsState },
  type: Alert["type"],
) => state.alerts.alerts.filter((alert) => alert.type === type);

export const selectOutOfStockAlerts = (state: { alerts: AlertsState }) =>
  state.alerts.alerts.filter((alert) => alert.type === "out_of_stock");

export const selectLowStockAlerts = (state: { alerts: AlertsState }) =>
  state.alerts.alerts.filter((alert) => alert.type === "low_stock");

export const selectAlertsByProductId = (
  state: { alerts: AlertsState },
  productId: string,
) => state.alerts.alerts.filter((alert) => alert.product_id === productId);

export const selectAlertsStats = (state: { alerts: AlertsState }) => {
  const alerts = state.alerts.alerts;
  return {
    totalAlerts: alerts.length,
    unacknowledgedAlerts: alerts.filter((a) => !a.acknowledged).length,
    outOfStockAlerts: alerts.filter((a) => a.type === "out_of_stock").length,
    lowStockAlerts: alerts.filter((a) => a.type === "low_stock").length,
  };
};
