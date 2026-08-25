"use client";

import React, { useState, useEffect, useCallback } from "react";
import { ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import Cookies from "js-cookie";
import { apiFetch, decodeJwt } from "@/lib/api";
import { buildFinanceQuery } from "@/lib/finance-utils";
import FinanceFilters from "@/components/finance/finance-filters";
import FinanceOverview from "@/components/finance/finance-overview";
import IncomeTab from "@/components/finance/income-tab";
import ExpensesTab from "@/components/finance/expenses-tab";
import LogExpenseTab from "@/components/finance/log-expense-tab";
import { FinanceLoading } from "@/components/finance/finance-ui";
import { motion } from "framer-motion";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "income", label: "Income" },
  { id: "expenses", label: "Expenses" },
  { id: "pl", label: "P&L" },
  { id: "log", label: "Log Expense" },
];

export default function FinancePage() {
  const [activeTab, setActiveTab] = useState("overview");
  const [userRole, setUserRole] = useState(null);
  const [branches, setBranches] = useState([]);

  const [period, setPeriod] = useState("month");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [branchId, setBranchId] = useState("all");

  const [plData, setPlData] = useState(null);
  const [incomeData, setIncomeData] = useState(null);
  const [expenseReport, setExpenseReport] = useState(null);
  const [expensesList, setExpensesList] = useState([]);
  const [loading, setLoading] = useState(true);

  const isOwner = userRole === "OWNER";
  const isAuthorized = userRole === "OWNER" || userRole === "BRANCH_ADMIN";

  useEffect(() => {
    const token = Cookies.get("access_token");
    if (token) {
      const decoded = decodeJwt(token);
      if (decoded?.role) setUserRole(decoded.role);
    }
  }, []);

  useEffect(() => {
    const fetchBranches = async () => {
      try {
        const res = await apiFetch("/branches");
        if (res.ok) {
          const data = await res.json();
          setBranches(data.data || []);
        }
      } catch (err) {
        console.error("Failed to load branches:", err);
      }
    };
    fetchBranches();
  }, []);

  const queryParams = useCallback(
    () => buildFinanceQuery({ period, dateFrom, dateTo, branchId }),
    [period, dateFrom, dateTo, branchId]
  );

  const fetchReports = useCallback(async (isBackground = false) => {
    if (period === "custom" && (!dateFrom || !dateTo)) return;

    if (!isBackground) setLoading(true);
    const qs = queryParams();
    try {
      const [plRes, incomeRes, expenseReportRes, expensesRes] = await Promise.all([
        apiFetch(`/finance/reports/pl${qs}`, { skipCache: true }),
        apiFetch(`/finance/reports/income${qs}`, { skipCache: true }),
        apiFetch(`/finance/reports/expenses${qs}`, { skipCache: true }),
        apiFetch(`/finance/expenses${qs}`, { skipCache: true }),
      ]);

      if (plRes.ok) {
        const d = await plRes.json();
        setPlData(d.data);
      }
      if (incomeRes.ok) {
        const d = await incomeRes.json();
        setIncomeData(d.data);
      }
      if (expenseReportRes.ok) {
        const d = await expenseReportRes.json();
        setExpenseReport(d.data);
      }
      if (expensesRes.ok) {
        const d = await expensesRes.json();
        const payload = d.data;
        const records = Array.isArray(payload) 
          ? payload 
          : (payload?.records || payload?.expenses || payload?.data || payload?.items || []);
        setExpensesList(records);
      }
    } catch (err) {
      console.error("Failed to fetch finance data:", err);
      toast.error("Failed to load finance reports");
    } finally {
      setLoading(false);
    }
  }, [queryParams, period, dateFrom, dateTo]);

  useEffect(() => {
    let isMounted = true;
    if (isAuthorized) {
      fetchReports(false);

      const interval = setInterval(() => {
        if (isMounted) {
          fetchReports(true);
        }
      }, 10000); // 10 seconds polling

      return () => {
        isMounted = false;
        clearInterval(interval);
      };
    }
  }, [isAuthorized, fetchReports]);



  const handleNavigate = (tab) => {
    const target = tab === "pl" ? "overview" : tab;
    setActiveTab(target);
  };

  const handleExpenseLogged = () => {
    fetchReports();
    setActiveTab("expenses");
  };

  if (userRole === null) {
    return (
      <div className="pt-8">
        <FinanceLoading />
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <ShieldAlert size={48} className="text-amber-500 mb-4" />
        <h2 className="text-xl font-bold text-slate-900">Access Restricted</h2>
        <p className="text-slate-500 mt-2 max-w-sm">
          Finance reports are only available to clinic owners and branch administrators.
        </p>
      </div>
    );
  }

  const visibleTabs = TABS.filter((t) => t.id !== "pl");

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Finance Overview</h1>
          <p className="text-sm text-slate-500 mt-1">
            Monitor your clinic&apos;s financial health and performance
          </p>
        </div>
        <FinanceFilters
          period={period}
          setPeriod={setPeriod}
          dateFrom={dateFrom}
          setDateFrom={setDateFrom}
          dateTo={dateTo}
          setDateTo={setDateTo}
          branchId={branchId}
          setBranchId={setBranchId}
          branches={branches}
          isOwner={isOwner}
        />
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 pb-3 border-b border-slate-200 mb-6">
        {visibleTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`relative flex items-center gap-2 px-5 py-2.5 rounded-full text-[15px] font-bold transition-colors cursor-pointer shrink-0 border border-transparent ${
              activeTab === tab.id
                ? "text-blue-600"
                : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
            }`}
          >
            {activeTab === tab.id && (
              <motion.div
                layoutId="finance-tab-indicator"
                className="absolute inset-0 rounded-full bg-white border border-blue-600 shadow-sm"
                initial={false}
                transition={{ type: "spring", stiffness: 500, damping: 35 }}
              />
            )}
            <span className="relative z-10">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div key={activeTab} className="animate-fade-in-up">
        {activeTab === "overview" && (
          <FinanceOverview
            plData={plData}
            incomeData={incomeData}
            expenseData={expenseReport}
            loading={loading}
            isOwner={isOwner}
            onNavigate={handleNavigate}
          />
        )}

        {activeTab === "income" && (
          <IncomeTab data={incomeData} loading={loading} isOwner={isOwner} />
        )}

        {activeTab === "expenses" && (
          <ExpensesTab
            reportData={expenseReport}
            expensesList={expensesList}
            loading={loading}
            branches={branches}
            onRefresh={fetchReports}
          />
        )}

        {activeTab === "log" && (
          <LogExpenseTab branches={branches} onSuccess={handleExpenseLogged} />
        )}
      </div>
    </div>
  );
}
