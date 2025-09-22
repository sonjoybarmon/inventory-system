import { useInventorySystem } from "./redux";

// Backward compatibility wrapper that uses Redux under the hood
export const useInventory = () => {
  return useInventorySystem();
};
