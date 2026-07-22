"use client";

import React from "react";
import {
  TrendingUp,
  Receipt,
  IndianRupee,
  Building2,
  ChevronDown,
  Banknote,
  ArrowRight,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  formatFinanceCurrency,
  formatShortDate,
  PAYMENT_MODE_COLORS,
} from "@/lib/finance-utils";
import {
  FinanceLoading,
  IncomeMetricCard,
  FinanceSectionCard,
  FinanceEmptyState,
  ChartTooltip,
  TabPageHeader,
  ProgressBar,
  PAYMENT_ICONS,
} from "./finance-ui";

const DONUT_COLORS = ["#10B981", "#3B82F6", "#8B5CF6", "#F97316", "#EC4899", "#06B6D4"];

export default function IncomeTab({ data, loading, isOwner }) {
  // Removed FinanceLoading to allow immediate rendering like dashboard

  const summary = data?.summary || {};
  const byPaymentMode = data?.by_payment_mode || {};
  const byBranch = data?.by_branch || [];
  const dailyBreakdown = data?.daily_breakdown || [];
  const periodLabel = data?.period?.label;

  const paymentEntries = Object.entries(byPaymentMode).sort((a, b) => b[1].total - a[1].total);
  const paymentTotal = paymentEntries.reduce((s, [, v]) => s + (v.total || 0), 0);

  const donutData = paymentEntries.map(([mode, info], i) => ({
    name: mode,
    value: info.total,
    color: DONUT_COLORS[i % DONUT_COLORS.length],
  }));

  const chartData = dailyBreakdown.map((d) => ({
    date: formatShortDate(d.date),
    Income: d.total || 0,
    count: d.count || 0,
  }));

  const hasChartData = chartData.some((d) => d.Income > 0);

  return (
    <div className="space-y-6">


      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <IncomeMetricCard
          icon={TrendingUp}
          label="Total Income"
          value={formatFinanceCurrency(summary.total_income, { decimals: true })}
          subtext={`${summary.total_transactions || 0} transactions recorded`}
          colorClass="text-emerald-600"
          iconBg="bg-white/70"
          bgTintClass="bg-emerald-50/70"
          miniChart
        />
        <IncomeMetricCard
          icon={Receipt}
          label="Transactions"
          value={summary.total_transactions ?? 0}
          subtext="Payment records this period"
          colorClass="text-blue-600"
          iconBg="bg-white/70"
          bgTintClass="bg-blue-50/70"
          miniChart
        />
        <IncomeMetricCard
          icon={IndianRupee}
          label="Avg Per Transaction"
          value={formatFinanceCurrency(summary.average_per_transaction)}
          subtext="Average collection amount"
          colorClass="text-violet-600"
          iconBg="bg-white/70"
          bgTintClass="bg-violet-50/70"
          miniChart
        />
      </div>

      {/* Payment Mode + Donut */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-4">
        <FinanceSectionCard
          title="By Payment Mode"
          subtitle="Breakdown of collections by payment method"
          className="xl:col-span-3"
        >
          {paymentEntries.length > 0 ? (
            <div className="space-y-5">
              {paymentEntries.map(([mode, info]) => {
                const pct = paymentTotal > 0 ? ((info.total / paymentTotal) * 100).toFixed(1) : "0";
                const Icon = PAYMENT_ICONS[mode] || PAYMENT_ICONS.CASH;
                const colors = PAYMENT_MODE_COLORS[mode] || PAYMENT_MODE_COLORS.CASH;
                return (
                  <div key={mode} className="group">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${colors.bg} group-hover:scale-105 transition-transform`}>
                          <Icon size={16} className={colors.icon} />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-800">{mode}</p>
                          <p className="text-xs text-slate-400">{info.count} transaction{info.count !== 1 ? "s" : ""}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-slate-900">{formatFinanceCurrency(info.total)}</p>
                        <p className="text-xs text-emerald-600 font-medium">{pct}% of total</p>
                      </div>
                    </div>
                    <ProgressBar percentage={pct} color="bg-emerald-500" />
                  </div>
                );
              })}
            </div>
          ) : (
            <FinanceEmptyState title="No payment data" description="Income will appear here once payments are recorded." />
          )}
          {paymentEntries.length > 0 && (
            <div className="mt-5 flex justify-center">
              <span className="inline-flex items-center px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-[11px] font-bold border border-emerald-100">
                {((paymentEntries[0][1].total / paymentTotal) * 100).toFixed(1)}% collected via {paymentEntries[0][0]}
              </span>
            </div>
          )}
        </FinanceSectionCard>

        <FinanceSectionCard
          title="Payment Split"
          subtitle="Visual distribution"
          className="xl:col-span-2"
        >
          {donutData.length > 0 ? (
            <div>
              <div className="relative h-[180px] mb-4">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={donutData}
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={78}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {donutData.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v) => formatFinanceCurrency(v)} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest mb-0.5">Total Income</p>
                  <p className="text-lg font-bold text-slate-900 leading-tight">{formatFinanceCurrency(paymentTotal)}</p>
                </div>
              </div>
              <div className="space-y-2">
                {donutData.map((d) => {
                  const pct = paymentTotal > 0 ? ((d.value / paymentTotal) * 100).toFixed(1) : "0";
                  return (
                    <div key={d.name} className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2 text-slate-600">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: d.color }} />
                        {d.name}
                      </span>
                      <span className="font-semibold text-slate-700">{pct}%</span>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <FinanceEmptyState title="No data to display" />
          )}
          {donutData.length > 0 && (
            <div className="mt-5 flex justify-center">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-[11px] font-bold border border-emerald-100">
                <div className="w-3.5 h-3.5 rounded border border-emerald-300 flex items-center justify-center bg-white">
                  <Banknote size={8} className="text-emerald-600" />
                </div>
                All collections received via {donutData[0]?.name || "CASH"}
              </span>
            </div>
          )}
        </FinanceSectionCard>
      </div>

      {/* Branch + Daily Trend */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {isOwner && (
          <FinanceSectionCard
            title="By Branch"
            subtitle="Income performance across locations"
          >
            {byBranch.length > 0 ? (
              <div className="overflow-x-auto -mx-1">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-[11px] text-slate-400 uppercase tracking-wide">
                      <th className="text-left pb-3 font-semibold">Branch</th>
                      <th className="text-center pb-3 font-semibold">Transactions</th>
                      <th className="text-center pb-3 font-semibold">Total Income</th>
                    </tr>
                  </thead>
                  <tbody>
                    {byBranch.map((row) => (
                      <tr key={row.branch?.id} className="border-t border-slate-50 hover:bg-slate-50/60 transition-colors">
                        <td className="py-3">
                          <span className="flex items-center gap-2.5 font-medium text-slate-700">
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0 ring-2 ring-white"
                              style={{ backgroundColor: row.branch?.color_code || "#7C3AED" }}
                            />
                            {row.branch?.name}
                          </span>
                        </td>
                        <td className="py-3 text-center text-slate-500">{row.count}</td>
                        <td className="py-3 text-center font-bold text-emerald-600">
                          {formatFinanceCurrency(row.total)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <FinanceEmptyState icon={Building2} title="No branch data" />
            )}
          </FinanceSectionCard>
        )}

        <FinanceSectionCard
          title="Daily Income Trend"
          subtitle="Day-by-day collection pattern"
          className={!isOwner ? "xl:col-span-2" : ""}
    
        >
          {hasChartData ? (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="incomeAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 11, fill: "#94A3B8" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => (v >= 1000 ? `₹${(v / 1000).toFixed(0)}K` : `₹${v}`)}
                />
                <Tooltip content={<ChartTooltip />} />
                <Area
                  type="monotone"
                  dataKey="Income"
                  stroke="#10B981"
                  fill="url(#incomeAreaGrad)"
                  strokeWidth={2.5}
                  dot={false}
                  activeDot={{ r: 5, fill: "#10B981", strokeWidth: 2, stroke: "#fff" }}
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <FinanceEmptyState title="No daily data" description="Try selecting a different time period." />
          )}
        </FinanceSectionCard>
      </div>
    </div>
  );
}
