"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Zap, AlertTriangle, X, Lock, Sparkles } from "lucide-react";

export default function PlanLimitModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const router = useRouter();

  useEffect(() => {
    const handlePlanLimit = (event) => {
      const msg = event.detail?.message || "Plan limit reached on your current subscription plan.";
      setErrorMessage(msg);
      setIsOpen(true);
    };

    if (typeof window !== "undefined") {
      window.addEventListener("plan_limit_reached", handlePlanLimit);
    }

    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("plan_limit_reached", handlePlanLimit);
      }
    };
  }, []);

  if (!isOpen) return null;

  const handleUpgrade = () => {
    setIsOpen(false);
    router.push("/pricing");
  };

  const isExpired =
    errorMessage.toLowerCase().includes("expired") ||
    errorMessage.toLowerCase().includes("trial");

  return (
    <div
      className="fixed inset-0 z-[9999] bg-slate-900/60 flex items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={() => setIsOpen(false)}
    >
      <div
        className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-100 relative text-left overflow-hidden animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >

        {/* Close Button */}
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-50 hover:bg-slate-100 text-slate-400 hover:text-slate-600 flex items-center justify-center transition-all duration-200 cursor-pointer border border-slate-100/50"
        >
          <X size={15} />
        </button>

        {/* Header Icon Section */}
        <div className="flex items-center gap-4 mb-5">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-xs transition-colors duration-300 ${
            isExpired ? "bg-rose-50 text-rose-600" : "bg-indigo-50 text-indigo-600"
          }`}>
            {isExpired ? <Lock size={22} className="animate-pulse" /> : <Sparkles size={22} />}
          </div>
          <div>
            <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
              isExpired ? "bg-rose-50 text-rose-700" : "bg-indigo-50 text-indigo-700"
            }`}>
              {isExpired ? "Subscription Alert" : "Usage Limit"}
            </span>
            <h3 className="text-xl font-extrabold text-slate-900 tracking-tight mt-1">
              {isExpired ? "Plan Expired" : "Plan Limit Reached"}
            </h3>
          </div>
        </div>

        {/* Description Paragraph if limit reached */}
        {!isExpired && (
          <p className="text-xs text-slate-500 font-medium leading-relaxed mb-4">
            You have reached the maximum allowed limit for your current subscription plan. Update your plan to continue using this feature without interruptions.
          </p>
        )}

        {/* Elegant modern detail box */}
        <div className={`p-4 rounded-2xl border flex items-start gap-3.5 mb-6 transition-all duration-300 ${
          isExpired
            ? "bg-rose-50/30 border-rose-100 text-rose-950"
            : "bg-indigo-50/30 border-indigo-100 text-indigo-950"
        }`}>
          <div className={`mt-0.5 rounded-lg p-1.5 shrink-0 ${
            isExpired ? "bg-rose-100/70 text-rose-600" : "bg-indigo-100/70 text-indigo-600"
          }`}>
            <AlertTriangle size={14} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-0.5">
              Detail Notification
            </p>
            <p className="text-xs font-semibold leading-relaxed text-slate-700 break-words">
              {errorMessage}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="flex-1 py-3 px-4 rounded-xl border border-slate-200 text-slate-600 hover:text-slate-800 font-bold text-xs hover:bg-slate-50 active:bg-slate-100 transition-all duration-200 cursor-pointer text-center"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleUpgrade}
            className={`flex-1 py-3 px-4 rounded-xl text-white font-extrabold text-xs shadow-md transition-all duration-200 cursor-pointer flex items-center justify-center gap-1.5 active:scale-[0.98] ${
              isExpired
                ? "bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-700 hover:to-red-700 shadow-rose-600/20"
                : "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-blue-600/20"
            }`}
          >
            <Zap size={14} />
            <span>Upgrade Plan</span>
          </button>
        </div>
      </div>
    </div>
  );
}
