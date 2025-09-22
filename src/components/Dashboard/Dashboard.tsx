import React from "react";
import { Package, AlertTriangle, TrendingDown, DollarSign } from "lucide-react";
import { useAppSelector } from "../../store";
import {
  selectInventoryStats,
  selectAllProducts,
} from "../../store/slices/inventorySlice";
import { selectRecentOrders } from "../../store/slices/ordersSlice";
import { selectUnacknowledgedAlerts } from "../../store/slices/alertsSlice";

export const Dashboard: React.FC = () => {
  const stats = useAppSelector(selectInventoryStats);
  const products = useAppSelector(selectAllProducts);
  const recentOrders = useAppSelector((state) => selectRecentOrders(state, 5));
  const criticalAlerts = useAppSelector(selectUnacknowledgedAlerts).slice(0, 3);
  const lowStockProducts = products.filter(
    (p) => p.stock_quantity <= 5 && p.stock_quantity > 0,
  );
  const outOfStockProducts = products.filter((p) => p.stock_quantity === 0);

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <div className="text-sm text-gray-500">
          Last updated: {new Date().toLocaleTimeString()}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">
                Total Products
              </p>
              <p className="text-3xl font-bold text-gray-900">
                {stats.totalProducts}
              </p>
            </div>
            <div className="bg-blue-50 p-3 rounded-lg">
              <Package className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">
                Low Stock Items
              </p>
              <p className="text-3xl font-bold text-amber-600">
                {stats.lowStockProducts}
              </p>
            </div>
            <div className="bg-amber-50 p-3 rounded-lg">
              <AlertTriangle className="w-6 h-6 text-amber-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Out of Stock</p>
              <p className="text-3xl font-bold text-red-600">
                {stats.outOfStockProducts}
              </p>
            </div>
            <div className="bg-red-50 p-3 rounded-lg">
              <TrendingDown className="w-6 h-6 text-red-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Value</p>
              <p className="text-3xl font-bold text-green-600">
                ${stats.totalValue.toLocaleString()}
              </p>
            </div>
            <div className="bg-green-50 p-3 rounded-lg">
              <DollarSign className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quick Actions */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900">
              Quick Actions
            </h3>
          </div>
          <div className="p-6 space-y-3">
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <h4 className="font-medium text-blue-900 mb-2">
                How to Place an Order:
              </h4>
              <ol className="text-sm text-blue-800 space-y-1">
                <li>1. Go to "Orders" in the sidebar</li>
                <li>2. Click "Create Order" button</li>
                <li>3. Fill customer details</li>
                <li>4. Add products to the order</li>
                <li>5. Submit the order</li>
              </ol>
            </div>
            <div className="bg-green-50 p-4 rounded-lg border border-green-200">
              <h4 className="font-medium text-green-900 mb-2">
                How to Add Products:
              </h4>
              <ol className="text-sm text-green-800 space-y-1">
                <li>1. Go to "Inventory" in the sidebar</li>
                <li>2. Click "Add Product" button</li>
                <li>3. Fill product details</li>
                <li>4. Set stock levels</li>
                <li>5. Save the product</li>
              </ol>
            </div>
          </div>
        </div>

        {/* Recent Orders */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900">
              Recent Orders
            </h3>
          </div>
          <div className="p-6 space-y-4">
            {recentOrders.map((order) => (
              <div
                key={order.id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div>
                  <p className="font-medium text-gray-900">
                    {order.order_number}
                  </p>
                  <p className="text-sm text-gray-600">{order.customer_name}</p>
                </div>
                <div className="text-right">
                  <span
                    className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      order.status === "shipped"
                        ? "bg-green-100 text-green-800"
                        : order.status === "processing"
                          ? "bg-blue-100 text-blue-800"
                          : order.status === "pending"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    {order.status}
                  </span>
                  <p className="text-sm text-gray-600 mt-1">
                    ${order.total_amount}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Stock Status Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Critical Alerts */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900">
              Critical Alerts
            </h3>
          </div>
          <div className="p-6 space-y-4">
            {criticalAlerts.length === 0 ? (
              <p className="text-gray-500 text-center py-8">
                No critical alerts
              </p>
            ) : (
              criticalAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className="flex items-start p-3 bg-red-50 rounded-lg border border-red-200"
                >
                  <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5 mr-3 flex-shrink-0" />
                  <div>
                    <p className="font-medium text-red-800">
                      {alert.product_name}
                    </p>
                    <p className="text-sm text-red-600">{alert.message}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Low Stock Products */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900">
              Low Stock Products (≤5)
            </h3>
          </div>
          <div className="p-6 space-y-3">
            {lowStockProducts.length === 0 ? (
              <p className="text-gray-500 text-center py-4">
                No low stock products
              </p>
            ) : (
              lowStockProducts.slice(0, 5).map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between p-3 bg-amber-50 rounded-lg border border-amber-200"
                >
                  <div>
                    <p className="font-medium text-gray-900">{product.name}</p>
                    <p className="text-sm text-gray-600">SKU: {product.sku}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-lg font-bold text-amber-600">
                      {product.stock_quantity}
                    </span>
                    <p className="text-xs text-gray-500">remaining</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Out of Stock Products */}
      <div className="grid grid-cols-1 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900">
              Out of Stock Products
            </h3>
          </div>
          <div className="p-6 space-y-3">
            {outOfStockProducts.length === 0 ? (
              <p className="text-gray-500 text-center py-4">
                No out of stock products
              </p>
            ) : (
              outOfStockProducts.slice(0, 5).map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-200"
                >
                  <div>
                    <p className="font-medium text-gray-900">{product.name}</p>
                    <p className="text-sm text-gray-600">SKU: {product.sku}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-lg font-bold text-red-600">0</span>
                    <p className="text-xs text-gray-500">out of stock</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
