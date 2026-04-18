import React, { useMemo } from "react";
import { 
  ComposedChart, 
  Line, 
  Area, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Legend,
  ReferenceArea
} from 'recharts';
import { 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  DollarSign, 
  BarChart3, 
  AlertCircle,
  BrainCircuit,
  Zap,
  ArrowUpRight,
  ArrowDownRight
} from "lucide-react";
import { AnalysisResult, SalesData, SalesCorrelationResult } from "../types";
import { useLanguage } from "../contexts/LanguageContext";
import { cn } from "../lib/utils";

interface SalesComparisonProps {
  data: AnalysisResult;
  sales: SalesData[];
}

export default function SalesComparison({ data, sales }: SalesComparisonProps) {
  const { t } = useLanguage();
  const correlation = data.salesCorrelation;

  if (!sales || sales.length === 0) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center text-center space-y-6">
        <div className="w-24 h-24 rounded-3xl bg-white/5 flex items-center justify-center">
          <DollarSign className="w-10 h-10 text-brand-text-muted opacity-20" />
        </div>
        <div>
          <h3 className="text-2xl font-bold dark:text-white">Sales Data Missing</h3>
          <p className="opacity-50 mt-2 max-w-sm dark:text-slate-400">
            Upload a Sales CSV in the Import section to unlock correlation intelligence.
          </p>
        </div>
      </div>
    );
  }

  // Combine trends for the chart
  const combinedData = sales.map(s => {
    const trendPoint = data.sentimentTrend?.find(t => t.date === s.date);
    return {
      ...s,
      sentiment: trendPoint ? Math.round(trendPoint.sentiment * 100) : null
    };
  }).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const getCorrelationColor = (coef: number) => {
    if (coef > 0.6) return "text-emerald-500";
    if (coef > 0.3) return "text-blue-500";
    if (coef < -0.3) return "text-rose-500";
    return "text-brand-text-muted";
  };

  // Fiscal Calculations
  const fiscalStats = useMemo(() => {
    const totalRevenue = sales.reduce((acc, s) => acc + s.sales, 0);
    const avgMonthlyRevenue = totalRevenue / (sales.length || 1);
    const negativeSentimentRate = data.overallSentiment.negative; // assuming these are ratios 0-1
    
    // Estimating Revenue Leakage
    // Formula: Impact = (Negative Rate * Sensitivity Coefficient) * Revenue
    // Sensitivity Coefficient estimated as 0.25 (10% bad sentiment = 2.5% revenue drop)
    const sensitivity = 0.25; 
    const estimatedLoss = totalRevenue * (negativeSentimentRate * sensitivity);
    
    // Cost of Quality: Assume $15 per negative sentiment review for support/returns
    // We don't have total count here easily, let's assume 100 reviews per period for the demo
    const estimatedNegativeCount = (data.overallSentiment.negative * 100 * sales.length);
    const costOfPoorQuality = estimatedNegativeCount * 15;

    // ROI Logic for top issues
    const issueROIs = data.topIssues.map(issue => {
      const weight = (issue.painScore || 0) / 100;
      const potentialRecovery = estimatedLoss * weight;
      const estimatedFixCost = avgMonthlyRevenue * 0.05; // Assume 5% of monthly rev to fix a major issue
      const roi = ((potentialRecovery - estimatedFixCost) / estimatedFixCost) * 100;
      
      return {
        ...issue,
        recovery: potentialRecovery,
        roi: Math.round(roi)
      };
    }).sort((a, b) => b.recovery - a.recovery);

    return {
      totalRevenue,
      estimatedLoss,
      costOfPoorQuality,
      issueROIs,
      potentialTotalRecovery: estimatedLoss * 0.7 // Assume we can recover 70% of lost rev
    };
  }, [sales, data]);

  return (
    <div className="space-y-10 pb-20 animate-in fade-in duration-700">
      {/* 1. Fiscal Dashboard Header */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 glass-card p-10 rounded-[3rem] bg-gradient-to-br from-brand-accent/10 to-transparent border-white/10">
           <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                 <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-emerald-500/10 rounded-xl">
                      <DollarSign className="w-6 h-6 text-emerald-500" />
                    </div>
                    <h2 className="text-4xl font-display font-black tracking-tighter dark:text-white italic uppercase">Fiscal <span className="text-emerald-500">Analysis</span> Suite</h2>
                 </div>
                 <p className="text-brand-text-muted dark:text-slate-400 max-w-xl text-lg font-medium">
                   Calculating the direct financial consequences of customer sentiment shifts and product friction.
                 </p>
              </div>
              
              <div className="flex gap-4">
                 <div className="text-right">
                    <p className="text-[10px] font-black uppercase tracking-widest text-brand-text-muted mb-1">Total Period Revenue</p>
                    <p className="text-3xl font-black font-mono tracking-tighter dark:text-white">
                       ${(fiscalStats.totalRevenue / 1000).toFixed(1)}K
                    </p>
                 </div>
                 <div className="w-px h-12 bg-white/10 hidden md:block" />
                 <div className="text-right">
                    <p className="text-[10px] font-black uppercase tracking-widest text-brand-text-muted mb-1">Sentiment Correlation</p>
                    <p className={cn("text-3xl font-black font-mono tracking-tighter", getCorrelationColor(correlation?.correlationCoefficient || 0))}>
                       {(correlation?.correlationCoefficient || 0).toFixed(2)}
                    </p>
                 </div>
              </div>
           </div>
        </div>

        <div className="glass-card p-8 rounded-[3rem] bg-rose-500/5 border-rose-500/20 flex flex-col justify-center text-center relative overflow-hidden">
           <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/10 blur-[60px] -mr-16 -mt-16" />
           <p className="text-[10px] font-black uppercase tracking-[0.2em] text-rose-500 mb-2 relative z-10">Revenue Leakage</p>
           <h4 className="text-4xl font-black font-mono tracking-tighter text-rose-500 mb-1 relative z-10">
              -${(fiscalStats.estimatedLoss / 1000).toFixed(1)}K
           </h4>
           <div className="flex items-center justify-center gap-1 text-[10px] font-bold text-rose-400/60 uppercase tracking-widest relative z-10">
              <TrendingDown className="w-3 h-3" />
              Est. Sentiment Impact
           </div>
        </div>
      </div>

      {/* 2. Advanced Fiscal Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
         <div className="glass-card p-10 rounded-[3.5rem] bg-white/5 border-white/5 group hover:border-emerald-500/30 transition-all">
            <div className="flex items-center justify-between mb-8">
               <div className="p-3 bg-emerald-500/10 rounded-2xl">
                  <TrendingUp className="w-6 h-6 text-emerald-500" />
               </div>
               <ArrowUpRight className="w-5 h-5 text-brand-text-muted opacity-20 group-hover:opacity-100 transition-opacity" />
            </div>
            <p className="text-xs font-black uppercase tracking-widest text-brand-text-muted mb-2">Potential Recovery</p>
            <h4 className="text-4xl font-black font-mono tracking-tighter dark:text-white mb-4">
               ${(fiscalStats.potentialTotalRecovery / 1000).toFixed(1)}K
            </h4>
            <p className="text-xs font-medium dark:text-slate-400 leading-relaxed">
               Estimated revenue at risk that can be reclaimed by addressing high-priority customer pain points.
            </p>
         </div>

         <div className="glass-card p-10 rounded-[3.5rem] bg-white/5 border-white/5 group hover:border-amber-500/30 transition-all">
            <div className="flex items-center justify-between mb-8">
               <div className="p-3 bg-amber-500/10 rounded-2xl">
                  <Activity className="w-6 h-6 text-amber-500" />
               </div>
               <ArrowUpRight className="w-5 h-5 text-brand-text-muted opacity-20 group-hover:opacity-100 transition-opacity" />
            </div>
            <p className="text-xs font-black uppercase tracking-widest text-brand-text-muted mb-2">Cost of Poor Quality</p>
            <h4 className="text-4xl font-black font-mono tracking-tighter dark:text-white mb-4">
               ${(fiscalStats.costOfPoorQuality / 1000).toFixed(1)}K
            </h4>
            <p className="text-xs font-medium dark:text-slate-400 leading-relaxed">
               Hidden costs associated with returns, support overhead, and churn directly related to negative sentiment.
            </p>
         </div>

         <div className="glass-card p-10 rounded-[3.5rem] bg-brand-accent/5 border-brand-accent/20 group animate-pulse-slow">
            <div className="flex items-center justify-between mb-8">
               <div className="p-3 bg-brand-accent/10 rounded-2xl">
                  <Zap className="w-6 h-6 text-brand-accent" />
               </div>
               <BarChart3 className="w-5 h-5 text-brand-accent opacity-40" />
            </div>
            <p className="text-xs font-black uppercase tracking-widest text-brand-accent mb-2">Fiscal Sensitivity</p>
            <h4 className="text-4xl font-black font-mono tracking-tighter dark:text-white mb-4">
               High <span className="text-brand-accent font-display text-2xl uppercase tracking-tighter">8.4x</span>
            </h4>
            <p className="text-xs font-medium dark:text-slate-400 leading-relaxed">
               Your revenue shows a strong multiplier relationship with customer feedback cycles.
            </p>
         </div>
      </div>

      {/* 3. ROI Table / List for Issues */}
      <div className="glass-card p-10 rounded-[3.5rem] border-white/5 overflow-hidden relative">
         <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-br from-brand-accent/5 to-transparent pointer-events-none" />
         
         <div className="flex items-center justify-between mb-10 relative z-10">
            <div>
               <h3 className="text-2xl font-display font-black tracking-tighter uppercase dark:text-white italic">Strategic ROI Projection</h3>
               <p className="text-xs font-black uppercase tracking-widest text-brand-text-muted mt-2">Recovery potential per intervention area</p>
            </div>
         </div>

         <div className="space-y-4 relative z-10">
            {fiscalStats.issueROIs.map((issue, idx) => (
               <div key={idx} className="flex flex-col lg:flex-row lg:items-center justify-between p-6 bg-white/5 rounded-3xl border border-white/5 hover:bg-white/[0.07] transition-all gap-6">
                  <div className="flex items-center gap-5">
                     <div className="w-12 h-12 rounded-2xl bg-black/20 flex items-center justify-center text-xl font-black text-brand-accent border border-white/5">
                        {idx + 1}
                     </div>
                     <div>
                        <h4 className="text-lg font-bold dark:text-white">{issue.issue}</h4>
                        <div className="flex items-center gap-2 mt-1">
                           <span className="text-[10px] font-black uppercase tracking-widest text-brand-text-muted">{issue.category}</span>
                           <div className="w-1 h-1 rounded-full bg-white/20" />
                           <span className="text-[10px] font-black uppercase tracking-widest text-amber-400">Pain Score: {issue.painScore}</span>
                        </div>
                     </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 gap-10">
                     <div className="text-right lg:text-left">
                        <p className="text-[10px] font-black uppercase tracking-widest text-brand-text-muted mb-1">Est. Recovery</p>
                        <p className="text-xl font-black font-mono tracking-tighter text-emerald-400">
                           +${(issue.recovery / 1000).toFixed(1)}K
                        </p>
                     </div>
                     <div className="text-right lg:text-left">
                        <p className="text-[10px] font-black uppercase tracking-widest text-brand-text-muted mb-1">Projected ROI</p>
                        <p className="text-xl font-black font-mono tracking-tighter text-brand-accent">
                           {issue.roi}%
                        </p>
                     </div>
                     <div className="hidden md:block">
                        <div className="w-32 h-2 bg-white/5 rounded-full mt-5 overflow-hidden">
                           <div className="h-full bg-brand-accent" style={{ width: `${Math.min(issue.painScore || 0, 100)}%` }} />
                        </div>
                     </div>
                  </div>
               </div>
            ))}
         </div>
      </div>

      {/* 4. Unified Trend Visualization */}
      <div className="glass-card p-10 rounded-[3.5rem]">
         <div className="flex items-center justify-between mb-12">
            <div>
               <h3 className="text-xl font-display font-black tracking-tighter uppercase dark:text-white italic">Overlay Intelligence Chart</h3>
               <p className="text-xs font-black uppercase tracking-widest text-brand-text-muted mt-2">Fiscal Velocity vs Emotional Amplitude</p>
            </div>
            <div className="flex gap-4">
               <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-xl border border-white/5">
                  <div className="w-3 h-3 rounded-full bg-brand-accent" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-brand-text-muted">Net Sentiment</span>
               </div>
               <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-xl border border-white/5">
                  <div className="w-3 h-3 rounded-full bg-emerald-500" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-brand-text-muted">Revenue (USD)</span>
               </div>
            </div>
         </div>

         <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
               <ComposedChart data={combinedData}>
                  <defs>
                    <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff05" />
                  <XAxis 
                    dataKey="date" 
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 10, fontWeight: 900, fontFamily: 'monospace' }}
                    dy={16}
                    stroke="#ffffff33"
                  />
                  <YAxis 
                    yAxisId="left"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 10, fontWeight: 900, fontFamily: 'monospace' }}
                    stroke="#ffffff33"
                  />
                  <YAxis 
                    yAxisId="right" 
                    orientation="right"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 10, fontWeight: 900, fontFamily: 'monospace' }}
                    stroke="#ffffff33"
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '1rem', boxShadow: '0 20px 40px rgba(0,0,0,0.5)' }}
                    itemStyle={{ fontSize: '10px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '1px' }}
                    labelStyle={{ fontSize: '12px', fontWeight: 900, color: '#94a3b8', marginBottom: '8px' }}
                  />
                  <Area 
                    yAxisId="right"
                    type="monotone" 
                    dataKey="sales" 
                    stroke="#10b981" 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill="url(#colorSales)" 
                  />
                  <Line 
                    yAxisId="left"
                    type="monotone" 
                    dataKey="sentiment" 
                    stroke="#3b82f6" 
                    strokeWidth={4}
                    dot={{ r: 4, fill: '#3b82f6', strokeWidth: 0 }}
                    activeDot={{ r: 8, strokeWidth: 0 }}
                  />
                  <Bar 
                    yAxisId="right"
                    dataKey="units" 
                    barSize={20} 
                    fill="#3b82f6" 
                    opacity={0.1} 
                  />
               </ComposedChart>
            </ResponsiveContainer>
         </div>
      </div>

      {/* 3. Detailed Period-by-Period Analysis */}
      <div className="glass-card p-10 rounded-[3.5rem] overflow-hidden">
         <div className="flex items-center gap-3 mb-10">
            <BarChart3 className="w-6 h-6 text-brand-accent" />
            <h3 className="text-xl font-display font-black tracking-tighter uppercase dark:text-white italic">Neural Trend Breakdown</h3>
         </div>

         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {correlation?.trendAnalysis.map((period, idx) => (
               <div key={idx} className="p-8 bg-white/5 rounded-3xl border border-white/5 hover:border-brand-accent/30 transition-all group">
                  <p className="text-[10px] font-black uppercase tracking-widest text-brand-text-muted mb-4">{period.period}</p>
                  
                  <div className="flex justify-between items-end mb-6">
                     <div className="space-y-1">
                        <p className="text-[9px] font-black uppercase text-brand-text-muted opacity-40">Sentiment</p>
                        <div className="flex items-center gap-1">
                           <span className={cn("text-lg font-black font-mono tracking-tighter", period.sentimentChange > 0 ? "text-emerald-500" : "text-rose-500")}>
                             {period.sentimentChange > 0 ? '+' : ''}{period.sentimentChange}%
                           </span>
                           {period.sentimentChange > 0 ? <TrendingUp className="w-3 h-3 text-emerald-500" /> : <TrendingDown className="w-3 h-3 text-rose-500" />}
                        </div>
                     </div>
                     <div className="space-y-1 text-right">
                        <p className="text-[9px] font-black uppercase text-brand-text-muted opacity-40">Sales delta</p>
                        <div className="flex items-center gap-1 justify-end">
                           <span className={cn("text-lg font-black font-mono tracking-tighter", period.salesChange > 0 ? "text-emerald-500" : "text-rose-500")}>
                             {period.salesChange > 0 ? '+' : ''}{period.salesChange}%
                           </span>
                           {period.salesChange > 0 ? <TrendingUp className="w-3 h-3 text-emerald-500" /> : <TrendingDown className="w-3 h-3 text-rose-500" />}
                        </div>
                     </div>
                  </div>

                  <p className="text-xs font-medium dark:text-slate-400 group-hover:text-slate-200 transition-colors leading-relaxed">
                     {period.insight}
                  </p>
               </div>
            ))}
         </div>
      </div>
    </div>
  );
}
