import React, { useState, useEffect } from "react";
import { 
  BarChart3, 
  MessageSquare, 
  Search, 
  Settings, 
  LayoutDashboard, 
  TrendingUp, 
  LogOut,
  Sun,
  Moon,
  ChevronRight,
  Database,
  SearchCode,
  Globe,
  Check,
  Zap,
  MessageCircle
} from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { useLanguage } from "../contexts/LanguageContext";
import { Language } from "../lib/translations";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface DashboardLayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isAssistantOpen?: boolean;
}

export default function DashboardLayout({ children, activeTab, setActiveTab, isAssistantOpen = false }: DashboardLayoutProps) {
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [showLanguageMenu, setShowLanguageMenu] = useState(false);
  const { language, setLanguage, t } = useLanguage();

  const languages: { id: Language; label: string; flag: string }[] = [
    { id: 'en', label: 'English', flag: '🇺🇸' },
    { id: 'hi', label: 'हिन्दी', flag: '🇮🇳' },
    { id: 'es', label: 'Español', flag: '🇪🇸' },
    { id: 'fr', label: 'Français', flag: '🇫🇷' },
    { id: 'de', label: 'Deutsch', flag: '🇩🇪' },
  ];

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const navItems = [
    { id: 'dashboard', label: t('dashboard'), icon: LayoutDashboard },
    { id: 'impact', label: t('impactSimulator'), icon: Zap },
    { id: 'fiscal', label: t('fiscalAnalysis'), icon: BarChart3 },
    { id: 'assistant', label: 'AI Assistant', icon: MessageCircle },
    { id: 'import', label: t('import'), icon: Database },
    { id: 'experts', label: t('experts'), icon: SearchCode },
    { id: 'settings', label: t('settings'), icon: Settings },
  ];

  const isActive = (id: string) => {
    if (id === 'assistant') return isAssistantOpen;
    return activeTab === id;
  };

  return (
    <div className="min-h-screen bg-brand-bg dark:bg-[#020617] text-brand-text dark:text-slate-100 font-sans transition-colors duration-500 overflow-x-hidden">
      {/* Sidebar - Modern & Translucent */}
      <aside className="fixed left-0 top-0 h-screen w-[260px] bg-white/80 dark:bg-black/40 backdrop-blur-2xl border-r border-brand-border dark:border-white/5 flex flex-col z-50 print:hidden">
        <div className="p-8 pb-12">
          <div className="flex items-center gap-3 group">
            <div className="w-10 h-10 bg-brand-accent rounded-2xl flex items-center justify-center transform group-hover:rotate-12 transition-transform duration-300 shadow-xl shadow-blue-500/30">
              <TrendingUp className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="font-display font-black text-xl leading-tight tracking-tight dark:text-white">ReviewFix <span className="text-brand-accent">AI</span></h1>
              <p className="text-[10px] font-black text-brand-accent tracking-[.2em] uppercase opacity-60">Engine v2.4</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-5 py-4 rounded-2xl transition-all duration-300 group relative font-display",
                isActive(item.id) 
                  ? "bg-brand-accent text-white font-bold shadow-lg shadow-blue-500/30 translate-x-1" 
                  : "text-brand-text-muted hover:bg-black/5 dark:hover:bg-white/5 hover:text-brand-text dark:hover:text-white"
              )}
            >
              <item.icon className={cn("w-5 h-5", isActive(item.id) ? "text-white" : "opacity-40 group-hover:opacity-100 transition-opacity")} />
              <span className="text-sm tracking-tight">{item.label}</span>
              {isActive(item.id) && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-white rounded-full ml-1" />
              )}
            </button>
          ))}
        </nav>

        <div className="p-8 space-y-6">
          <div className="bg-brand-accent/5 dark:bg-white/5 p-5 rounded-3xl border border-brand-accent/20 border-dashed text-center">
             <h4 className="text-[10px] font-black uppercase tracking-widest text-brand-accent mb-3">System Hub</h4>
             <button 
               onClick={() => setActiveTab('import')}
               className="w-full bg-brand-text dark:bg-white text-white dark:text-black py-3 rounded-2xl text-[10px] font-black uppercase tracking-tighter hover:opacity-90 transition-all shadow-xl"
             >
               {t('analyzeReviews')}
             </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="ml-[260px] p-10 min-h-screen print:ml-0 print:p-0">
        {/* Sleek Top Hero Bar */}
        <header className="flex justify-between items-center mb-12 bg-white/40 dark:bg-slate-900/20 backdrop-blur-md p-6 rounded-[2.5rem] border border-white/40 dark:border-white/5 shadow-2xl relative overflow-hidden print:hidden">
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-blue-500/5 to-cyan-500/5 opacity-50" />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-1">
              <h1 className="font-display text-3xl font-black tracking-tight text-brand-text dark:text-white">
                {activeTab === 'dashboard' ? t('dashboard') : navItems.find(i => i.id === activeTab)?.label}
              </h1>
              <div className="px-3 py-1 bg-emerald-500/10 rounded-full border border-emerald-500/20 text-[10px] font-black text-emerald-500 uppercase tracking-widest">
                Protected by DecipherOS
              </div>
            </div>
            <p className="text-sm text-brand-text-muted font-medium opacity-70">
              ReviewFix AI: Actionable Insights from Customer Voices
            </p>
          </div>
          
          <div className="flex items-center gap-4 relative z-10">
              <button 
                onClick={() => setIsDarkMode(!isDarkMode)}
                className="glass w-12 h-12 rounded-full flex items-center justify-center transition-all hover:scale-110 active:scale-95 text-brand-accent shadow-lg shadow-blue-500/10"
                title={isDarkMode ? t('lightVision') : t('nightVision')}
              >
                {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>

              <div className="relative">
                <button 
                  onClick={() => setShowLanguageMenu(!showLanguageMenu)}
                  className="flex items-center gap-2 glass px-4 py-3 rounded-full text-xs font-bold transition-all hover:bg-white/10"
                >
                  <Globe className="w-4 h-4 text-brand-accent" />
                  <span className="uppercase tracking-widest opacity-80">{languages.find(l => l.id === language)?.label}</span>
                </button>

                {showLanguageMenu && (
                  <div className="absolute top-full right-0 mt-4 w-48 glass-card border border-white/10 rounded-3xl p-2 z-[100] animate-in zoom-in-95 duration-200 shadow-2xl">
                    {languages.map((lang) => (
                      <button
                        key={lang.id}
                        onClick={() => {
                          setLanguage(lang.id);
                          setShowLanguageMenu(false);
                        }}
                        className={cn(
                          "w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-bold transition-all",
                          language === lang.id ? "bg-brand-accent text-white" : "hover:bg-white/10 dark:text-white"
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <span>{lang.flag}</span>
                          <span>{lang.label}</span>
                        </div>
                        {language === lang.id && <Check className="w-3 h-3" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>

             <div className="flex items-center gap-3 glass px-6 py-3 rounded-full text-xs font-bold tracking-tighter transition-all hover:scale-105 cursor-default group">
                <div className="relative">
                  <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
                  <div className="absolute top-0 left-0 w-3 h-3 rounded-full bg-emerald-400 blur-sm animate-ping" />
                </div>
                <span className="text-brand-text dark:text-white uppercase tracking-widest opacity-80 group-hover:opacity-100">{t('liveEngine')}</span>
             </div>
             <button 
               onClick={() => window.print()}
               className="px-8 py-3 bg-brand-text dark:bg-white text-white dark:text-black rounded-full text-xs font-black uppercase tracking-widest shadow-2xl shadow-blue-500/20 hover:scale-105 active:scale-95 transition-all"
             >
                {t('exportInsights')}
             </button>
          </div>
        </header>

        <section className="animate-in fade-in slide-in-from-bottom-8 duration-700 max-w-[1400px] mx-auto">
          {children}
        </section>
      </main>
    </div>
  );
}
