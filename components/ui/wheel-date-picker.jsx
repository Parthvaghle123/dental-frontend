"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { Calendar as CalendarIcon, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const WheelColumn = ({ items, selectedValue, onSelect, label }) => {
  const scrollRef = useRef(null);
  const itemHeight = 40; 
  const isScrolling = useRef(false);
  const scrollTimeout = useRef(null);

  useEffect(() => {
    if (scrollRef.current && !isScrolling.current) {
      const index = items.findIndex((item) => item.value === selectedValue);
      if (index !== -1) {
        scrollRef.current.scrollTop = index * itemHeight;
      }
    }
  }, [selectedValue, items]);

  const handleScroll = (e) => {
    isScrolling.current = true;
    clearTimeout(scrollTimeout.current);

    const top = e.target.scrollTop;
    const index = Math.round(top / itemHeight);
    
    if (items[index] && items[index].value !== selectedValue) {
      onSelect(items[index].value);
    }

    scrollTimeout.current = setTimeout(() => {
      isScrolling.current = false;
    }, 150);
  };

  return (
    <div className="flex flex-col items-center flex-1">
      <span className="text-[11px] font-bold text-slate-400 uppercase mb-2 tracking-wider">{label}</span>
      <div 
        ref={scrollRef}
        onScroll={handleScroll}
        className="h-[120px] w-full overflow-y-auto snap-y snap-mandatory relative bg-slate-50/50 rounded-lg border border-slate-100 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
        style={{ scrollBehavior: 'smooth' }}
      >
        <div className="h-[40px]"></div>
        {items.map((item) => (
          <div
            key={item.value}
            className={`h-[40px] flex items-center justify-center snap-center text-sm transition-all duration-200 cursor-pointer
              ${selectedValue === item.value ? 'font-bold text-blue-600 scale-110' : 'font-medium text-slate-500 hover:text-slate-800'}
            `}
            onClick={() => {
               if (scrollRef.current) {
                  const idx = items.findIndex(i => i.value === item.value);
                  scrollRef.current.scrollTo({ top: idx * itemHeight, behavior: 'smooth' });
                  onSelect(item.value);
               }
            }}
          >
            {item.label}
          </div>
        ))}
        <div className="h-[40px]"></div>
      </div>
    </div>
  );
};

export function WheelDatePicker({ date, setDate, minDate, maxDate, placeholder = "Pick a date", align = "left", className = "" }) {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const containerRef = useRef(null);

  const initialDate = date ? new Date(date) : new Date();
  
  const [year, setYear] = useState(initialDate.getFullYear());
  const [month, setMonth] = useState(initialDate.getMonth());
  const [day, setDay] = useState(initialDate.getDate());

  const [popoverCoords, setPopoverCoords] = useState({ top: 0, left: 0, placement: "bottom" });

  useEffect(() => {
    setMounted(true);
  }, []);

  const updatePopoverCoords = useCallback(() => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const popoverWidth = 320;
    const popoverHeight = 340;
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;

    let placement = "bottom";
    let top = rect.bottom + 8;

    if (spaceBelow < popoverHeight + 16 && spaceAbove > popoverHeight) {
      placement = "top";
      top = rect.top - popoverHeight - 8;
    } else if (spaceBelow < popoverHeight + 16 && spaceAbove <= popoverHeight) {
      top = Math.max(16, (window.innerHeight - popoverHeight) / 2);
      placement = "center";
    }

    // Ensure it never bleeds beyond screen bounds
    top = Math.max(16, Math.min(top, window.innerHeight - popoverHeight - 16));

    let left = align === "right" ? rect.right - popoverWidth : rect.left;
    if (left + popoverWidth > window.innerWidth - 16) {
      left = window.innerWidth - popoverWidth - 16;
    }
    if (left < 16) {
      left = 16;
    }

    setPopoverCoords({ top, left, placement });
  }, [align]);

  useEffect(() => {
    if (isOpen) {
      updatePopoverCoords();
      const onScrollOrResize = () => updatePopoverCoords();
      window.addEventListener("scroll", onScrollOrResize, true);
      window.addEventListener("resize", onScrollOrResize);
      return () => {
        window.removeEventListener("scroll", onScrollOrResize, true);
        window.removeEventListener("resize", onScrollOrResize);
      };
    }
  }, [isOpen, updatePopoverCoords]);

  useEffect(() => {
    if (date) {
      const d = new Date(date);
      setYear(d.getFullYear());
      setMonth(d.getMonth());
      setDay(d.getDate());
    }
  }, [date, isOpen]);

  const getDaysInMonth = (y, m) => new Date(y, m + 1, 0).getDate();
  const maxDays = getDaysInMonth(year, month);

  useEffect(() => {
    if (day > maxDays) setDay(maxDays);
  }, [year, month, maxDays, day]);

  const minYear = 1950;
  const maxYear = 2100;
  const years = Array.from({ length: maxYear - minYear + 1 }, (_, i) => ({ value: minYear + i, label: `${minYear + i}` }));
  const months = MONTHS.map((m, i) => ({ value: i, label: m }));
  const days = Array.from({ length: maxDays }, (_, i) => ({ value: i + 1, label: `${i + 1}` }));

  const currentSelectedDateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  const isBeforeMin = minDate ? currentSelectedDateStr < minDate.slice(0, 10) : false;
  const isAfterMax = maxDate ? currentSelectedDateStr > maxDate.slice(0, 10) : false;
  const isDateInvalid = isBeforeMin || isAfterMax;

  const handleApply = () => {
    if (isDateInvalid) return;

    setDate(currentSelectedDateStr);
    setIsOpen(false);
  };

  const formattedDate = date 
    ? new Date(date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
    : "";

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full flex items-center justify-between px-3 py-2.5 border rounded-lg text-sm bg-white transition-all cursor-pointer
          ${isOpen ? 'border-blue-500 ring-2 ring-blue-500/20 shadow-sm' : 'border-slate-200 hover:border-blue-400'}
          ${className}
        `}
      >
        <div className="flex items-center gap-2">
          <CalendarIcon className={`h-4 w-4 shrink-0 ${date ? 'text-blue-600' : 'text-slate-400'}`} />
          <span className={date ? "text-slate-900 font-medium" : "text-slate-400"}>
            {date ? formattedDate : placeholder}
          </span>
        </div>
      </button>

      {mounted && typeof document !== "undefined" && createPortal(
        <AnimatePresence>
          {isOpen && (
            <>
              {/* Invisible backdrop to dismiss on click outside */}
              <div
                className="fixed inset-0 z-[99998] bg-black/15 backdrop-blur-[0.5px]"
                onClick={() => setIsOpen(false)}
              />
              <motion.div
                initial={{ opacity: 0, y: popoverCoords.placement === "top" ? -10 : 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: popoverCoords.placement === "top" ? -10 : 10, scale: 0.95 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
                style={{
                  position: "fixed",
                  top: `${popoverCoords.top}px`,
                  left: `${popoverCoords.left}px`,
                  width: "320px",
                }}
                className="z-[99999] bg-white rounded-2xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] border border-slate-200 p-5 select-none"
              >
                <div className="flex justify-between items-center mb-5 border-b border-slate-100 pb-3">
                  <h4 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                    <CalendarIcon className="h-4 w-4 text-blue-600" /> Select Date
                  </h4>
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex gap-3 w-full justify-between relative mb-5">
                  {/* Highlight Overlay */}
                  <div className="absolute top-[64px] left-0 right-0 h-[40px] pointer-events-none rounded-lg bg-blue-500/10 border border-blue-500/25 shadow-xs z-0" />

                  <div className="z-10 w-full flex gap-2">
                    <WheelColumn items={months} selectedValue={month} onSelect={setMonth} label="Month" />
                    <WheelColumn items={days} selectedValue={day} onSelect={setDay} label="Day" />
                    <WheelColumn items={years} selectedValue={year} onSelect={setYear} label="Year" />
                  </div>
                </div>

                <div className="flex justify-between items-center pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      const today = new Date();
                      setYear(today.getFullYear());
                      setMonth(today.getMonth());
                      setDay(today.getDate());
                    }}
                    className="px-3 py-1.5 text-sm font-semibold text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                  >
                    Today
                  </button>
                  <button
                    type="button"
                    disabled={isDateInvalid}
                    onClick={handleApply}
                    className={`px-5 py-2 text-sm font-bold rounded-xl transition-all shadow-md active:scale-95 ${
                      isDateInvalid
                        ? "bg-slate-200 text-slate-400 cursor-not-allowed shadow-none"
                        : "bg-blue-600 text-white hover:bg-blue-700 shadow-blue-500/20 cursor-pointer"
                    }`}
                  >
                    Apply Date
                  </button>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>,
        document.body
      )}
    </div>
  );
}
