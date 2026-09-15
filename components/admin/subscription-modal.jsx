"use client";

import React, { useState, useEffect } from "react";
import {
  X,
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
} from "lucide-react";
import { apiFetch, globalApiCache } from "@/lib/api";
import { toast } from "sonner";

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

export default function SubscriptionModal({
  isOpen,
  onClose,
  userId,
  user,
  onPlanAssigned,
}) {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [currentSubData, setCurrentSubData] = useState(null);
  const [availablePlans, setAvailablePlans] = useState([]);
  
  // Assignment Form State
  const [selectedPlanId, setSelectedPlanId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isTrial, setIsTrial] = useState(false);

  // Initialize dates
  useEffect(() => {
    if (!isOpen) return;

    const today = new Date();
    const todayStr = today.toISOString().split("T")[0];
    setStartDate(todayStr);

    const oneMonthLater = new Date(today);
    oneMonthLater.setMonth(oneMonthLater.getMonth() + 1);
    setEndDate(oneMonthLater.toISOString().split("T")[0]);
    setIsTrial(false);
  }, [isOpen]);

  // Load current subscription & available system plans
  useEffect(() => {
    if (!isOpen || !userId) return;

    let isMounted = true;
    async function fetchData() {
      setLoading(true);
      try {
        const [subRes, plansRes] = await Promise.all([
          apiFetch(`/admin/users/${userId}/subscription`, { skipCache: true }),
          apiFetch("/admin/plans", { skipCache: true }),
        ]);

        if (isMounted) {
          if (subRes.ok) {
            const subData = await subRes.json();
            setCurrentSubData(subData.data || subData);
          }

          if (plansRes.ok) {
            const pData = await plansRes.json();
            const plans = pData.data || pData || [];
            // Filter active plans
            const activePlans = plans.filter((p) => p.is_active !== false);
            setAvailablePlans(activePlans);

            // Pre-select plan if user already has one, else select first plan
            if (activePlans.length > 0) {
              const currentPlanId =
                currentSubData?.currentSubscription?.plan_id ||
                activePlans.find(
                  (p) =>
                    p.name?.toLowerCase() ===
                    currentSubData?.user?.plan?.toLowerCase()
                )?.id;

              setSelectedPlanId(currentPlanId || activePlans[0].id);
            }
          }
        }
      } catch (err) {
        console.error("Error loading subscription data:", err);
        toast.error("Failed to load subscription details.");
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchData();
    return () => {
      isMounted = false;
    };
  }, [isOpen, userId]);

  // Helper for quick duration presets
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

        // Invalidate cache
        globalApiCache.invalidate(`/admin/users/${userId}/subscription`);
        globalApiCache.invalidate(`/admin/users/${userId}`);
        globalApiCache.invalidate(`/staff/${userId}`);
        globalApiCache.invalidate(`/admin/users`);
        globalApiCache.invalidate(`/admin/dashboard?user_id=${userId}`);

        // Refresh current subscription view with skipCache
        const subRes = await apiFetch(`/admin/users/${userId}/subscription`, { skipCache: true });
        if (subRes.ok) {
          const subData = await subRes.json();
          setCurrentSubData(subData.data || subData);
        }

        // Notify parent to refresh user view
        if (onPlanAssigned) {
          onPlanAssigned();
        }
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

  if (!isOpen) return null;

  const currentSub = currentSubData?.currentSubscription;
  const currentPlan = currentSub?.plan;
  const currentStatus = currentSub?.status || currentSubData?.user?.planStatus || "INACTIVE";
  const daysRemaining = currentSub?.end_date ? getDaysRemaining(currentSub.end_date) : null;
  const selectedPlan = availablePlans.find((p) => p.id === selectedPlanId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-6xl max-h-[92vh] flex flex-col bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200/80 bg-slate-50/60 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600 shadow-sm">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-slate-900">Subscription Management</h3>
                <span className="px-2 py-0.5 text-xs font-semibold rounded-md bg-blue-50 text-blue-700 border border-blue-200">
                  {user?.role || "OWNER"}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Manage assigned tier, validity timeframe, and system entitlements for{" "}
                <span className="font-semibold text-slate-700">
                  {user?.first_name} {user?.last_name}
                </span>{" "}
                {user?.organization?.name && `(${user.organization.name})`}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content - Two Column Layout */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-24 text-slate-500 gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
              <p className="text-sm font-medium">Loading subscription and plans...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* ========================================================= */}
              {/* LEFT COLUMN: Assigned Plan (Current Status) (5 cols)     */}
              {/* ========================================================= */}
              <div className="lg:col-span-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                    <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                      Currently Assigned Plan
                    </h4>
                  </div>
                  {currentPlan && (
                    <span className="text-xs text-slate-500 font-medium">
                      Plan ID: {currentPlan.id?.substring(0, 8)}...
                    </span>
                  )}
                </div>

                {currentPlan ? (
                  <div className="bg-gradient-to-br from-white to-slate-50/50 rounded-xl border border-slate-200 shadow-sm p-5 space-y-5">
                    {/* Plan Name & Pricing */}
                    <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100">
                      <div>
                        <div className="flex items-center gap-2">
                          <h5 className="text-xl font-extrabold text-slate-900">
                            {currentPlan.name}
                          </h5>
                          {currentSubData?.user?.isTrial && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-700 uppercase tracking-wider">
                              Trial
                            </span>
                          )}
                        </div>
                        <span className="inline-block mt-1 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-slate-100 text-slate-700">
                          {currentPlan.type || "SOFTWARE"}
                        </span>
                      </div>

                      <div className="text-right">
                        <div className="text-xl font-extrabold text-blue-600">
                          ₹{Number(currentPlan.price_monthly || 0).toLocaleString("en-IN")}
                        </div>
                        <div className="text-[11px] text-slate-400 font-medium">per month</div>
                      </div>
                    </div>

                    {/* Status & Validity Card */}
                    <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200/70 space-y-2.5">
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

                      <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-200/50">
                        <span className="text-slate-500 font-medium">Billing Period</span>
                        <span className="font-semibold text-slate-800">
                          {formatDate(currentSub?.start_date)} - {formatDate(currentSub?.end_date)}
                        </span>
                      </div>

                      {daysRemaining !== null && (
                        <div className="pt-2 border-t border-slate-200/50">
                          <div className="flex items-center justify-between text-[11px] mb-1">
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
                          <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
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

                    {/* Limit Counters */}
                    <div>
                      <h6 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
                        Plan Limit Quotas
                      </h6>
                      <div className="grid grid-cols-3 gap-2">
                        <div className="bg-white p-2.5 rounded-lg border border-slate-200 text-center shadow-2xs">
                          <Building2 className="w-4 h-4 mx-auto text-blue-500 mb-1" />
                          <div className="text-[11px] text-slate-500 font-medium">Branches</div>
                          <div className="text-sm font-extrabold text-slate-900 mt-0.5">
                            {currentPlan.max_branches ?? "Unlimited"}
                          </div>
                        </div>

                        <div className="bg-white p-2.5 rounded-lg border border-slate-200 text-center shadow-2xs">
                          <Users className="w-4 h-4 mx-auto text-emerald-500 mb-1" />
                          <div className="text-[11px] text-slate-500 font-medium">Patients</div>
                          <div className="text-sm font-extrabold text-slate-900 mt-0.5">
                            {currentPlan.max_patients ?? "Unlimited"}
                          </div>
                        </div>

                        <div className="bg-white p-2.5 rounded-lg border border-slate-200 text-center shadow-2xs">
                          <CalendarDays className="w-4 h-4 mx-auto text-violet-500 mb-1" />
                          <div className="text-[11px] text-slate-500 font-medium">Appts</div>
                          <div className="text-sm font-extrabold text-slate-900 mt-0.5">
                            {currentPlan.max_appointments ?? "Unlimited"}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Included Features Checklist */}
                    {Array.isArray(currentPlan.allowed_features) &&
                      currentPlan.allowed_features.length > 0 && (
                        <div>
                          <h6 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
                            Included Entitlements
                          </h6>
                          <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1 text-xs">
                            {currentPlan.allowed_features.map((feat, idx) => (
                              <div
                                key={idx}
                                className="flex items-center gap-2 py-1 px-2 rounded-md bg-white border border-slate-100 text-slate-700"
                              >
                                <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                                <span className="truncate">{formatFeatureName(feat)}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                  </div>
                ) : (
                  <div className="bg-slate-50 rounded-xl border border-dashed border-slate-300 p-8 text-center space-y-3">
                    <div className="w-12 h-12 rounded-full bg-slate-200 flex items-center justify-center mx-auto text-slate-400">
                      <CreditCard className="w-6 h-6" />
                    </div>
                    <h5 className="text-sm font-bold text-slate-800">No Plan Currently Active</h5>
                    <p className="text-xs text-slate-500 max-w-xs mx-auto">
                      This user does not have an active subscription assigned. Select a plan from the
                      right to grant access.
                    </p>
                    <div className="pt-2">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600">
                        Select a plan on the right <ArrowRight className="w-3.5 h-3.5" />
                      </span>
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
                    <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                      Assign / Upgrade Plan
                    </h4>
                  </div>
                  <span className="text-xs text-slate-500 font-medium">
                    {availablePlans.length} plans available
                  </span>
                </div>

                <form onSubmit={handleAssignPlan} className="space-y-5">
                  {/* MongoDB Atlas Style Interactive Plan Cards */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
                      1. Select Plan Tier
                    </label>

                    <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                      {availablePlans.map((plan) => {
                        const isSelected = selectedPlanId === plan.id;
                        return (
                          <div
                            key={plan.id}
                            onClick={() => setSelectedPlanId(plan.id)}
                            className={`relative rounded-xl p-4 transition-all duration-200 cursor-pointer border ${
                              isSelected
                                ? "border-blue-600 bg-blue-50/40 shadow-md ring-2 ring-blue-500/20"
                                : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-xs"
                            }`}
                          >
                            {/* Card Top Row: Title, Badge, and Checkmark Tick */}
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-center gap-2.5">
                                <h5
                                  className={`text-base font-bold ${
                                    isSelected ? "text-blue-900" : "text-slate-900"
                                  }`}
                                >
                                  {plan.name}
                                </h5>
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
                              <p className="text-xs text-slate-500 mt-1.5 line-clamp-2">
                                {plan.description}
                              </p>
                            )}

                            {/* Plan Specs / Limits Pill Bar */}
                            <div className="flex flex-wrap items-center gap-2 mt-3 pt-3 border-t border-slate-100 text-[11px] font-semibold text-slate-600">
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100">
                                <Building2 className="w-3 h-3 text-slate-400" />
                                {plan.max_branches ? `${plan.max_branches} Branches` : "Unlimited Branches"}
                              </span>
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100">
                                <Users className="w-3 h-3 text-slate-400" />
                                {plan.max_patients ? `${plan.max_patients} Patients` : "Unlimited Patients"}
                              </span>
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100">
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
                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-3">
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
                          className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-white hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 border border-slate-200 text-slate-700 shadow-2xs transition-colors cursor-pointer"
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>

                    {/* Date Inputs */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          Start Date
                        </label>
                        <input
                          type="date"
                          value={startDate}
                          onChange={(e) => setStartDate(e.target.value)}
                          className="w-full px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          End Date (Expiry)
                        </label>
                        <input
                          type="date"
                          value={endDate}
                          onChange={(e) => setEndDate(e.target.value)}
                          className="w-full px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                        />
                      </div>
                    </div>

                    {/* Trial Checkbox */}
                    <div className="pt-2 border-t border-slate-200/60">
                      <label className="flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={isTrial}
                          onChange={(e) => setIsTrial(e.target.checked)}
                          className="w-4 h-4 rounded text-blue-600 border-slate-300 focus:ring-blue-500 cursor-pointer"
                        />
                        <span className="text-xs font-semibold text-slate-700">
                          Mark as Free Trial Plan (no payment billed)
                        </span>
                      </label>
                    </div>
                  </div>

                  {/* Submit and Cancel Buttons */}
                  <div className="flex items-center justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-4 py-2 text-xs font-bold rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting || !selectedPlanId}
                      className="flex items-center gap-2 px-5 py-2 text-xs font-bold rounded-lg bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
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
      </div>
    </div>
  );
}
