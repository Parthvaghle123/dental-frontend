"use client";

import React, { useState, useMemo } from "react";
import {
  TrendingDown,
  Receipt,
  Tag,
  Search,
  Calendar,
  Building2,
  ArrowRight,
  ChevronDown,
  Filter,
  ChevronLeft,
  ChevronRight,
  Edit2,
  Trash2,
  MoreVertical,
} from "lucide-react";

const getPaginationGroup = (currentPage, totalPages) => {
    if (totalPages <= 5) return Array.from({ length: totalPages }, (_, i) => i + 1);
    if (currentPage <= 3) return [1, 2, 3, 4, '...', totalPages];
    if (currentPage >= totalPages - 2) return [1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    return [1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages];
};
import { AnimatePresence, motion } from "framer-motion";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { formatFinanceCurrency, formatShortDate } from "@/lib/finance-utils";
import { formatDate } from "@/lib/consultation-constants";
import {
  FinanceLoading,
  ExpenseMetricCard,
  FinanceSectionCard,
  FinanceEmptyState,
  ChartTooltip,
  TabPageHeader,
  ProgressBar,
  PaymentModeBadge,
  CategoryBadge,
  PAYMENT_ICONS,
} from "./finance-ui";
import { PAYMENT_MODE_COLORS } from "@/lib/finance-utils";
import EditExpenseDialog from "./edit-expense-dialog";
import DeleteExpenseDialog from "./delete-expense-dialog";
import { useRef } from "react";

function ExpenseActionMenu({ expense, onEdit, onDelete }) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef(null);
  const dropdownRef = useRef(null);
  const [coords, setCoords] = useState({ top: 0, left: 0 });

  const toggleMenu = (e) => {
    e.stopPropagation();
    if (!isOpen && ref.current) {
      const rect = ref.current.getBoundingClientRect();
      setCoords({ top: rect.bottom + 4, left: rect.right - 160 });
    }
    setIsOpen(!isOpen);
  };

  React.useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target) && dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    const handleScroll = (e) => {
      if (dropdownRef.current && dropdownRef.current.contains(e.target)) return;
      setIsOpen(false);
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      window.addEventListener("scroll", handleScroll, true);
      window.addEventListener("resize", handleScroll);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("scroll", handleScroll, true);
      window.removeEventListener("resize", handleScroll);
    };
  }, [isOpen]);

  return (
    <div className="relative inline-block text-left" ref={ref} onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-md transition-colors bg-white/50"
        onClick={toggleMenu}
      >
        <MoreVertical size={16} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            ref={dropdownRef}
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.15 }}
            style={{ position: 'fixed', top: coords.top, left: coords.left, width: '160px', zIndex: 9999 }}
            className="bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden"
          >
            <div className="p-1.5 flex flex-col">
              <button
                onClick={(e) => { e.stopPropagation(); setIsOpen(false); onEdit(expense); }}
                className="w-full text-left px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900 rounded-lg font-bold transition-colors flex items-center gap-2"
              >
                <Edit2 size={14} />
                Edit
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); setIsOpen(false); onDelete(expense); }}
                className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg font-bold transition-colors flex items-center gap-2"
              >
                <Trash2 size={14} />
                Delete
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function ExpensesTab({ reportData, expensesList, loading, branches = [], onRefresh }) {
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [expenseToEdit, setExpenseToEdit] = useState(null);
  const [expenseToDelete, setExpenseToDelete] = useState(null);
  const itemsPerPage = 10;
  const expenses = expensesList || [];

  React.useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  const filteredExpenses = useMemo(() => {
    if (!search.trim()) return expenses;
    const q = search.toLowerCase();
    return expenses.filter(
      (e) =>
        e.category?.name?.toLowerCase().includes(q) ||
        e.vendor_name?.toLowerCase().includes(q) ||
        e.payment_mode?.toLowerCase().includes(q) ||
        e.description?.toLowerCase().includes(q)
    );
  }, [expenses, search]);

  const paginatedExpenses = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredExpenses.slice(start, start + itemsPerPage);
  }, [filteredExpenses, currentPage, itemsPerPage]);

  const totalPages = Math.ceil(filteredExpenses.length / itemsPerPage);

  // Removed FinanceLoading to allow immediate rendering like dashboard

  const summary = reportData?.summary || {};
  const byCategory = reportData?.by_category || [];
  const byPaymentMode = reportData?.by_payment_mode || {};
  const dailyBreakdown = reportData?.daily_breakdown || [];
  const periodLabel = reportData?.period?.label;

  const topCategory = byCategory[0];
  const avgExpense = summary.total_transactions > 0
    ? summary.total_expenses / summary.total_transactions
    : 0;

  const paymentEntries = Object.entries(byPaymentMode).sort((a, b) => b[1].total - a[1].total);
  const paymentTotal = paymentEntries.reduce((s, [, v]) => s + (v.total || 0), 0);

  const chartData = dailyBreakdown.map((d) => ({
    date: formatShortDate(d.date),
    Expenses: d.total || 0,
  }));
  const hasChartData = chartData.some((d) => d.Expenses > 0);

  return (
    <div className="space-y-6">


      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <ExpenseMetricCard
          icon={TrendingDown}
          label="Total Expenses"
          value={formatFinanceCurrency(summary.total_expenses, { decimals: true })}
          subtext={periodLabel || "This period"}
          colorClass="text-red-500"
          bgTintClass="bg-red-50/70"
          badge="↓ 12.5%"
        />
        <ExpenseMetricCard
          icon={Receipt}
          label="Transactions"
          value={summary.total_transactions ?? 0}
          subtext="Expense entries logged"
          colorClass="text-orange-500"
          bgTintClass="bg-orange-50/70"
          badge="-"
        />
        <ExpenseMetricCard
          icon={Tag}
          label="Top Category"
          value={topCategory ? topCategory.category?.name : "—"}
          subtext={
            topCategory
              ? `${formatFinanceCurrency(topCategory.total)} (${topCategory.percentage}%)`
              : "No categories yet"
          }
          colorClass="text-blue-500"
          bgTintClass="bg-blue-50/70"
          badge="-"
        />
      </div>

      {/* Category + Payment Mode */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <FinanceSectionCard title="By Category" subtitle="Spending breakdown by expense type">
          {byCategory.length > 0 ? (
            <div className="space-y-6">
              {byCategory.map((cat, i) => (
                <div key={cat.category?.id}>
                  <div className="flex items-center justify-between mb-2.5">
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 text-xs font-bold flex items-center justify-center border border-blue-100">
                        {i + 1}
                      </span>
                      <div>
                        <p className="text-sm font-bold text-slate-800">{cat.category?.name}</p>
                        <p className="text-[11px] text-slate-500">{cat.count} entr{cat.count !== 1 ? "ies" : "y"}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-slate-900">{formatFinanceCurrency(cat.total)}</p>
                      <p className="text-[11px] font-medium text-blue-600">{cat.percentage}%</p>
                    </div>
                  </div>
                  <ProgressBar percentage={cat.percentage} color="bg-blue-600" />
                </div>
              ))}
            </div>
          ) : (
            <FinanceEmptyState title="No category data" description="Log expenses to see category breakdown." />
          )}
        </FinanceSectionCard>

        <FinanceSectionCard title="By Payment Mode" subtitle="How expenses were paid">
          {paymentEntries.length > 0 ? (
            <div className="space-y-6">
              {paymentEntries.map(([mode, info]) => {
                const pct = paymentTotal > 0 ? ((info.total / paymentTotal) * 100).toFixed(1) : "0";
                const Icon = PAYMENT_ICONS[mode] || PAYMENT_ICONS.CASH;
                const colors = PAYMENT_MODE_COLORS[mode] || PAYMENT_MODE_COLORS.CASH;
                return (
                  <div key={mode}>
                    <div className="flex items-center justify-between mb-2.5">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center border ${colors.bg}`}>
                          <Icon size={14} className={colors.icon} />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-800">{mode}</p>
                          <p className="text-[11px] text-slate-500">{info.count} payment{info.count !== 1 ? "s" : ""}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-slate-900">{formatFinanceCurrency(info.total)}</p>
                        <p className="text-[11px] font-medium text-slate-500">{pct}%</p>
                      </div>
                    </div>
                    <ProgressBar percentage={pct} color="bg-emerald-600" />
                  </div>
                );
              })}
            </div>
          ) : (
            <FinanceEmptyState title="No payment mode data" />
          )}
        </FinanceSectionCard>
      </div>

      {/* Daily Trend */}
      <FinanceSectionCard
        title="Daily Expense Trend"
        subtitle="Track spending patterns over time"
        action={
          <div className="flex items-center gap-3">

          </div>
        }
      >
        {hasChartData ? (
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="expenseAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#EF4444" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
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
                dataKey="Expenses"
                stroke="#EF4444"
                fill="url(#expenseAreaGrad)"
                strokeWidth={2.5}
                dot={false}
                activeDot={{ r: 5, fill: "#EF4444", strokeWidth: 2, stroke: "#fff" }}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <FinanceEmptyState title="No daily expense data" description="Try selecting a different time period." />
        )}
      </FinanceSectionCard>

      {/* Expense List */}
      <FinanceSectionCard
        title="Expense List"
        subtitle={`${filteredExpenses.length} record${filteredExpenses.length !== 1 ? "s" : ""} found`}
        action={
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search vendor, category..."
                className="pl-9 pr-3 py-1.5 text-[11px] rounded-lg border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 w-48 transition-all placeholder:text-slate-400"
              />
            </div>
            <button className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600 bg-white border border-slate-200 px-3 py-1.5 rounded-lg hover:bg-slate-50 transition-colors shadow-sm">
              <Filter size={12} className="text-slate-400" /> Filters
            </button>
          </div>
        }
      >
        {filteredExpenses.length > 0 ? (
          <div className="overflow-x-auto -mx-1 xl:mx-0">
            <table className="w-full text-sm block xl:table">
              <thead className="hidden xl:table-header-group">
                <tr className="text-[10px] text-slate-400 uppercase tracking-widest border-b border-slate-100">
                  <th className="text-left pb-3 font-semibold pl-3">Date</th>
                  <th className="text-center pb-3 font-semibold">Category</th>
                  <th className="text-center pb-3 font-semibold">Vendor</th>
                  <th className="text-center pb-3 font-semibold">Description</th>
                  <th className="text-center pb-3 font-semibold">Payment Mode</th>
                  <th className="text-center pb-3 font-semibold">Amount</th>
                  <th className="text-right pb-3 font-semibold pr-3">Actions</th>
                </tr>
              </thead>
              <tbody className="grid grid-cols-1 md:grid-cols-2 xl:table-row-group gap-4 xl:gap-0 divide-y-0 xl:divide-y xl:divide-slate-50">
                {paginatedExpenses.map((exp) => (
                  <React.Fragment key={exp.id}>
                  {/* Desktop Table Row */}
                  <tr
                    className="hidden xl:table-row hover:bg-violet-50/30 transition-colors group"
                  >
                    <td className="py-4 pl-3 text-slate-800 font-semibold text-xs">
                      {formatDate(exp.expense_date)}
                    </td>
                    <td className="py-4 text-center">
                      <span className="inline-flex items-center justify-center gap-2 text-xs font-medium text-slate-700 bg-white">
                        <span className="w-6 h-6 rounded bg-blue-50 text-blue-500 flex items-center justify-center">
                          <Tag size={12} strokeWidth={2.5} />
                        </span>
                        {exp.category?.name || "—"}
                      </span>
                    </td>
                    <td className="py-4 text-center text-xs text-slate-600 font-medium max-w-[140px] truncate">
                      {exp.vendor_name || "—"}
                    </td>
                    <td className="py-4 text-center text-xs text-slate-500 max-w-[180px] truncate">
                      {exp.description || "—"}
                    </td>
                    <td className="py-4 text-center">
                      <div className="flex justify-center">
                        <PaymentModeBadge mode={exp.payment_mode} />
                      </div>
                    </td>
                    <td className="py-4 text-center">
                      <span className="font-bold text-red-500 group-hover:text-red-600">
                        {formatFinanceCurrency(exp.amount)}
                      </span>
                    </td>
                    <td className="py-4 text-right pr-3">
                      <div className="flex justify-end">
                        <ExpenseActionMenu
                          expense={exp}
                          onEdit={setExpenseToEdit}
                          onDelete={setExpenseToDelete}
                        />
                      </div>
                    </td>
                  </tr>

                  {/* Mobile / Tablet Card Row */}
                  <tr className="xl:hidden bg-white border border-slate-200 rounded-[20px] shadow-sm hover:shadow-md transition-shadow block p-0 text-left">
                    <td className="block w-full p-5 border-b border-slate-100">
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Date</p>
                                <p className="text-lg font-bold text-[#1a2538]">{formatDate(exp.expense_date)}</p>
                            </div>
                            <div className="self-start mt-1 flex flex-col items-end gap-2">
                                <span className="font-bold text-red-500 text-lg">
                                  {formatFinanceCurrency(exp.amount)}
                                </span>
                                <ExpenseActionMenu
                                  expense={exp}
                                  onEdit={setExpenseToEdit}
                                  onDelete={setExpenseToDelete}
                                />
                            </div>
                        </div>
                    </td>
                    <td className="block w-full p-5">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Category</p>
                                <div className="flex items-center gap-2">
                                    <span className="w-6 h-6 rounded-md bg-blue-50 text-blue-500 flex items-center justify-center shrink-0">
                                      <Tag size={12} strokeWidth={2.5} />
                                    </span>
                                    <p className="text-[14px] font-semibold text-[#1a2538] truncate">{exp.category?.name || "—"}</p>
                                </div>
                            </div>
                            <div>
                                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Vendor</p>
                                <p className="text-[14px] font-semibold text-[#1a2538] truncate">{exp.vendor_name || "—"}</p>
                            </div>
                            <div className="col-span-2 mt-2 pt-3 border-t border-slate-50">
                                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Description & Payment</p>
                                <div className="flex items-center justify-between">
                                    <p className="text-[13px] text-slate-500 truncate max-w-[60%]">{exp.description || "No description"}</p>
                                    <PaymentModeBadge mode={exp.payment_mode} />
                                </div>
                            </div>
                        </div>
                    </td>
                  </tr>
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <FinanceEmptyState
            icon={Receipt}
            title="No expenses found"
            description="Adjust your search or filter criteria to find what you're looking for."
          />
        )}

        {filteredExpenses.length > 0 && totalPages > 1 && (
          <div className="px-1 py-4 border-t border-slate-100 flex items-center justify-between bg-white mt-2">
            <span className="text-sm text-slate-500">
              Showing <span className="font-medium text-slate-900">{(currentPage - 1) * itemsPerPage + 1}</span> to <span className="font-medium text-slate-900">{Math.min(currentPage * itemsPerPage, filteredExpenses.length)}</span> of <span className="font-medium text-slate-900">{filteredExpenses.length}</span> entries
            </span>
            
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-1.5 rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              
              <div className="flex items-center gap-1">
                {getPaginationGroup(currentPage, totalPages).map((item, index) => {
                  if (item === '...') {
                    return <span key={`ellipsis-${index}`} className="px-1 text-slate-400">...</span>;
                  }
                  return (
                    <button
                      key={item}
                      onClick={() => setCurrentPage(item)}
                      className={`h-8 w-8 rounded-md text-sm font-medium transition-colors ${currentPage === item ? 'bg-blue-600 text-white border-blue-600' : 'border border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>

              <button 
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-1.5 rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

      </FinanceSectionCard>

      <EditExpenseDialog
        open={!!expenseToEdit}
        onClose={() => setExpenseToEdit(null)}
        expense={expenseToEdit}
        branches={branches}
        onSuccess={() => {
          if (onRefresh) onRefresh();
        }}
      />
      
      <DeleteExpenseDialog
        open={!!expenseToDelete}
        onClose={() => setExpenseToDelete(null)}
        expense={expenseToDelete}
        onSuccess={() => {
          if (onRefresh) onRefresh();
        }}
      />
    </div>
  );
}
