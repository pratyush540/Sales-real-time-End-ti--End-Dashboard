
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

export interface InventoryItem {
  sku: string;
  productName: string;
  category: string;
  stockLevel: number;
  unitCost: number;
  status: 'In Stock' | 'Low Stock' | 'Out of Stock';
}

export interface CloudConnection {
  provider: 'Snowflake' | 'AWS' | 'BigQuery';
  status: 'Connected' | 'Syncing' | 'Disconnected';
  lastSync: string;
}

export interface ProjectMetric {
  label: string;
  value: string;
  status: string;
}

// Added missing types used in DataService
export interface PincodeDemand {
  pincode: string;
  topProduct: string;
  orderCount: number;
  revenue: number;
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
}

export interface ProductPrediction extends ProductPerformance {
  predictionScore: number;
  confidence: number;
  projectedGrowth: number;
  recommendation: string;
}

export interface CustomerData {
  customerId: string;
  totalSpend: number;
  orderCount: number;
  avgOrderValue: number;
  lastPurchaseDate: string;
  segment: 'At Risk' | 'VIP' | 'Regular' | 'Occasional';
}
