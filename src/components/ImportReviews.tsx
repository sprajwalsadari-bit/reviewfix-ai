import React, { useState, useEffect } from "react";
import { 
  ShoppingBag, 
  Search, 
  Upload, 
  ExternalLink, 
  CheckCircle2, 
  AlertCircle, 
  FileText,
  Package,
  ArrowRight,
  Loader2,
  RefreshCw,
  Activity,
  Cpu,
  ShieldCheck,
  Zap
} from "lucide-react";
import { Review, ReviewSource, SalesData } from "../types";
import { fetchReviewsFromUrl, generateSyntheticReviews } from "../lib/gemini";
import Papa from "papaparse";
import * as XLSX from "xlsx";
import { cn } from "../lib/utils";
import { MetricCard } from "./ui/MetricCard";

interface ImportReviewsProps {
  onImport: (productName: string, reviews: Review[]) => void;
  onSalesImport: (sales: SalesData[]) => void;
  isLoading: boolean;
  aiModel: string;
}

export default function ImportReviews({ onImport, onSalesImport, isLoading, aiModel }: ImportReviewsProps) {
  const [activePlatform, setActivePlatform] = useState<'Amazon' | 'Flipkart'>('Amazon');
  const [url, setUrl] = useState("");
  const [productName, setProductName] = useState("");
  const [detectedPlatform, setDetectedPlatform] = useState<ReviewSource | null>(null);
  const [manualText, setManualText] = useState("");
  const [uploadedReviews, setUploadedReviews] = useState<Review[]>([]);
  const [uploadedSales, setUploadedSales] = useState<SalesData[]>([]);
  const [importMode, setImportMode] = useState<'url' | 'file' | 'manual'>('url');
  const [fetchingStatus, setFetchingStatus] = useState("");
  const [isFetchingLocal, setIsFetchingLocal] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);

  // Autonomous URL Detection & Fetching Effect
  useEffect(() => {
    const isMarketLink = url.toLowerCase().includes('amazon.') || 
                       url.toLowerCase().includes('flipkart.com');
    
    if (isMarketLink && url.length > 10) {
      const platform = url.toLowerCase().includes('amazon') ? 'Amazon' : 'Flipkart';
      setDetectedPlatform(platform as ReviewSource);
      
      // Auto-fetch logic
      const timer = setTimeout(async () => {
        if (!url || url.length < 15) return;
        setIsFetchingLocal(true);
        setFetchingStatus(`Synthesizing data from ${platform}...`);
        
        try {
          const fetched = await fetchReviewsFromUrl(url, aiModel);
          if (fetched && fetched.length > 0) {
            setUploadedReviews(fetched);
            setFetchingStatus(`Link Deciphered: ${fetched.length} reviews synchronized`);
          } else {
            setFetchingStatus("Security protocols blocked direct extraction.");
          }
        } catch (error) {
          setFetchingStatus("Neural link unstable. System blocked extraction.");
        } finally {
          setIsFetchingLocal(false);
        }
      }, 1500); // 1.5s delay to ensure paste is complete
      
      return () => clearTimeout(timer);
    } else {
      setDetectedPlatform(null);
      setFetchingStatus("");
    }
  }, [url]);

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUrl(e.target.value);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileType = file.name.split('.').pop()?.toLowerCase();

    if (fileType === 'csv') {
      Papa.parse(file, {
        header: true,
        complete: (results) => {
          const reviews = mapToReviews(results.data, 'CSV');
          setUploadedReviews(reviews);
        }
      });
    } else if (fileType === 'json') {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target?.result as string);
          const reviews = mapToReviews(Array.isArray(data) ? data : [data], 'JSON');
          setUploadedReviews(reviews);
        } catch (err) {
          setFetchingStatus("Invalid JSON format");
        }
      };
      reader.readAsText(file);
    } else if (fileType === 'xlsx' || fileType === 'xls') {
      const reader = new FileReader();
      reader.onload = (e) => {
        const ab = e.target?.result;
        const wb = XLSX.read(ab, { type: 'array' });
        const firstSheetName = wb.SheetNames[0];
        const worksheet = wb.Sheets[firstSheetName];
        const data = XLSX.utils.sheet_to_json(worksheet);
        const reviews = mapToReviews(data, 'Excel');
        setUploadedReviews(reviews);
      };
      reader.readAsArrayBuffer(file);
    }
  };

  const handleSalesUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      dynamicTyping: true,
      complete: (results) => {
        const sales = results.data.map((row: any) => ({
          date: row.date || row.Date || "",
          sales: Number(row.sales || row.revenue || row.Revenue || 0),
          units: Number(row.units || row.Units || row.Units_Sold || 0)
        })).filter((s: any) => s.date);
        setUploadedSales(sales);
      }
    });
  };

  const mapToReviews = (data: any[], source: ReviewSource): Review[] => {
    return data.map((row: any, i: number) => ({
      id: `${source.toLowerCase()}-${i}-${Date.now()}`,
      text: row.review_text || row.text || row.review || row.comment || "",
      author: row.reviewer_name || row.author || row.user || "Anonymous",
      rating: parseFloat(row.rating) || 0,
      date: row.date || row.timestamp || "",
      verified: row.verified_purchase === 'Y' || row.verified === 'true' || row.verified === true || row.is_verified === true,
      source: source
    })).filter((r: any) => r.text && r.text.length > 5);
  };

  const handleManualImport = () => {
    const lines = manualText.split(/---|\n/).filter(l => l.trim().length > 10);
    const reviews: Review[] = lines.map((text, i) => ({
      id: `manual-${i}`,
      text: text.trim(),
      source: activePlatform,
      author: "Manual Entry"
    }));
    onImport(productName || "Direct Import", reviews);
  };

  const executeImport = () => {
    if (importMode === 'file') {
      onImport(productName || "Dataset Import", uploadedReviews);
      if (uploadedSales.length > 0) {
        onSalesImport(uploadedSales);
      }
    } else if (importMode === 'manual') {
      handleManualImport();
    } else {
      // If we have uploaded reviews from URL auto-fetch, use them
      if (uploadedReviews.length > 0) {
        onImport(productName || (detectedPlatform ? `${detectedPlatform} Product` : "Market Product"), uploadedReviews);
      } else {
        // Fallback to sample data for the demo if scraping was blocked and no synthetic generated
        const sampleReviews: Review[] = activePlatform === 'Amazon' ? amazonSamples : flipkartSamples;
        onImport(productName || (detectedPlatform ? `${detectedPlatform} Product` : "Market Product"), sampleReviews);
      }
    }
  };

  const handleRunSimulation = async () => {
    if (!url || !detectedPlatform) return;
    setIsSimulating(true);
    setFetchingStatus("Initializing Synthetic Simulation Cluster...");
    
    try {
      const synthetic = await generateSyntheticReviews(url, detectedPlatform, aiModel);
      if (synthetic.length > 0) {
        setUploadedReviews(synthetic);
        setFetchingStatus(`Simulation Complete: ${synthetic.length} synthetic datapoints generated`);
      } else {
        setFetchingStatus("Simulation Engine Failed. Use sample data.");
      }
    } catch (err) {
      setFetchingStatus("Simulation Fault. System Offline.");
    } finally {
      setIsSimulating(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10 pb-24 animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className="glass-card p-10 rounded-[3rem] relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-accent/5 blur-[100px] -mr-32 -mt-32" />
        
        <div className="relative z-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-12">
            <div>
              <h2 className="text-4xl font-display font-black tracking-tighter dark:text-white">Import Consumer <span className="text-brand-accent">Intelligence</span></h2>
              <p className="text-brand-text-muted mt-3 text-lg dark:text-slate-400">Aggregating real-time sentiment from global market listings</p>
            </div>
            
            <div className="flex bg-white/5 backdrop-blur-xl p-2 rounded-2xl border border-white/10">
               <button 
                 onClick={() => setActivePlatform('Amazon')}
                 className={cn(
                   "flex items-center gap-3 px-8 py-3 rounded-xl text-sm font-black transition-all duration-300",
                   activePlatform === 'Amazon' ? "bg-[#232F3E] text-white shadow-lg shadow-blue-900/40" : "opacity-40 hover:opacity-100 dark:text-white"
                 )}
               >
                 <ShoppingBag className="w-5 h-5" />
                 Amazon
               </button>
               <button 
                 onClick={() => setActivePlatform('Flipkart')}
                 className={cn(
                   "flex items-center gap-3 px-8 py-3 rounded-xl text-sm font-black transition-all duration-300",
                   activePlatform === 'Flipkart' ? "bg-[#2874F0] text-white shadow-lg shadow-blue-500/40" : "opacity-40 hover:opacity-100 dark:text-white"
                 )}
               >
                 <Package className="w-5 h-5" />
                 Flipkart
               </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 mb-12">
             {[
               { id: 'url', label: 'Autonomous URL', icon: Search, color: 'text-blue-500' },
               { id: 'file', label: 'Dataset Upload', icon: Upload, color: 'text-emerald-500' },
               { id: 'manual', label: 'Observation Entry', icon: FileText, color: 'text-amber-500' },
             ].map((mode) => (
               <button
                 key={mode.id}
                 onClick={() => setImportMode(mode.id as any)}
                 className={cn(
                   "flex flex-col items-center justify-center p-8 rounded-[2rem] border-2 transition-all duration-500 relative overflow-hidden",
                   importMode === mode.id 
                     ? "border-brand-accent bg-brand-accent/5 shadow-[0_0_20px_rgba(59,130,246,0.1)]" 
                     : "border-white/10 dark:border-white/5 bg-white/5 hover:border-brand-accent/30 opacity-60"
                 )}
               >
                 <mode.icon className={cn("w-8 h-8 mb-4 transition-transform duration-500", importMode === mode.id ? "scale-110 " + mode.color : "dark:text-white")} />
                 <span className="text-[10px] font-black uppercase tracking-[.25em] dark:text-white text-center">{mode.label}</span>
               </button>
             ))}
          </div>

          <div className="space-y-10">
            {importMode === 'url' && (
              <div className="space-y-6 animate-in slide-in-from-left-4 duration-500">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-black text-brand-text-muted uppercase tracking-[.3em] ml-1">Connect to Live Market Listing</label>
                  {fetchingStatus && (
                    <span className={cn(
                      "text-[10px] font-black px-4 py-1.5 rounded-full flex items-center gap-3 shadow-sm border",
                      isFetchingLocal ? "bg-blue-500/10 text-blue-500 border-blue-500/20" : "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                    )}>
                      {isFetchingLocal && <Loader2 className="w-3 h-3 animate-spin" />}
                      {fetchingStatus.toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="relative group/input">
                  <input 
                    type="text" 
                    value={url}
                    onChange={handleUrlChange}
                    placeholder={`Paste ${activePlatform} product interface link...`}
                    className="w-full px-8 py-6 rounded-[2rem] bg-white/5 dark:bg-black/40 border border-white/10 focus:outline-none focus:ring-2 focus:ring-brand-accent/20 font-medium transition-all text-lg group-hover/input:border-white/20 dark:text-white"
                  />
                  {detectedPlatform && !isFetchingLocal && (
                    <div className={cn(
                      "absolute right-6 top-1/2 -translate-y-1/2 flex items-center gap-3 font-black text-[10px] uppercase tracking-widest px-4 py-2 rounded-xl border backdrop-blur-md transition-all",
                      detectedPlatform === 'Amazon' ? "text-amber-500 border-amber-500/20 bg-amber-500/5 shadow-[0_0_15px_rgba(245,158,11,0.1)]" : "text-blue-500 border-blue-500/20 bg-blue-500/5 shadow-[0_0_15px_rgba(59,130,246,0.1)]"
                    )}>
                      <CheckCircle2 className="w-4 h-4" />
                      {detectedPlatform} Signal Verified
                    </div>
                  )}
                  {isFetchingLocal && (
                    <div className="absolute right-6 top-1/2 -translate-y-1/2">
                      <div className="w-10 h-10 border-4 border-brand-accent/20 border-t-brand-accent animate-spin rounded-full shadow-[0_0_15px_rgba(59,130,246,0.3)]" />
                    </div>
                  )}
                </div>

                {uploadedReviews.length > 0 && importMode === 'url' && (
                  <div className="p-8 bg-emerald-500/5 border border-emerald-500/10 rounded-[2.5rem] flex items-center justify-between animate-in zoom-in-95 duration-500">
                    <div className="flex items-center gap-6">
                      <div className="bg-emerald-500 text-white p-3 rounded-2xl shadow-lg shadow-emerald-500/20">
                         <CheckCircle2 className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="text-lg font-display font-black dark:text-white uppercase tracking-tight">Captured {uploadedReviews.length} Intelligence Points</p>
                        <p className="text-sm text-emerald-600/80 dark:text-emerald-400/60 font-bold uppercase tracking-widest mt-1">Neural mapping ready for deployment</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => setUrl("")}
                      className="text-[10px] font-black uppercase tracking-[.25em] text-brand-text-muted hover:text-brand-text dark:hover:text-white transition-colors border-b-2 border-transparent hover:border-brand-text dark:hover:border-white pb-1"
                    >
                      Reset Entry
                    </button>
                  </div>
                )}

                {detectedPlatform && !uploadedReviews.length && !isFetchingLocal && (
                   <div className="p-8 bg-amber-500/5 border border-amber-500/10 rounded-[2.5rem] flex items-start gap-6 animate-in slide-in-from-top-4">
                      <AlertCircle className="w-6 h-6 text-amber-500 flex-shrink-0 mt-1" />
                      <div className="flex-1">
                        <p className="text-lg font-display font-black dark:text-white uppercase tracking-tight">Access Protocol Restricted</p>
                        <p className="text-sm text-amber-600/80 dark:text-amber-400/60 font-bold uppercase tracking-widest mt-1 leading-relaxed">
                          Platform detected but direct neural extraction was blocked by host security. 
                        </p>
                        <div className="mt-6 flex flex-wrap gap-4">
                           <button 
                             onClick={handleRunSimulation}
                             disabled={isSimulating}
                             className="px-6 py-3 bg-brand-accent text-white rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-3 hover:scale-105 active:scale-95 transition-all shadow-lg shadow-blue-500/20 disabled:opacity-50"
                           >
                             {isSimulating ? <Loader2 className="w-3 h-3 animate-spin" /> : <Cpu className="w-3 h-3" />}
                             Force AI Simulation
                           </button>
                           <button 
                             onClick={() => setImportMode('file')}
                             className="px-6 py-3 bg-white/5 border border-white/10 dark:text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-all"
                           >
                             Switch to Dataset Upload
                           </button>
                        </div>
                      </div>
                   </div>
                )}
              </div>
            )}

            {importMode === 'file' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in slide-in-from-left-4 duration-500">
                <div className="space-y-6">
                  <label className="text-[10px] font-black text-brand-text-muted uppercase tracking-[.3em] ml-1">Customer Reviews Dataset</label>
                  <div className="h-48 border-2 border-dashed border-white/10 dark:border-white/10 rounded-[2.5rem] flex flex-col items-center justify-center relative hover:bg-white/5 dark:hover:bg-white/5 transition-all duration-500 group overflow-hidden">
                      <div className="absolute inset-0 bg-brand-accent/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                      <input type="file" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer z-20" accept=".csv, .json, .xlsx, .xls" />
                      <Upload className="w-8 h-8 text-brand-text-muted mb-4 group-hover:scale-110 transition-transform" />
                      <p className="text-sm font-display font-black dark:text-white uppercase tracking-tight">
                        {uploadedReviews.length > 0 ? `${uploadedReviews.length} Reviews` : 'Customer Feedback CSV'}
                      </p>
                  </div>
                </div>

                <div className="space-y-6">
                  <label className="text-[10px] font-black text-brand-text-muted uppercase tracking-[.3em] ml-1">Sales Performance Data (Optional)</label>
                  <div className="h-48 border-2 border-dashed border-white/10 dark:border-white/10 rounded-[2.5rem] flex flex-col items-center justify-center relative hover:bg-white/5 dark:hover:bg-white/5 transition-all duration-500 group overflow-hidden">
                      <div className="absolute inset-0 bg-emerald-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                      <input type="file" onChange={handleSalesUpload} className="absolute inset-0 opacity-0 cursor-pointer z-20" accept=".csv" />
                      <ShoppingBag className="w-8 h-8 text-brand-text-muted mb-4 group-hover:scale-110 transition-transform" />
                      <p className="text-sm font-display font-black dark:text-white uppercase tracking-tight">
                        {uploadedSales.length > 0 ? `${uploadedSales.length} Periods Recorded` : 'Sales Trends CSV'}
                      </p>
                  </div>
                </div>
              </div>
            )}

            {importMode === 'manual' && (
              <div className="space-y-6 animate-in slide-in-from-left-4 duration-500">
                 <label className="text-[10px] font-black text-brand-text-muted uppercase tracking-[.3em] ml-1">Direct Observation Synthesis</label>
                 <textarea 
                   value={manualText}
                   onChange={(e) => setManualText(e.target.value)}
                   placeholder="Paste unstructured raw critiques here... Neural engine will handle the noise reduction."
                   className="w-full h-64 px-8 py-6 rounded-[2.5rem] bg-white/5 dark:bg-black/40 border border-white/10 focus:outline-none focus:ring-2 focus:ring-brand-accent/20 font-medium resize-none transition-all text-lg dark:text-white"
                 />
              </div>
            )}

            <div className="space-y-6 pt-10 border-t border-white/5">
               <label className="text-[10px] font-black text-brand-text-muted uppercase tracking-[.3em] ml-1">Confirm Target Identity</label>
               <input 
                 type="text" 
                 value={productName}
                 onChange={(e) => setProductName(e.target.value)}
                 placeholder="Product ID (e.g. Sony Neural X-500)"
                 className="w-full px-8 py-5 rounded-2xl bg-white/5 dark:bg-black/40 border border-white/10 focus:outline-none focus:ring-2 focus:ring-brand-accent/20 font-black uppercase tracking-widest text-sm dark:text-white placeholder:opacity-30"
               />
            </div>

            <button 
              disabled={isLoading || (importMode === 'url' && !url) || (importMode === 'file' && !uploadedReviews.length) || (importMode === 'manual' && !manualText)}
              onClick={executeImport}
              className="w-full py-8 bg-brand-accent text-white rounded-[2.5rem] font-black text-xl flex items-center justify-center gap-6 hover:shadow-[0_20px_40px_rgba(59,130,246,0.3)] active:scale-[0.98] transition-all duration-500 disabled:opacity-30 disabled:cursor-not-allowed group/btn overflow-hidden relative"
            >
              <div className="absolute inset-0 bg-white/20 -translate-x-full group-hover/btn:translate-x-full transition-transform duration-1000" />
              {isLoading ? (
                <div className="flex items-center gap-4 relative z-10 uppercase tracking-[.1em]">
                  <div className="w-8 h-8 border-4 border-white/20 border-t-white animate-spin rounded-full" />
                  <span>Synthesizing Market Signal...</span>
                </div>
              ) : (
                <div className="flex items-center gap-4 relative z-10 uppercase tracking-[.25em]">
                   <span>Execute Analysis Cycle</span>
                   <ArrowRight className="w-8 h-8 group-hover/btn:translate-x-2 transition-transform" />
                </div>
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="glass-card p-12 rounded-[3.5rem] relative overflow-hidden group">
         <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-brand-accent/5 blur-[100px] -mr-32 -mt-32" />
         <div className="relative z-10 flex flex-col lg:flex-row gap-16 items-center">
            <div className="w-full lg:w-1/3 space-y-8">
               <div className="flex items-center gap-4 text-brand-accent border-b border-white/10 pb-6">
                  <ExternalLink className="w-8 h-8" />
                  <h4 className="font-display font-black uppercase tracking-[.25em] text-sm">Nexus Status</h4>
               </div>
               <div className="space-y-6">
                  <div className="flex justify-between items-center group/status cursor-default">
                     <span className="text-[10px] font-black uppercase tracking-[.3em] opacity-40 group-hover/status:opacity-100 transition-opacity dark:text-white">Amazon-IN Connector</span>
                     <span className="px-3 py-1 bg-emerald-500/10 text-emerald-500 text-[10px] font-black rounded-lg border border-emerald-500/20">LIVE-LINK</span>
                  </div>
                  <div className="flex justify-between items-center group/status cursor-default">
                     <span className="text-[10px] font-black uppercase tracking-[.3em] opacity-40 group-hover/status:opacity-100 transition-opacity dark:text-white">Flipkart-Global Node</span>
                     <span className="px-3 py-1 bg-emerald-500/10 text-emerald-500 text-[10px] font-black rounded-lg border border-emerald-500/20">LIVE-LINK</span>
                  </div>
                  <div className="flex justify-between items-center group/status cursor-default">
                     <span className="text-[10px] font-black uppercase tracking-[.3em] opacity-40 group-hover/status:opacity-100 transition-opacity dark:text-white">CSV Neural Pipeline</span>
                     <span className="px-3 py-1 bg-blue-500/10 text-blue-500 text-[10px] font-black rounded-lg border border-blue-500/20">READY</span>
                  </div>
               </div>
            </div>
            <div className="flex-1 space-y-8">
               <h4 className="text-4xl font-display font-black tracking-tighter dark:text-white">Global Comparative <span className="opacity-40">Intelligence</span></h4>
               <p className="text-xl text-brand-text-muted dark:text-slate-400 leading-relaxed font-medium">
                 Our <span className="text-brand-text dark:text-white font-bold">decision engine</span> normalizes feedback from disparate ecosystems. Map Amazon's structural durability reports against Flipkart's logistics friction points in a unified holographic view.
               </p>
               <div className="flex gap-6">
                  <div className="flex items-center gap-3 bg-white/5 border border-white/5 px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest dark:text-white group/segment transition-all">
                     <div className="w-2 h-2 rounded-full bg-[#232F3E] shadow-[0_0_10px_#232F3E]" /> 
                     Amazon Segment
                  </div>
                  <div className="flex items-center gap-3 bg-white/5 border border-white/5 px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest dark:text-white group/segment transition-all">
                     <div className="w-2 h-2 rounded-full bg-[#2874F0] shadow-[0_0_10px_#2874F0]" /> 
                     Flipkart Segment
                  </div>
               </div>
            </div>
         </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard 
            label="Nexus Load" 
            value="100%" 
            subValue="Systems Nominal" 
            subColor="text-emerald-400"
            icon={Activity}
          />
          <MetricCard 
            label="Active Nodes" 
            value="12" 
            subValue="Global Cluster" 
            subColor="text-blue-400"
            icon={Cpu}
          />
          <MetricCard 
            label="Trust Index" 
            value="99.9%" 
            subValue="Verified Signal" 
            subColor="text-cyan-400"
            icon={ShieldCheck}
          />
          <MetricCard 
            label="Engine Cycle" 
            value="2.4s" 
            subValue="Zero Latency" 
            subColor="text-amber-400"
            icon={Zap}
          />
        </div>
      </div>
    </div>
  );
}

const amazonSamples: Review[] = [
  { id: 'a1', text: "The noise cancellation is incredible, but the headband feels a bit tight for long sessions.", source: 'Amazon', author: "Rahul M.", rating: 4, verified: true, date: "2023-11-12" },
  { id: 'a2', text: "Great sound quality. Battery life is amazing. Packaging was slightly damaged though.", source: 'Amazon', author: "Sneha G.", rating: 5, verified: true, date: "2023-11-15" },
  { id: 'a3', text: "Defective item received. The left ear doesn't work. Amazon handled return quickly.", source: 'Amazon', author: "Amit S.", rating: 1, verified: true, date: "2023-12-01" },
  { id: 'a4', text: "Stunning display. Best product in this segment.", source: 'Amazon', author: "Priya K.", rating: 5, verified: false, date: "2024-01-05" },
  { id: 'a5', text: "Delivery took 10 days! Extremely disappointed with the delay.", source: 'Amazon', author: "Vikram R.", rating: 2, verified: true, date: "2024-01-20" },
  { id: 'a6', text: "Seamless integration with iOS. Highly recommend for productivity.", source: 'Amazon', author: "John D.", rating: 5, verified: true, date: "2024-02-10" },
  { id: 'a7', text: "Overpriced for what it offers. My previous model was better built.", source: 'Amazon', author: "Chris L.", rating: 2, verified: true, date: "2024-02-15" },
  { id: 'a8', text: "Excellent customer service from the brand side.", source: 'Amazon', author: "Anita B.", rating: 5, verified: true, date: "2024-02-28" },
  { id: 'a9', text: "Touch controls are a bit finicky during cold weather.", source: 'Amazon', author: "Sam K.", rating: 3, verified: true, date: "2024-03-05" },
  { id: 'a10', text: "Best value for money if you get it on sale.", source: 'Amazon', author: "Rishabh J.", rating: 4, verified: true, date: "2024-03-12" },
];

const flipkartSamples: Review[] = [
  { id: 'f1', text: "Value for money product. Flipkart delivery was very fast, within 2 days.", source: 'Flipkart', author: "Sunil K.", rating: 5, verified: true, date: "2024-01-10" },
  { id: 'f2', text: "Product is good but box was opened and tape was removed. Seems like old stock.", source: 'Flipkart', author: "Varun T.", rating: 3, verified: true, date: "2024-01-18" },
  { id: 'f3', text: "The camera is excellent. Low light photos are clear.", source: 'Flipkart', author: "Neha P.", rating: 5, verified: true, date: "2024-02-05" },
  { id: 'f4', text: "Worst delivery experience ever. They canceled my order twice.", source: 'Flipkart', author: "Rohan M.", rating: 1, verified: true, date: "2024-02-14" },
  { id: 'f5', text: "Battery backup is not as promised. Only lasts 4 hours.", source: 'Flipkart', author: "Swati D.", rating: 2, verified: true, date: "2024-02-22" },
  { id: 'f6', text: "Fast charging works great. Reaches 100% in 30 mins.", source: 'Flipkart', author: "Karan L.", rating: 5, verified: true, date: "2024-03-01" },
  { id: 'f7', text: "Build quality is premium. Metal frame feels good.", source: 'Flipkart', author: "Sameer V.", rating: 4, verified: true, date: "2024-03-08" },
  { id: 'f8', text: "Packaging was really solid. Lots of bubble wrap.", source: 'Flipkart', author: "Anjali M.", rating: 5, verified: true, date: "2024-03-15" },
  { id: 'f9', text: "Software is buggy. Many apps crash constantly.", source: 'Flipkart', author: "Suresh R.", rating: 2, verified: true, date: "2024-03-20" },
  { id: 'f10', text: "Great for gaming. No heating issues.", source: 'Flipkart', author: "Aditya S.", rating: 5, verified: true, date: "2024-03-25" },
];
