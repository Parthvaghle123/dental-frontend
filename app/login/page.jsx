"use client";

import { useState, useRef, useEffect, Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Mail, Lock, ShieldCheck, X } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import Cookies from "js-cookie";
import { decodeJwt, apiFetch, globalApiCache } from "@/lib/api";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [step, setStep] = useState("email"); // "email" or "otp"
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [countdown, setCountdown] = useState(0);

  const otpRefs = useRef([]);
  const hasSentInitialOtp = useRef(false);

  useEffect(() => {
    const queryEmail = searchParams?.get("email");
    const queryVerify = searchParams?.get("verify");

    if (queryEmail) {
      setEmail(queryEmail);

      if (queryVerify === "true" && !hasSentInitialOtp.current) {
        setStep("otp");
        hasSentInitialOtp.current = true;

        setCountdown(60);
        setTimeout(() => otpRefs.current[0]?.focus(), 500);
      }
    }
  }, [searchParams]);

  useEffect(() => {
    let timer;
    if (countdown > 0) {
      timer = setInterval(() => setCountdown((prev) => prev - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [countdown]);

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      toast.error("Please enter your email address.");
      return;
    }

    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      toast.error("Enter a valid email address.");
      return;
    }

    setIsSubmitting(true);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      const res = await fetch(`${apiUrl}/auth/send-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to send OTP. Please check your email.");
      }

      toast.success(data.message || "OTP sent to your email.");
      setStep("otp");
      setCountdown(60);
      clearOtp();
      setTimeout(() => otpRefs.current[0]?.focus(), 100);
    } catch (err) {
      toast.error(err.message || "Failed to send OTP. Please check your email.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const clearOtp = () => setOtp(["", "", "", "", "", ""]);

  const handleOtpChange = (index, value) => {
    const normalized = value.replace(/\D/g, "");
    if (!normalized) {
      const newOtp = [...otp];
      newOtp[index] = "";
      setOtp(newOtp);
      return;
    }

    const newOtp = [...otp];
    if (normalized.length > 1) {
      const digits = normalized.slice(0, 6).split("");
      for (let i = 0; i < digits.length; i++) {
        if (index + i < 6) newOtp[index + i] = digits[i];
      }
      setOtp(newOtp);
      const nextIndex = Math.min(index + digits.length, 5);
      otpRefs.current[nextIndex]?.focus();
      return;
    }

    newOtp[index] = normalized;
    setOtp(newOtp);

    if (normalized && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpPaste = (event) => {
    event.preventDefault();
    const pasted = event.clipboardData.getData("text").trim().replace(/\D/g, "");
    if (!pasted) return;

    const digits = pasted.slice(0, 6).split("");
    const newOtp = [...otp];
    for (let i = 0; i < digits.length; i++) {
      newOtp[i] = digits[i];
    }
    setOtp(newOtp);
    otpRefs.current[Math.min(digits.length, 5)]?.focus();
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === "Backspace") {
      if (otp[index]) {
        const newOtp = [...otp];
        newOtp[index] = "";
        setOtp(newOtp);
      } else if (index > 0) {
        otpRefs.current[index - 1]?.focus();
      }
    }

    if (e.key === "ArrowLeft" && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }

    if (e.key === "ArrowRight" && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleResendOtp = async () => {
    if (countdown > 0 || !email) return;
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      const res = await fetch(`${apiUrl}/auth/send-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to resend OTP.");
      }

      toast.success(data.message || "OTP resent successfully.");
      setCountdown(60);
      clearOtp();
      setTimeout(() => otpRefs.current[0]?.focus(), 100);
    } catch (err) {
      toast.error(err.message || "Failed to resend OTP.");
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const otpValue = otp.join("");
    if (otpValue.length !== 6) {
      toast.error("Please enter a 6-digit OTP.");
      return;
    }

    setIsSubmitting(true);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      const res = await fetch(`${apiUrl}/auth/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp: Number(otpValue) }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Invalid OTP. Please try again.");
      }

      // Store tokens in secure cookies
      if (data.data?.access_token) {
        Cookies.set("access_token", data.data.access_token, {
          expires: 15 / (24 * 60), // 15 minutes
          secure: true,
          sameSite: "strict"
        });
      }
      if (data.data?.refresh_token) {
        Cookies.set("refresh_token", data.data.refresh_token, {
          expires: 7, // 7 days
          secure: true,
          sameSite: "strict"
        });
      }

      const userId = data.data?.user?.id || data.data?.user_id;
      if (userId) {
        Cookies.set("user_id", userId, {
          expires: 7, // 7 days
          secure: true,
          sameSite: "strict"
        });
      } else if (data.data?.access_token) {
        const decoded = decodeJwt(data.data.access_token);
        const subId = decoded?.sub || decoded?.user_id || decoded?.id || decoded?.userId;
        if (subId) {
          Cookies.set("user_id", subId, {
            expires: 7, // 7 days
            secure: true,
            sameSite: "strict"
          });
        }
      }

      // Store additional user details in secure cookies if available
      const userObj = data.data?.user;
      if (userObj) {
        const cookieOpts = { expires: 7, secure: true, sameSite: "strict" };
        if (userObj.role) Cookies.set("user_role", userObj.role, cookieOpts);
        if (userObj.org_id) Cookies.set("org_id", userObj.org_id, cookieOpts);
        if (userObj.branch_ids) Cookies.set("branch_ids", JSON.stringify(userObj.branch_ids), cookieOpts);
        if (userObj.first_name) Cookies.set("first_name", userObj.first_name, cookieOpts);
        if (userObj.last_name) Cookies.set("last_name", userObj.last_name, cookieOpts);
        const isMainAdminUser = userObj.role?.toUpperCase() === "MAIN_ADMIN";
        Cookies.set("is_read_only", !isMainAdminUser && userObj.isReadOnly ? "true" : "false", cookieOpts);

        if (userObj.plan) Cookies.set("active_plan_name", userObj.plan, cookieOpts);
        if (userObj.allowed_features) {
          Cookies.set("allowed_features", JSON.stringify(userObj.allowed_features), cookieOpts);
        }
      }

      // Clear caches for fresh session
      localStorage.clear();
      sessionStorage.clear();
      globalApiCache.clear();

      // Preload critical dashboard data
      const toDateString = (date) => date.toISOString().split("T")[0];
      const getYesterdayString = () => {
        const d = new Date();
        d.setDate(d.getDate() - 1);
        return toDateString(d);
      };

      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const nextWeek = new Date();
      nextWeek.setDate(nextWeek.getDate() + 14);

      const isMainAdmin = userObj?.role === "MAIN_ADMIN";

      toast.success(data.message || "Login successful! Loading dashboard...");

      try {
        if (isMainAdmin) {
          await Promise.all([
            apiFetch("/auth/me"),
            apiFetch("/admin/dashboard-stats")
          ]);
        } else {
          await Promise.all([
            apiFetch("/auth/me"),
            apiFetch("/organization/me"),
            apiFetch("/branches"),
            apiFetch("/staff?role=DOCTOR&is_active=true"),
            apiFetch("/staff?is_active=true"),
            apiFetch("/patients"),
            apiFetch("/patients?is_active=true"),
            apiFetch("/medical-conditions"),
            apiFetch("/catalog?is_active=true&limit=1000"),
            apiFetch(`/appointments/today?`),
            apiFetch(`/appointments?date_from=${getYesterdayString()}&date_to=${getYesterdayString()}&`),
            apiFetch(`/appointments?date_from=${toDateString(tomorrow)}&date_to=${toDateString(nextWeek)}&`)
          ]);
        }
      } catch (e) {
        console.error("Preload error", e);
      }

      if (isMainAdmin) {
        router.push("/admin/dashboard");
      } else {
        router.push("/dashboard");
      }
    } catch (err) {
      toast.error(err.message || "Invalid OTP. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#f0f4f8] to-[#e2e8f0] p-4 sm:p-6 relative overflow-hidden font-sans">
      {/* Decorative background blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-500/10 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-blue-500/10 blur-[100px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.98, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="flex w-full max-w-[1220px] overflow-hidden rounded-3xl bg-white shadow-[0_20px_80px_-15px_rgba(0,0,0,0.1)] border border-slate-100 flex-col lg:flex-row relative z-10 min-h-[640px]"
      >
        {/* Close Button */}
        <button
          onClick={() => router.push("/")}
          className="absolute top-6 right-6 z-50 flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-400 shadow-sm transition-all hover:bg-slate-50 hover:text-slate-600 hover:shadow-md active:scale-95 cursor-pointer"
          aria-label="Close"
        >
          <X size={18} strokeWidth={2.5} />
        </button>
        {/* ── Left Column: Brand Hero (visible on lg+) ── */}
        <div className="hidden lg:flex lg:w-[48%] relative flex-col justify-between p-12 bg-gradient-to-br from-[#ebf3fc] via-[#f4f8fe] to-[#e4effc] overflow-hidden shrink-0 border-r border-slate-100 select-none min-h-[640px]">

          {/* Decorative elements */}
          <div className="absolute inset-0 pointer-events-none z-0">
            <div className="absolute inset-0 opacity-[0.03] bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:20px_20px]" />
            <div className="absolute -top-[10%] -left-[10%] w-[50%] h-[50%] rounded-full bg-blue-400/20 blur-[100px]" />
            <div className="absolute top-[30%] -right-[10%] w-[40%] h-[40%] rounded-full bg-indigo-300/10 blur-[80px]" />
            <div className="absolute top-[35%] left-[40%] w-3 h-3 rounded-full bg-blue-400/30 blur-[2px]" />

            {/* Layered decorative curves at bottom */}
            <svg className="absolute bottom-0 left-0 w-full h-[45%] text-blue-500/10" viewBox="0 0 1440 600" fill="currentColor" preserveAspectRatio="none">
              <path d="M0,320 C240,280 480,400 720,340 C960,280 1200,380 1440,320 L1440,600 L0,600 Z" opacity="0.5" />
              <path d="M0,400 C360,350 720,480 1080,420 C1260,390 1350,440 1440,420 L1440,600 L0,600 Z" opacity="0.8" className="text-blue-500/15" />
            </svg>
          </div>


          {/* Middle hero details */}
          <div className="relative z-10 my-auto py-12 max-w-lg space-y-9">
            <div className="space-y-4">
              <h1 className="text-[40px] xl:text-[44px] font-extrabold text-[#0f172a] leading-[1.15] tracking-tight">
                Welcome back to<br />
                <span className="text-blue-600 inline-flex items-center gap-2">
                  DentCare360
                  <span className="inline-flex text-2xl xl:text-3xl text-blue-500 animate-pulse">✨</span>
                </span>
              </h1>
              <p className="text-[15px] text-slate-600 leading-relaxed font-semibold">
                Your all-in-one solution to manage appointments, patient records, and clinic operations seamlessly.
              </p>
            </div>

            {/* Core Feature bullet list */}
            <div className="space-y-6">
              {/* Feature 1 */}
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white border border-blue-100 shadow-sm text-blue-600">
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                    <line x1="16" y1="2" x2="16" y2="6" />
                    <line x1="8" y1="2" x2="8" y2="6" />
                    <line x1="3" y1="10" x2="21" y2="10" />
                  </svg>
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Smart Appointments</h4>
                  <p className="text-xs text-slate-500 font-semibold mt-0.5">Schedule and manage appointments efficiently</p>
                </div>
              </div>

              {/* Feature 2 */}
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white border border-blue-100 shadow-sm text-blue-600">
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Patient Management</h4>
                  <p className="text-xs text-slate-500 font-semibold mt-0.5">Keep patient records organized and accessible</p>
                </div>
              </div>

              {/* Feature 3 */}
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white border border-blue-100 shadow-sm text-blue-600">
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  </svg>
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Secure & Reliable</h4>
                  <p className="text-xs text-slate-500 font-semibold mt-0.5">Your data is encrypted and always protected</p>
                </div>
              </div>
            </div>

          </div>

          {/* Footer brand info */}
          <div className="relative z-10 text-[11px] text-slate-400 font-semibold select-none">
            © {new Date().getFullYear()} DentCare360. All rights reserved.
          </div>
        </div>

        {/* ── Right Column: Form Container ── */}
        <div className="flex-1 flex flex-col justify-between bg-white relative min-h-[640px]">

          {/* Spacer */}
          <div className="h-14 select-none relative z-10" />

          {/* Main form core */}
          <div className="my-auto w-full flex flex-col items-center px-6 sm:px-12 md:px-20 relative z-10">
            <div className="w-full max-w-[420px] space-y-8">

              {/* Header info */}
              {step === "email" && (
                <div className="space-y-2 text-left">
                  <h2 className="text-[28px] font-extrabold text-[#0f172a] tracking-tight">Welcome back</h2>
                  <p className="text-sm text-slate-500 font-semibold">Sign in to continue to your account</p>
                </div>
              )}

              {step === "email" ? (
                <form onSubmit={handleEmailSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <label htmlFor="email" className="text-xs font-bold text-slate-700 tracking-wide uppercase">Email Address</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                          <polyline points="22,6 12,13 2,6" />
                        </svg>
                      </div>
                      <input
                        id="email"
                        type="email"
                        placeholder="owner@smiledental.com"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full h-12 pl-12 pr-4 bg-white border border-slate-200 rounded-xl text-[15px] font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-sm transition-all placeholder:text-slate-400"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full h-12 bg-[#2563eb] hover:bg-[#1d4ed8] active:bg-[#1e40af] text-white font-bold rounded-xl text-sm flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-blue-500/10 active:scale-[0.99] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <svg className="h-4.5 w-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                    {isSubmitting ? "Sending code…" : "Continue"}
                  </button>

                  {/* Separator OR */}
                  <div className="flex items-center gap-4 py-1">
                    <div className="h-px flex-1 bg-slate-100" />
                    <span className="text-xs font-bold text-slate-400 tracking-wider">OR</span>
                    <div className="h-px flex-1 bg-slate-100" />
                  </div>

                  {/* Google login button */}
                  <button
                    type="button"
                    className="w-full h-12 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold rounded-xl text-sm flex items-center justify-center gap-2.5 cursor-pointer shadow-sm active:scale-[0.99] transition-all"
                  >
                    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
                    </svg>
                    Continue with Google
                  </button>

                  {/* Footer link */}
                  <p className="text-center text-sm text-slate-500 font-semibold pt-2">
                    Don't have an account?{" "}
                    <a href="/register" className="font-bold text-[#2563eb] hover:text-[#1d4ed8] hover:underline underline-offset-2">
                      Register clinic
                    </a>
                  </p>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-8">
                  <div className="space-y-4 text-center">
                    <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-slate-50 border border-slate-100 shadow-sm">
                      <div className="relative flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-sm border border-slate-100/50">
                        <Mail size={24} className="text-[#2563eb]" />
                        <span className="absolute -right-1 -bottom-1 flex h-7 w-7 items-center justify-center rounded-full bg-[#2563eb] text-white shadow-sm">
                          <Lock size={12} />
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Enter the code from your email</h2>
                      <p className="text-sm text-slate-500 max-w-[360px] mx-auto font-medium">
                        We sent a 6-digit code to <span className="font-bold text-slate-900">{email}</span>. It may take a few minutes to arrive.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-6 gap-2 justify-center">
                    {otp.map((digit, index) => (
                      <input
                        key={index}
                        ref={(el) => (otpRefs.current[index] = el)}
                        type="text"
                        inputMode="numeric"
                        pattern="\d*"
                        maxLength={1}
                        autoComplete="one-time-code"
                        aria-label={`OTP digit ${index + 1}`}
                        value={digit}
                        onChange={(e) => handleOtpChange(index, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(index, e)}
                        onPaste={handleOtpPaste}
                        className="h-14 w-full text-center text-xl font-bold text-slate-900 border border-slate-200 bg-slate-50/50 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white transition-all caret-blue-500"
                      />
                    ))}
                  </div>

                  <div className="flex items-center justify-center gap-3">
                    <span className="h-px w-16 bg-slate-100" />
                    <p className="text-xs font-bold text-slate-400 tracking-wide uppercase">Didn't receive the code?</p>
                    <span className="h-px w-16 bg-slate-100" />
                  </div>

                  <div className="flex justify-center">
                    <button
                      type="button"
                      onClick={handleResendOtp}
                      disabled={countdown > 0}
                      className="text-sm font-bold text-[#2563eb] hover:text-[#1d4ed8] disabled:text-slate-400 transition-colors disabled:cursor-not-allowed cursor-pointer"
                    >
                      {countdown > 0 ? `Resend code in ${countdown}s` : "Resend code"}
                    </button>
                  </div>

                  <Button
                    type="submit"
                    className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-sm flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-blue-500/10 active:scale-[0.99] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={isSubmitting || otp.join("").length !== 6}
                  >
                    {isSubmitting ? "Verifying…" : "Verify & Login"}
                  </Button>

                  <p className="text-center text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1.5 justify-center font-medium">
                      <ShieldCheck size={14} /> Your data is secure and protected
                    </span>
                  </p>
                </form>
              )}
            </div>
          </div>

          {/* Empty footer layout placeholder */}
          <div className="p-6 text-center select-none" />
        </div>
      </motion.div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center">Loading...</div>}>
      <LoginContent />
    </Suspense>
  );
}
