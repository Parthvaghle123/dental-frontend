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
import { apiFetch, globalApiCache } from '@/lib/api';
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
  if (planKey === "pro") {
    found = plans.find((p) => (Math.round(parseFloat(p.price_monthly)) === 1999 && p.type === "SOFTWARE") || (p.name?.toLowerCase().includes("pro") && !p.name?.toLowerCase().includes("ultra")));
  } else if (planKey === "ultra_pro") {
    found = plans.find((p) => (Math.round(parseFloat(p.price_monthly)) === 4999 || (p.type === "SOFTWARE" && p.max_branches > 1)) || p.name?.toLowerCase().includes("ultra"));
  } else if (planKey === "premium_growth" || planKey === "premium" || planKey === "plan_3") {
    found = plans.find((p) => Math.round(parseFloat(p.price_monthly)) === 9999 || p.name?.toLowerCase().includes("premium") || p.type === "BUNDLE");
  }

  return found || null;
}

export default function PricingPage() {
  const [backendPlans, setBackendPlans] = React.useState([]);
  const [loadingPlanId, setLoadingPlanId] = React.useState(null);
  const [paymentSuccessModal, setPaymentSuccessModal] = React.useState(null);
  const [activePlanId, setActivePlanId] = React.useState(null);
  const [activePlanName, setActivePlanName] = React.useState(null);
  const [activePlanKey, setActivePlanKey] = React.useState(null);
  const [currentSubscription, setCurrentSubscription] = React.useState(null);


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
          setCurrentSubscription(sub);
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
    if (currentSubscription?.status === "EXPIRED") {
      return false;
    }
    if (!activePlanId && !activePlanName && !activePlanKey) return false;

    // 1. Strict key matching (exact match or explicit alias)
    if (activePlanKey) {
      const activeClean = activePlanKey.toLowerCase().trim();
      const targetKey = planKey.toLowerCase().trim();

      if (activeClean === targetKey) return true;

      if (targetKey === "pro") {
        return (activeClean === "pro" || activeClean === "pro_plan" || activeClean === "pro software") && !activeClean.includes("ultra");
      }
      if (targetKey === "ultra_pro") {
        return activeClean === "ultra_pro" || activeClean === "ultra pro" || activeClean === "ultra_pro_plan" || activeClean.includes("ultra");
      }
      if (targetKey === "premium_growth") {
        return activeClean === "premium_growth" || activeClean === "premium growth" || activeClean === "practice_growth" || activeClean.includes("premium");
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
      if (planKey === "premium_growth") {
        return nameClean.includes("premium") || nameClean.includes("practice growth");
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
      onSuccess: async (result) => {
        setLoadingPlanId(null);
        setActivePlanKey(planKey);
        
        // 1. Clear the frontend API cache immediately
        globalApiCache.clear();

        // 2. Fetch /auth/me with skipCache: true to update frontend profile and cookies
        try {
          const profileRes = await apiFetch("/auth/me", { requireAuth: true, skipCache: true });
          if (profileRes.ok) {
            const profileData = await profileRes.json();
            const me = profileData.data || profileData;
            
            // 3. Immediately set the cookies and local storage items with the latest backend state
            if (me) {
              const cookieOpts = { expires: 7, secure: typeof window !== "undefined" && window.location.protocol === "https:", sameSite: "strict" };
              Cookies.set("is_read_only", me.isReadOnly ? "true" : "false", cookieOpts);
              if (me.allowed_features) {
                Cookies.set("allowed_features", JSON.stringify(me.allowed_features), cookieOpts);
              }
              if (me.plan) {
                Cookies.set("active_plan_name", me.plan, cookieOpts);
                localStorage.setItem("active_plan_name", me.plan);
              }
              if (me.role) {
                Cookies.set("user_role", me.role, cookieOpts);
              }
            }
          }
        } catch (e) {
          console.error("Failed to refresh user profile on checkout success:", e);
        }

        // 4. Update the active plan IDs/names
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

      {/* -------------------- 2. MAIN PRICING PLANS -------------------- */}
      <section className="px-4 sm:px-6 max-w-7xl mx-auto pt-4 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 items-stretch">

          {/* ----------------- PRO PLAN ----------------- */}
          <motion.div
            whileHover={{ y: -6 }}
            className={`bg-gradient-to-b from-blue-50/50 via-white to-blue-50/20 rounded-3xl p-6 sm:p-7 border-2 ${
              isPlanActive("pro")
                ? "border-amber-400 ring-2 ring-amber-400/50 shadow-xl"
                : "border-blue-200 shadow-md hover:shadow-xl"
            } transition-all duration-300 flex flex-col justify-between relative overflow-hidden group`}
          >
            {isPlanActive("pro") && (
              <div className="absolute top-0 left-0 right-0 bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-slate-950 text-[10px] font-black uppercase tracking-widest text-center py-1.5 flex items-center justify-center gap-1.5 shadow-sm z-10 border-b border-amber-300">
                <Crown size={13} className="fill-slate-950 text-slate-950" />
                <span>YOUR ACTIVE PLAN</span>
              </div>
            )}

            <div className={isPlanActive("pro") ? "pt-4" : ""}>
              {/* Badges */}
              <div className="flex items-center justify-between mb-4">
                <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-700 font-black text-xs uppercase tracking-wider">
                  PRO SOFTWARE
                </span>
                <span className="text-xs font-bold text-slate-400 bg-slate-100 px-2.5 py-1 rounded-full">
                  Single Branch
                </span>
              </div>

              {/* Title & Description */}
              <div className="mb-4">
                <h3 className="text-2xl font-black text-slate-900 flex items-center gap-2">
                  <span>Pro Plan</span>
                  {isPlanActive("pro") && <Crown size={22} className="fill-amber-500 text-amber-500 inline shrink-0" />}
                </h3>
                <p className="text-xs text-slate-500 font-medium mt-1">
                  For growing clinics & single location practices
                </p>
              </div>

              {/* Price */}
              <div className="py-3.5 px-4 rounded-2xl bg-white border border-blue-100 mb-5 flex items-baseline gap-1.5 shadow-xs">
                <span className="text-3xl sm:text-4xl font-black text-blue-600">₹1,999</span>
                <span className="text-slate-400 text-xs font-bold"> /month</span>
              </div>

              {/* Features List */}
              <div className="space-y-2.5 mb-6">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  What's included:
                </p>
                <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700">
                  <li className="flex items-center gap-2 font-bold text-slate-900">
                    <BlueCheck />
                    <span>1 Branch Management</span>
                  </li>
                  <li className="flex items-center gap-2 font-bold text-slate-900">
                    <BlueCheck />
                    <span>100 Patients Management</span>
                  </li>
                  <li className="flex items-center gap-2 font-bold text-slate-900">
                    <BlueCheck />
                    <span>300 Appointments</span>
                  </li>
                  <li className="flex items-center gap-2 font-bold text-slate-900">
                    <BlueCheck />
                    <span>10 AI Event Poster Credits</span>
                  </li>
                  <li className="flex items-center gap-2 font-medium">
                    <BlueCheck />
                    <span>Invoice Management</span>
                  </li>
                  <li className="flex items-center gap-2 font-medium">
                    <BlueCheck />
                    <span>Finance Management</span>
                  </li>
                  <li className="flex items-center gap-2 font-medium">
                    <BlueCheck />
                    <span>Staff Management</span>
                  </li>
                  <li className="flex items-center gap-2 font-medium">
                    <BlueCheck />
                    <span>Procedure Catalog Management</span>
                  </li>
                  <li className="flex items-center gap-2 font-semibold text-blue-700">
                    <BlueCheck />
                    <span>WhatsApp SMS Integration</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* CTA Button */}
            <div className="pt-2">
              <button
                type="button"
                disabled={!!loadingPlanId}
                onClick={() => handleSubscribe("pro", "Pro Software Plan")}
                className={`w-full py-3 px-4 rounded-xl font-extrabold text-xs sm:text-sm text-center flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer disabled:opacity-50 ${
                  isPlanActive("pro")
                    ? "bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-black shadow-amber-500/30"
                    : "bg-blue-600 hover:bg-blue-700 text-white shadow-blue-600/20"
                }`}
              >
                {loadingPlanId === "pro" ? (
                  <span>Processing...</span>
                ) : isPlanActive("pro") ? (
                  <>
                    <Crown size={16} className="fill-slate-950 text-slate-950" />
                    <span>Current Active Plan</span>
                  </>
                ) : (
                  <>
                    <span>Get Pro Software</span>
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </div>
          </motion.div>


          {/* ----------------- ULTRA PRO PLAN ----------------- */}
          <motion.div
            whileHover={{ y: -6 }}
            className={`bg-gradient-to-b from-purple-50/60 via-white to-purple-50/20 rounded-3xl p-6 sm:p-7 border-2 ${
              isPlanActive("ultra_pro")
                ? "border-amber-400 ring-2 ring-amber-400/50 shadow-xl"
                : "border-purple-300 shadow-xl shadow-purple-500/10 hover:shadow-2xl"
            } transition-all duration-300 flex flex-col justify-between relative overflow-hidden group`}
          >
            {/* Active Plan Banner or Most Popular Banner */}
            {isPlanActive("ultra_pro") ? (
              <div className="absolute top-0 left-0 right-0 bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-slate-950 text-[10px] font-black uppercase tracking-widest text-center py-1.5 flex items-center justify-center gap-1.5 shadow-sm z-10 border-b border-amber-300">
                <Crown size={13} className="fill-slate-950 text-slate-950" />
                <span>YOUR ACTIVE PLAN</span>
              </div>
            ) : (
              <div className="absolute top-0 right-6 bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-b-xl shadow-md">
                ★ MOST POPULAR
              </div>
            )}

            <div className={isPlanActive("ultra_pro") ? "pt-4" : ""}>
              {/* Badges */}
              <div className="flex items-center justify-between mb-4">
                <span className="px-3 py-1 rounded-full bg-purple-600 text-white font-black text-xs uppercase tracking-wider shadow-xs">
                  ★ ULTRA PRO
                </span>
                <span className="text-xs font-bold text-purple-700 bg-purple-100 px-2.5 py-1 rounded-full font-mono">
                  Multi-Branch
                </span>
              </div>

              {/* Title & Description */}
              <div className="mb-4">
                <h3 className="text-2xl font-black text-slate-900 flex items-center gap-2">
                  <span>Ultra Pro Plan</span>
                  {isPlanActive("ultra_pro") && <Crown size={22} className="fill-amber-500 text-amber-500 inline shrink-0" />}
                </h3>
                <p className="text-xs text-slate-500 font-medium mt-1">
                  For multi-branch dental practices & enterprise
                </p>
              </div>

              {/* Price */}
              <div className="py-3.5 px-4 rounded-2xl bg-white border border-purple-100 mb-5 flex items-baseline gap-1.5 shadow-xs">
                <span className="text-3xl sm:text-4xl font-black text-purple-600">₹4,999</span>
                <span className="text-slate-400 text-xs font-bold"> /month</span>
              </div>

              {/* Features List */}
              <div className="space-y-2.5 mb-6">
                <p className="text-xs font-bold text-purple-600 uppercase tracking-wider mb-2">
                  Everything in Pro, plus:
                </p>
                <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700">
                  <li className="flex items-center gap-2 font-black text-purple-950">
                    <PurpleCheck />
                    <span>3 Branch Management</span>
                  </li>
                  <li className="flex items-center gap-2 font-black text-purple-950">
                    <PurpleCheck />
                    <span>Unlimited Patients Management</span>
                  </li>
                  <li className="flex items-center gap-2 font-black text-purple-950">
                    <PurpleCheck />
                    <span>Unlimited Appointments</span>
                  </li>
                  <li className="flex items-center gap-2 font-bold text-purple-900">
                    <PurpleCheck />
                    <span>Custom Clinic Website Feature</span>
                  </li>
                  <li className="flex items-center gap-2 font-bold text-purple-900">
                    <PurpleCheck />
                    <span>15 AI Event Poster Credits</span>
                  </li>
                  <li className="flex items-center gap-2 font-medium">
                    <PurpleCheck />
                    <span>Invoice Management</span>
                  </li>
                  <li className="flex items-center gap-2 font-medium">
                    <PurpleCheck />
                    <span>Staff Management</span>
                  </li>
                  <li className="flex items-center gap-2 font-medium">
                    <PurpleCheck />
                    <span>Finance Management</span>
                  </li>
                  <li className="flex items-center gap-2 font-medium">
                    <PurpleCheck />
                    <span>Procedure Catalog Management</span>
                  </li>
                  <li className="flex items-center gap-2 font-bold text-purple-700">
                    <PurpleCheck />
                    <span>WhatsApp SMS Integration</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* CTA Button */}
            <div className="pt-2">
              <button
                type="button"
                disabled={!!loadingPlanId || (currentSubscription?.isTrial && currentSubscription?.status !== "EXPIRED")}
                onClick={() => handleSubscribe("ultra_pro", "Ultra Pro Software Plan")}
                className={`w-full py-3 px-4 rounded-xl font-extrabold text-xs sm:text-sm text-center flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer disabled:opacity-50 ${
                  isPlanActive("ultra_pro")
                    ? "bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-black shadow-amber-500/30"
                    : "bg-purple-600 hover:bg-purple-700 text-white shadow-purple-600/25"
                }`}
              >
                {loadingPlanId === "ultra_pro" ? (
                  <span>Processing...</span>
                ) : isPlanActive("ultra_pro") ? (
                  <>
                    <Crown size={16} className="fill-slate-950 text-slate-950" />
                    <span>{currentSubscription?.isTrial ? "Active Trial Plan" : "Current Active Plan"}</span>
                  </>
                ) : (
                  <>
                    <span>Get Ultra Pro Software</span>
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </div>
          </motion.div>


          {/* ----------------- PREMIUM GROWTH PLAN ----------------- */}
          <motion.div
            whileHover={{ y: -6 }}
            className={`bg-gradient-to-b from-purple-50/40 via-white to-purple-50/20 rounded-3xl p-6 sm:p-7 border-2 ${
              isPlanActive("premium_growth")
                ? "border-amber-400 ring-2 ring-amber-400/50 shadow-xl"
                : "border-purple-200/90 shadow-md hover:shadow-xl"
            } transition-all duration-300 flex flex-col justify-between relative overflow-hidden group`}
          >
            {isPlanActive("premium_growth") && (
              <div className="absolute top-0 left-0 right-0 bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-slate-950 text-[10px] font-black uppercase tracking-widest text-center py-1.5 flex items-center justify-center gap-1.5 shadow-sm z-10 border-b border-amber-300">
                <Crown size={13} className="fill-slate-950 text-slate-950" />
                <span>YOUR ACTIVE PLAN</span>
              </div>
            )}

            <div className={isPlanActive("premium_growth") ? "pt-4" : ""}>
              {/* Center Golden Crown Icon */}
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-3 transition-transform group-hover:scale-110 ${
                isPlanActive("premium_growth")
                  ? "bg-gradient-to-br from-amber-400 via-yellow-400 to-amber-500 text-slate-950 shadow-lg shadow-amber-500/40 ring-4 ring-amber-300/60"
                  : "bg-gradient-to-br from-amber-400 to-yellow-500 text-slate-950 shadow-md shadow-amber-500/20"
              }`}>
                <Crown size={28} className="fill-slate-950 text-slate-950" />
              </div>

              {/* Plan 3 Pill */}
              <div className="text-center mb-2">
                <span className="text-[11px] font-black text-purple-700 uppercase tracking-widest bg-purple-100/90 px-3 py-1 rounded-full border border-purple-200">
                  PLAN 3
                </span>
              </div>

              {/* Title & Description */}
              <div className="text-center mb-4">
                <h3 className="text-2xl font-black text-slate-900 flex items-center justify-center gap-1.5">
                  <span>Premium Growth</span>
                  <Crown size={20} className="fill-amber-500 text-amber-500 inline shrink-0" />
                </h3>
                <p className="text-xs text-slate-500 font-medium mt-1">
                  Everything in Plan 2 + complete growth system.
                </p>
              </div>

              {/* Price Callout */}
              <div className="py-3.5 px-4 rounded-2xl bg-white border border-purple-100 mb-5 flex items-baseline justify-center gap-1.5 shadow-2xs">
                <span className="text-3xl sm:text-4xl font-black text-purple-600">₹9,999</span>
                <span className="text-slate-400 text-xs font-bold"> /month</span>
              </div>

              {/* Features List */}
              <div className="space-y-2.5 mb-6">
                <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700">
                  <li className="flex items-center gap-2 font-bold text-slate-900">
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
                    <span>20 Graphics</span>
                  </li>
                  <li className="flex items-center gap-2 font-medium">
                    <PurpleCheck />
                    <span>Google SEO</span>
                  </li>
                  <li className="flex items-center gap-2 font-bold text-purple-900">
                    <PurpleCheck />
                    <span>Monthly Analytics</span>
                  </li>
                  <li className="flex items-center gap-2 font-medium">
                    <PurpleCheck />
                    <span>WhatsApp SMS Integration</span>
                  </li>
                  <li className="flex items-center gap-2 font-medium">
                    <PurpleCheck />
                    <span>Monthly Strategy Call</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* CTA Button */}
            <div className="pt-2">
              <button
                type="button"
                disabled={!!loadingPlanId}
                onClick={() => handleSubscribe("premium_growth", "Premium Growth Plan")}
                className={`w-full py-3 px-4 rounded-xl font-extrabold text-xs sm:text-sm text-center flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer disabled:opacity-50 ${
                  isPlanActive("premium_growth")
                    ? "bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-black shadow-amber-500/30"
                    : "bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white shadow-purple-600/25"
                }`}
              >
                {loadingPlanId === "premium_growth" ? (
                  <span>Processing...</span>
                ) : isPlanActive("premium_growth") ? (
                  <>
                    <Crown size={16} className="fill-slate-950 text-slate-950" />
                    <span>Current Active Plan</span>
                  </>
                ) : (
                  <>
                    <span>Get Premium Growth</span>
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </div>
          </motion.div>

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
