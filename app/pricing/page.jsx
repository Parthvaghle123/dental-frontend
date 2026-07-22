"use client";
import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Check, Star, Rocket, TrendingUp, BarChart3, Crown,
  Laptop, Gift, ArrowRight, ShieldCheck, PhoneCall,
  Shield, Laptop2, Trophy, Eye, Video, Camera, Sparkles, CheckCircle2, Info, X
} from 'lucide-react';

import Cookies from 'js-cookie';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';
import { fetchSubscriptionPlans, initiateSubscriptionCheckout } from '@/lib/subscription';

// Color Checkmarks
const GreenCheck = () => (
  <div className="w-4 h-4 rounded-full bg-emerald-500 flex items-center justify-center text-white shrink-0 shadow-xs">
    <Check size={11} strokeWidth={3.5} />
  </div>
);

const BlueCheck = () => (
  <div className="w-4 h-4 rounded-full bg-blue-600 flex items-center justify-center text-white shrink-0 shadow-xs">
    <Check size={11} strokeWidth={3.5} />
  </div>
);

const PurpleCheck = () => (
  <div className="w-4 h-4 rounded-full bg-purple-600 flex items-center justify-center text-white shrink-0 shadow-xs">
    <Check size={11} strokeWidth={3.5} />
  </div>
);

const RedCheck = () => (
  <div className="w-4 h-4 rounded-full bg-rose-600 flex items-center justify-center text-white shrink-0 shadow-xs">
    <Check size={11} strokeWidth={3.5} />
  </div>
);

// Helper to match pricing card keys to fetched backend plan UUIDs
function findBackendPlan(planKey, plans) {
  if (!plans || plans.length === 0) return null;

  const key = planKey.toLowerCase().replace(/_/g, " ").trim();

  // 1. Direct UUID match
  let found = plans.find((p) => p.id === planKey);
  if (found) return found;

  // 2. Name match
  found = plans.find((p) => p.name?.toLowerCase().includes(key) || key.includes(p.name?.toLowerCase()));
  if (found) return found;

  // 3. Price / Type specific matching rules
  if (planKey === "digital_presence" || planKey === "plan_1") {
    found = plans.find((p) => Math.round(parseFloat(p.price_monthly)) === 1999 && p.type !== "SOFTWARE");
  } else if (planKey === "growth_plan" || planKey === "plan_2") {
    found = plans.find((p) => Math.round(parseFloat(p.price_monthly)) === 4999);
  } else if (planKey === "practice_growth" || planKey === "plan_3" || planKey === "bundle") {
    found = plans.find((p) => Math.round(parseFloat(p.price_monthly)) === 8999 || p.type === "BUNDLE");
  } else if (planKey === "premium_growth" || planKey === "plan_4") {
    found = plans.find((p) => Math.round(parseFloat(p.price_monthly)) >= 14999);
  } else if (planKey === "pro") {
    found = plans.find((p) => Math.round(parseFloat(p.price_monthly)) === 1999 && p.type === "SOFTWARE");
  } else if (planKey === "ultra_pro") {
    found = plans.find((p) => Math.round(parseFloat(p.price_monthly)) === 3999 || (p.type === "SOFTWARE" && p.max_branches > 1));
  }

  return found || null;
}

export default function PricingPage() {
  const [showBundleInfo, setShowBundleInfo] = React.useState(false);
  const [backendPlans, setBackendPlans] = React.useState([]);
  const [loadingPlanId, setLoadingPlanId] = React.useState(null);
  const [paymentSuccessModal, setPaymentSuccessModal] = React.useState(null);
  const [activePlanId, setActivePlanId] = React.useState(null);
  const [activePlanName, setActivePlanName] = React.useState(null);
  const [activePlanKey, setActivePlanKey] = React.useState(null);

  React.useEffect(() => {
    fetchSubscriptionPlans().then((plans) => {
      setBackendPlans(plans || []);
    });

    const clearActivePlan = () => {
      setActivePlanId(null);
      setActivePlanName(null);
      setActivePlanKey(null);
      if (typeof window !== "undefined") {
        localStorage.removeItem("active_plan_id");
        localStorage.removeItem("active_plan_name");
        localStorage.removeItem("active_plan_key");
        Cookies.remove("active_plan_id");
        Cookies.remove("active_plan_name");
        Cookies.remove("active_plan_key");
      }
    };

    if (typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search);
      const urlPlan = urlParams.get("active_plan") || urlParams.get("plan");
      if (urlPlan) {
        setActivePlanKey(urlPlan);
      }

      const savedId = localStorage.getItem("active_plan_id") || Cookies.get("active_plan_id");
      const savedName = localStorage.getItem("active_plan_name") || Cookies.get("active_plan_name");
      const savedKey = localStorage.getItem("active_plan_key") || Cookies.get("active_plan_key");

      if (savedId) setActivePlanId(savedId);
      if (savedName) setActivePlanName(savedName);
      if (savedKey) setActivePlanKey(savedKey);
    }

    const hasToken = Cookies.get("access_token") || Cookies.get("refresh_token");
    if (hasToken) {
      apiFetch("/subscription/current", { requireAuth: true, skipCache: true })
        .then((res) => {
          if (res.ok) {
            return res.json();
          }
          throw new Error("Failed to fetch subscription");
        })
        .then((data) => {
          const sub = data?.data || data;
          if (sub && (sub.plan_id || sub.plan?.id || sub.id)) {
            const pId = sub.plan_id || sub.plan?.id || sub.id;
            const pName = sub.plan?.name || sub.name;
            const pKey = sub.plan_key || sub.key;

            if (pId) {
              setActivePlanId(pId);
              localStorage.setItem("active_plan_id", pId);
              Cookies.set("active_plan_id", pId, { expires: 30 });
            }
            if (pName) {
              setActivePlanName(pName);
              localStorage.setItem("active_plan_name", pName);
              Cookies.set("active_plan_name", pName, { expires: 30 });
            }
            if (pKey) {
              setActivePlanKey(pKey);
              localStorage.setItem("active_plan_key", pKey);
              Cookies.set("active_plan_key", pKey, { expires: 30 });
            }
          } else {
            clearActivePlan();
          }
        })
        .catch((err) => {
          console.error("Error updating current subscription status:", err);
          clearActivePlan();
        });
    } else {
      clearActivePlan();
    }
  }, []);

  const isPlanActive = (planKey) => {
    if (!activePlanId && !activePlanName && !activePlanKey) return false;

    // 1. Strict key matching (exact match or explicit alias)
    if (activePlanKey) {
      const activeClean = activePlanKey.toLowerCase().trim();
      const targetKey = planKey.toLowerCase().trim();

      if (activeClean === targetKey) return true;

      if (targetKey === "pro") {
        return activeClean === "pro" || activeClean === "pro_plan" || activeClean === "pro software";
      }
      if (targetKey === "ultra_pro") {
        return activeClean === "ultra_pro" || activeClean === "ultra pro" || activeClean === "ultra_pro_plan";
      }
      if (targetKey === "digital_presence") {
        return activeClean === "digital_presence" || activeClean === "plan_1";
      }
      if (targetKey === "growth_plan") {
        return activeClean === "growth_plan" || activeClean === "plan_2";
      }
      if (targetKey === "practice_growth") {
        return activeClean === "practice_growth" || activeClean === "plan_3";
      }
      if (targetKey === "premium_growth") {
        return activeClean === "premium_growth" || activeClean === "plan_4";
      }
      if (targetKey === "bundle") {
        return activeClean === "bundle" || activeClean === "all-in-one bundle";
      }
    }

    // 2. Strict UUID matching
    if (activePlanId && backendPlans.length > 0) {
      const matched = findBackendPlan(planKey, backendPlans);
      if (matched && matched.id === activePlanId) return true;
    }

    // 3. Name matching with strict word boundary checks
    if (activePlanName) {
      const nameClean = activePlanName.toLowerCase().trim();
      if (planKey === "pro") {
        return (nameClean.includes("pro plan") || nameClean === "pro software") && !nameClean.includes("ultra");
      }
      if (planKey === "ultra_pro") {
        return nameClean.includes("ultra");
      }
      const keyFormatted = planKey.toLowerCase().replace(/_/g, " ");
      if (nameClean.includes(keyFormatted) || keyFormatted.includes(nameClean)) return true;
    }

    return false;
  };

  const handleSubscribe = async (planKey, planDisplayName) => {
    const token = Cookies.get("access_token");
    if (!token) {
      toast.error("Please login to subscribe to a plan.");
      setTimeout(() => {
        if (typeof window !== "undefined") {
          window.location.href = "/login?redirect=/pricing";
        }
      }, 800);
      return;
    }

    // Ensure backend plans are loaded
    let currentPlans = backendPlans;
    if (!currentPlans || currentPlans.length === 0) {
      currentPlans = await fetchSubscriptionPlans();
      setBackendPlans(currentPlans || []);
    }

    let matchedPlan = findBackendPlan(planKey, currentPlans);
    if (!matchedPlan && currentPlans.length > 0) {
      matchedPlan = currentPlans[0];
    }

    if (!matchedPlan || !matchedPlan.id) {
      toast.error("Selected plan UUID not found on server. Please try refreshing.");
      return;
    }

    // CRITICAL: plan_id MUST be the exact UUID string retrieved from backend
    const planUuid = matchedPlan.id;
    setLoadingPlanId(planKey);

    await initiateSubscriptionCheckout({
      planId: planUuid,
      planName: matchedPlan.name || planDisplayName,
      onSuccess: (result) => {
        setLoadingPlanId(null);
        setActivePlanKey(planKey);
        if (matchedPlan) {
          setActivePlanId(matchedPlan.id);
          setActivePlanName(matchedPlan.name);
          if (typeof window !== "undefined") {
            localStorage.setItem("active_plan_id", matchedPlan.id);
            localStorage.setItem("active_plan_name", matchedPlan.name);
            localStorage.setItem("active_plan_key", planKey);
            Cookies.set("active_plan_id", matchedPlan.id, { expires: 30 });
            Cookies.set("active_plan_name", matchedPlan.name, { expires: 30 });
            Cookies.set("active_plan_key", planKey, { expires: 30 });
          }
        }
        setPaymentSuccessModal(result.message || "Payment verified and subscription activated successfully!");
        toast.success("Subscription Activated!");
      },
      onError: (err) => {
        setLoadingPlanId(null);
        toast.error(err.message || "Checkout failed. Please try again.");
      },
      onDismiss: () => {
        setLoadingPlanId(null);
      },
    });
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] font-sans selection:bg-blue-100 selection:text-blue-900 pb-4">

      {/* -------------------- 1. HERO HEADER -------------------- */}
      <header className="pt-10 pb-8 px-4 sm:px-6 max-w-7xl mx-auto text-center relative overflow-hidden">

        {/* Top Pill Badge */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50/90 border border-blue-200 text-blue-600 text-xs sm:text-sm font-semibold shadow-xs mb-4"
        >
          <span className="text-amber-500">☆</span>
          <span>India's First All-in-One Platform for Dental Clinics</span>
        </motion.div>

        {/* Main Title & Graphics Row */}
        <div className="relative flex flex-col md:flex-row items-center justify-between gap-6 max-w-6xl mx-auto">

          {/* Left Decorative Logo Image */}
          <div className="hidden lg:flex items-center justify-center w-44 h-44 relative">
            <div className="w-36 h-36 bg-gradient-to-br from-blue-100 via-sky-50 to-white rounded-3xl shadow-xl border border-blue-100/80 flex items-center justify-center p-1.5 transform -rotate-6 transition-transform hover:rotate-0">
              <img
                src="/main-page/logo.png"
                alt="DentCare360 Logo"
                className="w-full h-full object-contain drop-shadow-md"
              />
            </div>
          </div>

          {/* Middle Main Text */}
          <div className="flex-1 text-center">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-tight">
              More Visibility. More Patients.<br />
              <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Smarter Practice.
              </span>
            </h1>
            <p className="mt-3 text-slate-700 font-bold text-sm sm:text-base md:text-lg">
              Digital Marketing + Website + Clinic Management Software
            </p>
            <p className="text-slate-500 font-medium text-xs sm:text-sm mt-0.5">
              Everything Your Clinic Needs to Grow.
            </p>
          </div>

          {/* Right Phone Mockup graphic */}
          <div className="hidden lg:flex items-center justify-center w-44 relative">
            <div className="w-36 bg-slate-900 text-white rounded-2xl p-2.5 shadow-2xl border-4 border-slate-800 transform rotate-3 hover:rotate-0 transition-transform">
              <div className="flex justify-between items-center text-[9px] text-slate-400 border-b border-slate-800 pb-1 mb-2">
                <span className="font-bold text-white text-[10px]">DentCare360</span>
                <span className="text-[8px] bg-blue-600 text-white px-1 rounded">PRO</span>
              </div>
              <div className="space-y-1.5 text-left">
                <div className="bg-slate-800 p-1.5 rounded-lg border border-slate-700">
                  <p className="text-[7px] text-slate-400">Today's Appointments</p>
                  <p className="text-xs font-black text-blue-400">12</p>
                </div>
                <div className="bg-slate-800 p-1.5 rounded-lg border border-slate-700">
                  <p className="text-[7px] text-slate-400">New Patients</p>
                  <p className="text-xs font-black text-emerald-400">8</p>
                </div>
                <div className="bg-slate-800 p-1.5 rounded-lg border border-slate-700">
                  <p className="text-[7px] text-slate-400">Monthly Revenue</p>
                  <p className="text-xs font-black text-white">₹2,45,000 <span className="text-[7px] text-emerald-400">📈 18.6%</span></p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </header>

      {/* -------------------- 2. TOP 4 MAIN PRICING CARDS -------------------- */}
      <section className="px-4 sm:px-6 max-w-7xl mx-auto pt-4 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">

          {/* PLAN 1: DIGITAL PRESENCE */}
          <motion.div
            whileHover={{ y: -6 }}
            className={`bg-gradient-to-b from-emerald-50/40 via-white to-emerald-50/20 rounded-3xl border-2 ${isPlanActive("digital_presence") ? "border-amber-400 ring-2 ring-amber-400/50 shadow-xl" : "border-emerald-200/90 shadow-sm"} hover:shadow-xl transition-all duration-300 flex flex-col justify-between p-6 relative overflow-hidden group`}
          >
            {isPlanActive("digital_presence") && (
              <div className="absolute top-0 left-0 right-0 bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-slate-950 text-[10px] font-black uppercase tracking-widest text-center py-1.5 flex items-center justify-center gap-1.5 shadow-sm z-10 border-b border-amber-300">
                <Crown size={13} className="fill-slate-950 text-slate-950" />
                <span>👑 YOUR ACTIVE PLAN</span>
              </div>
            )}
            <div className={isPlanActive("digital_presence") ? "pt-4" : ""}>
              {/* Header Icon */}
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4 transition-transform group-hover:scale-110 ${isPlanActive("digital_presence") ? "bg-gradient-to-br from-amber-400 via-yellow-400 to-amber-500 text-slate-950 shadow-lg shadow-amber-500/40 ring-4 ring-amber-300/60" : "bg-gradient-to-br from-emerald-400 to-emerald-600 text-white shadow-md shadow-emerald-500/20"}`}>
                {isPlanActive("digital_presence") ? (
                  <Crown size={28} className="fill-slate-950 text-slate-950" />
                ) : (
                  <Rocket size={26} />
                )}
              </div>

              {/* Title & Tagline */}
              <div className="text-center mb-4">
                <span className="text-[11px] font-black text-emerald-700 uppercase tracking-widest bg-emerald-100/80 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  Plan 1
                </span>
                <h3 className="text-xl font-black text-slate-900 mt-2 flex items-center justify-center gap-1.5">
                  <span>Digital Presence</span>
                  {isPlanActive("digital_presence") && <Crown size={18} className="fill-amber-500 text-amber-500 inline shrink-0" />}
                </h3>
                <p className="text-xs text-slate-500 font-medium leading-relaxed mt-1 min-h-[36px]">
                  Perfect for doctors using another clinic software.
                </p>
              </div>

              {/* Price Callout */}
              <div className="text-center py-3 px-4 rounded-2xl bg-white border border-emerald-100 shadow-2xs mb-5">
                <span className="text-3xl font-black text-emerald-600">₹1,999</span>
                <span className="text-slate-400 text-xs font-bold"> /month</span>
              </div>

              {/* Features List */}
              <ul className="space-y-2.5 text-xs text-slate-700 mb-6">
                <li className="flex items-center gap-2 font-medium">
                  <GreenCheck />
                  <span>Google Business Optimization</span>
                </li>
                <li className="flex items-center gap-2 font-medium">
                  <GreenCheck />
                  <span>Instagram Setup</span>
                </li>
                <li className="flex items-center gap-2 font-medium">
                  <GreenCheck />
                  <span>Facebook Setup</span>
                </li>
                <li className="flex items-center gap-2 font-semibold text-slate-900">
                  <GreenCheck />
                  <span>Monthly 8 Posters</span>
                </li>
                <li className="flex items-center gap-2 font-semibold text-slate-900">
                  <GreenCheck />
                  <span>2 Educational Reels</span>
                </li>
                <li className="flex items-center gap-2 font-medium">
                  <GreenCheck />
                  <span>Caption + Hashtags</span>
                </li>
                <li className="flex items-center gap-2 font-medium">
                  <GreenCheck />
                  <span>Monthly Report</span>
                </li>
              </ul>
            </div>

            {/* Bottom Actions */}
            <div>
              <button
                type="button"
                disabled={!!loadingPlanId}
                onClick={() => handleSubscribe("digital_presence", "Digital Presence Plan")}
                className={`w-full py-3 px-4 rounded-xl font-extrabold text-xs text-center flex items-center justify-center gap-2 transition-all shadow-xs cursor-pointer disabled:opacity-50 ${isPlanActive("digital_presence") ? "bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 shadow-md font-black" : "border-2 border-emerald-500 text-emerald-700 hover:bg-emerald-500 hover:text-white"}`}
              >
                {loadingPlanId === "digital_presence" ? (
                  <span>Processing...</span>
                ) : isPlanActive("digital_presence") ? (
                  <>
                    <Crown size={15} className="fill-slate-950 text-slate-950" />
                    <span>Current Active Plan</span>
                  </>
                ) : (
                  <>
                    <span>Get Started</span>
                    <ArrowRight size={15} />
                  </>
                )}
              </button>
              <div className="mt-3.5 p-2.5 rounded-xl bg-emerald-50/90 border border-emerald-200/80 text-[10px] text-emerald-900 flex items-start gap-1.5">
                <span className="text-emerald-600 font-bold shrink-0">🎯</span>
                <span className="font-semibold leading-tight">Target: New clinics, Single dentist, Budget conscious</span>
              </div>
            </div>
          </motion.div>

          {/* PLAN 2: GROWTH PLAN (MOST POPULAR) */}
          <motion.div
            whileHover={{ y: -6 }}
            className={`bg-gradient-to-b from-blue-50/60 via-white to-blue-50/20 rounded-3xl border-2 ${isPlanActive("growth_plan") ? "border-amber-400 ring-2 ring-amber-400/50 shadow-xl" : "border-blue-500 shadow-xl shadow-blue-500/15"} hover:shadow-2xl transition-all duration-300 flex flex-col justify-between p-6 relative overflow-hidden group`}
          >
            {/* Top Banner */}
            {isPlanActive("growth_plan") ? (
              <div className="absolute top-0 left-0 right-0 bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-slate-950 text-[10px] font-black uppercase tracking-widest text-center py-1.5 flex items-center justify-center gap-1.5 shadow-sm z-10 border-b border-amber-300">
                <Crown size={13} className="fill-slate-950 text-slate-950" />
                <span>👑 YOUR ACTIVE PLAN</span>
              </div>
            ) : (
              <div className="absolute top-0 left-0 right-0 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-600 text-white text-[10px] font-black uppercase tracking-widest text-center py-1.5 flex items-center justify-center gap-1 shadow-xs">
                <Star size={11} className="fill-white" /> MOST POPULAR
              </div>
            )}

            <div className="pt-3">
              {/* Header Icon */}
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4 transition-transform group-hover:scale-110 ${isPlanActive("growth_plan") ? "bg-gradient-to-br from-amber-400 via-yellow-400 to-amber-500 text-slate-950 shadow-lg shadow-amber-500/40 ring-4 ring-amber-300/60" : "bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-md shadow-blue-600/25"}`}>
                {isPlanActive("growth_plan") ? (
                  <Crown size={28} className="fill-slate-950 text-slate-950" />
                ) : (
                  <TrendingUp size={26} />
                )}
              </div>

              {/* Title & Tagline */}
              <div className="text-center mb-4">
                <span className="text-[11px] font-black text-blue-700 uppercase tracking-widest bg-blue-100 px-2.5 py-0.5 rounded-full border border-blue-200">
                  Plan 2
                </span>
                <h3 className="text-xl font-black text-slate-900 mt-2 flex items-center justify-center gap-1.5">
                  <span>Growth Plan</span>
                  {isPlanActive("growth_plan") && <Crown size={18} className="fill-amber-500 text-amber-500 inline shrink-0" />}
                </h3>
                <p className="text-xs text-slate-500 font-medium leading-relaxed mt-1 min-h-[36px]">
                  Everything in Plan 1 + more to grow faster.
                </p>
              </div>

              {/* Price Callout */}
              <div className="text-center py-3 px-4 rounded-2xl bg-white border border-blue-100 shadow-2xs mb-5">
                <span className="text-3xl font-black text-blue-600">₹4,999</span>
                <span className="text-slate-400 text-xs font-bold"> /month</span>
              </div>

              {/* Features List */}
              <ul className="space-y-2.5 text-xs text-slate-700 mb-6">
                <li className="flex items-center gap-2 font-bold text-slate-900">
                  <BlueCheck />
                  <span>8 Reels</span>
                </li>
                <li className="flex items-center gap-2 font-bold text-slate-900">
                  <BlueCheck />
                  <span>12 Posters</span>
                </li>
                <li className="flex items-center gap-2 font-medium">
                  <BlueCheck />
                  <span>Weekly Stories</span>
                </li>
                <li className="flex items-center gap-2 font-medium">
                  <BlueCheck />
                  <span>Review Collection Campaign</span>
                </li>
                <li className="flex flex-col gap-1 items-start">
                  <div className="flex items-center gap-2 font-medium">
                    <BlueCheck />
                    <span>One-page Website</span>
                  </div>
                  <div className="ml-6 px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-[9px] font-mono font-extrabold flex items-center gap-1 shadow-2xs">
                    <span>✓</span> clinicname.dentcare360.in
                  </div>
                </li>
                <li className="flex items-center gap-2 font-medium">
                  <BlueCheck />
                  <span>WhatsApp CTA</span>
                </li>
                <li className="flex items-center gap-2 font-semibold text-blue-700">
                  <BlueCheck />
                  <span>Monthly Strategy Call</span>
                </li>
              </ul>
            </div>

            {/* Bottom Actions */}
            <div>
              <button
                type="button"
                disabled={!!loadingPlanId}
                onClick={() => handleSubscribe("growth_plan", "Growth Plan")}
                className={`w-full py-3 px-4 rounded-xl font-extrabold text-xs text-center flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer disabled:opacity-50 ${isPlanActive("growth_plan") ? "bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-black shadow-amber-500/30" : "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-blue-600/25"}`}
              >
                {loadingPlanId === "growth_plan" ? (
                  <span>Processing...</span>
                ) : isPlanActive("growth_plan") ? (
                  <>
                    <Crown size={15} className="fill-slate-950 text-slate-950" />
                    <span>Current Active Plan</span>
                  </>
                ) : (
                  <>
                    <span>Get Started</span>
                    <ArrowRight size={15} />
                  </>
                )}
              </button>
              <div className="mt-3.5 p-2.5 rounded-xl bg-blue-50 border border-blue-200/80 text-[10px] text-blue-950 flex items-start gap-1.5">
                <span className="text-amber-500 font-bold shrink-0">⭐</span>
                <span className="font-semibold leading-tight">Best for growing clinics & single location practices</span>
              </div>
            </div>
          </motion.div>

          {/* PLAN 3: PRACTICE GROWTH */}
          <motion.div
            whileHover={{ y: -6 }}
            className={`bg-gradient-to-b from-purple-50/40 via-white to-purple-50/20 rounded-3xl border-2 ${isPlanActive("practice_growth") ? "border-amber-400 ring-2 ring-amber-400/50 shadow-xl" : "border-purple-200/90 shadow-sm"} hover:shadow-xl transition-all duration-300 flex flex-col justify-between p-6 relative overflow-hidden group`}
          >
            {isPlanActive("practice_growth") && (
              <div className="absolute top-0 left-0 right-0 bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-slate-950 text-[10px] font-black uppercase tracking-widest text-center py-1.5 flex items-center justify-center gap-1.5 shadow-sm z-10 border-b border-amber-300">
                <Crown size={13} className="fill-slate-950 text-slate-950" />
                <span>👑 YOUR ACTIVE PLAN</span>
              </div>
            )}
            <div className={isPlanActive("practice_growth") ? "pt-4" : ""}>
              {/* Header Icon */}
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4 transition-transform group-hover:scale-110 ${isPlanActive("practice_growth") ? "bg-gradient-to-br from-amber-400 via-yellow-400 to-amber-500 text-slate-950 shadow-lg shadow-amber-500/40 ring-4 ring-amber-300/60" : "bg-gradient-to-br from-purple-500 to-purple-700 text-white shadow-md shadow-purple-600/25"}`}>
                {isPlanActive("practice_growth") ? (
                  <Crown size={28} className="fill-slate-950 text-slate-950" />
                ) : (
                  <BarChart3 size={26} />
                )}
              </div>

              {/* Title & Tagline */}
              <div className="text-center mb-4">
                <span className="text-[11px] font-black text-purple-700 uppercase tracking-widest bg-purple-100 px-2.5 py-0.5 rounded-full border border-purple-200">
                  Plan 3
                </span>
                <h3 className="text-xl font-black text-slate-900 mt-2 flex items-center justify-center gap-1.5">
                  <span>Practice Growth</span>
                  {isPlanActive("practice_growth") && <Crown size={18} className="fill-amber-500 text-amber-500 inline shrink-0" />}
                </h3>
                <p className="text-xs text-slate-500 font-medium leading-relaxed mt-1 min-h-[36px]">
                  Everything in Plan 2 + complete growth system.
                </p>
              </div>

              {/* Price Callout */}
              <div className="text-center py-3 px-4 rounded-2xl bg-white border border-purple-100 shadow-2xs mb-5">
                <span className="text-3xl font-black text-purple-600">₹8,999</span>
                <span className="text-slate-400 text-xs font-bold"> /month</span>
              </div>

              {/* Features List */}
              <ul className="space-y-2.5 text-xs text-slate-700 mb-6">
                <li className="flex items-center gap-2 font-extrabold text-purple-900">
                  <PurpleCheck />
                  <span>DentCare360 Software</span>
                </li>
                <li className="flex items-center gap-2 font-medium">
                  <PurpleCheck />
                  <span>Website & Appointment Booking</span>
                </li>
                <li className="flex items-center gap-2 font-medium">
                  <PurpleCheck />
                  <span>Patient Review Automation</span>
                </li>
                <li className="flex items-center gap-2 font-bold text-slate-900">
                  <PurpleCheck />
                  <span>12 Professional Reels</span>
                </li>
                <li className="flex items-center gap-2 font-bold text-slate-900">
                  <PurpleCheck />
                  <span>20 Graphics</span>
                </li>
                <li className="flex items-center gap-2 font-medium">
                  <PurpleCheck />
                  <span>Google SEO</span>
                </li>
                <li className="flex items-center gap-2 font-medium">
                  <PurpleCheck />
                  <span>Instagram & Facebook Mgmt</span>
                </li>
                <li className="flex items-center gap-2 font-semibold text-purple-700">
                  <PurpleCheck />
                  <span>Monthly Analytics</span>
                </li>
              </ul>
            </div>

            {/* Bottom Actions */}
            <div>
              <button
                type="button"
                disabled={!!loadingPlanId}
                onClick={() => handleSubscribe("practice_growth", "Practice Growth Plan")}
                className={`w-full py-3 px-4 rounded-xl font-extrabold text-xs text-center flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer disabled:opacity-50 ${isPlanActive("practice_growth") ? "bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-black shadow-amber-500/30" : "bg-purple-600 hover:bg-purple-700 text-white shadow-purple-600/25"}`}
              >
                {loadingPlanId === "practice_growth" ? (
                  <span>Processing...</span>
                ) : isPlanActive("practice_growth") ? (
                  <>
                    <Crown size={15} className="fill-slate-950 text-slate-950" />
                    <span>Current Active Plan</span>
                  </>
                ) : (
                  <>
                    <span>Get Started</span>
                    <ArrowRight size={15} />
                  </>
                )}
              </button>
              <div className="mt-3.5 p-2.5 rounded-xl bg-purple-50 border border-purple-200/80 text-[10px] text-purple-950 flex items-start gap-1.5">
                <span className="text-purple-600 font-bold shrink-0">📈</span>
                <span className="font-semibold leading-tight">Ideal for clinics earning ₹5 - 20 lakh/month</span>
              </div>
            </div>
          </motion.div>

          {/* PLAN 4: PREMIUM GROWTH */}
          <motion.div
            whileHover={{ y: -6 }}
            className={`bg-gradient-to-b from-rose-50/40 via-white to-rose-50/20 rounded-3xl border-2 ${isPlanActive("premium_growth") ? "border-amber-400 ring-2 ring-amber-400/50 shadow-xl" : "border-rose-200/90 shadow-sm"} hover:shadow-xl transition-all duration-300 flex flex-col justify-between p-6 relative overflow-hidden group`}
          >
            {isPlanActive("premium_growth") && (
              <div className="absolute top-0 left-0 right-0 bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-slate-950 text-[10px] font-black uppercase tracking-widest text-center py-1.5 flex items-center justify-center gap-1.5 shadow-sm z-10 border-b border-amber-300">
                <Crown size={13} className="fill-slate-950 text-slate-950" />
                <span>👑 YOUR ACTIVE PLAN</span>
              </div>
            )}
            <div className={isPlanActive("premium_growth") ? "pt-4" : ""}>
              {/* Header Icon */}
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4 transition-transform group-hover:scale-110 ${isPlanActive("premium_growth") ? "bg-gradient-to-br from-amber-400 via-yellow-400 to-amber-500 text-slate-950 shadow-lg shadow-amber-500/40 ring-4 ring-amber-300/60" : "bg-gradient-to-br from-rose-500 to-red-600 text-white shadow-md shadow-rose-600/25"}`}>
                <Crown size={28} className={isPlanActive("premium_growth") ? "fill-slate-950 text-slate-950" : "fill-white text-white"} />
              </div>

              {/* Title & Tagline */}
              <div className="text-center mb-4">
                <span className="text-[11px] font-black text-rose-700 uppercase tracking-widest bg-rose-100 px-2.5 py-0.5 rounded-full border border-rose-200">
                  Plan 4
                </span>
                <h3 className="text-xl font-black text-slate-900 mt-2 flex items-center justify-center gap-1.5">
                  <span>Premium Growth</span>
                  {isPlanActive("premium_growth") && <Crown size={18} className="fill-amber-500 text-amber-500 inline shrink-0" />}
                </h3>
                <p className="text-xs text-slate-500 font-medium leading-relaxed mt-1 min-h-[36px]">
                  For multi-branch clinics & serious growth.
                </p>
              </div>

              {/* Price Callout */}
              <div className="text-center py-3 px-4 rounded-2xl bg-white border border-rose-100 shadow-2xs mb-5">
                <span className="text-3xl font-black text-rose-600">₹16,999</span>
                <span className="text-slate-400 text-xs font-bold"> /month</span>
              </div>

              {/* Features List */}
              <ul className="space-y-2.5 text-xs text-slate-700 mb-6">
                <li className="flex items-center gap-2 font-extrabold text-rose-900">
                  <RedCheck />
                  <span>Everything in Plan 3</span>
                </li>
                <li className="flex items-center gap-2 font-bold text-slate-900">
                  <RedCheck />
                  <span>Professional Video Shoot</span>
                </li>
                <li className="flex items-center gap-2 font-medium">
                  <RedCheck />
                  <span>Ads Management & Leads</span>
                </li>
                <li className="flex items-center gap-2 font-medium">
                  <RedCheck />
                  <span>Personal Content Strategy</span>
                </li>
                <li className="flex items-center gap-2 font-medium">
                  <RedCheck />
                  <span>Monthly Doctor Interview</span>
                </li>
                <li className="flex items-center gap-2 font-medium">
                  <RedCheck />
                  <span>YouTube Shorts & Blog</span>
                </li>
                <li className="flex items-center gap-2 font-semibold text-rose-700">
                  <RedCheck />
                  <span>Dedicated Account Manager</span>
                </li>
                <li className="flex items-center gap-2 font-semibold text-rose-700">
                  <RedCheck />
                  <span>Priority Support</span>
                </li>
              </ul>
            </div>

            {/* Bottom Actions */}
            <div>
              <button
                type="button"
                disabled={!!loadingPlanId}
                onClick={() => handleSubscribe("premium_growth", "Premium Growth Plan")}
                className={`w-full py-3 px-4 rounded-xl font-extrabold text-xs text-center flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer disabled:opacity-50 ${isPlanActive("premium_growth") ? "bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-black shadow-amber-500/30" : "bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-700 hover:to-red-700 text-white shadow-rose-600/25"}`}
              >
                {loadingPlanId === "premium_growth" ? (
                  <span>Processing...</span>
                ) : isPlanActive("premium_growth") ? (
                  <>
                    <Crown size={15} className="fill-slate-950 text-slate-950" />
                    <span>Current Active Plan</span>
                  </>
                ) : (
                  <>
                    <span>Get Started</span>
                    <ArrowRight size={15} />
                  </>
                )}
              </button>
              <div className="mt-3.5 p-2.5 rounded-xl bg-rose-50 border border-rose-200/80 text-[10px] text-rose-950 flex items-start gap-1.5">
                <span className="text-rose-600 font-bold shrink-0">🏛️</span>
                <span className="font-semibold leading-tight">Best for multi-branch clinics & premium brands</span>
              </div>
            </div>
          </motion.div>

        </div>
      </section>

      {/* -------------------- 3. MIDDLE SECTION: BUNDLE (FULL WIDTH) & SOFTWARE (FULL WIDTH) -------------------- */}
      <section className="px-4 sm:px-6 max-w-7xl mx-auto pb-12">
        <div className="flex flex-col gap-6">

          {/* 1. TOP FULL WIDTH: Bundle & Save More */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 md:p-8 relative overflow-hidden">
            
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-500 shrink-0 shadow-xs">
                  <Gift size={22} />
                </div>
                <div>
                  <h3 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">
                    Bundle & Save More
                  </h3>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">
                    Get Software + Marketing + Website together at a special discounted price.
                  </p>
                </div>
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-extrabold border border-emerald-200 self-start sm:self-center">
                <Sparkles size={12} className="text-emerald-500 fill-emerald-500" /> Best Value Package
              </div>
            </div>

            {/* Comparison Box Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-11 gap-4 items-stretch">

              {/* SEPARATE COST CARD */}
              <div className="sm:col-span-5 bg-gradient-to-b from-rose-50/50 via-white to-rose-50/30 rounded-2xl p-5 border-2 border-rose-100/90 text-slate-800 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4 pb-2 border-b border-rose-100">
                    <span className="text-xs font-black text-rose-700 uppercase tracking-wider flex items-center gap-1">
                      <span>❌</span> IF BOUGHT SEPARATELY
                    </span>
                    <span className="text-[10px] font-semibold text-rose-500">Standard Rates</span>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div className="flex justify-between items-center bg-white p-2.5 rounded-xl border border-rose-100/80 shadow-2xs">
                      <span className="text-slate-700 font-semibold flex items-center gap-2">
                        <Laptop size={14} className="text-blue-500" /> Software
                      </span>
                      <span className="font-extrabold text-slate-900">₹2,000 /mo</span>
                    </div>

                    <div className="flex justify-between items-center bg-white p-2.5 rounded-xl border border-rose-100/80 shadow-2xs">
                      <span className="text-slate-700 font-semibold flex items-center gap-2">
                        <Rocket size={14} className="text-emerald-500" /> Digital Marketing
                      </span>
                      <span className="font-extrabold text-slate-900">₹5,000 /mo</span>
                    </div>

                    <div className="flex justify-between items-center bg-white p-2.5 rounded-xl border border-rose-100/80 shadow-2xs">
                      <span className="text-slate-700 font-semibold flex items-center gap-2">
                        <Star size={14} className="text-amber-500" /> Custom Website
                      </span>
                      <span className="font-extrabold text-slate-900">₹20,000</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-rose-200/80 flex justify-between items-center font-black text-sm bg-rose-100/40 -mx-5 -mb-5 p-4 rounded-b-2xl">
                  <span className="text-slate-700 font-extrabold text-xs">Total Individual Cost:</span>
                  <span className="text-rose-600 line-through text-base font-black">₹27,000</span>
                </div>
              </div>

              {/* ARROW / SAVINGS CONNECTOR */}
              <div className="sm:col-span-1 flex flex-col items-center justify-center my-2 sm:my-0">
                <div className="w-10 h-10 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-md shadow-emerald-500/30">
                  <ArrowRight size={20} className="hidden sm:block" />
                  <span className="sm:hidden font-black text-sm">↓</span>
                </div>
                <span className="text-[10px] font-black text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full mt-2 border border-emerald-200 whitespace-nowrap">
                  SAVE ₹18,000+
                </span>
              </div>

              {/* BUNDLE COST CARD */}
              <div className={`sm:col-span-5 bg-gradient-to-br from-emerald-50/80 via-white to-teal-50/50 rounded-2xl p-5 border-2 ${isPlanActive("bundle") ? "border-amber-400 ring-2 ring-amber-400/50 shadow-xl" : "border-emerald-400 shadow-md shadow-emerald-500/10"} flex flex-col justify-between text-center relative overflow-hidden group`}>
                
                {isPlanActive("bundle") && (
                  <div className="absolute top-0 left-0 right-0 bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-slate-950 text-[10px] font-black uppercase tracking-widest text-center py-1.5 flex items-center justify-center gap-1.5 shadow-sm z-10 border-b border-amber-300">
                    <Crown size={13} className="fill-slate-950 text-slate-950" />
                    <span>👑 YOUR ACTIVE PLAN</span>
                  </div>
                )}

                {/* Top Badge */}
                <div className={`flex items-center justify-between mb-3 pb-2 border-b border-emerald-100 ${isPlanActive("bundle") ? "pt-4" : ""}`}>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-600 text-white text-[10px] font-black uppercase tracking-wider shadow-2xs">
                    ✓ ALL-IN-ONE BUNDLE
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-black text-emerald-700">Everything Together</span>
                    <button
                      type="button"
                      onClick={() => setShowBundleInfo(!showBundleInfo)}
                      className="p-1 rounded-full bg-emerald-100 text-emerald-700 hover:bg-emerald-600 hover:text-white transition-all shadow-2xs flex items-center justify-center cursor-pointer"
                      title="View Practice Growth Plan Details"
                    >
                      <Info size={14} />
                    </button>
                  </div>
                </div>

                {/* Price Display */}
                <div className="my-3 py-3 px-4 bg-white/90 rounded-xl border border-emerald-200 shadow-2xs">
                  <p className="text-3xl sm:text-4xl font-black text-emerald-600">
                    ₹8,999 <span className="text-xs font-bold text-slate-400">/month</span>
                  </p>
                  <p className="text-[11px] font-medium text-slate-500 mt-1 flex items-center justify-center gap-1">
                    <span>Includes Software + Marketing + Website</span>
                    <button
                      type="button"
                      onClick={() => setShowBundleInfo(!showBundleInfo)}
                      className="text-emerald-600 hover:underline font-bold text-[10px] inline-flex items-center gap-0.5 ml-1"
                    >
                      <Info size={12} /> (Plan Info)
                    </button>
                  </p>
                </div>

                {/* Practice Growth Details Modal Overlay */}
                {showBundleInfo && (
                  <div
                    className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
                    onClick={() => setShowBundleInfo(false)}
                  >
                    <div
                      className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200/80 relative overflow-hidden text-left transform transition-all duration-300 animate-in fade-in zoom-in-95"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="p-6 sm:p-7">
                        {/* Close Button */}
                        <button
                          type="button"
                          onClick={() => setShowBundleInfo(false)}
                          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-100 text-slate-400 hover:bg-slate-200 hover:text-slate-800 flex items-center justify-center transition-colors cursor-pointer shadow-2xs"
                        >
                          <X size={16} />
                        </button>

                        {/* Modal Header */}
                        <div className="flex items-center gap-3.5 mb-5 pb-4 border-b border-slate-100">
                          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 text-white flex items-center justify-center font-black shadow-md shadow-purple-500/20 shrink-0">
                            <BarChart3 size={24} />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="text-xl font-black text-slate-900 tracking-tight">Practice Growth Plan</h3>
                              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase border border-emerald-200">
                                BUNDLED
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 font-medium mt-0.5">
                              Included in All-In-One Bundle at <strong className="text-emerald-600 font-black">₹8,999/mo</strong>
                            </p>
                          </div>
                        </div>

                        {/* Price Savings Callout Box */}
                        <div className="mb-5 p-3.5 rounded-2xl bg-gradient-to-r from-slate-900 to-slate-800 text-white flex items-center justify-between shadow-sm">
                          <div>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Regular Individual Price</p>
                            <p className="text-xs font-semibold text-rose-400 line-through">₹27,000 Total Value</p>
                          </div>
                          <div className="text-right">
                            <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">Bundle Special Price</p>
                            <p className="text-lg font-black text-emerald-400">₹8,999 /month</p>
                          </div>
                        </div>

                        {/* Features List Grid */}
                        <div className="space-y-2 mb-6">
                          <p className="text-xs font-extrabold text-slate-900 uppercase tracking-wider text-slate-500 mb-2">
                            What's Included in This Bundle:
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-800">
                            
                            <div className="sm:col-span-2 flex items-center gap-2 bg-purple-50/80 p-2.5 rounded-xl border border-purple-200/80 text-purple-950 font-bold shadow-2xs">
                              <GreenCheck />
                              <span>DentCare360 Software (Pro Plan Included)</span>
                            </div>

                            <div className="flex items-center gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200/70 font-semibold text-slate-800">
                              <GreenCheck />
                              <span>Website + Booking</span>
                            </div>

                            <div className="flex items-center gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200/70 font-semibold text-slate-800">
                              <GreenCheck />
                              <span>12 Professional Reels</span>
                            </div>

                            <div className="flex items-center gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200/70 font-semibold text-slate-800">
                              <GreenCheck />
                              <span>20 Custom Graphics</span>
                            </div>

                            <div className="flex items-center gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200/70 font-semibold text-slate-800">
                              <GreenCheck />
                              <span>Google Business SEO</span>
                            </div>

                            <div className="flex items-center gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200/70 font-semibold text-slate-800">
                              <GreenCheck />
                              <span>Review Automation</span>
                            </div>

                            <div className="flex items-center gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200/70 font-semibold text-slate-800">
                              <GreenCheck />
                              <span>Social Media Mgmt</span>
                            </div>

                            <div className="sm:col-span-2 flex items-center gap-2 bg-emerald-50/80 p-2.5 rounded-xl border border-emerald-200/80 font-bold text-emerald-950 shadow-2xs">
                              <GreenCheck />
                              <span>Monthly Strategy Call & Analytics</span>
                            </div>

                          </div>
                        </div>

                        {/* Savings Pill */}
                        <div className="py-3 px-4 rounded-xl bg-emerald-600 text-white text-xs font-black text-center shadow-md shadow-emerald-600/20 mb-4 flex items-center justify-center gap-2">
                          <CheckCircle2 size={16} />
                          <span>🎉 You Save ₹18,001 with this bundle!</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => setShowBundleInfo(false)}
                          className="w-full py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs text-center transition-colors cursor-pointer shadow-sm"
                        >
                          Got It, Close Details
                        </button>
                      </div>

                    </div>
                  </div>
                )}

                {/* Savings Pill & Subscribe Button */}
                <div className="space-y-2 mt-2">
                  <div className="py-2.5 px-4 bg-emerald-600 text-white text-xs font-black rounded-xl shadow-sm shadow-emerald-600/20 flex items-center justify-center gap-1.5">
                    <CheckCircle2 size={16} className="text-white" />
                    <span>You Save ₹18,001 Every Month!</span>
                  </div>
                  <button
                    type="button"
                    disabled={!!loadingPlanId}
                    onClick={() => handleSubscribe("bundle", "DentCare360 All-In-One Bundle")}
                    className={`w-full py-3 px-4 rounded-xl font-extrabold text-xs text-center flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer disabled:opacity-50 ${isPlanActive("bundle") ? "bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-black shadow-amber-500/30" : "bg-slate-900 hover:bg-slate-800 text-white"}`}
                  >
                    {loadingPlanId === "bundle" ? (
                      <span>Processing...</span>
                    ) : isPlanActive("bundle") ? (
                      <>
                        <Crown size={15} className="fill-slate-950 text-slate-950" />
                        <span>Current Active Plan</span>
                      </>
                    ) : (
                      <>
                        <span>Get All-In-One Bundle</span>
                        <ArrowRight size={15} />
                      </>
                    )}
                  </button>
                </div>

              </div>

            </div>
          </div>

          {/* 2. BOTTOM FULL WIDTH: DentCare360 Software Pricing */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 md:p-8 relative overflow-hidden">

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shrink-0 shadow-xs">
                  <Laptop size={22} />
                </div>
                <div>
                  <h3 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">
                    DentCare360 Software Pricing
                  </h3>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">
                    Software-only plans for clinics that need just practice management.
                  </p>
                </div>
              </div>
              <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-extrabold border border-blue-100 self-start sm:self-center">
                <Sparkles size={12} className="text-blue-500 fill-blue-500" /> Software Only
              </div>
            </div>

            {/* 2 Software Sub-cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">

              {/* PRO CARD */}
              <div className={`bg-gradient-to-b from-blue-50/50 via-white to-blue-50/20 rounded-2xl p-6 border-2 ${isPlanActive("pro") ? "border-amber-400 ring-2 ring-amber-400/50 shadow-xl" : "border-blue-200 shadow-sm"} hover:shadow-lg transition-all duration-200 flex flex-col justify-between relative overflow-hidden group`}>
                {isPlanActive("pro") && (
                  <div className="absolute top-0 left-0 right-0 bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-slate-950 text-[10px] font-black uppercase tracking-widest text-center py-1.5 flex items-center justify-center gap-1.5 shadow-sm z-10 border-b border-amber-300">
                    <Crown size={13} className="fill-slate-950 text-slate-950" />
                    <span>👑 YOUR ACTIVE PLAN</span>
                  </div>
                )}
                <div className={isPlanActive("pro") ? "pt-4" : ""}>
                  {/* Top Badge & Header */}
                  <div className="flex items-center justify-between mb-4">
                    <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-700 font-black text-[11px] uppercase tracking-wider">
                      PRO SOFTWARE
                    </span>
                    <span className="text-xs font-semibold text-slate-400">Single Branch</span>
                  </div>

                  <div className="mb-4">
                    <h4 className="text-2xl font-black text-slate-900 flex items-center gap-1.5">
                      <span>Pro Plan</span>
                      {isPlanActive("pro") && <Crown size={20} className="fill-amber-500 text-amber-500 inline shrink-0" />}
                    </h4>
                    <p className="text-xs text-slate-500 font-medium mt-1">
                      For growing clinics & single location practices
                    </p>
                  </div>

                  {/* Price */}
                  <div className="py-3 px-4 rounded-xl bg-white border border-blue-100 mb-6 flex items-baseline gap-1 shadow-2xs">
                    <span className="text-3xl font-black text-blue-600">₹1,999</span>
                    <span className="text-slate-400 text-xs font-bold"> /month</span>
                  </div>

                  {/* Features Grid */}
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-700 mb-6">
                    <li className="flex items-center gap-2 font-semibold text-slate-800">
                      <BlueCheck />
                      <span>1 Branch Mgmt</span>
                    </li>
                    <li className="flex items-center gap-2 font-semibold text-slate-800">
                      <BlueCheck />
                      <span>100 Patients Mgmt</span>
                    </li>
                    <li className="flex items-center gap-2 font-semibold text-slate-800">
                      <BlueCheck />
                      <span>300 Appointments</span>
                    </li>
                    <li className="flex items-center gap-2 font-medium">
                      <BlueCheck />
                      <span>Invoice Mgmt</span>
                    </li>
                    <li className="flex items-center gap-2 font-medium">
                      <BlueCheck />
                      <span>Finance Mgmt</span>
                    </li>
                    <li className="flex items-center gap-2 font-medium">
                      <BlueCheck />
                      <span>Staff Mgmt</span>
                    </li>
                    <li className="flex items-center gap-2 font-medium col-span-1 sm:col-span-2">
                      <BlueCheck />
                      <span>Procedure Catalog Mgmt</span>
                    </li>
                    <li className="flex items-center gap-2 font-semibold text-blue-700 col-span-1 sm:col-span-2">
                      <BlueCheck />
                      <span>WhatsApp SMS Integration</span>
                    </li>
                  </ul>
                </div>

                {/* CTA Button */}
                <button
                  type="button"
                  disabled={!!loadingPlanId}
                  onClick={() => handleSubscribe("pro", "Pro Software Plan")}
                  className={`w-full py-3 px-4 rounded-xl font-extrabold text-xs text-center flex items-center justify-center gap-2 transition-colors shadow-md cursor-pointer disabled:opacity-50 ${isPlanActive("pro") ? "bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-black shadow-amber-500/30" : "bg-blue-600 hover:bg-blue-700 text-white shadow-blue-600/20"}`}
                >
                  {loadingPlanId === "pro" ? (
                    <span>Processing...</span>
                  ) : isPlanActive("pro") ? (
                    <>
                      <Crown size={15} className="fill-slate-950 text-slate-950" />
                      <span>Current Active Plan</span>
                    </>
                  ) : (
                    <>
                      <span>Get Pro Software</span>
                      <ArrowRight size={15} />
                    </>
                  )}
                </button>
              </div>

              {/* ULTRA PRO CARD */}
              <div className={`bg-gradient-to-b from-purple-50/50 via-white to-purple-50/20 rounded-2xl p-6 border-2 ${isPlanActive("ultra_pro") ? "border-amber-400 ring-2 ring-amber-400/50 shadow-xl" : "border-purple-300 shadow-md"} hover:shadow-xl transition-all duration-200 flex flex-col justify-between relative overflow-hidden group`}>
                {isPlanActive("ultra_pro") && (
                  <div className="absolute top-0 left-0 right-0 bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-slate-950 text-[10px] font-black uppercase tracking-widest text-center py-1.5 flex items-center justify-center gap-1.5 shadow-sm z-10 border-b border-amber-300">
                    <Crown size={13} className="fill-slate-950 text-slate-950" />
                    <span>👑 YOUR ACTIVE PLAN</span>
                  </div>
                )}
                <div className={isPlanActive("ultra_pro") ? "pt-4" : ""}>
                  {/* Top Badge & Header */}
                  <div className="flex items-center justify-between mb-4">
                    <span className="px-3 py-1 rounded-full bg-purple-600 text-white font-black text-[11px] uppercase tracking-wider shadow-xs">
                      ★ ULTRA PRO SOFTWARE
                    </span>
                    <span className="text-xs font-semibold text-purple-700 font-mono">Multi-Branch</span>
                  </div>

                  <div className="mb-4">
                    <h4 className="text-2xl font-black text-slate-900 flex items-center gap-1.5">
                      <span>Ultra Pro Plan</span>
                      {isPlanActive("ultra_pro") && <Crown size={20} className="fill-amber-500 text-amber-500 inline shrink-0" />}
                    </h4>
                    <p className="text-xs text-slate-500 font-medium mt-1">
                      For multi-branch dental practices & enterprise
                    </p>
                  </div>

                  {/* Price */}
                  <div className="py-3 px-4 rounded-xl bg-white border border-purple-100 mb-6 flex items-baseline gap-1 shadow-2xs">
                    <span className="text-3xl font-black text-purple-600">₹3,999</span>
                    <span className="text-slate-400 text-xs font-bold"> /month</span>
                  </div>

                  {/* Features Grid */}
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-700 mb-6">
                    <li className="flex items-center gap-2 font-bold text-purple-900">
                      <PurpleCheck />
                      <span>3 Branch Mgmt</span>
                    </li>
                    <li className="flex items-center gap-2 font-bold text-purple-900">
                      <PurpleCheck />
                      <span>Unlimited Patients Mgmt</span>
                    </li>
                    <li className="flex items-center gap-2 font-bold text-purple-900">
                      <PurpleCheck />
                      <span>Unlimited Appointments</span>
                    </li>
                    <li className="flex items-center gap-2 font-medium">
                      <PurpleCheck />
                      <span>Invoice Mgmt</span>
                    </li>
                    <li className="flex items-center gap-2 font-medium">
                      <PurpleCheck />
                      <span>Staff Mgmt</span>
                    </li>
                    <li className="flex items-center gap-2 font-medium">
                      <PurpleCheck />
                      <span>Finance Mgmt</span>
                    </li>
                    <li className="flex items-center gap-2 font-medium col-span-1 sm:col-span-2">
                      <PurpleCheck />
                      <span>Procedure Catalog Mgmt</span>
                    </li>
                    <li className="flex items-center gap-2 font-bold text-purple-700 col-span-1 sm:col-span-2">
                      <PurpleCheck />
                      <span>WhatsApp SMS Integration</span>
                    </li>
                  </ul>
                </div>

                {/* CTA Button */}
                <button
                  type="button"
                  disabled={!!loadingPlanId}
                  onClick={() => handleSubscribe("ultra_pro", "Ultra Pro Software Plan")}
                  className={`w-full py-3 px-4 rounded-xl font-extrabold text-xs text-center flex items-center justify-center gap-2 transition-colors shadow-md cursor-pointer disabled:opacity-50 ${isPlanActive("ultra_pro") ? "bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-black shadow-amber-500/30" : "bg-purple-600 hover:bg-purple-700 text-white shadow-purple-600/20"}`}
                >
                  {loadingPlanId === "ultra_pro" ? (
                    <span>Processing...</span>
                  ) : isPlanActive("ultra_pro") ? (
                    <>
                      <Crown size={15} className="fill-slate-950 text-slate-950" />
                      <span>Current Active Plan</span>
                    </>
                  ) : (
                    <>
                      <span>Get Ultra Pro Software</span>
                      <ArrowRight size={15} />
                    </>
                  )}
                </button>
              </div>

            </div>
          </div>

        </div>
      </section>

      {/* -------------------- 4. SPECIAL OFFERS & WALLET (2 CARDS) -------------------- */}
      <section className="px-4 sm:px-6 max-w-7xl mx-auto pb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">

          {/* CARD 1: FOUNDER'S OFFER */}
          <div className="bg-gradient-to-br from-rose-50/60 via-white to-amber-50/30 rounded-3xl border-2 border-rose-200/90 shadow-sm hover:shadow-md transition-all duration-200 p-6 flex flex-col justify-between relative overflow-hidden">
            <div>
              {/* Header */}
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-rose-100/80">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-rose-100/80 text-rose-600 flex items-center justify-center text-xl shrink-0 shadow-xs">
                    🎉
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-slate-900 tracking-tight">Founder's Offer</h3>
                    <p className="text-xs font-black text-rose-600">First 100 Clinics Only!</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-rose-100 text-rose-700 text-[10px] font-black tracking-wide uppercase border border-rose-200">
                  SPECIAL OFFER
                </span>
              </div>

              {/* 2 Column Check List */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs my-5">
                <div className="flex items-start gap-2 bg-white/80 p-2.5 rounded-xl border border-rose-100 shadow-2xs">
                  <GreenCheck />
                  <div>
                    <span className="font-extrabold text-slate-900 block">₹999 Setup Fee</span>
                    <span className="text-[10px] text-slate-400 font-semibold line-through">Instead of ₹9,999</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 bg-white/80 p-2.5 rounded-xl border border-rose-100 shadow-2xs">
                  <GreenCheck />
                  <span className="font-bold text-slate-800">Free Google Setup</span>
                </div>

                <div className="flex items-center gap-2 bg-white/80 p-2.5 rounded-xl border border-rose-100 shadow-2xs">
                  <GreenCheck />
                  <span className="font-bold text-slate-800">Lifetime Locked Pricing</span>
                </div>

                <div className="flex items-center gap-2 bg-white/80 p-2.5 rounded-xl border border-rose-100 shadow-2xs">
                  <GreenCheck />
                  <span className="font-bold text-slate-800">Free Migration</span>
                </div>

                <div className="flex items-center gap-2 bg-white/80 p-2.5 rounded-xl border border-rose-100 shadow-2xs">
                  <GreenCheck />
                  <span className="font-bold text-slate-800">Free Website</span>
                </div>

                <div className="flex items-center gap-2 bg-white/80 p-2.5 rounded-xl border border-rose-100 shadow-2xs">
                  <GreenCheck />
                  <span className="font-bold text-slate-800">Priority Support</span>
                </div>
              </div>
            </div>

            {/* Red Bottom Banner */}
            <div className="mt-2 p-3 rounded-2xl bg-gradient-to-r from-rose-600 via-red-600 to-rose-600 text-white text-center shadow-md shadow-rose-600/20">
              <p className="text-xs font-black tracking-wide">Limited to First 100 Clinics Only!</p>
              <p className="text-[10px] opacity-90 font-medium mt-0.5">Offer ends soon. Don't miss out!</p>
            </div>
          </div>

          {/* CARD 2: SECURITY WALLET */}
          <div className="bg-gradient-to-br from-blue-50/60 via-white to-sky-50/30 rounded-3xl border-2 border-blue-200/90 shadow-sm hover:shadow-md transition-all duration-200 p-6 flex flex-col justify-between relative overflow-hidden">
            <div>
              {/* Header */}
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-blue-100/80">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-blue-100/80 text-blue-600 flex items-center justify-center shrink-0 shadow-xs">
                    <ShieldCheck size={22} />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-slate-900 tracking-tight">Security Wallet</h3>
                    <p className="text-xs font-semibold text-slate-500">Simple. Secure. Hassle-free.</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-blue-100 text-blue-700 text-[10px] font-black tracking-wide uppercase border border-blue-200">
                  100% SECURE
                </span>
              </div>

              {/* Stepper Timeline List */}
              <div className="space-y-2.5 text-xs text-slate-700 my-4">
                
                {/* Step 1 Highlight Card */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-600/20">
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-white/20 text-white text-xs font-black flex items-center justify-center">1</span>
                    <span className="font-extrabold text-white text-xs">Joining Security Wallet</span>
                  </div>
                  <span className="font-black text-sm bg-white/20 px-2.5 py-0.5 rounded-lg text-white">₹3,000</span>
                </div>

                <div className="flex items-center gap-2.5 p-2 rounded-xl bg-white/80 border border-blue-100 shadow-2xs">
                  <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 text-[10px] font-bold flex items-center justify-center shrink-0">2</span>
                  <span className="font-semibold text-slate-800">Every month invoice generated</span>
                </div>

                <div className="flex items-center gap-2.5 p-2 rounded-xl bg-white/80 border border-amber-100 shadow-2xs">
                  <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-700 text-[10px] font-bold flex items-center justify-center shrink-0">3</span>
                  <span className="font-semibold text-slate-800">If payment delayed, auto deduct from wallet</span>
                </div>

                <div className="flex items-center gap-2.5 p-2 rounded-xl bg-white/80 border border-blue-100 shadow-2xs">
                  <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 text-[10px] font-bold flex items-center justify-center shrink-0">4</span>
                  <span className="font-semibold text-slate-800">When wallet balance is ₹1,000, system sends reminder</span>
                </div>

                <div className="flex items-center gap-2.5 p-2 rounded-xl bg-white/80 border border-blue-100 shadow-2xs">
                  <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 text-[10px] font-bold flex items-center justify-center shrink-0">5</span>
                  <span className="font-semibold text-slate-800">Recharge wallet to continue services</span>
                </div>

                <div className="flex items-center gap-2.5 p-2 rounded-xl bg-white/80 border border-emerald-100 shadow-2xs">
                  <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold flex items-center justify-center shrink-0">6</span>
                  <span className="font-semibold text-slate-800">When you leave, remaining balance is refunded</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* -------------------- 5. FULL WIDTH: PERFORMANCE REWARDS -------------------- */}
      <section className="px-4 sm:px-6 max-w-7xl mx-auto pb-6">
        <div className="bg-gradient-to-br from-amber-50/40 via-white to-orange-50/30 rounded-3xl border-2 border-amber-200/90 shadow-sm p-6 md:p-8 relative overflow-hidden">
          
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-amber-100/80">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-100/80 text-amber-600 flex items-center justify-center shrink-0 shadow-xs">
                <Trophy size={22} />
              </div>
              <div>
                <h3 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">
                  Performance Rewards
                </h3>
                <p className="text-xs text-slate-500 font-medium mt-0.5">
                  We grow together. You earn more rewards as your clinic reaches new milestones!
                </p>
              </div>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-extrabold border border-amber-200 self-start sm:self-center">
              <Star size={13} className="text-amber-500 fill-amber-500" /> Earn Rewards As You Grow
            </div>
          </div>

          {/* 5 Milestone Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">

            {/* Milestone 1 */}
            <div className="bg-white rounded-2xl p-4 border border-emerald-200/80 shadow-2xs hover:shadow-md transition-all duration-200 flex flex-col justify-between group">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <Eye size={16} />
                  </div>
                  <span className="text-[10px] font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                    STEP 1
                  </span>
                </div>
                <h4 className="text-base font-black text-slate-900">5K Views</h4>
                <p className="text-xs text-slate-500 font-medium mt-0.5">Reach 5,000 views</p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 bg-emerald-50/50 -mx-4 -mb-4 p-3 rounded-b-2xl">
                <p className="text-[10px] font-extrabold text-emerald-800 uppercase tracking-wider">REWARD</p>
                <p className="text-xs font-extrabold text-slate-900 mt-0.5">+1 Free Poster</p>
              </div>
            </div>

            {/* Milestone 2 */}
            <div className="bg-white rounded-2xl p-4 border border-blue-200/80 shadow-2xs hover:shadow-md transition-all duration-200 flex flex-col justify-between group">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                    <Video size={16} />
                  </div>
                  <span className="text-[10px] font-black text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">
                    STEP 2
                  </span>
                </div>
                <h4 className="text-base font-black text-slate-900">10K Views</h4>
                <p className="text-xs text-slate-500 font-medium mt-0.5">Reach 10,000 views</p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 bg-blue-50/50 -mx-4 -mb-4 p-3 rounded-b-2xl">
                <p className="text-[10px] font-extrabold text-blue-800 uppercase tracking-wider">REWARD</p>
                <p className="text-xs font-extrabold text-slate-900 mt-0.5">+1 Free Reel</p>
              </div>
            </div>

            {/* Milestone 3 */}
            <div className="bg-white rounded-2xl p-4 border border-purple-200/80 shadow-2xs hover:shadow-md transition-all duration-200 flex flex-col justify-between group">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                    <Gift size={16} />
                  </div>
                  <span className="text-[10px] font-black text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-100">
                    STEP 3
                  </span>
                </div>
                <h4 className="text-base font-black text-slate-900">25K Views</h4>
                <p className="text-xs text-slate-500 font-medium mt-0.5">Reach 25,000 views</p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 bg-purple-50/50 -mx-4 -mb-4 p-3 rounded-b-2xl">
                <p className="text-[10px] font-extrabold text-purple-800 uppercase tracking-wider">REWARD</p>
                <p className="text-xs font-extrabold text-slate-900 mt-0.5">Google Business Optimization</p>
              </div>
            </div>

            {/* Milestone 4 */}
            <div className="bg-white rounded-2xl p-4 border border-rose-200/80 shadow-2xs hover:shadow-md transition-all duration-200 flex flex-col justify-between group">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                    <Camera size={16} />
                  </div>
                  <span className="text-[10px] font-black text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-100">
                    STEP 4
                  </span>
                </div>
                <h4 className="text-base font-black text-slate-900">50K Views</h4>
                <p className="text-xs text-slate-500 font-medium mt-0.5">Reach 50,000 views</p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 bg-rose-50/50 -mx-4 -mb-4 p-3 rounded-b-2xl">
                <p className="text-[10px] font-extrabold text-rose-800 uppercase tracking-wider">REWARD</p>
                <p className="text-xs font-extrabold text-slate-900 mt-0.5">Free Professional Shoot</p>
              </div>
            </div>

            {/* Milestone 5 (GOLD HIGHLIGHT) */}
            <div className="bg-gradient-to-b from-amber-50 to-orange-100/60 rounded-2xl p-4 border-2 border-amber-400 shadow-md hover:shadow-xl transition-all duration-200 flex flex-col justify-between group relative overflow-hidden">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-xs">
                    <Star size={16} className="fill-white" />
                  </div>
                  <span className="text-[10px] font-black text-white bg-amber-600 px-2 py-0.5 rounded-full shadow-2xs">
                    ★ GRAND PRIZE
                  </span>
                </div>
                <h4 className="text-base font-black text-slate-900">100K Views</h4>
                <p className="text-xs text-amber-800 font-bold mt-0.5">Reach 100,000 views</p>
              </div>
              <div className="mt-4 pt-3 border-t border-amber-200/80 bg-amber-600 text-white -mx-4 -mb-4 p-3 rounded-b-2xl text-center">
                <p className="text-[9px] font-black tracking-wider uppercase opacity-90">ULTIMATE REWARD</p>
                <p className="text-xs font-black mt-0.5">Featured Success Story on Platform</p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Payment Success Modal */}
      {paymentSuccessModal && (
        <div className="fixed inset-0 z-[9999] bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-100 text-center animate-in fade-in zoom-in-95">
            <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4 shadow-md shadow-emerald-500/20">
              <CheckCircle2 size={32} />
            </div>
            <h3 className="text-2xl font-black text-slate-900 mb-2">Subscription Activated! 🎉</h3>
            <p className="text-xs text-slate-600 font-medium mb-6 leading-relaxed">
              {paymentSuccessModal}
            </p>
            <button
              type="button"
              onClick={() => {
                setPaymentSuccessModal(null);
                if (typeof window !== "undefined") {
                  window.location.href = "/dashboard";
                }
              }}
              className="w-full py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs transition-colors shadow-md shadow-emerald-600/25 cursor-pointer"
            >
              Go to Dashboard
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
