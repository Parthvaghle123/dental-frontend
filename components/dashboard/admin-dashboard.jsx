"use client";

import React, { useEffect, useState, useRef } from "react";
import {
  Building2,
  Users,
  Calendar,
  FileText,
  Layers,
  ClipboardList,
  TrendingUp,
  ArrowUpRight,
  Loader2,
  Building,
  DollarSign,
  ChevronDown,
  ArrowDownRight,
  TrendingDown,
  MoreHorizontal,
  ChevronRight,
  Activity,
  CalendarClock,
  CreditCard,
  RefreshCw,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  CartesianGrid,
} from "recharts";
import { apiFetch } from "@/lib/api";
import Link from "next/link";
import ProfitLossChart from "@/components/finance/profit-loss-chart";

function formatCurrency(val) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(val);
}

function generateSparklineData(value, seed = 1) {
  const points = 7;
  const base = Math.max(Number(value) || 0, 1);
  return Array.from({ length: points }, (_, i) => {
    const progress = i / (points - 1);
    const wave = Math.sin(i * seed * 0.9) * 0.12;
    const v = i === points - 1 ? base : Math.max(0, Math.round(base * (0.35 + progress * 0.55 + wave)));
    return { v };
  });
}

function MiniSparkline({ data, strokeColor, fillColor }) {
  return (
    <div className="hidden sm:block w-[72px] h-[36px] shrink-0">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 2, right: 2, left: 0, bottom: 2 }}>
          <Area
            type="monotone"
            dataKey="v"
            stroke={strokeColor}
            fill={fillColor}
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

function StatCard({ title, value, subtext, icon: Icon, iconBg, iconColor, sparkStroke, sparkFill, delay = "0ms" }) {
  const sparkData = generateSparklineData(value, title.length);
  return (
    <div
      className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-4 sm:p-5 flex items-center justify-between gap-3 animate-fade-in-up"
      style={{ animationFillMode: 'both', animationDelay: delay }}
    >
      <div className="flex items-center gap-3 sm:gap-4 min-w-0">
        <div className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full ${iconBg} flex items-center justify-center shrink-0`}>
          <Icon className={`h-5 w-5 sm:h-6 sm:w-6 ${iconColor}`} />
        </div>
        <div className="min-w-0">
          <p className="text-xs sm:text-sm font-medium text-slate-500">{title}</p>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">{value}</p>
          {subtext && <div className="mt-0.5">{subtext}</div>}
        </div>
      </div>
      <MiniSparkline data={sparkData} strokeColor={sparkStroke} fillColor={sparkFill} />
    </div>
  );
}

function DashboardSelect({ value, onChange, options }) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setIsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selected = options.find((o) => o.value === value);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between gap-1.5 pr-8 pl-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 text-slate-700 bg-white hover:bg-slate-50 transition-all cursor-pointer shadow-sm min-w-[110px]"
      >
        <span className="truncate">{selected?.label || ""}</span>
        <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
      </button>
      {isOpen && (
        <div className="absolute right-0 z-50 mt-1 min-w-[130px] bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden py-1">
          {options.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => {
                onChange(opt.value);
                setIsOpen(false);
              }}
              className={`w-full text-left px-3 py-2 text-xs transition-colors flex items-center gap-1.5 ${
                value === opt.value
                  ? "bg-blue-600 text-white font-semibold"
                  : "text-slate-700 hover:bg-slate-50"
              }`}
            >
              {value === opt.value ? (
                <span className="text-white font-extrabold text-[10px]">✓</span>
              ) : (
                <span className="w-2.5 shrink-0" />
              )}
              <span>{opt.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AdminDashboardContent() {
  const [appointmentPeriod, setAppointmentPeriod] = useState("week");
  const [treatmentPeriod, setTreatmentPeriod] = useState("month");
  const [financePeriod, setFinancePeriod] = useState("month");
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [initialLoading, setInitialLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  const fetchDashboard = async (skipCache = false) => {
    if (!skipCache && !dashboardData) {
      setLoading(true);
    } else if (skipCache) {
      setRefreshing(true);
    }
    setError(null);

    try {
      const res = await apiFetch(
        `/admin/dashboard?appointmentPeriod=${appointmentPeriod}&treatmentPeriod=${treatmentPeriod}&financePeriod=${financePeriod}`,
        { skipCache }
      );
      
      if (res.ok) {
        const json = await res.json();
        if (json.success) {
          setDashboardData(json.data);
        } else {
          setError(json.message || "Unable to load dashboard data");
        }
      } else {
        setError("Unable to load dashboard data");
      }

      if (!skipCache && res.fromCache) {
        setLoading(false);
      }
      
      return res.fromCache;
    } catch (err) {
      console.error("Failed to load dashboard:", err);
      setError("Unable to load dashboard data");
      return false;
    } finally {
      setLoading(false);
      setRefreshing(false);
      setInitialLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;
    fetchDashboard(false).then((fromCache) => {
      if (fromCache && isMounted) {
        fetchDashboard(true);
      }
    });
    return () => {
      isMounted = false;
    };
  }, [appointmentPeriod, treatmentPeriod, financePeriod, retryCount]);



  if (error) {
    return (
      <div className="flex h-[60vh] flex-col items-center justify-center space-y-4">
        <p className="text-red-500 font-semibold">{error}</p>
        <button
          onClick={() => setRetryCount((prev) => prev + 1)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition-colors shadow-sm"
        >
          Retry
        </button>
      </div>
    );
  }

  const {
    stats = {},
    planStats = [],
    growth = {},
    appointmentOverview = [],
    appointmentStatus = {},
    recentAppointments = [],
    topTreatments = [],
    profitLoss = [],
  } = dashboardData || {};

  const totalClinics = stats.totalClinics ?? 0;
  const totalUsers = stats.totalUsers ?? 0;
  const totalAppointments = stats.totalAppointments ?? 0;
  const totalPatients = stats.totalPatients ?? 0;

  const statusPieData = [
    { name: "Confirmed", value: appointmentStatus.confirmed || 0, color: "#3b82f6" },
    { name: "Completed", value: appointmentStatus.completed || 0, color: "#10b981" },
    { name: "Pending", value: appointmentStatus.pending || 0, color: "#f59e0b" },
    { name: "Cancelled", value: appointmentStatus.cancelled || 0, color: "#ef4444" },
  ];
  const statusPieTotal = appointmentStatus.total || 0;

  return (
    <div className="w-full space-y-6 pb-10 relative">
      {(loading || refreshing) && (
        <div className="absolute top-2 right-2 flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 text-[10px] text-slate-500 border border-slate-200 z-50 shadow-sm animate-pulse">
          <Loader2 className="h-3 w-3 animate-spin text-blue-600" />
          <span>{loading ? "Loading..." : "Refreshing..."}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
          <p className="text-sm text-slate-500 mt-1">Overview of the platform statistics, system clinics, plans, and subscriber activity.</p>
        </div>
      </div>

      {/* Top Stats Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Clinics"
          value={totalClinics}
          icon={Building2}
          iconBg="bg-blue-50"
          iconColor="text-blue-600"
          sparkStroke="#3B82F6"
          sparkFill="#3B82F620"
          delay="0ms"
        />
        <StatCard
          title="Total Users"
          value={totalUsers}
          icon={Users}
          iconBg="bg-emerald-50"
          iconColor="text-emerald-600"
          sparkStroke="#10B981"
          sparkFill="#10B98120"
          delay="50ms"
        />
        <StatCard
          title="Total Appts"
          value={totalAppointments}
          icon={Calendar}
          iconBg="bg-blue-50"
          iconColor="text-blue-600"
          sparkStroke="#3B82F6"
          sparkFill="#3B82F620"
          delay="100ms"
        />
        <StatCard
          title="Total Patients"
          value={totalPatients}
          icon={Users}
          iconBg="bg-purple-50"
          iconColor="text-purple-600"
          sparkStroke="#A855F7"
          sparkFill="#A855F720"
          delay="150ms"
        />
      </div>

      {/* Subscription / Plan Management */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 sm:p-6 animate-fade-in-up" style={{ animationDelay: '180ms', animationFillMode: 'both' }}>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <CreditCard className="h-6 w-6 text-indigo-600" />
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">Subscription / Plan Management</h2>
          </div>
          <button className="px-4 py-1.5 bg-indigo-50 text-indigo-600 font-semibold text-sm rounded-full hover:bg-indigo-100 transition-colors">
            Overview
          </button>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {planStats.map((plan, idx) => {
            const colors = [
              { bg: "bg-indigo-50", text: "text-indigo-600" },
              { bg: "bg-cyan-50", text: "text-cyan-600" },
              { bg: "bg-rose-50", text: "text-rose-600" },
              { bg: "bg-emerald-50", text: "text-emerald-600" },
              { bg: "bg-purple-50", text: "text-purple-600" },
              { bg: "bg-orange-50", text: "text-orange-600" }
            ];
            const color = colors[idx % colors.length];
            return (
              <div key={plan.id} className="bg-[#f8fafc] rounded-xl p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-10 h-10 rounded-full ${color.bg} flex items-center justify-center`}>
                    <CreditCard className={`h-5 w-5 ${color.text}`} />
                  </div>
                  <span className={`px-2.5 py-1 rounded-md text-xs font-bold ${color.bg} ${color.text}`}>
                    Plan
                  </span>
                </div>
                <div>
                  <p className={`text-3xl font-extrabold ${color.text} mb-1`}>{plan.activeCount}</p>
                  <p className="text-sm font-medium text-slate-500">{plan.name}</p>
                </div>
              </div>
            );
          })}
          {planStats.length === 0 && (
            <div className="col-span-full py-8 text-center text-slate-500 text-sm">
              No plans available
            </div>
          )}
        </div>
      </div>

      {/* Row 2: Appointment Overview & Appointment Status (50/50 split) */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Left: Appointment Overview Line Chart */}
        <div
          className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col justify-between animate-fade-in-up"
          style={{ animationFillMode: 'both', animationDelay: '200ms' }}
        >
          <div className="px-4 sm:px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-4 bg-white shrink-0">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-blue-600" />
              <h2 className="text-sm font-bold text-slate-900 tracking-wide uppercase">Appointment Overview</h2>
            </div>
            <DashboardSelect
              value={appointmentPeriod}
              onChange={setAppointmentPeriod}
              options={[
                { value: "today", label: "Today" },
                { value: "week", label: "This Week" },
                { value: "month", label: "This Month" },
                { value: "last_month", label: "Last Month" },
              ]}
            />
          </div>
          <div className="p-4 sm:p-5 flex-1 flex flex-col justify-center">
            <div className="h-64 w-full">
              {(loading && !dashboardData) ? (
                <div className="h-full flex items-center justify-center">
                  <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                </div>
              ) : appointmentOverview.length === 0 ? (
                <div className="h-full flex items-center justify-center text-slate-400 text-sm">
                  No appointment data available
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={appointmentOverview} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorReg" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.08} />
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                    <Tooltip
                      formatter={(value) => [value, "Appointments"]}
                      contentStyle={{ background: "#ffffff", borderRadius: "12px", border: "1px solid #e2e8f0" }}
                    />
                    <Area
                      type="monotone"
                      dataKey="count"
                      stroke="#3b82f6"
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#colorReg)"
                      dot={{ r: 5, fill: "#3b82f6", strokeWidth: 2, stroke: "#ffffff" }}
                      activeDot={{ r: 7 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>

        {/* Right: Appointment Status Donut Chart */}
        <div
          className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col justify-between animate-fade-in-up"
          style={{ animationFillMode: 'both', animationDelay: '250ms' }}
        >
          <div className="px-4 sm:px-5 py-4 border-b border-slate-100 flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-blue-600" />
            <h2 className="text-sm font-bold text-slate-900 tracking-wide uppercase">Appointment Status</h2>
          </div>
          <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
            {(loading && !dashboardData) ? (
              <div className="flex-1 flex items-center justify-center py-16">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
              </div>
            ) : statusPieTotal === 0 ? (
              <div className="flex-1 flex items-center justify-center text-slate-400 text-sm py-16">
                No appointment data available
              </div>
            ) : (
              <>
                <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 mt-2">
                  <div className="w-full sm:w-[180px] h-[180px] relative shrink-0 flex items-center justify-center mx-auto">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={statusPieData}
                          innerRadius={58}
                          outerRadius={82}
                          paddingAngle={3}
                          dataKey="value"
                        >
                          {statusPieData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="text-center">
                        <p className="text-2xl font-extrabold text-slate-900">{statusPieTotal}</p>
                        <p className="text-xs text-slate-500 font-medium">Total</p>
                      </div>
                    </div>
                  </div>
                  {/* Legend */}
                  <div className="flex-1 w-full space-y-2.5">
                    {statusPieData.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between text-sm gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                          <span className="font-semibold text-slate-700 capitalize truncate">{item.name}</span>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="font-bold text-slate-900">{item.value}</span>
                          <span className="text-slate-400 text-xs w-10 text-right">
                            {statusPieTotal > 0 ? Math.round(item.value / statusPieTotal * 100) : 0}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Breakdown Grid at bottom */}
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 mt-5 pt-4 border-t border-slate-100">
                  {[
                    { label: "Total", value: statusPieTotal },
                    { label: "Confirmed", value: appointmentStatus.confirmed || 0 },
                    { label: "Completed", value: appointmentStatus.completed || 0 },
                    { label: "Pending", value: appointmentStatus.pending || 0 },
                    { label: "Cancelled", value: appointmentStatus.cancelled || 0 },
                  ].map((item) => (
                    <div key={item.label} className="text-center px-1">
                      <p className="text-base sm:text-lg font-extrabold text-slate-900">{item.value}</p>
                      <p className="text-[9px] sm:text-[10px] font-bold text-slate-500 uppercase leading-tight mt-0.5">{item.label}</p>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Row 3: Recent Appointments */}
      <div className="grid grid-cols-1 gap-6">
        {/* Recent Appointments */}
        <div
          className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col justify-between animate-fade-in-up"
          style={{ animationFillMode: 'both', animationDelay: '300ms' }}
        >
          <div className="px-4 sm:px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-4 bg-white shrink-0">
            <div className="flex items-center gap-2">
              <CalendarClock className="h-5 w-5 text-blue-600" />
              <h2 className="text-sm font-bold text-slate-900 tracking-wide uppercase">Recent Appointments</h2>
            </div>
            <Link href="/admin/users" className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-0.5">
              <span>View All</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="p-4 sm:p-5 flex-1 overflow-x-auto">
            {(loading && !dashboardData) ? (
              <div className="flex-1 flex items-center justify-center py-10">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
              </div>
            ) : recentAppointments.length === 0 ? (
              <div className="flex-1 flex items-center justify-center text-slate-400 text-sm py-10">
                No recent appointments
              </div>
            ) : (
              <table className="w-full text-sm text-slate-500">
                <thead className="text-[10px] font-bold text-slate-400 uppercase bg-slate-50/50">
                  <tr>
                    <th scope="col" className="px-5 py-3 text-left font-bold rounded-l-xl">Patient</th>
                    <th scope="col" className="px-5 py-3 text-left font-bold">Doctor</th>
                    <th scope="col" className="px-5 py-3 text-center font-bold">Date & Time</th>
                    <th scope="col" className="px-5 py-3 text-center font-bold rounded-r-xl">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100/80">
                  {recentAppointments.map((appt, idx) => {
                    const initials = appt.patientName
                      ?.split(" ")
                      .map((n) => n[0])
                      .join("")
                      .toUpperCase()
                      .slice(0, 2) || "PT";

                    const statusStyleMap = {
                      Confirmed: "bg-blue-50 text-blue-700 border-blue-200/60",
                      Completed: "bg-emerald-50 text-emerald-700 border-emerald-200/60",
                      Pending: "bg-amber-50 text-amber-700 border-amber-200/60",
                      Cancelled: "bg-rose-50 text-rose-700 border-rose-200/60",
                    };

                    return (
                      <tr key={appt.id || idx} className="hover:bg-slate-50/50 transition-colors group">
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-white font-bold shrink-0 shadow-sm text-[10px]">
                              {initials}
                            </div>
                            <div className="font-bold text-slate-800 text-xs">{appt.patientName}</div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap text-left">
                          <div className="text-xs font-medium text-slate-600">{appt.doctorName}</div>
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap text-center">
                          <div className="text-xs font-bold text-slate-800 leading-tight">{appt.date}</div>
                          <div className="text-[10px] text-slate-400 font-semibold mt-0.5">{appt.time}</div>
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap text-center">
                          <span className={`px-2.5 py-1 rounded-lg border text-[10px] font-bold inline-block ${statusStyleMap[appt.status] || "bg-slate-50 text-slate-600 border-slate-100"}`}>
                            {appt.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {/* Row 4: Income vs Expense Overview */}
      <div className="grid grid-cols-1 gap-6">
        <div
          className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col justify-between animate-fade-in-up"
          style={{ animationFillMode: 'both', animationDelay: '350ms' }}
        >
          <div className="px-4 sm:px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-4 bg-white shrink-0">
            <div className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-blue-600" />
              <h2 className="text-sm font-bold text-slate-900 tracking-wide uppercase">Profit & Loss Overview</h2>
            </div>
            <DashboardSelect
              value={financePeriod}
              onChange={setFinancePeriod}
              options={[
                { value: "today", label: "Today" },
                { value: "week", label: "This Week" },
                { value: "month", label: "This Month" },
                { value: "last_month", label: "Last Month" },
                { value: "year", label: "This Year" },
              ]}
            />
          </div>
          <div className="p-4 sm:p-5 flex-1 w-full">
            <div className="mt-2">
              {(loading && !dashboardData) ? (
                <div className="flex items-center justify-center h-64">
                  <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                </div>
              ) : (
                <ProfitLossChart trend={profitLoss} />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
