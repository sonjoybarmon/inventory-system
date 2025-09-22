export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  stock_quantity: number;
  min_stock_level: number;
  unit_price: number;
  supplier: string;
  last_updated: string;
  created_at: string;
}

export interface Order {
  id: string;
  order_number: string;
  customer_name: string;
  customer_email: string;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  items: OrderItem[];
  total_amount: number;
  shipping_address: string;
  tracking_number?: string;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: string;
  product_id: string;
  product_name: string;
  quantity: number;
  unit_price: number;
}

export interface StockMovement {
  id: string;
  product_id: string;
  product_name: string;
  type: 'in' | 'out';
  quantity: number;
  reason: string;
  created_at: string;
}

export interface Alert {
  id: string;
  product_id: string;
  product_name: string;
  type: 'low_stock' | 'out_of_stock';
  message: string;
  created_at: string;
  acknowledged: boolean;
}