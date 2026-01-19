
export interface SalesRecord {
  order_id: string;
  order_date: string;
  customer_id: string;
  region: string;
  category: string;
  product_name: string;
  quantity: number;
  unit_price: number;
  discount: number;
  cogs: number;
  returns: number;
  pincode: string;
}

export interface KPIStats {
  gmv: number;
  netRevenue: number;
  totalProfit: number;
  totalLoss: number;
  aov: number;
  contributionMargin: number;
  momGrowth: number;
}

export interface ChartDataPoint {
  date: string;
  revenue: number;
  gmv: number;
  profit: number;
  [key: string]: any;
}

export interface CategoryData {
  name: string;
  value: number;
  [key: string]: any;
}

export interface RegionData {
  region: string;
  revenue: number;
  [key: string]: any;
}

export interface CustomerData {
  customerId: string;
  totalSpend: number;
  orderCount: number;
  avgOrderValue: number;
  lastPurchaseDate: string;
  segment: 'VIP' | 'Regular' | 'Occasional' | 'At Risk';
  [key: string]: any;
}

export interface InventoryItem {
  sku: string;
  productName: string;
  category: string;
  stockLevel: number;
  reorderPoint: number;
  unitCost: number;
  status: 'In Stock' | 'Low Stock' | 'Out of Stock';
}

export interface InventoryNotification {
  id: string;
  sku: string;
  productName: string;
  type: 'Low Stock' | 'Out of Stock';
  level: number;
  timestamp: string;
}

export interface ProductPerformance {
  productName: string;
  category: string;
  totalSales: number;
  totalRevenue: number;
  clicks: number;
  conversionRate: number;
  velocity: number;
  status: 'Hot' | 'Stable' | 'Cold';
  [key: string]: any;
}

export interface ProductPrediction extends ProductPerformance {
  predictionScore: number;
  confidence: number;
  projectedGrowth: number;
  recommendation: string;
}

export interface CloudConnection {
  provider: 'Snowflake' | 'AWS' | 'BigQuery' | 'None';
  status: 'Connected' | 'Disconnected' | 'Connecting' | 'Syncing';
  lastSync?: string;
  endpoint?: string;
}

export type OrderStatus = 'Placed' | 'Shipped' | 'Out for Delivery' | 'Delivered' | 'Exception';

export interface OrderTracking {
  orderId: string;
  customerName: string;
  status: OrderStatus;
  location: string;
  lastUpdated: string;
  issueType?: 'Incorrect Address' | 'Gate Code Required' | 'Weather Delay' | 'Customer Unavailable';
  estimatedDelivery?: string;
}

export interface PincodeDemand {
  pincode: string;
  topProduct: string;
  orderCount: number;
  revenue: number;
  [key: string]: any;
}
