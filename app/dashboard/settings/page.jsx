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
} from "lucide-react";

export default function GeneralSettingsPage() {
  const isReadOnly = typeof window !== "undefined" && Cookies.get("is_read_only") === "true";
  const [personalForm, setPersonalForm] = useState({ first_name: "", last_name: "", phone: "" });
  const [emailForm, setEmailForm] = useState({ email: "" });
  const [orgForm, setOrgForm] = useState({ name: "" });
  const [subscription, setSubscription] = useState(null);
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

  useEffect(() => {
    if (subscription && subscription.isTrial) {
      if (subscription.status === "EXPIRED") {
        setTrialTimeRemaining("Expired");
        return;
      }

      const updateTimer = () => {
        const expiresAt = new Date(subscription.end_date).getTime();
        const now = new Date().getTime();
        const diff = expiresAt - now;

        if (diff <= 0) {
          setTrialTimeRemaining("Expired");
          Cookies.set("is_read_only", "true", { expires: 7, secure: true, sameSite: "strict" });
          setSubscription((prev) => {
            if (prev && prev.status !== "EXPIRED") {
              return { ...prev, status: "EXPIRED", is_active: false };
            }
            return prev;
          });
        } else {
          const minutes = Math.floor(diff / 60000);
          const seconds = Math.floor((diff % 60000) / 1000);
          setTrialTimeRemaining(`${minutes}m ${seconds}s remaining`);
        }
      };

      updateTimer();
      const interval = setInterval(updateTimer, 1000);
      return () => clearInterval(interval);
    }
  }, [subscription]);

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
          "Everything in Plan 2 + complete growth system",
          "DentCare360 Software",
          "Website & Appointment Booking",
          "Patient Review Automation",
          "12 Professional Reels",
          "20 Graphics",
          "Google SEO",
          "Instagram & Facebook Mgmt",
          "Monthly Analytics",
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
        price: price ? `₹${Number(price).toLocaleString("en-IN")}` : "₹3,999",
        type: "Software Only",
        branches: maxBranches ? `${maxBranches} Branches` : "3 Branches",
        features: [
          "For multi-branch dental practices & enterprise",
          "3 Branch Mgmt",
          "Unlimited Appointments",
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
                    <div className="mt-2.5">
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold border bg-purple-50 text-purple-700 border-purple-200">
                        <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-ping"></span>
                        <span>
                          Trial Status: Active ({trialTimeRemaining})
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
                Want to unlock more branches, features, or marketing reels?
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
