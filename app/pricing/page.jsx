"use client";
import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import {
  Check, Star, Rocket, TrendingUp, BarChart3, Crown,
  Laptop, Gift, ArrowRight, ShieldCheck, PhoneCall,
  Shield, Laptop2, Trophy, Eye, Video, Camera, Sparkles, CheckCircle2, Info, X,
  Coins, Tag, Loader2, AlertCircle, Users, Calendar, Globe, Headphones, RefreshCw, Lock
} from 'lucide-react';

import Cookies from 'js-cookie';
import { toast } from 'sonner';
import { apiFetch, globalApiCache } from '@/lib/api';
import { fetchSubscriptionPlans, initiateSubscriptionCheckout } from '@/lib/subscription';

// Color Checkmarks
const BlueCheck = () => (
  <div className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center text-white shrink-0 shadow-2xs">
    <Check size={12} strokeWidth={3.5} />
  </div>
);

const PurpleCheck = () => (
  <div className="w-5 h-5 rounded-full bg-purple-600 flex items-center justify-center text-white shrink-0 shadow-2xs">
    <Check size={12} strokeWidth={3.5} />
  </div>
);

const OrangeCheck = () => (
  <div className="w-5 h-5 rounded-full bg-amber-500 flex items-center justify-center text-white shrink-0 shadow-2xs">
    <Check size={12} strokeWidth={3.5} />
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

  // Referral Modal States
  const [referralModal, setReferralModal] = React.useState(null);
  const [referralCodeInput, setReferralCodeInput] = React.useState("");
  const [validatingCode, setValidatingCode] = React.useState(false);
  const [appliedCode, setAppliedCode] = React.useState(null);
  const [validationError, setValidationError] = React.useState(null);
  const [validationSuccess, setValidationSuccess] = React.useState(null);
  const [availableCredits, setAvailableCredits] = React.useState(0);
  const [useCredits, setUseCredits] = React.useState(true);
  const [isProcessingCheckout, setIsProcessingCheckout] = React.useState(false);

  const fetchUserCredits = async () => {
    try {
      const res = await apiFetch("/credits/balance", { requireAuth: true, skipCache: true });
      if (res.ok) {
        const json = await res.json();
        const bal = json?.data?.balance ?? json?.balance ?? 0;
        setAvailableCredits(bal);
        return bal;
      }
    } catch (e) {
      console.warn("Failed to fetch credits on pricing page:", e);
    }
    return 0;
  };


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
      fetchUserCredits();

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

    const handleCreditsChange = () => {
      fetchUserCredits();
    };

    if (typeof window !== "undefined") {
      window.addEventListener("creditsUpdated", handleCreditsChange);
      window.addEventListener("focus", handleCreditsChange);
      document.addEventListener("visibilitychange", handleCreditsChange);
    }

    const interval = setInterval(() => {
      if (Cookies.get("access_token") || Cookies.get("refresh_token")) {
        fetchUserCredits();
      }
    }, 8000);

    return () => {
      clearInterval(interval);
      if (typeof window !== "undefined") {
        window.removeEventListener("creditsUpdated", handleCreditsChange);
        window.removeEventListener("focus", handleCreditsChange);
        document.removeEventListener("visibilitychange", handleCreditsChange);
      }
    };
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
      toast.error("Selected plan not found on server. Please try refreshing.");
      return;
    }

    // Fetch credits and open Referral Code Popup Modal
    await fetchUserCredits();
    setReferralCodeInput("");
    setAppliedCode(null);
    setValidationError(null);
    setValidationSuccess(null);
    setUseCredits(true);
    setReferralModal({
      planKey,
      planDisplayName,
      matchedPlan,
    });
  };

  const handleApplyReferralCode = async () => {
    if (!referralCodeInput || !referralCodeInput.trim()) {
      setValidationError("Please enter a referral code.");
      return;
    }

    const normalized = referralCodeInput.trim().toUpperCase();
    setValidatingCode(true);
    setValidationError(null);
    setValidationSuccess(null);

    try {
      const res = await apiFetch("/referrals/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: normalized }),
        requireAuth: true,
        skipCache: true,
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || "Invalid referral code.");
      }

      const json = await res.json();
      setAppliedCode(normalized);
      setValidationSuccess(json.message || `Referral code applied! Verified by ${json.data?.referrer_name || "Doctor"}`);
      toast.success("Referral code applied successfully!");
    } catch (err) {
      setAppliedCode(null);
      setValidationError(err.message || "Invalid or already used referral code.");
    } finally {
      setValidatingCode(false);
    }
  };

  const executeCheckout = async ({ planKey, planDisplayName, matchedPlan, referralCode, shouldApplyCredits }) => {
    const planUuid = matchedPlan.id;
    setIsProcessingCheckout(true);
    setLoadingPlanId(planKey);

    await initiateSubscriptionCheckout({
      planId: planUuid,
      planName: matchedPlan.name || planDisplayName,
      referralCode: referralCode || undefined,
      useCredits: shouldApplyCredits,
      onSuccess: async (result) => {
        setIsProcessingCheckout(false);
        setLoadingPlanId(null);
        setReferralModal(null);
        setActivePlanKey(planKey);

        // 1. Clear the frontend API cache immediately
        globalApiCache.clear();

        // 2. Fetch /auth/me with skipCache: true to update frontend profile and cookies
        try {
          const profileRes = await apiFetch("/auth/me", { requireAuth: true, skipCache: true });
          if (profileRes.ok) {
            const profileData = await profileRes.json();
            const me = profileData.data || profileData;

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

        // 3. Update the active plan IDs/names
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
        setIsProcessingCheckout(false);
        setLoadingPlanId(null);
        toast.error(err.message || "Checkout failed. Please try again.");
      },
      onDismiss: () => {
        setIsProcessingCheckout(false);
        setLoadingPlanId(null);
      },
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#eaf3fe] via-[#f6f9ff] to-[#f8fafc] font-sans selection:bg-blue-100 selection:text-blue-900 pb-16 relative overflow-hidden">

      {/* Subtle Background Glows */}
      <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-blue-200/35 rounded-full blur-3xl pointer-events-none -translate-x-1/3 -translate-y-1/3" />
      <div className="absolute top-1/4 right-0 w-[500px] h-[500px] bg-purple-200/30 rounded-full blur-3xl pointer-events-none translate-x-1/4" />
      <div className="absolute bottom-1/4 left-1/3 w-[400px] h-[400px] bg-sky-200/25 rounded-full blur-3xl pointer-events-none" />

      {/* -------------------- 1. HERO HEADER -------------------- */}
      <header className="pt-12 pb-6 px-4 sm:px-6 max-w-7xl mx-auto text-center relative z-10">

        {/* Top Pill Badge */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/95 border border-blue-200 shadow-2xs mb-5 backdrop-blur-md"
        >
          <span className="text-base">🦷</span>
          <span className="text-xs sm:text-sm font-semibold text-slate-700">
            India's First All-in-One Platform for <span className="text-blue-600 font-bold">Dental Clinics</span>
          </span>
        </motion.div>

        {/* Main Title & Graphics Row */}
        <div className="relative flex flex-col md:flex-row items-center justify-between gap-4 sm:gap-8 max-w-6xl mx-auto">

          {/* Left Tooth Graphic with Floating Animation */}
          <motion.div
            animate={{ y: [-8, 8, -8] }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="hidden lg:flex items-center justify-center w-52 h-52 xl:w-60 xl:h-60 relative shrink-0"
          >
            <Image
              src="/pricing/tooth_image.png"
              alt="DentCare360 Tooth"
              width={240}
              height={240}
              priority
              className="w-full h-full object-contain drop-shadow-xl transform -rotate-6 hover:rotate-0 hover:scale-105 transition-all duration-300 pointer-events-none select-none"
            />
          </motion.div>

          {/* Middle Main Text */}
          <div className="flex-1 text-center max-w-2xl mx-auto">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-[1.15]">
              More Visibility. More Patients.<br />
              <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                Smarter Practice.
              </span>
            </h1>
            <p className="mt-3.5 text-slate-600 font-medium text-xs sm:text-sm md:text-base max-w-xl mx-auto leading-relaxed">
              Everything your dental clinic needs — digital marketing, website, clinic management and more, in one powerful platform.
            </p>
          </div>

          {/* Right Phone Mockup Graphic with Floating Animation */}
          <motion.div
            animate={{ y: [8, -8, 8] }}
            transition={{
              duration: 4.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="hidden lg:flex items-center justify-center w-56 h-60 xl:w-68 xl:h-72 relative shrink-0"
          >
            <Image
              src="/pricing/phone.png"
              alt="DentCare360 Mobile Dashboard"
              width={280}
              height={320}
              priority
              className="w-full h-full object-contain drop-shadow-2xl transform rotate-6 hover:rotate-0 hover:scale-105 transition-all duration-300 pointer-events-none select-none"
            />
          </motion.div>

        </div>

        {/* 5 Feature Highlights Underneath Headline */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3.5 md:gap-4 max-w-5xl mx-auto">
          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 border border-slate-200/80 shadow-2xs backdrop-blur-md hover:border-purple-200 hover:shadow-xs transition-all">
            <div className="w-5 h-5 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 shrink-0">
              <BarChart3 size={12} className="stroke-[2.5]" />
            </div>
            <span className="text-xs font-bold text-slate-800">Grow Your Practice</span>
          </div>

          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 border border-slate-200/80 shadow-2xs backdrop-blur-md hover:border-emerald-200 hover:shadow-xs transition-all">
            <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
              <Users size={12} className="stroke-[2.5]" />
            </div>
            <span className="text-xs font-bold text-slate-800">Manage Patients Easily</span>
          </div>

          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 border border-slate-200/80 shadow-2xs backdrop-blur-md hover:border-amber-200 hover:shadow-xs transition-all">
            <div className="w-5 h-5 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 shrink-0">
              <Calendar size={12} className="stroke-[2.5]" />
            </div>
            <span className="text-xs font-bold text-slate-800">Automate Appointments</span>
          </div>

          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 border border-slate-200/80 shadow-2xs backdrop-blur-md hover:border-sky-200 hover:shadow-xs transition-all">
            <div className="w-5 h-5 rounded-full bg-sky-100 flex items-center justify-center text-sky-600 shrink-0">
              <Globe size={12} className="stroke-[2.5]" />
            </div>
            <span className="text-xs font-bold text-slate-800">Get Online Visibility</span>
          </div>

          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 border border-slate-200/80 shadow-2xs backdrop-blur-md hover:border-rose-200 hover:shadow-xs transition-all">
            <div className="w-5 h-5 rounded-full bg-rose-100 flex items-center justify-center text-rose-600 shrink-0">
              <ShieldCheck size={12} className="stroke-[2.5]" />
            </div>
            <span className="text-xs font-bold text-slate-800">Secure & Reliable</span>
          </div>
        </div>

      </header>

      {/* -------------------- 2. MAIN PRICING PLANS -------------------- */}
      <section className="px-4 sm:px-6 max-w-7xl mx-auto pt-8 pb-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 items-stretch">

          {/* ----------------- PRO PLAN ----------------- */}
          <motion.div
            whileHover={{ y: -6 }}
            className="bg-gradient-to-b from-[#edf6ff] via-white to-[#f4f9ff] rounded-[28px] p-6 sm:p-7 border-2 border-sky-200 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between relative overflow-hidden group"
          >
            <div>
              {/* Badges */}
              <div className="flex items-center justify-between mb-4">
                <span className="px-3.5 py-1 rounded-full bg-blue-100 text-blue-700 font-black text-xs uppercase tracking-wider">
                  PRO SOFTWARE
                </span>
                <span className="text-xs font-bold text-slate-500 bg-slate-100/90 px-3 py-1 rounded-full">
                  Single Branch
                </span>
              </div>

              {/* Title & Description */}
              <div className="mb-4">
                <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  Pro Plan
                </h3>
                <p className="text-xs text-slate-500 font-medium mt-1">
                  For growing clinics & single location practices
                </p>
              </div>

              {/* Price */}
              <div className="py-4 px-5 rounded-2xl bg-white border border-sky-100/90 mb-6 flex items-baseline gap-1.5 shadow-2xs">
                <span className="text-3xl sm:text-4xl font-black text-blue-600 tracking-tight">₹1,999</span>
                <span className="text-slate-400 text-xs font-bold"> /month</span>
              </div>

              {/* Features List */}
              <div className="space-y-3 mb-6">
                <ul className="space-y-3 text-xs sm:text-sm text-slate-700">
                  <li className="flex items-center gap-2.5 font-bold text-slate-900">
                    <BlueCheck />
                    <span>1 Branch Management</span>
                  </li>
                  <li className="flex items-center gap-2.5 font-bold text-slate-900">
                    <BlueCheck />
                    <span>100 Patients Management</span>
                  </li>
                  <li className="flex items-center gap-2.5 font-bold text-slate-900">
                    <BlueCheck />
                    <span>300 Appointments</span>
                  </li>
                  <li className="flex items-center gap-2.5 font-bold text-slate-900">
                    <BlueCheck />
                    <span>10 AI Event Poster Credits</span>
                  </li>
                  <li className="flex items-center gap-2.5 font-medium">
                    <BlueCheck />
                    <span>Invoice Management</span>
                  </li>
                  <li className="flex items-center gap-2.5 font-medium">
                    <BlueCheck />
                    <span>Finance Management</span>
                  </li>
                  <li className="flex items-center gap-2.5 font-medium">
                    <BlueCheck />
                    <span>Staff Management</span>
                  </li>
                  <li className="flex items-center gap-2.5 font-medium">
                    <BlueCheck />
                    <span>Procedure Catalog Management</span>
                  </li>
                  <li className="flex items-center gap-2.5 font-bold text-blue-700">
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
                className={`w-full py-3.5 px-5 rounded-2xl font-extrabold text-xs sm:text-sm text-center flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer disabled:opacity-50 ${isPlanActive("pro")
                    ? "bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-black shadow-amber-500/30"
                    : "bg-gradient-to-r from-blue-600 to-sky-500 hover:from-blue-700 hover:to-sky-600 text-white shadow-blue-600/25"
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
                    <span>Start Pro Plan</span>
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </div>
          </motion.div>


          {/* ----------------- ULTRA PRO PLAN ----------------- */}
          <motion.div
            whileHover={{ y: -6 }}
            className="bg-gradient-to-b from-[#f7f0ff] via-white to-[#faf4ff] rounded-[28px] p-6 sm:p-7 border-2 border-purple-300 shadow-xl shadow-purple-500/10 hover:shadow-2xl ring-1 ring-purple-400/30 transition-all duration-300 flex flex-col justify-between relative group lg:-translate-y-1"
          >
            {/* Most Popular Floating Banner */}
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-600 text-white text-[10px] font-black uppercase tracking-wider px-4 py-1.5 rounded-full shadow-md shadow-purple-500/25 flex items-center gap-1 z-20 border border-purple-300/30">
              <span>★</span>
              <span>MOST POPULAR</span>
            </div>

            <div className="pt-1">
              {/* Badges */}
              <div className="flex items-center justify-between mb-4">
                <span className="px-3.5 py-1 rounded-full bg-purple-600 text-white font-black text-xs uppercase tracking-wider shadow-xs">
                  ULTRA PRO
                </span>
                <span className="text-xs font-bold text-purple-700 bg-purple-100 px-3 py-1 rounded-full font-mono">
                  Multi-Branch
                </span>
              </div>

              {/* Title & Description */}
              <div className="mb-4">
                <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  Ultra Pro Plan
                </h3>
                <p className="text-xs text-slate-500 font-medium mt-1">
                  For multi-branch dental practices & enterprise
                </p>
              </div>

              {/* Price */}
              <div className="py-4 px-5 rounded-2xl bg-white border border-purple-100/90 mb-6 flex items-baseline gap-1.5 shadow-2xs">
                <span className="text-3xl sm:text-4xl font-black text-purple-600 tracking-tight">₹4,999</span>
                <span className="text-slate-400 text-xs font-bold"> /month</span>
              </div>

              {/* Features List */}
              <div className="space-y-3 mb-6">
                <ul className="space-y-3 text-xs sm:text-sm text-slate-700">
                  <li className="flex items-center gap-2.5 font-bold text-slate-900">
                    <PurpleCheck />
                    <span>3 Branch Management</span>
                  </li>
                  <li className="flex items-center gap-2.5 font-bold text-slate-900">
                    <PurpleCheck />
                    <span>Unlimited Patients Management</span>
                  </li>
                  <li className="flex items-center gap-2.5 font-bold text-slate-900">
                    <PurpleCheck />
                    <span>Unlimited Appointments</span>
                  </li>
                  <li className="flex items-center gap-2.5 font-bold text-purple-900">
                    <PurpleCheck />
                    <span>Custom Clinic Website Feature</span>
                  </li>
                  <li className="flex items-center gap-2.5 font-bold text-purple-900">
                    <PurpleCheck />
                    <span>15 AI Event Poster Credits</span>
                  </li>
                  <li className="flex items-center gap-2.5 font-medium">
                    <PurpleCheck />
                    <span>Invoice Management</span>
                  </li>
                  <li className="flex items-center gap-2.5 font-medium">
                    <PurpleCheck />
                    <span>Staff Management</span>
                  </li>
                  <li className="flex items-center gap-2.5 font-medium">
                    <PurpleCheck />
                    <span>Finance Management</span>
                  </li>
                  <li className="flex items-center gap-2.5 font-medium">
                    <PurpleCheck />
                    <span>Procedure Catalog Management</span>
                  </li>
                  <li className="flex items-center gap-2.5 font-bold text-purple-700">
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
                className={`w-full py-3.5 px-5 rounded-2xl font-extrabold text-xs sm:text-sm text-center flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer disabled:opacity-50 ${isPlanActive("ultra_pro")
                    ? "bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-black shadow-amber-500/30"
                    : "bg-gradient-to-r from-purple-600 via-indigo-600 to-purple-600 hover:from-purple-700 hover:via-indigo-700 hover:to-purple-700 text-white shadow-purple-600/30"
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
                    <span>Start Ultra Pro Plan</span>
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </div>
          </motion.div>


          {/* ----------------- PREMIUM GROWTH PLAN ----------------- */}
          <motion.div
            whileHover={{ y: -6 }}
            className="bg-gradient-to-b from-[#fff9ea] via-white to-[#fffaf0] rounded-[28px] p-6 sm:p-7 border-2 border-amber-200/90 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between relative overflow-hidden group"
          >
            <div>
              {/* Badges */}
              <div className="flex items-center justify-between mb-4">
                <span className="px-3.5 py-1 rounded-full bg-amber-100 text-amber-800 font-extrabold text-xs uppercase tracking-wider">
                  Premium Plan
                </span>
              </div>

              {/* Title & Description */}
              <div className="mb-4">
                <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  Premium Growth
                </h3>
                <p className="text-xs text-slate-500 font-medium mt-1">
                  Everything in Plan 2 + complete growth system.
                </p>
              </div>

              {/* Price Callout */}
              <div className="py-4 px-5 rounded-2xl bg-white border border-amber-100/90 mb-6 flex items-baseline gap-1.5 shadow-2xs">
                <span className="text-3xl sm:text-4xl font-black text-amber-500 tracking-tight">₹9,999</span>
                <span className="text-slate-400 text-xs font-bold"> /month</span>
              </div>

              {/* Features List */}
              <div className="space-y-3 mb-6">
                <ul className="space-y-3 text-xs sm:text-sm text-slate-700">
                  <li className="flex items-center gap-2.5 font-bold text-slate-900">
                    <OrangeCheck />
                    <span>DentCare360 Software</span>
                  </li>
                  <li className="flex items-center gap-2.5 font-medium">
                    <OrangeCheck />
                    <span>Website & Appointment Booking</span>
                  </li>
                  <li className="flex items-center gap-2.5 font-medium">
                    <OrangeCheck />
                    <span>Patient Review Automation</span>
                  </li>
                  <li className="flex items-center gap-2.5 font-bold text-slate-900">
                    <OrangeCheck />
                    <span>20 Graphics</span>
                  </li>
                  <li className="flex items-center gap-2.5 font-medium">
                    <OrangeCheck />
                    <span>Google SEO</span>
                  </li>
                  <li className="flex items-center gap-2.5 font-bold text-amber-900">
                    <OrangeCheck />
                    <span>Monthly Analytics</span>
                  </li>
                  <li className="flex items-center gap-2.5 font-medium">
                    <OrangeCheck />
                    <span>WhatsApp SMS Integration</span>
                  </li>
                  <li className="flex items-center gap-2.5 font-medium">
                    <OrangeCheck />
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
                className={`w-full py-3.5 px-5 rounded-2xl font-extrabold text-xs sm:text-sm text-center flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer disabled:opacity-50 ${isPlanActive("premium_growth")
                    ? "bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-black shadow-amber-500/30"
                    : "bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-amber-500/25"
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
                    <span>Start Premium Growth</span>
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </div>
          </motion.div>

        </div>

        {/* -------------------- 3. BOTTOM BENEFITS BAR -------------------- */}
        <div className="mt-14 max-w-6xl mx-auto bg-white/95 backdrop-blur-md rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-md shadow-slate-200/40 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
          {/* 1. No Setup Fees */}
          <div className="flex items-center gap-3.5 pt-2 sm:pt-0 justify-center">
            <div className="w-11 h-11 rounded-2xl bg-emerald-500 flex items-center justify-center text-white shrink-0 shadow-md shadow-emerald-500/25">
              <CheckCircle2 size={20} strokeWidth={2.5} />
            </div>
            <div className="text-left">
              <h4 className="text-xs sm:text-sm font-bold text-slate-900 leading-tight">No Setup Fees</h4>
              <p className="text-[11px] text-slate-400 font-medium mt-0.5">Start instantly</p>
            </div>
          </div>

          {/* 2. Dedicated Support */}
          <div className="flex items-center gap-3.5 pt-3 sm:pt-0 sm:pl-6 justify-center">
            <div className="w-11 h-11 rounded-2xl bg-sky-500 flex items-center justify-center text-white shrink-0 shadow-md shadow-sky-500/25">
              <Headphones size={20} strokeWidth={2.5} />
            </div>
            <div className="text-left">
              <h4 className="text-xs sm:text-sm font-bold text-slate-900 leading-tight">Dedicated Support</h4>
              <p className="text-[11px] text-slate-400 font-medium mt-0.5">We're here to help</p>
            </div>
          </div>

          {/* 3. Cancel Anytime */}
          <div className="flex items-center gap-3.5 pt-3 sm:pt-0 sm:pl-6 justify-center">
            <div className="w-11 h-11 rounded-2xl bg-rose-500 flex items-center justify-center text-white shrink-0 shadow-md shadow-rose-500/25">
              <RefreshCw size={20} strokeWidth={2.5} />
            </div>
            <div className="text-left">
              <h4 className="text-xs sm:text-sm font-bold text-slate-900 leading-tight">Cancel Anytime</h4>
              <p className="text-[11px] text-slate-400 font-medium mt-0.5">No long-term lock-in</p>
            </div>
          </div>

          {/* 4. Secure & Reliable */}
          <div className="flex items-center gap-3.5 pt-3 sm:pt-0 sm:pl-6 justify-center">
            <div className="w-11 h-11 rounded-2xl bg-purple-600 flex items-center justify-center text-white shrink-0 shadow-md shadow-purple-600/25">
              <Lock size={20} strokeWidth={2.5} />
            </div>
            <div className="text-left">
              <h4 className="text-xs sm:text-sm font-bold text-slate-900 leading-tight">Secure & Reliable</h4>
              <p className="text-[11px] text-slate-400 font-medium mt-0.5">Your data is safe</p>
            </div>
          </div>
        </div>

      </section>



      {/* -------------------- REFERRAL CODE & CREDIT REDEMPTION MODAL -------------------- */}
      {referralModal && (
        <div className="fixed inset-0 z-[9998] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 relative overflow-hidden">
            {/* Top Close Button */}
            <button
              type="button"
              onClick={() => {
                if (!isProcessingCheckout) {
                  setReferralModal(null);
                }
              }}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-700 transition-colors cursor-pointer"
            >
              <X size={16} />
            </button>

            {/* Modal Header */}
            <div className="flex items-center gap-3.5 mb-5 pb-4 border-b border-slate-100">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-500 text-slate-950 flex items-center justify-center shrink-0 shadow-md shadow-amber-500/25">
                <Gift size={24} className="stroke-[2.5]" />
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-900 tracking-tight leading-tight">
                  Have a Referral Code?
                </h3>
                <p className="text-xs text-slate-500 font-medium mt-0.5">
                  Enter a code or use your referral credits before proceeding to checkout.
                </p>
              </div>
            </div>

            {/* Selected Plan Summary Banner */}
            {(() => {
              const originalPrice = Math.round(parseFloat(referralModal.matchedPlan?.price_monthly || 0));
              const maxDiscount = useCredits ? Math.min(availableCredits, originalPrice) : 0;
              const finalAmount = Math.max(0, originalPrice - maxDiscount);

              return (
                <div className="space-y-4">
                  <div className="bg-slate-50/80 border border-slate-200/80 rounded-2xl p-3.5 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">
                        SELECTED PLAN
                      </span>
                      <span className="text-sm font-black text-slate-900">
                        {referralModal.matchedPlan?.name || referralModal.planDisplayName}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] font-bold text-slate-400 block">PLAN PRICE</span>
                      <span className="text-sm font-black text-blue-700">
                        ₹{originalPrice.toLocaleString()} <span className="text-[10px] text-slate-400 font-medium">/mo</span>
                      </span>
                    </div>
                  </div>

                  {/* Referral Code Input */}
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-700">
                      Enter Referral Code
                    </label>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Tag className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                        <input
                          type="text"
                          disabled={validatingCode || isProcessingCheckout || !!appliedCode}
                          value={appliedCode || referralCodeInput}
                          onChange={(e) => {
                            setReferralCodeInput(e.target.value.toUpperCase());
                            setValidationError(null);
                          }}
                          placeholder="e.g. DENT7K9X2P"
                          className={`w-full pl-10 pr-4 py-2.5 border rounded-xl text-xs sm:text-sm font-mono font-bold uppercase transition-all ${appliedCode
                              ? "bg-emerald-50 text-emerald-900 border-emerald-300"
                              : "bg-white text-slate-900 border-slate-200 focus:border-blue-500 focus:outline-none"
                            }`}
                        />
                      </div>

                      {appliedCode ? (
                        <button
                          type="button"
                          onClick={() => {
                            setAppliedCode(null);
                            setReferralCodeInput("");
                            setValidationSuccess(null);
                          }}
                          disabled={isProcessingCheckout}
                          className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors cursor-pointer"
                        >
                          Change
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={validatingCode || isProcessingCheckout || !referralCodeInput.trim()}
                          onClick={handleApplyReferralCode}
                          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl transition-all shadow-xs disabled:opacity-50 cursor-pointer flex items-center gap-1.5 shrink-0"
                        >
                          {validatingCode ? (
                            <>
                              <Loader2 size={14} className="animate-spin" />
                              <span>Checking</span>
                            </>
                          ) : (
                            <span>Apply</span>
                          )}
                        </button>
                      )}
                    </div>

                    {/* Validation Feedback */}
                    {validationError && (
                      <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
                        <AlertCircle size={14} className="shrink-0 text-rose-600" />
                        <span>{validationError}</span>
                      </div>
                    )}

                    {validationSuccess && (
                      <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
                        <CheckCircle2 size={14} className="shrink-0 text-emerald-600" />
                        <span>{validationSuccess}</span>
                      </div>
                    )}
                  </div>

                  {/* Available Referral Credits Section */}
                  {availableCredits > 0 && (
                    <div className="bg-gradient-to-r from-amber-50/90 to-amber-100/40 border border-amber-200/90 rounded-2xl p-3.5 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-xs font-black text-amber-950">
                          <Coins size={15} className="text-amber-600 stroke-[2.5]" />
                          <span>Referral Credits Available:</span>
                        </div>
                        <span className="text-xs font-black text-amber-900 bg-amber-200/80 px-2 py-0.5 rounded-md">
                          {availableCredits.toLocaleString()} Credits (₹{availableCredits.toLocaleString()})
                        </span>
                      </div>

                      <label className="flex items-center gap-2.5 text-xs font-bold text-slate-800 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={useCredits}
                          onChange={(e) => setUseCredits(e.target.checked)}
                          className="w-4 h-4 rounded text-blue-600 border-slate-300 focus:ring-blue-500 cursor-pointer"
                        />
                        <span>Apply referral credits to this subscription</span>
                      </label>
                    </div>
                  )}

                  {/* Pricing Breakdown */}
                  <div className="bg-slate-50 rounded-2xl p-3.5 space-y-1.5 border border-slate-100 text-xs">
                    <div className="flex justify-between text-slate-600">
                      <span>Plan Price:</span>
                      <span className="font-bold text-slate-800">₹{originalPrice.toLocaleString()}</span>
                    </div>

                    {useCredits && maxDiscount > 0 && (
                      <div className="flex justify-between text-emerald-700 font-bold">
                        <span>Referral Credits Discount:</span>
                        <span>-₹{maxDiscount.toLocaleString()}</span>
                      </div>
                    )}

                    <div className="border-t border-slate-200 pt-1.5 flex justify-between items-baseline font-black text-sm">
                      <span className="text-slate-900">Total Payable Now:</span>
                      <span className={finalAmount === 0 ? "text-emerald-600 text-base" : "text-blue-700 text-base"}>
                        {finalAmount === 0 ? "₹0.00 (Free with Credits!)" : `₹${finalAmount.toLocaleString()}`}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="pt-2 flex flex-col sm:flex-row items-center gap-2.5">
                    <button
                      type="button"
                      disabled={isProcessingCheckout}
                      onClick={() =>
                        executeCheckout({
                          planKey: referralModal.planKey,
                          planDisplayName: referralModal.planDisplayName,
                          matchedPlan: referralModal.matchedPlan,
                          referralCode: appliedCode,
                          shouldApplyCredits: useCredits,
                        })
                      }
                      className="w-full sm:flex-1 py-3 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-black text-xs sm:text-sm rounded-xl transition-all shadow-md shadow-blue-600/25 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                    >
                      {isProcessingCheckout ? (
                        <>
                          <Loader2 size={16} className="animate-spin" />
                          <span>Processing...</span>
                        </>
                      ) : (
                        <>
                          <span>
                            {finalAmount === 0
                              ? "Activate Plan with Credits"
                              : appliedCode
                                ? "Proceed to Payment"
                                : "Proceed with Selected Plan"}
                          </span>
                          <ArrowRight size={15} />
                        </>
                      )}
                    </button>

                    {!appliedCode && (
                      <button
                        type="button"
                        disabled={isProcessingCheckout}
                        onClick={() =>
                          executeCheckout({
                            planKey: referralModal.planKey,
                            planDisplayName: referralModal.planDisplayName,
                            matchedPlan: referralModal.matchedPlan,
                            referralCode: null,
                            shouldApplyCredits: useCredits,
                          })
                        }
                        className="w-full sm:w-auto py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors cursor-pointer"
                      >
                        Skip Referral Code
                      </button>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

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
