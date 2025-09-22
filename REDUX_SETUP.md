# Redux Setup Documentation

This document describes the complete Redux setup that has been implemented in this React TypeScript application.

## Overview

Redux has been successfully integrated into this inventory management application using **Redux Toolkit (RTK)**, which is the modern, recommended approach for using Redux. The setup includes:

- ✅ **Redux Store Configuration**
- ✅ **Multiple Feature Slices** (Inventory, Orders, Alerts, UI)
- ✅ **Custom Middleware** for automatic alert generation
- ✅ **TypeScript Integration** with proper typing
- ✅ **Custom Hooks** for easy component integration
- ✅ **Backward Compatibility** with existing code
- ✅ **Notification System** for user feedback
- ✅ **Automatic State Persistence** across components

## Dependencies Added

The following packages were added to support Redux:

```json
{
  "dependencies": {
    "@reduxjs/toolkit": "^2.9.0",
    "react-redux": "^9.2.0"
  },
  "devDependencies": {
    "@types/react-redux": "^7.1.34"
  }
}
```

## File Structure

```
src/
├── store/
│   ├── index.ts                      # Store configuration
│   ├── slices/
│   │   ├── inventorySlice.ts        # Product & inventory management
│   │   ├── ordersSlice.ts           # Order management
│   │   ├── alertsSlice.ts           # Alert system
│   │   └── uiSlice.ts               # UI state management
│   └── middleware/
│       └── alertsMiddleware.ts      # Auto alert generation
├── hooks/
│   ├── redux.ts                    # Custom Redux hooks
│   └── useInventory.ts             # Backward compatibility wrapper
└── components/
    └── Common/
        └── NotificationToast.tsx   # Redux-powered notifications
```

## Store Configuration

### Main Store (`src/store/index.ts`)

The store is configured with:
- Four feature slices (inventory, orders, alerts, ui)
- Custom middleware for automatic alert generation
- TypeScript support with typed hooks

```typescript
export const store = configureStore({
  reducer: {
    inventory: inventoryReducer,
    orders: ordersReducer,
    alerts: alertsReducer,
    ui: uiReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(alertsMiddleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
```

## Feature Slices

### 1. Inventory Slice (`inventorySlice.ts`)

**Manages:**
- Product data and stock levels
- Stock movements and history
- Inventory statistics

**Key Actions:**
- `updateProductStock` - Update product quantities
- `addProductAsync` - Add new products (async)
- `updateProduct` - Modify product details
- `deleteProduct` - Remove products
- `adjustStockForOrder` - Bulk stock adjustments for orders

**Key Selectors:**
- `selectAllProducts` - Get all products
- `selectInventoryStats` - Get calculated statistics
- `selectLowStockProducts` - Products with low stock
- `selectOutOfStockProducts` - Products out of stock

### 2. Orders Slice (`ordersSlice.ts`)

**Manages:**
- Order data and status
- Order statistics
- Customer information

**Key Actions:**
- `createOrderAsync` - Create new orders (async)
- `updateOrderStatus` - Change order status
- `updateOrder` - Modify order details
- `deleteOrder` - Remove orders

**Key Selectors:**
- `selectAllOrders` - Get all orders
- `selectOrdersStats` - Get order statistics
- `selectPendingOrders` - Orders awaiting processing
- `selectRecentOrders` - Most recent orders

### 3. Alerts Slice (`alertsSlice.ts`)

**Manages:**
- Stock alerts (low stock, out of stock)
- Alert acknowledgment status
- Alert statistics

**Key Actions:**
- `generateAlerts` - Create alerts based on inventory
- `acknowledgeAlert` - Mark alert as acknowledged
- `acknowledgeAllAlerts` - Acknowledge all alerts
- `dismissAlert` - Remove specific alert

**Key Selectors:**
- `selectUnacknowledgedAlerts` - Unread alerts
- `selectAlertsStats` - Alert statistics
- `selectAlertsByType` - Filter by alert type

### 4. UI Slice (`uiSlice.ts`)

**Manages:**
- Active view/navigation state
- Modal visibility
- Search filters
- Notifications
- Loading states

**Key Actions:**
- `setActiveView` - Change current page
- `openModal/closeModal` - Control modal visibility
- `showNotification` - Display user notifications
- `setInventoryFilter` - Apply inventory filters
- `setOrdersFilter` - Apply order filters

## Custom Middleware

### Alerts Middleware (`alertsMiddleware.ts`)

Automatically generates alerts when inventory changes:

```typescript
export const alertsMiddleware: Middleware = (store) => (next) => (action) => {
  const result = next(action);

  // Triggers on inventory actions
  const alertTriggerActions = [
    updateProductStock.type,
    updateProduct.type,
    deleteProduct.type,
    adjustStockForOrder.type,
  ];

  if (alertTriggerActions.includes(action.type)) {
    const state = store.getState();
    const products = state.inventory.products;
    store.dispatch(generateAlerts({ products }));
  }

  return result;
};
```

## Custom Hooks

### Redux Hooks (`src/hooks/redux.ts`)

Provides convenient hooks for each feature:

```typescript
// Feature-specific hooks
export const useInventory = () => { ... }
export const useOrders = () => { ... }
export const useAlerts = () => { ... }
export const useUI = () => { ... }

// Combined hook for backward compatibility
export const useInventorySystem = () => { ... }
```

### Backward Compatibility (`src/hooks/useInventory.ts`)

The original `useInventory` hook now uses Redux under the hood:

```typescript
export const useInventory = () => {
  return useInventorySystem();
};
```

This ensures existing components continue to work without modification.

## Usage Examples

### Basic Component Integration

```typescript
import { useAppSelector, useAppDispatch } from '../store';
import { selectAllProducts, updateProductStock } from '../store/slices/inventorySlice';

const MyComponent = () => {
  const dispatch = useAppDispatch();
  const products = useAppSelector(selectAllProducts);

  const handleUpdateStock = (productId: string, newQuantity: number) => {
    dispatch(updateProductStock({
      productId,
      newQuantity,
      reason: 'Manual adjustment'
    }));
  };

  return (
    <div>
      {products.map(product => (
        <div key={product.id}>
          {product.name} - Stock: {product.stock_quantity}
          <button onClick={() => handleUpdateStock(product.id, product.stock_quantity + 1)}>
            Add Stock
          </button>
        </div>
      ))}
    </div>
  );
};
```

### Using Custom Hooks

```typescript
import { useInventory, useAlerts } from '../hooks/redux';

const InventoryDashboard = () => {
  const {
    products,
    inventoryStats,
    updateProductStock,
    loading
  } = useInventory();

  const {
    unacknowledgedAlerts,
    acknowledgeAlert
  } = useAlerts();

  return (
    <div>
      <h2>Inventory Stats</h2>
      <p>Total Products: {inventoryStats.totalProducts}</p>
      <p>Low Stock: {inventoryStats.lowStockProducts}</p>
      
      <h3>Active Alerts ({unacknowledgedAlerts.length})</h3>
      {unacknowledgedAlerts.map(alert => (
        <div key={alert.id}>
          {alert.message}
          <button onClick={() => acknowledgeAlert(alert.id)}>
            Acknowledge
          </button>
        </div>
      ))}
    </div>
  );
};
```

## Notification System

The Redux store includes a notification system:

```typescript
import { showNotification } from '../store/slices/uiSlice';

// Success notification
dispatch(showNotification({
  type: 'success',
  message: 'Product updated successfully',
  duration: 3000 // Optional, defaults to 5000ms
}));

// Error notification
dispatch(showNotification({
  type: 'error',
  message: 'Failed to update product'
}));
```

The `NotificationToast` component automatically displays these notifications.

## Key Benefits

### 1. **Centralized State Management**
- All application state is managed in one place
- Predictable state updates through actions
- Easy debugging with Redux DevTools

### 2. **Type Safety**
- Full TypeScript integration
- Typed actions, selectors, and state
- Compile-time error checking

### 3. **Automatic Features**
- Alerts automatically generated when inventory changes
- Real-time UI updates across all components
- Optimistic updates with error handling

### 4. **Developer Experience**
- Hot reloading preserves state
- Time-travel debugging
- Clear separation of concerns

### 5. **Performance**
- Selective re-rendering with memoized selectors
- Efficient state updates with Immer
- Lazy loading of data

## Testing the Setup

### Manual Testing

1. **Stock Updates**: Change product quantities and see alerts automatically generated
2. **Order Creation**: Create orders and watch inventory automatically adjust
3. **View Navigation**: Switch between views using Redux state
4. **Notifications**: Perform actions and see toast notifications

### Using the Test Component

A test component is available at `src/components/Common/ReduxTestComponent.tsx` that demonstrates all Redux features:

```typescript
import { ReduxTestComponent } from '../components/Common/ReduxTestComponent';

// Add to your app for testing
<ReduxTestComponent />
```

## Migration Notes

### For Existing Components

Most existing components will continue to work without changes because:

1. The `useInventory` hook maintains the same API
2. All data structures remain the same
3. Function signatures are preserved

### For New Components

New components should use the typed Redux hooks:

```typescript
// Preferred approach for new components
import { useAppSelector, useAppDispatch } from '../store';

// Or use feature-specific hooks
import { useInventory, useOrders } from '../hooks/redux';
```

## Troubleshooting

### Common Issues

1. **"Cannot find module" errors**: Ensure all imports use correct paths
2. **Type errors**: Make sure to use typed hooks (`useAppSelector`, `useAppDispatch`)
3. **State not updating**: Check that actions are being dispatched correctly
4. **Alerts not generating**: Verify middleware is properly configured

### Debug Tools

1. **Redux DevTools**: Install browser extension for state inspection
2. **Console logging**: Check `store.getState()` in browser console
3. **React Developer Tools**: Inspect component props and state

## Future Enhancements

### Potential Improvements

1. **Persistence**: Add `redux-persist` for local storage
2. **API Integration**: Replace mock data with real API calls
3. **Optimistic Updates**: Add rollback functionality for failed operations
4. **Caching**: Implement RTK Query for data fetching
5. **Real-time**: Add WebSocket integration for live updates

### Performance Optimizations

1. **Entity Normalization**: Use `createEntityAdapter` for large datasets
2. **Memoization**: Add more memoized selectors for complex calculations
3. **Code Splitting**: Split slices by feature for better bundling

## Conclusion

Redux has been successfully integrated into the application with:

- ✅ Complete type safety
- ✅ Backward compatibility
- ✅ Automatic alert generation
- ✅ Comprehensive state management
- ✅ Developer-friendly API
- ✅ Production-ready setup

The implementation follows Redux Toolkit best practices and provides a solid foundation for scaling the application. All existing functionality is preserved while gaining the benefits of centralized state management.