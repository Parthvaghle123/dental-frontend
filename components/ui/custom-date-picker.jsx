"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { getIndianHoliday } from "@/lib/holiday-utils";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

const POPUP_WIDTH = 280;
const POPUP_MAX_HEIGHT = 390;

const toDateString = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

// `portal` renders the popup on document.body so scrollable dialogs don't clip it.
export function CustomDatePicker({ date, setDate, minDate, maxDate, placeholder = "Pick a date", align = "left", portal = false, clearable = true }) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(date ? new Date(date) : new Date());
  
  // For Year/Month selection dropdowns
  const [showYearSelect, setShowYearSelect] = useState(false);
  const [showMonthSelect, setShowMonthSelect] = useState(false);

  const containerRef = useRef(null);
  const popupRef = useRef(null);
  const [popupStyle, setPopupStyle] = useState({});

  useEffect(() => {
    if (date) {
      setCurrentMonth(new Date(date));
    }
  }, [date]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target) && !popupRef.current?.contains(e.target)) {
        setIsOpen(false);
        setShowYearSelect(false);
        setShowMonthSelect(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const onHolidaysUpdated = () => setCurrentMonth(prev => new Date(prev));
    window.addEventListener("indian_holidays_updated", onHolidaysUpdated);
    return () => window.removeEventListener("indian_holidays_updated", onHolidaysUpdated);
  }, []);

  const updatePopupPosition = useCallback(() => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const wantedLeft = align === "right" ? rect.right - POPUP_WIDTH : rect.left;
    const left = Math.max(8, Math.min(wantedLeft, window.innerWidth - POPUP_WIDTH - 8));

    if (window.innerHeight - rect.bottom >= POPUP_MAX_HEIGHT + 16) {
      setPopupStyle({ position: "fixed", left, top: rect.bottom + 8 });
    } else if (rect.top >= POPUP_MAX_HEIGHT + 16) {
      setPopupStyle({ position: "fixed", left, bottom: window.innerHeight - rect.top + 8 });
    } else {
      setPopupStyle({ position: "fixed", left, top: Math.max(8, window.innerHeight - POPUP_MAX_HEIGHT - 8) });
    }
  }, [align]);

  useEffect(() => {
    if (!portal || !isOpen) return;
    window.addEventListener("scroll", updatePopupPosition, true);
    window.addEventListener("resize", updatePopupPosition);
    return () => {
      window.removeEventListener("scroll", updatePopupPosition, true);
      window.removeEventListener("resize", updatePopupPosition);
    };
  }, [portal, isOpen, updatePopupPosition]);

  const closePopup = () => {
    setIsOpen(false);
    setShowYearSelect(false);
    setShowMonthSelect(false);
  };

  const togglePopup = () => {
    if (isOpen) {
      closePopup();
      return;
    }
    if (portal) updatePopupPosition();
    setCurrentMonth(date ? new Date(date) : new Date());
    setIsOpen(true);
  };

  const currentYear = currentMonth.getFullYear();
  const currentMonthIndex = currentMonth.getMonth();

  const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();

  const handlePrevMonth = () => {
    setCurrentMonth(new Date(currentYear, currentMonthIndex - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(new Date(currentYear, currentMonthIndex + 1, 1));
  };

  const isOutOfRange = (dateStr) =>
    Boolean((minDate && dateStr < minDate.slice(0, 10)) || (maxDate && dateStr > maxDate.slice(0, 10)));

  const selectDate = (dateStr) => {
    if (isOutOfRange(dateStr)) return;
    setDate(dateStr);
    closePopup();
  };

  const renderCalendar = () => {
    const daysInMonth = getDaysInMonth(currentYear, currentMonthIndex);
    const firstDay = getFirstDayOfMonth(currentYear, currentMonthIndex);
    const days = [];

    // Empty cells for padding
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="h-8 w-8" />);
    }

    const today = new Date();
    today.setHours(0,0,0,0);
    
    let parsedSelectedDate = date ? new Date(date) : null;
    if (parsedSelectedDate) parsedSelectedDate.setHours(0,0,0,0);

    for (let i = 1; i <= daysInMonth; i++) {
      const cellDate = new Date(currentYear, currentMonthIndex, i);
      cellDate.setHours(0,0,0,0);
      
      const isSelected = parsedSelectedDate && cellDate.getTime() === parsedSelectedDate.getTime();
      const isToday = cellDate.getTime() === today.getTime();
      const cellDateStr = `${currentYear}-${String(currentMonthIndex + 1).padStart(2, "0")}-${String(i).padStart(2, "0")}`;
      const isDisabled = isOutOfRange(cellDateStr);
      const holiday = getIndianHoliday(cellDateStr);

      days.push(
        <button
          type="button"
          key={`day-${i}`}
          onClick={() => selectDate(cellDateStr)}
          disabled={isDisabled}
          title={holiday ? `${holiday.name} (${holiday.type})` : undefined}
          className={`h-8 w-8 rounded-md flex flex-col items-center justify-center text-sm transition-colors relative
            ${isDisabled ? "text-slate-300 cursor-not-allowed" : "cursor-pointer hover:bg-slate-100"}
            ${isSelected ? "bg-blue-600 text-white hover:bg-blue-700 font-semibold" : isDisabled ? "" : holiday ? "text-amber-900 font-bold bg-amber-50/70" : "text-slate-700"}
            ${!isSelected && isToday ? "bg-slate-100 text-blue-600 font-semibold" : ""}
          `}
        >
          <span>{i}</span>
          {holiday && !isSelected && (
            <span className="w-1 h-1 rounded-full bg-amber-500 absolute bottom-0.5" />
          )}
        </button>
      );
    }
    return days;
  };

  const years = Array.from({ length: 120 }, (_, i) => new Date().getFullYear() - 100 + i);

  const popup = (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.15 }}
          ref={popupRef}
          style={portal ? popupStyle : undefined}
          className={`p-3 bg-white border border-slate-200 rounded-xl shadow-lg w-[280px] ${portal ? "z-[99999]" : `absolute z-50 mt-2 ${align === "right" ? "right-0" : "left-0"}`}`}
        >
          {/* Header */}
          <div className="flex justify-between items-center mb-3">
            <button 
              type="button"
              onClick={handlePrevMonth}
              className="p-1 rounded-md hover:bg-slate-100 text-slate-500 transition-colors"
            >
              <ChevronLeft size={18} />
            </button>
            
            <div className="flex items-center gap-1">
              {/* Month Dropdown Trigger */}
              <div className="relative">
                <button 
                  type="button"
                  onClick={() => {
                    setShowMonthSelect(!showMonthSelect);
                    setShowYearSelect(false);
                  }}
                  className="text-sm font-semibold text-slate-800 hover:bg-slate-100 px-2 py-1 rounded-md transition-colors"
                >
                  {MONTHS[currentMonthIndex]}
                </button>
                {showMonthSelect && (
                  <div className="absolute top-full left-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-md p-1 grid grid-cols-3 gap-1 z-10 w-48">
                    {MONTHS.map((m, idx) => (
                      <button
                        type="button"
                        key={m}
                        onClick={() => {
                          setCurrentMonth(new Date(currentYear, idx, 1));
                          setShowMonthSelect(false);
                        }}
                        className={`text-xs px-2 py-1.5 rounded-md ${idx === currentMonthIndex ? "bg-blue-100 text-blue-700 font-semibold" : "hover:bg-slate-100 text-slate-700"}`}
                      >
                        {m.substring(0, 3)}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Year Dropdown Trigger */}
              <div className="relative">
                <button 
                  type="button"
                  onClick={() => {
                    setShowYearSelect(!showYearSelect);
                    setShowMonthSelect(false);
                  }}
                  className="text-sm font-semibold text-slate-800 hover:bg-slate-100 px-2 py-1 rounded-md transition-colors"
                >
                  {currentYear}
                </button>
                {showYearSelect && (
                  <div className="absolute top-full right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-md w-32 max-h-48 overflow-y-auto z-10 custom-scrollbar">
                    <div className="p-1 flex flex-col gap-0.5">
                      {years.slice().reverse().map(y => (
                        <button
                          type="button"
                          key={y}
                          onClick={() => {
                            setCurrentMonth(new Date(y, currentMonthIndex, 1));
                            setShowYearSelect(false);
                          }}
                          className={`text-xs px-2 py-1.5 rounded-md text-left ${y === currentYear ? "bg-blue-100 text-blue-700 font-semibold" : "hover:bg-slate-100 text-slate-700"}`}
                        >
                          {y}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <button 
              type="button"
              onClick={handleNextMonth}
              className="p-1 rounded-md hover:bg-slate-100 text-slate-500 transition-colors"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          {/* Days Header */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {DAYS.map(day => (
              <div key={day} className="text-center text-[0.7rem] font-medium text-slate-400">
                {day}
              </div>
            ))}
          </div>

          {/* Grid */}
          <div className="grid grid-cols-7 gap-1">
            {renderCalendar()}
          </div>
          
          {/* Quick actions */}
          <div className="flex justify-between items-center mt-3 pt-3 border-t border-slate-100">
              {clearable && (
                <button
                  type="button"
                  onClick={() => {
                    setDate("");
                    closePopup();
                  }}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-700 cursor-pointer"
                >
                  Clear
                </button>
              )}
              <button 
                type="button"
                onClick={() => {
                  selectDate(toDateString(new Date()));
                }}
                className="ml-auto text-xs font-semibold text-blue-600 hover:text-blue-800 cursor-pointer"
              >
                Today
              </button>
          </div>

          {date && getIndianHoliday(date) && (
            <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center gap-1.5 px-2 py-1.5 rounded-lg bg-amber-50 border border-amber-200/60 text-amber-900 text-[11px] font-bold">
              <span>{getIndianHoliday(date).icon}</span>
              <span className="truncate">{getIndianHoliday(date).name}</span>
              <span className="text-[9px] uppercase px-1 py-0.2 bg-amber-200/80 rounded ml-auto text-amber-950 font-extrabold">Holiday</span>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <div className="relative w-full" ref={containerRef}>
      <div 
        onClick={togglePopup}
        className={`flex items-center w-full px-3 py-2.5 rounded-lg border border-slate-200 bg-white cursor-pointer transition-all hover:bg-slate-50 ${isOpen ? "ring-2 ring-blue-500/20 border-blue-500" : ""}`}
      >
        <CalendarIcon size={16} className={`mr-2 ${date ? "text-blue-500" : "text-slate-400"}`} />
        <span className={`text-sm flex-1 ${date ? "text-slate-900 font-medium" : "text-slate-400"}`}>
          {date ? new Date(date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : placeholder}
        </span>
      </div>

      {/* The backdrop keeps an outside click from also closing the dialog underneath */}
      {portal && isOpen && createPortal(
        <div className="fixed inset-0 z-[99998]" onClick={closePopup} />,
        document.body
      )}
      {portal ? typeof document !== "undefined" && createPortal(popup, document.body) : popup}
    </div>
  );
}
