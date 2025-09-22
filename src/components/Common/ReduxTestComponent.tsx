import React from 'react';
import { useAppSelector, useAppDispatch } from '../../store';
import {
  selectAllProducts,
  selectInventoryStats,
  updateProductStock
} from '../../store/slices/inventorySlice';
import {
  selectAllOrders,
  selectOrdersStats
} from '../../store/slices/ordersSlice';
import {
  selectUnacknowledgedAlerts,
  acknowledgeAlert
} from '../../store/slices/alertsSlice';
import {
  setActiveView,
  showNotification,
  selectActiveView
} from '../../store/slices/uiSlice';
import { Package, ShoppingCart, AlertTriangle, CheckCircle } from 'lucide-react';

export const ReduxTestComponent: React.FC = () => {
  const dispatch = useAppDispatch();

  // Test selectors
  const products = useAppSelector(selectAllProducts);
  const inventoryStats = useAppSelector(selectInventoryStats);
  const orders = useAppSelector(selectAllOrders);
  const ordersStats = useAppSelector(selectOrdersStats);
  const alerts = useAppSelector(selectUnacknowledgedAlerts);
  const activeView = useAppSelector(selectActiveView);

  // Test actions
  const handleUpdateStock = (productId: string) => {
    const product = products.find(p => p.id === productId);
    if (product) {
      const newQuantity = Math.max(0, product.stock_quantity + 5);
      dispatch(updateProductStock({
        productId,
        newQuantity,
        reason: 'Redux Test - Stock Adjustment'
      }));

      dispatch(showNotification({
        type: 'success',
        message: `Updated stock for ${product.name}`
      }));
    }
  };

  const handleAcknowledgeAlert = (alertId: string) => {
    dispatch(acknowledgeAlert(alertId));
    dispatch(showNotification({
      type: 'info',
      message: 'Alert acknowledged'
    }));
  };

  const handleViewChange = (view: string) => {
    dispatch(setActiveView(view));
    dispatch(showNotification({
      type: 'info',
      message: `Switched to ${view} view`
    }));
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Redux Integration Test</h2>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
          <div className="flex items-center">
            <Package className="w-5 h-5 text-blue-600 mr-2" />
            <div>
              <p className="text-sm text-blue-600">Total Products</p>
              <p className="text-lg font-bold text-blue-800">{inventoryStats.totalProducts}</p>
            </div>
          </div>
        </div>

        <div className="bg-green-50 p-4 rounded-lg border border-green-200">
          <div className="flex items-center">
            <ShoppingCart className="w-5 h-5 text-green-600 mr-2" />
            <div>
              <p className="text-sm text-green-600">Total Orders</p>
              <p className="text-lg font-bold text-green-800">{ordersStats.totalOrders}</p>
            </div>
          </div>
        </div>

        <div className="bg-red-50 p-4 rounded-lg border border-red-200">
          <div className="flex items-center">
            <AlertTriangle className="w-5 h-5 text-red-600 mr-2" />
            <div>
              <p className="text-sm text-red-600">Active Alerts</p>
              <p className="text-lg font-bold text-red-800">{alerts.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
          <div className="flex items-center">
            <CheckCircle className="w-5 h-5 text-purple-600 mr-2" />
            <div>
              <p className="text-sm text-purple-600">Current View</p>
              <p className="text-lg font-bold text-purple-800 capitalize">{activeView}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Product Actions */}
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-lg font-semibold mb-4">Test Product Actions</h3>
          <div className="space-y-3">
            {products.slice(0, 3).map((product) => (
              <div key={product.id} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                <div>
                  <p className="font-medium">{product.name}</p>
                  <p className="text-sm text-gray-600">Stock: {product.stock_quantity}</p>
                </div>
                <button
                  onClick={() => handleUpdateStock(product.id)}
                  className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
                >
                  +5 Stock
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Alert Actions */}
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-lg font-semibold mb-4">Test Alert Actions</h3>
          <div className="space-y-3">
            {alerts.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No active alerts</p>
            ) : (
              alerts.slice(0, 3).map((alert) => (
                <div key={alert.id} className="flex items-start justify-between p-3 bg-red-50 rounded border border-red-200">
                  <div className="flex-1">
                    <p className="font-medium text-red-800">{alert.product_name}</p>
                    <p className="text-sm text-red-600">{alert.message}</p>
                  </div>
                  <button
                    onClick={() => handleAcknowledgeAlert(alert.id)}
                    className="px-2 py-1 bg-red-600 text-white rounded hover:bg-red-700 text-xs ml-2"
                  >
                    Ack
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* View Navigation Test */}
      <div className="mt-8 bg-white p-6 rounded-lg shadow-sm border">
        <h3 className="text-lg font-semibold mb-4">Test View Navigation</h3>
        <div className="flex flex-wrap gap-2">
          {['dashboard', 'inventory', 'orders', 'alerts', 'movements', 'settings'].map((view) => (
            <button
              key={view}
              onClick={() => handleViewChange(view)}
              className={`px-4 py-2 rounded ${
                activeView === view
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {view.charAt(0).toUpperCase() + view.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Recent Orders Display */}
      <div className="mt-8 bg-white p-6 rounded-lg shadow-sm border">
        <h3 className="text-lg font-semibold mb-4">Recent Orders from Redux</h3>
        <div className="space-y-3">
          {orders.slice(0, 3).map((order) => (
            <div key={order.id} className="flex items-center justify-between p-3 bg-gray-50 rounded">
              <div>
                <p className="font-medium">{order.order_number}</p>
                <p className="text-sm text-gray-600">{order.customer_name}</p>
              </div>
              <div className="text-right">
                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                  order.status === 'shipped' ? 'bg-green-100 text-green-800' :
                  order.status === 'processing' ? 'bg-blue-100 text-blue-800' :
                  order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {order.status}
                </span>
                <p className="text-sm text-gray-600 mt-1">${order.total_amount}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Redux State Debug Info */}
      <div className="mt-8 bg-gray-900 text-green-400 p-4 rounded-lg font-mono text-sm">
        <h4 className="text-white mb-2">Redux State Debug:</h4>
        <p>Products Count: {products.length}</p>
        <p>Orders Count: {orders.length}</p>
        <p>Alerts Count: {alerts.length}</p>
        <p>Total Inventory Value: ${inventoryStats.totalValue.toFixed(2)}</p>
        <p>Low Stock Products: {inventoryStats.lowStockProducts}</p>
        <p>Out of Stock Products: {inventoryStats.outOfStockProducts}</p>
      </div>
    </div>
  );
};
