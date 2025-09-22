import { useEffect } from "react";
import { Sidebar } from "./components/Layout/Sidebar";
import { Dashboard } from "./components/Dashboard/Dashboard";
import { InventoryList } from "./components/Inventory/InventoryList";
import { OrdersList } from "./components/Orders/OrdersList";
import { AlertsList } from "./components/Alerts/AlertsList";
import { MovementsList } from "./components/Movements/MovementsList";
import { useAppSelector, useAppDispatch } from "./store";
import { generateAlerts } from "./store/slices/alertsSlice";
import { selectActiveView } from "./store/slices/uiSlice";
import { setActiveView } from "./store/slices/uiSlice";
import { selectUnacknowledgedAlerts } from "./store/slices/alertsSlice";
import { selectAllProducts } from "./store/slices/inventorySlice";
import { NotificationToast } from "./components/Common/NotificationToast";

function App() {
  const dispatch = useAppDispatch();
  const activeView = useAppSelector(selectActiveView);
  const unacknowledgedAlerts = useAppSelector(selectUnacknowledgedAlerts);
  const products = useAppSelector(selectAllProducts);

  // Generate alerts when products change
  useEffect(() => {
    dispatch(generateAlerts({ products }));
  }, [dispatch, products]);

  const handleViewChange = (view: string) => {
    dispatch(setActiveView(view));
  };

  const renderView = () => {
    switch (activeView) {
      case "dashboard":
        return <Dashboard />;
      case "inventory":
        return <InventoryList />;
      case "orders":
        return <OrdersList />;
      case "alerts":
        return <AlertsList />;
      case "movements":
        return <MovementsList />;
      case "settings":
        return (
          <div className="p-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-6">Settings</h1>
            <div className="bg-white rounded-xl shadow-sm p-8 text-center border border-gray-100">
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Settings Panel
              </h3>
              <p className="text-gray-600">
                Configure your inventory management preferences here.
              </p>
            </div>
          </div>
        );
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar
        activeView={activeView}
        onViewChange={handleViewChange}
        alertCount={unacknowledgedAlerts.length}
      />
      <div className="ml-64">
        <div key={activeView}>{renderView()}</div>
      </div>
      <NotificationToast />
    </div>
  );
}

export default App;
