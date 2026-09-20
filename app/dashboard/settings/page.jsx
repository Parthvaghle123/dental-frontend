"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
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
  Calendar,
  Clock,
  Hourglass,
  CalendarDays,
  AlertCircle,
  Check,
  Zap,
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
    const timer = setTimeout(() => setMounted(true), 0);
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
    return () => clearTimeout(timer);
  }, []);

  const formatDateTime = (dateVal) => {
    if (!dateVal) return "";
    const d = new Date(dateVal);
    if (isNaN(d.getTime())) return "";
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const day = d.getDate() < 10 ? "0" + d.getDate() : d.getDate();
    let hours = d.getHours();
    const minutes = d.getMinutes();
    const ampm = hours >= 12 ? "pm" : "am";
    hours = hours % 12;
    hours = hours ? hours : 12;
    const hoursStr = hours < 10 ? "0" + hours : hours;
    const minutesStr = minutes < 10 ? "0" + minutes : minutes;
    return `${day} ${months[d.getMonth()]} ${d.getFullYear()} at ${hoursStr}:${minutesStr} ${ampm}`;
  };

  useEffect(() => {
    if (subscription && subscription.isTrial) {
      const updateTimer = () => {
        if (subscription.status === "EXPIRED") {
          setTrialTimeRemaining("Expired");
          return;
        }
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
          "Priority Support",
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
      const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
    };

    const formatTime = (d) => {
      let hours = d.getHours();
      const minutes = d.getMinutes();
      const ampm = hours >= 12 ? "pm" : "am";
      hours = hours % 12;
      hours = hours ? hours : 12;
      const hoursStr = hours < 10 ? "0" + hours : hours;
      const minutesStr = minutes < 10 ? "0" + minutes : minutes;
      return `${hoursStr}:${minutesStr} ${ampm}`;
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
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Profile</h1>
        <p className="text-xs text-slate-400 font-medium mt-0.5">
          Manage your personal information, login credentials, and clinic details.
        </p>
      </div>

      <div className="space-y-6">
        {/* 1. ACTIVE SUBSCRIPTION / PLAN CARD */}
        {mounted && subDetails ? (
          <div
            className="bg-gradient-to-r from-[#fffbf0] via-[#fffdfa] to-[#ffffff] border border-amber-200/80 rounded-3xl p-6 sm:p-7 relative overflow-hidden shadow-2xs"
          >
            {/* Top Right Ribbon Badge */}
            <div className={`absolute top-0 right-0 px-4 py-1.5 font-black text-[11px] uppercase tracking-wider rounded-bl-2xl shadow-2xs flex items-center gap-1.5 ${
              subscription?.isTrial
                ? subscription.status === "EXPIRED"
                  ? "bg-rose-600 text-white"
                  : "bg-[#7c3aed] text-white"
                : subDetails.status === "Active"
                ? "bg-[#fbbf24] text-slate-950"
                : "bg-rose-500 text-white"
            }`}>
              <Crown size={13} className={`fill-current ${(!subscription?.isTrial && subDetails.status === "Active") ? "text-slate-950" : "text-white"}`} />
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
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-[#fde68a] text-slate-950 flex items-center justify-center shrink-0 shadow-2xs">
                  <Crown size={24} className="fill-slate-950 text-slate-950" />
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block mb-0.5">
                    YOUR PLAN
                  </span>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h2 className="text-2xl font-black text-slate-900 tracking-tight leading-tight">
                      {subDetails.title.replace(/ Plan$/i, "")}
                    </h2>
                    {subDetails.status === "Active" && (
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold border flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border-emerald-200/80">
                        <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                        <span>Active</span>
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-medium text-slate-500 mt-1">
                    {subDetails.type} • {subDetails.branches}
                  </p>
                </div>
              </div>

              {/* Plan Price Box */}
              <div className="text-left sm:text-right bg-white/90 backdrop-blur-xs px-5 py-3 rounded-2xl border border-amber-100 shadow-2xs shrink-0 self-start sm:self-auto">
                <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
                  PLAN PRICE
                </p>
                <p className="text-2xl font-black text-[#d97706] tracking-tight mt-0.5">
                  {subDetails.price} <span className="text-xs font-medium text-slate-400">/mo</span>
                </p>
              </div>
            </div>

            {/* Trial Status Pills Row */}
            {subscription?.isTrial && subscription.status !== "EXPIRED" && (
              <div className="flex flex-wrap items-center gap-2.5 mt-3 pt-1">
                <div className="px-3.5 py-1.5 rounded-xl text-xs font-bold border bg-[#f5f3ff] text-[#7c3aed] border-purple-200/90 flex items-center gap-2 shadow-2xs">
                  <Clock className="w-3.5 h-3.5 text-[#7c3aed] shrink-0" />
                  <span>Trial Active</span>
                </div>

                {(subscription?.end_date || userProfile?.planExpiresAt) && (
                  <div className="px-3.5 py-1.5 rounded-xl text-xs font-bold border bg-[#f5f3ff] text-[#7c3aed] border-purple-200/90 flex items-center gap-2 shadow-2xs">
                    <Calendar className="w-3.5 h-3.5 text-[#7c3aed] shrink-0" />
                    <span>Valid Till: {formatDateTime(subscription?.end_date || userProfile?.planExpiresAt)}</span>
                  </div>
                )}

                {trialTimeRemaining && (
                  <div className="px-3.5 py-1.5 rounded-xl text-xs font-bold border bg-[#f5f3ff] text-[#7c3aed] border-purple-200/90 flex items-center gap-2 shadow-2xs">
                    <Hourglass className="w-3.5 h-3.5 text-[#7c3aed] shrink-0" />
                    <span>{trialTimeRemaining}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          <div
            className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-4"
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

        {/* 2. PLAN VALIDITY & TIMELINE CARD */}
        {mounted && timeline && (
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-7 shadow-2xs space-y-5">
            {/* Timeline Header Row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 border border-amber-200/60 shadow-2xs">
                  <CalendarDays className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-black text-slate-900 leading-tight">
                    Plan Validity & Timeline
                  </h3>
                  <p className="text-xs font-medium text-slate-400 mt-0.5">
                    {timeline.isExpired
                      ? "Validity ended • Please renew to maintain uninterrupted access"
                      : `Active billing cycle duration: ${timeline.totalDays} Days`}
                  </p>
                </div>
              </div>

              {/* Remaining Days Badge */}
              <div className="self-start sm:self-auto shrink-0">
                <div
                  className={`px-3.5 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 border shadow-2xs ${
                    timeline.isExpired
                      ? "bg-rose-50 text-rose-700 border-rose-200"
                      : timeline.remainingDays <= 5
                      ? "bg-amber-50 text-amber-800 border-amber-300 animate-pulse"
                      : "bg-emerald-50 text-emerald-700 border-emerald-200/80"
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

            {/* Progress Indicators & Track */}
            <div className="space-y-2.5 pt-1">
              <div className="flex items-center justify-between text-xs font-semibold flex-wrap gap-2">
                <span className="text-slate-600 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-600 shrink-0"></span>
                  <span>Time Elapsed:</span>
                  <strong className="text-slate-900 font-extrabold">{timeline.elapsedDays} Days ({timeline.percentElapsed}%)</strong>
                </span>
                <span className="text-slate-600 flex items-center gap-2">
                  <span
                    className={`w-2.5 h-2.5 rounded-full shrink-0 ${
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
                        : "text-slate-900 font-extrabold"
                    }
                  >
                    {timeline.isExpired ? "0 Days (0%)" : `${timeline.remainingDays} Days (${timeline.percentRemaining}%)`}
                  </strong>
                </span>
              </div>

              {/* Progress Bar Track with % at right */}
              <div className="flex items-center gap-3">
                <div className="relative flex-1 h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ease-out ${
                      timeline.isExpired
                        ? "bg-rose-500 w-full"
                        : timeline.remainingDays <= 5
                        ? "bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400"
                        : "bg-gradient-to-r from-[#10b981] via-[#06b6d4] to-[#2563eb]"
                    }`}
                    style={{ width: `${Math.max(timeline.percentElapsed, 2)}%` }}
                  />
                </div>
                <span className="text-xs font-black text-slate-700 shrink-0">
                  {timeline.percentElapsed}%
                </span>
              </div>
            </div>

            {/* 3 Milestone Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1">
              {/* Box 1: Purchased / Started */}
              <div className="bg-[#fcfdfe] border border-slate-100 rounded-2xl p-3.5 flex items-center gap-3.5 shadow-2xs">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-100">
                  <CalendarDays className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    PURCHASED / STARTED
                  </span>
                  <span className="text-sm font-black text-slate-800 block mt-0.5">
                    {timeline.formattedStart}
                  </span>
                  {timeline.startTime && (
                    <span className="text-[11px] font-medium text-slate-400 block">
                      {timeline.startTime}
                    </span>
                  )}
                </div>
              </div>

              {/* Box 2: Cycle Progress */}
              <div className="bg-[#fcfdfe] border border-slate-100 rounded-2xl p-3.5 flex items-center gap-3.5 shadow-2xs">
                <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0 border border-purple-100">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    CYCLE PROGRESS
                  </span>
                  <span className="text-sm font-black text-slate-800 block mt-0.5">
                    {timeline.percentElapsed}% Elapsed
                  </span>
                  <span className="text-[11px] font-medium text-slate-400 block">
                    {timeline.elapsedDays} of {timeline.totalDays} days
                  </span>
                </div>
              </div>

              {/* Box 3: Expiry / Renewal */}
              <div className="bg-[#fcfdfe] border border-slate-100 rounded-2xl p-3.5 flex items-center gap-3.5 shadow-2xs">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100">
                  <CalendarDays className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    EXPIRY / RENEWAL
                  </span>
                  <span className={`text-sm font-black block mt-0.5 ${timeline.isExpired ? "text-rose-600" : "text-slate-800"}`}>
                    {timeline.formattedEnd}
                  </span>
                  {timeline.endTime && (
                    <span className="text-[11px] font-medium text-slate-400 block">
                      {timeline.endTime}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 3. INCLUDED FEATURES & LIMITS CARD (Featuring public/profile.png) */}
        {mounted && subDetails && (
          <div className="space-y-4">
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-7 shadow-2xs">
              {/* Header */}
              <div className="flex items-center justify-between gap-3 mb-5 pb-1">
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-amber-500 fill-amber-500" />
                  <h3 className="text-sm sm:text-base font-black text-slate-900 tracking-tight">
                    Included Features & Limits
                  </h3>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200/70 flex items-center gap-1.5 shadow-2xs">
                  ⭐ Everything you need to grow
                </span>
              </div>

              {/* Features List + Profile Illustration Graphic */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                {/* Features 2 columns */}
                <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-y-3.5 gap-x-6 text-xs font-semibold text-slate-700">
                  {subDetails.features.map((feat, idx) => (
                    <div key={idx} className="flex items-center gap-2.5">
                      <div className="w-4 h-4 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-200">
                        <Check size={11} className="stroke-[3]" />
                      </div>
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>

                {/* Right: profile.png graphic from public folder */}
                <div className="lg:col-span-4 flex justify-center lg:justify-end">
                  <Image
                    src="/profile.png"
                    alt="Grow Your Practice"
                    width={560}
                    height={300}
                    priority
                    className="w-full max-w-[260px] sm:max-w-[280px] h-auto object-contain rounded-2xl drop-shadow-xs hover:scale-[1.02] transition-transform duration-200"
                  />
                </div>
              </div>
            </div>

            {/* Upgrade Banner Bar */}
            <div className="bg-[#fffdf5] border border-amber-200/80 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-2xs">
              <div className="flex items-center gap-2.5">
                <div className="w-5 h-5 rounded-full bg-blue-500 text-white flex items-center justify-center text-xs font-bold shrink-0">
                  i
                </div>
                <p className="text-xs font-semibold text-slate-600">
                  Want to unlock more branches, website features, or AI event poster credits?
                </p>
              </div>
              <Link
                href="/pricing"
                className="px-5 py-2.5 bg-[#fbbf24] hover:bg-[#f59e0b] text-slate-950 font-black text-xs rounded-xl transition-all shadow-2xs flex items-center gap-2 shrink-0 cursor-pointer"
              >
                <Zap size={14} className="fill-slate-950 text-slate-950" />
                <span>Upgrade / Change Plan</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        )}

        {/* 4. PERSONAL DETAILS CARD */}
        <div
          className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-7 shadow-2xs"
        >
          <form onSubmit={handleCombinedSubmit} className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-2">
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                  <User size={20} />
                </div>
                <div>
                  <h2 className="text-lg font-black text-slate-900 leading-tight">
                    Personal Details
                  </h2>
                  <p className="text-xs font-medium text-slate-400 mt-0.5">
                    Update your personal and organization information.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 px-3.5 py-1 text-xs font-semibold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 shrink-0 self-start sm:self-auto">
                <ShieldCheck size={14} className="text-emerald-600" />
                <span>Your information is secure</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">First Name</label>
                <div className="relative flex items-center">
                  <User className="absolute left-3.5 text-slate-400 w-4 h-4" />
                  <input
                    type="text"
                    className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 bg-white placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 transition-all"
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
                    className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 bg-white placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 transition-all"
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
                    className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 bg-white placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 transition-all"
                    value={personalForm.phone}
                    onChange={(e) =>
                      setPersonalForm({
                        ...personalForm,
                        phone: e.target.value.replace(/\D/g, ""),
                      })
                    }
                    placeholder="8735035021"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Email Address</label>
                <div className="relative flex items-center">
                  <Mail className="absolute left-3.5 text-slate-400 w-4 h-4" />
                  <input
                    type="email"
                    className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 bg-white placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 transition-all"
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
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 bg-white placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 transition-all"
                  value={orgForm.name}
                  onChange={(e) => setOrgForm({ ...orgForm, name: e.target.value })}
                  placeholder="Parth Smile Clinic"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={savingCombined || isReadOnly}
                className="px-6 py-2.5 bg-[#4f46e5] hover:bg-[#4338ca] text-white font-black text-xs rounded-xl transition-all shadow-sm flex items-center gap-2 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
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
