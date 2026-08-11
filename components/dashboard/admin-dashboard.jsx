"use client";

import React, { useEffect, useState } from "react";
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

  const renderGrowth = (value) => {
    if (value === null || value === undefined) return null;
    const isNegative = value < 0;
    const absVal = Math.abs(value);
    return (
      <p className="text-[10px] flex items-center gap-0.5 mt-1">
        <span className={isNegative ? "text-rose-600 font-bold" : "text-emerald-600 font-bold"}>
          {isNegative ? "▼" : "▲"} {absVal}%
        </span>{" "}
        <span className="text-slate-400 font-normal">from last month</span>
      </p>
    );
  };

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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Admin Dashboard</h1>
          <p className="text-sm text-gray-555 mt-1 font-medium">Overview of the platform statistics, system clinics, plans, and subscriber activity.</p>
        </div>
      </div>

      {/* Top Stats Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Card 1: Clinics */}
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.04)] flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Clinics</p>
            <p className="text-2xl font-extrabold text-slate-900 tracking-tight">{totalClinics}</p>
            {renderGrowth(growth.clinics)}
          </div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl shrink-0">
            <Building2 className="h-5 w-5" />
          </div>
        </div>

        {/* Card 2: Users */}
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.04)] flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Users</p>
            <p className="text-2xl font-extrabold text-slate-900 tracking-tight">{totalUsers}</p>
            {renderGrowth(growth.users)}
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl shrink-0">
            <Users className="h-5 w-5" />
          </div>
        </div>

        {/* Card 3: Appointments */}
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.04)] flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Appts</p>
            <p className="text-2xl font-extrabold text-slate-900 tracking-tight">{totalAppointments}</p>
            {renderGrowth(growth.appointments)}
          </div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl shrink-0">
            <Calendar className="h-5 w-5" />
          </div>
        </div>

        {/* Card 4: Patients */}
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.04)] flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Patients</p>
            <p className="text-2xl font-extrabold text-slate-900 tracking-tight">{totalPatients}</p>
            {renderGrowth(growth.patients)}
          </div>
          <div className="p-3 bg-purple-50 text-purple-600 rounded-xl shrink-0">
            <Users className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Row 2: Appointment Overview & Appointment Status (50/50 split) */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Left: Appointment Overview Line Chart */}
        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.04)] flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-800">Appointment Overview</h3>
            <div className="relative">
              <select
                value={appointmentPeriod}
                onChange={(e) => setAppointmentPeriod(e.target.value)}
                className="appearance-none pr-7 pl-3 py-1 rounded-xl text-xs font-semibold border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors bg-white focus:outline-none cursor-pointer"
              >
                <option value="today">Today</option>
                <option value="week">This Week</option>
                <option value="month">This Month</option>
                <option value="last_month">Last Month</option>
              </select>
              <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
            </div>
          </div>
          <div className="h-64 mt-6">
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

        {/* Right: Appointment Status Donut Chart */}
        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.04)] flex flex-col justify-between">
          <h3 className="text-sm font-bold text-slate-800">Appointment Status</h3>
          {(loading && !dashboardData) ? (
            <div className="flex-1 flex items-center justify-center py-16">
              <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            </div>
          ) : statusPieTotal === 0 ? (
            <div className="flex-1 flex items-center justify-center text-slate-400 text-sm py-16">
              No appointment data available
            </div>
          ) : (
            <div className="flex-1 flex flex-col sm:flex-row items-center justify-between mt-6 px-4">
              <div className="relative w-40 h-40">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusPieData}
                      innerRadius={55}
                      outerRadius={75}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {statusPieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-extrabold text-slate-900">{statusPieTotal}</span>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total</span>
                </div>
              </div>
              {/* Legend */}
              <div className="space-y-2.5 min-w-[120px]">
                {statusPieData.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }}></span>
                      <span className="text-slate-500 font-medium">{item.name}</span>
                    </div>
                    <span className="font-bold text-slate-800 ml-4">
                      {item.value} <span className="text-[10px] text-slate-400 font-normal">({statusPieTotal > 0 ? Math.round(item.value / statusPieTotal * 100) : 0}%)</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Row 3: Recent Appointments */}
      <div className="grid grid-cols-1 gap-6">
        {/* Recent Appointments */}
        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.04)] flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-800">Recent Appointments</h3>
            <Link href="/admin/users" className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-0.5">
              <span>View All</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-5 overflow-x-auto">
            {(loading && !dashboardData) ? (
              <div className="flex-1 flex items-center justify-center py-10">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
              </div>
            ) : recentAppointments.length === 0 ? (
              <div className="flex-1 flex items-center justify-center text-slate-400 text-sm py-10">
                No recent appointments
              </div>
            ) : (
              <table className="w-full text-center text-sm text-slate-500">
                <thead className="text-[11px] text-slate-400 uppercase bg-slate-50/50">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-semibold rounded-l-xl text-center">Patient</th>
                    <th scope="col" className="px-4 py-3 font-semibold text-center">Doctor</th>
                    <th scope="col" className="px-4 py-3 font-semibold text-center">Date & Time</th>
                    <th scope="col" className="px-4 py-3 font-semibold rounded-r-xl text-center">Status</th>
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

                    const sampleColors = {
                      Confirmed: "bg-blue-50 text-blue-700 border-blue-100",
                      Completed: "bg-emerald-50 text-emerald-700 border-emerald-100",
                      Pending: "bg-amber-50 text-amber-600 border-amber-100",
                      Cancelled: "bg-rose-50 text-rose-600 border-rose-100",
                    };

                    return (
                      <tr key={appt.id || idx} className="hover:bg-slate-50/50 transition-colors group">
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="flex items-center justify-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-white font-bold shrink-0 shadow-sm text-[10px]">
                              {initials}
                            </div>
                            <div className="font-bold text-slate-800 text-xs">{appt.patientName}</div>
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-center">
                          <div className="text-xs font-medium text-slate-600">{appt.doctorName}</div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-center">
                          <div className="text-xs font-bold text-slate-800 leading-tight">{appt.date}</div>
                          <div className="text-[10px] text-slate-400 font-semibold">{appt.time}</div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-center">
                          <span className={`px-2.5 py-1 rounded-lg border text-[10px] font-bold inline-block ${sampleColors[appt.status] || "bg-slate-50 text-slate-600 border-slate-100"}`}>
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
        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.04)] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-800">Profit & Loss Overview</h3>
            <div className="relative">
              <select
                value={financePeriod}
                onChange={(e) => setFinancePeriod(e.target.value)}
                className="appearance-none pr-7 pl-3 py-1 rounded-xl text-xs font-semibold border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors bg-white focus:outline-none cursor-pointer"
              >
                <option value="today">Today</option>
                <option value="week">This Week</option>
                <option value="month">This Month</option>
                <option value="last_month">Last Month</option>
                <option value="year">This Year</option>
              </select>
              <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
            </div>
          </div>
          <div className="w-full">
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
  );
}
