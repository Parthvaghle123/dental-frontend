"use client";

import { useState, useRef, useEffect, Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Mail, Lock, ShieldCheck } from "lucide-react";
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
        Cookies.set("is_read_only", userObj.isReadOnly ? "true" : "false", cookieOpts);
        
        // એક્ટિવ પ્લાનનું નામ અને એલોકેટેડ ફીચર્સ (allowed_features) સેવ કરો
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

  const inputClass =
    "pl-11 h-[48px] text-[15px] text-[#0f172a] border border-slate-200 bg-slate-50/50 rounded-xl shadow-sm focus-visible:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/20 focus-visible:border-blue-500 focus-visible:ring-offset-0 placeholder:text-slate-400 transition-all";

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#f0f4f8] to-[#e2e8f0] p-4 sm:p-6 relative overflow-hidden">
      {/* Decorative background blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-500/10 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-blue-500/10 blur-[100px] pointer-events-none" />
      
      <motion.div
        initial={{ opacity: 0, scale: 0.98, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="flex w-full max-w-[1220px] overflow-hidden rounded-3xl bg-white shadow-[0_20px_80px_-15px_rgba(0,0,0,0.1)] border border-slate-100 flex-col lg:flex-row relative z-10"
      >

        {/* ── Left Column – Image with text overlay ── */}
        <div className="relative hidden lg:block lg:w-[44%] shrink-0" style={{ minHeight: '640px' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/new_dental_hero.jpg"
            alt="Dental clinic"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          {/* gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#0f172a]/20 to-[#0b1628]/95" />

          {/* Bottom text */}
          <div className="absolute bottom-0 left-0 right-0 p-8 pb-10 text-white z-10">
            {/* DentalFlow brand */}
            <div className="mb-5 flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
                {/* Tooth SVG */}
                <svg viewBox="0 0 24 24" fill="white" className="h-5 w-5" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2C9.5 2 7.5 3 6.5 4.5 5.5 3 3.5 2 1 2c0 0-1 8 2 10 1 .7 2 .5 3 0 .3 3 1.2 8 3 10h6c1.8-2 2.7-7 3-10 1 .5 2 .7 3 0 3-2 2-10 2-10-2.5 0-4.5 1-5.5 2.5C14.5 3 12 2 12 2z" />
                </svg>
              </div>
              <span className="text-lg font-bold tracking-wide">DentalFlow</span>
            </div>

            <h2 className="mb-3 text-[1.75rem] font-extrabold leading-snug">
              Welcome back to<br />your modern clinic.
            </h2>
            <p className="text-[13.5px] text-white/75 leading-relaxed max-w-xs">
              Sign in to manage your appointments, patient records, and clinic operations seamlessly.
            </p>
          </div>
        </div>

        {/* ── Right Column – Form ── */}
        <div className="flex w-full flex-col justify-center px-8 py-10 sm:px-12 lg:px-14 lg:py-14 bg-white min-h-[640px]">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mx-auto w-full max-w-[420px]"
          >

            {/* Header */}
            <div className="mb-8">
              {step === "email" && (
                <h1 className="text-[1.75rem] font-extrabold text-slate-900 leading-tight tracking-tight text-center">
                  Welcome back
                </h1>
              )}
            </div>

            {step === "email" ? (
              <motion.form
                onSubmit={handleEmailSubmit}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="space-y-5"
              >
                <div className="space-y-1.5">
                  <Label htmlFor="email" className="text-[13px] font-semibold text-[#334155]">Email Address</Label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-[#b0bac8]">
                      <Mail size={17} strokeWidth={2} />
                    </div>
                    <Input
                      id="email"
                      type="email"
                      placeholder="owner@smiledental.com"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full h-[50px] rounded-[14px] bg-[#2563eb] hover:bg-[#1d4ed8] active:bg-[#1e40af] active:scale-[0.99] text-white font-bold text-[15.5px] shadow-[0_4px_14px_rgba(37,99,235,0.4)] transition-all duration-150 mt-2"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Sending code…" : "Continue"}
                </Button>

                {/* OR divider */}
                <div className="flex items-center gap-3 py-2">
                  <div className="h-px flex-1 bg-[#e8edf3]" />
                  <span className="text-[12.5px] font-semibold text-[#94a3b8] tracking-widest">OR</span>
                  <div className="h-px flex-1 bg-[#e8edf3]" />
                </div>

                {/* Register link */}
                <p className="text-center text-[14px] text-slate-500">
                  Don't have an account?{" "}
                  <a href="/register" className="font-extrabold text-[#2563eb] hover:underline underline-offset-2">
                    Register clinic
                  </a>
                </p>
              </motion.form>
            ) : (
              <motion.form
                onSubmit={handleVerifyOtp}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
                className="space-y-8"
              >
                <div className="space-y-4 text-center">
                  <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-slate-100 shadow-sm">
                    <div className="relative flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-sm">
                      <Mail size={28} className="text-[#2563eb]" />
                      <span className="absolute -right-1 -bottom-1 flex h-7 w-7 items-center justify-center rounded-full bg-[#2563eb] text-white shadow-sm">
                        <Lock size={12} />
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h2 className="text-2xl font-extrabold text-slate-900">Enter the code from your email</h2>
                    <p className="text-sm text-slate-500 max-w-[360px] mx-auto">
                      We sent a 6-digit code to <span className="font-semibold text-slate-900">{email}</span>. It may take a few minutes to arrive.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-6 gap-3 justify-center">
                  {otp.map((digit, index) => (
                    <Input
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
                      className="h-16 w-14 text-center text-xl font-bold text-slate-900 border border-slate-200 bg-white rounded-3xl shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/20 focus-visible:border-blue-500 transition-all caret-blue-500"
                    />
                  ))}
                </div>

                <div className="flex items-center justify-center gap-3">
                  <span className="h-px w-16 bg-slate-200" />
                  <p className="text-sm text-slate-500">Didn't receive the code?</p>
                  <span className="h-px w-16 bg-slate-200" />
                </div>

                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={countdown > 0}
                    className="text-sm font-semibold text-[#2563eb] hover:text-[#1d4ed8] disabled:text-slate-400 transition-colors disabled:cursor-not-allowed"
                  >
                    {countdown > 0 ? `Resend code in ${countdown}s` : "Resend code"}
                  </button>
                </div>

                <Button
                  type="submit"
                  className="w-full h-[52px] rounded-[18px] bg-[#2563eb] hover:bg-[#1d4ed8] active:bg-[#1e40af] active:scale-[0.99] text-white font-bold text-[16px] shadow-[0_10px_30px_-20px_rgba(37,99,235,0.8)] transition-all duration-150"
                  disabled={isSubmitting || otp.join("").length !== 6}
                >
                  {isSubmitting ? "Verifying…" : "Verify & Login"}
                </Button>

                <p className="text-center text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1 justify-center">
                    <ShieldCheck size={14} /> Your data is secure and protected
                  </span>
                </p>
              </motion.form>
            )}
          </motion.div>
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
