
import { SalesRecord, InventoryItem } from './types';

export const REGIONS = ['North America', 'EMEA', 'APAC', 'LATAM'];
export const CATEGORIES = ['Electronics', 'Home & Living', 'Apparel', 'Beauty', 'Office Supplies'];
export const PRODUCTS: Record<string, string[]> = {
  'Electronics': ['Laptop Pro 16', 'SmartWatch X', 'Noise-Cancelling Headphones', '4K Monitor'],
  'Home & Living': ['Ergonomic Chair', 'Standing Desk', 'Smart Lamp', 'Coffee Maker'],
  'Apparel': ['Tech Hoodie', 'Canvas Sneakers', 'Running Shorts'],
  'Beauty': ['Skin Serum', 'Hydrating Mist', 'Organic Shampoo'],
  'Office Supplies': ['Notepad Set', 'Mechanical Pencil', 'Desk Organizer']
};

export const PYTHON_ETL_SCRIPT = `
import pandas as pd
import numpy as np
from snowflake.connector import connect

def run_pipeline():
    conn = connect(user='analyst', account='xy12345', warehouse='COMPUTE_WH')
    raw_df = pd.read_sql("SELECT * FROM STAGE_SALES_RAW", conn)
    
    raw_df['gmv'] = raw_df['quantity'] * raw_df['unit_price']
    raw_df['net_revenue'] = raw_df['gmv'] - raw_df['discount'] - raw_df['returns']
    raw_df['profit'] = raw_df['net_revenue'] - raw_df['cogs']
    
    clean_df = raw_df.dropna(subset=['order_id', 'customer_id'])
    clean_df['order_date'] = pd.to_datetime(clean_df['order_date'])
    
    summary = clean_df.groupby('category').agg({
        'net_revenue': 'sum',
        'profit': 'sum',
        'order_id': 'count'
    }).rename(columns={'order_id': 'total_orders'})
    
    return summary.to_json()
`;

export const SNOWFLAKE_ANALYTICS_SQL = `
CREATE OR REPLACE TABLE ANALYTICS.SALES_DIM AS
SELECT 
    DISTINCT product_name, 
    category, 
    unit_price
FROM STAGE.SALES_RAW;

CREATE OR REPLACE TABLE ANALYTICS.FACT_SALES AS
SELECT 
    order_id,
    order_date,
    customer_id,
    (quantity * unit_price) AS gmv,
    (quantity * unit_price) - discount - returns AS net_revenue,
    (net_revenue - cogs) AS contribution_margin,
    DENSE_RANK() OVER (PARTITION BY region ORDER BY order_date DESC) as recency_rank
FROM STAGE.SALES_RAW;

-- KPI Core Query
SELECT 
    region,
    SUM(net_revenue) AS total_revenue,
    AVG(gmv) AS average_order_value,
    (SUM(net_revenue) - SUM(cogs)) / SUM(net_revenue) AS margin_ratio
FROM ANALYTICS.FACT_SALES
GROUP BY 1
ORDER BY 2 DESC;
`;

export const POWERBI_DAX_MEASURES = [
  { name: "Total Net Revenue", formula: "Net Revenue = SUMX(FactSales, FactSales[Quantity] * FactSales[UnitPrice] - FactSales[Discount])" },
  { name: "MoM Growth %", formula: "MoM Growth = VAR CurrentMonth = [Net Revenue] VAR PrevMonth = CALCULATE([Net Revenue], DATEADD('Date'[Date], -1, MONTH)) RETURN DIVIDE(CurrentMonth - PrevMonth, PrevMonth)" },
  { name: "AOV", formula: "AOV = DIVIDE([Total GMV], COUNTROWS(FactSales))" },
  { name: "Contribution Margin", formula: "CM % = DIVIDE([Total Profit], [Net Revenue])" }
];

export const generateMockData = (count: number = 200): SalesRecord[] => {
  const records: SalesRecord[] = [];
  const now = new Date();
  for (let i = 0; i < count; i++) {
    const date = new Date(now.getFullYear(), now.getMonth() - Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1);
    const category = CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];
    const product = PRODUCTS[category][Math.floor(Math.random() * PRODUCTS[category].length)];
    const quantity = Math.floor(Math.random() * 5) + 1;
    const unit_price = Math.floor(Math.random() * 500) + 20;
    const gmv = quantity * unit_price;
    const discount = Math.random() < 0.2 ? gmv * 0.1 : 0;
    const cogs = gmv * (Math.random() * 0.2 + 0.4); 
    const returns = Math.random() < 0.04 ? gmv * 0.1 : 0;

    records.push({
      order_id: `ORD-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
      order_date: date.toISOString().split('T')[0],
      customer_id: `CUST-${Math.floor(Math.random() * 1000)}`,
      region: REGIONS[Math.floor(Math.random() * REGIONS.length)],
      category,
      product_name: product,
      quantity,
      unit_price,
      discount,
      cogs,
      returns,
      pincode: (Math.floor(Math.random() * 90000) + 10000).toString()
    });
  }
  return records.sort((a, b) => new Date(a.order_date).getTime() - new Date(b.order_date).getTime());
};

export const generateInventoryData = (): InventoryItem[] => {
  const items: InventoryItem[] = [];
  Object.entries(PRODUCTS).forEach(([category, products]) => {
    products.forEach(product => {
      const stockLevel = Math.floor(Math.random() * 150);
      items.push({
        sku: `SKU-${Math.random().toString(36).substr(2, 4).toUpperCase()}`,
        productName: product,
        category,
        stockLevel,
        unitCost: Math.floor(Math.random() * 300) + 50,
        status: stockLevel === 0 ? 'Out of Stock' : stockLevel < 30 ? 'Low Stock' : 'In Stock'
      });
    });
  });
  return items;
};
