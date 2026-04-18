import React, { useState } from "react";
import { motion } from "motion/react";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LineChart, Line, ComposedChart, Area
} from 'recharts';
import { 
  ShoppingBag,
  Package,
  Layers,
  Filter,
  CheckCircle2,
  AlertCircle,
  Activity,
  Youtube,
  BrainCircuit,
  Zap,
  ChevronRight,
  RefreshCw,
  Heart
} from "lucide-react";
import { AnalysisResult, SalesData, ExpertOpinion, Review, ReviewSource, YouTubeVideo } from "../types";
import { MetricCard } from "./ui/MetricCard";
import { useLanguage } from "../contexts/LanguageContext";

// Local cn as fallback
const cn = (...classes: any[]) => classes.filter(Boolean).join(' ');

interface DashboardHomeProps {
  data: AnalysisResult;
  sales: SalesData[];
  experts: ExpertOpinion[];
  reviews: Review[];
  ytVideos: YouTubeVideo[];
}

export default function DashboardHome({ data, sales, experts, reviews, ytVideos }: DashboardHomeProps) {
  const { t } = useLanguage();
  const [filterSource, setFilterSource] = useState<ReviewSource | 'All' | 'HighAuth'>('All');

  const filteredReviews = reviews.filter(r => {
    if (filterSource === 'All') return true;
    if (filterSource === 'HighAuth') return (r.authenticityScore || 0) > 80;
    return r.source === filterSource;
  });

  const analyzedYtVideos = ytVideos.filter(v => !!v.analysis);
  const expertImprovements = analyzedYtVideos.flatMap(v => v.analysis?.improvements || []);

  const mergedIssues = [...data.topIssues.map(i => ({ 
    text: i.issue, 
    type: 'Customer', 
    priority: 'High', 
    category: i.category, 
    painScore: i.painScore,
    affectedCount: Object.values(i.sourceCount || {}).reduce((a, b) => a + b, 0)
  }))];
  expertImprovements.forEach(imp => {
     if (!mergedIssues.some(mi => mi.text.toLowerCase().includes(imp.issue.toLowerCase()))) {
        mergedIssues.push({ text: imp.issue, type: 'Expert', priority: imp.priority, category: 'expert', painScore: 85, affectedCount: 1 });
     } else {
        const existing = mergedIssues.find(mi => mi.text.toLowerCase().includes(imp.issue.toLowerCase()));
        if (existing) {
           existing.type = 'Consensus';
        }
     }
  });

  const sortedMerged = mergedIssues.sort((a, b) => {
    const scoreA = a.painScore || 0;
    const scoreB = b.painScore || 0;
    return scoreB - scoreA;
  });

  const featuresData = data.features.map(f => ({
    name: f.feature,
    count: f.count,
    sentiment: Math.round(f.score * 100)
  }));

  // Process monthly data for charts
  const monthlyData = React.useMemo(() => {
    const months: Record<string, { sentiment: number, sales: number, revenue: number, issues: Record<string, number>, count: number }> = {};
    
    // Process Sales
    sales.forEach(s => {
      const date = new Date(s.date);
      const monthKey = date.toLocaleString('en-US', { month: 'short', year: '2-digit' });
      if (!months[monthKey]) {
        months[monthKey] = { sentiment: 0, sales: 0, revenue: 0, issues: {}, count: 0 };
      }
      months[monthKey].sales += s.units;
      months[monthKey].revenue += s.sales;
    });

    // Process Reviews for Sentiment and Issues
    reviews.forEach(r => {
      if (!r.date) return;
      const date = new Date(r.date);
      const monthKey = date.toLocaleString('en-US', { month: 'short', year: '2-digit' });
      if (!months[monthKey]) {
        months[monthKey] = { sentiment: 0, sales: 0, revenue: 0, issues: {}, count: 0 };
      }
      
      months[monthKey].count++;
      if (r.sentiment === 'positive') months[monthKey].sentiment += 100;
      else if (r.sentiment === 'neutral') months[monthKey].sentiment += 50;

      r.detailedFeatures?.forEach(f => {
        if (f.sentiment === 'negative' && f.issue) {
          months[monthKey].issues[f.issue] = (months[monthKey].issues[f.issue] || 0) + 1;
        }
      });
    });

    return Object.entries(months)
      .sort((a, b) => {
        const dateA = new Date(a[0]);
        const dateB = new Date(b[0]);
        return dateA.getTime() - dateB.getTime();
      })
      .map(([month, vals]) => {
        // Get top 3 issues for this month
        const topIssues = Object.entries(vals.issues)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 3)
          .map(([issue, count]) => ({ issue, count }));

        return {
          month,
          sentiment: vals.count > 0 ? Math.round(vals.sentiment / vals.count) : 0,
          sales: vals.sales,
          revenue: vals.revenue,
          topIssue: topIssues[0]?.issue || 'None',
          issueCount: topIssues[0]?.count || 0,
          details: topIssues
        };
      });
  }, [reviews, sales]);

  return (
    <div className="space-y-12 pb-24 animate-in fade-in slide-in-from-bottom-12 duration-1000">
      {/* 0. Hero Welcome Section (Center of Attraction) */}
      <div className="flex flex-col lg:flex-row items-center gap-12 mb-20 p-8 glass-card rounded-[4rem] relative overflow-hidden group">
         <div className="absolute top-0 left-0 w-96 h-96 bg-brand-accent/10 blur-[100px] -ml-20 -mt-20 group-hover:bg-brand-accent/20 transition-all duration-1000" />
         
         <motion.div 
           initial={{ y: 0 }}
           animate={{ y: [-15, 15, -15] }}
           transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
           className="w-full lg:w-[45%] relative"
         >
            <div className="absolute -inset-4 bg-gradient-to-tr from-brand-accent/20 to-cyan-400/20 blur-2xl rounded-[3rem] opacity-50 group-hover:opacity-100 transition-opacity" />
            <div className="relative glass-card p-3 rounded-[3.5rem] border border-white/20 shadow-2xl overflow-hidden">
               <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/40 z-10" />
               <img 
                 src="https://picsum.photos/seed/happy-anime-seller-delivery/1200/900" 
                 alt="Customer Success Illustration" 
                 className="w-full h-auto rounded-[2.8rem] object-cover transition-transform duration-700 group-hover:scale-105"
                 referrerPolicy="no-referrer"
               />
               
               {/* Animated "Soft Smile Glow" Overlay */}
               <motion.div 
                 animate={{ opacity: [0.2, 0.5, 0.2] }}
                 transition={{ duration: 4, repeat: Infinity }}
                 className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-emerald-500/20 to-transparent z-20 pointer-events-none"
               />

               <div className="absolute bottom-8 left-8 z-30 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-500/40">
                     <Heart className="w-5 h-5 text-white fill-current" />
                  </div>
                  <p className="text-white font-black text-sm uppercase tracking-widest bg-black/40 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/10">Customer Delight</p>
               </div>
            </div>
         </motion.div>

         <div className="flex-1 text-center lg:text-left space-y-8 relative z-10">
            <div className="space-y-4">
               <h2 className="text-5xl lg:text-7xl font-display font-black dark:text-white leading-tight tracking-[calc(-0.02em)]">
                  {t('welcome')}
               </h2>
               <p className="text-lg lg:text-xl text-brand-text-muted dark:text-slate-400 font-medium max-w-xl mx-auto lg:mx-0 leading-relaxed">
                  {t('heroDesc')}
               </p>
            </div>
            
            <div className="flex flex-wrap justify-center lg:justify-start gap-4">
               <div className="px-6 py-3 bg-white/5 dark:bg-white/5 border border-white/10 rounded-2xl flex items-center gap-3">
                  <Package className="w-5 h-5 text-brand-accent" />
                  <span className="text-[11px] font-black uppercase tracking-widest text-brand-text-muted">Packaging Score: 9.8</span>
               </div>
               <div className="px-6 py-3 bg-white/5 dark:bg-white/5 border border-white/10 rounded-2xl flex items-center gap-3">
                  <Zap className="w-5 h-5 text-amber-400" />
                  <span className="text-[11px] font-black uppercase tracking-widest text-brand-text-muted">Delivery Speed: Ultra-Fast</span>
               </div>
            </div>
         </div>
      </div>

      {/* 1. Impactful KPI Cards (F-Pattern Start) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard 
          label={t('marketSentiment')} 
          value={`${Math.round(data.weightedSentiment?.positive || data.overallSentiment.positive)}%`} 
          subValue="Positive Momentum" 
          subColor="text-emerald-400"
          icon={Activity}
          glowColor="rgba(16, 185, 129, 0.2)"
        />
        <MetricCard 
          label={t('ingestedReviews')} 
          value={reviews.length.toLocaleString()} 
          subValue="Real-time Feed" 
          subColor="text-blue-400"
          icon={Layers}
          glowColor="rgba(59, 130, 246, 0.2)"
        />
        <MetricCard 
          label={t('painSeverity')} 
          value={data.topIssues[0]?.painScore || 0} 
          subValue="Critical Threshold" 
          subColor="text-rose-400"
          icon={AlertCircle}
          glowColor="rgba(244, 63, 94, 0.2)"
        />
        <MetricCard 
          label={t('dataTrust')} 
          value={`${Math.round(data.authenticityScore)}%`} 
          subValue={`${data.trustLevel} Reliability`} 
          subColor="text-cyan-400"
          icon={CheckCircle2}
          glowColor="rgba(6, 182, 212, 0.2)"
        />
        <MetricCard 
          label={t('sentimentConsensus')} 
          value={data.overallSentiment.positive > data.overallSentiment.negative ? 'Positive' : 'Action Required'} 
          subValue={`${Math.max(data.overallSentiment.positive, data.overallSentiment.negative, data.overallSentiment.neutral)}% Majority`} 
          subColor={data.overallSentiment.positive > data.overallSentiment.negative ? "text-emerald-400" : "text-rose-400"}
          icon={Heart}
          glowColor={data.overallSentiment.positive > data.overallSentiment.negative ? "rgba(16, 185, 129, 0.2)" : "rgba(244, 63, 94, 0.2)"}
        />
      </div>

      {/* 1.5 Sentiment Summary Analysis */}
      <div className="glass-card p-8 rounded-[3rem] border border-white/5 bg-white/5 relative overflow-hidden">
        <div className="flex items-center gap-4 mb-4">
          <div className="p-3 bg-brand-accent/20 rounded-2xl">
             <Heart className={cn(
               "w-6 h-6", 
               data.overallSentiment.positive > 50 ? "text-emerald-400" : "text-rose-400"
             )} />
          </div>
          <div>
            <h4 className="text-sm font-black uppercase tracking-widest text-brand-text-muted">{t('executiveSummary')}</h4>
            <p className="text-xl font-bold dark:text-white mt-1">
              {t('mostlyPositive')}: <span className={cn(
                data.overallSentiment.positive > 50 ? "text-emerald-400" : "text-rose-400"
              )}>
                {data.overallSentiment.positive > 50 ? t('mostlyPositive') : t('mostlyNegative')} 
                ({Math.max(data.overallSentiment.positive, data.overallSentiment.negative)}% {t('ingestedReviews')})
              </span>
            </p>
          </div>
        </div>
        <div className="flex h-3 rounded-full overflow-hidden bg-white/5 border border-white/5 mt-6">
           <div style={{ width: `${data.overallSentiment.positive}%` }} className="h-full bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]" />
           <div style={{ width: `${data.overallSentiment.neutral}%` }} className="h-full bg-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.5)]" />
           <div style={{ width: `${data.overallSentiment.negative}%` }} className="h-full bg-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.5)]" />
        </div>
        <div className="flex justify-between mt-3 px-1">
           <span className="text-[10px] font-black text-emerald-400 uppercase tracking-tighter">Positive: {data.overallSentiment.positive}%</span>
           <span className="text-[10px] font-black text-amber-400 uppercase tracking-tighter">Neutral: {data.overallSentiment.neutral}%</span>
           <span className="text-[10px] font-black text-rose-400 uppercase tracking-tighter">Negative: {data.overallSentiment.negative}%</span>
        </div>
      </div>

      {/* 2. Converged Priority Pipeline (Visual Centerpiece) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 glass-card p-10 rounded-[3rem] relative overflow-hidden group">
           <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand-accent/10 dark:bg-brand-accent/20 blur-[120px] -mr-64 -mt-64 transition-all duration-700 group-hover:bg-brand-accent/30" />
           <div className="absolute bottom-0 left-0 w-64 h-64 bg-cyan-500/10 dark:bg-cyan-400/10 blur-[100px] -ml-32 -mb-32" />
           
           <div className="relative z-10">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                 <div>
                    <div className="flex items-center gap-3 mb-4">
                       <div className="p-3 bg-brand-accent rounded-2xl shadow-lg shadow-blue-500/40 transform -rotate-6">
                          <Zap className="w-6 h-6 text-white" />
                       </div>
                       <h3 className="font-display text-4xl font-black tracking-tighter dark:text-white">{t('topIssues')}</h3>
                    </div>
                    <p className="max-w-2xl text-lg text-brand-text-muted dark:text-slate-400 leading-relaxed">
                       {t('pipelineDesc')}
                    </p>
                 </div>
                 <div className="flex items-center gap-3 bg-white/5 backdrop-blur-md p-2 rounded-2xl border border-white/5">
                    <Filter className="w-4 h-4 text-brand-accent ml-3" />
                    <div className="flex gap-2">
                      {['All', 'Amazon', 'Flipkart', 'HighAuth'].map(s => (
                        <button 
                          key={s}
                          onClick={() => setFilterSource(s as any)}
                          className={cn(
                            "px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
                            filterSource === s ? "bg-brand-accent text-white shadow-lg" : "text-brand-text-muted hover:text-brand-text dark:hover:text-white"
                          )}
                        >
                          {s === 'HighAuth' ? t('highAuthenticity') : s}
                        </button>
                      ))}
                    </div>
                 </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 {sortedMerged.slice(0, 4).map((item, i) => {
                    const pain = item.painScore || 50;
                    const priority = pain > 80 ? 'high' : pain > 40 ? 'medium' : 'low';
                    const priorityColor = pain > 80 ? "bg-rose-500" : pain > 40 ? "bg-amber-500" : "bg-emerald-500";
                    const priorityLabelColor = pain > 80 ? "text-rose-500" : pain > 40 ? "text-amber-500" : "text-emerald-500";
                    
                    return (
                    <div key={i} className={cn(
                       "p-6 rounded-[2rem] border transition-all duration-500 relative overflow-hidden group/item",
                       item.type === 'Consensus' 
                         ? "bg-emerald-500/5 dark:bg-emerald-500/10 border-emerald-500/30 ring-1 ring-emerald-500/20" 
                         : "bg-[#f8fafc]/50 dark:bg-white/5 border-white/10 dark:border-white/5 hover:border-brand-accent/40 hover:bg-white dark:hover:bg-white/10"
                    )}>
                       <div className="flex justify-between items-start mb-6">
                          <div className="flex items-center gap-3">
                             <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center font-display font-black text-sm dark:text-white">
                                {i + 1}
                             </div>
                             <div className={cn(
                                "px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm",
                                item.type === 'Consensus' ? "bg-emerald-500 text-white" : 
                                item.type === 'Expert' ? "bg-blue-500 text-white" : "bg-amber-500 text-white"
                             )}>
                                {item.type} Signal
                             </div>
                          </div>
                          <div className={cn("text-[10px] font-black mb-1 group-hover/item:scale-110 transition-transform flex flex-col items-end", priorityLabelColor)}>
                             <span>{t('painScore')?.toUpperCase()}</span>
                             <span className="text-lg">{pain}</span>
                          </div>
                       </div>
                       <h4 className="font-display font-bold text-lg leading-tight mb-4 dark:text-white line-clamp-2 h-14 group-hover/item:text-brand-accent transition-colors">
                         {item.text}
                       </h4>
                       <div className="flex items-center justify-between mt-auto">
                          <div className="flex flex-col gap-1">
                             <span className="text-[10px] font-black text-brand-text-muted uppercase tracking-[.2em]">{item.category || 'Product'}</span>
                             {item.affectedCount && item.affectedCount > 0 && (
                                <span className="text-[10px] font-bold text-brand-text-muted">
                                   ({item.affectedCount} {t('affectedReviews')})
                                </span>
                             )}
                          </div>
                          <div className="flex items-center gap-2">
                             <div className={cn("w-1.5 h-1.5 rounded-full animate-pulse", priorityColor)} />
                             <span className={cn("text-[10px] font-black uppercase tracking-widest", priorityLabelColor)}>
                                {t(priority)} {t('priority')}
                             </span>
                          </div>
                       </div>
                    </div>
                 )})}
              </div>
           </div>
        </div>

        {/* New Fiscal Velocity Insights Card */}
        <div className="glass-card p-10 rounded-[3rem] border-brand-accent/30 bg-brand-accent/5 overflow-hidden relative">
           <div className="absolute top-0 right-0 w-32 h-32 bg-brand-accent/10 blur-3xl -mr-16 -mt-16" />
           <div className="relative z-10 flex flex-col h-full">
              <div className="flex items-center gap-3 mb-8">
                 <div className="p-2 bg-brand-accent/20 rounded-xl">
                    <Activity className="w-5 h-5 text-brand-accent" />
                 </div>
                 <h3 className="font-display text-xl font-black tracking-tighter uppercase dark:text-white italic">Fiscal Velocity Insights</h3>
              </div>

              <div className="space-y-6 flex-1">
                {data.salesCorrelation?.insights ? (
                  data.salesCorrelation.insights.map((insight, idx) => (
                    <div key={idx} className="p-5 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/10 transition-colors group">
                       <div className="flex gap-4">
                          <div className="mt-1">
                             <div className="w-2 h-2 rounded-full bg-brand-accent group-hover:scale-150 transition-transform" />
                          </div>
                          <p className="text-sm font-medium leading-relaxed dark:text-slate-300">
                             {insight}
                          </p>
                       </div>
                    </div>
                  ))
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center opacity-30 gap-4">
                    <RefreshCw className="w-10 h-10 animate-spin" />
                    <p className="text-xs font-black uppercase tracking-[0.2em]">Synthesizing market correlations...</p>
                  </div>
                )}
              </div>

              {data.salesCorrelation && (
                <div className="mt-8 pt-6 border-t border-white/5 flex items-center justify-between">
                   <div className="flex flex-col">
                      <span className="text-[9px] font-black text-brand-text-muted uppercase tracking-widest">Market Correlation</span>
                      <span className="text-xl font-black font-mono tracking-tighter dark:text-white">
                        {data.salesCorrelation.correlationCoefficient > 0 ? '+' : ''}{data.salesCorrelation.correlationCoefficient.toFixed(2)}
                      </span>
                   </div>
                   <div className="px-5 py-2 bg-emerald-500/10 rounded-full border border-emerald-500/20">
                      <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Signal Verified</span>
                   </div>
                </div>
              )}
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* 3. Sentiment vs Sales Over Time (Interactive) */}
        <div className="glass-card p-10 rounded-[2.5rem] relative overflow-hidden">
           <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10 relative z-10">
              <div>
                <h3 className="text-xl font-display font-black dark:text-white flex items-center gap-3">
                   <div className="p-2 bg-blue-500/20 rounded-xl">
                      <Activity className="w-5 h-5 text-blue-500" />
                   </div>
                   Sentiment vs Sales Over Time
                </h3>
                <p className="text-xs text-brand-text-muted dark:text-slate-400 font-bold uppercase tracking-widest mt-2 ml-10">Monthly Performance Correlation</p>
              </div>
              <div className="flex items-center gap-6 glass px-6 py-3 rounded-2xl">
                 <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
                    <span className="text-[10px] font-black dark:text-white uppercase tracking-widest opacity-80">Sentiment %</span>
                 </div>
                 <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-brand-accent rounded-full shadow-[0_0_8px_rgba(244,63,94,0.5)]" />
                    <span className="text-[10px] font-black dark:text-white uppercase tracking-widest opacity-80">Sales Revenue</span>
                 </div>
              </div>
           </div>
           
           <div className="h-[350px] relative z-10">
              <ResponsiveContainer width="100%" height="100%">
                 <ComposedChart data={monthlyData}>
                    <defs>
                      <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.01}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="4 4" vertical={false} strokeOpacity={0.05} />
                    <XAxis 
                      dataKey="month" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fontSize: 10, fontWeight: 800, fill: '#64748b' }}
                      dy={10}
                    />
                    <YAxis yAxisId="left" hide domain={[0, 100]} />
                    <YAxis yAxisId="right" hide />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#0f172a', 
                        borderRadius: '20px', 
                        border: '1px solid rgba(255,255,255,0.1)', 
                        boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)',
                        padding: '16px'
                      }}
                      itemStyle={{ color: '#fff', fontSize: '12px', fontWeight: '800' }}
                    />
                    <Area 
                      yAxisId="right"
                      type="monotone" 
                      dataKey="revenue" 
                      stroke="#3b82f6" 
                      fillOpacity={1} 
                      fill="url(#revenueGradient)" 
                      strokeWidth={2}
                    />
                    <Line 
                      yAxisId="left"
                      type="monotone" 
                      dataKey="sentiment" 
                      stroke="#10b981" 
                      strokeWidth={4} 
                      dot={{ r: 4, fill: '#10b981', strokeWidth: 2 }}
                      activeDot={{ r: 8, fill: '#10b981', stroke: '#fff', strokeWidth: 3 }} 
                    />
                 </ComposedChart>
              </ResponsiveContainer>
           </div>
        </div>

        {/* 4. Top Issues by Month */}
        <div className="glass-card p-10 rounded-[2.5rem] relative overflow-hidden">
           <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10 relative z-10">
              <div>
                <h3 className="text-xl font-display font-black dark:text-white flex items-center gap-3">
                   <div className="p-2 bg-rose-500/20 rounded-xl">
                      <AlertCircle className="w-5 h-5 text-rose-500" />
                   </div>
                   Top Issues by Month
                </h3>
                <p className="text-xs text-brand-text-muted dark:text-slate-400 font-bold uppercase tracking-widest mt-2 ml-10">Critical Feedback Distribution</p>
              </div>
           </div>
           
           <div className="h-[350px] relative z-10">
              <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="4 4" vertical={false} strokeOpacity={0.05} />
                    <XAxis 
                      dataKey="month" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fontSize: 10, fontWeight: 800, fill: '#64748b' }}
                      dy={10}
                    />
                    <YAxis hide />
                    <Tooltip 
                      cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload;
                          return (
                            <div className="bg-[#0f172a] p-4 rounded-2xl border border-white/10 shadow-2xl">
                              <p className="text-[10px] font-black text-brand-text-muted uppercase mb-2">{data.month}</p>
                              <div className="space-y-2">
                                {data.details?.map((d: any, i: number) => (
                                  <div key={i} className="flex items-center justify-between gap-4">
                                    <span className="text-xs font-bold text-white max-w-[150px] truncate">{d.issue}</span>
                                    <span className="text-xs font-black text-rose-400">{d.count}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Bar dataKey="issueCount" radius={[6, 6, 0, 0]}>
                       {monthlyData.map((entry, index) => (
                         <Cell key={`cell-${index}`} fill={entry.sentiment > 70 ? '#10b981' : entry.sentiment > 40 ? '#f59e0b' : '#f43f5e'} />
                       ))}
                    </Bar>
                 </BarChart>
              </ResponsiveContainer>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* 4. Expert Insight Hub */}
        <div className="glass-card p-8 rounded-[2.5rem] relative overflow-hidden flex flex-col">
           <div className="flex items-center justify-between mb-8 relative z-10">
              <h3 className="text-xl font-display font-black dark:text-white flex items-center gap-3">
                 <div className="p-2 bg-rose-500/20 rounded-xl">
                    <Youtube className="w-5 h-5 text-rose-500" />
                 </div>
                 {t('experts')}
              </h3>
              <div className="w-12 h-12 rounded-full border-4 border-rose-500/10 border-t-rose-500 flex items-center justify-center animate-spin-slow">
                <p className="text-[10px] font-black text-rose-500 -rotate-45">{Math.round((analyzedYtVideos.length/ytVideos.length)*100)}%</p>
              </div>
           </div>
           
           <div className="flex-1 space-y-4 relative z-10 overflow-y-auto no-scrollbar pr-1">
              {analyzedYtVideos.length > 0 ? (
                <>
                  {analyzedYtVideos.slice(0, 4).map((video, i) => (
                    <div key={i} className="group p-4 bg-white/5 hover:bg-white/10 rounded-3xl border border-white/5 transition-all duration-300 transform hover:scale-[1.02] cursor-pointer">
                      <div className="flex items-center gap-4">
                        <div className="relative flex-shrink-0">
                          <img 
                            src={video.thumbnail} 
                            alt="" 
                            className="w-16 h-16 object-cover rounded-2xl grayscale group-hover:grayscale-0 transition-all duration-500 shadow-lg"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-rose-500/10 rounded-2xl group-hover:opacity-0 transition-opacity" />
                        </div>
                        <div className="flex-1 min-w-0">
                           <h4 className="text-sm font-bold truncate dark:text-white">{video.channel}</h4>
                           <div className="flex items-center gap-2 mt-1">
                              <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                                 <div 
                                   className="h-full bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.5)]" 
                                   style={{ width: `${video.analysis?.sentiment.positive}%` }}
                                 />
                              </div>
                              <span className="text-[10px] font-black text-rose-400">{video.analysis?.sentiment.positive}%</span>
                           </div>
                        </div>
                        <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                           <ChevronRight className="w-4 h-4 text-white" />
                        </div>
                      </div>
                    </div>
                  ))}
                  <div className="p-6 bg-rose-500/5 rounded-[2rem] border border-rose-500/10 mt-4">
                    <p className="text-xs font-bold text-rose-400 opacity-90 leading-relaxed italic">
                      "{analyzedYtVideos[0]?.analysis?.summary || "Collective bias indicates high market acceptance with minor optimization required."}"
                    </p>
                  </div>
                </>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center p-10 opacity-20">
                   <BrainCircuit className="w-16 h-16 mb-4" />
                   <p className="text-sm font-black uppercase tracking-widest">{t('awaitingData')}</p>
                </div>
              )}
           </div>
        </div>
      </div>

      {/* 5. Individual Feedback Analysis (The Feedback Stream) */}
      <div className="glass-card p-10 rounded-[3rem] relative overflow-hidden group">
         <div className="flex items-center gap-3 mb-10">
            <div className="p-3 bg-brand-accent/20 rounded-2xl">
               <Layers className="w-6 h-6 text-brand-accent" />
            </div>
            <h3 className="font-display text-3xl font-black tracking-tighter dark:text-white">{t('feedbackStream')}</h3>
         </div>

         <div className="space-y-4">
            {filteredReviews.length > 0 ? (
               filteredReviews.slice(0, 10).map((review) => (
                  <div 
                    key={review.id} 
                    className={cn(
                      "p-6 rounded-[2rem] border transition-all duration-300 relative group/row",
                      review.sentiment === 'positive' ? "bg-emerald-500/5 border-emerald-500/10 hover:border-emerald-500/30" :
                      review.sentiment === 'negative' ? "bg-rose-500/5 border-rose-500/10 hover:border-rose-500/30" :
                      "bg-amber-500/5 border-amber-500/10 hover:border-amber-500/30"
                    )}
                  >
                     <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-3">
                           <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center border border-white/5">
                              <span className="text-[10px] font-black text-brand-text-muted">{review.author?.[0] || 'U'}</span>
                           </div>
                           <div>
                              <p className="text-xs font-black dark:text-white uppercase tracking-widest">{review.author || 'Anonymous Seller'}</p>
                              <p className="text-[10px] text-brand-text-muted font-bold font-mono uppercase tracking-tighter">{review.date || 'Live Trace'}</p>
                           </div>
                        </div>
                        <div className={cn(
                           "px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-[0.2em] shadow-sm",
                           review.sentiment === 'positive' ? "bg-emerald-500 text-white" :
                           review.sentiment === 'negative' ? "bg-rose-500 text-white" :
                           "bg-amber-500 text-black"
                        )}>
                           {review.sentiment || 'Analyzing'}
                        </div>
                     </div>
                     
                     {/* Detailed Multi-Feature Analysis */}
                     {review.detailedFeatures && review.detailedFeatures.length > 0 ? (
                        <div className="mb-6 overflow-hidden rounded-3xl border border-white/10 bg-black/20 group/table transition-all hover:border-brand-accent/30">
                           <table className="w-full text-left text-[10px] uppercase tracking-wider font-black">
                              <thead>
                                 <tr className="bg-white/5 text-brand-text-muted">
                                    <th className="px-6 py-3 border-b border-white/5">{t('feature')}</th>
                                    <th className="px-6 py-3 border-b border-white/5">{t('sentiment')}</th>
                                    <th className="px-6 py-3 border-b border-white/5">{t('issue')}</th>
                                 </tr>
                              </thead>
                              <tbody className="divide-y divide-white/5">
                                 {review.detailedFeatures.map((feat, idx) => (
                                    <tr key={idx} className="hover:bg-brand-accent/5 transition-colors group/row">
                                       <td className="px-6 py-4 dark:text-white">
                                          <div className="flex items-center gap-2">
                                             <div className={cn(
                                                "w-1.5 h-1.5 rounded-full",
                                                feat.sentiment === 'positive' ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" :
                                                feat.sentiment === 'negative' ? "bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.5)]" :
                                                "bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]"
                                             )} />
                                             {feat.feature}
                                          </div>
                                       </td>
                                       <td className="px-6 py-3">
                                          <span className={cn(
                                             "px-3 py-1 rounded-full text-[8px] font-black tracking-[0.15em]",
                                             feat.sentiment === 'positive' ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" :
                                             feat.sentiment === 'negative' ? "bg-rose-500/10 text-rose-400 border border-rose-500/20" :
                                             "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                                          )}>
                                             {feat.sentiment}
                                          </span>
                                       </td>
                                       <td className="px-6 py-4 text-brand-text-muted dark:text-slate-400 normal-case font-medium group-hover/row:text-brand-text dark:group-hover/row:text-white transition-colors">
                                          {feat.issue}
                                       </td>
                                    </tr>
                                 ))}
                              </tbody>
                           </table>
                        </div>
                     ) : review.features && review.features.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-4">
                           {review.features.map((feat, idx) => {
                              const featureColors: Record<string, string> = {
                                 battery: "text-amber-400 bg-amber-400/10 border-amber-400/20",
                                 camera: "text-blue-400 bg-blue-400/10 border-blue-400/20",
                                 performance: "text-brand-accent bg-brand-accent/10 border-brand-accent/20",
                                 heating: "text-rose-400 bg-rose-400/10 border-rose-400/20",
                                 display: "text-cyan-400 bg-cyan-400/10 border-cyan-400/20",
                                 general: "text-slate-400 bg-slate-400/10 border-slate-400/20"
                              };
                              const colorClass = featureColors[feat.toLowerCase()] || featureColors.general;
                              return (
                                 <span 
                                   key={idx} 
                                   className={cn(
                                     "px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border",
                                     colorClass
                                   )}
                                 >
                                    {feat}
                                 </span>
                              );
                           })}
                        </div>
                     )}

                     <p className="text-sm dark:text-slate-300 leading-relaxed font-medium">
                        {review.text}
                     </p>
                     <div className="flex items-center gap-6 mt-6 pt-6 border-t border-white/5">
                        <div className="flex items-center gap-2">
                           <span className="text-[10px] font-black text-brand-text-muted uppercase tracking-widest">{t('trustIndex')}</span>
                           <div className="h-1.5 w-16 bg-white/5 rounded-full overflow-hidden">
                              <div className="h-full bg-cyan-400" style={{ width: `${review.authenticityScore}%` }} />
                           </div>
                           <span className="text-[10px] font-black text-cyan-400 font-mono">{review.authenticityScore}%</span>
                        </div>
                        <div className="flex items-center gap-2">
                           <span className="text-[10px] font-black text-brand-text-muted uppercase tracking-widest">Platform</span>
                           <span className="text-[10px] font-black dark:text-white uppercase tracking-widest bg-white/10 px-2 py-0.5 rounded-md">{review.source}</span>
                        </div>
                     </div>
                  </div>
               ))
            ) : (
               <div className="p-20 text-center space-y-4 opacity-30">
                  <RefreshCw className="w-12 h-12 mx-auto animate-spin" />
                  <p className="font-black uppercase tracking-widest text-sm">Synchronizing Data Feed...</p>
               </div>
            )}
         </div>
         
         {filteredReviews.length > 10 && (
            <button className="w-full mt-8 py-4 bg-white/5 hover:bg-white/10 rounded-[2rem] border border-white/5 transition-all text-[11px] font-black uppercase tracking-widest dark:text-white">
               Load Extended Intelligence ({filteredReviews.length - 10} More Signal Nodes)
            </button>
         )}
      </div>
    </div>
  );
}
