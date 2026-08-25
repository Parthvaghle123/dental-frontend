"use client";

import React, { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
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
  ChevronDown,
  ArrowDownRight,
  TrendingDown,
  User,
  Mail,
  Phone,
  Clock,
  Briefcase,
  CalendarDays,
  Shield,
  ArrowLeft,
  Pencil,
  Trash2,
  AlertTriangle,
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
} from "recharts";
import { apiFetch, globalApiCache } from "@/lib/api";
import { toast } from "sonner";
import ProfitLossChart from "@/components/finance/profit-loss-chart";

// Mock Chart Data matching the reference design






// Glassmorphism Tooltip for Recharts
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white/80 backdrop-blur-md border border-slate-100 p-3 rounded-2xl shadow-xl">
        <p className="font-extrabold text-slate-800 text-xs mb-1.5">{label}</p>
        <div className="space-y-1">
          {payload.map((item, idx) => (
            <div key={idx} className="flex items-center gap-2 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color || item.fill }} />
              <span className="text-slate-500">{item.name}:</span>
              <span className="text-slate-800">
                {typeof item.value === "number" && !Number.isNaN(item.value) && (item.name?.toLowerCase().includes("income") || item.name?.toLowerCase().includes("expense"))
                  ? `₹${item.value.toLocaleString("en-IN")}`
                  : Number.isNaN(item.value) ? 0 : item.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

// Container animations for staggered entry
const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 120, damping: 14 } },
};

export default function UserDetailPage({ params }) {
  const router = useRouter();
  const resolvedParams = use(params);
  const userId = resolvedParams.id;

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isStatusDropdownOpen, setIsStatusDropdownOpen] = useState(false);

  useEffect(() => {
    let isMounted = true;
    if (!userId) return;

    // Retrieve cached data on mount (client-side only) to avoid hydration mismatch
    const uCache = globalApiCache.get(`/staff/${userId}`);
    const dCache = globalApiCache.get(`/admin/dashboard?user_id=${userId}`);

    let hasCachedUser = false;
    if (uCache) {
      try {
        const parsed = JSON.parse(uCache.body);
        const uData = parsed.data || parsed;
        if (uData) {
          setUser(uData);
          setLoading(false);
          hasCachedUser = true;
        }
      } catch (e) { }
    }
    if (dCache) {
      try {
        const parsed = JSON.parse(dCache.body);
        const dData = parsed.data || parsed;
        if (dData) {
          setDashboardData(dData);
        }
      } catch (e) { }
    }

    async function loadData() {
      try {
        if (!hasCachedUser && isMounted) {
          setLoading(true);
        }

        const [userRes, dashboardRes] = await Promise.all([
          apiFetch(`/staff/${userId}`, { skipCache: false }),
          apiFetch(`/admin/dashboard?user_id=${userId}`, { skipCache: false })
        ]);

        if (userRes.ok && isMounted) {
          const result = await userRes.json();
          setUser(result.data || result);
          setLoading(false);
        } else if (isMounted && !userRes.fromCache) {
          toast.error("Failed to load user details.");
          router.push("/admin/users");
          return;
        }

        if (dashboardRes.ok && isMounted) {
          const dResult = await dashboardRes.json();
          setDashboardData(dResult.data || dResult);
        }

        const isFromCache = userRes.fromCache || dashboardRes.fromCache;
        if (isFromCache && isMounted) {
          const [freshUserRes, freshDashboardRes] = await Promise.all([
            apiFetch(`/staff/${userId}`, { skipCache: true }),
            apiFetch(`/admin/dashboard?user_id=${userId}`, { skipCache: true })
          ]);

          if (freshUserRes.ok && isMounted) {
            const result = await freshUserRes.json();
            setUser(result.data || result);
          }
          if (freshDashboardRes.ok && isMounted) {
            const dResult = await freshDashboardRes.json();
            setDashboardData(dResult.data || dResult);
          }
        }
      } catch (err) {
        console.error("Error fetching data:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadData();
    return () => { isMounted = false; };
  }, [userId, router]);

  const handleStatusChange = async (newStatus) => {
    try {
      const res = await apiFetch(`/admin/users/${userId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: newStatus === "Active" })
      });
      if (res.ok) {
        toast.success(`User is now ${newStatus}`);
        setUser(prev => ({ ...prev, is_active: newStatus === "Active" }));
        setIsStatusDropdownOpen(false);
      } else {
        toast.error("Failed to update status");
      }
    } catch (err) {
      toast.error("Error updating status");
    }
  };

  const handleDeleteUser = async () => {
    setIsDeleting(true);
    try {
      const res = await apiFetch(`/admin/users/${userId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        toast.success("User and all associated records permanently deleted.");
        globalApiCache.delete("/admin/users");
        // Navigate away — no state updates after this point
        window.location.href = "/admin/users";
        return;
      }
      // Show real server error message
      let message = "Failed to delete user.";
      try {
        const errData = await res.json();
        message = errData.message || message;
      } catch (_) {}
      toast.error(message);
    } catch (err) {
      // Only show if it's not a navigation abort
      if (err?.name !== "AbortError") {
        toast.error("An error occurred while deleting the user.");
      }
    } finally {
      setIsDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  const getInitials = (firstName, lastName) => {
    return ((firstName || "U")[0] + (lastName || "")[0]).toUpperCase();
  };

  if (!user) {
    if (loading) {
      return (
        <div className="space-y-6 w-full pb-10 px-1 animate-pulse">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-gray-200"></div>
              <div className="h-4 w-24 bg-gray-200 rounded"></div>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 xl:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="bg-white p-4 rounded-3xl border border-slate-100 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.02)] flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-slate-100 shrink-0"></div>
                <div className="min-w-0 space-y-2">
                  <div className="h-2.5 w-20 bg-slate-200 rounded-sm"></div>
                  <div className="h-6 w-12 bg-slate-200 rounded-md"></div>
                </div>
              </div>
            ))}
          </div>

          {/* Row 3: Appointment Overview & Appointment Status */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.02)]">
              <div className="h-4 w-40 bg-slate-200 rounded-md mb-4"></div>
              <div className="h-64 w-full bg-slate-100 rounded-2xl"></div>
            </div>
            <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.02)] flex flex-col justify-between">
              <div className="h-4 w-32 bg-slate-200 rounded-md mb-4"></div>
              <div className="flex items-center justify-between px-4 gap-2 flex-1">
                <div className="w-40 h-40 rounded-full border-[18px] border-slate-100"></div>
                <div className="space-y-3">
                  {Array.from({ length: 4 }).map((_, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full bg-slate-200"></div>
                      <div className="h-3 w-16 bg-slate-200 rounded-sm"></div>
                      <div className="h-3 w-8 bg-slate-200 rounded-sm"></div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Row 4: Income & Expense Overview */}
          <div className="grid grid-cols-1 gap-6">
            <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.02)]">
              <div className="h-4 w-40 bg-slate-200 rounded-md mb-4"></div>
              <div className="h-72 w-full bg-slate-100 rounded-2xl"></div>
            </div>
          </div>
        </div>
      );
    }
    return null;
  }

  const {
    stats = {},
    appointmentOverview = [],
    appointmentStatus = {},
    profitLoss = [],
  } = dashboardData || {};

  const totalClinics = stats.totalClinics ?? 0;
  const totalPatients = stats.totalPatients ?? 0;
  const totalAppointments = stats.totalAppointments ?? 0;
  const totalInvoices = stats.totalInvoices ?? 0;
  const totalTreatments = stats.totalTreatments ?? 0;
  const totalConsultations = stats.totalConsultations ?? 0;

  // Format data for charts
  const formattedApptOverview = appointmentOverview.map(item => ({
    name: item.day || item.date || item.period,
    Appointments: parseInt(item.count || item.total || 0, 10)
  }));

  const formattedApptStatus = [
    { name: "Confirmed", value: parseInt(appointmentStatus.confirmed || 0), color: "#6366f1" },
    { name: "Completed", value: parseInt(appointmentStatus.completed || 0), color: "#10b981" },
    { name: "Pending", value: parseInt(appointmentStatus.pending || 0), color: "#f59e0b" },
    { name: "Cancelled", value: parseInt(appointmentStatus.cancelled || 0), color: "#ef4444" },
  ];

  const totalApptStatus = formattedApptStatus.reduce((acc, curr) => acc + curr.value, 0);
  const apptStatusWithPercentages = formattedApptStatus.map(item => ({
    ...item,
    percentage: totalApptStatus > 0 ? ((item.value / totalApptStatus) * 100).toFixed(1) + "%" : "0%"
  }));

  const formattedIncomeExpense = profitLoss.map(item => ({
    name: item.date,
    Income: parseFloat(item.income || 0),
    Expense: parseFloat(item.expenses || 0)
  }));

  const isDoctor = user.role === "DOCTOR";
  const userInitials = ((user.first_name || "U")[0] + (user.last_name || "")[0]).toUpperCase();
  const userFullName = `${user.first_name || ""} ${user.last_name || ""}`;
  const departmentName = isDoctor ? "Dental Surgery" : "Management & Operations";
  const userSpecialty = isDoctor ? "Dental Surgeon" : user.role === "OWNER" ? "Clinic Owner" : "Clinic Administrator";

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6 w-full pb-10 px-1"
    >
      {/* Top Breadcrumb / Action header */}
      <motion.div variants={itemVariants} className="flex items-center justify-between">
        <button
          onClick={() => router.push("/admin/users")}
          className="group flex items-center gap-2 text-sm font-bold text-slate-450 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="h-4 w-4 transform group-hover:-translate-x-1 transition-transform" />
          Back to Users
        </button>
      </motion.div>

      {/* User Profile Header Card */}
      <motion.div
        variants={itemVariants}
        className="bg-white p-6 rounded-3xl border border-slate-100 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.02)] flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-blue-100/50 transition-all duration-300"
      >
        <div className="flex flex-col sm:flex-row items-center gap-4.5">
          {/* Avatar with initials */}
          <div className="w-16 h-16 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 font-extrabold text-xl shadow-[0_4px_12px_-3px_rgba(59,130,246,0.15)] shrink-0">
            {userInitials}
          </div>

          <div className="text-center sm:text-left">
            <h2 className="text-xl font-black text-slate-800 tracking-tight">
              {userFullName}
            </h2>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mt-1.5">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-bold bg-blue-50 text-blue-700 border border-blue-100 shadow-sm whitespace-nowrap">
                {user.role}
              </span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-slate-50 text-slate-500 border border-slate-150 whitespace-nowrap">
                {userSpecialty}
              </span>
              {user.organization?.name && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-violet-50 text-violet-750 border border-violet-100/50 whitespace-nowrap">
                  {user.organization.name}
                </span>
              )}
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-x-4 gap-y-1 mt-3.5 text-xs font-semibold text-slate-500">
              <span className="flex items-center justify-center sm:justify-start gap-1.5">
                <Mail className="h-3.5 w-3.5 text-slate-400" />
                {user.email}
              </span>
              {user.phone && (
                <span className="flex items-center justify-center sm:justify-start gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-slate-400" />
                  {user.phone}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-3 shrink-0">
          {/* Status Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsStatusDropdownOpen(!isStatusDropdownOpen)}
              className="flex items-center gap-2 px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-bold bg-white text-slate-700 hover:bg-slate-50 shadow-sm transition-colors cursor-pointer"
            >
              <span className={`w-2 h-2 rounded-full ${user.is_active ? "bg-emerald-500" : "bg-orange-500"}`} />
              {user.is_active ? "Active" : "Inactive"}
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            </button>

            {isStatusDropdownOpen && (
              <>
                <div
                  className="fixed inset-0 z-20"
                  onClick={() => setIsStatusDropdownOpen(false)}
                />
                <div className="absolute right-0 mt-1.5 w-36 bg-white rounded-xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.1)] border border-slate-100 z-30 p-1 origin-top-right">
                  <button
                    onClick={() => handleStatusChange("Active")}
                    className="w-full text-left px-2.5 py-2 text-xs font-bold text-slate-750 hover:bg-emerald-50 rounded-lg flex items-center gap-2 transition-colors"
                  >
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    Active
                  </button>
                  <button
                    onClick={() => handleStatusChange("Inactive")}
                    className="w-full text-left px-2.5 py-2 text-xs font-bold text-slate-750 hover:bg-orange-50 rounded-lg flex items-center gap-2 transition-colors mt-0.5"
                  >
                    <span className="w-2 h-2 rounded-full bg-orange-500" />
                    Inactive
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Delete Button */}
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="flex items-center gap-2 px-3.5 py-2 bg-red-50 text-red-650 hover:bg-red-100/70 border border-red-100/30 rounded-xl text-xs font-bold transition-all shadow-sm duration-300 cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
            Delete User
          </button>
        </div>
      </motion.div>


      <motion.div
        variants={containerVariants}
        className="grid grid-cols-2 xl:grid-cols-3 gap-4"
      >
        {/* Total Clinics */}
        <motion.div
          variants={itemVariants}
          whileHover={{ y: -4, shadow: "0 10px 15px -3px rgba(0,0,0,0.05)" }}
          className="bg-white p-4 rounded-3xl border border-slate-100 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.02)] flex items-center gap-3.5 hover:border-violet-100/50 transition-all duration-300 cursor-pointer"
        >
          <div className="w-11 h-11 rounded-2xl bg-violet-50 flex items-center justify-center text-violet-500 shrink-0 shadow-[0_2px_8px_-3px_rgba(139,92,246,0.08)]">
            <Building2 className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest leading-none">Total Clinics</p>
            <p className="text-xl font-black text-slate-800 mt-2">{totalClinics}</p>
          </div>
        </motion.div>

        {/* Total Patients */}
        <motion.div
          variants={itemVariants}
          whileHover={{ y: -4, shadow: "0 10px 15px -3px rgba(0,0,0,0.05)" }}
          className="bg-white p-4 rounded-3xl border border-slate-100 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.02)] flex items-center gap-3.5 hover:border-emerald-100/50 transition-all duration-300 cursor-pointer"
        >
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-500 shrink-0 shadow-[0_2px_8px_-3px_rgba(16,185,129,0.08)]">
            <Users className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest leading-none">Total Patients</p>
            <p className="text-xl font-black text-slate-800 mt-2">{totalPatients}</p>
          </div>
        </motion.div>

        {/* Total Appointments */}
        <motion.div
          variants={itemVariants}
          whileHover={{ y: -4, shadow: "0 10px 15px -3px rgba(0,0,0,0.05)" }}
          className="bg-white p-4 rounded-3xl border border-slate-100 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.02)] flex items-center gap-3.5 hover:border-indigo-100/50 transition-all duration-300 cursor-pointer"
        >
          <div className="w-11 h-11 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-500 shrink-0 shadow-[0_2px_8px_-3px_rgba(99,102,241,0.08)]">
            <Calendar className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest leading-none">Total Appts</p>
            <p className="text-xl font-black text-slate-800 mt-2">{totalAppointments}</p>
          </div>
        </motion.div>

        {/* Total Invoices */}
        <motion.div
          variants={itemVariants}
          whileHover={{ y: -4, shadow: "0 10px 15px -3px rgba(0,0,0,0.05)" }}
          className="bg-white p-4 rounded-3xl border border-slate-100 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.02)] flex items-center gap-3.5 hover:border-amber-100/50 transition-all duration-300 cursor-pointer"
        >
          <div className="w-11 h-11 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-500 shrink-0 shadow-[0_2px_8px_-3px_rgba(245,158,11,0.08)]">
            <FileText className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest leading-none">Total Invoices</p>
            <p className="text-xl font-black text-slate-800 mt-2">{totalInvoices}</p>
          </div>
        </motion.div>

        {/* Total Treatments */}
        <motion.div
          variants={itemVariants}
          whileHover={{ y: -4, shadow: "0 10px 15px -3px rgba(0,0,0,0.05)" }}
          className="bg-white p-4 rounded-3xl border border-slate-100 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.02)] flex items-center gap-3.5 hover:border-fuchsia-100/50 transition-all duration-300 cursor-pointer"
        >
          <div className="w-11 h-11 rounded-2xl bg-fuchsia-50 flex items-center justify-center text-fuchsia-500 shrink-0 shadow-[0_2px_8px_-3px_rgba(217,70,239,0.08)]">
            <Layers className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest leading-none">Total Treatments</p>
            <p className="text-xl font-black text-slate-800 mt-2">{totalTreatments}</p>
          </div>
        </motion.div>

        {/* Total Consultations */}
        <motion.div
          variants={itemVariants}
          whileHover={{ y: -4, shadow: "0 10px 15px -3px rgba(0,0,0,0.05)" }}
          className="bg-white p-4 rounded-3xl border border-slate-100 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.02)] flex items-center gap-3.5 hover:border-rose-100/50 transition-all duration-300 cursor-pointer"
        >
          <div className="w-11 h-11 rounded-2xl bg-rose-50 flex items-center justify-center text-rose-500 shrink-0 shadow-[0_2px_8px_-3px_rgba(244,63,94,0.08)]">
            <ClipboardList className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest leading-none">Total Consultations</p>
            <p className="text-xl font-black text-slate-800 mt-2">{totalConsultations}</p>
          </div>
        </motion.div>
      </motion.div>

      {/* Row 3: Appointment Overview & Appointment Status */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Appointment Overview Area Chart */}
        <motion.div
          variants={itemVariants}
          className="bg-white p-5 rounded-3xl border border-slate-100 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.02)]"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-extrabold text-slate-800 text-sm tracking-tight">Appointment Overview</h3>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={formattedApptOverview} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorOverview" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#cbd5e1" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#cbd5e1" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="Appointments" stroke="#6366f1" strokeWidth={2.5} fillOpacity={1} fill="url(#colorOverview)" dot={{ r: 4, strokeWidth: 1.5, fill: "#fff" }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Appointment Status Donut Chart */}
        <motion.div
          variants={itemVariants}
          className="bg-white p-5 rounded-3xl border border-slate-100 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.02)] flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-extrabold text-slate-800 text-sm tracking-tight">Appointment Status</h3>
          </div>
          <div className="flex items-center justify-between px-4 gap-2 flex-1">
            {/* Pie Chart */}
            <div className="relative w-40 h-40">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={apptStatusWithPercentages}
                    cx="50%"
                    cy="50%"
                    innerRadius={58}
                    outerRadius={78}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {apptStatusWithPercentages.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-black text-slate-800 tracking-tight leading-none">{totalApptStatus}</span>
                <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest mt-1.5">Total</span>
              </div>
            </div>
            {/* Legends list */}
            <div className="space-y-2.5">
              {apptStatusWithPercentages.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2 text-xs">
                  <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                  <div className="min-w-[65px] font-bold text-slate-500 truncate">{item.name}</div>
                  <div className="font-black text-slate-800 whitespace-nowrap">{item.value} <span className="text-[10px] font-semibold text-slate-400">({item.percentage})</span></div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Row 4: Income & Expense Overview */}
      <div className="grid grid-cols-1 gap-6">
        {/* Income & Expense Bar Chart */}
        <motion.div
          variants={itemVariants}
          className="bg-white p-5 rounded-3xl border border-slate-100 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.02)]"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-extrabold text-slate-800 text-sm tracking-tight">Profit & Loss Overview</h3>
          </div>
          <div className="w-full">
            <ProfitLossChart trend={formattedIncomeExpense.map(d => ({
              date: d.name,
              income: d.Income,
              expenses: d.Expense,
              net_profit: d.Income - d.Expense
            }))} />
          </div>
        </motion.div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6">
              <h3 className="font-bold text-slate-900 text-[22px] mb-2 leading-tight">Delete User?</h3>
              <p className="text-[15px] text-slate-500 leading-relaxed">
                This action is <span className="text-red-600 font-bold">permanent</span> and <span className="text-red-600 font-bold">cannot be undone</span>. 
                It will permanently delete this owner, their organization <strong>({user.organization?.name || "Clinic"})</strong>, 
                all branches, staff, clinical records, patient profiles, prescriptions, billing history, and active sessions.
              </p>
            </div>
            <div className="p-5 border-t border-slate-50 bg-white flex justify-end gap-3">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setShowDeleteConfirm(false)}
                className="px-6 py-2.5 border border-slate-200 bg-white text-slate-700 font-bold text-[15px] rounded-xl hover:bg-slate-50 transition-colors shadow-sm disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                autoFocus
                disabled={isDeleting}
                onClick={handleDeleteUser}
                className="px-6 py-2.5 bg-[#e60000] text-white font-bold text-[15px] rounded-xl hover:bg-red-700 transition-colors shadow-sm border border-transparent disabled:opacity-70 flex items-center justify-center min-w-[120px]"
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
