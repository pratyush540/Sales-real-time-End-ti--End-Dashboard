
import { SalesRecord, InventoryItem, OrderTracking, OrderStatus } from './types';

export const REGIONS = ['North America', 'EMEA', 'APAC', 'LATAM'];
export const CATEGORIES = ['Electronics', 'Home & Living', 'Apparel', 'Beauty', 'Office Supplies'];
export const PINCODES = ['10001', '90001', '60601', '75201', '33101', '94105', '02108', '20001'];
export const PRODUCTS: Record<string, string[]> = {
  'Electronics': ['Laptop Pro 16', 'SmartWatch X', 'Noise-Cancelling Headphones', '4K Monitor'],
  'Home & Living': ['Ergonomic Chair', 'Standing Desk', 'Smart Lamp', 'Coffee Maker'],
  'Apparel': ['Tech Hoodie', 'Canvas Sneakers', 'Running Shorts'],
  'Beauty': ['Skin Serum', 'Hydrating Mist', 'Organic Shampoo'],
  'Office Supplies': ['Notepad Set', 'Mechanical Pencil', 'Desk Organizer']
};

export const generateMockData = (months: number = 12): SalesRecord[] => {
  const records: SalesRecord[] = [];
  const now = new Date();
  for (let i = 0; i < months * 120; i++) {
    const date = new Date(now.getFullYear(), now.getMonth() - Math.floor(i / 120), Math.floor(Math.random() * 28) + 1);
    const category = CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];
    const product = PRODUCTS[category][Math.floor(Math.random() * PRODUCTS[category].length)];
    const quantity = Math.floor(Math.random() * 5) + 1;
    const unit_price = Math.floor(Math.random() * 500) + 20;
    const gmv = quantity * unit_price;
    const discount = Math.random() < 0.2 ? gmv * 0.1 : 0;
    const cogs = gmv * (Math.random() * 0.2 + 0.4); 
    const returns = Math.random() < 0.04 ? gmv * 0.5 : 0;
    records.push({
      order_id: `ORD-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
      order_date: date.toISOString().split('T')[0],
      customer_id: `CUST-${Math.floor(Math.random() * 500)}`,
      region: REGIONS[Math.floor(Math.random() * REGIONS.length)],
      category,
      product_name: product,
      quantity,
      unit_price,
      discount,
      cogs,
      returns,
      pincode: PINCODES[Math.floor(Math.random() * PINCODES.length)]
    });
  }
  return records.sort((a, b) => new Date(a.order_date).getTime() - new Date(b.order_date).getTime());
};

export const generateInventoryData = (): InventoryItem[] => {
  const items: InventoryItem[] = [];
  Object.entries(PRODUCTS).forEach(([category, products]) => {
    products.forEach(product => {
      const stockLevel = Math.floor(Math.random() * 150);
      const reorderPoint = 30;
      items.push({
        sku: `SKU-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
        productName: product,
        category,
        stockLevel,
        reorderPoint,
        unitCost: Math.floor(Math.random() * 300) + 50,
        status: stockLevel === 0 ? 'Out of Stock' : stockLevel < reorderPoint ? 'Low Stock' : 'In Stock'
      });
    });
  });
  return items;
};

export const generateOrderTrackingData = (): OrderTracking[] => {
  const statuses: OrderStatus[] = ['Placed', 'Shipped', 'Out for Delivery', 'Delivered', 'Exception'];
  const locations = ['San Francisco, CA', 'New York, NY', 'Austin, TX', 'London, UK', 'Tokyo, JP', 'Berlin, DE'];
  return Array.from({ length: 15 }, (_, i) => {
    const status = statuses[Math.floor(Math.random() * (statuses.length - 1))];
    const finalStatus = Math.random() < 0.15 ? 'Exception' : status;
    return {
      orderId: `TRK-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
      customerName: `Client ${Math.floor(Math.random() * 1000)}`,
      status: finalStatus,
      location: locations[Math.floor(Math.random() * locations.length)],
      lastUpdated: new Date(Date.now() - Math.random() * 3600000).toLocaleTimeString()
    };
  });
};

export const SQL_SNIPPET = `
WITH Sales_Metrics AS (
  SELECT 
    f.pincode,
    f.product_name,
    f.quantity * f.unit_price as gmv,
    (f.quantity * f.unit_price) - f.discount - f.returns as net_revenue,
    f.cogs
  FROM FACT_SALES f
)
SELECT 
  pincode,
  SUM(net_revenue) as REVENUE,
  SUM(net_revenue - cogs) as PROFIT
FROM Sales_Metrics
GROUP BY pincode
ORDER BY REVENUE DESC;
`;
