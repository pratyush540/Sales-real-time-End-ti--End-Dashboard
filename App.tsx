
import React, { useState, useMemo, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  AreaChart, Area, PieChart, Pie, Cell, Legend, ComposedChart, Line
} from 'recharts';
import { 
  LayoutDashboard, Database, Code, Terminal, Play, 
  BarChart3, Cloud, Settings, Layers, Table as TableIcon,
  Filter, Download, ChevronRight, Activity, TrendingUp, DollarSign,
  Package, Search, DatabaseZap, FileCode, CheckCircle2, AlertCircle,
  Clock, Share2, Plus, Maximize2, MoreVertical, Percent, Info, Sparkles,
  Zap, Database as DbIcon, Cpu, List, ArrowUpRight, Globe, ShieldCheck, Box
} from 'lucide-react';
import { generateMockData, generateInventoryData, PYTHON_ETL_SCRIPT, SNOWFLAKE_ANALYTICS_SQL, POWERBI_DAX_MEASURES, CATEGORIES } from './constants';
import { DataService } from './services/dataService';
import { getAIInsights } from './services/geminiService';
import KPICard from './components/KPICard';

const COLORS = ['#F2C811', '#118D95', '#808185', '#2D3D47', '#E044A7', '#744EC2'];

type ViewMode = 'powerbi' | 'sql' | 'python' | 'cloud' | 'architecture';

const App: React.FC = () => {
  const [view, setView] = useState<ViewMode>('powerbi');
  const [rawData, setRawData] = useState(() => generateMockData(250));
  const [inventory] = useState(() => generateInventoryData());
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState('Overview');
  const [aiInsights, setAiInsights] = useState<any[]>([]);
  const [loadingAi, setLoadingAi] = useState(false);

  const dataService = useMemo(() => new DataService(rawData), [rawData]);
  const stats = useMemo(() => dataService.getKPIs(), [dataService]);
  const trends = useMemo(() => dataService.getTrendData(), [dataService]);
  const categoriesData = useMemo(() => dataService.getCategoryDistribution(), [dataService]);

  const handleRefresh = async () => {
    setIsProcessing(true);
    // Simulate cloud data pull
    await new Promise(r => setTimeout(r, 1500));
    setRawData(generateMockData(250));
    setIsProcessing(false);
  };

  const handleRunScript = async () => {
    setIsProcessing(true);
    await new Promise(r => setTimeout(r, 2000));
    setIsProcessing(false);
  };

  useEffect(() => {
    const loadAI = async () => {
      setLoadingAi(true);
      const insights = await getAIInsights(stats, trends, categoriesData);
      setAiInsights(insights);
      setLoadingAi(false);
    };
    loadAI();
  }, [stats]);

  return (
    <div className="flex h-screen bg-[#F0F2F5] text-slate-900 font-sans overflow-hidden">
      {/* GLOBAL NAVIGATION RAIL */}
      <aside className="w-16 bg-[#1A1A1A] flex flex-col items-center py-6 gap-8 shrink-0 z-30 shadow-2xl border-r border-white/5">
        <div className="group relative">
           <div className="w-10 h-10 bg-gradient-to-br from-[#F2C811] to-[#D4AF37] rounded-xl flex items-center justify-center text-black font-black text-xl shadow-lg shadow-yellow-500/20 cursor-pointer transform hover:scale-105 transition-all">P</div>
           <div className="absolute left-16 bg-slate-800 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 pointer-events-none">Power BI Home</div>
        </div>

        <nav className="flex flex-col gap-5">
          {[
            { id: 'powerbi', icon: LayoutDashboard, color: 'text-[#F2C811]', label: 'Dashboard' },
            { id: 'sql', icon: Database, color: 'text-blue-400', label: 'Snowflake' },
            { id: 'python', icon: Cpu, color: 'text-yellow-400', label: 'Python ETL' },
            { id: 'cloud', icon: Cloud, color: 'text-indigo-400', label: 'Cloud Ingestion' },
            { id: 'architecture', icon: Layers, color: 'text-emerald-400', label: 'Architecture' }
          ].map((item) => (
            <button 
              key={item.id}
              onClick={() => setView(item.id as ViewMode)} 
              className={`p-3 rounded-2xl transition-all relative group ${view === item.id ? 'bg-white/10 text-white shadow-inner scale-110' : 'text-white/40 hover:text-white hover:bg-white/5'}`}
            >
              <item.icon size={22} className={view === item.id ? item.color : ''} />
              <div className="absolute left-16 bg-slate-800 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 pointer-events-none">{item.label}</div>
            </button>
          ))}
        </nav>

        <div className="mt-auto flex flex-col gap-6">
           <button className="text-white/30 hover:text-white transition-colors"><Settings size={20}/></button>
           <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 border border-white/20 flex items-center justify-center text-white text-[10px] font-black shadow-lg">JD</div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        {/* TOP STATUS RIBBON */}
        <header className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-8 z-20 shrink-0">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
               <div className={`w-2.5 h-2.5 rounded-full animate-pulse ${isProcessing ? 'bg-amber-400' : 'bg-emerald-500'}`} />
               <h2 className="text-[11px] font-black text-slate-500 uppercase tracking-[0.2em]">
                 {view === 'powerbi' ? 'Power BI Service - Production Workspace' : 
                  view === 'sql' ? 'Snowflake Cloud Data Warehouse - Core Engine' : 
                  view === 'python' ? 'Python Transformation Engine - Jupyter V3' : 
                  view === 'cloud' ? 'Cloud Ingestion Pipelines - AWS S3' : 'End-to-End Architecture Blueprint'}
               </h2>
            </div>
            <div className="h-4 w-[1px] bg-slate-200" />
            <div className="flex items-center gap-4 text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
               <span className="flex items-center gap-1.5"><Globe size={12}/> Global Instance: US-EAST-1</span>
               <span className="flex items-center gap-1.5"><ShieldCheck size={12}/> Role: Enterprise_Analyst</span>
            </div>
          </div>

          <div className="flex items-center gap-5">
            <button 
              onClick={handleRefresh} 
              className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-black transition-all ${isProcessing ? 'bg-slate-100 text-slate-400' : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white shadow-sm'}`}
            >
              <RefreshCcw size={14} className={isProcessing ? 'animate-spin' : ''} />
              {isProcessing ? 'Refreshing Cloud Sources...' : 'Refresh All'}
            </button>
            <div className="h-6 w-[1px] bg-slate-200" />
            <button className="text-slate-400 hover:text-slate-600 transition-colors"><Share2 size={18} /></button>
            <button className="text-slate-400 hover:text-slate-600 transition-colors"><MoreVertical size={18} /></button>
          </div>
        </header>

        {/* WORKSPACE CONTENT */}
        <main className="flex-1 overflow-hidden relative">
          
          {/* VIEW: POWER BI DASHBOARD */}
          {view === 'powerbi' && (
            <div className="h-full flex flex-col bg-[#F3F5F7]">
               {/* Dashboard Header Bar */}
               <div className="bg-white px-8 py-5 border-b border-slate-200 flex items-center justify-between shadow-sm">
                 <div>
                   <h1 className="text-2xl font-black text-slate-800 tracking-tight leading-none">Enterprise Sales & Revenue Hub</h1>
                   <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Analytical Fact Table: ANALYTICS.SALES_CONSOLIDATED_FACT</p>
                 </div>
                 <div className="flex gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/50">
                    {['Overview', 'Region Matrix', 'Profitability', 'Drill-through'].map(tab => (
                      <button 
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-5 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all ${activeTab === tab ? 'bg-white text-slate-900 shadow-lg' : 'text-slate-500 hover:bg-white/50'}`}
                      >
                        {tab}
                      </button>
                    ))}
                 </div>
               </div>

               <div className="flex-1 overflow-y-auto p-8 space-y-8 no-scrollbar">
                  {/* KPI RIBBON */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <KPICard title="Net Revenue (DAX)" value={`$${(stats.netRevenue/1000).toFixed(1)}k`} trend={stats.momGrowth} icon={<TrendingUp size={22}/>} />
                    <KPICard title="Total GMV" value={`$${(stats.gmv/1000).toFixed(1)}k`} trend={0.042} icon={<DollarSign size={22}/>} />
                    <KPICard title="Avg Order Value" value={`$${stats.aov.toFixed(1)}`} icon={<Activity size={22}/>} />
                    <KPICard title="Cont. Margin %" value={`${(stats.contributionMargin * 100).toFixed(1)}%`} icon={<Percent size={22}/>} />
                  </div>

                  {/* CENTER ANALYTICS GRID */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                     {/* Revenue Trend Chart */}
                     <div className="lg:col-span-2 bg-white rounded-[2rem] p-8 border border-slate-200/60 shadow-xl shadow-slate-200/30 flex flex-col">
                        <div className="flex items-center justify-between mb-10">
                           <div className="space-y-1">
                              <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                                <BarChart3 size={16} className="text-[#F2C811]"/> Revenue MoM Velocity
                              </h3>
                              <p className="text-xl font-black text-slate-800">Growth Performance</p>
                           </div>
                           <div className="flex gap-4">
                              <div className="flex items-center gap-2 text-[10px] font-black text-slate-400"><div className="w-2.5 h-2.5 rounded-full bg-[#F2C811]"/> REVENUE</div>
                              <div className="flex items-center gap-2 text-[10px] font-black text-slate-400"><div className="w-2.5 h-2.5 rounded-full bg-[#118D95]"/> PROFIT</div>
                           </div>
                        </div>
                        <div className="flex-1 h-[340px]">
                           <ResponsiveContainer width="100%" height="100%">
                              <ComposedChart data={trends}>
                                 <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                                 <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 700, fill: '#94A3B8'}} />
                                 <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 700, fill: '#94A3B8'}} />
                                 <Tooltip contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)'}} />
                                 <Area type="monotone" dataKey="revenue" fill="#F2C811" stroke="#F2C811" fillOpacity={0.06} strokeWidth={4} />
                                 <Line type="monotone" dataKey="profit" stroke="#118D95" strokeWidth={3} dot={{ r: 4, fill: '#118D95', strokeWidth: 2, stroke: '#fff' }} />
                              </ComposedChart>
                           </ResponsiveContainer>
                        </div>
                     </div>

                     {/* AI SMART NARRATIVE PANEL */}
                     <div className="bg-[#1C1E21] rounded-[2.5rem] p-8 text-white relative overflow-hidden flex flex-col shadow-2xl">
                        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none scale-150 rotate-12"><Sparkles size={160}/></div>
                        <div className="flex items-center justify-between mb-10 relative z-10">
                           <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-gradient-to-tr from-yellow-400 to-orange-500 rounded-2xl flex items-center justify-center shadow-lg shadow-orange-500/20"><Zap size={20} className="text-black" fill="currentColor"/></div>
                              <div>
                                 <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-yellow-400">Gemini AI Engine</h3>
                                 <p className="text-sm font-black text-white">Smart Narrative Insights</p>
                              </div>
                           </div>
                           <button onClick={() => setRawData(generateMockData(250))} className="text-white/40 hover:text-white transition-colors"><RefreshCcw size={16}/></button>
                        </div>
                        
                        <div className="flex-1 space-y-8 relative z-10 overflow-y-auto no-scrollbar">
                           {loadingAi ? (
                             <div className="space-y-6 animate-pulse">
                               {[1,2,3].map(i => <div key={i} className="space-y-2"><div className="h-4 bg-white/10 rounded w-1/3"/><div className="h-10 bg-white/5 rounded w-full"/></div>)}
                             </div>
                           ) : (
                             aiInsights.map((insight, idx) => (
                               <div key={idx} className="group cursor-default border-l-2 border-yellow-400/30 hover:border-yellow-400 pl-6 py-1 transition-all">
                                 <h4 className="text-[11px] font-black text-yellow-400 uppercase tracking-widest mb-2 group-hover:translate-x-1 transition-transform">{insight.title}</h4>
                                 <p className="text-[13px] text-white/60 leading-relaxed font-medium italic mb-4 line-clamp-3 group-hover:text-white/80 transition-colors">"{insight.insight}"</p>
                                 <div className="flex items-center gap-2 text-[10px] font-black text-indigo-400 group-hover:text-indigo-300 transition-colors">
                                   <ArrowUpRight size={14}/> Recommendation: {insight.action}
                                 </div>
                               </div>
                             ))
                           )}
                        </div>
                        <div className="mt-8 pt-6 border-t border-white/5">
                           <p className="text-[9px] font-bold text-white/20 uppercase tracking-widest flex items-center gap-2 italic">
                             <ShieldCheck size={12}/> Verified Analytical Prediction • confidence 94%
                           </p>
                        </div>
                     </div>
                  </div>

                  {/* BOTTOM DATA ROW */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pb-10">
                     <div className="bg-white rounded-[2rem] p-8 border border-slate-200/60 shadow-lg">
                        <div className="flex items-center justify-between mb-8">
                           <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Product Category Mix</h3>
                           <Maximize2 size={16} className="text-slate-300"/>
                        </div>
                        <div className="h-[280px]">
                           <ResponsiveContainer width="100%" height="100%">
                              <PieChart>
                                 <Pie data={categoriesData} innerRadius={80} outerRadius={110} paddingAngle={6} dataKey="value">
                                    {categoriesData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                                 </Pie>
                                 <Tooltip />
                                 <Legend layout="vertical" align="right" verticalAlign="middle" iconType="circle" wrapperStyle={{fontSize: '10px', fontWeight: 900, textTransform: 'uppercase'}} />
                              </PieChart>
                           </ResponsiveContainer>
                        </div>
                     </div>
                     <div className="bg-white rounded-[2rem] overflow-hidden border border-slate-200/60 shadow-lg flex flex-col">
                        <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                           <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Real-time Transaction Feed</h3>
                           <div className="flex gap-2"><div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"/><span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">Live Sync</span></div>
                        </div>
                        <div className="flex-1 overflow-auto max-h-[280px] no-scrollbar">
                           <table className="w-full text-left text-[11px] border-collapse">
                              <thead className="bg-slate-50/80 sticky top-0 z-10">
                                 <tr>
                                    <th className="px-8 py-4 font-black text-slate-400 uppercase tracking-tighter">Order ID</th>
                                    <th className="px-8 py-4 font-black text-slate-400 uppercase tracking-tighter">Region</th>
                                    <th className="px-8 py-4 font-black text-slate-400 uppercase tracking-tighter text-right">Revenue</th>
                                    <th className="px-8 py-4 font-black text-slate-400 uppercase tracking-tighter text-right">Status</th>
                                 </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-50">
                                 {rawData.slice(0, 12).map((row, idx) => (
                                    <tr key={idx} className="hover:bg-slate-50 transition-colors group">
                                       <td className="px-8 py-4 font-mono font-black text-indigo-600 group-hover:text-indigo-800">{row.order_id}</td>
                                       <td className="px-8 py-4 font-bold text-slate-600">{row.region}</td>
                                       <td className="px-8 py-4 text-right font-black text-slate-900">${(row.quantity * row.unit_price - row.discount).toFixed(0)}</td>
                                       <td className="px-8 py-4 text-right"><span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded-md text-[9px] font-black uppercase tracking-tight">Success</span></td>
                                    </tr>
                                 ))}
                              </tbody>
                           </table>
                        </div>
                     </div>
                  </div>
               </div>
            </div>
          )}

          {/* VIEW: SNOWFLAKE SQL */}
          {view === 'sql' && (
            <div className="h-full bg-[#141618] flex flex-col">
               <div className="h-12 border-b border-white/5 flex items-center px-8 gap-8 text-[10px] font-black uppercase tracking-[0.2em] text-white/30">
                  <div className="flex items-center gap-2 hover:text-blue-400 cursor-pointer transition-colors"><DbIcon size={14}/> snowflake_prod_db</div>
                  <div className="flex items-center gap-2 hover:text-blue-400 cursor-pointer transition-colors"><ChevronRight size={14}/> core_rpt_schema</div>
                  <div className="ml-auto flex items-center gap-4">
                     <div className="flex items-center gap-2 text-emerald-400 bg-emerald-400/10 px-3 py-1 rounded-full"><div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"/> Active: COMPUTE_WH_XL</div>
                  </div>
               </div>
               <div className="flex-1 p-10 flex flex-col gap-8 overflow-hidden">
                  <div className="flex-1 bg-[#1E2024] rounded-3xl border border-white/5 shadow-2xl flex flex-col relative overflow-hidden group">
                     <div className="absolute top-0 left-0 w-1.5 h-full bg-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.5)]"/>
                     <div className="p-8 border-b border-white/5 flex items-center justify-between bg-white/5">
                        <div className="flex gap-4">
                           <button onClick={handleRunScript} className="flex items-center gap-3 bg-blue-600 text-white px-6 py-2.5 rounded-2xl font-black text-xs hover:bg-blue-500 shadow-xl shadow-blue-600/20 transition-all active:scale-95">
                             {isProcessing ? <RefreshCcw size={16} className="animate-spin"/> : <Play size={16} fill="white"/>} Execute Script
                           </button>
                           <button className="flex items-center gap-2 text-white/40 px-6 py-2.5 rounded-2xl font-black text-xs hover:bg-white/5 transition-all border border-white/5"><Download size={16}/> Export Result</button>
                        </div>
                        <div className="flex gap-2">
                           <div className="px-4 py-2 bg-white/5 rounded-xl text-[10px] font-black text-white/20 uppercase tracking-widest">Query ID: 01b4c-92f-0001</div>
                        </div>
                     </div>
                     <pre className="flex-1 p-10 font-mono text-sm leading-relaxed overflow-auto no-scrollbar selection:bg-blue-500/20">
                        <code className="text-blue-300 italic opacity-80">{SNOWFLAKE_ANALYTICS_SQL}</code>
                     </pre>
                  </div>
                  <div className="h-56 bg-[#0D0E10] rounded-3xl border border-white/5 p-8 overflow-hidden flex flex-col">
                     <h4 className="text-[10px] font-black text-white/20 uppercase tracking-[0.3em] mb-6 flex items-center gap-2"><Terminal size={14}/> Execution Results</h4>
                     <div className="flex-1 overflow-y-auto space-y-3 font-mono text-xs no-scrollbar">
                        <p className="text-blue-400/80">[SYSTEM] Session initialized via snowflake-connector-python v2.7.12</p>
                        <p className="text-slate-500">[QUERY] Creating target TABLE: ANALYTICS.FACT_SALES...</p>
                        <p className="text-slate-500">[STAGING] Ingesting 14.2M rows from S3 data lake (Parquet Format)...</p>
                        <p className="text-emerald-400/90 font-bold">[SUCCESS] Created Table ANALYTICS.FACT_SALES (1,420,022 Rows affected in 1.84s)</p>
                        <p className="text-slate-500">[SYNC] BI Model cache invalidated. Power BI Refresh scheduled.</p>
                     </div>
                  </div>
               </div>
            </div>
          )}

          {/* VIEW: PYTHON ETL */}
          {view === 'python' && (
             <div className="h-full bg-white flex flex-col p-12 overflow-y-auto no-scrollbar">
                <div className="max-w-5xl mx-auto w-full space-y-12">
                   <div className="flex items-center justify-between border-b border-slate-100 pb-12">
                      <div className="flex items-center gap-6">
                         <div className="w-16 h-16 bg-[#3776AB]/10 rounded-3xl flex items-center justify-center text-[#3776AB] shadow-inner"><FileCode size={36}/></div>
                         <div className="space-y-1">
                            <h2 className="text-3xl font-black text-slate-900 tracking-tighter leading-none">Sales_ETL_Orchestrator.ipynb</h2>
                            <p className="text-slate-400 text-sm font-medium tracking-tight uppercase flex items-center gap-2">Kernel: Python 3.10 (PyData Core) • <span className="text-emerald-500">Idle</span></p>
                         </div>
                      </div>
                      <button onClick={handleRunScript} className="flex items-center gap-3 bg-[#3776AB] text-white px-8 py-3.5 rounded-2xl font-black text-sm shadow-2xl shadow-blue-200 hover:scale-[1.02] active:scale-95 transition-all">
                         <Play size={20} fill="currentColor"/> Run Notebook Cells
                      </button>
                   </div>

                   <div className="space-y-10">
                      <div className="flex gap-6 group">
                         <span className="w-10 text-[11px] font-black text-slate-300 mt-10 text-right opacity-0 group-hover:opacity-100 transition-opacity">In [1]:</span>
                         <div className="flex-1 bg-slate-50/50 border border-slate-200 rounded-[2.5rem] p-12 font-mono text-sm text-slate-800 shadow-inner group-hover:shadow-lg transition-all relative overflow-hidden">
                            <div className="absolute top-6 right-8 text-[10px] font-black text-slate-300 uppercase tracking-widest pointer-events-none"># pandas data transformation</div>
                            <pre className="whitespace-pre-wrap leading-relaxed italic opacity-80 selection:bg-blue-100">
                               {PYTHON_ETL_SCRIPT}
                            </pre>
                         </div>
                      </div>

                      {isProcessing ? (
                        <div className="animate-pulse flex gap-6">
                           <span className="w-10 text-[11px] font-black text-slate-300 mt-10 text-right">Out [1]:</span>
                           <div className="flex-1 bg-slate-50 h-64 rounded-[2.5rem]"/>
                        </div>
                      ) : (
                        <div className="flex gap-6">
                           <span className="w-10 text-[11px] font-black text-slate-300 mt-10 text-right">Out [1]:</span>
                           <div className="flex-1 bg-[#1A1C1F] rounded-[2.5rem] p-12 text-emerald-400 font-mono text-xs overflow-auto max-h-[400px] shadow-2xl leading-relaxed selection:bg-white/10">
                              <div className="flex items-center gap-3 mb-6 border-b border-white/5 pb-6">
                                 <CheckCircle2 size={20} className="text-emerald-500"/>
                                 <span className="uppercase font-black tracking-[0.2em] text-white/40">ETL Pipeline Execution Summary</span>
                              </div>
                              <p className="text-slate-400 mb-2">Connecting to Snowflake Instance (XY12345.snowflakecomputing.com)...</p>
                              <p className="text-slate-400 mb-2">Reading from Stage: STAGE_SALES_RAW (Rows: 250 detected)...</p>
                              <p className="text-emerald-500/80 mb-2">Deriving Business Logic: GMV, Net_Revenue, Contribution_Margin...</p>
                              <p className="text-emerald-500/80 mb-2">Handling Outliers: Removed 4 anomalous records (>3 Standard Deviations)...</p>
                              <p className="text-emerald-500/80 mb-2">Schema Validation: PASSED (Required dimensions present)</p>
                              <p className="text-emerald-500/80 mb-6">Aggregate Summary: Success (Calculated {CATEGORIES.length} Categories across 4 Regions)</p>
                              
                              <div className="bg-white/5 p-6 rounded-2xl border border-white/10 space-y-2">
                                 <p className="text-white font-black text-[10px] uppercase mb-2 opacity-30">DataFrame Summary (.head())</p>
                                 <div className="grid grid-cols-4 gap-4 text-white/40 font-black tracking-tighter border-b border-white/5 pb-2">
                                    <span>ORDER_ID</span><span>CATEGORY</span><span>NET_REV</span><span>MARGIN %</span>
                                 </div>
                                 <div className="grid grid-cols-4 gap-4 text-emerald-400/60">
                                    <span>ORD-X29A</span><span>Electronics</span><span>$2,450</span><span>24.2%</span>
                                 </div>
                                 <div className="grid grid-cols-4 gap-4 text-emerald-400/60">
                                    <span>ORD-P881</span><span>Office</span><span>$120</span><span>18.5%</span>
                                 </div>
                              </div>
                              <p className="mt-8 text-white/20 italic">Process completed in 2.14 seconds.</p>
                           </div>
                        </div>
                      )}
                   </div>
                </div>
             </div>
          )}

          {/* VIEW: CLOUD INGESTION */}
          {view === 'cloud' && (
             <div className="h-full p-12 bg-[#F8FAFC] overflow-y-auto no-scrollbar">
                <div className="max-w-6xl mx-auto space-y-12 pb-20">
                   <div className="flex items-center justify-between">
                      <div className="space-y-1">
                         <h2 className="text-4xl font-black text-slate-900 tracking-tighter">Data Ingestion Hub</h2>
                         <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[0.4em]">Multi-Cloud Synchronization Center</p>
                      </div>
                      <button className="flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-2xl font-black text-sm shadow-2xl shadow-indigo-200 transform hover:scale-105 active:scale-95 transition-all">
                         <Plus size={20}/> Provision Endpoint
                      </button>
                   </div>

                   <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                      {[
                        { provider: 'Snowflake Enterprise', status: 'Connected', endpoint: 'xy12345.snowflake.com', icon: DatabaseZap, metric: '14.2M Rows Ingested', color: 'bg-blue-600' },
                        { provider: 'AWS S3 Data Lake', status: 'Active', endpoint: 's3://sales-lake-production-v2', icon: Box, metric: '1.2 TB Partitioned', color: 'bg-orange-500' },
                        { provider: 'BigQuery (Legacy)', status: 'Syncing', endpoint: 'gcp-project.sales_ingest', icon: Activity, metric: 'Real-time (Kafka)', color: 'bg-indigo-600' },
                      ].map((conn, i) => (
                        <div key={i} className="bg-white p-10 rounded-[3rem] border border-slate-200/60 shadow-lg hover:shadow-2xl transition-all group relative overflow-hidden">
                           <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:rotate-12 transition-transform scale-150"><conn.icon size={100}/></div>
                           <div className="flex items-center justify-between mb-10">
                              <div className={`w-16 h-16 ${conn.color} rounded-3xl flex items-center justify-center text-white shadow-xl group-hover:scale-110 transition-transform`}><conn.icon size={30}/></div>
                              <div className="flex flex-col items-end">
                                 <span className="px-4 py-1.5 bg-emerald-50 text-emerald-600 rounded-full text-[9px] font-black uppercase tracking-widest">{conn.status}</span>
                                 <span className="text-[8px] font-black text-slate-300 mt-2">v4.1.2</span>
                              </div>
                           </div>
                           <h4 className="text-2xl font-black text-slate-900 mb-2 leading-none">{conn.provider}</h4>
                           <p className="text-xs text-slate-400 font-mono truncate mb-12 pb-8 border-b border-slate-50">{conn.endpoint}</p>
                           <div className="flex items-center justify-between">
                              <div className="space-y-1">
                                 <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest italic">Ingestion Vol.</p>
                                 <p className="text-sm font-black text-slate-900">{conn.metric}</p>
                              </div>
                              <button className="text-xs font-black text-indigo-600 hover:text-indigo-800 flex items-center gap-1 group-hover:translate-x-1 transition-all">Config <ChevronRight size={14}/></button>
                           </div>
                        </div>
                      ))}
                   </div>

                   <div className="bg-[#1A1C1F] rounded-[3.5rem] p-16 text-white relative overflow-hidden shadow-2xl">
                      <div className="absolute top-0 right-0 p-16 opacity-5 pointer-events-none scale-150 rotate-12"><Activity size={240}/></div>
                      <div className="relative z-10 space-y-12">
                         <div className="flex items-center gap-6">
                            <div className="w-20 h-20 bg-gradient-to-tr from-indigo-500 to-purple-600 rounded-[2rem] flex items-center justify-center shadow-2xl shadow-indigo-500/40"><TrendingUp size={40}/></div>
                            <div>
                               <h3 className="text-4xl font-black tracking-tighter">Infrastructure Pulse</h3>
                               <p className="text-indigo-400 font-bold uppercase text-[11px] tracking-[0.4em] mt-2">Global Connectivity monitoring (Live)</p>
                            </div>
                         </div>
                         <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                            {[
                              { label: 'Cloud Latency', value: '42ms', status: 'Optimal', icon: Clock, color: 'text-emerald-400' },
                              { label: 'E2E Integrity', value: '99.99%', status: 'Validated', icon: ShieldCheck, color: 'text-indigo-400' },
                              { label: 'Pipeline Load', value: '18%', status: 'Healthy', icon: Activity, color: 'text-blue-400' },
                              { label: 'Worker Nodes', value: '128 Pods', status: 'Scaled', icon: Cpu, color: 'text-purple-400' },
                            ].map((metric, i) => (
                              <div key={i} className="bg-white/5 border border-white/10 p-10 rounded-[2.5rem] hover:bg-white/10 transition-all group">
                                 <metric.icon size={24} className={`${metric.color} mb-8 group-hover:scale-125 transition-transform`}/>
                                 <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3">{metric.label}</p>
                                 <p className="text-4xl font-black text-white mb-4 leading-none">{metric.value}</p>
                                 <span className={`text-[10px] font-black uppercase tracking-widest ${metric.color} bg-white/5 px-3 py-1 rounded-full`}>{metric.status}</span>
                              </div>
                            ))}
                         </div>
                      </div>
                   </div>
                </div>
             </div>
          )}

          {/* VIEW: ARCHITECTURE */}
          {view === 'architecture' && (
             <div className="h-full bg-white flex flex-col p-16 overflow-y-auto no-scrollbar">
                <div className="max-w-4xl mx-auto w-full space-y-16 pb-20">
                   <div className="text-center space-y-6">
                      <div className="inline-block px-6 py-1.5 bg-[#F2C811] text-black text-[11px] font-black uppercase tracking-[0.4em] rounded-full shadow-lg">Project Engineering Blueprint</div>
                      <h2 className="text-6xl font-black text-slate-900 tracking-tighter">Analytical Pipeline Hub</h2>
                      <p className="text-slate-500 text-xl font-medium leading-relaxed max-w-2xl mx-auto italic">"Transforming raw operational cloud storage into actionable strategic intelligence via Python, SQL, and Power BI."</p>
                   </div>

                   <div className="grid grid-cols-1 md:grid-cols-2 gap-12 pt-10">
                      <div className="space-y-10">
                         <h3 className="font-black text-indigo-600 uppercase text-[11px] tracking-[0.5em] border-b border-slate-100 pb-6">E2E Technology Stack</h3>
                         <ul className="space-y-10">
                            {[
                              { label: 'Snowflake Data Lake', desc: 'Centralized high-performance storage for all transactional and historical sales telemetry.', icon: DbIcon, color: 'bg-blue-50 text-blue-600' },
                              { label: 'Python ETL Engine', desc: 'Custom Pandas modules for complex data wrangling, outlier detection, and MoM logic.', icon: Code, color: 'bg-yellow-50 text-yellow-600' },
                              { label: 'Power BI Logic Layer', desc: 'Advanced DAX measures for dynamic kpi reporting and multi-dimensional drill-downs.', icon: BarChart3, color: 'bg-yellow-100 text-black' }
                            ].map((item, i) => (
                              <li key={i} className="flex gap-8 group">
                                 <div className={`w-16 h-16 ${item.color} rounded-3xl flex items-center justify-center shrink-0 shadow-lg group-hover:scale-110 transition-transform`}><item.icon size={28}/></div>
                                 <div className="space-y-1">
                                    <p className="font-black text-slate-800 text-lg leading-none">{item.label}</p>
                                    <p className="text-sm text-slate-400 font-medium leading-relaxed mt-2">{item.desc}</p>
                                 </div>
                              </li>
                            ))}
                         </ul>
                      </div>
                      <div className="bg-[#141619] p-12 rounded-[3.5rem] text-white space-y-10 shadow-2xl relative overflow-hidden group">
                         <div className="absolute bottom-0 right-0 p-12 opacity-5 pointer-events-none group-hover:scale-125 transition-transform"><Sparkles size={160}/></div>
                         <h3 className="font-black text-emerald-400 uppercase text-[11px] tracking-[0.5em]">Project Milestones</h3>
                         <ul className="space-y-8 text-sm font-bold text-slate-300">
                            <li className="flex gap-5 items-start">
                               <div className="w-8 h-8 rounded-full bg-emerald-400/10 flex items-center justify-center shrink-0 mt-0.5"><CheckCircle2 size={18} className="text-emerald-400"/></div>
                               <p className="leading-relaxed">Engineered scalable Fact/Dimension schemas supporting 10M+ transaction volumes.</p>
                            </li>
                            <li className="flex gap-5 items-start">
                               <div className="w-8 h-8 rounded-full bg-emerald-400/10 flex items-center justify-center shrink-0 mt-0.5"><CheckCircle2 size={18} className="text-emerald-400"/></div>
                               <p className="leading-relaxed">Integrated Gemini LLM for automated narrative generation on revenue volatility.</p>
                            </li>
                            <li className="flex gap-5 items-start">
                               <div className="w-8 h-8 rounded-full bg-emerald-400/10 flex items-center justify-center shrink-0 mt-0.5"><CheckCircle2 size={18} className="text-emerald-400"/></div>
                               <p className="leading-relaxed">Reduced data ingestion latency by 45% via partitioned Snowflake staging areas.</p>
                            </li>
                         </ul>
                         <div className="pt-12 border-t border-white/10">
                            <p className="text-[10px] font-black text-white/20 leading-relaxed uppercase tracking-[0.2em] italic">
                               Infrastructure Architected for: <b>Scale, Security, and Insight Velocity.</b>
                            </p>
                         </div>
                      </div>
                   </div>
                </div>
             </div>
          )}

        </main>

        {/* FOOTER GLOBAL STATUS */}
        <footer className="h-8 bg-[#0078D4] text-white flex items-center justify-between px-8 text-[10px] font-black uppercase tracking-[0.2em] shrink-0 z-30 shadow-inner">
           <div className="flex items-center gap-8">
              <span className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"/> Ingestion Pipeline: GLOBAL_LIVE</span>
              <span className="opacity-40">|</span>
              <span className="flex items-center gap-2 opacity-80 hover:opacity-100 transition-opacity cursor-pointer"><DatabaseZap size={14}/> DB Instance: XY12345.US-EAST-1</span>
           </div>
           <div className="flex items-center gap-8">
              <span className="flex items-center gap-2 opacity-80 hover:opacity-100 transition-opacity cursor-pointer"><Maximize2 size={14}/> Fit to Canvas</span>
              <span className="opacity-40">|</span>
              <span className="flex items-center gap-2 opacity-80"><Clock size={14}/> Last Cloud Sync: {new Date().toLocaleTimeString()}</span>
           </div>
        </footer>
      </div>
    </div>
  );
};

const RefreshCcw = ({ size, className }: { size: number, className: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M21 2v6h-6"></path><path d="M3 12a9 9 0 0 1 15-6.7L21 8"></path><path d="M3 22v-6h6"></path><path d="M21 12a9 9 0 0 1-15 6.7L3 16"></path></svg>
);

export default App;
