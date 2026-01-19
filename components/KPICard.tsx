
import React from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface KPICardProps {
  title: string;
  value: string;
  trend?: number;
  icon: React.ReactNode;
}

const KPICard: React.FC<KPICardProps> = ({ title, value, trend, icon }) => {
  const isPositive = trend !== undefined && trend >= 0;

  return (
    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200/60 shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 group">
      <div className="flex items-center justify-between mb-8">
        <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-800 group-hover:bg-indigo-600 group-hover:text-white transition-colors shadow-inner">
          {icon}
        </div>
        {trend !== undefined && (
          <div className={`flex items-center gap-1 px-4 py-1.5 rounded-full text-[11px] font-black uppercase tracking-tight ${isPositive ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
            {isPositive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
            {(Math.abs(trend) * 100).toFixed(1)}%
          </div>
        )}
      </div>
      
      <div className="space-y-1">
        <h3 className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">{title}</h3>
        <p className="text-4xl font-black text-slate-900 tracking-tighter leading-none group-hover:text-indigo-600 transition-colors">{value}</p>
      </div>
      
      <div className="mt-8 pt-6 border-t border-slate-50">
        <div className="flex items-center gap-2">
           <div className={`w-1.5 h-1.5 rounded-full ${isPositive ? 'bg-emerald-400' : 'bg-rose-400'}`} />
           <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{isPositive ? 'Exceeding' : 'Below'} Monthly Target</p>
        </div>
      </div>
    </div>
  );
};

export default KPICard;
