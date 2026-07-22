"use client";

import React from "react";
import {
  Banknote,
  Globe,
  Smartphone,
  CreditCard,
  FileText,
  Loader2,
  Inbox,
} from "lucide-react";
import { formatFinanceCurrency } from "@/lib/finance-utils";

export const PAYMENT_ICONS = {
  CASH: Banknote,
  UPI: Smartphone,
  ONLINE: Globe,
  CARD: CreditCard,
  CHEQUE: FileText,
};

export function FinanceLoading() {
  return (
    <div className="space-y-6 w-full animate-pulse">
      {/* Top metrics skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex items-center justify-between gap-3 overflow-hidden">
             <div className="flex items-center gap-3">
               <div className="w-12 h-12 rounded-full bg-slate-200 shrink-0"></div>
               <div>
                 <div className="h-2.5 bg-slate-200 rounded w-20 mb-2"></div>
                 <div className="h-6 bg-slate-200 rounded w-28"></div>
                 <div className="h-2 bg-slate-200 rounded w-32 mt-2"></div>
               </div>
             </div>
             <div className="w-16 h-8 bg-slate-100 rounded-md shrink-0"></div>
          </div>
        ))}
      </div>

      {/* Main content skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Large area */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm h-[380px] p-5 flex flex-col">
          <div className="h-4 bg-slate-200 rounded w-48 mb-6"></div>
          <div className="flex-1 bg-slate-50 rounded-xl"></div>
        </div>
        
        {/* Smaller side area */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm h-[380px] p-5 flex flex-col">
          <div className="h-4 bg-slate-200 rounded w-40 mb-6"></div>
          <div className="flex items-center justify-center flex-1">
             <div className="w-48 h-48 rounded-full border-[20px] border-slate-100"></div>
          </div>
        </div>
      </div>
      
      {/* Bottom row skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {[1, 2].map((i) => (
          <div key={i} className="bg-white rounded-2xl border border-slate-100 shadow-sm h-[280px] p-5 flex flex-col">
            <div className="h-4 bg-slate-200 rounded w-36 mb-6"></div>
            <div className="space-y-5">
              {[1, 2, 3, 4].map((j) => (
                <div key={j} className="flex items-center justify-between">
                   <div className="flex items-center gap-3">
                     <div className="w-8 h-8 rounded-lg bg-slate-100"></div>
                     <div>
                       <div className="h-3 bg-slate-200 rounded w-24 mb-1.5"></div>
                       <div className="h-2 bg-slate-200 rounded w-16"></div>
                     </div>
                   </div>
                   <div className="text-right">
                     <div className="h-3.5 bg-slate-200 rounded w-20 mb-1.5 ml-auto"></div>
                     <div className="h-2 bg-slate-200 rounded w-10 ml-auto"></div>
                   </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function FinanceMetricCard({ icon: Icon, label, value, subtext, colorClass, iconBg, accentBorder }) {
  return (
    <div className={`bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex flex-col gap-3 ${accentBorder || ""}`}>
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${iconBg}`}>
        <Icon size={21} className={colorClass} />
      </div>
      <div>
        <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">{label}</p>
        <p className={`text-2xl font-bold mt-1.5 ${colorClass}`}>{value}</p>
        {subtext && <p className="text-xs text-slate-400 mt-1.5">{subtext}</p>}
      </div>
    </div>
  );
}

export function IncomeMetricCard({ icon: Icon, label, value, subtext, colorClass, iconBg, bgTintClass, badge, miniChart }) {
  return (
    <div className={`${bgTintClass || "bg-white border border-slate-100"} rounded-2xl shadow-sm p-4 flex items-center justify-between gap-3 overflow-hidden`}>
      <div className="flex items-center gap-3">
        <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${iconBg}`}>
          <Icon size={22} className={colorClass} strokeWidth={2.5} />
        </div>
        <div>
          <p className="text-[11px] font-medium text-slate-500 mb-0.5">{label}</p>
          <p className="text-xl font-bold text-slate-900 leading-tight">{value}</p>
          {subtext && <p className="text-[10px] text-slate-400 mt-1">{subtext}</p>}
        </div>
      </div>
      <div className="shrink-0 flex items-center justify-end">
        {badge && (
          <span className="inline-flex items-center px-2 py-1 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-700">
            {badge}
          </span>
        )}
        {miniChart && (
          <div className={`w-16 h-8 ${colorClass}`}>
            <svg viewBox="0 0 100 30" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full opacity-60">
              <path d="M0,20 Q10,5 20,25 T40,10 T60,20 T80,5 T100,15" />
            </svg>
          </div>
        )}
      </div>
    </div>
  );
}

export function ExpenseMetricCard({ icon: Icon, label, value, subtext, colorClass, bgTintClass, badge, badgeColorClass }) {
  return (
    <div className={`rounded-2xl shadow-sm p-4 flex items-center justify-between gap-3 ${bgTintClass}`}>
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 bg-white/70 shadow-sm">
          <Icon size={22} className={colorClass} strokeWidth={2.5} />
        </div>
        <div>
          <p className="text-[11px] font-semibold text-slate-700 mb-0.5">{label}</p>
          <p className={`text-xl font-bold leading-tight ${colorClass}`}>{value}</p>
          {subtext && <p className="text-[10px] font-medium text-slate-500 mt-1">{subtext}</p>}
        </div>
      </div>
      <div className="shrink-0 flex flex-col items-end justify-center gap-1.5">
        {badge && (
          <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-white/70 ${badgeColorClass || colorClass}`}>
            {badge}
          </span>
        )}
        <span className={`text-[9px] font-semibold ${colorClass}`}>vs Last Month</span>
      </div>
    </div>
  );
}

export function FinanceSectionCard({ title, subtitle, action, children, className = "" }) {
  return (
    <div className={`bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden ${className}`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-5 pt-5 pb-4 border-b border-slate-50">
        <div>
          <h3 className="text-base font-semibold text-slate-900">{title}</h3>
          {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
        </div>
        <div className="w-full sm:w-auto overflow-x-auto sm:overflow-visible pb-1 sm:pb-0 scrollbar-hide">
            {action}
        </div>
      </div>
      <div className="p-5">{children}</div>
    </div>
  );
}

export function FinanceEmptyState({ icon: Icon = Inbox, title, description }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center mb-3">
        <Icon size={22} className="text-slate-300" />
      </div>
      <p className="text-sm font-medium text-slate-500">{title}</p>
      {description && <p className="text-xs text-slate-400 mt-1 max-w-xs">{description}</p>}
    </div>
  );
}

export function PaymentModeBadge({ mode, size = "sm" }) {
  const Icon = PAYMENT_ICONS[mode] || Banknote;
  const colors = {
    CASH: "bg-emerald-50 text-emerald-700 border-emerald-100",
    UPI: "bg-violet-50 text-violet-700 border-violet-100",
    ONLINE: "bg-blue-50 text-blue-700 border-blue-100",
    CARD: "bg-amber-50 text-amber-700 border-amber-100",
    CHEQUE: "bg-slate-50 text-slate-600 border-slate-100",
  };
  const cls = colors[mode] || colors.CASH;
  const pad = size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs";

  return (
    <span className={`inline-flex items-center gap-1 font-semibold rounded-md border ${cls} ${pad}`}>
      <Icon size={size === "sm" ? 11 : 13} />
      {mode}
    </span>
  );
}

export function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-lg p-3 text-xs min-w-[140px]">
      <p className="font-semibold text-slate-700 mb-2 pb-1.5 border-b border-slate-100">{label}</p>
      {payload.map((entry) => (
        <div key={entry.name} className="flex items-center justify-between gap-4 mb-1">
          <span className="flex items-center gap-1.5 text-slate-500">
            <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: entry.color || entry.stroke }} />
            {entry.name}
          </span>
          <span className="font-semibold text-slate-800">{formatFinanceCurrency(entry.value)}</span>
        </div>
      ))}
    </div>
  );
}

export function CategoryBadge({ name }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-100 px-2.5 py-1 rounded-lg">
      <span className="w-1.5 h-1.5 rounded-full bg-violet-500 shrink-0" />
      {name}
    </span>
  );
}

export function ProgressBar({ percentage, color = "bg-violet-500" }) {
  const pct = Math.min(parseFloat(percentage) || 0, 100);
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
        <div className={`h-full rounded-full transition-all duration-500 ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-[11px] font-medium text-slate-400 w-9 text-right">{pct.toFixed(1)}%</span>
    </div>
  );
}

export function TabPageHeader({ title, description, periodLabel }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-1">
      <div>
        <h2 className="text-lg font-bold text-slate-900">{title}</h2>
        <p className="text-sm text-slate-500 mt-0.5">{description}</p>
      </div>
      {periodLabel && (
        <span className="self-start sm:self-auto text-xs font-medium text-violet-700 bg-violet-50 border border-violet-100 px-3 py-1.5 rounded-full">
          {periodLabel}
        </span>
      )}
    </div>
  );
}
