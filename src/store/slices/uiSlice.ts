import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface UIState {
  activeView: string;
  sidebarCollapsed: boolean;
  loading: {
    global: boolean;
    inventory: boolean;
    orders: boolean;
    alerts: boolean;
  };
  modals: {
    addProduct: boolean;
    editProduct: boolean;
    createOrder: boolean;
    confirmDelete: boolean;
  };
  selectedProductId: string | null;
  selectedOrderId: string | null;
  filters: {
    inventory: {
      category: string;
      supplier: string;
      stockStatus: 'all' | 'in_stock' | 'low_stock' | 'out_of_stock';
    };
    orders: {
      status: 'all' | 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
      dateRange: { start: string; end: string } | null;
    };
  };
  searchTerms: {
    inventory: string;
    orders: string;
  };
  notifications: {
    show: boolean;
    type: 'success' | 'error' | 'warning' | 'info';
    message: string;
    duration: number;
  } | null;
}

const initialState: UIState = {
  activeView: 'dashboard',
  sidebarCollapsed: false,
  loading: {
    global: false,
    inventory: false,
    orders: false,
    alerts: false,
  },
  modals: {
    addProduct: false,
    editProduct: false,
    createOrder: false,
    confirmDelete: false,
  },
  selectedProductId: null,
  selectedOrderId: null,
  filters: {
    inventory: {
      category: 'all',
      supplier: 'all',
      stockStatus: 'all',
    },
    orders: {
      status: 'all',
      dateRange: null,
    },
  },
  searchTerms: {
    inventory: '',
    orders: '',
  },
  notifications: null,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setActiveView: (state, action: PayloadAction<string>) => {
      state.activeView = action.payload;
    },

    toggleSidebar: (state) => {
      state.sidebarCollapsed = !state.sidebarCollapsed;
    },

    setSidebarCollapsed: (state, action: PayloadAction<boolean>) => {
      state.sidebarCollapsed = action.payload;
    },

    setGlobalLoading: (state, action: PayloadAction<boolean>) => {
      state.loading.global = action.payload;
    },

    setInventoryLoading: (state, action: PayloadAction<boolean>) => {
      state.loading.inventory = action.payload;
    },

    setOrdersLoading: (state, action: PayloadAction<boolean>) => {
      state.loading.orders = action.payload;
    },

    setAlertsLoading: (state, action: PayloadAction<boolean>) => {
      state.loading.alerts = action.payload;
    },

    openModal: (state, action: PayloadAction<keyof UIState['modals']>) => {
      state.modals[action.payload] = true;
    },

    closeModal: (state, action: PayloadAction<keyof UIState['modals']>) => {
      state.modals[action.payload] = false;
    },

    closeAllModals: (state) => {
      Object.keys(state.modals).forEach(key => {
        state.modals[key as keyof UIState['modals']] = false;
      });
    },

    setSelectedProductId: (state, action: PayloadAction<string | null>) => {
      state.selectedProductId = action.payload;
    },

    setSelectedOrderId: (state, action: PayloadAction<string | null>) => {
      state.selectedOrderId = action.payload;
    },

    setInventoryFilter: (state, action: PayloadAction<Partial<UIState['filters']['inventory']>>) => {
      state.filters.inventory = { ...state.filters.inventory, ...action.payload };
    },

    setOrdersFilter: (state, action: PayloadAction<Partial<UIState['filters']['orders']>>) => {
      state.filters.orders = { ...state.filters.orders, ...action.payload };
    },

    clearInventoryFilters: (state) => {
      state.filters.inventory = {
        category: 'all',
        supplier: 'all',
        stockStatus: 'all',
      };
    },

    clearOrdersFilters: (state) => {
      state.filters.orders = {
        status: 'all',
        dateRange: null,
      };
    },

    setInventorySearchTerm: (state, action: PayloadAction<string>) => {
      state.searchTerms.inventory = action.payload;
    },

    setOrdersSearchTerm: (state, action: PayloadAction<string>) => {
      state.searchTerms.orders = action.payload;
    },

    clearSearchTerms: (state) => {
      state.searchTerms.inventory = '';
      state.searchTerms.orders = '';
    },

    showNotification: (state, action: PayloadAction<{
      type: 'success' | 'error' | 'warning' | 'info';
      message: string;
      duration?: number;
    }>) => {
      state.notifications = {
        show: true,
        type: action.payload.type,
        message: action.payload.message,
        duration: action.payload.duration || 5000,
      };
    },

    hideNotification: (state) => {
      state.notifications = null;
    },

    resetUIState: () => initialState,
  },
});

export const {
  setActiveView,
  toggleSidebar,
  setSidebarCollapsed,
  setGlobalLoading,
  setInventoryLoading,
  setOrdersLoading,
  setAlertsLoading,
  openModal,
  closeModal,
  closeAllModals,
  setSelectedProductId,
  setSelectedOrderId,
  setInventoryFilter,
  setOrdersFilter,
  clearInventoryFilters,
  clearOrdersFilters,
  setInventorySearchTerm,
  setOrdersSearchTerm,
  clearSearchTerms,
  showNotification,
  hideNotification,
  resetUIState,
} = uiSlice.actions;

export default uiSlice.reducer;

// Selectors
export const selectActiveView = (state: { ui: UIState }) => state.ui.activeView;
export const selectSidebarCollapsed = (state: { ui: UIState }) => state.ui.sidebarCollapsed;
export const selectGlobalLoading = (state: { ui: UIState }) => state.ui.loading.global;
export const selectInventoryLoading = (state: { ui: UIState }) => state.ui.loading.inventory;
export const selectOrdersLoading = (state: { ui: UIState }) => state.ui.loading.orders;
export const selectAlertsLoading = (state: { ui: UIState }) => state.ui.loading.alerts;
export const selectModals = (state: { ui: UIState }) => state.ui.modals;
export const selectSelectedProductId = (state: { ui: UIState }) => state.ui.selectedProductId;
export const selectSelectedOrderId = (state: { ui: UIState }) => state.ui.selectedOrderId;
export const selectInventoryFilters = (state: { ui: UIState }) => state.ui.filters.inventory;
export const selectOrdersFilters = (state: { ui: UIState }) => state.ui.filters.orders;
export const selectInventorySearchTerm = (state: { ui: UIState }) => state.ui.searchTerms.inventory;
export const selectOrdersSearchTerm = (state: { ui: UIState }) => state.ui.searchTerms.orders;
export const selectNotifications = (state: { ui: UIState }) => state.ui.notifications;

export const selectIsModalOpen = (state: { ui: UIState }, modalName: keyof UIState['modals']) =>
  state.ui.modals[modalName];
