
import React, { useState, useEffect, useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  AreaChart, Area, PieChart, Pie, Cell, Legend, ComposedChart, Line,
  ScatterChart, Scatter, ZAxis, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  BarChart as RechartsBarChart
} from 'recharts';
import { 
  LayoutDashboard, TrendingUp, DollarSign, ShoppingBag, Users, 
  MapPin, Sparkles, Database, Code, RefreshCcw, 
  Package, Activity, Flame, Trophy, Target, Truck, Clock, 
  ShieldAlert, Zap, Mic, X, AlertCircle, BrainCircuit, Stars, Calendar,
  MousePointerClick, BarChart3, DatabaseZap, Link, Wallet, Percent
} from 'lucide-react';
import { generateMockData, generateInventoryData, generateOrderTrackingData, SQL_SNIPPET, CATEGORIES, REGIONS } from './constants';
import { DataService } from './services/dataService';
import { CloudConnection, InventoryItem, SalesRecord, OrderTracking, OrderStatus } from './types';
import KPICard from './components/KPICard';

const COLORS = ['#6366f1', '#8b5cf6', '#d946ef', '#ec4899', '#f43f5e', '#f97316', '#eab308'];

type DashboardTab = 'overview' | 'stakeholder' | 'products' | 'predictions' | 'customers' | 'inventory' | 'logistics' | 'geospatial' | 'cloud';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [rawData, setRawData] = useState<SalesRecord[]>(() => generateMockData(12));
  const [inventory, setInventory] = useState<InventoryItem[]>(() => generateInventoryData());
  const [liveOrders, setLiveOrders] = useState<OrderTracking[]>(() => generateOrderTrackingData());
  const [loadingAi, setLoadingAi] = useState(false);
  const [connections, setConnections] = useState<CloudConnection[]>([
    { provider: 'Snowflake', status: 'Connected', lastSync: '2025-05-10 14:30', endpoint: 'xy12345.snowflakecomputing.com' },
    { provider: 'AWS', status: 'Disconnected', endpoint: 's3://sales-data-lake-prod' },
    { provider: 'BigQuery', status: 'Disconnected', endpoint: 'google-cloud-project-id.sales_dataset' },
  ]);
  const [regionFilter, setRegionFilter] = useState('All');
  const [catFilter, setCatFilter] = useState('All');
  const [startDate, setStartDate] = useState(() => {
    const d = new Date(); d.setMonth(d.getMonth() - 6); return d.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [aiQuery, setAiQuery] = useState('');
  const [aiResponse, setAiResponse] = useState<string | null>(null);

  const filteredData = useMemo(() => {
    return rawData.filter(r => {
      const orderDate = new Date(r.order_date).getTime();
      const start = new Date(startDate).getTime();
      const end = new Date(endDate).getTime();
      return orderDate >= start && orderDate <= end && (regionFilter === 'All' || r.region === regionFilter) && (catFilter === 'All' || r.category === catFilter);
    });
  }, [rawData, regionFilter, catFilter, startDate, endDate]);

  const dataService = useMemo(() => new DataService(filteredData), [filteredData]);
  const stats = useMemo(() => dataService.getKPIs(), [dataService]);
  const trends = useMemo(() => dataService.getTrendData(), [dataService]);
  const productPerf = useMemo(() => dataService.getProductPerformance(), [dataService]);
  const predictions = useMemo(() => dataService.getProductPredictions(), [dataService]);
  const topCustomers = useMemo(() => dataService.getTopCustomers(50), [dataService]);
  const inventoryStats = useMemo(() => dataService.getInventoryStats(inventory), [inventory]);
  const pincodeDemands = useMemo(() => dataService.getPincodeDemand(), [dataService]);

  useEffect(() => {
    const interval = setInterval(() => {
      setLiveOrders(prev => {
        const updated = [...prev];
        const idx = Math.floor(Math.random() * updated.length);
        const statusMap: OrderStatus[] = ['Placed', 'Shipped', 'Out for Delivery', 'Delivered'];
        const currentIdx = statusMap.indexOf(updated[idx].status);
        if (currentIdx < statusMap.length - 1) {
          updated[idx].status = statusMap[currentIdx + 1];
          updated[idx].lastUpdated = new Date().toLocaleTimeString();
        }
        return updated;
      });
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleConnectCloud = (provider: string) => {
    setConnections(prev => prev.map(c => c.provider === provider ? { ...c, status: 'Connecting' } : c));
    setTimeout(() => {
      setConnections(prev => prev.map(c => c.provider === provider ? { ...c, status: 'Connected', lastSync: new Date().toISOString().substring(0, 16) } : c));
    }, 1500);
  };

  const handleSyncCloud = (provider: string) => {
    setConnections(prev => prev.map(c => c.provider === provider ? { ...c, status: 'Syncing' } : c));
    setTimeout(() => {
      setRawData(generateMockData(12));
      setConnections(prev => prev.map(c => c.provider === provider ? { ...c, status: 'Connected', lastSync: new Date().toISOString().substring(0, 16) } : c));
    }, 2000);
  };

  const handleAiAssistant = async (e: React.FormEvent) => {
    e.preventDefault(); if (!aiQuery.trim()) return;
    setLoadingAi(true);
    const q = aiQuery.toLowerCase();
    if (q.includes('predict') || q.includes('forecast')) setActiveTab('predictions');
    else if (q.includes('revenue')) setActiveTab('overview');
    else if (q.includes('profit')) setActiveTab('stakeholder');
    else if (q.includes('product')) setActiveTab('products');
    else if (q.includes('cloud') || q.includes('sync')) setActiveTab('cloud');
    setAiResponse("Analysis complete. Navigating to appropriate context.");
    setLoadingAi(false);
  };

  const NavItem = ({ id, icon: Icon, label }: { id: DashboardTab, icon: any, label: string }) => (
    <button onClick={() => setActiveTab(id)} className={`flex items-center gap-2 px-3 py-2 text-sm font-semibold rounded-xl transition-all relative whitespace-nowrap ${activeTab === id ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'}`}>
      <Icon size={18} /><span className="hidden xl:inline">{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col text-slate-800">
      <header className="sticky top-0 z-[60] bg-white border-b border-slate-200 shadow-sm px-6 py-3">
        <div className="max-w-[1600px] mx-auto flex flex-col lg:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 w-full lg:w-auto">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg"><Activity size={24} /></div>
            <div className="hidden sm:block">
              <h1 className="text-xl font-black tracking-tight text-slate-900 leading-none">CloudScale BI</h1>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Enterprise Analytics v4.2</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
            <div className="relative flex-1 min-w-[280px]">
              <form onSubmit={handleAiAssistant} className="flex">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5"><Sparkles size={12} className="text-indigo-500" /></div>
                <input type="text" value={aiQuery} onChange={(e) => setAiQuery(e.target.value)} placeholder="Ask Gemini for insights..." className="w-full pl-8 pr-10 py-2.5 bg-slate-50 border-2 border-slate-100 rounded-2xl text-sm focus:bg-white outline-none" />
                <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2">{loadingAi ? <RefreshCcw size={14} className="animate-spin" /> : <Mic size={14} />}</button>
              </form>
            </div>
            <div className="flex items-center gap-2">
              <select value={regionFilter} onChange={(e) => setRegionFilter(e.target.value)} className="bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl text-xs font-bold outline-none"><option value="All">All Regions</option>{REGIONS.map(r => <option key={r} value={r}>{r}</option>)}</select>
              <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 px-4 py-1.5 rounded-xl"><Calendar size={14} className="text-indigo-500" />
                <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="bg-transparent text-[10px] font-black uppercase outline-none" />
                <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="bg-transparent text-[10px] font-black uppercase outline-none" />
              </div>
            </div>
          </div>
        </div>
      </header>
      <div className="bg-white border-b border-slate-200 px-6 overflow-x-auto no-scrollbar">
        <div className="max-w-[1600px] mx-auto flex items-center justify-between">
          <nav className="flex items-center gap-2 py-3">
            <NavItem id="overview" icon={LayoutDashboard} label="Main Dashboard" />
            <NavItem id="stakeholder" icon={Trophy} label="Executive Summary" />
            <NavItem id="predictions" icon={BrainCircuit} label="AI Predictions" />
            <NavItem id="products" icon={Flame} label="Product Insights" />
            <NavItem id="customers" icon={Users} label="Customer Segments" />
            <NavItem id="geospatial" icon={MapPin} label="Geospatial" />
            <NavItem id="inventory" icon={Package} label="Supply Control" />
            <NavItem id="cloud" icon={DatabaseZap} label="Data Pipeline" />
            <NavItem id="logistics" icon={Truck} label="Logistics" />
          </nav>
        </div>
      </div>
      <main className="flex-1 p-6 max-w-[1600px] mx-auto w-full space-y-8">
        {activeTab === 'overview' && (
          <div className="space-y-8 animate-in fade-in duration-500">
            <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <KPICard title="Gross Volume (GMV)" value={`$${(stats.gmv/1000).toFixed(1)}k`} trend={0.12} icon={<DollarSign size={24}/>} />
              <KPICard title="Net Revenue" value={`$${(stats.netRevenue/1000).toFixed(1)}k`} trend={stats.momGrowth} icon={<TrendingUp size={24}/>} />
              <KPICard title="Total Orders" value={`${filteredData.length}`} subValue="Units" icon={<ShoppingBag size={24}/>} />
              <KPICard title="Margin" value={`${(stats.contributionMargin*100).toFixed(1)}%`} icon={<Percent size={24}/>} />
            </section>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                <h2 className="text-lg font-black text-slate-900 mb-8 flex items-center gap-2"><Activity size={20} className="text-indigo-600"/> Revenue Velocity</h2>
                <div className="h-[400px]"><ResponsiveContainer width="100%" height="100%"><ComposedChart data={trends}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9"/><XAxis dataKey="date" axisLine={false} tickLine={false}/><YAxis axisLine={false} tickLine={false}/><Tooltip/><Area type="monotone" dataKey="revenue" fill="#e0e7ff" stroke="#6366f1" strokeWidth={3}/><Line type="monotone" dataKey="profit" stroke="#10b981" strokeWidth={3}/></ComposedChart></ResponsiveContainer></div>
              </div>
              <div className="bg-slate-900 rounded-3xl p-8 text-white flex flex-col justify-between">
                <div><h2 className="text-lg font-black flex items-center gap-2 mb-6"><Zap size={18} fill="white"/> AI Summary</h2>
                <p className="text-slate-400 text-sm leading-relaxed">Forecasted 12% revenue growth based on current conversion patterns. Top category: {CATEGORIES[0]}.</p></div>
                <button onClick={() => setActiveTab('predictions')} className="w-full py-3 bg-indigo-600 rounded-xl font-bold text-sm">View Predictions</button>
              </div>
            </div>
          </div>
        )}
        {activeTab === 'products' && (
          <section className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden animate-in fade-in duration-500">
            <h2 className="text-xl font-black text-slate-900 mb-8 flex items-center gap-2"><BarChart3 size={24} className="text-indigo-600"/> Product Performance Matrix</h2>
            <div className="overflow-x-auto"><table className="w-full text-left">
              <thead className="text-[10px] font-black uppercase text-slate-400 border-b border-slate-100"><tr><th className="py-4 px-4">Product</th><th className="py-4 px-4">Category</th><th className="py-4 px-4 text-right">Revenue</th><th className="py-4 px-4 text-right">Clicks</th><th className="py-4 px-4 text-right">Conv. Rate</th><th className="py-4 px-4 text-right">Status</th></tr></thead>
              <tbody className="divide-y divide-slate-50">{productPerf.map((prod, i) => (
                <tr key={i} className="hover:bg-slate-50 transition-all">
                  <td className="py-4 px-4 font-black text-slate-900">{prod.productName}</td>
                  <td className="py-4 px-4 text-xs font-bold text-slate-500 uppercase">{prod.category}</td>
                  <td className="py-4 px-4 text-right font-black text-slate-900">${prod.totalRevenue.toLocaleString()}</td>
                  <td className="py-4 px-4 text-right font-bold text-slate-600">{prod.clicks.toLocaleString()}</td>
                  <td className="py-4 px-4 text-right font-black text-indigo-600">{prod.conversionRate.toFixed(1)}%</td>
                  <td className="py-4 px-4 text-right"><span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${prod.status === 'Hot' ? 'bg-orange-500 text-white' : 'bg-slate-200'}`}>{prod.status}</span></td>
                </tr>
              ))}</tbody></table></div>
          </section>
        )}
        {activeTab === 'inventory' && (
          <div className="space-y-8 animate-in fade-in duration-500">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
               <div className="lg:col-span-2 bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm">
                  <h2 className="text-xl font-black text-slate-900 mb-8 flex items-center gap-2"><Wallet size={24} className="text-indigo-600"/> Inventory Value</h2>
                  <div className="h-[250px]"><ResponsiveContainer width="100%" height="100%"><RechartsBarChart data={inventoryStats.categoryValueBreakdown} layout="vertical"><CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false}/><XAxis type="number" hide/><YAxis dataKey="name" type="category" axisLine={false} tickLine={false}/><Tooltip/><Bar dataKey="value" radius={[0, 8, 8, 0]}>{inventoryStats.categoryValueBreakdown.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]}/>)}</Bar></RechartsBarChart></ResponsiveContainer></div>
               </div>
               <div className="bg-indigo-600 p-8 rounded-[2.5rem] text-white flex flex-col justify-between">
                  <h3 className="text-lg font-black mb-6">Asset Health</h3>
                  <div className="space-y-6"><div><p className="text-xs opacity-70">Total Value</p><p className="text-3xl font-black">${(inventoryStats.totalInventoryValue/1000).toFixed(1)}k</p></div><div><p className="text-xs opacity-70">Alerts</p><p className="text-3xl font-black">{inventoryStats.lowStockCount}</p></div></div>
               </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">{inventory.map(item => (
              <div key={item.sku} className={`p-6 rounded-[2rem] border-2 ${item.status === 'Out of Stock' ? 'border-rose-500 bg-rose-50' : 'border-slate-100 bg-white'}`}>
                <h4 className="font-bold text-sm text-slate-900 truncate mb-2">{item.productName}</h4>
                <p className="text-4xl font-black text-slate-900">{item.stockLevel}</p>
                <div className="mt-4 h-2 bg-slate-100 rounded-full overflow-hidden"><div className={`h-full ${item.status === 'Out of Stock' ? 'bg-rose-500' : 'bg-indigo-600'}`} style={{ width: `${(item.stockLevel/150)*100}%` }}/></div>
              </div>
            ))}</div>
          </div>
        )}
        {activeTab === 'cloud' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-in fade-in duration-500">
            {connections.map((conn) => (
              <div key={conn.provider} className="bg-white rounded-[2.5rem] p-8 border border-slate-200 shadow-sm relative overflow-hidden group">
                <div className="flex items-center justify-between mb-8"><div className="w-14 h-14 rounded-2xl bg-slate-900 text-white flex items-center justify-center"><Database size={28}/></div>
                <div className="px-4 py-1.5 rounded-full text-[10px] font-black uppercase border border-slate-100">{conn.status}</div></div>
                <h3 className="text-xl font-black text-slate-900 mb-2">{conn.provider}</h3>
                <p className="text-xs text-slate-400 font-mono mb-6 truncate">{conn.endpoint}</p>
                <button onClick={() => conn.status === 'Connected' ? handleSyncCloud(conn.provider) : handleConnectCloud(conn.provider)} className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold text-sm">
                  {conn.status === 'Connected' ? 'Sync Now' : 'Connect'}
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
      <footer className="bg-slate-900 text-slate-500 py-6 px-10 flex flex-col md:flex-row justify-between items-center">
        <div className="flex items-center gap-6"><div className="text-[10px] font-black uppercase tracking-widest"><Database size={12}/> DATA LAKE: CLOUD INTEGRATED</div></div>
        <div className="text-[10px] font-black uppercase tracking-widest">CloudScale Global BI Dashboard &copy; 2025</div>
      </footer>
    </div>
  );
};

export default App;
