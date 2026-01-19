
import { SalesRecord, KPIStats, ChartDataPoint, CategoryData, CustomerData, InventoryItem, ProductPerformance, PincodeDemand, ProductPrediction } from '../types';

export class DataService {
  private data: SalesRecord[];

  constructor(data: SalesRecord[]) {
    this.data = data;
  }

  getKPIs(): KPIStats {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const filterByMonth = (month: number, year: number) => 
      this.data.filter(r => {
        const d = new Date(r.order_date);
        return d.getMonth() === month && d.getFullYear() === year;
      });
    const currentRecords = filterByMonth(currentMonth, currentYear);
    const prevMonth = currentMonth === 0 ? 11 : currentMonth - 1;
    const prevYear = currentMonth === 0 ? currentYear - 1 : currentYear;
    const prevRecords = filterByMonth(prevMonth, prevYear);
    const calc = (records: SalesRecord[]) => {
      const gmv = records.reduce((acc, r) => acc + (r.quantity * r.unit_price), 0);
      const netRevenue = records.reduce((acc, r) => acc + (r.quantity * r.unit_price - r.discount - r.returns), 0);
      const cogs = records.reduce((acc, r) => acc + r.cogs, 0);
      const returns = records.reduce((acc, r) => acc + r.returns, 0);
      const discounts = records.reduce((acc, r) => acc + r.discount, 0);
      const totalProfit = netRevenue - cogs;
      const totalLoss = returns + discounts; 
      const aov = records.length ? gmv / records.length : 0;
      const contributionMargin = netRevenue ? (netRevenue - cogs) / netRevenue : 0;
      return { gmv, netRevenue, totalProfit, totalLoss, aov, contributionMargin };
    };
    const currentKpis = calc(currentRecords);
    const prevKpis = calc(prevRecords);
    const momGrowth = prevKpis.netRevenue ? (currentKpis.netRevenue - prevKpis.netRevenue) / prevKpis.netRevenue : 0;
    return { ...currentKpis, momGrowth };
  }

  getTrendData(): ChartDataPoint[] {
    const monthlyData: Record<string, { revenue: number, gmv: number, profit: number }> = {};
    this.data.forEach(r => {
      const date = new Date(r.order_date);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      if (!monthlyData[monthKey]) monthlyData[monthKey] = { revenue: 0, gmv: 0, profit: 0 };
      const netRev = (r.quantity * r.unit_price - r.discount - r.returns);
      monthlyData[monthKey].revenue += netRev;
      monthlyData[monthKey].gmv += (r.quantity * r.unit_price);
      monthlyData[monthKey].profit += (netRev - r.cogs);
    });
    return Object.entries(monthlyData).map(([date, vals]) => ({ date, ...vals })).sort((a, b) => a.date.localeCompare(b.date));
  }

  getCategoryDistribution(): CategoryData[] {
    const cats: Record<string, number> = {};
    this.data.forEach(r => { 
      const revenue = (r.quantity * r.unit_price - r.discount - r.returns);
      cats[r.category] = (cats[r.category] || 0) + revenue; 
    });
    return Object.entries(cats).map(([name, value]) => ({ name, value }));
  }

  getPincodeDemand(): PincodeDemand[] {
    const pincodeMap: Record<string, { count: number, revenue: number, products: Record<string, number> }> = {};
    this.data.forEach(r => {
      if (!pincodeMap[r.pincode]) pincodeMap[r.pincode] = { count: 0, revenue: 0, products: {} };
      pincodeMap[r.pincode].count += r.quantity;
      pincodeMap[r.pincode].revenue += (r.quantity * r.unit_price - r.discount - r.returns);
      pincodeMap[r.pincode].products[r.product_name] = (pincodeMap[r.pincode].products[r.product_name] || 0) + r.quantity;
    });
    return Object.entries(pincodeMap).map(([pincode, stats]) => {
      const topProduct = Object.entries(stats.products).sort((a, b) => b[1] - a[1])[0][0];
      return { pincode, topProduct, orderCount: stats.count, revenue: stats.revenue };
    }).sort((a, b) => b.revenue - a.revenue);
  }

  getProductPerformance(): ProductPerformance[] {
    const perfMap: Record<string, { sales: number, rev: number, cat: string }> = {};
    this.data.forEach(r => {
      if (!perfMap[r.product_name]) perfMap[r.product_name] = { sales: 0, rev: 0, cat: r.category };
      perfMap[r.product_name].sales += r.quantity;
      perfMap[r.product_name].rev += (r.quantity * r.unit_price - r.discount - r.returns);
    });
    return Object.entries(perfMap).map(([name, stats]): ProductPerformance => {
      const clicks = stats.sales * (Math.random() * 5 + 3);
      const velocity = stats.sales / 30;
      const conversionRate = (stats.sales / clicks) * 100;
      return { productName: name, category: stats.cat, totalSales: stats.sales, totalRevenue: stats.rev, clicks: Math.floor(clicks), conversionRate, velocity, status: velocity > 15 ? 'Hot' : velocity > 5 ? 'Stable' : 'Cold' };
    }).sort((a, b) => b.totalRevenue - a.totalRevenue);
  }

  getProductPredictions(): ProductPrediction[] {
    const perf = this.getProductPerformance();
    return perf.map(p => {
      const predictionScore = (p.velocity * 0.4) + (p.conversionRate * 0.4) + (Math.random() * 20);
      const confidence = 85 + (Math.random() * 10);
      const projectedGrowth = (p.velocity > 10 ? 15 : 5) + (Math.random() * 10);
      let recommendation = predictionScore > 35 ? "Aggressively increase inventory." : predictionScore > 20 ? "Prepare for demand surge." : "Maintain levels.";
      return { ...p, predictionScore, confidence, projectedGrowth, recommendation };
    }).sort((a, b) => b.predictionScore - a.predictionScore);
  }

  getTopCustomers(limit: number = 20): CustomerData[] {
    const customerMap: Record<string, { spend: number, count: number, lastDate: string }> = {};
    this.data.forEach(r => {
      if (!customerMap[r.customer_id]) customerMap[r.customer_id] = { spend: 0, count: 0, lastDate: r.order_date };
      customerMap[r.customer_id].spend += (r.quantity * r.unit_price - r.discount - r.returns);
      customerMap[r.customer_id].count += 1;
      if (new Date(r.order_date) > new Date(customerMap[r.customer_id].lastDate)) customerMap[r.customer_id].lastDate = r.order_date;
    });
    const now = new Date();
    return Object.entries(customerMap).map(([id, stats]) => {
      const lastPurchase = new Date(stats.lastDate);
      const daysSinceLast = Math.floor((now.getTime() - lastPurchase.getTime()) / (1000 * 3600 * 24));
      const segment: any = daysSinceLast > 120 ? 'At Risk' : stats.spend > 15000 ? 'VIP' : stats.spend > 5000 ? 'Regular' : 'Occasional';
      return { customerId: id, totalSpend: stats.spend, orderCount: stats.count, avgOrderValue: stats.spend / stats.count, lastPurchaseDate: stats.lastDate, segment };
    }).sort((a, b) => b.totalSpend - a.totalSpend).slice(0, limit);
  }

  getInventoryStats(items: InventoryItem[]) {
    const categoryBreakdown: Record<string, number> = {};
    let totalInventoryValue = 0;
    items.forEach(i => {
      const value = i.stockLevel * i.unitCost;
      totalInventoryValue += value;
      categoryBreakdown[i.category] = (categoryBreakdown[i.category] || 0) + value;
    });
    return { 
      lowStockCount: items.filter(i => i.status === 'Low Stock').length, 
      outOfStockCount: items.filter(i => i.status === 'Out of Stock').length, 
      totalInventoryValue,
      categoryValueBreakdown: Object.entries(categoryBreakdown).map(([name, value]) => ({ name, value }))
    };
  }
}
