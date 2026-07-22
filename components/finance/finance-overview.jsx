"use client";

import React from "react";
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  PieChart,
  ArrowRight,
  Banknote,
  Globe,
  Smartphone,
  CreditCard,
  FileText,
  Loader2,
} from "lucide-react";
import {
  Tooltip,
  ResponsiveContainer,
  PieChart as RechartsPie,
  Pie,
  Cell,
} from "recharts";
import { formatFinanceCurrency, PAYMENT_MODE_COLORS } from "@/lib/finance-utils";
import ProfitLossChart from "./profit-loss-chart";
import { IncomeMetricCard, FinanceLoading } from "./finance-ui";

const PAYMENT_ICONS = {
  CASH: Banknote,
  UPI: Smartphone,
  ONLINE: Globe,
  CARD: CreditCard,
  CHEQUE: FileText,
};



export default function FinanceOverview({
  plData,
  incomeData,
  expenseData,
  loading,
  isOwner,
  onNavigate,
}) {
  // Removed FinanceLoading to allow immediate rendering like dashboard

  const summary = plData?.summary || {};
  const trend = plData?.trend || [];
  const byBranch = plData?.by_branch || [];
  const byPaymentMode = incomeData?.by_payment_mode || {};

  const totalIncome = summary.total_income || 0;
  const totalExpenses = summary.total_expenses || 0;
  const netProfit = summary.net_profit || 0;
  const profitMargin = summary.profit_margin_percentage || "0";

  const incomeTransactions = incomeData?.summary?.total_transactions || 0;
  const expenseTransactions = expenseData?.summary?.total_transactions || 0;

  const hasTrendData = trend.some(
    (d) => (d.income || 0) > 0 || (d.expenses || 0) > 0 || (d.net_profit || 0) !== 0
  );

  const donutData = [
    { name: "Total Income", value: totalIncome, color: "#10B981" },
    { name: "Total Expenses", value: totalExpenses, color: "#EF4444" },
  ].filter((d) => d.value > 0);

  const incomePercent = totalIncome + totalExpenses > 0
    ? ((totalIncome / (totalIncome + totalExpenses)) * 100).toFixed(1)
    : "0";
  const expensePercent = totalIncome + totalExpenses > 0
    ? ((totalExpenses / (totalIncome + totalExpenses)) * 100).toFixed(1)
    : "0";

  const paymentEntries = Object.entries(byPaymentMode).sort((a, b) => b[1].total - a[1].total);
  const paymentTotal = paymentEntries.reduce((s, [, v]) => s + (v.total || 0), 0);

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <IncomeMetricCard
          icon={TrendingUp}
          label="Total Income"
          value={formatFinanceCurrency(totalIncome, { decimals: true })}
          subtext={`${incomeTransactions} Transactions`}
          colorClass="text-emerald-600"
          iconBg="bg-white/70"
          bgTintClass="bg-emerald-50/70"
        />
        <IncomeMetricCard
          icon={TrendingDown}
          label="Total Expenses"
          value={formatFinanceCurrency(totalExpenses, { decimals: true })}
          subtext={`${expenseTransactions} Transactions`}
          colorClass="text-red-500"
          iconBg="bg-white/70"
          bgTintClass="bg-red-50/70"
        />
        <IncomeMetricCard
          icon={Wallet}
          label="Net Profit"
          value={formatFinanceCurrency(netProfit, { decimals: true })}
          subtext={`Profit Margin ${profitMargin}%`}
          colorClass="text-blue-600"
          iconBg="bg-white/70"
          bgTintClass="bg-blue-50/70"
        />
        <IncomeMetricCard
          icon={PieChart}
          label="Net Profit Margin"
          value={`${profitMargin}%`}
          subtext="This Period"
          colorClass="text-violet-600"
          iconBg="bg-white/70"
          bgTintClass="bg-violet-50/70"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* P&L Trend Chart */}
        <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 pt-5 pb-0">
            <h3 className="text-base font-semibold text-slate-900">Profit & Loss Overview</h3>
          </div>
          <div className="px-3 pb-4 pt-2">
            {hasTrendData || trend.length > 0 ? (
              <ProfitLossChart trend={trend} />
            ) : (
              <div className="flex items-center justify-center h-[320px] text-slate-400 text-sm">
                No trend data for this period
              </div>
            )}
          </div>
        </div>

        {/* Donut Chart */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <h3 className="text-base font-semibold text-slate-900 mb-1">Income vs Expenses</h3>
          <p className="text-xs text-slate-400 mb-2">Distribution breakdown</p>
          {donutData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={200}>
                <RechartsPie>
                  <Pie
                    data={donutData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {donutData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => formatFinanceCurrency(v)} />
                </RechartsPie>
              </ResponsiveContainer>
              <div className="text-center -mt-2 mb-3">
                <p className="text-xs text-slate-400">Total</p>
                <p className="text-lg font-bold text-slate-900">{formatFinanceCurrency(totalIncome)}</p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-slate-600">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    Total Income
                  </span>
                  <span className="font-medium text-slate-800">
                    {formatFinanceCurrency(totalIncome)} ({incomePercent}%)
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-slate-600">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                    Total Expenses
                  </span>
                  <span className="font-medium text-slate-800">
                    {formatFinanceCurrency(totalExpenses)} ({expensePercent}%)
                  </span>
                </div>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-[260px] text-slate-400 text-sm">
              No data for this period
            </div>
          )}
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {/* By Branch */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <h3 className="text-base font-semibold text-slate-900 mb-4">By Branch</h3>
          {byBranch.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-xs text-slate-400 border-b border-slate-100">
                    <th className="text-left pb-2 font-medium">Branch</th>
                    <th className="text-center pb-2 font-medium">Income</th>
                    <th className="text-center pb-2 font-medium">Expenses</th>
                    <th className="text-center pb-2 font-medium">Net Profit</th>
                  </tr>
                </thead>
                <tbody>
                  {byBranch.slice(0, 5).map((row) => (
                    <tr key={row.branch?.id} className="border-b border-slate-50 last:border-0">
                      <td className="py-2.5">
                        <span className="flex items-center gap-2 font-medium text-slate-700">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: row.branch?.color_code || "#7C3AED" }}
                          />
                          {row.branch?.name}
                        </span>
                      </td>
                      <td className="py-2.5 text-center text-emerald-600 font-medium">
                        {formatFinanceCurrency(row.income)}
                      </td>
                      <td className="py-2.5 text-center text-red-500 font-medium">
                        {formatFinanceCurrency(row.expenses)}
                      </td>
                      <td className={`py-2.5 text-center font-semibold ${row.is_profitable ? "text-blue-600" : "text-red-500"}`}>
                        {formatFinanceCurrency(row.net_profit)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-slate-400 py-4 text-center">
              {isOwner ? "No branch data available" : "Branch breakdown available for owners only"}
            </p>
          )}

        </div>

        {/* By Payment Mode */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <h3 className="text-base font-semibold text-slate-900 mb-4">By Payment Mode (Income)</h3>
          {paymentEntries.length > 0 ? (
            <div className="space-y-3">
              {paymentEntries.map(([mode, data]) => {
                const Icon = PAYMENT_ICONS[mode] || Banknote;
                const colors = PAYMENT_MODE_COLORS[mode] || PAYMENT_MODE_COLORS.CASH;
                const pct = paymentTotal > 0 ? ((data.total / paymentTotal) * 100).toFixed(1) : "0";
                return (
                  <div key={mode} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${colors.bg}`}>
                        <Icon size={15} className={colors.icon} />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-700">{mode}</p>
                        <p className="text-xs text-slate-400">{data.count} transactions</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-slate-800">{formatFinanceCurrency(data.total)}</p>
                      <p className="text-xs text-slate-400">({pct}%)</p>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-slate-400 py-4 text-center">No payment data available</p>
          )}

        </div>
      </div>
    </div>
  );
}
