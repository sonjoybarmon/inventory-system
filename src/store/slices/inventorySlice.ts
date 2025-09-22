import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Product, StockMovement } from '../../types';

// Mock data for initial state
const mockProducts: Product[] = [
  {
    id: '1',
    name: 'Wireless Bluetooth Headphones',
    sku: 'WBH-001',
    category: 'Electronics',
    stock_quantity: 25,
    min_stock_level: 10,
    unit_price: 79.99,
    supplier: 'TechCorp',
    last_updated: new Date().toISOString(),
    created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: '2',
    name: 'Gaming Mouse RGB',
    sku: 'GMR-002',
    category: 'Electronics',
    stock_quantity: 3,
    min_stock_level: 15,
    unit_price: 49.99,
    supplier: 'GameGear',
    last_updated: new Date().toISOString(),
    created_at: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: '3',
    name: 'Ergonomic Office Chair',
    sku: 'EOC-003',
    category: 'Furniture',
    stock_quantity: 0,
    min_stock_level: 5,
    unit_price: 299.99,
    supplier: 'OfficeMax',
    last_updated: new Date().toISOString(),
    created_at: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: '4',
    name: 'Mechanical Keyboard',
    sku: 'MKB-004',
    category: 'Electronics',
    stock_quantity: 18,
    min_stock_level: 8,
    unit_price: 129.99,
    supplier: 'TechCorp',
    last_updated: new Date().toISOString(),
    created_at: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: '5',
    name: 'Standing Desk Converter',
    sku: 'SDC-005',
    category: 'Furniture',
    stock_quantity: 7,
    min_stock_level: 12,
    unit_price: 199.99,
    supplier: 'OfficeMax',
    last_updated: new Date().toISOString(),
    created_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

interface InventoryState {
  products: Product[];
  stockMovements: StockMovement[];
  loading: boolean;
  error: string | null;
}

const initialState: InventoryState = {
  products: mockProducts,
  stockMovements: [],
  loading: false,
  error: null,
};

// Async thunks for API calls (currently using mock data)
export const fetchProducts = createAsyncThunk(
  'inventory/fetchProducts',
  async () => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    return mockProducts;
  }
);

export const addProductAsync = createAsyncThunk(
  'inventory/addProduct',
  async (productData: Omit<Product, 'id' | 'created_at' | 'last_updated'>) => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500));
    const newProduct: Product = {
      ...productData,
      id: Date.now().toString(),
      created_at: new Date().toISOString(),
      last_updated: new Date().toISOString(),
    };
    return newProduct;
  }
);

const inventorySlice = createSlice({
  name: 'inventory',
  initialState,
  reducers: {
    updateProductStock: (
      state,
      action: PayloadAction<{ productId: string; newQuantity: number; reason: string }>
    ) => {
      const { productId, newQuantity, reason } = action.payload;
      const product = state.products.find(p => p.id === productId);

      if (product) {
        const oldQuantity = product.stock_quantity;
        product.stock_quantity = Math.max(0, newQuantity);
        product.last_updated = new Date().toISOString();

        // Record stock movement
        const movement: StockMovement = {
          id: Date.now().toString(),
          product_id: productId,
          product_name: product.name,
          type: newQuantity > oldQuantity ? 'in' : 'out',
          quantity: Math.abs(newQuantity - oldQuantity),
          reason,
          created_at: new Date().toISOString(),
        };

        state.stockMovements.unshift(movement);
      }
    },

    updateProduct: (
      state,
      action: PayloadAction<{ productId: string; updates: Partial<Product> }>
    ) => {
      const { productId, updates } = action.payload;
      const product = state.products.find(p => p.id === productId);

      if (product) {
        Object.assign(product, updates, { last_updated: new Date().toISOString() });
      }
    },

    deleteProduct: (state, action: PayloadAction<string>) => {
      state.products = state.products.filter(p => p.id !== action.payload);
    },

    adjustStockForOrder: (
      state,
      action: PayloadAction<{ items: { product_id: string; quantity: number }[]; orderNumber: string }>
    ) => {
      const { items, orderNumber } = action.payload;

      items.forEach(item => {
        const product = state.products.find(p => p.id === item.product_id);
        if (product) {
          product.stock_quantity = Math.max(0, product.stock_quantity - item.quantity);
          product.last_updated = new Date().toISOString();

          // Record stock movement
          const movement: StockMovement = {
            id: `${Date.now()}-${item.product_id}`,
            product_id: item.product_id,
            product_name: product.name,
            type: 'out',
            quantity: item.quantity,
            reason: `Order ${orderNumber}`,
            created_at: new Date().toISOString(),
          };

          state.stockMovements.unshift(movement);
        }
      });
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
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.products = action.payload;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch products';
      })
      .addCase(addProductAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addProductAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.products.push(action.payload);
      })
      .addCase(addProductAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to add product';
      });
  },
});

export const {
  updateProductStock,
  updateProduct,
  deleteProduct,
  adjustStockForOrder,
  setLoading,
  setError,
  clearError,
} = inventorySlice.actions;

export default inventorySlice.reducer;

// Selectors
export const selectAllProducts = (state: { inventory: InventoryState }) => state.inventory.products;
export const selectStockMovements = (state: { inventory: InventoryState }) => state.inventory.stockMovements;
export const selectInventoryLoading = (state: { inventory: InventoryState }) => state.inventory.loading;
export const selectInventoryError = (state: { inventory: InventoryState }) => state.inventory.error;

export const selectProductById = (state: { inventory: InventoryState }, productId: string) =>
  state.inventory.products.find(product => product.id === productId);

export const selectLowStockProducts = (state: { inventory: InventoryState }) =>
  state.inventory.products.filter(product => product.stock_quantity <= 5);

export const selectOutOfStockProducts = (state: { inventory: InventoryState }) =>
  state.inventory.products.filter(product => product.stock_quantity === 0);

export const selectInventoryStats = (state: { inventory: InventoryState }) => {
  const products = state.inventory.products;
  return {
    totalProducts: products.length,
    lowStockProducts: products.filter(p => p.stock_quantity <= 5).length,
    outOfStockProducts: products.filter(p => p.stock_quantity === 0).length,
    totalValue: products.reduce((sum, p) => sum + (p.stock_quantity * p.unit_price), 0),
  };
};
