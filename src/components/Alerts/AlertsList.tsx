import React from 'react';
import { AlertTriangle, CheckCircle, X } from 'lucide-react';
import { useInventory } from '../../hooks/useInventory';

export const AlertsList: React.FC = () => {
  const { alerts, acknowledgeAlert } = useInventory();

  const unacknowledgedAlerts = alerts.filter(alert => !alert.acknowledged);
  const acknowledgedAlerts = alerts.filter(alert => alert.acknowledged);

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'out_of_stock':
        return <X className="w-5 h-5 text-red-600" />;
      case 'low_stock':
        return <AlertTriangle className="w-5 h-5 text-amber-600" />;
      default:
        return <AlertTriangle className="w-5 h-5 text-gray-600" />;
    }
  };

  const getAlertColor = (type: string) => {
    switch (type) {
      case 'out_of_stock':
        return 'border-red-200 bg-red-50';
      case 'low_stock':
        return 'border-amber-200 bg-amber-50';
      default:
        return 'border-gray-200 bg-gray-50';
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Stock Alerts</h1>
        <div className="text-sm text-gray-600">
          {unacknowledgedAlerts.length} unread alerts
        </div>
      </div>

      {/* Unacknowledged Alerts */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Active Alerts</h2>
        {unacknowledgedAlerts.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-8 text-center border border-gray-100">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Active Alerts</h3>
            <p className="text-gray-600">All your inventory levels are healthy!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {unacknowledgedAlerts.map((alert) => (
              <div
                key={alert.id}
                className={`p-4 rounded-xl border-2 ${getAlertColor(alert.type)} transition-all hover:shadow-md`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3">
                    {getAlertIcon(alert.type)}
                    <div>
                      <h3 className="font-semibold text-gray-900">{alert.product_name}</h3>
                      <p className="text-gray-700 mt-1">{alert.message}</p>
                      <p className="text-sm text-gray-500 mt-2">
                        {new Date(alert.created_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => acknowledgeAlert(alert.id)}
                    className="bg-white text-gray-700 px-3 py-1 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors border border-gray-300"
                  >
                    Acknowledge
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Acknowledged Alerts */}
      {acknowledgedAlerts.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Acknowledged Alerts</h2>
          <div className="space-y-3">
            {acknowledgedAlerts.map((alert) => (
              <div
                key={alert.id}
                className="p-4 bg-white rounded-lg shadow-sm border border-gray-200 opacity-60"
              >
                <div className="flex items-start space-x-3">
                  <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                  <div>
                    <h3 className="font-medium text-gray-900">{alert.product_name}</h3>
                    <p className="text-gray-600 text-sm mt-1">{alert.message}</p>
                    <p className="text-xs text-gray-500 mt-2">
                      Acknowledged • {new Date(alert.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};