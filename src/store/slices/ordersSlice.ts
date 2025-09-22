import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Order, OrderItem } from '../../types';

// Mock data for initial state
const mockOrders: Order[] = [
  {
    id: '1',
    order_number: 'ORD-2025-001',
    customer_name: 'John Smith',
    customer_email: 'john@example.com',
    status: 'shipped',
    items: [
      { id: '1', product_id: '1', product_name: 'Wireless Bluetooth Headphones', quantity: 2, unit_price: 79.99 }
    ],
    total_amount: 159.98,
    shipping_address: '123 Main St, Anytown, USA',
    tracking_number: '1Z999AA1234567890',
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '2',
    order_number: 'ORD-2025-002',
    customer_name: 'Sarah Johnson',
    customer_email: 'sarah@example.com',
    status: 'processing',
    items: [
      { id: '2', product_id: '4', product_name: 'Mechanical Keyboard', quantity: 1, unit_price: 129.99 }
    ],
    total_amount: 129.99,
    shipping_address: '456 Oak Ave, Another City, USA',
    created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '3',
    order_number: 'ORD-2025-003',
    customer_name: 'Mike Wilson',
    customer_email: 'mike@example.com',
    status: 'pending',
    items: [
      { id: '3', product_id: '2', product_name: 'Gaming Mouse RGB', quantity: 1, unit_price: 49.99 }
    ],
    total_amount: 49.99,
    shipping_address: '789 Pine St, Third Town, USA',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

interface OrdersState {
  orders: Order[];
  loading: boolean;
  error: string | null;
}

const initialState: OrdersState = {
  orders: mockOrders,
  loading: false,
  error: null,
};

interface CreateOrderPayload {
  customer_name: string;
  customer_email: string;
  shipping_address: string;
  items: { product_id: string; product_name: string; quantity: number; unit_price: number }[];
}

// Async thunks
export const fetchOrders = createAsyncThunk(
  'orders/fetchOrders',
  async () => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 800));
    return mockOrders;
  }
);

export const createOrderAsync = createAsyncThunk(
  'orders/createOrder',
  async (orderData: CreateOrderPayload) => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));

    const orderItems: OrderItem[] = orderData.items.map(item => ({
      id: `item-${Date.now()}-${item.product_id}`,
      product_id: item.product_id,
      product_name: item.product_name,
      quantity: item.quantity,
      unit_price: item.unit_price,
    }));

    const totalAmount = orderItems.reduce((sum, item) => sum + (item.quantity * item.unit_price), 0);

    const newOrder: Order = {
      id: Date.now().toString(),
      order_number: `ORD-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`,
      customer_name: orderData.customer_name,
      customer_email: orderData.customer_email,
      status: 'pending',
      items: orderItems,
      total_amount: totalAmount,
      shipping_address: orderData.shipping_address,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    return newOrder;
  }
);

const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    updateOrderStatus: (
      state,
      action: PayloadAction<{ orderId: string; status: Order['status']; tracking_number?: string }>
    ) => {
      const { orderId, status, tracking_number } = action.payload;
      const order = state.orders.find(o => o.id === orderId);

      if (order) {
        order.status = status;
        order.updated_at = new Date().toISOString();
        if (tracking_number) {
          order.tracking_number = tracking_number;
        }
      }
    },

    updateOrder: (
      state,
      action: PayloadAction<{ orderId: string; updates: Partial<Order> }>
    ) => {
      const { orderId, updates } = action.payload;
      const order = state.orders.find(o => o.id === orderId);

      if (order) {
        Object.assign(order, updates, { updated_at: new Date().toISOString() });
      }
    },

    deleteOrder: (state, action: PayloadAction<string>) => {
      state.orders = state.orders.filter(order => order.id !== action.payload);
    },

    addOrder: (state, action: PayloadAction<Order>) => {
      state.orders.unshift(action.payload);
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

  extraReducers: (builder) => {
    builder
      .addCase(fetchOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload;
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch orders';
      })
      .addCase(createOrderAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createOrderAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.orders.unshift(action.payload);
      })
      .addCase(createOrderAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to create order';
      });
  },
});

export const {
  updateOrderStatus,
  updateOrder,
  deleteOrder,
  addOrder,
  setLoading,
  setError,
  clearError,
} = ordersSlice.actions;

export default ordersSlice.reducer;

// Selectors
export const selectAllOrders = (state: { orders: OrdersState }) => state.orders.orders;
export const selectOrdersLoading = (state: { orders: OrdersState }) => state.orders.loading;
export const selectOrdersError = (state: { orders: OrdersState }) => state.orders.error;

export const selectOrderById = (state: { orders: OrdersState }, orderId: string) =>
  state.orders.orders.find(order => order.id === orderId);

export const selectOrdersByStatus = (state: { orders: OrdersState }, status: Order['status']) =>
  state.orders.orders.filter(order => order.status === status);

export const selectPendingOrders = (state: { orders: OrdersState }) =>
  state.orders.orders.filter(order => order.status === 'pending');

export const selectRecentOrders = (state: { orders: OrdersState }, limit: number = 5) =>
  state.orders.orders
    .slice()
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, limit);

export const selectOrdersStats = (state: { orders: OrdersState }) => {
  const orders = state.orders.orders;
  const today = new Date();
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());

  return {
    totalOrders: orders.length,
    pendingOrders: orders.filter(o => o.status === 'pending').length,
    processingOrders: orders.filter(o => o.status === 'processing').length,
    shippedOrders: orders.filter(o => o.status === 'shipped').length,
    todayOrders: orders.filter(o => new Date(o.created_at) >= todayStart).length,
    totalRevenue: orders.reduce((sum, o) => sum + o.total_amount, 0),
  };
};
