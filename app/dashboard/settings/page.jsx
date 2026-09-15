"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Cookies from "js-cookie";
import { apiFetch } from "@/lib/api";
import { toast } from "sonner";
import {
  User,
  Mail,
  Building2,
  Save,
  Loader2,
  Phone,
  Shield,
  ShieldCheck,
  ArrowRight,
  Crown,
  Sparkles,
  CheckCircle2,
  Lock,
  Monitor,
  ChevronRight,
  Calendar,
  Clock,
  Hourglass,
  CalendarDays,
  AlertCircle,
  Check,
} from "lucide-react";

export default function GeneralSettingsPage() {
  const isReadOnly = typeof window !== "undefined" && Cookies.get("is_read_only") === "true";
  const [personalForm, setPersonalForm] = useState({ first_name: "", last_name: "", phone: "" });
  const [emailForm, setEmailForm] = useState({ email: "" });
  const [orgForm, setOrgForm] = useState({ name: "" });
  const [subscription, setSubscription] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [mounted, setMounted] = useState(false);
  const [trialTimeRemaining, setTrialTimeRemaining] = useState("");

  const [loading, setLoading] = useState(true);
  const [savingCombined, setSavingCombined] = useState(false);

  useEffect(() => {
    setMounted(true);
    const fetchData = async () => {
      try {
        const [meRes, orgRes, subRes] = await Promise.all([
          apiFetch("/auth/me").catch(() => null),
          apiFetch("/organization/me").catch(() => null),
          apiFetch("/subscription/current", { requireAuth: true, skipCache: true }).catch(() => null),
        ]);

        if (meRes && meRes.ok) {
          const data = await meRes.json();
          const me = data.data;
          if (me) {
            setUserProfile(me);
            setPersonalForm({
              first_name: me.first_name || "",
              last_name: me.last_name || "",
              phone: me.phone || "",
            });
            setEmailForm({ email: me.email || "" });
          }
        }

        if (orgRes && orgRes.ok) {
          const data = await orgRes.json();
          const org = data.data;
          if (org) {
            setOrgForm({ name: org.name || "" });
          }
        }

        if (subRes && subRes.ok) {
          const data = await subRes.json();
          if (data) {
            setSubscription(data.data || data);
          }
        }
      } catch (err) {
        toast.error("Failed to load settings data.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const formatDateTime = (dateVal) => {
    if (!dateVal) return "";
    const d = new Date(dateVal);
    if (isNaN(d.getTime())) return "";
    return (
      d.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }) +
      " at " +
      d.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      })
    );
  };

  useEffect(() => {
    if (subscription && subscription.isTrial) {
      if (subscription.status === "EXPIRED") {
        setTrialTimeRemaining("Expired");
        return;
      }

      const updateTimer = () => {
        const rawEnd = subscription.end_date || userProfile?.planExpiresAt;
        const expiresAt = new Date(rawEnd).getTime();
        const now = new Date().getTime();
        const diff = expiresAt - now;

        if (diff <= 0 || isNaN(expiresAt)) {
          setTrialTimeRemaining("Expired");
          Cookies.set("is_read_only", "true", { expires: 7, secure: true, sameSite: "strict" });
          setSubscription((prev) => {
            if (prev && prev.status !== "EXPIRED") {
              return { ...prev, status: "EXPIRED", is_active: false };
            }
            return prev;
          });
        } else {
          const totalSeconds = Math.floor(diff / 1000);
          const days = Math.floor(totalSeconds / 86400);
          const hours = Math.floor((totalSeconds % 86400) / 3600);
          const minutes = Math.floor((totalSeconds % 3600) / 60);
          const seconds = totalSeconds % 60;

          const parts = [];
          if (days > 0) parts.push(`${days}d`);
          if (hours > 0 || days > 0) parts.push(`${hours}h`);
          parts.push(`${minutes}m`);
          parts.push(`${seconds}s`);

          setTrialTimeRemaining(`${parts.join(" ")} remaining`);
        }
      };

      updateTimer();
      const interval = setInterval(updateTimer, 1000);
      return () => clearInterval(interval);
    }
  }, [subscription, userProfile]);

  const getSubscriptionDetails = () => {
    let name = subscription?.plan?.name || subscription?.name;
    let key = subscription?.plan_key || subscription?.key || subscription?.type;
    let price = subscription?.plan?.price_monthly || subscription?.price_monthly;
    let maxBranches = subscription?.plan?.max_branches || subscription?.max_branches;
    let isActive = subscription?.is_active ?? (subscription?.status === "ACTIVE");
    const isExpired = subscription?.status === "EXPIRED";

    if (!name && typeof window !== "undefined") {
      name = localStorage.getItem("active_plan_name") || Cookies.get("active_plan_name");
      key = localStorage.getItem("active_plan_key") || Cookies.get("active_plan_key");
    }

    if (!name && !key) {
      return null;
    }

    const keyClean = (key || name || "").toLowerCase();
    const statusVal = isExpired ? "Expired" : (isActive ? "Active" : "Inactive");

    if (keyClean.includes("premium") || keyClean.includes("practice") || keyClean.includes("plan_3") || keyClean.includes("bundle")) {
      return {
        title: name || "Premium Growth Plan",
        price: price ? `₹${Number(price).toLocaleString("en-IN")}` : "₹9,999",
        type: "Software + Marketing + Website",
        branches: "1 Main Branch",
        features: [
          "Complete practice software + growth system",
          "DentCare360 Software",
          "Website & Appointment Booking",
          "Patient Review Automation",
          "20 Custom Social Media Graphics",
          "Google SEO & Business Profile",
          "Monthly Strategy & Analytics",
        ],
        status: statusVal,
      };
    } else if (keyClean.includes("growth") || keyClean.includes("plan_2")) {
      return {
        title: name || "Growth Plan",
        price: price ? `₹${Number(price).toLocaleString("en-IN")}` : "₹4,999",
        type: "Marketing & Website",
        branches: "Single Branch",
        features: [
          "Everything in Plan 1 + more to grow faster",
          "8 Reels",
          "12 Posters",
          "Weekly Stories",
          "Review Collection Campaign",
          "One-page Website",
          "WhatsApp CTA",
          "Monthly Strategy Call",
        ],
        status: statusVal,
      };
    } else if (keyClean.includes("ultra")) {
      return {
        title: name || "Ultra Pro Plan",
        price: price ? `₹${Number(price).toLocaleString("en-IN")}` : "₹4,999",
        type: "Software + Website",
        branches: maxBranches ? `${maxBranches} Branches` : "3 Branches",
        features: [
          "For multi-branch dental practices & enterprise",
          "3 Branch Mgmt",
          "Unlimited Appointments",
          "Custom Clinic Website Feature",
          "15 AI Event Poster Credits",
          "Staff Mgmt",
          "Procedure Catalog Mgmt",
          "WhatsApp SMS Integration",
          "Unlimited Patients Mgmt",
          "Invoice Mgmt",
          "Finance Mgmt",
        ],
        status: statusVal,
      };
    } else if (keyClean.includes("pro")) {
      return {
        title: name || "Pro Plan",
        price: price ? `₹${Number(price).toLocaleString("en-IN")}` : "₹1,999",
        type: "Software Only",
        branches: "1 Branch",
        features: [
          "For growing clinics & single location practices",
          "1 Branch Mgmt",
          "300 Appointments",
          "10 AI Event Poster Credits",
          "Finance Mgmt",
          "Procedure Catalog Mgmt",
          "WhatsApp SMS Integration",
          "100 Patients Mgmt",
          "Invoice Mgmt",
          "Staff Mgmt",
        ],
        status: statusVal,
      };
    } else {
      return {
        title: name || "Digital Presence Plan",
        price: price ? `₹${Number(price).toLocaleString("en-IN")}` : "₹1,999",
        type: "Marketing Base",
        branches: "Single Branch",
        features: [
          "Perfect for doctors using another clinic software",
          "Google Business Optimization",
          "Instagram Setup",
          "Facebook Setup",
          "Monthly 8 Posters",
          "2 Educational Reels",
          "Caption + Hashtags",
          "Monthly Report",
        ],
        status: statusVal,
      };
    }
  };

  const subDetails = getSubscriptionDetails();

  const getTimelineData = () => {
    // Determine start date (purchased / activated date)
    let startRaw = subscription?.start_date || userProfile?.planStartedAt || subscription?.created_at || subscription?.createdAt;
    // Determine end date (expiry date)
    let endRaw = subscription?.end_date || userProfile?.planExpiresAt;

    const now = new Date();
    let startDate = startRaw ? new Date(startRaw) : null;
    let endDate = endRaw ? new Date(endRaw) : null;

    // Graceful fallback if dates are not present in backend records
    if (!startDate || isNaN(startDate.getTime())) {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    }
    if (!endDate || isNaN(endDate.getTime())) {
      endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + 30);
    }

    const totalMs = Math.max(endDate.getTime() - startDate.getTime(), 1000);
    const elapsedMs = Math.max(0, Math.min(now.getTime() - startDate.getTime(), totalMs));
    const remainingMs = Math.max(0, endDate.getTime() - now.getTime());

    // Progress percentage
    const percentElapsed = Math.min(100, Math.max(0, Math.round((elapsedMs / totalMs) * 100)));
    const percentRemaining = 100 - percentElapsed;

    const totalDays = Math.max(1, Math.round(totalMs / (1000 * 60 * 60 * 24)));
    const elapsedDays = Math.min(totalDays, Math.round(elapsedMs / (1000 * 60 * 60 * 24)));
    const remainingDays = Math.max(0, Math.ceil(remainingMs / (1000 * 60 * 60 * 24)));

    const isExpired = remainingMs <= 0 || subscription?.status === "EXPIRED" || userProfile?.planStatus === "EXPIRED";

    const formatDate = (d) => {
      return d.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    };

    const formatTime = (d) => {
      return d.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
    };

    return {
      startDate,
      endDate,
      totalDays,
      elapsedDays,
      remainingDays,
      percentElapsed,
      percentRemaining,
      isExpired,
      formattedStart: formatDate(startDate),
      startTime: formatTime(startDate),
      formattedEnd: formatDate(endDate),
      endTime: formatTime(endDate),
    };
  };

  const timeline = getTimelineData();

  const handleCombinedSubmit = async (e) => {
    if (e) e.preventDefault();

    if (personalForm.first_name && !/^[a-zA-Z\s]+$/.test(personalForm.first_name)) {
      toast.error("First name must contain only alphabets.");
      return;
    }
    if (personalForm.last_name && !/^[a-zA-Z\s]+$/.test(personalForm.last_name)) {
      toast.error("Last name must contain only alphabets.");
      return;
    }
    if (personalForm.phone && !/^[0-9]{10}$/.test(personalForm.phone)) {
      toast.error("Phone number must be exactly 10 digits.");
      return;
    }

    setSavingCombined(true);
    try {
      const promises = [];

      if (personalForm.first_name || personalForm.last_name || personalForm.phone) {
        promises.push(
          apiFetch("/auth/me/profile", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(personalForm),
          })
        );
      }

      if (emailForm.email) {
        promises.push(
          apiFetch("/auth/me/email", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(emailForm),
          })
        );
      }

      if (orgForm.name) {
        promises.push(
          apiFetch("/organization/me", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(orgForm),
          })
        );
      }

      await Promise.all(promises);
      toast.success("Settings updated successfully!");
    } catch (err) {
      toast.error(err.message || "Failed to update settings.");
    } finally {
      setSavingCombined(false);
    }
  };

  return (
    <div className="space-y-6 pb-12 max-w-[860px] mx-auto pt-2">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">Profile</h1>
        <p className="text-xs text-slate-400 font-medium mt-0.5">
          Manage your personal information, login credentials, and clinic details.
        </p>
      </div>

      <div className="space-y-6">
        {/* 1. ACTIVE SUBSCRIPTION CARD (Matching design screenshot) */}
        {mounted && subDetails ? (
          <div
            className="bg-[#fffdf5] border border-amber-200/90 rounded-2xl p-6 relative overflow-hidden shadow-2xs animate-fade-in-up"
            style={{ animationFillMode: 'both', animationDelay: '0ms' }}
          >
            {/* Top Right Ribbon Badge */}
            <div className={`absolute top-0 right-0 px-3.5 py-1 text-slate-950 font-black text-[10px] uppercase tracking-wider rounded-bl-xl shadow-2xs flex items-center gap-1.5 ${subscription?.isTrial ? (subscription.status === "EXPIRED" ? "bg-rose-600 text-white" : "bg-purple-600 text-white") : (subDetails.status === "Active" ? "bg-[#fbbf24]" : "bg-rose-500 text-white")}`}>
              <Crown size={12} className={`fill-current ${(!subscription?.isTrial && subDetails.status === "Active") ? "text-slate-950" : "text-white"}`} />
              <span>
                {subscription?.isTrial
                  ? subscription.status === "EXPIRED"
                    ? "EXPIRED TRIAL"
                    : "ACTIVE TRIAL"
                  : subDetails.status === "Active"
                    ? "ACTIVE SUBSCRIPTION"
                    : "EXPIRED PLAN"}
              </span>
            </div>

            {/* Top Title & Price Section */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-full bg-[#fde68a] text-slate-950 flex items-center justify-center shrink-0 font-black shadow-2xs">
                  <Crown size={22} className="fill-slate-950 text-slate-950" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-black text-slate-900 leading-tight">
                      {subDetails.title}
                    </h2>
                    {subDetails.status === "Active" && (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold border flex items-center gap-1 bg-emerald-100 text-emerald-700 border-emerald-200">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                        <span>✓ Active</span>
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-medium text-slate-500 mt-0.5">
                    {subDetails.type} • {subDetails.branches}
                  </p>

                  {subscription?.isTrial && subscription.status !== "EXPIRED" && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      <div className="inline-flex flex-wrap items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold border bg-purple-50 text-purple-700 border-purple-200 shadow-2xs">
                        <span className="flex items-center gap-1.5">
                          <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-purple-600"></span>
                          </span>
                          <span className="text-purple-950 font-black">Trial Status: Active</span>
                        </span>
                        {(subscription?.end_date || userProfile?.planExpiresAt) && (
                          <>
                            <span className="text-purple-300 hidden sm:inline">•</span>
                            <span className="font-semibold text-purple-800 flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5 text-purple-600 inline shrink-0" />
                              <span>Valid Till: {formatDateTime(subscription?.end_date || userProfile?.planExpiresAt)}</span>
                            </span>
                          </>
                        )}
                        <span className="text-purple-300 hidden sm:inline">•</span>
                        <span className="bg-purple-200/80 text-purple-950 font-extrabold px-2.5 py-0.5 rounded-lg flex items-center gap-1.5 shadow-2xs">
                          <Clock className="w-3.5 h-3.5 text-purple-700 shrink-0" />
                          <span>{trialTimeRemaining}</span>
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="text-left sm:text-right bg-white px-4 py-2 rounded-xl border border-amber-100 shadow-2xs shrink-0">
                <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
                  PLAN PRICE
                </p>
                <p className="text-xl font-black text-amber-600">
                  {subDetails.price} <span className="text-xs font-medium text-slate-400">/mo</span>
                </p>
              </div>
            </div>

            {/* Plan Validity Timeline & Remaining Time Progress Bar */}
            {timeline && (
              <div className="bg-white rounded-xl border border-amber-200/90 p-4 sm:p-5 mb-5 shadow-2xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3.5 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 border border-amber-200/70 shadow-2xs">
                      <Calendar className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                        <span>Plan Validity & Timeline</span>
                      </h3>
                      <p className="text-[11px] font-semibold text-slate-500 mt-0.5">
                        {timeline.isExpired
                          ? "Validity ended • Please renew to maintain uninterrupted access"
                          : `Active billing cycle duration: ${timeline.totalDays} Days`}
                      </p>
                    </div>
                  </div>

                  {/* Remaining Days Badge */}
                  <div className="self-start sm:self-auto shrink-0">
                    <div
                      className={`px-3 py-1 rounded-full text-xs font-black flex items-center gap-1.5 border shadow-2xs ${
                        timeline.isExpired
                          ? "bg-rose-50 text-rose-700 border-rose-200"
                          : timeline.remainingDays <= 5
                          ? "bg-amber-50 text-amber-800 border-amber-300 animate-pulse"
                          : "bg-emerald-50 text-emerald-800 border-emerald-200"
                      }`}
                    >
                      {timeline.isExpired ? (
                        <AlertCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                      ) : (
                        <Clock className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      )}
                      <span>
                        {timeline.isExpired
                          ? "Plan Expired"
                          : `${timeline.remainingDays} ${timeline.remainingDays === 1 ? "Day" : "Days"} Remaining`}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Progress Bar & Indicators */}
                <div className="pt-4 space-y-3">
                  <div className="flex items-center justify-between text-xs font-bold flex-wrap gap-2">
                    <span className="text-slate-600 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0"></span>
                      <span>Time Elapsed:</span>
                      <strong className="text-slate-900 font-extrabold">{timeline.elapsedDays} Days ({timeline.percentElapsed}%)</strong>
                    </span>
                    <span className="text-slate-600 flex items-center gap-1.5">
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          timeline.isExpired
                            ? "bg-rose-500"
                            : timeline.remainingDays <= 5
                            ? "bg-amber-500"
                            : "bg-emerald-500"
                        }`}
                      ></span>
                      <span>Remaining:</span>
                      <strong
                        className={
                          timeline.isExpired
                            ? "text-rose-600 font-black"
                            : timeline.remainingDays <= 5
                            ? "text-amber-700 font-black"
                            : "text-emerald-700 font-black"
                        }
                      >
                        {timeline.isExpired ? "0 Days (0%)" : `${timeline.remainingDays} Days (${timeline.percentRemaining}%)`}
                      </strong>
                    </span>
                  </div>

                  {/* Progress Bar Track */}
                  <div className="relative w-full h-3.5 bg-slate-100/90 rounded-full overflow-hidden p-0.5 border border-slate-200/90 shadow-inner">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ease-out shadow-xs ${
                        timeline.isExpired
                          ? "bg-rose-500 w-full"
                          : timeline.remainingDays <= 5
                          ? "bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400"
                          : "bg-gradient-to-r from-emerald-400 via-teal-400 to-blue-600"
                      }`}
                      style={{ width: `${Math.max(timeline.percentElapsed, 3)}%` }}
                    />
                  </div>

                  {/* Connected Timeline Milestones */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 text-xs">
                    {/* Start Point */}
                    <div className="flex items-start gap-2.5">
                      <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-200 mt-0.5 shadow-2xs">
                        <Check size={12} className="stroke-[3]" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          Purchased / Started
                        </span>
                        <span className="font-black text-slate-800 text-xs sm:text-[13px] mt-0.5">
                          {timeline.formattedStart}
                        </span>
                        {timeline.startTime && (
                          <span className="text-[10px] font-semibold text-slate-400">
                            {timeline.startTime}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Middle Indicator */}
                    <div className="hidden sm:flex flex-col items-center justify-center text-center bg-slate-50/80 px-3 py-1.5 rounded-lg border border-slate-100">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        Cycle Progress
                      </span>
                      <span className="text-xs font-black text-slate-700 mt-0.5">
                        {timeline.isExpired ? "100% Completed" : `${timeline.percentElapsed}% Elapsed`}
                      </span>
                    </div>

                    {/* End Point */}
                    <div className="flex items-start justify-end gap-2.5 text-right">
                      <div className="flex flex-col items-end">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          Expiry / Renewal
                        </span>
                        <span className={`font-black text-xs sm:text-[13px] mt-0.5 ${timeline.isExpired ? "text-rose-600" : "text-slate-800"}`}>
                          {timeline.formattedEnd}
                        </span>
                        {timeline.endTime && (
                          <span className="text-[10px] font-semibold text-slate-400">
                            {timeline.endTime}
                          </span>
                        )}
                      </div>
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border mt-0.5 shadow-2xs ${timeline.isExpired ? "bg-rose-100 text-rose-700 border-rose-200" : "bg-blue-100 text-blue-700 border-blue-200"}`}>
                        <CalendarDays size={12} className="stroke-[2.5]" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Features Box */}
            <div className="bg-white rounded-xl border border-amber-100/90 p-4 mb-5 shadow-2xs">
              <p className="text-[11px] font-black tracking-wider text-slate-700 uppercase flex items-center gap-1.5 mb-3">
                <Sparkles size={13} className="text-amber-500 fill-amber-500" />
                <span>INCLUDED FEATURES & LIMITS</span>
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs font-semibold text-slate-700">
                {subDetails.features.map((feat, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                      <CheckCircle2 size={12} className="text-emerald-600" />
                    </div>
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Footer */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
              <p className="text-xs text-slate-500 font-medium">
                Want to unlock more branches, website features, or AI event poster credits?
              </p>
              <Link
                href="/pricing"
                className="px-5 py-2.5 bg-[#fbbf24] hover:bg-[#f59e0b] text-slate-950 font-black text-xs rounded-xl transition-all shadow-2xs flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <span>Upgrade / Change Plan</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        ) : (
          <div
            className="bg-white rounded-2xl p-6 mb-8 border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4 relative overflow-hidden animate-fade-in-up"
            style={{ animationFillMode: 'both', animationDelay: '0ms' }}
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
                <Crown size={22} className="text-slate-400" />
              </div>
              <div>
                <h2 className="text-xl font-black text-slate-900 leading-tight">No Active Plan</h2>
                <p className="text-xs font-medium text-slate-500 mt-0.5">Subscribe to unlock premium software features, branches, and marketing.</p>
              </div>
            </div>
            <Link
              href="/pricing"
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl transition-all shadow-md flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <span>View Plans</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        )}

        {/* 2. PERSONAL DETAILS CARD */}
        <div
          className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-2xs animate-fade-in-up"
          style={{ animationFillMode: 'both', animationDelay: '100ms' }}
        >
          <form onSubmit={handleCombinedSubmit} className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-2">
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                  <User size={20} />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900 leading-tight">
                    Personal Details
                  </h2>
                  <p className="text-xs font-medium text-slate-400 mt-0.5">
                    Update your personal and organization information.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100 shrink-0">
                <ShieldCheck size={14} /> Your information is secure
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">First Name</label>
                <div className="relative flex items-center">
                  <User className="absolute left-3.5 text-slate-400 w-4 h-4" />
                  <input
                    type="text"
                    className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                    value={personalForm.first_name}
                    onChange={(e) =>
                      setPersonalForm({ ...personalForm, first_name: e.target.value })
                    }
                    placeholder="Parth"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Last Name</label>
                <div className="relative flex items-center">
                  <User className="absolute left-3.5 text-slate-400 w-4 h-4" />
                  <input
                    type="text"
                    className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                    value={personalForm.last_name}
                    onChange={(e) =>
                      setPersonalForm({ ...personalForm, last_name: e.target.value })
                    }
                    placeholder="Vaghela"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Phone Number</label>
                <div className="relative flex items-center">
                  <Phone className="absolute left-3.5 text-slate-400 w-4 h-4" />
                  <input
                    type="text"
                    maxLength={10}
                    className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                    value={personalForm.phone}
                    onChange={(e) =>
                      setPersonalForm({
                        ...personalForm,
                        phone: e.target.value.replace(/\D/g, ""),
                      })
                    }
                    placeholder="9632587410"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Email Address</label>
                <div className="relative flex items-center">
                  <Mail className="absolute left-3.5 text-slate-400 w-4 h-4" />
                  <input
                    type="email"
                    className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                    value={emailForm.email}
                    onChange={(e) => setEmailForm({ ...emailForm, email: e.target.value })}
                    placeholder="parthvaghela1407@gmail.com"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Organization / Clinic Name
              </label>
              <div className="relative flex items-center">
                <Building2 className="absolute left-3.5 text-slate-400 w-4 h-4" />
                <input
                  type="text"
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                  value={orgForm.name}
                  onChange={(e) => setOrgForm({ ...orgForm, name: e.target.value })}
                  placeholder="Parth Dental Clinic"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={savingCombined || isReadOnly}
                className="px-6 py-2.5 bg-[#4f46e5] hover:bg-[#4338ca] text-white font-extrabold text-xs rounded-xl transition-all shadow-sm flex items-center gap-2 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {savingCombined ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <Save size={15} />
                )}
                <span>Save Personal Details</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
