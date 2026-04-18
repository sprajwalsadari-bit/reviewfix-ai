import React from "react";
import { LucideIcon } from "lucide-react";
import { cn } from "../../lib/utils";

interface MetricCardProps {
  label: string;
  value: string | number;
  subValue: string;
  subColor: string;
  icon?: LucideIcon;
  glowColor?: string;
  className?: string;
}

export function MetricCard({ 
  label, 
  value, 
  subValue, 
  subColor, 
  icon: Icon, 
  glowColor,
  className 
}: MetricCardProps) {
  return (
    <div className={cn("glass-card p-8 rounded-[2.5rem] relative overflow-hidden group", className)}>
      {glowColor && (
        <div 
          className="absolute bottom-0 right-0 w-32 h-32 blur-[50px] -mb-16 -mr-16 opacity-0 group-hover:opacity-100 transition-opacity duration-700"
          style={{ backgroundColor: glowColor }}
        />
      )}
      <div className="relative z-10">
        <div className="flex justify-between items-start mb-6">
          {Icon && (
            <div className="p-3 bg-white/5 rounded-2xl border border-white/5">
              <Icon className={cn("w-5 h-5", subColor)} />
            </div>
          )}
          <p className="text-[10px] font-black dark:text-white/40 uppercase tracking-[.25em]">{label}</p>
        </div>
        <div className="flex items-baseline gap-2 mb-2">
           <p className="text-4xl font-display font-black tracking-tighter dark:text-white group-hover:scale-105 transition-transform origin-left duration-500">{value}</p>
        </div>
        <div className="flex items-center gap-2">
           <div className={cn("w-1.5 h-1.5 rounded-full shadow-[0_0_8px_rgba(0,0,0,0.2)]", 
              subColor.includes('emerald') ? 'bg-emerald-500' : 
              subColor.includes('blue') ? 'bg-blue-500' : 
              subColor.includes('rose') ? 'bg-rose-500' : 
              subColor.includes('cyan') ? 'bg-cyan-500' : 'bg-gray-500'
           )} />
           <p className={cn("text-[10px] font-black uppercase tracking-widest", subColor)}>{subValue}</p>
        </div>
      </div>
    </div>
  );
}
