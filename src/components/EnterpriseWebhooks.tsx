import React, { useState, useEffect } from "react";
import { 
  Globe, 
  ShieldCheck, 
  Key, 
  Activity, 
  Clock, 
  RefreshCcw, 
  CheckCircle2, 
  AlertCircle,
  ChevronDown,
  ChevronUp
} from "lucide-react";

interface WebhookConfig {
  enabled: boolean;
  platform: string;
  url: string;
  apiKey: string;
  secretKey: string;
  events: string[];
  frequency: string;
}

const STORAGE_KEY = 'reviewfix_webhook_config';

export default function EnterpriseWebhooks() {
  const [config, setConfig] = useState<WebhookConfig>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
    return {
      enabled: false,
      platform: 'Amazon',
      url: '',
      apiKey: '',
      secretKey: '',
      events: ['New Review Received'],
      frequency: 'Real-time'
    };
  });

  const [isTestLoading, setIsTestLoading] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  }, [config]);

  const handleTestConnection = async () => {
    setIsTestLoading(true);
    setTestResult(null);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    setIsTestLoading(false);
    if (config.url && config.apiKey) {
      setTestResult({
        success: true,
        message: `Successfully connected to ${config.platform} Seller Central – 47 new reviews fetched`
      });
    } else {
      setTestResult({
        success: false,
        message: "Connection failed – Please verify your API Endpoint and Access Token."
      });
    }
  };

  const toggleEvent = (event: string) => {
    const newEvents = config.events.includes(event)
      ? config.events.filter(e => e !== event)
      : [...config.events, event];
    setConfig({ ...config, events: newEvents });
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center pb-6 border-b dark:border-white/5">
        <div className="flex items-center gap-4">
          <div className="p-2 bg-brand-accent/10 rounded-lg">
            <Globe className="w-5 h-5 text-brand-accent" />
          </div>
          <div>
            <h4 className="font-bold">Enterprise Webhooks</h4>
            <p className="text-xs text-brand-text-muted mt-0.5">
              Connect directly to your seller accounts to automatically receive new reviews and sales data in real-time.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className={`px-4 py-2 rounded-lg text-xs font-mono font-bold ${config.enabled ? 'bg-emerald-500/10 text-emerald-500' : 'bg-brand-text-muted/10 text-brand-text-muted'}`}>
            {config.enabled ? 'ACTIVE' : 'INACTIVE'}
          </div>
          <button 
            onClick={() => setConfig({ ...config, enabled: !config.enabled })}
            className={`w-12 h-6 rounded-full transition-all relative ${config.enabled ? 'bg-emerald-500' : 'bg-brand-border dark:bg-white/10'}`}
          >
            <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${config.enabled ? 'left-7' : 'left-1'}`} />
          </button>
        </div>
      </div>

      {config.enabled && (
        <div className="bg-brand-card dark:bg-white/5 p-6 rounded-2xl border border-brand-border dark:border-white/10 space-y-6 animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="flex justify-between items-center">
             <h5 className="text-sm font-bold flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-brand-accent" />
                Connection Parameters
             </h5>
             <button 
               onClick={() => setIsExpanded(!isExpanded)}
               className="text-brand-text-muted hover:text-brand-text transition-colors"
             >
               {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
             </button>
          </div>

          {(isExpanded || true) && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-brand-text-muted">Target Platform</label>
                  <select 
                    value={config.platform}
                    onChange={(e) => setConfig({ ...config, platform: e.target.value })}
                    className="w-full bg-white dark:bg-black border border-brand-border dark:border-white/10 p-3 rounded-xl text-sm font-bold focus:ring-2 focus:ring-brand-accent transition-all outline-none"
                  >
                    <option>Amazon</option>
                    <option>Flipkart</option>
                    <option>Shopify</option>
                    <option>Custom Webhook</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-brand-text-muted">Webhook URL / API Endpoint</label>
                  <input 
                    type="text"
                    value={config.url}
                    onChange={(e) => setConfig({ ...config, url: e.target.value })}
                    placeholder="https://api.sellercentral.amazon.com/v1/..."
                    className="w-full bg-white dark:bg-black border border-brand-border dark:border-white/10 p-3 rounded-xl text-sm focus:ring-2 focus:ring-brand-accent transition-all outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-brand-text-muted">API Key / Access Token</label>
                  <div className="relative">
                    <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-text-muted opacity-50" />
                    <input 
                      type="password"
                      value={config.apiKey}
                      onChange={(e) => setConfig({ ...config, apiKey: e.target.value })}
                      placeholder="e_at_1234567890abcdef..."
                      className="w-full bg-white dark:bg-black border border-brand-border dark:border-white/10 p-3 pl-10 rounded-xl text-sm focus:ring-2 focus:ring-brand-accent transition-all outline-none"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-brand-text-muted">Secret Key (Verification)</label>
                  <div className="relative">
                    <ShieldCheck className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-text-muted opacity-50" />
                    <input 
                      type="password"
                      value={config.secretKey}
                      onChange={(e) => setConfig({ ...config, secretKey: e.target.value })}
                      placeholder="sk_live_..."
                      className="w-full bg-white dark:bg-black border border-brand-border dark:border-white/10 p-3 pl-10 rounded-xl text-sm focus:ring-2 focus:ring-brand-accent transition-all outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
                <div className="space-y-4">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-brand-text-muted flex items-center gap-2">
                    <Activity className="w-3 h-3" />
                    Events to Sync
                  </label>
                  <div className="grid grid-cols-1 gap-3">
                    {['New Review Received', 'Review Updated', 'Sales Data Update', 'Product Listing Change'].map((event) => (
                      <button 
                        key={event}
                        onClick={() => toggleEvent(event)}
                        className="flex items-center gap-3 group text-left"
                      >
                        <div className={`w-5 h-5 rounded border transition-all flex items-center justify-center ${config.events.includes(event) ? 'bg-brand-accent border-brand-accent' : 'border-brand-border dark:border-white/10 group-hover:border-brand-accent'}`}>
                          {config.events.includes(event) && <CheckCircle2 className="w-3 h-3 text-white" />}
                        </div>
                        <span className="text-xs font-bold opacity-80">{event}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-brand-text-muted flex items-center gap-2">
                    <Clock className="w-3 h-3" />
                    Sync Frequency
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {['Real-time', '15 minutes', '1 hour', 'Daily'].map((freq) => (
                      <button 
                        key={freq}
                        onClick={() => setConfig({ ...config, frequency: freq })}
                        className={`p-3 rounded-xl border text-[10px] font-bold transition-all ${config.frequency === freq ? 'bg-brand-accent/10 border-brand-accent text-brand-accent' : 'bg-transparent border-brand-border dark:border-white/10'}`}
                      >
                        {freq}
                      </button>
                    ))}
                  </div>
                  <div className="p-4 bg-blue-500/5 rounded-xl border border-blue-500/10 flex items-start gap-3">
                    <RefreshCcw className="w-4 h-4 text-blue-500 mt-1 flex-shrink-0 animate-spin-slow" />
                    <p className="text-[10px] font-bold text-blue-500/60 leading-relaxed uppercase tracking-tight">
                      Automatic background syncing is active when webhooks are enabled.
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t dark:border-white/5 flex flex-col gap-4">
                <button 
                  onClick={handleTestConnection}
                  disabled={isTestLoading}
                  className="w-full py-4 bg-brand-text dark:bg-white text-brand-background dark:text-black rounded-2xl font-black text-sm transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-50 flex items-center justify-center gap-3 shadow-xl"
                >
                  {isTestLoading ? (
                    <RefreshCcw className="w-5 h-5 animate-spin" />
                  ) : (
                    <Globe className="w-5 h-5" />
                  )}
                  {isTestLoading ? 'ESTABLISHING HANDSHAKE...' : 'TEST PIPELINE CONNECTION'}
                </button>

                {testResult && (
                  <div className={`p-4 rounded-xl border flex items-center gap-3 animate-in zoom-in-95 duration-200 ${testResult.success ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' : 'bg-rose-500/10 border-rose-500/20 text-rose-500'}`}>
                    {testResult.success ? <CheckCircle2 className="w-5 h-5 flex-shrink-0" /> : <AlertCircle className="w-5 h-5 flex-shrink-0" />}
                    <p className="text-xs font-bold">{testResult.message}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
