import React from 'react';
import { 
  Users, Clock, Mail, CheckCircle2, XCircle, 
  DollarSign, TrendingUp, BarChart3, ArrowUpRight, 
  Sparkles, ShieldCheck, Trophy, PieChart
} from 'lucide-react';
import { LeadStats } from '../types';
import { motion } from 'motion/react';

interface MetricsSummarySectionProps {
  stats: LeadStats;
  activeStatusFilter: string;
  onSelectStatusFilter: (status: string) => void;
}

export const MetricsSummarySection: React.FC<MetricsSummarySectionProps> = ({
  stats,
  activeStatusFilter,
  onSelectStatusFilter,
}) => {
  const total = stats.total || 0;
  const newCount = stats.newCount || 0;
  const contactedCount = stats.contactedCount || 0;
  const closedCount = stats.closedCount || 0;
  const lostCount = stats.lostCount || 0;

  // Calculate percentages for distribution bar
  const newPct = total > 0 ? Math.round((newCount / total) * 100) : 0;
  const contactedPct = total > 0 ? Math.round((contactedCount / total) * 100) : 0;
  const closedPct = total > 0 ? Math.round((closedCount / total) * 100) : 0;
  const lostPct = total > 0 ? Math.round((lostCount / total) * 100) : 0;

  // Conversion rate (Closed / Total)
  const conversionRate = total > 0 ? ((closedCount / total) * 100).toFixed(1) : '0.0';

  const formatCurrency = (val: number) => {
    if (val >= 1000000) return `$${(val / 1000000).toFixed(1)}M`;
    if (val >= 1000) return `$${(val / 1000).toFixed(0)}k`;
    return `$${val}`;
  };

  return (
    <div className="space-y-4">
      {/* Top Header Label */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
          <BarChart3 className="w-4 h-4 text-blue-600" />
          <span>Pipeline & Key Performance Metrics</span>
        </div>
        <div className="flex items-center gap-1.5 bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-bold border border-blue-100">
          <TrendingUp className="w-3.5 h-3.5 text-blue-600" />
          <span>Conversion Rate: {conversionRate}%</span>
        </div>
      </div>

      {/* Primary KPI Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        {/* Total Leads */}
        <motion.div
          whileHover={{ y: -2 }}
          onClick={() => onSelectStatusFilter('All')}
          className={`p-4 rounded-xl border transition-all cursor-pointer shadow-sm relative overflow-hidden ${
            activeStatusFilter === 'All'
              ? 'bg-slate-900 text-white border-slate-900 ring-2 ring-slate-900'
              : 'bg-white text-slate-800 border-slate-200 hover:border-slate-300'
          }`}
          id="summary-card-all"
        >
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider opacity-70 mb-2">
            <span>Total Leads</span>
            <Users className={`w-4 h-4 ${activeStatusFilter === 'All' ? 'text-blue-400' : 'text-slate-500'}`} />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold">{total}</p>
          <span className="text-[10px] font-medium opacity-80 mt-1 block">
            {activeStatusFilter === 'All' ? '• Active View' : 'All Database Records'}
          </span>
        </motion.div>

        {/* New Leads */}
        <motion.div
          whileHover={{ y: -2 }}
          onClick={() => onSelectStatusFilter('New')}
          className={`p-4 rounded-xl border transition-all cursor-pointer shadow-sm relative overflow-hidden ${
            activeStatusFilter === 'New'
              ? 'bg-blue-600 text-white border-blue-600 ring-2 ring-blue-600'
              : 'bg-white text-slate-800 border-slate-200 hover:border-blue-200'
          }`}
          id="summary-card-new"
        >
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider opacity-70 mb-2">
            <span>New Leads</span>
            <Clock className={`w-4 h-4 ${activeStatusFilter === 'New' ? 'text-white' : 'text-blue-600'}`} />
          </div>
          <div className="flex items-baseline justify-between">
            <p className={`text-2xl sm:text-3xl font-extrabold ${activeStatusFilter === 'New' ? 'text-white' : 'text-blue-600'}`}>
              {newCount}
            </p>
            <span className="text-[11px] font-bold opacity-90">{newPct}%</span>
          </div>
          <span className={`text-[10px] font-bold uppercase mt-1 block ${activeStatusFilter === 'New' ? 'text-blue-100' : 'text-blue-600'}`}>
            Needs Follow-up
          </span>
        </motion.div>

        {/* Contacted */}
        <motion.div
          whileHover={{ y: -2 }}
          onClick={() => onSelectStatusFilter('Contacted')}
          className={`p-4 rounded-xl border transition-all cursor-pointer shadow-sm relative overflow-hidden ${
            activeStatusFilter === 'Contacted'
              ? 'bg-amber-600 text-white border-amber-600 ring-2 ring-amber-600'
              : 'bg-white text-slate-800 border-slate-200 hover:border-amber-200'
          }`}
          id="summary-card-contacted"
        >
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider opacity-70 mb-2">
            <span>Contacted</span>
            <Mail className={`w-4 h-4 ${activeStatusFilter === 'Contacted' ? 'text-white' : 'text-amber-500'}`} />
          </div>
          <div className="flex items-baseline justify-between">
            <p className={`text-2xl sm:text-3xl font-extrabold ${activeStatusFilter === 'Contacted' ? 'text-white' : 'text-amber-600'}`}>
              {contactedCount}
            </p>
            <span className="text-[11px] font-bold opacity-90">{contactedPct}%</span>
          </div>
          <span className={`text-[10px] font-bold uppercase mt-1 block ${activeStatusFilter === 'Contacted' ? 'text-amber-100' : 'text-amber-600'}`}>
            In Discussion
          </span>
        </motion.div>

        {/* Closed Won */}
        <motion.div
          whileHover={{ y: -2 }}
          onClick={() => onSelectStatusFilter('Closed')}
          className={`p-4 rounded-xl border transition-all cursor-pointer shadow-sm relative overflow-hidden ${
            activeStatusFilter === 'Closed'
              ? 'bg-emerald-600 text-white border-emerald-600 ring-2 ring-emerald-600'
              : 'bg-white text-slate-800 border-slate-200 hover:border-emerald-200'
          }`}
          id="summary-card-closed"
        >
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider opacity-70 mb-2">
            <span>Closed (Won)</span>
            <Trophy className={`w-4 h-4 ${activeStatusFilter === 'Closed' ? 'text-yellow-300' : 'text-emerald-600'}`} />
          </div>
          <div className="flex items-baseline justify-between">
            <p className={`text-2xl sm:text-3xl font-extrabold ${activeStatusFilter === 'Closed' ? 'text-white' : 'text-emerald-600'}`}>
              {closedCount}
            </p>
            <span className="text-[11px] font-bold opacity-90">{closedPct}%</span>
          </div>
          <span className={`text-[10px] font-bold uppercase mt-1 block ${activeStatusFilter === 'Closed' ? 'text-emerald-100' : 'text-emerald-600'}`}>
            Onboarded Clients
          </span>
        </motion.div>

        {/* Lost / Purged */}
        <motion.div
          whileHover={{ y: -2 }}
          onClick={() => onSelectStatusFilter('Lost')}
          className={`p-4 rounded-xl border transition-all cursor-pointer shadow-sm relative overflow-hidden ${
            activeStatusFilter === 'Lost'
              ? 'bg-rose-600 text-white border-rose-600 ring-2 ring-rose-600'
              : 'bg-white text-slate-800 border-slate-200 hover:border-rose-200'
          }`}
          id="summary-card-lost"
        >
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider opacity-70 mb-2">
            <span>Lost / Purged</span>
            <XCircle className={`w-4 h-4 ${activeStatusFilter === 'Lost' ? 'text-white' : 'text-rose-500'}`} />
          </div>
          <div className="flex items-baseline justify-between">
            <p className={`text-2xl sm:text-3xl font-extrabold ${activeStatusFilter === 'Lost' ? 'text-white' : 'text-rose-600'}`}>
              {lostCount}
            </p>
            <span className="text-[11px] font-bold opacity-90">{lostPct}%</span>
          </div>
          <span className={`text-[10px] font-bold uppercase mt-1 block ${activeStatusFilter === 'Lost' ? 'text-rose-100' : 'text-rose-600'}`}>
            Auto-Purged Leads
          </span>
        </motion.div>

        {/* Est. Pipeline Value */}
        <motion.div
          whileHover={{ y: -2 }}
          className="p-4 rounded-xl border border-slate-200 bg-white shadow-sm space-y-1 relative overflow-hidden col-span-2 sm:col-span-1"
        >
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
            <span>Est. Pipeline</span>
            <DollarSign className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {formatCurrency(stats.estimatedPipelineValue || 0)}
          </p>
          <span className="text-[10px] text-slate-500 font-medium block">
            Weighted Value Pool
          </span>
        </motion.div>
      </div>

      {/* Interactive Visual Breakdown Segment Bar */}
      {total > 0 && (
        <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-700 flex items-center gap-1.5">
              <PieChart className="w-3.5 h-3.5 text-blue-600" />
              <span>Pipeline Distribution Breakdown</span>
            </span>
            <span className="text-slate-400 font-mono text-[11px]">{total} Total Leads</span>
          </div>

          {/* Multi-segmented Progress Bar */}
          <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden flex shadow-inner">
            {newPct > 0 && (
              <div 
                style={{ width: `${newPct}%` }}
                className="bg-blue-600 h-full transition-all duration-500 hover:opacity-90 cursor-pointer"
                title={`New: ${newCount} (${newPct}%)`}
                onClick={() => onSelectStatusFilter('New')}
              />
            )}
            {contactedPct > 0 && (
              <div 
                style={{ width: `${contactedPct}%` }}
                className="bg-amber-500 h-full transition-all duration-500 hover:opacity-90 cursor-pointer"
                title={`Contacted: ${contactedCount} (${contactedPct}%)`}
                onClick={() => onSelectStatusFilter('Contacted')}
              />
            )}
            {closedPct > 0 && (
              <div 
                style={{ width: `${closedPct}%` }}
                className="bg-emerald-500 h-full transition-all duration-500 hover:opacity-90 cursor-pointer"
                title={`Closed (Won): ${closedCount} (${closedPct}%)`}
                onClick={() => onSelectStatusFilter('Closed')}
              />
            )}
            {lostPct > 0 && (
              <div 
                style={{ width: `${lostPct}%` }}
                className="bg-rose-500 h-full transition-all duration-500 hover:opacity-90 cursor-pointer"
                title={`Lost: ${lostCount} (${lostPct}%)`}
                onClick={() => onSelectStatusFilter('Lost')}
              />
            )}
          </div>

          {/* Legend row */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-[11px] pt-1 text-slate-600 font-medium">
            <button 
              onClick={() => onSelectStatusFilter('New')} 
              className={`flex items-center gap-1.5 hover:underline cursor-pointer ${activeStatusFilter === 'New' ? 'font-bold text-blue-700' : ''}`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block" />
              <span>New ({newCount})</span>
            </button>

            <button 
              onClick={() => onSelectStatusFilter('Contacted')} 
              className={`flex items-center gap-1.5 hover:underline cursor-pointer ${activeStatusFilter === 'Contacted' ? 'font-bold text-amber-700' : ''}`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
              <span>Contacted ({contactedCount})</span>
            </button>

            <button 
              onClick={() => onSelectStatusFilter('Closed')} 
              className={`flex items-center gap-1.5 hover:underline cursor-pointer ${activeStatusFilter === 'Closed' ? 'font-bold text-emerald-700' : ''}`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
              <span>Closed Won ({closedCount})</span>
            </button>

            <button 
              onClick={() => onSelectStatusFilter('Lost')} 
              className={`flex items-center gap-1.5 hover:underline cursor-pointer ${activeStatusFilter === 'Lost' ? 'font-bold text-rose-700' : ''}`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" />
              <span>Lost/Purged ({lostCount})</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
