import { useCallback } from "react";
import { useAppDispatch, useAppSelector } from "../store";
import {
  updateProductStock,
  updateProduct,
  deleteProduct,
  adjustStockForOrder,
  addProductAsync,
  selectAllProducts,
  selectStockMovements,
  selectInventoryStats,
  selectLowStockProducts,
  selectOutOfStockProducts,
} from "../store/slices/inventorySlice";
import {
  createOrderAsync,
  updateOrderStatus,
  updateOrder,
  deleteOrder,
  selectAllOrders,
  selectOrdersStats,
  selectPendingOrders,
  selectRecentOrders,
} from "../store/slices/ordersSlice";
import {
  generateAlerts,
  acknowledgeAlert,
  acknowledgeAllAlerts,
  dismissAlert,
  selectAllAlerts,
  selectUnacknowledgedAlerts,
  selectAlertsStats,
} from "../store/slices/alertsSlice";
import {
  setActiveView,
  openModal,
  closeModal,
  showNotification,
  hideNotification,
  setInventorySearchTerm,
  setOrdersSearchTerm,
  setInventoryFilter,
  setOrdersFilter,
  selectActiveView,
  selectModals,
  selectNotifications,
  selectInventorySearchTerm,
  selectOrdersSearchTerm,
  selectInventoryFilters,
  selectOrdersFilters,
} from "../store/slices/uiSlice";
import { Product, Order } from "../types";

// Inventory hooks
export const useInventory = () => {
  const dispatch = useAppDispatch();

  const products = useAppSelector(selectAllProducts);
  const stockMovements = useAppSelector(selectStockMovements);
  const inventoryStats = useAppSelector(selectInventoryStats);
  const lowStockProducts = useAppSelector(selectLowStockProducts);
  const outOfStockProducts = useAppSelector(selectOutOfStockProducts);
  const loading = useAppSelector((state) => state.inventory.loading);
  const error = useAppSelector((state) => state.inventory.error);

  const updateProductStockHandler = useCallback(
    (productId: string, newQuantity: number, reason: string) => {
      dispatch(updateProductStock({ productId, newQuantity, reason }));
      // Regenerate alerts after stock update
      dispatch(generateAlerts({ products }));
    },
    [dispatch, products],
  );

  const addProduct = useCallback(
    async (
      productData: Omit<Product, "id" | "created_at" | "last_updated">,
    ) => {
      try {
        const result = await dispatch(addProductAsync(productData));
        if (addProductAsync.fulfilled.match(result)) {
          dispatch(
            showNotification({
              type: "success",
              message: "Product added successfully",
            }),
          );
          return result.payload;
        }
      } catch (error) {
        dispatch(
          showNotification({
            type: "error",
            message: "Failed to add product",
          }),
        );
        throw error;
      }
    },
    [dispatch],
  );

  const updateProductHandler = useCallback(
    (productId: string, updates: Partial<Product>) => {
      dispatch(updateProduct({ productId, updates }));
      dispatch(
        showNotification({
          type: "success",
          message: "Product updated successfully",
        }),
      );
    },
    [dispatch],
  );

  const deleteProductHandler = useCallback(
    (productId: string) => {
      dispatch(deleteProduct(productId));
      dispatch(
        showNotification({
          type: "success",
          message: "Product deleted successfully",
        }),
      );
    },
    [dispatch],
  );

  const getProductById = useCallback(
    (productId: string) => {
      return products.find((p) => p.id === productId);
    },
    [products],
  );

  return {
    products,
    stockMovements,
    inventoryStats,
    lowStockProducts,
    outOfStockProducts,
    loading,
    error,
    updateProductStock: updateProductStockHandler,
    addProduct,
    updateProduct: updateProductHandler,
    deleteProduct: deleteProductHandler,
    getProductById,
  };
};

// Orders hooks
export const useOrders = () => {
  const dispatch = useAppDispatch();

  const orders = useAppSelector(selectAllOrders);
  const ordersStats = useAppSelector(selectOrdersStats);
  const pendingOrders = useAppSelector(selectPendingOrders);
  const recentOrders = useAppSelector((state) => selectRecentOrders(state, 5));
  const loading = useAppSelector((state) => state.orders.loading);
  const error = useAppSelector((state) => state.orders.error);
  const products = useAppSelector(selectAllProducts);

  const createOrder = useCallback(
    async (orderData: {
      customer_name: string;
      customer_email: string;
      shipping_address: string;
      items: { product_id: string; quantity: number }[];
    }) => {
      try {
        // Check stock availability
        let canFulfill = true;
        const insufficientStock: string[] = [];
        const orderItems: {
          product_id: string;
          product_name: string;
          quantity: number;
          unit_price: number;
        }[] = [];

        for (const item of orderData.items) {
          const product = products.find((p) => p.id === item.product_id);
          if (product) {
            if (product.stock_quantity < item.quantity) {
              canFulfill = false;
              insufficientStock.push(product.name);
            }
            orderItems.push({
              product_id: item.product_id,
              product_name: product.name,
              quantity: item.quantity,
              unit_price: product.unit_price,
            });
          }
        }

        if (!canFulfill) {
          dispatch(
            showNotification({
              type: "error",
              message: `Insufficient stock for: ${insufficientStock.join(", ")}`,
            }),
          );
          throw new Error(
            `Insufficient stock for: ${insufficientStock.join(", ")}`,
          );
        }

        const result = await dispatch(
          createOrderAsync({
            ...orderData,
            items: orderItems,
          }),
        );

        if (createOrderAsync.fulfilled.match(result)) {
          // Adjust stock quantities
          dispatch(
            adjustStockForOrder({
              items: orderData.items,
              orderNumber: result.payload.order_number,
            }),
          );

          // Regenerate alerts after stock changes
          dispatch(generateAlerts({ products }));

          dispatch(
            showNotification({
              type: "success",
              message: "Order created successfully",
            }),
          );

          return result.payload;
        }
      } catch (error) {
        dispatch(
          showNotification({
            type: "error",
            message: "Failed to create order",
          }),
        );
        throw error;
      }
    },
    [dispatch, products],
  );

  const updateOrderStatusHandler = useCallback(
    (orderId: string, status: Order["status"], tracking_number?: string) => {
      dispatch(updateOrderStatus({ orderId, status, tracking_number }));
      dispatch(
        showNotification({
          type: "success",
          message: "Order status updated successfully",
        }),
      );
    },
    [dispatch],
  );

  const updateOrderHandler = useCallback(
    (orderId: string, updates: Partial<Order>) => {
      dispatch(updateOrder({ orderId, updates }));
      dispatch(
        showNotification({
          type: "success",
          message: "Order updated successfully",
        }),
      );
    },
    [dispatch],
  );

  const deleteOrderHandler = useCallback(
    (orderId: string) => {
      dispatch(deleteOrder(orderId));
      dispatch(
        showNotification({
          type: "success",
          message: "Order deleted successfully",
        }),
      );
    },
    [dispatch],
  );

  const getOrderById = useCallback(
    (orderId: string) => {
      return orders.find((o) => o.id === orderId);
    },
    [orders],
  );

  return {
    orders,
    ordersStats,
    pendingOrders,
    recentOrders,
    loading,
    error,
    createOrder,
    updateOrderStatus: updateOrderStatusHandler,
    updateOrder: updateOrderHandler,
    deleteOrder: deleteOrderHandler,
    getOrderById,
  };
};

// Alerts hooks
export const useAlerts = () => {
  const dispatch = useAppDispatch();

  const alerts = useAppSelector(selectAllAlerts);
  const unacknowledgedAlerts = useAppSelector(selectUnacknowledgedAlerts);
  const alertsStats = useAppSelector(selectAlertsStats);
  const loading = useAppSelector((state) => state.alerts.loading);
  const error = useAppSelector((state) => state.alerts.error);

  const acknowledgeAlertHandler = useCallback(
    (alertId: string) => {
      dispatch(acknowledgeAlert(alertId));
    },
    [dispatch],
  );

  const acknowledgeAllAlertsHandler = useCallback(() => {
    dispatch(acknowledgeAllAlerts());
    dispatch(
      showNotification({
        type: "success",
        message: "All alerts acknowledged",
      }),
    );
  }, [dispatch]);

  const dismissAlertHandler = useCallback(
    (alertId: string) => {
      dispatch(dismissAlert(alertId));
    },
    [dispatch],
  );

  return {
    alerts,
    unacknowledgedAlerts,
    alertsStats,
    loading,
    error,
    acknowledgeAlert: acknowledgeAlertHandler,
    acknowledgeAllAlerts: acknowledgeAllAlertsHandler,
    dismissAlert: dismissAlertHandler,
  };
};

// UI hooks
export const useUI = () => {
  const dispatch = useAppDispatch();

  const activeView = useAppSelector(selectActiveView);
  const modals = useAppSelector(selectModals);
  const notifications = useAppSelector(selectNotifications);
  const inventorySearchTerm = useAppSelector(selectInventorySearchTerm);
  const ordersSearchTerm = useAppSelector(selectOrdersSearchTerm);
  const inventoryFilters = useAppSelector(selectInventoryFilters);
  const ordersFilters = useAppSelector(selectOrdersFilters);

  const setActiveViewHandler = useCallback(
    (view: string) => {
      dispatch(setActiveView(view));
    },
    [dispatch],
  );

  const openModalHandler = useCallback(
    (modalName: keyof typeof modals) => {
      dispatch(openModal(modalName));
    },
    [dispatch],
  );

  const closeModalHandler = useCallback(
    (modalName: keyof typeof modals) => {
      dispatch(closeModal(modalName));
    },
    [dispatch],
  );

  const showNotificationHandler = useCallback(
    (notification: {
      type: "success" | "error" | "warning" | "info";
      message: string;
      duration?: number;
    }) => {
      dispatch(showNotification(notification));
    },
    [dispatch],
  );

  const hideNotificationHandler = useCallback(() => {
    dispatch(hideNotification());
  }, [dispatch]);

  const setInventorySearchTermHandler = useCallback(
    (term: string) => {
      dispatch(setInventorySearchTerm(term));
    },
    [dispatch],
  );

  const setOrdersSearchTermHandler = useCallback(
    (term: string) => {
      dispatch(setOrdersSearchTerm(term));
    },
    [dispatch],
  );

  const setInventoryFilterHandler = useCallback(
    (
      filter: Partial<{
        category: string;
        supplier: string;
        stockStatus: "all" | "in_stock" | "low_stock" | "out_of_stock";
      }>,
    ) => {
      dispatch(setInventoryFilter(filter));
    },
    [dispatch],
  );

  const setOrdersFilterHandler = useCallback(
    (
      filter: Partial<{
        status:
          | "all"
          | "pending"
          | "processing"
          | "shipped"
          | "delivered"
          | "cancelled";
        dateRange: { start: string; end: string } | null;
      }>,
    ) => {
      dispatch(setOrdersFilter(filter));
    },
    [dispatch],
  );

  return {
    activeView,
    modals,
    notifications,
    inventorySearchTerm,
    ordersSearchTerm,
    inventoryFilters,
    ordersFilters,
    setActiveView: setActiveViewHandler,
    openModal: openModalHandler,
    closeModal: closeModalHandler,
    showNotification: showNotificationHandler,
    hideNotification: hideNotificationHandler,
    setInventorySearchTerm: setInventorySearchTermHandler,
    setOrdersSearchTerm: setOrdersSearchTermHandler,
    setInventoryFilter: setInventoryFilterHandler,
    setOrdersFilter: setOrdersFilterHandler,
  };
};

// Combined hook that replaces the original useInventory hook
export const useInventorySystem = () => {
  const inventory = useInventory();
  const orders = useOrders();
  const alerts = useAlerts();
  const ui = useUI();

  // Keep the same interface as the original useInventory hook
  return {
    // Original inventory data
    products: inventory.products,
    orders: orders.orders,
    stockMovements: inventory.stockMovements,
    alerts: alerts.alerts,
    loading: inventory.loading || orders.loading || alerts.loading,

    // Original methods
    updateProductStock: inventory.updateProductStock,
    addProduct: inventory.addProduct,
    updateProduct: inventory.updateProduct,
    deleteProduct: inventory.deleteProduct,
    createOrder: orders.createOrder,
    updateOrder: orders.updateOrder,
    acknowledgeAlert: alerts.acknowledgeAlert,
    getInventoryStats: () => inventory.inventoryStats,

    // UI methods
    setActiveView: ui.setActiveView,
    openModal: ui.openModal,
    closeModal: ui.closeModal,
    showNotification: ui.showNotification,
    hideNotification: ui.hideNotification,

    // Additional inventory methods
    getProductById: inventory.getProductById,

    // Additional orders methods
    getOrderById: orders.getOrderById,
    updateOrderStatus: orders.updateOrderStatus,

    // Additional alerts methods
    acknowledgeAllAlerts: alerts.acknowledgeAllAlerts,
    dismissAlert: alerts.dismissAlert,
  };
};
