"use client";

import React, { useState, useRef, useEffect } from "react";
import { Calendar, MapPin, ChevronDown, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { CustomDatePicker } from "@/components/ui/custom-date-picker";
import {
  PERIOD_OPTIONS,
  formatDateRange,
} from "@/lib/finance-utils";

export default function FinanceFilters({
  period,
  setPeriod,
  dateFrom,
  setDateFrom,
  dateTo,
  setDateTo,
  branchId,
  setBranchId,
  branches = [],
  isOwner = true,
}) {
  const [periodOpen, setPeriodOpen] = useState(false);
  const [branchOpen, setBranchOpen] = useState(false);
  const [customOpen, setCustomOpen] = useState(false);
  const periodRef = useRef(null);
  const branchRef = useRef(null);
  const customRef = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (periodRef.current && !periodRef.current.contains(e.target)) setPeriodOpen(false);
      if (branchRef.current && !branchRef.current.contains(e.target)) setBranchOpen(false);
      if (customRef.current && !customRef.current.contains(e.target)) setCustomOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const selectedPeriod = PERIOD_OPTIONS.find((p) => p.value === period);
  const selectedBranch = branchId === "all"
    ? { name: "All Branches" }
    : branches.find((b) => b.id === branchId) || { name: "All Branches" };

  const handlePeriodSelect = (value) => {
    setPeriod(value);
    setPeriodOpen(false);
    if (value === "custom") {
      setCustomOpen(true);
    }
  };

  const periodDisplay = period === "custom" && dateFrom && dateTo
    ? formatDateRange(dateFrom, dateTo)
    : selectedPeriod?.label || "This Month";

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* Period Selector */}
      <div className="relative" ref={periodRef}>
        <button
          type="button"
          onClick={() => { setPeriodOpen(!periodOpen); setBranchOpen(false); }}
          className={`w-full min-w-[180px] h-12 px-4 py-3 border border-slate-200 rounded-xl text-sm font-medium bg-white text-slate-700 hover:bg-slate-50 transition-all flex items-center justify-between gap-2 cursor-pointer ${periodOpen ? "border-blue-500 ring-2 ring-blue-500/20" : "border-slate-200"}`}
        >
          <div className="flex items-center gap-2 truncate">
            <Calendar size={18} className="text-slate-400 shrink-0" />
            <span className="truncate">{periodDisplay}</span>
          </div>
          <ChevronDown size={16} className={`text-slate-400 transition-transform duration-200 shrink-0 ${periodOpen ? "rotate-180" : ""}`} />
        </button>
        <AnimatePresence>
          {periodOpen && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="absolute right-0 top-full mt-1 z-50 w-48 bg-white border border-slate-200 rounded-xl shadow-lg py-1"
            >
              {PERIOD_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handlePeriodSelect(opt.value)}
                  className={`w-full flex items-center justify-between px-3 py-2 text-sm hover:bg-slate-50 transition-colors ${period === opt.value ? "text-blue-700 font-medium bg-blue-50" : "text-slate-700"}`}
                >
                  {opt.label}
                  {period === opt.value && <Check size={14} className="text-blue-600" />}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Custom Date Range Popover */}
      <AnimatePresence>
        {customOpen && period === "custom" && (
          <div className="fixed inset-0 z-40" ref={customRef}>
            <div className="absolute inset-0 bg-black/10" onClick={() => setCustomOpen(false)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 bg-white rounded-2xl shadow-xl border border-slate-200 p-6 w-full max-w-sm"
            >
              <h3 className="text-base font-semibold text-slate-900 mb-4">Custom Date Range</h3>
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-medium text-slate-500 mb-1 block">From</label>
                  <CustomDatePicker date={dateFrom} setDate={setDateFrom} placeholder="Start date" />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-500 mb-1 block">To</label>
                  <CustomDatePicker date={dateTo} setDate={setDateTo} minDate={dateFrom} placeholder="End date" />
                </div>
              </div>
              <div className="flex justify-end gap-2 mt-5">
                <Button variant="outline" size="sm" onClick={() => setCustomOpen(false)}>Cancel</Button>
                <Button
                  size="sm"
                  className="bg-violet-600 hover:bg-violet-700 text-white"
                  onClick={() => setCustomOpen(false)}
                  disabled={!dateFrom || !dateTo}
                >
                  Apply
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Branch Selector (Owner only) */}
      {isOwner && (
        <div className="relative" ref={branchRef}>
          <button
            type="button"
            onClick={() => { setBranchOpen(!branchOpen); setPeriodOpen(false); }}
            className={`w-full min-w-[180px] h-12 px-4 py-3 border border-slate-200 rounded-xl text-sm font-medium bg-white text-slate-700 hover:bg-slate-50 transition-all flex items-center justify-between gap-2 cursor-pointer ${branchOpen ? "border-blue-500 ring-2 ring-blue-500/20" : "border-slate-200"}`}
          >
            <div className="flex items-center gap-2 truncate">
              <MapPin size={18} className="text-slate-400 shrink-0" />
              <span className="truncate">{selectedBranch.name}</span>
            </div>
            <ChevronDown size={16} className={`text-slate-400 transition-transform duration-200 shrink-0 ${branchOpen ? "rotate-180" : ""}`} />
          </button>
          <AnimatePresence>
            {branchOpen && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="absolute right-0 top-full mt-1 z-50 w-52 bg-white border border-slate-200 rounded-xl shadow-lg py-1 max-h-60 overflow-y-auto"
              >
                <button
                  type="button"
                  onClick={() => { setBranchId("all"); setBranchOpen(false); }}
                  className={`w-full flex items-center justify-between px-3 py-2 text-sm hover:bg-slate-50 ${branchId === "all" ? "text-blue-700 font-medium bg-blue-50" : "text-slate-700"}`}
                >
                  All Branches
                  {branchId === "all" && <Check size={14} className="text-blue-600" />}
                </button>
                {branches.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => { setBranchId(b.id); setBranchOpen(false); }}
                    className={`w-full flex items-center justify-between px-3 py-2 text-sm hover:bg-slate-50 ${branchId === b.id ? "text-blue-700 font-medium bg-blue-50" : "text-slate-700"}`}
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: b.color_code || "#7C3AED" }}
                      />
                      {b.name}
                    </span>
                    {branchId === b.id && <Check size={14} className="text-blue-600" />}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}


    </div>
  );
}
