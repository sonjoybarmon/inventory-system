import { Middleware, AnyAction } from "@reduxjs/toolkit";
import { generateAlerts } from "../slices/alertsSlice";
import {
  updateProductStock,
  updateProduct,
  deleteProduct,
  adjustStockForOrder,
} from "../slices/inventorySlice";

export const alertsMiddleware: Middleware = (store) => (next) => (action) => {
  const result = next(action);

  // Actions that should trigger alert regeneration
  const alertTriggerActions = [
    updateProductStock.type,
    updateProduct.type,
    deleteProduct.type,
    adjustStockForOrder.type,
  ] as string[];

  if (alertTriggerActions.includes((action as AnyAction).type)) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const state = store.getState() as { inventory: { products: any[] } };
    const products = state.inventory.products;
    store.dispatch(generateAlerts({ products }));
  }

  return result;
};
