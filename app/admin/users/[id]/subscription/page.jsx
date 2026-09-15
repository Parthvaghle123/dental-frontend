"use client";

import React, { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Calendar,
  Clock,
  Sparkles,
  Shield,
  ShieldCheck,
  Zap,
  Building2,
  Users,
  CalendarDays,
  Loader2,
  AlertCircle,
  ArrowRight,
  CreditCard,
  Layers,
  ChevronRight,
  Info,
  Mail,
  Phone,
  History,
} from "lucide-react";
import { apiFetch, globalApiCache } from "@/lib/api";
import { toast } from "sonner";
import { motion } from "framer-motion";

// Helper to format date cleanly
function formatDate(dateStr) {
  if (!dateStr) return "N/A";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return "N/A";
    return d.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return "N/A";
  }
}

// Helper to format feature names for display
function formatFeatureName(feat) {
  if (!feat) return "";
  return feat
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .replace("Mgmt", "Management");
}

export default function UserSubscriptionPage({ params }) {
  const router = useRouter();
  const resolvedParams = use(params);
  const userId = resolvedParams.id;

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [subData, setSubData] = useState(null);
  const [availablePlans, setAvailablePlans] = useState([]);

  // Assignment Form State
  const [selectedPlanId, setSelectedPlanId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isTrial, setIsTrial] = useState(false);

  // Initialize dates
  useEffect(() => {
    const today = new Date();
    const todayStr = today.toISOString().split("T")[0];
    setStartDate(todayStr);

    const oneMonthLater = new Date(today);
    oneMonthLater.setMonth(oneMonthLater.getMonth() + 1);
    setEndDate(oneMonthLater.toISOString().split("T")[0]);
  }, []);

  // Fetch subscription data & available plans (always skipCache to ensure live data)
  const loadData = async (isInitial = false) => {
    if (!userId) return;
    try {
      if (isInitial) setLoading(true);
      const [subRes, plansRes] = await Promise.all([
        apiFetch(`/admin/users/${userId}/subscription`, { skipCache: true }),
        apiFetch("/admin/plans", { skipCache: true }),
      ]);

      let loadedSubData = null;
      if (subRes.ok) {
        const sData = await subRes.json();
        loadedSubData = sData.data || sData;
        setSubData(loadedSubData);
      }

      if (plansRes.ok) {
        const pData = await plansRes.json();
        const plans = pData.data || pData || [];
        const activePlans = plans.filter((p) => p.is_active !== false);
        setAvailablePlans(activePlans);

        if (activePlans.length > 0 && isInitial) {
          const currentPlanId =
            loadedSubData?.currentSubscription?.plan_id ||
            activePlans.find(
              (p) =>
                p.name?.toLowerCase() ===
                loadedSubData?.user?.plan?.toLowerCase()
            )?.id;

          setSelectedPlanId(currentPlanId || activePlans[0].id);
        }
      }
    } catch (err) {
      console.error("Error loading subscription data:", err);
      toast.error("Failed to load subscription details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(true);
  }, [userId]);

  // Quick duration presets
  const applyDurationPreset = (months) => {
    const start = startDate ? new Date(startDate) : new Date();
    const target = new Date(start);
    target.setMonth(target.getMonth() + months);
    setEndDate(target.toISOString().split("T")[0]);
  };

  // Days remaining calculation
  const getDaysRemaining = (endStr) => {
    if (!endStr) return null;
    const end = new Date(endStr);
    const now = new Date();
    const diff = Math.ceil((end - now) / (1000 * 60 * 60 * 24));
    return diff;
  };

  // Handle plan assignment submit
  const handleAssignPlan = async (e) => {
    e.preventDefault();
    if (!selectedPlanId) {
      toast.error("Please select a plan to assign.");
      return;
    }

    if (!startDate || !endDate) {
      toast.error("Please specify both start date and end date.");
      return;
    }

    if (new Date(endDate) <= new Date(startDate)) {
      toast.error("End date must be strictly after the start date.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch(`/admin/users/${userId}/assign-plan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plan_id: selectedPlanId,
          start_date: startDate,
          end_date: endDate,
          status: "ACTIVE",
          is_trial: isTrial,
        }),
      });

      if (res.ok) {
        const result = await res.json();
        toast.success(result.message || "Plan assigned successfully!");

        // Invalidate cached user and subscription endpoints
        globalApiCache.invalidate(`/admin/users/${userId}/subscription`);
        globalApiCache.invalidate(`/admin/users/${userId}`);
        globalApiCache.invalidate(`/staff/${userId}`);
        globalApiCache.invalidate(`/admin/users`);
        globalApiCache.invalidate(`/admin/dashboard?user_id=${userId}`);

        // Immediately update state with returned subscription and plan
        if (result.subscription && result.plan) {
          setSubData((prev) => ({
            ...prev,
            user: {
              ...prev?.user,
              plan: result.plan.name,
              planStatus: result.subscription.status,
              planStartedAt: result.subscription.start_date,
              planExpiresAt: result.subscription.end_date,
              isTrial: isTrial,
            },
            currentSubscription: {
              ...result.subscription,
              plan: result.plan,
              isTrial: isTrial,
            },
          }));
        }

        await loadData();
      } else {
        const err = await res.json().catch(() => ({}));
        toast.error(err.message || "Failed to assign plan.");
      }
    } catch (err) {
      console.error("Assign plan error:", err);
      toast.error("An error occurred while assigning the plan.");
    } finally {
      setSubmitting(false);
    }
  };

  const user = subData?.user;
  const org = subData?.organization;
  const currentSub = subData?.currentSubscription;
  const currentPlan = currentSub?.plan;
  const currentStatus = currentSub?.status || user?.planStatus || "INACTIVE";
  const daysRemaining = currentSub?.end_date ? getDaysRemaining(currentSub.end_date) : null;
  const history = subData?.history || [];

  const userInitials = user
    ? ((user.first_name || "U")[0] + (user.last_name || "")[0]).toUpperCase()
    : "U";

  return (
    <div className="space-y-6 w-full pb-14 px-1 max-w-7xl mx-auto">
      {/* Top Navigation & Breadcrumb */}
      <div className="flex items-center justify-between gap-4">
        <button
          onClick={() => router.push(`/admin/users/${userId}`)}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl shadow-xs transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to User Profile
        </button>

        <div className="text-xs text-slate-400 font-medium">
          Users / <span className="text-slate-600 font-semibold">{user?.first_name} {user?.last_name}</span> / Subscription
        </div>
      </div>

      {/* User Header Summary Card */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-center gap-4.5">
          <div className="w-16 h-16 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 font-extrabold text-xl shadow-[0_2px_8px_-3px_rgba(59,130,246,0.15)] shrink-0 border border-blue-100">
            {userInitials}
          </div>

          <div className="text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
              <h2 className="text-xl font-bold text-slate-900 tracking-tight">
                {user?.first_name} {user?.last_name}
              </h2>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-bold bg-blue-50 text-blue-700 border border-blue-100 shadow-xs">
                {user?.role || "OWNER"}
              </span>
              {org?.name && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-violet-50 text-violet-700 border border-violet-100">
                  {org.name}
                </span>
              )}
            </div>

            <p className="text-xs text-slate-500 mt-1">
              Manage assigned tier, validity timeframe, quotas, and feature entitlements.
            </p>

            <div className="flex flex-col sm:flex-row sm:items-center gap-x-4 gap-y-1 mt-3 text-xs font-medium text-slate-500">
              {user?.email && (
                <span className="flex items-center justify-center sm:justify-start gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-slate-400" />
                  {user.email}
                </span>
              )}
              {user?.phone && (
                <span className="flex items-center justify-center sm:justify-start gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-slate-400" />
                  {user.phone}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-3 shrink-0">
          <div className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs flex items-center gap-2">
            <span className="text-slate-500 font-medium">Current Status:</span>
            <span
              className={`inline-flex items-center gap-1.5 font-bold ${
                currentStatus === "ACTIVE"
                  ? "text-emerald-700"
                  : currentStatus === "TRIAL"
                  ? "text-purple-700"
                  : currentStatus === "EXPIRED"
                  ? "text-red-700"
                  : "text-amber-700"
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  currentStatus === "ACTIVE"
                    ? "bg-emerald-500"
                    : currentStatus === "TRIAL"
                    ? "bg-purple-500"
                    : currentStatus === "EXPIRED"
                    ? "bg-red-500"
                    : "bg-amber-500"
                }`}
              />
              {currentStatus}
            </span>
          </div>
        </div>
      </div>

      {/* Main Two-Column Layout */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-16 flex flex-col items-center justify-center text-slate-500 gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          <p className="text-sm font-medium">Loading subscription details and plans...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* ========================================================= */}
          {/* LEFT COLUMN: Currently Assigned Plan (5 cols)             */}
          {/* ========================================================= */}
          <div className="lg:col-span-5 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                  Currently Assigned Plan
                </h3>
              </div>
              {currentPlan && (
                <span className="text-xs text-slate-400 font-medium">
                  ID: {currentPlan.id?.substring(0, 8)}...
                </span>
              )}
            </div>

            {currentPlan ? (
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-5">
                {/* Plan Name & Pricing */}
                <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100">
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-xl font-extrabold text-slate-900">
                        {currentPlan.name}
                      </h4>
                      {user?.isTrial && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-700 uppercase tracking-wider">
                          Trial
                        </span>
                      )}
                    </div>
                    <span className="inline-block mt-1.5 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-slate-100 text-slate-700">
                      {currentPlan.type || "SOFTWARE"}
                    </span>
                  </div>

                  <div className="text-right">
                    <div className="text-2xl font-extrabold text-blue-600">
                      ₹{Number(currentPlan.price_monthly || 0).toLocaleString("en-IN")}
                    </div>
                    <div className="text-xs text-slate-400 font-medium">per month</div>
                  </div>
                </div>

                {/* Status & Validity Card */}
                <div className="bg-slate-50/80 rounded-xl p-4 border border-slate-200/70 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-medium">Subscription Status</span>
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-bold text-xs ${
                        currentStatus === "ACTIVE"
                          ? "bg-emerald-100 text-emerald-700"
                          : currentStatus === "TRIAL"
                          ? "bg-purple-100 text-purple-700"
                          : currentStatus === "EXPIRED"
                          ? "bg-red-100 text-red-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          currentStatus === "ACTIVE"
                            ? "bg-emerald-500 animate-pulse"
                            : currentStatus === "TRIAL"
                            ? "bg-purple-500"
                            : currentStatus === "EXPIRED"
                            ? "bg-red-500"
                            : "bg-amber-500"
                        }`}
                      />
                      {currentStatus}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-200/50">
                    <span className="text-slate-500 font-medium">Billing Period</span>
                    <span className="font-semibold text-slate-800">
                      {formatDate(currentSub?.start_date)} — {formatDate(currentSub?.end_date)}
                    </span>
                  </div>

                  {daysRemaining !== null && (
                    <div className="pt-2 border-t border-slate-200/50">
                      <div className="flex items-center justify-between text-[11px] mb-1.5">
                        <span className="text-slate-500 font-medium">Validity Remaining</span>
                        <span
                          className={`font-bold ${
                            daysRemaining > 7
                              ? "text-emerald-600"
                              : daysRemaining > 0
                              ? "text-amber-600"
                              : "text-red-600"
                          }`}
                        >
                          {daysRemaining > 0
                            ? `${daysRemaining} day${daysRemaining > 1 ? "s" : ""} left`
                            : "Expired"}
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            daysRemaining > 7
                              ? "bg-emerald-500"
                              : daysRemaining > 0
                              ? "bg-amber-500"
                              : "bg-red-500"
                          }`}
                          style={{
                            width: `${Math.min(100, Math.max(0, (daysRemaining / 30) * 100))}%`,
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Limit Quotas Grid */}
                <div>
                  <h5 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
                    Plan Limit Quotas
                  </h5>
                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="bg-slate-50/70 p-3 rounded-xl border border-slate-200/80 text-center shadow-2xs">
                      <Building2 className="w-4 h-4 mx-auto text-blue-500 mb-1" />
                      <div className="text-[11px] text-slate-500 font-medium">Branches</div>
                      <div className="text-sm font-extrabold text-slate-900 mt-0.5">
                        {currentPlan.max_branches ?? "Unlimited"}
                      </div>
                    </div>

                    <div className="bg-slate-50/70 p-3 rounded-xl border border-slate-200/80 text-center shadow-2xs">
                      <Users className="w-4 h-4 mx-auto text-emerald-500 mb-1" />
                      <div className="text-[11px] text-slate-500 font-medium">Patients</div>
                      <div className="text-sm font-extrabold text-slate-900 mt-0.5">
                        {currentPlan.max_patients ?? "Unlimited"}
                      </div>
                    </div>

                    <div className="bg-slate-50/70 p-3 rounded-xl border border-slate-200/80 text-center shadow-2xs">
                      <CalendarDays className="w-4 h-4 mx-auto text-violet-500 mb-1" />
                      <div className="text-[11px] text-slate-500 font-medium">Appts</div>
                      <div className="text-sm font-extrabold text-slate-900 mt-0.5">
                        {currentPlan.max_appointments ?? "Unlimited"}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Included Entitlements */}
                {Array.isArray(currentPlan.allowed_features) &&
                  currentPlan.allowed_features.length > 0 && (
                    <div>
                      <h5 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
                        Included Entitlements
                      </h5>
                      <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1 text-xs">
                        {currentPlan.allowed_features.map((feat, idx) => (
                          <div
                            key={idx}
                            className="flex items-center gap-2 py-1.5 px-2.5 rounded-lg bg-slate-50 border border-slate-100 text-slate-700 font-medium"
                          >
                            <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 stroke-[2.5]" />
                            <span className="truncate">{formatFeatureName(feat)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center space-y-3">
                <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
                  <CreditCard className="w-7 h-7" />
                </div>
                <h4 className="text-base font-bold text-slate-800">No Plan Currently Active</h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  This user currently does not have an active subscription assigned. Select a plan from
                  the right to provision platform features.
                </p>
              </div>
            )}

            {/* Past Subscription History (if any) */}
            {history.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-700 uppercase tracking-wider">
                  <History className="w-4 h-4 text-slate-400" />
                  Subscription History
                </div>
                <div className="space-y-2">
                  {history.slice(0, 4).map((h, i) => (
                    <div
                      key={h.id || i}
                      className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-xs"
                    >
                      <div>
                        <span className="font-bold text-slate-800">{h.plan?.name || "Plan"}</span>
                        <span className="text-[11px] text-slate-400 block">
                          {formatDate(h.start_date)} - {formatDate(h.end_date)}
                        </span>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          h.status === "ACTIVE"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {h.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ========================================================= */}
          {/* RIGHT COLUMN: Assign Plan Form (MongoDB Atlas Inspired)  */}
          {/* ========================================================= */}
          <div className="lg:col-span-7 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                  Assign / Upgrade Plan
                </h3>
              </div>
              <span className="text-xs text-slate-500 font-medium">
                {availablePlans.length} plans available
              </span>
            </div>

            <form onSubmit={handleAssignPlan} className="space-y-5">
              {/* MongoDB Atlas Style Interactive Plan Cards */}
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-3">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  1. Select Plan Tier
                </label>

                <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
                  {availablePlans.map((plan) => {
                    const isSelected = selectedPlanId === plan.id;
                    return (
                      <div
                        key={plan.id}
                        onClick={() => setSelectedPlanId(plan.id)}
                        className={`relative rounded-xl p-4.5 transition-all duration-200 cursor-pointer border ${
                          isSelected
                            ? "border-blue-600 bg-blue-50/40 shadow-sm ring-2 ring-blue-500/20"
                            : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-xs"
                        }`}
                      >
                        {/* Card Top Row: Title, Badge, and Checkmark Tick */}
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-2.5">
                            <h4
                              className={`text-base font-bold ${
                                isSelected ? "text-blue-900" : "text-slate-900"
                              }`}
                            >
                              {plan.name}
                            </h4>
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                                plan.type === "BUNDLE"
                                  ? "bg-purple-100 text-purple-700"
                                  : plan.type === "MARKETING"
                                  ? "bg-amber-100 text-amber-700"
                                  : "bg-blue-100 text-blue-700"
                              }`}
                            >
                              {plan.type}
                            </span>
                          </div>

                          {/* MongoDB Atlas Style Tick Circle */}
                          <div className="flex items-center gap-3 shrink-0">
                            <div className="text-right">
                              <span className="text-base font-extrabold text-slate-900">
                                ₹{Number(plan.price_monthly || 0).toLocaleString("en-IN")}
                              </span>
                              <span className="text-xs text-slate-400 font-normal"> / mo</span>
                            </div>

                            <div
                              className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                                isSelected
                                  ? "bg-blue-600 text-white shadow-sm ring-2 ring-blue-300"
                                  : "border-2 border-slate-300 text-transparent"
                              }`}
                            >
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                            </div>
                          </div>
                        </div>

                        {/* Plan Description */}
                        {plan.description && (
                          <p className="text-xs text-slate-500 mt-1.5 line-clamp-2 leading-relaxed">
                            {plan.description}
                          </p>
                        )}

                        {/* Plan Specs / Limits Pill Bar */}
                        <div className="flex flex-wrap items-center gap-2 mt-3 pt-3 border-t border-slate-100 text-[11px] font-semibold text-slate-600">
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-slate-100">
                            <Building2 className="w-3 h-3 text-slate-400" />
                            {plan.max_branches ? `${plan.max_branches} Branches` : "Unlimited Branches"}
                          </span>
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-slate-100">
                            <Users className="w-3 h-3 text-slate-400" />
                            {plan.max_patients ? `${plan.max_patients} Patients` : "Unlimited Patients"}
                          </span>
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-slate-100">
                            <CalendarDays className="w-3 h-3 text-slate-400" />
                            {plan.max_appointments
                              ? `${plan.max_appointments} Appointments`
                              : "Unlimited Appointments"}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 2. Date Range Selection & Duration Presets */}
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-4">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  2. Subscription Duration & Dates
                </label>

                {/* Quick Duration Presets */}
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-medium text-slate-500">Quick Duration:</span>
                  {[
                    { label: "+1 Month", months: 1 },
                    { label: "+3 Months", months: 3 },
                    { label: "+6 Months", months: 6 },
                    { label: "+1 Year", months: 12 },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => applyDurationPreset(preset.months)}
                      className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-50 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 border border-slate-200 text-slate-700 shadow-2xs transition-colors cursor-pointer"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                {/* Date Inputs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1.5">
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs font-semibold rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1.5">
                      End Date (Expiry)
                    </label>
                    <input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-xs font-semibold rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    />
                  </div>
                </div>

                {/* Trial Checkbox */}
                <div className="pt-2 border-t border-slate-100">
                  <label className="flex items-center gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={isTrial}
                      onChange={(e) => setIsTrial(e.target.checked)}
                      className="w-4 h-4 rounded text-blue-600 border-slate-300 focus:ring-blue-500 cursor-pointer"
                    />
                    <span className="text-xs font-semibold text-slate-700">
                      Mark as Free Trial Plan (no billing or payment required)
                    </span>
                  </label>
                </div>
              </div>

              {/* Submit and Cancel Buttons */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => router.push(`/admin/users/${userId}`)}
                  className="px-5 py-2.5 text-xs font-bold rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || !selectedPlanId}
                  className="flex items-center gap-2 px-6 py-2.5 text-xs font-bold rounded-xl bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Assigning Plan...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      Assign & Activate Plan
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
