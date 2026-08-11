"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Zap, AlertTriangle, X } from "lucide-react";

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

  return (
    <div
      className="fixed inset-0 z-[9999] bg-black/60 flex items-center justify-center p-4"
      onClick={() => setIsOpen(false)}
    >
      <div
        className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-100 relative text-left animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Icon */}
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 text-slate-400 hover:bg-slate-200 hover:text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
        >
          <X size={16} />
        </button>

        {/* Header Icon */}
        <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mb-4 shadow-xs">
          <AlertTriangle size={24} />
        </div>

        {/* Title */}
        <h3 className="text-xl font-black text-slate-900 tracking-tight mb-1">
          {errorMessage.toLowerCase().includes("expired") || errorMessage.toLowerCase().includes("trial") ? "Trial Plan Expired" : "Plan Limit Reached"}
        </h3>
        <p className="text-xs text-slate-500 font-medium mb-4">
          {errorMessage.toLowerCase().includes("expired") || errorMessage.toLowerCase().includes("trial")
            ? "Your Ultra Pro trial plan has expired. Please upgrade to continue modifying records."
            : "You have reached the maximum allowed limit for your current subscription."}
        </p>

        {/* Error Detail Box */}
        <div className="p-3.5 rounded-2xl bg-amber-50/80 border border-amber-200/80 text-amber-900 text-xs font-semibold leading-relaxed mb-6">
          {errorMessage}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="flex-1 py-3 px-4 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-50 transition-colors cursor-pointer text-center"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleUpgrade}
            className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-extrabold text-xs shadow-md shadow-blue-600/25 transition-all cursor-pointer flex items-center justify-center gap-1.5"
          >
            <Zap size={15} />
            <span>Upgrade Plan</span>
          </button>
        </div>
      </div>
    </div>
  );
}
