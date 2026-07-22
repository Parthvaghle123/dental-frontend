"use client";

import React, { useState, useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const MONTHS = [
  { value: "01", label: "Jan" },
  { value: "02", label: "Feb" },
  { value: "03", label: "Mar" },
  { value: "04", label: "Apr" },
  { value: "05", label: "May" },
  { value: "06", label: "Jun" },
  { value: "07", label: "Jul" },
  { value: "08", label: "Aug" },
  { value: "09", label: "Sep" },
  { value: "10", label: "Oct" },
  { value: "11", label: "Nov" },
  { value: "12", label: "Dec" },
];

export function MonthYearPicker({ value, onChange, disabled, placeholder = "Select Month & Year" }) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  // Parse current value ("MM/YYYY")
  const initialMonth = value ? value.split("/")[0] : "";
  const initialYear = value ? value.split("/")[1] : new Date().getFullYear().toString();

  const [activeYear, setActiveYear] = useState(parseInt(initialYear));

  useEffect(() => {
    if (value && value.includes("/")) {
      const parts = value.split("/");
      setActiveYear(parseInt(parts[1]));
    }
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handlePrevYear = () => {
    setActiveYear((prev) => prev - 1);
  };

  const handleNextYear = () => {
    setActiveYear((prev) => prev + 1);
  };

  const handleMonthClick = (monthVal) => {
    onChange(`${monthVal}/${activeYear}`);
    setIsOpen(false);
  };

  const getDisplayLabel = () => {
    if (!value || !value.includes("/")) return placeholder;
    const [month, year] = value.split("/");
    const match = MONTHS.find((m) => m.value === month);
    return match ? `${match.label} ${year}` : `${month}/${year}`;
  };

  return (
    <div className="relative w-full" ref={containerRef}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center w-full px-4 h-[48px] rounded-xl border border-slate-200 bg-white text-left transition-all hover:bg-slate-50 outline-none
          ${isOpen ? "ring-2 ring-blue-500/20 border-blue-500" : ""}
          ${disabled ? "bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed" : "cursor-pointer text-slate-700"}
        `}
      >
        <CalendarIcon size={16} className={`mr-2.5 shrink-0 ${value ? "text-blue-500" : "text-slate-400"}`} />
        <span className={`text-[15px] font-medium flex-1 truncate ${value ? "text-slate-900" : "text-slate-400"}`}>
          {getDisplayLabel()}
        </span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
            className="absolute z-50 mt-2 p-3 bg-white border border-slate-200 rounded-2xl shadow-lg w-[260px] left-0 md:left-auto md:right-0"
          >
            {/* Year Selector Header */}
            <div className="flex justify-between items-center mb-3 pb-2 border-b border-slate-100">
              <button
                type="button"
                onClick={handlePrevYear}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors cursor-pointer"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="text-sm font-extrabold text-[#14234b]">
                {activeYear}
              </span>
              <button
                type="button"
                onClick={handleNextYear}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors cursor-pointer"
              >
                <ChevronRight size={16} />
              </button>
            </div>

            {/* Months Grid */}
            <div className="grid grid-cols-3 gap-2">
              {MONTHS.map((m) => {
                const isSelected = value === `${m.value}/${activeYear}`;
                return (
                  <button
                    type="button"
                    key={m.value}
                    onClick={() => handleMonthClick(m.value)}
                    className={`py-2 px-1 text-xs rounded-xl font-bold transition-all text-center cursor-pointer
                      ${isSelected 
                        ? "bg-[#0052FF] text-white shadow-sm" 
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent hover:border-slate-100"
                      }
                    `}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>

            {/* Clear Button */}
            <div className="mt-3 pt-2 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  onChange("");
                  setIsOpen(false);
                }}
                className="text-xs font-bold text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
              >
                Clear
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
