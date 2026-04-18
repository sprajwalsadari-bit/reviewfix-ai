import React, { useState } from "react";
import { cn } from "../lib/utils";
import { 
  Youtube, 
  Search, 
  Play, 
  ExternalLink, 
  BrainCircuit, 
  CheckCircle2, 
  AlertCircle,
  Clock,
  Eye,
  ArrowRight,
  TrendingDown,
  TrendingUp,
  Minus
} from "lucide-react";
import { YouTubeVideo, VideoAnalysis } from "../types";
import { searchYouTubeVideos, analyzeYouTubeVideo } from "../lib/gemini";
import { useLanguage } from "../contexts/LanguageContext";

interface YouTubeExpertSectionProps {
  productName: string;
  onAnalysisComplete: (videos: YouTubeVideo[]) => void;
  videos: YouTubeVideo[];
  aiModel: string;
}

export default function YouTubeExpertSection({ productName, onAnalysisComplete, videos, aiModel }: YouTubeExpertSectionProps) {
  const { t, language } = useLanguage();
  const [isSearching, setIsSearching] = useState(false);
  const [analyzingId, setAnalyzingId] = useState<string | null>(null);
  const [localVideos, setLocalVideos] = useState<YouTubeVideo[]>(videos);
  
  const handleSearch = async () => {
    if (!productName) return;
    setIsSearching(true);
    try {
      const results = await searchYouTubeVideos(productName, aiModel);
      setLocalVideos(results);
      onAnalysisComplete(results);
    } catch (err) {
      console.error("YouTube search failed", err);
    } finally {
      setIsSearching(false);
    }
  };

  const handleAnalyzeVideo = async (video: YouTubeVideo) => {
    setAnalyzingId(video.id);
    try {
      const analysis = await analyzeYouTubeVideo(video, aiModel, language);
      const updatedVideos = localVideos.map(v => 
        v.id === video.id ? { ...v, analysis } : v
      );
      setLocalVideos(updatedVideos);
      onAnalysisComplete(updatedVideos);
    } catch (err) {
      console.error("Video analysis failed", err);
    } finally {
      setAnalyzingId(null);
    }
  };

  return (
    <div className="space-y-12 pb-24 animate-in fade-in slide-in-from-bottom-12 duration-1000">
      <div className="glass-card p-12 rounded-[3.5rem] relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-rose-500/5 blur-[120px] -mr-64 -mt-64 transition-all duration-700 group-hover:bg-rose-500/10" />
        
        <div className="relative z-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-10 mb-16">
            <div className="flex-1">
              <div className="flex items-center gap-4 mb-6">
                <div className="p-4 bg-rose-500 rounded-[1.5rem] shadow-xl shadow-rose-500/30 transform -rotate-12">
                   <Youtube className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-5xl font-display font-black tracking-tighter dark:text-white">{t('experts')} <span className="text-rose-500">Insights</span></h2>
              </div>
              <p className="text-xl text-brand-text-muted mt-4 max-w-2xl leading-relaxed dark:text-slate-400">
                Our <span className="text-brand-text dark:text-white font-bold underline decoration-rose-500/40 decoration-4">Autonomous Video Agents</span> are scanning for high-authority reviews for: 
                <span className="text-rose-500 font-black ml-2 block sm:inline mt-2 sm:mt-0 italic">"{productName || 'Awaiting Product Signal'}"</span>
              </p>
            </div>
            
            <button 
              disabled={!productName || isSearching}
              onClick={handleSearch}
              className="group/search flex items-center gap-4 px-10 py-6 bg-rose-500 text-white rounded-[2rem] font-black text-lg hover:shadow-[0_20px_40px_rgba(244,63,94,0.3)] active:scale-95 transition-all duration-500 disabled:opacity-30 disabled:cursor-not-allowed shadow-xl shadow-rose-500/20 whitespace-nowrap overflow-hidden relative"
            >
              <div className="absolute inset-0 bg-white/20 -translate-x-full group-hover/search:translate-x-full transition-transform duration-700" />
              {isSearching ? (
                <div className="w-6 h-6 border-4 border-white/20 border-t-white animate-spin rounded-full relative z-10" />
              ) : (
                <Search className="w-6 h-6 relative z-10 group-hover/search:scale-110 transition-transform" />
              )}
              <span className="relative z-10 uppercase tracking-[.2em]">Launch Expert Search</span>
            </button>
          </div>

          {localVideos.length > 0 ? (
            <div className="grid grid-cols-1 gap-10">
              {localVideos.map((video) => (
                <div 
                  key={video.id} 
                  className={cn(
                    "p-8 rounded-[3rem] border transition-all duration-700 relative overflow-hidden group/card",
                    video.analysis 
                      ? "bg-rose-500/5 dark:bg-rose-500/10 border-rose-500/30 shadow-[0_20px_50px_rgba(244,63,94,0.1)]" 
                      : "bg-white/5 border-white/10 hover:border-rose-500/40 hover:bg-white/10 shadow-lg"
                  )}
                >
                  <div className="flex flex-col xl:flex-row gap-10">
                     <div className="xl:w-2/5 space-y-8">
                        <div className="aspect-video bg-black rounded-[2rem] overflow-hidden relative shadow-2xl transition-all duration-700 group-hover/card:scale-[1.02] ring-1 ring-white/10">
                           <img 
                             src={video.thumbnail} 
                             alt={video.title} 
                             className="w-full h-full object-cover opacity-60 group-hover/card:opacity-90 transition-opacity duration-700"
                             referrerPolicy="no-referrer"
                           />
                           <a 
                             href={video.url} 
                             target="_blank" 
                             rel="noreferrer"
                             className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover/card:opacity-100 transition-opacity duration-500"
                           >
                              <div className="w-20 h-20 rounded-full bg-rose-500 flex items-center justify-center shadow-2xl scale-75 group-hover/card:scale-100 transition-transform duration-500">
                                <Play className="w-8 h-8 text-white fill-white ml-1" />
                              </div>
                           </a>
                           <div className="absolute top-6 left-6 px-4 py-1.5 bg-black/60 backdrop-blur-md rounded-full text-[10px] font-black text-white uppercase tracking-widest border border-white/10">
                              Neural Ingested
                           </div>
                        </div>
                        <div>
                           <h4 className="font-display font-black text-2xl leading-tight dark:text-white group-hover/card:text-rose-500 transition-colors duration-500">{video.title}</h4>
                           <div className="flex items-center gap-4 mt-6">
                              <div className="p-3 bg-white/5 rounded-2xl border border-white/10 group-hover/card:bg-rose-500/20 transition-all">
                                 <p className="text-[10px] font-black text-rose-500 uppercase tracking-widest">{video.channel}</p>
                              </div>
                              <div className="flex items-center gap-6 text-[10px] font-black text-brand-text-muted dark:text-slate-500 uppercase tracking-widest">
                                 <span className="flex items-center gap-2"><Eye className="w-4 h-4" /> {video.views}</span>
                                 <span className="flex items-center gap-2"><Clock className="w-4 h-4" /> {video.publishedAt}</span>
                              </div>
                           </div>
                        </div>
                     </div>

                     <div className="flex-1 p-8 bg-white/5 dark:bg-black/20 rounded-[2.5rem] border border-white/10 relative overflow-hidden">
                        {!video.analysis ? (
                          <div className="h-full flex flex-col items-center justify-center text-center space-y-8 py-10">
                             <div className="relative">
                               <div className="w-24 h-24 rounded-full bg-rose-500/10 flex items-center justify-center animate-pulse">
                                  <BrainCircuit className="w-12 h-12 text-rose-500" />
                               </div>
                               <div className="absolute inset-0 border-2 border-rose-500/20 border-dashed rounded-full animate-spin-slow" />
                             </div>
                             <div>
                                <p className="text-xl font-display font-black dark:text-white uppercase tracking-tighter">Deep Synthesis Ready</p>
                                <p className="text-sm text-brand-text-muted mt-2 max-w-sm mx-auto font-bold uppercase tracking-widest opacity-80 leading-relaxed">Cross-modal analysis of transcript, visual frames, and reviewer sentiment.</p>
                             </div>
                             <button 
                               disabled={analyzingId === video.id || !!analyzingId}
                               onClick={() => handleAnalyzeVideo(video)}
                               className="px-10 py-5 bg-rose-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:shadow-[0_15px_30px_rgba(244,63,94,0.3)] active:scale-95 transition-all duration-500 flex items-center gap-4"
                             >
                               {analyzingId === video.id ? (
                                 <>
                                   <div className="w-4 h-4 border-3 border-white/30 border-t-white animate-spin rounded-full" />
                                   Ingesting Context...
                                 </>
                               ) : (
                                 <>
                                   <BrainCircuit className="w-5 h-5" />
                                   Synthesize Observations
                                 </>
                               )}
                             </button>
                          </div>
                        ) : (
                          <div className="space-y-10 animate-in fade-in zoom-in-95 duration-700">
                             <div className="flex items-start justify-between">
                                <div className="flex items-center gap-8">
                                   <div className="relative group/score">
                                      <div className="absolute inset-0 bg-rose-500/20 blur-[20px] rounded-full opacity-0 group-hover/score:opacity-100 transition-opacity" />
                                      <div className="flex flex-col items-center relative z-10">
                                         <span className="text-5xl font-display font-black text-rose-500 tracking-tighter">{video.analysis.sentiment.positive}%</span>
                                         <span className="text-[10px] font-black uppercase opacity-40 tracking-[.4em] mt-1 dark:text-white">Sentiment</span>
                                      </div>
                                   </div>
                                   <div className="h-16 w-px bg-white/10" />
                                   <div>
                                      <div className="flex items-center gap-3">
                                         <div className="p-1 bg-emerald-500 rounded-full shadow-lg shadow-emerald-500/20">
                                            <CheckCircle2 className="w-4 h-4 text-white" />
                                         </div>
                                         <p className="text-lg font-display font-black uppercase tracking-tight dark:text-white">Context Synthesized</p>
                                      </div>
                                      <p className="text-[10px] text-brand-text-muted font-black uppercase tracking-[.2em] mt-2 opacity-60">Neural Transcript Mapping Active</p>
                                   </div>
                                </div>
                                <div className="px-6 py-2 bg-rose-500/10 text-rose-500 rounded-full text-[10px] font-black uppercase tracking-[.3em] border border-rose-500/20 shadow-[0_0_20px_rgba(244,63,94,0.1)]">
                                   Expert Verified
                                </div>
                             </div>

                             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-6">
                                   <h5 className="text-[10px] font-black text-brand-text-muted uppercase tracking-[.4em] ml-1">Market Friction Points</h5>
                                   <div className="space-y-3">
                                      {video.analysis.improvements.map((imp, idx) => (
                                        <div key={idx} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5 hover:border-white/20 transition-all duration-300">
                                           <span className="text-xs font-bold dark:text-white truncate max-w-[200px]">{imp.issue}</span>
                                           <span className={cn(
                                              "text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest shadow-sm",
                                              imp.priority === 'High' ? "bg-rose-500 text-white" : "bg-amber-500 text-white"
                                           )}>
                                              {imp.priority}
                                           </span>
                                        </div>
                                      ))}
                                   </div>
                                </div>
                                <div className="space-y-6">
                                   <h5 className="text-[10px] font-black text-brand-text-muted uppercase tracking-[.4em] ml-1">Sentiment Dimensions</h5>
                                   <div className="space-y-5">
                                      {video.analysis.features.slice(0, 3).map((feat, idx) => (
                                        <div key={idx} className="space-y-3">
                                           <div className="flex items-center justify-between">
                                              <div className="flex items-center gap-3">
                                                 {feat.sentiment === 'positive' ? <TrendingUp className="w-4 h-4 text-emerald-500" /> : feat.sentiment === 'negative' ? <TrendingDown className="w-4 h-4 text-rose-500" /> : <Minus className="w-4 h-4 text-brand-text-muted" />}
                                                 <span className="text-xs font-black uppercase tracking-widest dark:text-white/80">{feat.feature}</span>
                                              </div>
                                              <span className="text-[10px] font-black dark:text-white opacity-60">{Math.round(Math.abs(feat.score * 100))}%</span>
                                           </div>
                                           <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                                              <div 
                                                className={cn(
                                                  "h-full rounded-full shadow-[0_0_10px_rgba(0,0,0,0.2)]",
                                                  feat.sentiment === 'positive' ? "bg-emerald-500" : "bg-rose-500"
                                                )} 
                                                style={{ width: `${Math.abs(feat.score * 100)}%` }}
                                              />
                                           </div>
                                        </div>
                                      ))}
                                   </div>
                                </div>
                             </div>

                             <div className="p-8 bg-black/20 border border-white/5 rounded-[2rem] relative overflow-hidden">
                                <Minus className="absolute top-0 right-0 w-24 h-24 text-white/5 -mr-12 -mt-12 transform rotate-45" />
                                <p className="text-sm text-brand-text-muted dark:text-slate-300 leading-relaxed italic font-medium relative z-10">
                                  "{video.analysis.summary}"
                                </p>
                             </div>
                          </div>
                        )}
                     </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-32 flex flex-col items-center justify-center text-center space-y-10 animate-in zoom-in-95 duration-1000">
               <div className="relative">
                  <div className="w-32 h-32 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                     <Search className="w-12 h-12 opacity-20 dark:text-white" />
                  </div>
                  <div className="absolute inset-0 border-4 border-rose-500/10 border-t-rose-500/40 rounded-full animate-spin-slow" />
               </div>
               <div>
                  <h3 className="text-3xl font-display font-black tracking-tighter dark:text-white uppercase">Initialize Expert Scrutiny</h3>
                  <p className="text-lg text-brand-text-muted mt-4 max-w-sm mx-auto dark:text-slate-400 font-medium leading-relaxed">Provide a product name or marketplace nexus above to deploy our video analysis agents.</p>
               </div>
            </div>
          )}

          <div className="mt-16 pt-10 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6 relative z-10">
             <div className="flex items-center gap-4 text-[11px] font-black text-brand-text-muted uppercase tracking-[.3em] dark:text-slate-500">
                <div className="p-2 bg-brand-accent/10 rounded-lg">
                   <BrainCircuit className="w-5 h-5 text-brand-accent" />
                </div>
                Deep-Layer Video Token Synthesis Active
             </div>
             <div className="px-6 py-2 bg-white/5 border border-white/5 rounded-full text-[10px] font-black text-brand-text-muted uppercase tracking-[.25em]">
                Neural Architecture: <span className="text-brand-accent">{aiModel.split('-')[0].toUpperCase()} CORE</span>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
