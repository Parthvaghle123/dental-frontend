"use client";

import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Users,
  Calendar,
  CheckCircle2,
  Clock,
  Building2,
  Stethoscope,
  Eye,
  CalendarDays,
  Plus,
  DollarSign,
  BarChart3,
  ArrowRight,
  Loader2,
  CalendarClock,
  Activity,
  User,
  Landmark,
  MoreHorizontal,
  Search,
  X,
  RefreshCw,
} from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, AreaChart, Area } from "recharts";
import Cookies from "js-cookie";
import { toast } from "sonner";
import { apiFetch, globalApiCache, updateCachedList } from "@/lib/api";
import { useFeatureAccess } from "@/hooks/useFeatureAccess";
import {
  getIndianHoliday,
  getHolidayDetail,
  toggleHolidayCancelled,
  isHoliday,
  getHolidaysForYear,
  getHolidaysForMonth,
  fetchHolidaysFromDB,
  fetchCalendarificHolidays,
  removeHolidayByDate,
} from "@/lib/holiday-utils";
import {
  STATUS_STYLES,
  STATUS_LEGEND,
  formatTime,
  formatShortDate,
  getAppointmentTime,
  getPatientName,
  getDoctorName,
  getAppointmentReason,
  getDurationLabel,
  countByStatus,
  toDateString,
  getYesterdayString,
  getMonthStart,
} from "@/lib/appointment-utils";
import { StatusDropdown } from "@/components/appointments/appointment-status";
import BookAppointmentDialog from "@/components/appointments/book-appointment-dialog";
import RescheduleDialog from "@/components/appointments/reschedule-dialog";
import RegisterPatientDialog from "@/components/patients/register-patient-dialog";
import AppointmentInfoModal from "@/components/appointments/appointment-info-modal";
import { getDayOfWeekFromDate } from "@/lib/slot-utils";
function formatTimeDisplay(isoString) {
  return formatTime(isoString).replace(/\s(am|pm)$/i, (_, meridiem) => ` ${meridiem.toUpperCase()}`);
}

function hexToRgba(hex, alpha) {
  if (!hex || !hex.startsWith('#') || hex.length !== 7) return undefined;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function generateSparklineData(value, seed = 1) {
  const points = 7;
  const base = Math.max(Number(value) || 0, 1);
  return Array.from({ length: points }, (_, i) => {
    const progress = i / (points - 1);
    const wave = Math.sin(i * seed * 0.9) * 0.12;
    const v = i === points - 1 ? base : Math.max(0, Math.round(base * (0.35 + progress * 0.55 + wave)));
    return { v };
  });
}

function MiniSparkline({ data, strokeColor, fillColor }) {
  return (
    <div className="hidden sm:block w-[72px] h-[36px] shrink-0">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 2, right: 2, left: 0, bottom: 2 }}>
          <Area
            type="monotone"
            dataKey="v"
            stroke={strokeColor}
            fill={fillColor}
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

function FilterSelect({ value, onChange, options, icon: Icon, placeholder = "Select..." }) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setIsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selected = options.find((o) => o.value === value);

  return (
    <div className="relative w-full sm:w-[150px] shrink-0" ref={ref}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between w-full min-h-[36px] px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs sm:text-sm bg-white hover:bg-slate-50 transition-all cursor-pointer shadow-2xs"
      >
        <div className="flex items-center gap-1.5 sm:gap-2 truncate">
          {Icon && <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-slate-400 shrink-0" />}
          <span className="font-medium text-slate-700 truncate" suppressHydrationWarning>{selected?.label || placeholder}</span>
        </div>
      </button>
      {isOpen && (
        <div className="absolute z-50 mt-1 w-full min-w-[170px] bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden py-1 max-h-60 overflow-y-auto">
          {options.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => { onChange(opt.value); setIsOpen(false); }}
              className={`w-full text-left px-3 py-2 text-sm hover:bg-slate-50 transition-colors ${value === opt.value ? "text-blue-600 font-bold bg-blue-50" : "text-slate-700"}`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function StatCard({ title, value, subtext, icon: Icon, iconBg, iconColor, subtextColor = "text-emerald-600", delay = "0ms" }) {
  return (
    <div
      className="bg-white rounded-xl border border-slate-200/80 shadow-2xs p-3 sm:p-3.5 xl:p-4 flex items-center gap-3 transition-all hover:shadow-xs hover:border-slate-300/80 animate-fade-in-up"
      style={{ animationFillMode: 'both', animationDelay: delay }}
    >
      <div className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl ${iconBg} flex items-center justify-center shrink-0 border border-slate-100/80`}>
        <Icon className={`h-5 w-5 ${iconColor}`} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold text-slate-500 truncate" title={title}>{title}</p>
        <div className="flex items-baseline gap-1.5 mt-0.5">
          <p className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight leading-none">{value}</p>
          {subtext && <span className={`text-[10px] sm:text-xs font-bold ${subtextColor}`}>{subtext}</span>}
        </div>
      </div>
    </div>
  );
}

// Timezone-safe date utility helpers
function toLocalYYYYMMDD(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parseLocalYYYYMMDD(dateString) {
  const [y, m, d] = dateString.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function formatHeaderDate(dateString) {
  if (!dateString) return "";
  const dateObj = parseLocalYYYYMMDD(dateString);
  const weekday = dateObj.toLocaleDateString("en-US", { weekday: "long" });
  const monthName = dateObj.toLocaleDateString("en-US", { month: "long" });
  const day = dateObj.getDate();
  const year = dateObj.getFullYear();
  return `${weekday}, ${day} ${monthName} ${year}`;
}

function getAppointmentHour(appt) {
  const timeStr = getAppointmentTime(appt);
  if (!timeStr) return null;
  // Match standard ISO pattern first: YYYY-MM-DDTHH:mm:ss
  let match = timeStr.match(/T(\d{2}):/);
  if (match) {
    return parseInt(match[1], 10);
  }
  // Match space separator pattern: YYYY-MM-DD HH:mm:ss
  match = timeStr.match(/\s(\d{2}):/);
  if (match) {
    return parseInt(match[1], 10);
  }
  // Fallback to JS Date object
  try {
    const d = new Date(timeStr);
    if (!isNaN(d.getTime())) {
      return d.getHours();
    }
  } catch (e) { }
  return null;
}

function getTimelineHours(appointments, docSchedulesArray = null) {
  let hoursSet = new Set();

  if (docSchedulesArray && docSchedulesArray.length > 0) {
    docSchedulesArray.forEach(sch => {
      for (let h = sch.start; h <= sch.end; h++) {
        hoursSet.add(h);
      }
    });
  }

  appointments.forEach(appt => {
    const hr = getAppointmentHour(appt);
    if (hr !== null) {
      hoursSet.add(hr);
    }
  });

  if (hoursSet.size === 0) {
    for (let h = 9; h <= 19; h++) {
      hoursSet.add(h);
    }
  }

  const sortedHours = Array.from(hoursSet).sort((a, b) => a - b);

  const hours = [];
  sortedHours.forEach(h => {
    let label = "";
    if (h === 0) label = "12:00 AM";
    else if (h < 12) label = `${String(h).padStart(2, "0")}:00 AM`;
    else if (h === 12) label = "12:00 PM";
    else label = `${String(h - 12).padStart(2, "0")}:00 PM`;

    let phase = h < 12 ? "MORNING PHASE" : "EVENING PHASE";
    hours.push({ value: h, label, phase });
  });
  return hours;
}

function getDoctorInitials(doctor) {
  if (!doctor) return "D";
  const f = doctor.first_name?.[0] || "";
  const l = doctor.last_name?.[0] || "";
  return (f + l).toUpperCase() || "D";
}

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function MiniCalendar({ selectedDate, onDateSelect, calendarMonth, setCalendarMonth }) {
  const year = calendarMonth.getFullYear();
  const month = calendarMonth.getMonth();

  const handlePrevMonth = () => {
    setCalendarMonth(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCalendarMonth(new Date(year, month + 1, 1));
  };

  const getDaysArray = () => {
    const firstDayIndex = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const days = [];

    // Previous month's trailing days
    const prevMonthTotalDays = new Date(year, month, 0).getDate();
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      const prevDate = new Date(year, month - 1, prevMonthTotalDays - i);
      days.push({
        day: prevMonthTotalDays - i,
        isCurrentMonth: false,
        dateString: toLocalYYYYMMDD(prevDate),
      });
    }

    // Current month's days
    for (let i = 1; i <= totalDays; i++) {
      const currDate = new Date(year, month, i);
      days.push({
        day: i,
        isCurrentMonth: true,
        dateString: toLocalYYYYMMDD(currDate),
      });
    }

    // Next month's leading days to make a grid of 6 weeks (42 cells)
    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      const nextDate = new Date(year, month + 1, i);
      days.push({
        day: i,
        isCurrentMonth: false,
        dateString: toLocalYYYYMMDD(nextDate),
      });
    }

    return days;
  };

  const cells = getDaysArray();
  const todayStr = toLocalYYYYMMDD(new Date());

  const monthYearLabel = calendarMonth.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.05)] p-4 sm:p-5 w-full select-none">
      <div className="flex items-center justify-between mb-5 px-1">
        <button
          type="button"
          onClick={handlePrevMonth}
          className="p-1.5 rounded-lg hover:bg-slate-50 transition-colors text-slate-400 hover:text-slate-700"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="font-bold text-[13px] sm:text-sm text-slate-800 tracking-wide">{monthYearLabel}</span>
        <button
          type="button"
          onClick={handleNextMonth}
          className="p-1.5 rounded-lg hover:bg-slate-50 transition-colors text-slate-400 hover:text-slate-700"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center mb-3">
        {WEEKDAYS.map((day) => (
          <span key={day} className="text-[11px] font-semibold text-slate-400 tracking-wide">
            {day}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-y-2.5 gap-x-1">
        {cells.map((cell, index) => {
          const isSelected = cell.dateString === selectedDate;
          const isToday = cell.dateString === todayStr;
          return (
            <button
              key={`${cell.dateString}-${index}`}
              type="button"
              onClick={() => onDateSelect(cell.dateString)}
              className={`mx-auto h-8 w-8 sm:h-[34px] sm:w-[34px] rounded-full text-xs font-bold transition-all flex items-center justify-center ${isSelected
                ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                : isToday
                  ? "border border-blue-500 text-blue-600 hover:bg-blue-50"
                  : cell.isCurrentMonth
                    ? "text-slate-700 hover:bg-slate-100"
                    : "text-slate-200 font-semibold hover:text-slate-400"
                }`}
            >
              {cell.day}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function AppointmentCard({ appt, handleStatusChange, router, setRescheduleAppointment, showDoctorName = false }) {
  const statusStyle = STATUS_STYLES[appt.status] || STATUS_STYLES.SCHEDULED;

  const STATUS_BORDER_COLORS = {
    SCHEDULED: "bg-slate-400",
    CONFIRMED: "bg-blue-500",
    IN_PROGRESS: "bg-amber-500",
    COMPLETED: "bg-emerald-500",
    CANCELLED: "bg-red-500",
    NO_SHOW: "bg-red-500",
    RESCHEDULED: "bg-purple-500",
  };

  const STATUS_CARD_BG = {
    SCHEDULED: "bg-slate-100",
    CONFIRMED: "bg-blue-50",
    IN_PROGRESS: "bg-amber-50",
    COMPLETED: "bg-emerald-50",
    CANCELLED: "bg-red-50",
    NO_SHOW: "bg-red-50",
    RESCHEDULED: "bg-purple-50",
  };

  const borderBarBg = STATUS_BORDER_COLORS[appt.status] || "bg-slate-400";
  const cardBg = STATUS_CARD_BG[appt.status] || "bg-white";

  const branchColor = appt.branch?.color_code;
  const customBgStyle = branchColor ? { backgroundColor: hexToRgba(branchColor, 0.1) } : {};
  const customBorderStyle = branchColor ? { backgroundColor: branchColor } : {};
  const dotStyle = branchColor ? { backgroundColor: branchColor } : {};

  return (
    <div className={`flex flex-col p-4 rounded-xl border border-slate-200/80 hover:shadow-sm transition-all ${!branchColor ? cardBg : ''} relative overflow-hidden h-full`} style={customBgStyle}>
      {/* Accent left indicator */}
      <div className={`absolute left-0 top-0 bottom-0 w-1 rounded-full ${!branchColor ? borderBarBg : ''}`} style={customBorderStyle} />

      {/* Main card info */}
      <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pl-2 flex-1 w-full">
        {/* Time display */}
        <div className="shrink-0 min-w-[90px]">
          <p className="text-sm font-extrabold text-slate-800">
            {formatTime(getAppointmentTime(appt))}
          </p>
          <p className="text-[11px] text-slate-400 font-semibold mt-0.5">({getDurationLabel(appt)})</p>
        </div>

        {/* Patient Details */}
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center shrink-0 border border-slate-100">
            <User className="h-4 w-4 text-slate-400" />
          </div>
          <div className="min-w-0">
            <button
              type="button"
              onClick={() => router.push(`/dashboard/patients/${appt.patient?.id}`)}
              className="font-extrabold text-slate-900 hover:text-blue-600 text-sm transition-colors text-left truncate block max-w-full"
            >
              {getPatientName(appt.patient)}
            </button>
            {appt.patient?.file_number && (
              <p className="text-[10px] text-slate-400 font-bold mt-0.5">#{appt.patient.file_number}</p>
            )}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-200/60 pl-2 w-full">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => router.push(`/dashboard/patients/${appt.patient?.id}`)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap bg-white shadow-sm"
          >
            <Eye size={12} />
            View
          </button>
          {(appt.status === "SCHEDULED" || appt.status === "CONFIRMED") && (
            <button
              type="button"
              onClick={() => setRescheduleAppointment(appt)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap bg-white shadow-sm"
            >
              <CalendarDays size={12} />
              Reschedule
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 rounded-lg shadow-sm">
          <span className={`w-2 h-2 rounded-full ${!branchColor ? (STATUS_BORDER_COLORS[appt.status] || "bg-slate-400") : ''}`} style={dotStyle}></span>
          <span className="text-[10px] font-bold text-slate-600 uppercase tracking-wider whitespace-nowrap">
            {appt.doctor?.first_name ? `DR. ${appt.doctor.first_name.toUpperCase()}` : "UNKNOWN"}
          </span>
        </div>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-5 sm:space-y-6 pb-8 animate-pulse w-full">
      {/* Header Skeleton */}
      <div className="mb-2">
        <div className="h-8 w-40 bg-slate-200 rounded mb-2" />
        <div className="h-4 w-72 bg-slate-200 rounded" />
      </div>

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white rounded-xl border border-slate-100 p-4 sm:p-5 flex items-center justify-between gap-3 h-[104px]">
            <div className="flex items-center gap-3 sm:gap-4 w-full">
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-slate-200 shrink-0" />
              <div className="space-y-2 flex-1">
                <div className="h-3 sm:h-4 w-20 bg-slate-200 rounded" />
                <div className="h-6 sm:h-8 w-12 bg-slate-200 rounded" />
                <div className="h-2 sm:h-3 w-16 bg-slate-200 rounded" />
              </div>
            </div>
            <div className="hidden sm:block w-[72px] h-[36px] bg-slate-100 rounded shrink-0" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 sm:gap-6">
        {/* Schedule */}
        <div className="xl:col-span-7 bg-white rounded-xl border border-slate-100 flex flex-col min-h-[520px]">
          <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="h-6 w-32 bg-slate-200 rounded" />
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div className="h-9 w-full sm:w-32 bg-slate-200 rounded-lg" />
              <div className="h-9 w-full sm:w-32 bg-slate-200 rounded-lg" />
            </div>
          </div>
          <div className="p-4 sm:p-5 space-y-4">
            {[1, 2].map((group) => (
              <div key={group} className="border border-slate-100 rounded-xl overflow-hidden">
                <div className="px-4 py-3 bg-slate-50 flex items-center justify-between">
                  <div className="space-y-1.5 w-1/3">
                    <div className="h-4 w-full bg-slate-200 rounded" />
                    <div className="h-3 w-2/3 bg-slate-200 rounded" />
                  </div>
                  <div className="h-4 w-16 bg-slate-200 rounded" />
                </div>
                <div className="divide-y divide-slate-100">
                  {[1, 2].map((item) => (
                    <div key={item} className="px-4 py-4 flex items-center gap-4">
                      <div className="space-y-1.5 w-16">
                        <div className="h-4 w-full bg-slate-200 rounded" />
                        <div className="h-3 w-full bg-slate-200 rounded" />
                      </div>
                      <div className="flex items-center gap-3 flex-1">
                        <div className="w-9 h-9 rounded-full bg-slate-200 shrink-0" />
                        <div className="space-y-1.5 w-1/3">
                          <div className="h-4 w-full bg-slate-200 rounded" />
                          <div className="h-3 w-1/2 bg-slate-200 rounded" />
                        </div>
                      </div>
                      <div className="h-8 w-24 bg-slate-200 rounded-lg shrink-0" />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column */}
        <div className="xl:col-span-5 space-y-5 sm:space-y-6">
          {/* Appointment Overview */}
          <div className="bg-white rounded-xl border border-slate-100 min-h-[320px] overflow-hidden">
            <div className="px-4 sm:px-5 py-4 border-b border-slate-100">
              <div className="h-5 w-40 bg-slate-200 rounded" />
            </div>
            <div className="p-4 sm:p-5">
              <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
                <div className="w-[180px] h-[180px] rounded-full bg-slate-100 shrink-0" />
                <div className="flex-1 w-full space-y-3">
                  {[1, 2, 3, 4].map(i => (
                    <div key={i} className="flex justify-between items-center">
                      <div className="h-4 w-24 bg-slate-200 rounded" />
                      <div className="h-4 w-12 bg-slate-200 rounded" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Upcoming Appointments */}
          <div className="bg-white rounded-xl border border-slate-100 min-h-[180px] overflow-hidden">
            <div className="px-4 sm:px-5 py-4 border-b border-slate-100 flex justify-between">
              <div className="h-5 w-40 bg-slate-200 rounded" />
              <div className="h-4 w-16 bg-slate-200 rounded" />
            </div>
            <div className="divide-y divide-slate-100">
              {[1, 2].map(i => (
                <div key={i} className="px-4 sm:px-5 py-4 flex justify-between">
                  <div className="space-y-1.5 w-1/2">
                    <div className="h-3 w-24 bg-slate-200 rounded" />
                    <div className="h-4 w-full bg-slate-200 rounded" />
                    <div className="h-3 w-3/4 bg-slate-200 rounded" />
                  </div>
                  <div className="h-8 w-24 bg-slate-200 rounded-lg shrink-0" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 sm:gap-6">
        {/* Quick Actions */}
        <div className="xl:col-span-7 bg-white rounded-xl border border-slate-100 min-h-[180px] p-4 sm:p-5">
          <div className="h-5 w-32 bg-slate-200 rounded mb-4" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-24 bg-slate-100 rounded-xl" />
            ))}
          </div>
        </div>
        {/* Branch Info */}
        <div className="xl:col-span-5 bg-white rounded-xl border border-slate-100 min-h-[180px] p-4 sm:p-5">
          <div className="h-5 w-32 bg-slate-200 rounded mb-4" />
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="flex gap-3">
                <div className="h-10 w-10 bg-slate-100 rounded-lg shrink-0" />
                <div className="space-y-1.5 flex-1 mt-1">
                  <div className="h-4 w-full bg-slate-200 rounded" />
                  <div className="h-3 w-2/3 bg-slate-200 rounded" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// Helper to get unique appointments by ID
const getUniqueAppointments = (appointments) => {
  const seen = new Set();
  return appointments.filter(appt => {
    if (!appt || !appt.id) return false;
    if (seen.has(appt.id)) return false;
    seen.add(appt.id);
    return true;
  });
};

// Timezone-safe date formatting helpers
function formatHeaderTitleDate(dateString) {
  if (!dateString) return "";
  const dateObj = parseLocalYYYYMMDD(dateString);
  const monthName = dateObj.toLocaleDateString("en-US", { month: "long" });
  const day = dateObj.getDate();
  const year = dateObj.getFullYear();
  return `${day} ${monthName} ${year}`;
}

function formatHeaderSubtitleDate(dateString) {
  if (!dateString) return "";
  const dateObj = parseLocalYYYYMMDD(dateString);
  return dateObj.toLocaleDateString("en-US", { weekday: "long" });
}

function getWeekRangeDetails(dateString) {
  if (!dateString) return { title: "", subtitle: "" };
  const dateObj = parseLocalYYYYMMDD(dateString);
  const startOfWeek = new Date(dateObj);
  startOfWeek.setDate(dateObj.getDate() - dateObj.getDay());

  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate() + 6);

  const startDay = startOfWeek.getDate();
  const endDay = endOfWeek.getDate();
  const startMonth = startOfWeek.toLocaleDateString("en-US", { month: "long" });
  const endMonth = endOfWeek.toLocaleDateString("en-US", { month: "long" });
  const startMonthShort = startOfWeek.toLocaleDateString("en-US", { month: "short" });
  const endMonthShort = endOfWeek.toLocaleDateString("en-US", { month: "short" });
  const startYear = startOfWeek.getFullYear();
  const endYear = endOfWeek.getFullYear();

  let title = "";
  if (startYear !== endYear) {
    title = `${startDay} ${startMonthShort} ${startYear} – ${endDay} ${endMonthShort} ${endYear}`;
  } else if (startMonth !== endMonth) {
    title = `${startDay} ${startMonthShort} – ${endDay} ${endMonthShort} ${startYear}`;
  } else {
    title = `${startDay} – ${endDay} ${startMonth} ${startYear}`;
  }

  const firstDayOfYear = new Date(dateObj.getFullYear(), 0, 1);
  const pastDaysOfYear = (dateObj - firstDayOfYear) / 86400000;
  const weekNumber = Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);

  return {
    title,
    subtitle: `Week ${weekNumber}`,
  };
}

function getMonthRangeDetails(dateString) {
  if (!dateString) return { title: "", subtitle: "" };
  const dateObj = parseLocalYYYYMMDD(dateString);
  const monthName = dateObj.toLocaleDateString("en-US", { month: "long" });
  const year = dateObj.getFullYear();
  return {
    title: `${monthName} ${year}`,
    subtitle: "Monthly Schedule",
  };
}

function getYearRangeDetails(dateString) {
  if (!dateString) return { title: "", subtitle: "" };
  const dateObj = parseLocalYYYYMMDD(dateString);
  return {
    title: `${dateObj.getFullYear()}`,
    subtitle: "Yearly Schedule",
  };
}

const getWeekDays = (selectedDate) => {
  const dateObj = parseLocalYYYYMMDD(selectedDate);
  const startOfWeek = new Date(dateObj);
  startOfWeek.setDate(dateObj.getDate() - dateObj.getDay());

  const days = [];
  for (let i = 0; i < 7; i++) {
    const currDate = new Date(startOfWeek);
    currDate.setDate(startOfWeek.getDate() + i);
    days.push({
      date: currDate,
      dateString: toLocalYYYYMMDD(currDate),
      dayLabel: currDate.toLocaleDateString("en-US", { weekday: "short" }),
      dayNum: currDate.getDate(),
    });
  }
  return days;
};

const getMonthGridDays = (selectedDate) => {
  const dateObj = parseLocalYYYYMMDD(selectedDate);
  const year = dateObj.getFullYear();
  const month = dateObj.getMonth();

  const firstDayIndex = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();
  const days = [];

  const prevMonthTotalDays = new Date(year, month, 0).getDate();
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    const prevDate = new Date(year, month - 1, prevMonthTotalDays - i);
    days.push({
      day: prevMonthTotalDays - i,
      isCurrentMonth: false,
      dateString: toLocalYYYYMMDD(prevDate),
      date: prevDate,
    });
  }

  for (let i = 1; i <= totalDays; i++) {
    const currDate = new Date(year, month, i);
    days.push({
      day: i,
      isCurrentMonth: true,
      dateString: toLocalYYYYMMDD(currDate),
      date: currDate,
    });
  }

  const remaining = 42 - days.length;
  for (let i = 1; i <= remaining; i++) {
    const nextDate = new Date(year, month + 1, i);
    days.push({
      day: i,
      isCurrentMonth: false,
      dateString: toLocalYYYYMMDD(nextDate),
      date: nextDate,
    });
  }

  return days;
};



function DayViewCard({ appt, onStatusChange, onReschedule, onViewInfo }) {
  const status = appt.status || "SCHEDULED";

  const bgColors = {
    SCHEDULED: "bg-slate-50 hover:bg-slate-100/80",
    CONFIRMED: "bg-blue-50/40 hover:bg-blue-50/60",
    IN_PROGRESS: "bg-amber-50/60 hover:bg-amber-50/80",
    COMPLETED: "bg-emerald-50/60 hover:bg-emerald-50/80",
    CANCELLED: "bg-red-50/30 hover:bg-red-50/50",
    NO_SHOW: "bg-red-50/30 hover:bg-red-50/50",
    RESCHEDULED: "bg-purple-50/40 hover:bg-purple-50/60",
  };

  const bgClass = bgColors[status] || "bg-slate-50";

  const branchColor = appt.branch?.color_code;
  const customStyle = branchColor ? {
    backgroundColor: hexToRgba(branchColor, 0.1)
  } : {};

  return (
    <div
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("application/react-appt-id", appt.id);
      }}
      onClick={(e) => { e.stopPropagation(); onViewInfo(appt); }}
      className={`flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-xl border border-slate-150/70 shadow-sm ${!branchColor ? bgClass : ''} transition-all duration-200 w-full gap-3 group relative cursor-grab active:cursor-grabbing hover:shadow-md`}
      style={customStyle}
    >
      <div className="flex flex-col sm:flex-row items-start gap-4 flex-1 min-w-0">
        <div className="shrink-0 mt-1">
          <p className="text-sm font-extrabold text-slate-800">
            {formatTimeDisplay(getAppointmentTime(appt))}
          </p>
          <p className="text-[10px] text-slate-400 font-bold mt-0.5 uppercase tracking-wide">
            ({getDurationLabel(appt)})
          </p>
        </div>

        <div className="hidden sm:flex w-8 h-8 rounded-full bg-white items-center justify-center shrink-0 border border-slate-200/60 mt-1">
          <User className="h-4 w-4 text-slate-400" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <Link
              href={`/dashboard/patients/${appt.patient?.id}`}
              className="font-extrabold text-slate-900 text-sm transition-colors truncate"
              onClick={(e) => e.stopPropagation()}
            >
              {getPatientName(appt.patient)}
            </Link>
          </div>
          <div className="flex flex-col gap-0.5 mt-0.5">
            {appt.doctor && (
              <p className="text-xs text-slate-500 font-medium truncate flex items-center gap-1.5">
                <span className="text-slate-400 font-bold">Doctor:</span> Dr. {appt.doctor.first_name}
              </p>
            )}
            <p className="text-xs text-slate-500 font-medium truncate flex items-center gap-1.5">
              <span className="text-slate-400 font-bold">Treatment:</span> {appt.treatment_phase?.title || appt.treatment_plan?.title || "General Consultation"} ({appt.duration_minutes || 15} mins)
            </p>
          </div>
        </div>
      </div>

      {/* Status Badge on the right */}
      <div className="shrink-0 self-start sm:self-center mt-2 sm:mt-0">
        {(() => {
          const style = STATUS_STYLES[status] || STATUS_STYLES.SCHEDULED;
          const StatusIcon = style.icon;
          return (
            <div className={`flex items-center gap-1 px-1.5 py-0.5 rounded-full border ${style.bg} ${style.border} ${style.text}`}>
              {StatusIcon && <StatusIcon className="w-3 h-3" />}
              <span className="text-[9px] font-bold uppercase tracking-wider">{status.replace('_', ' ')}</span>
            </div>
          );
        })()}
      </div>
    </div>
  );
}

function DayView({ appointments, timelineHours, onStatusChange, onReschedule, onSlotClick, onViewInfo, onApptDrop, selectedDate, branchFilter = "all", branches = [] }) {
  const [dragOverHour, setDragOverHour] = useState(null);
  const [isTogglingHoliday, setIsTogglingHoliday] = useState(false);

  const holidayDetail = getHolidayDetail(selectedDate, branchFilter);
  const holiday = holidayDetail?.holiday || getIndianHoliday(selectedDate, branchFilter, true);
  const isHolidayCancelled = Boolean(holidayDetail?.isCancelled);

  const handleToggleHoliday = async (hol, isCancelled) => {
    setIsTogglingHoliday(true);
    try {
      const res = await toggleHolidayCancelled({
        id: hol?.id,
        date: selectedDate,
        branchId: branchFilter && branchFilter !== "all" ? branchFilter : hol?.branchId || null,
        isCancelled,
        name: hol?.name || "Holiday",
        icon: hol?.icon || "🏛️",
      });
      if (res && res.ok) {
        toast.success(
          isCancelled
            ? `Holiday "${hol?.name || selectedDate}" cancelled! Clinic marked open.`
            : `Holiday "${hol?.name || selectedDate}" re-enabled. Clinic marked closed.`
        );
      }
    } catch (err) {
      toast.error(err.message || "Failed to update holiday");
    } finally {
      setIsTogglingHoliday(false);
    }
  };

  const allDayAppts = appointments.filter(appt => {
    const hr = getAppointmentHour(appt);
    return hr === null || !timelineHours.some(th => th.value === hr);
  });

  return (
    <div className="divide-y divide-slate-150 max-h-[640px] overflow-y-auto pr-1 bg-white rounded-b-2xl">
      {/* Holiday Banner: Active Closed Only */}
      {holiday && !isHolidayCancelled && (
        <div className="m-3 sm:m-4 p-3.5 bg-gradient-to-r from-amber-50 via-orange-50/60 to-amber-50 border border-amber-300 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-2xs animate-in fade-in duration-200">
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-2xl p-1.5 bg-white rounded-xl border border-amber-200 shadow-2xs shrink-0">
              {holiday.icon}
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-black text-amber-950 uppercase tracking-wide">
                  {holiday.branchId
                    ? `Branch Holiday • ${branches.find(b => b.id === holiday.branchId)?.name || 'Specific Branch'}`
                    : "Clinic / Official Holiday"}
                </span>
                <span className="px-1.5 py-0.2 rounded text-[9.5px] font-black bg-amber-200 text-amber-900 border border-amber-300">
                  {holiday.isGazetted ? "Gazetted Government Holiday" : holiday.branchId ? "Branch Holiday" : (holiday.type === "CLINIC" ? "Clinic Holiday" : "Public Festival")}
                </span>
              </div>
              <p className="text-sm font-black text-amber-900 mt-0.5 truncate">
                {holiday.name}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <span className="text-[11px] font-bold text-amber-900 bg-amber-100/90 border border-amber-300/80 px-2.5 py-1 rounded-lg shrink-0">
              {holiday.branchId ? `${branches.find(b => b.id === holiday.branchId)?.name || 'Branch'} Closed` : "Clinic Closed • Holiday"}
            </span>
            <button
              type="button"
              disabled={isTogglingHoliday}
              onClick={() => handleToggleHoliday(holiday, true)}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-extrabold text-xs shadow-xs transition-all cursor-pointer shrink-0 disabled:opacity-50"
              title="Clinic is open today? Cancel holiday and enable appointments"
            >
              {isTogglingHoliday ? (
                <Loader2 size={13} className="animate-spin" />
              ) : (
                <CheckCircle2 size={13} />
              )}
              <span>{isTogglingHoliday ? "Opening Clinic..." : "Mark Clinic Open Today"}</span>
            </button>
          </div>
        </div>
      )}

      {allDayAppts.length > 0 && (
        <div className="flex items-stretch min-h-[80px] group border-t-0">
          <div className="w-[100px] pr-4 py-4 text-right shrink-0 border-r border-slate-100 flex items-start justify-end select-none bg-slate-50/20">
            <span className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">All Day</span>
          </div>
          <div className="flex-1 p-3 bg-slate-50/5 overflow-x-auto min-w-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {allDayAppts.map((appt) => (
                <DayViewCard
                  key={appt.id}
                  appt={appt}
                  onStatusChange={onStatusChange}
                  onReschedule={onReschedule}
                  onViewInfo={onViewInfo}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {timelineHours.map(({ value: hourVal, label: hourLabel }) => {
        const hourAppts = appointments.filter(appt => getAppointmentHour(appt) === hourVal);
        return (
          <div key={hourVal} className="flex items-stretch min-h-[80px] group">
            <div className="w-[100px] pr-4 py-4 text-right shrink-0 border-r border-slate-100 flex items-start justify-end select-none bg-slate-50/20">
              <span className="text-xs font-extrabold text-slate-400">{hourLabel}</span>
            </div>
            <div
              onClick={() => onSlotClick({ startTime: `${String(hourVal).padStart(2, "0")}:00` })}
              onDragOver={(e) => {
                e.preventDefault();
                if (dragOverHour !== hourVal) setDragOverHour(hourVal);
              }}
              onDragLeave={() => setDragOverHour(null)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOverHour(null);
                const apptId = e.dataTransfer.getData("application/react-appt-id");
                if (apptId) onApptDrop(apptId, selectedDate, `${String(hourVal).padStart(2, "0")}:00`);
              }}
              className={`flex-1 p-3 overflow-x-auto min-w-0 cursor-pointer transition-all duration-200 ${dragOverHour === hourVal
                ? "bg-blue-50/40 border-2 border-dashed border-blue-300 rounded-xl"
                : "bg-slate-50/5 hover:bg-slate-100/5"
                }`}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {hourAppts.length > 0 ? (
                  hourAppts.map((appt) => (
                    <DayViewCard
                      key={appt.id}
                      appt={appt}
                      onStatusChange={onStatusChange}
                      onReschedule={onReschedule}
                      onViewInfo={onViewInfo}
                    />
                  ))
                ) : (
                  <div className="h-6 flex items-center text-[11px] text-slate-350 italic opacity-0 group-hover:opacity-100 transition-opacity select-none pl-2">
                    No appointments scheduled
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function WeekViewCard({ appt, onStatusChange, onReschedule, onViewInfo }) {
  const status = appt.status || "SCHEDULED";

  const styles = {
    SCHEDULED: "bg-slate-100 text-slate-700 hover:bg-slate-200 border-slate-200/50",
    CONFIRMED: "bg-blue-50 text-blue-800 hover:bg-blue-100 border-blue-200/50",
    IN_PROGRESS: "bg-amber-50 text-amber-800 hover:bg-amber-100 border-amber-200/50",
    COMPLETED: "bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border-emerald-200/50",
    CANCELLED: "bg-red-50 text-red-800 hover:bg-red-100 border-red-200/50",
    NO_SHOW: "bg-red-50 text-red-800 hover:bg-red-100 border-red-200/50",
    RESCHEDULED: "bg-purple-50 text-purple-800 hover:bg-purple-100 border-purple-200/50",
  };

  const dots = {
    SCHEDULED: "bg-slate-400",
    CONFIRMED: "bg-blue-500",
    IN_PROGRESS: "bg-amber-500",
    COMPLETED: "bg-emerald-500",
    CANCELLED: "bg-red-500",
    NO_SHOW: "bg-red-400",
    RESCHEDULED: "bg-purple-500",
  };

  const styleClass = styles[status] || "bg-slate-100 text-slate-700";
  const dotClass = dots[status] || "bg-slate-400";

  const branchColor = appt.branch?.color_code;
  const customStyle = branchColor ? {
    backgroundColor: hexToRgba(branchColor, 0.1),
    borderColor: hexToRgba(branchColor, 0.3),
    color: branchColor
  } : {};
  const customDotStyle = branchColor ? { backgroundColor: branchColor } : {};

  const treatmentTitle = appt.treatment_phase?.title || appt.treatment_plan?.title || "General Consultation";

  return (
    <div
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("application/react-appt-id", appt.id);
      }}
      onClick={(e) => { e.stopPropagation(); onViewInfo(appt); }}
      title={`${getPatientName(appt.patient)}
Time: ${formatTimeDisplay(getAppointmentTime(appt))} (${appt.duration_minutes || 15} mins)
Doctor: Dr. ${appt.doctor?.first_name || "—"}
Treatment: ${treatmentTitle}`}
      className={`flex flex-col gap-0.5 p-1.5 rounded text-[10px] font-extrabold border leading-snug ${!branchColor ? styleClass : ''} transition-colors group/card relative cursor-grab active:cursor-grabbing hover:shadow-sm`}
      style={customStyle}
    >
      <div className="flex items-center gap-1">
        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${!branchColor ? dotClass : ''}`} style={customDotStyle} />
        <span className="shrink-0 opacity-75">{formatTimeDisplay(getAppointmentTime(appt)).split(" ")[0]}</span>
        <span className="truncate">{getPatientName(appt.patient)}</span>
      </div>
      <div className="text-[9px] font-bold text-slate-500 truncate pl-2.5">
        {treatmentTitle} ({appt.duration_minutes || 15}m)
      </div>
    </div>
  );
}

function WeekView({ appointments, selectedDate, timelineHours, onDateSelect, onStatusChange, onReschedule, onSlotClick, onViewInfo, onApptDrop, branchFilter = "all", branches = [] }) {
  const weekDays = getWeekDays(selectedDate);
  const todayStr = toLocalYYYYMMDD(new Date());
  const [dragOverCell, setDragOverCell] = useState(null); // format: `${dateString}-${hourVal}`

  return (
    <div className="flex flex-col h-full bg-white select-none rounded-b-2xl">
      <div className="grid grid-cols-[80px_1fr] border-b border-slate-150 shrink-0 bg-slate-50/50">
        <div className="border-r border-slate-100 flex items-center justify-center p-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
          Time
        </div>
        <div className="grid grid-cols-7 divide-x divide-slate-100">
          {weekDays.map(({ date, dateString, dayLabel, dayNum }) => {
            const isSelected = dateString === selectedDate;
            const isToday = dateString === todayStr;
            const holiday = getIndianHoliday(dateString, branchFilter);
            return (
              <div
                key={dateString}
                onClick={() => onDateSelect(dateString)}
                className={`p-2 flex flex-col items-center justify-center gap-1 cursor-pointer transition-all hover:bg-slate-50 ${
                  isSelected
                    ? "bg-blue-50/30"
                    : holiday
                      ? "bg-amber-50/50 hover:bg-amber-50/80 border-b-2 border-b-amber-400"
                      : ""
                }`}
              >
                <span className={`text-[11px] font-bold uppercase tracking-wider leading-none ${holiday ? "text-amber-900 font-extrabold" : "text-slate-400"}`}>
                  {dayLabel}
                </span>
                <span
                  className={`text-sm font-extrabold h-7 w-7 rounded-full flex items-center justify-center transition-all ${isSelected
                    ? "bg-blue-600 text-white shadow-sm"
                    : isToday
                      ? "border border-blue-500 text-blue-600"
                      : "text-slate-800"
                    }`}
                >
                  {dayNum}
                </span>
                {holiday && (
                  <span
                    title={`${holiday.name} (${holiday.isGazetted ? "Gazetted Holiday" : holiday.branchId ? `Branch Holiday: ${branches.find(b => b.id === holiday.branchId)?.name || 'Branch'}` : "Public Holiday"})`}
                    className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-black bg-amber-100 text-amber-950 border border-amber-300 shadow-2xs cursor-default max-w-full truncate"
                  >
                    <span className="shrink-0">{holiday.icon}</span>
                    <span className="truncate">{holiday.name}</span>
                    {holiday.branchId && (
                      <span className="text-[8.5px] px-1 py-0.2 bg-blue-100 text-blue-900 border border-blue-200 rounded shrink-0 font-bold">
                        {branches.find(b => b.id === holiday.branchId)?.name || "Branch"}
                      </span>
                    )}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="overflow-y-auto max-h-[560px] divide-y divide-slate-150/40">
        {timelineHours.map(({ value: hourVal, label: hourLabel }) => {
          return (
            <div key={hourVal} className="grid grid-cols-[80px_1fr] items-stretch min-h-[90px]">
              <div className="border-r border-slate-100 text-right pr-3 py-3 flex items-start justify-end select-none bg-slate-50/10">
                <span className="text-[10px] font-extrabold text-slate-400">{hourLabel}</span>
              </div>
              <div className="grid grid-cols-7 divide-x divide-slate-100 bg-slate-50/5">
                {weekDays.map(({ dateString }) => {
                  const cellAppts = appointments.filter(appt => {
                    const apptTime = getAppointmentTime(appt);
                    if (!apptTime) return false;
                    const datePart = apptTime.split("T")[0];
                    const hr = getAppointmentHour(appt);
                    return datePart === dateString && hr === hourVal;
                  });

                  const cellKey = `${dateString}-${hourVal}`;

                  return (
                    <div
                      key={dateString}
                      onClick={() => onSlotClick({ date: dateString, startTime: `${String(hourVal).padStart(2, "0")}:00` })}
                      onDragOver={(e) => {
                        e.preventDefault();
                        if (dragOverCell !== cellKey) setDragOverCell(cellKey);
                      }}
                      onDragLeave={() => setDragOverCell(null)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setDragOverCell(null);
                        const apptId = e.dataTransfer.getData("application/react-appt-id");
                        if (apptId) onApptDrop(apptId, dateString, `${String(hourVal).padStart(2, "0")}:00`);
                      }}
                      className={`p-1.5 flex flex-col gap-1.5 min-h-[90px] overflow-y-auto styled-scrollbar cursor-pointer transition-all duration-200 ${dragOverCell === cellKey
                        ? "bg-blue-50/40 border-2 border-dashed border-blue-300 rounded-xl"
                        : "hover:bg-slate-50/30"
                        }`}
                    >
                      {cellAppts.map(appt => (
                        <WeekViewCard
                          key={appt.id}
                          appt={appt}
                          onStatusChange={onStatusChange}
                          onReschedule={onReschedule}
                          onViewInfo={onViewInfo}
                        />
                      ))}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MonthViewBadge({ appt, onClick }) {
  const status = appt.status || "SCHEDULED";

  const styles = {
    SCHEDULED: "bg-slate-100 text-slate-700 hover:bg-slate-200 border-slate-200/50",
    CONFIRMED: "bg-blue-50 text-blue-800 hover:bg-blue-100 border-blue-200/50",
    IN_PROGRESS: "bg-amber-50 text-amber-800 hover:bg-amber-100 border-amber-200/50",
    COMPLETED: "bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border-emerald-200/50",
    CANCELLED: "bg-red-50 text-red-800 hover:bg-red-100 border-red-200/50",
    NO_SHOW: "bg-red-50 text-red-800 hover:bg-red-100 border-red-200/50",
    RESCHEDULED: "bg-purple-50 text-purple-800 hover:bg-purple-100 border-purple-200/50",
  };

  const dots = {
    SCHEDULED: "bg-slate-400",
    CONFIRMED: "bg-blue-500",
    IN_PROGRESS: "bg-amber-500",
    COMPLETED: "bg-emerald-500",
    CANCELLED: "bg-red-500",
    NO_SHOW: "bg-red-400",
    RESCHEDULED: "bg-purple-500",
  };

  const styleClass = styles[status] || "bg-slate-100 text-slate-700";
  const dotClass = dots[status] || "bg-slate-400";

  const branchColor = appt.branch?.color_code;
  const customStyle = branchColor ? {
    backgroundColor: hexToRgba(branchColor, 0.1),
    borderColor: hexToRgba(branchColor, 0.3),
    color: branchColor
  } : {};
  const customDotStyle = branchColor ? { backgroundColor: branchColor } : {};

  const treatmentTitle = appt.treatment_phase?.title || appt.treatment_plan?.title || "General Consultation";

  return (
    <div
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      title={`${getPatientName(appt.patient)}
Time: ${formatTimeDisplay(getAppointmentTime(appt))} (${appt.duration_minutes || 15} mins)
Doctor: Dr. ${appt.doctor?.first_name || "—"}
Treatment: ${treatmentTitle}`}
      className={`flex flex-col gap-0.5 p-1 rounded text-[9px] font-extrabold border leading-snug ${!branchColor ? styleClass : ''} transition-colors group/badge relative cursor-pointer hover:shadow-sm`}
      style={customStyle}
    >
      <div className="flex items-center gap-1">
        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${!branchColor ? dotClass : ''}`} style={customDotStyle} />
        <span className="shrink-0 opacity-75">{formatTimeDisplay(getAppointmentTime(appt)).split(" ")[0]}</span>
        <span className="truncate">{getPatientName(appt.patient)}</span>
      </div>
      <div className="text-[8px] font-bold text-slate-500 truncate pl-2.5">
        {treatmentTitle} ({appt.duration_minutes || 15}m)
      </div>
    </div>
  );
}

function MonthView({ appointments, selectedDate, onCellClick, onAppointmentClick, onMoreClick, branchFilter = "all", branches = [] }) {
  const cells = getMonthGridDays(selectedDate);
  const todayStr = toLocalYYYYMMDD(new Date());

  return (
    <div className="flex flex-col bg-white border border-slate-200 rounded-b-2xl overflow-hidden">
      <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50/50 text-center select-none font-bold">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
          <span key={day} className="py-2.5 text-[11px] font-extrabold text-slate-400 uppercase tracking-wide">
            {day}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-7 grid-rows-6 border-collapse divide-y divide-slate-150 border-t border-slate-150">
        {cells.map((cell, index) => {
          const isSelected = cell.dateString === selectedDate;
          const isToday = cell.dateString === todayStr;
          const holiday = cell.isCurrentMonth ? getIndianHoliday(cell.dateString, branchFilter) : null;
          const holidayDetail = cell.isCurrentMonth ? getHolidayDetail(cell.dateString, branchFilter) : null;

          const dayAppts = appointments.filter(appt => {
            const apptTime = getAppointmentTime(appt);
            if (!apptTime) return false;
            return apptTime.split("T")[0] === cell.dateString;
          });

          return (
            <div
              key={`${cell.dateString}-${index}`}
              onClick={() => onCellClick(cell.dateString)}
              className={`min-h-[140px] p-2 flex flex-col gap-1 border-r border-slate-150 last:border-r-0 cursor-pointer transition-colors ${cell.isCurrentMonth
                ? isSelected
                  ? "bg-blue-50/10 hover:bg-blue-50/20"
                  : "hover:bg-slate-50/50"
                : "bg-slate-50/30 text-slate-350 hover:bg-slate-50/50"
                }`}
            >
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  onMoreClick(cell.dateString);
                }}
                className="flex justify-end select-none"
              >
                <span
                  className={`text-xs font-extrabold h-6 w-6 rounded-full flex items-center justify-center transition-all cursor-pointer ${isSelected
                    ? "bg-blue-600 text-white shadow-sm"
                    : isToday
                      ? "border border-blue-500 text-blue-600 hover:bg-blue-50"
                      : cell.isCurrentMonth
                        ? "text-slate-800 hover:bg-slate-100"
                        : "text-slate-300 font-bold hover:bg-slate-50"
                    }`}
                >
                  {cell.day}
                </span>
              </div>

              <div className="flex-1 flex flex-col gap-1 overflow-y-auto max-h-[105px] styled-scrollbar">
                {holiday && (
                  <div
                    title={`${holiday.name} (${holiday.isGazetted ? "Gazetted Indian Government Holiday" : holiday.branchId ? `Branch Holiday: ${branches.find(b => b.id === holiday.branchId)?.name || 'Branch'}` : "Clinic Holiday"})`}
                    className="p-1.5 rounded-lg bg-gradient-to-r from-amber-100/95 via-amber-50 to-orange-50/85 text-amber-950 border border-amber-300/90 shadow-2xs select-none shrink-0 transition-all hover:border-amber-400 group/hol relative"
                  >
                    <div className="flex items-start justify-between gap-1.5">
                      <div className="flex items-start gap-1.5 min-w-0 flex-1">
                        <span className="text-sm leading-none shrink-0 mt-0.5">{holiday.icon}</span>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-black text-amber-950 leading-snug line-clamp-2">
                            {holiday.name}
                          </p>
                          {holiday.branchId && (
                            <span className="inline-block text-[8.5px] font-extrabold px-1.5 py-0.2 mt-0.5 rounded bg-blue-100/90 text-blue-800 border border-blue-200 truncate max-w-full">
                              {branches.find(b => b.id === holiday.branchId)?.name || "Branch"}
                            </span>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={async (e) => {
                          e.stopPropagation();
                          await removeHolidayByDate(cell.dateString);
                          toast.success(`Removed holiday for ${cell.dateString}. Clinic is now open.`);
                        }}
                        className="opacity-60 hover:opacity-100 p-0.5 rounded hover:bg-amber-200/80 text-amber-800 hover:text-amber-950 transition-all cursor-pointer shrink-0"
                        title="Remove / cancel this holiday and mark clinic open"
                      >
                        <X size={12} className="stroke-[2.5]" />
                      </button>
                    </div>
                  </div>
                )}
                {dayAppts.length > 3 ? (
                  <>
                    {dayAppts.slice(0, 2).map(appt => (
                      <MonthViewBadge
                        key={appt.id}
                        appt={appt}
                        onClick={() => onAppointmentClick(appt)}
                      />
                    ))}
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        onMoreClick(cell.dateString);
                      }}
                      className="text-[9.5px] font-extrabold text-blue-600 hover:text-blue-800 mt-0.5 pl-1 cursor-pointer select-none shrink-0"
                    >
                      + {dayAppts.length - 2} more
                    </div>
                  </>
                ) : (
                  dayAppts.map(appt => (
                    <MonthViewBadge
                      key={appt.id}
                      appt={appt}
                      onClick={() => onAppointmentClick(appt)}
                    />
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function YearView({ appointments, selectedDate, onMonthSelect, branchFilter = "all", branches = [] }) {
  const dateObj = parseLocalYYYYMMDD(selectedDate);
  const year = dateObj.getFullYear();

  const MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 p-4 bg-white rounded-b-2xl select-none">
      {MONTHS.map((monthName, idx) => {
        const monthNum = idx;

        const monthAppts = appointments.filter(appt => {
          const apptTime = getAppointmentTime(appt);
          if (!apptTime) return false;
          const apptDate = new Date(apptTime);
          return apptDate.getFullYear() === year && apptDate.getMonth() === monthNum;
        });

        const completed = monthAppts.filter(a => a.status === "COMPLETED").length;
        const pending = monthAppts.filter(a => a.status === "SCHEDULED" || a.status === "CONFIRMED").length;
        const monthHolidays = getHolidaysForMonth(year, monthNum, branchFilter);

        const firstDayStr = `${year}-${String(monthNum + 1).padStart(2, "0")}-01`;

        return (
          <div
            key={monthName}
            onClick={() => onMonthSelect(firstDayStr)}
            className="border border-slate-200/85 rounded-xl p-4 hover:border-blue-500 hover:shadow-md transition-all cursor-pointer bg-slate-50/5 flex flex-col gap-3 min-h-[140px] group"
          >
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-slate-800 text-sm group-hover:text-blue-600 transition-colors">
                {monthName}
              </span>
              <div className="flex items-center gap-1.5">
                {monthHolidays.length > 0 && (
                  <span
                    title={`${monthHolidays.length} Indian Government Holiday${monthHolidays.length > 1 ? "s" : ""}: ${monthHolidays.map(h => h.name).join(", ")}`}
                    className="px-1.5 py-0.5 text-[10px] font-extrabold text-amber-800 bg-amber-50 border border-amber-200/80 rounded-full flex items-center gap-1"
                  >
                    <span>🇮🇳</span> {monthHolidays.length}
                  </span>
                )}
                <span className="px-2 py-0.5 text-[10px] font-bold text-blue-600 bg-blue-50 border border-blue-100 rounded-full">
                  {monthAppts.length} Appt{monthAppts.length !== 1 ? "s" : ""}
                </span>
              </div>
            </div>

            <div className="flex-1 flex flex-col justify-center gap-1.5 border-t border-slate-100 pt-2 text-xs">
              <div className="flex justify-between items-center text-slate-550 font-medium">
                <span>Completed:</span>
                <span className="font-bold text-slate-800">{completed}</span>
              </div>
              <div className="flex justify-between items-center text-slate-550 font-medium">
                <span>Pending/Scheduled:</span>
                <span className="font-bold text-slate-800">{pending}</span>
              </div>
              <div className="flex justify-between items-center text-slate-550 font-medium">
                <span>Others:</span>
                <span className="font-bold text-slate-800">
                  {monthAppts.length - completed - pending}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function IndianHolidaysModal({ isOpen, onClose, onSelectDate, branchFilter = "all", branches = [] }) {
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [filterType, setFilterType] = useState("ALL"); // ALL | GAZETTED | NATIONAL | FESTIVAL | CLINIC
  const [search, setSearch] = useState("");
  const [syncLoading, setSyncLoading] = useState(false);
  const [tick, setTick] = useState(0);

  const handleSyncHolidays = useCallback(async (year, force = false) => {
    setSyncLoading(true);
    try {
      const res = await fetchHolidaysFromDB(year, force);
      if (res && res.success) {
        toast.success(
          force
            ? `Synchronized ${res.count} verified Indian & clinic holidays for ${year}`
            : `Loaded ${res.count} official holidays for ${year}`
        );
      }
    } catch (e) {
      toast.error("Failed to synchronize holidays from server");
    } finally {
      setSyncLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      handleSyncHolidays(selectedYear, false);
    }
  }, [isOpen, selectedYear, handleSyncHolidays]);

  useEffect(() => {
    const onHolidaysUpdated = () => setTick(t => t + 1);
    window.addEventListener("indian_holidays_updated", onHolidaysUpdated);
    return () => window.removeEventListener("indian_holidays_updated", onHolidaysUpdated);
  }, []);

  if (!isOpen) return null;

  const allHolidays = getHolidaysForYear(selectedYear, branchFilter);
  const filtered = allHolidays.filter(h => {
    const matchesSearch = h.name.toLowerCase().includes(search.toLowerCase()) || h.date.includes(search);
    if (!matchesSearch) return false;
    if (filterType === "ALL") return true;
    if (filterType === "GAZETTED") return h.isGazetted;
    if (filterType === "NATIONAL") return h.type === "NATIONAL";
    if (filterType === "FESTIVAL") return h.type === "FESTIVAL";
    if (filterType === "CLINIC") return h.type === "CLINIC";
    return true;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-150 flex items-center justify-between bg-gradient-to-r from-amber-50 via-orange-50/40 to-white">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl p-1 bg-white rounded-lg border border-amber-200 shadow-2xs">🇮🇳</span>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base font-extrabold text-slate-900">
                  Official Indian Government Holidays
                </h3>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border bg-emerald-50 text-emerald-800 border-emerald-200 shadow-2xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Database: Connected (PostgreSQL)
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                5-Year Official Government, Gazetted & Clinic Calendar (2026–2030)
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleSyncHolidays(selectedYear, true)}
              disabled={syncLoading}
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 disabled:opacity-50 transition-all cursor-pointer"
              title="Refresh holidays from database"
            >
              <RefreshCw size={15} className={syncLoading ? "animate-spin text-amber-600" : ""} />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Filter bar */}
        <div className="p-3 sm:p-4 border-b border-slate-150 bg-slate-50/60 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {/* 5-Year Selector */}
            <div className="flex bg-white rounded-lg border border-slate-200 p-0.5 shadow-2xs">
              {[2026, 2027, 2028, 2029, 2030].map((yr) => (
                <button
                  key={yr}
                  onClick={() => setSelectedYear(yr)}
                  className={`px-2.5 py-1 text-xs font-bold rounded-md transition-all cursor-pointer ${
                    selectedYear === yr
                      ? "bg-amber-500 text-white shadow-xs font-extrabold"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                  }`}
                >
                  {yr}
                </button>
              ))}
            </div>

            {/* Type Filters */}
            <div className="flex bg-white rounded-lg border border-slate-200 p-0.5 shadow-2xs">
              {[
                { id: "ALL", label: "All" },
                { id: "GAZETTED", label: "Gazetted" },
                { id: "NATIONAL", label: "National" },
                { id: "FESTIVAL", label: "Festivals" },
              ].map(t => (
                <button
                  key={t.id}
                  onClick={() => setFilterType(t.id)}
                  className={`px-2.5 py-1 text-[11px] font-bold rounded-md transition-all cursor-pointer whitespace-nowrap ${
                    filterType === t.id
                      ? "bg-slate-800 text-white shadow-xs font-extrabold"
                      : "text-slate-500 hover:text-slate-800 hover:bg-slate-100"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Search box */}
          <div className="relative min-w-[170px]">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" size={13} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search holiday..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-amber-500 font-medium"
            />
          </div>
        </div>

        {/* Holidays list */}
        <div className="overflow-y-auto flex-1 p-2 sm:p-3 divide-y divide-slate-100">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs font-medium px-4">
              <p>No holiday records found for {selectedYear} in the database.</p>
              <button
                type="button"
                onClick={() => handleSyncHolidays(selectedYear, true)}
                className="mt-2 text-xs text-amber-600 hover:underline font-bold"
              >
                Click to reload from database
              </button>
            </div>
          ) : (
            filtered.map((item) => {
              const dateObj = parseLocalYYYYMMDD(item.date);
              const formattedDate = dateObj.toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
              });
              const dayName = dateObj.toLocaleDateString("en-IN", { weekday: "long" });

              return (
                <div
                  key={item.date}
                  className="py-2.5 px-3 flex items-center justify-between gap-3 hover:bg-amber-50/40 rounded-xl transition-colors group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-2xl p-1.5 rounded-lg bg-amber-50 border border-amber-200/70 shadow-2xs shrink-0">
                      {item.icon}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-extrabold text-slate-900 truncate">
                          {item.name}
                        </span>
                        <span className={`px-1.5 py-0.2 rounded text-[9.5px] font-extrabold border ${
                          item.type === "NATIONAL"
                            ? "bg-blue-50 text-blue-700 border-blue-200"
                            : item.isGazetted
                            ? "bg-amber-50 text-amber-800 border-amber-200"
                            : item.type === "CLINIC"
                            ? "bg-orange-50 text-orange-800 border-orange-200"
                            : "bg-slate-100 text-slate-600 border-slate-200"
                        }`}>
                          {item.type === "NATIONAL" ? "National" : item.isGazetted ? "Gazetted" : item.type === "CLINIC" ? "Clinic" : "Public"}
                        </span>
                        {item.branchId && (
                          <span className="px-1.5 py-0.2 rounded text-[9.5px] font-extrabold bg-blue-100 text-blue-900 border border-blue-200">
                            {branches.find(b => b.id === item.branchId)?.name || "Branch Specific"}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 font-semibold mt-0.5">
                        {formattedDate} · <span className="text-slate-400 font-normal">{dayName}</span>
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onSelectDate(item.date);
                      onClose();
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-extrabold text-blue-600 hover:text-white hover:bg-blue-600 border border-blue-200 hover:border-blue-600 rounded-lg transition-all shadow-2xs shrink-0 cursor-pointer"
                  >
                    <span>View Date</span>
                    <ArrowRight size={12} />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-slate-150 bg-slate-50 flex items-center justify-between text-xs text-slate-400 font-medium">
          <span>{filtered.length} holidays listed for {selectedYear}</span>
          <button
            onClick={onClose}
            className="px-3.5 py-1 bg-white border border-slate-200 text-slate-700 font-bold rounded-lg hover:bg-slate-100 transition-colors cursor-pointer text-xs"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default function DashboardContent() {
  const router = useRouter();
  // ફીચર પરમિશન ચેક કરવા માટે useFeatureAccess હૂક
  const { hasAccess } = useFeatureAccess();
  const [isFinanceVisible, setIsFinanceVisible] = useState(false);

  useEffect(() => {
    // ફાઇનાન્સ ફીચરની પરમિશન ચેક કરો
    setIsFinanceVisible(hasAccess("finance_mgmt"));
  }, [hasAccess]);


  const [loading, setLoading] = useState(() => {
    if (typeof window !== "undefined") {
      const hasMe = globalApiCache.get("/auth/me");
      const hasBranches = globalApiCache.get("/branches");
      const hasPatients = globalApiCache.get("/patients?limit=10000");
      return !(hasMe && hasBranches && hasPatients);
    }
    return true;
  });
  const [branches, setBranches] = useState(() => {
    if (typeof window !== "undefined") {
      const cached = globalApiCache.get("/branches");
      if (cached && cached.body) {
        try {
          const parsed = JSON.parse(cached.body);
          return parsed.data || parsed || [];
        } catch (e) {
          return [];
        }
      }
    }
    return [];
  });
  const [doctors, setDoctors] = useState(() => {
    if (typeof window !== "undefined") {
      const cached = globalApiCache.get("/staff?role=DOCTOR&is_active=true");
      if (cached && cached.body) {
        try {
          const parsed = JSON.parse(cached.body);
          return parsed.data || parsed || [];
        } catch (e) {
          return [];
        }
      }
    }
    return [];
  });
  const [branchFilter, setBranchFilter] = useState("all");
  const [doctorFilter, setDoctorFilter] = useState("all");
  const [timeFilter, setTimeFilter] = useState("week");
  const [doctorSchedules, setDoctorSchedules] = useState({});

  const [selectedDate, setSelectedDate] = useState(() => {
    return toLocalYYYYMMDD(new Date());
  });
  const [calendarMonth, setCalendarMonth] = useState(() => {
    return new Date();
  });

  const [stats, setStats] = useState({
    totalPatients: 0,
    newPatientsThisMonth: 0,
    todayTotal: 0,
    yesterdayTotal: 0,
    completed: 0,
    pending: 0,
  });
  const [scheduleByDoctor, setScheduleByDoctor] = useState([]);
  const [statusCounts, setStatusCounts] = useState({});
  const [upcomingAppointments, setUpcomingAppointments] = useState([]);
  const [clinicInfo, setClinicInfo] = useState({
    orgName: "",
    workingHours: "—",
    onDutyDoctors: 0,
    currentBranch: "All Branches",
  });

  const [showBookDialog, setShowBookDialog] = useState(false);
  const [prefilledBooking, setPrefilledBooking] = useState(null);
  const [showRegisterDialog, setShowRegisterDialog] = useState(false);
  const [rescheduleAppointment, setRescheduleAppointment] = useState(null);
  const [infoAppointment, setInfoAppointment] = useState(null);
  const [showHolidaysModal, setShowHolidaysModal] = useState(false);
  const [holidayTick, setHolidayTick] = useState(0);

  // Sync official and clinic holidays on mount and whenever selectedDate changes
  useEffect(() => {
    const yr = parseLocalYYYYMMDD(selectedDate).getFullYear();
    fetchHolidaysFromDB(yr).catch(() => {});
    fetchHolidaysFromDB(yr - 1).catch(() => {});
    fetchHolidaysFromDB(yr + 1).catch(() => {});

    const onHolidaysUpdated = () => setHolidayTick((t) => t + 1);
    window.addEventListener("indian_holidays_updated", onHolidaysUpdated);
    return () => window.removeEventListener("indian_holidays_updated", onHolidaysUpdated);
  }, [selectedDate]);

  const handleJumpToHolidayDate = (dateString) => {
    setSelectedDate(dateString);
    const [y, m] = dateString.split("-").map(Number);
    setCalendarMonth(new Date(y, m - 1, 1));
    setTimeFilter("today");
  };

  const handleOpenBookDialog = (date, time = null) => {
    setPrefilledBooking({
      date,
      time,
      doctor_id: doctorFilter !== "all" ? doctorFilter : null,
      branch_id: branchFilter !== "all" ? branchFilter : null,
    });
    setShowBookDialog(true);
  };

  const handlePrevDate = () => {
    const current = parseLocalYYYYMMDD(selectedDate);
    if (timeFilter === "today") {
      current.setDate(current.getDate() - 1);
    } else if (timeFilter === "week") {
      current.setDate(current.getDate() - 7);
    } else if (timeFilter === "month") {
      current.setMonth(current.getMonth() - 1);
    } else if (timeFilter === "year") {
      current.setFullYear(current.getFullYear() - 1);
    }
    const newStr = toLocalYYYYMMDD(current);
    setSelectedDate(newStr);
    const [y, m] = newStr.split("-").map(Number);
    setCalendarMonth(new Date(y, m - 1, 1));
  };

  const handleNextDate = () => {
    const current = parseLocalYYYYMMDD(selectedDate);
    if (timeFilter === "today") {
      current.setDate(current.getDate() + 1);
    } else if (timeFilter === "week") {
      current.setDate(current.getDate() + 7);
    } else if (timeFilter === "month") {
      current.setMonth(current.getMonth() + 1);
    } else if (timeFilter === "year") {
      current.setFullYear(current.getFullYear() + 1);
    }
    const newStr = toLocalYYYYMMDD(current);
    setSelectedDate(newStr);
    const [y, m] = newStr.split("-").map(Number);
    setCalendarMonth(new Date(y, m - 1, 1));
  };

  const handleSetToday = () => {
    const today = new Date();
    setSelectedDate(toLocalYYYYMMDD(today));
    setCalendarMonth(today);
    setTimeFilter("today");
  };

  const handleViewChange = (newView) => {
    setTimeFilter(newView);
  };

  const fetchDashboard = useCallback(async (skipCache = false) => {
    const hasCache = globalApiCache.get("/auth/me") && globalApiCache.get("/branches") && globalApiCache.get("/patients?limit=10000");
    if (!hasCache && !skipCache) setLoading(true);
    try {
      const [y, m, d] = selectedDate.split("-").map(Number);
      const dateForCalc = new Date(y, m - 1, d);

      let startDate, endDate;
      if (timeFilter === "week") {
        const startOfWeek = new Date(dateForCalc);
        startOfWeek.setDate(dateForCalc.getDate() - dateForCalc.getDay());
        startDate = toLocalYYYYMMDD(startOfWeek);
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(endOfWeek.getDate() + 6);
        endDate = toLocalYYYYMMDD(endOfWeek);
      } else if (timeFilter === "month") {
        const startOfMonth = new Date(dateForCalc.getFullYear(), dateForCalc.getMonth(), 1);
        startDate = toLocalYYYYMMDD(startOfMonth);
        const endOfMonth = new Date(dateForCalc.getFullYear(), dateForCalc.getMonth() + 1, 0);
        endDate = toLocalYYYYMMDD(endOfMonth);
      } else if (timeFilter === "year") {
        startDate = `${dateForCalc.getFullYear()}-01-01`;
        endDate = `${dateForCalc.getFullYear()}-12-31`;
      } else {
        startDate = selectedDate;
        endDate = selectedDate;
      }

      const yesterday = getYesterdayString();
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const nextWeek = new Date();
      nextWeek.setDate(nextWeek.getDate() + 14);

      const isTodaySelected = selectedDate === toLocalYYYYMMDD(new Date());
      let todayUrl = (timeFilter === "today" && isTodaySelected)
        ? "/appointments/today?"
        : `/appointments?date_from=${startDate}&date_to=${endDate}&limit=1000&`;
      if (branchFilter !== "all") todayUrl += `branch_id=${branchFilter}&`;

      let yesterdayUrl = `/appointments?date_from=${yesterday}&date_to=${yesterday}&limit=1000&`;
      if (branchFilter !== "all") yesterdayUrl += `branch_id=${branchFilter}&`;

      let upcomingUrl = `/appointments?date_from=${toDateString(tomorrow)}&date_to=${toDateString(nextWeek)}&limit=1000&`;
      if (branchFilter !== "all") upcomingUrl += `branch_id=${branchFilter}&`;

      let patientsUrl = "/patients?limit=10000";
      if (branchFilter !== "all") {
        patientsUrl = `/patients?branch_id=${branchFilter}&limit=10000`;
      }

      const skipStaticCache = skipCache && (branches.length === 0 || doctors.length === 0 || !clinicInfo.orgName);
      const staticFetchOpts = { skipCache: skipStaticCache };
      const fetchOpts = { skipCache };

      const [meRes, branchesRes, doctorsRes, patientsRes, todayRes, yesterdayRes, upcomingRes] = await Promise.all([
        apiFetch("/auth/me", staticFetchOpts),
        apiFetch("/branches", staticFetchOpts),
        apiFetch("/staff?role=DOCTOR&is_active=true", staticFetchOpts),
        apiFetch(patientsUrl, fetchOpts),
        apiFetch(todayUrl, fetchOpts),
        apiFetch(yesterdayUrl, fetchOpts),
        apiFetch(upcomingUrl, fetchOpts),
      ]);

      const allFromCache = [meRes, branchesRes, doctorsRes, patientsRes, todayRes, yesterdayRes, upcomingRes].every(r => r.fromCache);

      let branchList = [];
      if (branchesRes.ok) {
        const data = await branchesRes.json();
        branchList = data.data || [];
        setBranches(branchList);
      }

      if (doctorsRes.ok) {
        const data = await doctorsRes.json();
        setDoctors(data.data || []);
      }

      if (meRes.ok) {
        const data = await meRes.json();
        const user = data.data || data;
        setClinicInfo((prev) => ({
          ...prev,
          orgName: user.org_name || user.organization?.name || "",
        }));
      }

      let totalPatients = 0;
      let newPatientsThisMonth = 0;
      if (patientsRes.ok) {
        const data = await patientsRes.json();
        const payload = data.data || data;
        const records = payload.records || payload.items || (Array.isArray(payload) ? payload : []);

        const branchPatients = branchFilter === "all"
          ? records
          : records.filter(p => 
              p.branch_id === branchFilter ||
              p.registration_branch_id === branchFilter ||
              p.registration_branch?.id === branchFilter ||
              (p.branches && p.branches.some(b => (b.id || b.branch_id) === branchFilter)) ||
              (p.patient_branches && p.patient_branches.some(pb => pb.branch_id === branchFilter))
            );

        totalPatients = typeof payload.total === "number" && branchFilter !== "all" && records.length === branchPatients.length
          ? payload.total
          : branchPatients.length;

        const monthStart = getMonthStart();
        newPatientsThisMonth = branchPatients.filter((p) => {
          if (!p.created_at) return false;
          return new Date(p.created_at) >= monthStart;
        }).length;
      }

      let todayAppointments = [];
      let byDoctor = [];
      let summary = null;

      if (todayRes.ok) {
        const data = await todayRes.json();
        const payload = data.data || data;

        if (timeFilter === "today" && isTodaySelected && payload.by_doctor) {
          summary = payload.summary || null;
          byDoctor = (payload.by_doctor || []).map((group) => ({
            ...group,
            appointments: (group.appointments || [])
              .filter(appt => appt.status !== "RESCHEDULED")
              .map((appt) => ({
                ...appt,
                doctor: group.doctor,
              })),
          }));
          byDoctor.forEach((group) => {
            if (doctorFilter !== "all" && group.doctor?.id !== doctorFilter) return;
            todayAppointments = [...todayAppointments, ...group.appointments];
          });
        } else {
          let items = payload.data || payload.items || payload.records || (Array.isArray(payload) ? payload : []);

          const grouped = {};
          items.forEach(appt => {
            if (appt.status === "RESCHEDULED") return;
            const docId = appt.doctor?.id || appt.doctor_id || 'unassigned';
            if (!grouped[docId]) {
              grouped[docId] = {
                doctor: appt.doctor || { id: docId, first_name: 'Unknown', last_name: 'Doctor' },
                appointments: []
              };
            }
            const apptWithDoctor = {
              ...appt,
              doctor: appt.doctor || grouped[docId].doctor,
            };
            grouped[docId].appointments.push(apptWithDoctor);

            if (doctorFilter === "all" || docId === doctorFilter) {
              todayAppointments.push(apptWithDoctor);
            }
          });
          byDoctor = Object.values(grouped);
        }

        const filteredGroups = byDoctor
          .filter((g) => doctorFilter === "all" || g.doctor?.id === doctorFilter)
          .map((g) => ({
            ...g,
            appointments: g.appointments || [],
          }));
        setScheduleByDoctor(filteredGroups);
      }

      let yesterdayTotal = 0;
      if (yesterdayRes.ok) {
        const data = await yesterdayRes.json();
        const payload = data.data || data;
        const items = payload.data || payload.items || payload.records || (Array.isArray(payload) ? payload : []);
        yesterdayTotal = Array.isArray(items) ? items.length : 0;
      }

      const todayTotal = summary?.total ?? todayAppointments.length;
      const completed = summary?.completed ?? todayAppointments.filter((a) => a.status === "COMPLETED").length;
      const pending = summary?.pending ?? todayAppointments.filter((a) => a.status === "SCHEDULED").length;

      setStats({
        totalPatients,
        newPatientsThisMonth,
        todayTotal,
        yesterdayTotal,
        completed,
        pending,
      });

      setStatusCounts(summary?.by_status || countByStatus(todayAppointments));

      if (upcomingRes.ok) {
        const data = await upcomingRes.json();
        const payload = data.data || data;
        let items = payload.data || payload.items || payload.records || (Array.isArray(payload) ? payload : []);
        if (doctorFilter !== "all") {
          items = items.filter((a) => (a.doctor?.id || a.doctor_id) === doctorFilter);
        }
        items = items
          .filter((a) => !["CANCELLED", "COMPLETED", "NO_SHOW", "RESCHEDULED"].includes(a.status))
          .sort((a, b) => new Date(getAppointmentTime(a)) - new Date(getAppointmentTime(b)))
          .slice(0, 5);
        setUpcomingAppointments(items);
      }

      const uniqueDoctors = new Set(todayAppointments.map((a) => a.doctor?.id || a.doctor_id).filter(Boolean));
      const branchLabel = branchFilter === "all"
        ? "All Branches"
        : branchList.find((b) => b.id === branchFilter)?.name || "Selected Branch";

      // Fetch schedules to bind timeline strictly to doctor's daily active hours
      const uniqueDoctorIds = Array.from(uniqueDoctors);
      const dayOfWeek = getDayOfWeekFromDate(selectedDate);

      if (!skipCache && allFromCache) {
        setLoading(false);
      }

      const schedulesPromises = uniqueDoctorIds.map(docId => apiFetch(`/doctors/${docId}/schedules`, fetchOpts).then(res => res.ok ? res.json() : null).catch(() => null));
      const schedulesResList = await Promise.all(schedulesPromises);

      const newDoctorSchedules = {};
      uniqueDoctorIds.forEach((docId, index) => {
        const resData = schedulesResList[index];
        const allSchedules = resData?.data || [];
        const todaySchedules = allSchedules.filter(sch => sch.day_of_week === dayOfWeek && sch.is_available && (branchFilter === "all" || sch.branch_id === branchFilter));

        const shifts = [];
        todaySchedules.forEach(sch => {
          if (sch.start_time && sch.end_time) {
            let start = parseInt(sch.start_time.split(":")[0], 10);
            let end = parseInt(sch.end_time.split(":")[0], 10);

            if (sch.shift === 'EVENING') {
              if (start < 12) start += 12;
              if (end < 12) end += 12;
            }

            shifts.push({ start, end });
          }
        });
        if (shifts.length > 0) {
          newDoctorSchedules[docId] = shifts;
        }
      });
      setDoctorSchedules(newDoctorSchedules);

      let workingHours = "—";
      if (todayAppointments.length > 0) {
        const times = todayAppointments
          .map((a) => getAppointmentTime(a))
          .filter(Boolean)
          .sort();
        if (times.length > 0) {
          workingHours = `${formatTime(times[0])} – ${formatTime(times[times.length - 1])}`;
        }
      }

      setClinicInfo((prev) => ({
        ...prev,
        workingHours,
        onDutyDoctors: uniqueDoctors.size,
        currentBranch: branchLabel,
      }));
      return allFromCache;
    } catch (err) {
      console.error("Dashboard fetch error:", err);
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  }, [branchFilter, doctorFilter, timeFilter, selectedDate]);

  const handleBranchChange = useCallback((newBranchId) => {
    setBranchFilter(newBranchId);
    if (typeof window !== "undefined") {
      localStorage.setItem("active_branch_id", newBranchId);
      window.dispatchEvent(new Event("branchChanged"));
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    fetchDashboard(false).then((allFromCache) => {
      if (allFromCache && isMounted) {
        // Background refresh once if served from stale cache
        fetchDashboard(true);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [fetchDashboard]);

  useEffect(() => {
    if (branches.length > 0 && branchFilter !== "all" && !branches.find(b => b.id === branchFilter)) {
      const stored = typeof window !== 'undefined' ? localStorage.getItem('active_branch_id') : null;
      const validStored = stored && (stored === "all" || branches.find(b => b.id === stored));
      const defaultBranchId = validStored ? stored : branches[0].id;
      setBranchFilter(defaultBranchId);
      if (typeof window !== 'undefined') {
        localStorage.setItem('active_branch_id', defaultBranchId);
        window.dispatchEvent(new Event('branchChanged'));
      }
    }
  }, [branches, branchFilter]);

  useEffect(() => {
    if (doctorFilter !== "all" && doctors.length > 0 && branchFilter !== "all") {
      const selectedDoc = doctors.find(d => d.id === doctorFilter);
      if (selectedDoc) {
        const isDocAtBranch = selectedDoc.branches?.some(b => b.id === branchFilter);
        if (!isDocAtBranch) {
          setDoctorFilter("all");
        }
      }
    }
  }, [branchFilter, doctorFilter, doctors]);

  useEffect(() => {
    const handleBranchChanged = () => {
      const stored = localStorage.getItem("active_branch_id");
      if (stored && stored !== branchFilter && (stored === "all" || branches.find(b => b.id === stored))) {
        setBranchFilter(stored);
      }
    };
    window.addEventListener("branchChanged", handleBranchChanged);
    return () => window.removeEventListener("branchChanged", handleBranchChanged);
  }, [branchFilter, branches]);

  // Prefetch Indian holidays for the selected year in the background from Calendarific API
  useEffect(() => {
    if (selectedDate) {
      const yr = parseLocalYYYYMMDD(selectedDate).getFullYear();
      fetchCalendarificHolidays(yr, false).catch(() => {});
    }
  }, [selectedDate]);

  const handleStatusChange = async (appointmentId, newStatus) => {
    try {
      const payload = { status: newStatus };
      if (newStatus === "CANCELLED") {
        const input = window.prompt("Please enter cancellation reason:");
        if (input === null) return;
        if (!input.trim()) {
          toast.error("Cancellation reason is required");
          return;
        }
        payload.cancellation_reason = input;
      }

      const res = await apiFetch(`/appointments/${appointmentId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        toast.success(`Status updated to ${newStatus}`);
        updateCachedList("appointments", (list) => list.map(appt => appt.id === appointmentId ? { ...appt, status: newStatus } : appt));
        fetchDashboard();
      } else {
        const err = await res.json().catch(() => null);
        toast.error(err?.message || "Failed to update status");
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to update status");
    }
  };

  const handleApptDrop = async (apptId, newDate, newTime) => {
    let appt = null;
    for (const group of scheduleByDoctor) {
      const found = (group.appointments || []).find(a => a.id === apptId);
      if (found) {
        appt = found;
        break;
      }
    }
    if (!appt) return;

    const originalTime = getAppointmentTime(appt);
    if (originalTime) {
      const origDatePart = originalTime.split("T")[0];
      const origHour = getAppointmentHour(appt);
      const targetHour = parseInt(newTime.split(":")[0], 10);
      if (origDatePart === newDate && origHour === targetHour) {
        return;
      }
    }

    const newScheduledAt = `${newDate}T${newTime}:00.000Z`;

    // Save original state to revert in case of failure
    const originalScheduleByDoctor = [...scheduleByDoctor];

    // Optimistically update the state instantly
    setScheduleByDoctor(prevGroups => {
      return prevGroups.map(group => {
        const updatedAppointments = (group.appointments || []).map(a => {
          if (a.id === apptId) {
            return {
              ...a,
              scheduled_at: newScheduledAt,
              rescheduled_at: newScheduledAt,
              rescheduled_time: newScheduledAt
            };
          }
          return a;
        });
        return {
          ...group,
          appointments: updatedAppointments
        };
      });
    });

    try {
      const payload = {
        scheduled_at: newScheduledAt,
        duration_minutes: appt.duration_minutes || 30,
        reason: "Dragged and dropped on calendar",
      };

      const res = await apiFetch(`/appointments/${apptId}/reschedule`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        toast.success("Appointment rescheduled successfully!");
        fetchDashboard(true);
      } else {
        const errData = await res.json().catch(() => null);
        toast.error(errData?.message || "Failed to reschedule appointment");
        // Revert to original layout on failure
        setScheduleByDoctor(originalScheduleByDoctor);
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to reschedule appointment");
      // Revert to original layout on failure
      setScheduleByDoctor(originalScheduleByDoctor);
    }
  };

  const confirmedPct = stats.todayTotal > 0 ? ((stats.confirmed / stats.todayTotal) * 100).toFixed(1) : "0";
  const pendingPct = stats.todayTotal > 0 ? ((stats.pending / stats.todayTotal) * 100).toFixed(1) : "0";


  const chartData = Object.entries(statusCounts)
    .filter(([, count]) => count > 0)
    .map(([status, count]) => ({
      name: status,
      value: count,
      color: STATUS_STYLES[status]?.chart || "#94A3B8",
    }));

  const allStatuses = ["CONFIRMED", "SCHEDULED", "IN_PROGRESS", "COMPLETED", "CANCELLED", "NO_SHOW"];
  const overviewItems = allStatuses.map((status) => ({
    status,
    count: statusCounts[status] || 0,
    pct: stats.todayTotal > 0 ? (((statusCounts[status] || 0) / stats.todayTotal) * 100).toFixed(1) : "0",
  }));

  const inProgress = statusCounts.IN_PROGRESS || 0;
  const othersCount = (statusCounts.CANCELLED || 0) + (statusCounts.NO_SHOW || 0) + (statusCounts.RESCHEDULED || 0);

  const currentScheduleAppointments = useMemo(() => {
    return getUniqueAppointments(scheduleByDoctor.flatMap(g => g.appointments || []));
  }, [scheduleByDoctor]);
  const currentAppointmentsCount = currentScheduleAppointments.length;

  return (
    <div className="space-y-5 sm:space-y-6 pb-8 font-sans w-full">
      {/* Dashboard Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-500 mt-1">Welcome back! Here&apos;s what&apos;s happening at your clinic {timeFilter === 'today' ? 'today' : timeFilter === 'week' ? 'this week' : timeFilter === 'month' ? 'this month' : 'this year'}.</p>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          title="Total Patients"
          value={stats.totalPatients}
          icon={Users}
          iconBg="bg-emerald-50"
          iconColor="text-emerald-600"
          delay="0ms"
        />
        <StatCard
          title={timeFilter === "today" ? "Today's Appointments" : timeFilter === "week" ? "This Week's Appointments" : timeFilter === "month" ? "This Month's Appointments" : "This Year's Appointments"}
          value={stats.todayTotal}
          icon={Calendar}
          iconBg="bg-blue-50"
          iconColor="text-blue-600"
          delay="50ms"
        />
        <StatCard
          title="Completed"
          value={stats.completed}
          icon={CheckCircle2}
          iconBg="bg-emerald-50"
          iconColor="text-emerald-600"
          subtextColor="text-emerald-600"
          delay="100ms"
        />
        <StatCard
          title="Pending"
          value={stats.pending}
          icon={Clock}
          iconBg="bg-amber-50"
          iconColor="text-amber-600"
          subtextColor="text-amber-600"
          delay="150ms"
        />
      </div>

      {/* Main Content Calendar & Timeline - FULL WIDTH (col-span-12) */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col w-full animate-fade-in-up"
        style={{ animationFillMode: 'both', animationDelay: '200ms' }}
      >
        {/* Scheduler Header */}
        <div className="p-4 sm:p-5 lg:p-6 border-b border-slate-100 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3.5 sm:gap-4 bg-white shrink-0">
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0 min-w-0 sm:w-[220px] lg:w-[240px] xl:w-[250px]">
            <div className="w-8.5 h-8.5 sm:w-9 sm:h-9 rounded-lg bg-slate-50 flex items-center justify-center border border-slate-150 shrink-0">
              <Calendar className="h-4 w-4 text-slate-700" />
            </div>
            <div className="min-w-0">
              <h2 className="text-xs sm:text-sm xl:text-[15px] font-extrabold text-slate-900 tracking-tight leading-snug whitespace-nowrap flex items-center gap-2">
                <span>
                  {timeFilter === "today"
                    ? formatHeaderTitleDate(selectedDate)
                    : timeFilter === "week"
                      ? getWeekRangeDetails(selectedDate).title
                      : timeFilter === "month"
                        ? getMonthRangeDetails(selectedDate).title
                        : getYearRangeDetails(selectedDate).title}
                </span>
              </h2>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">
                {timeFilter === "today"
                  ? formatHeaderSubtitleDate(selectedDate)
                  : timeFilter === "week"
                    ? getWeekRangeDetails(selectedDate).subtitle
                    : timeFilter === "month"
                      ? getMonthRangeDetails(selectedDate).subtitle
                      : getYearRangeDetails(selectedDate).subtitle}
              </p>
            </div>
          </div>

          {/* Controls (Navigation & Views & Filters) */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 xl:justify-end shrink-0">
            {/* Dropdown Filters inside header */}
            <div className="flex items-center gap-2 shrink-0">
              <FilterSelect
                value={branchFilter}
                onChange={handleBranchChange}
                options={[{ value: "all", label: "All Branches" }, ...branches.map((b) => ({ value: b.id, label: b.name }))]}
                icon={Building2}
                placeholder="Branch"
              />
              <FilterSelect
                value={doctorFilter}
                onChange={setDoctorFilter}
                options={[
                  { value: "all", label: "All Doctors" },
                  ...doctors
                    .filter((d) => {
                      if (branchFilter === "all") return true;
                      return d.branches?.some((b) => b.id === branchFilter);
                    })
                    .map((d) => ({
                      value: d.id,
                      label: `Dr. ${d.first_name} ${d.last_name || ""}`.trim(),
                    })),
                ]}
                icon={Stethoscope}
                placeholder="Doctor"
              />
            </div>

            {/* Date Navigation & View Tabs grouped together with locked dimensions */}
            <div className="flex items-center gap-2 shrink-0">
              {/* Date Navigation */}
              <div className="flex items-center bg-slate-100/80 p-0.5 sm:p-1 rounded-xl border border-slate-200/40 shrink-0">
                <button
                  type="button"
                  onClick={handlePrevDate}
                  className="p-1 sm:p-1.5 rounded-lg hover:bg-white hover:shadow-sm text-slate-500 hover:text-slate-800 transition-all cursor-pointer"
                >
                  <ChevronLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleSetToday}
                  className="w-[50px] sm:w-[56px] py-1 text-xs font-bold text-slate-700 hover:text-slate-900 rounded-lg hover:bg-white hover:shadow-sm transition-all cursor-pointer text-center shrink-0"
                >
                  {timeFilter === "today" ? "Today" : timeFilter === "week" ? "Week" : timeFilter === "month" ? "Month" : "Year"}
                </button>
                <button
                  type="button"
                  onClick={handleNextDate}
                  className="p-1 sm:p-1.5 rounded-lg hover:bg-white hover:shadow-sm text-slate-500 hover:text-slate-800 transition-all cursor-pointer"
                >
                  <ChevronRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </button>
              </div>

            {/* View Tabs */}
            <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200/40 select-none">
              {[
                { id: "today", label: "Day" },
                { id: "week", label: "Week" },
                { id: "month", label: "Month" },
                { id: "year", label: "Year" }
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleViewChange(tab.id)}
                  className={`relative px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer rounded-lg border border-transparent ${timeFilter === tab.id
                    ? "text-blue-600 font-extrabold"
                    : "text-slate-500 hover:text-slate-800"
                    }`}
                >
                  {timeFilter === tab.id && (
                    <motion.div
                      layoutId="dashboard-tab-indicator"
                      className="absolute inset-0 rounded-lg bg-white border border-slate-200/20 shadow-sm"
                      initial={false}
                      transition={{ type: "spring", stiffness: 500, damping: 35 }}
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

        {/* Scheduler Body Container */}
        <div className="flex-1 min-h-[520px] bg-slate-50/10 relative overflow-hidden">
          {loading ? (
            <div className="absolute inset-0 flex items-center justify-center bg-white/50 z-20">
              <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            </div>
          ) : (
            (() => {
              const flatAppts = getUniqueAppointments(scheduleByDoctor.flatMap(g => g.appointments || []));

              let combinedShifts = [];
              if (doctorFilter === "all") {
                Object.values(doctorSchedules).forEach(shifts => {
                  combinedShifts = combinedShifts.concat(shifts);
                });
              } else {
                combinedShifts = doctorSchedules[doctorFilter] || [];
              }
              const timelineHours = getTimelineHours(flatAppts, combinedShifts);

              if (timeFilter === "today") {
                return (
                  <DayView
                    appointments={flatAppts}
                    timelineHours={timelineHours}
                    onStatusChange={handleStatusChange}
                    onReschedule={setRescheduleAppointment}
                    onSlotClick={({ startTime }) => handleOpenBookDialog(selectedDate, startTime)}
                    onViewInfo={setInfoAppointment}
                    onApptDrop={handleApptDrop}
                    selectedDate={selectedDate}
                    branchFilter={branchFilter}
                    branches={branches}
                  />
                );
              } else if (timeFilter === "week") {
                return (
                  <WeekView
                    appointments={flatAppts}
                    selectedDate={selectedDate}
                    timelineHours={timelineHours}
                    onDateSelect={(date) => {
                      setSelectedDate(date);
                      const [y, m] = date.split("-").map(Number);
                      setCalendarMonth(new Date(y, m - 1, 1));
                    }}
                    onStatusChange={handleStatusChange}
                    onReschedule={setRescheduleAppointment}
                    onSlotClick={({ date, startTime }) => handleOpenBookDialog(date, startTime)}
                    onViewInfo={setInfoAppointment}
                    onApptDrop={handleApptDrop}
                    branchFilter={branchFilter}
                    branches={branches}
                  />
                );
              } else if (timeFilter === "month") {
                return (
                  <MonthView
                    appointments={flatAppts}
                    selectedDate={selectedDate}
                    onCellClick={(date) => handleOpenBookDialog(date, null)}
                    onAppointmentClick={(appt) => setInfoAppointment(appt)}
                    onMoreClick={(date) => {
                      setSelectedDate(date);
                      const [y, m] = date.split("-").map(Number);
                      setCalendarMonth(new Date(y, m - 1, 1));
                      setTimeFilter("today");
                    }}
                    branchFilter={branchFilter}
                    branches={branches}
                  />
                );
              } else {
                return (
                  <YearView
                    appointments={flatAppts}
                    selectedDate={selectedDate}
                    onMonthSelect={(firstDayStr) => {
                      setSelectedDate(firstDayStr);
                      setTimeFilter("month");
                      const [y, m] = firstDayStr.split("-").map(Number);
                      setCalendarMonth(new Date(y, m - 1, 1));
                    }}
                    branchFilter={branchFilter}
                    branches={branches}
                  />
                );
              }
            })()
          )}
        </div>
      </div>

      {/* Row 4: Appointment Overview (Pie Chart) & Upcoming Appointments (List) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 sm:gap-6">
        <div
          className="xl:col-span-6 bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col animate-fade-in-up"
          style={{ animationFillMode: 'both', animationDelay: '300ms' }}
        >
          <div className="px-4 sm:px-5 py-4 border-b border-slate-100 flex items-center gap-2">
            <Activity className="h-5 w-5 text-blue-600" />
            <h2 className="text-sm font-bold text-slate-900 tracking-wide uppercase">Appointment Overview</h2>
          </div>
          <div className="p-4 sm:p-5 flex-1">
            {loading && stats.todayTotal === 0 ? (
              <div className="flex items-center justify-center py-16">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
              </div>
            ) : stats.todayTotal === 0 ? (
              <div className="text-center py-10 text-slate-500 text-sm">No appointments {timeFilter === 'today' ? 'today' : timeFilter === 'week' ? 'this week' : 'this month'}</div>
            ) : (
              <>
                <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
                  <div className="w-full sm:w-[180px] h-[180px] relative shrink-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={chartData.length > 0 ? chartData : [{ name: "EMPTY", value: 1, color: "#E2E8F0" }]}
                          cx="50%"
                          cy="50%"
                          innerRadius={58}
                          outerRadius={82}
                          paddingAngle={chartData.length > 1 ? 2 : 0}
                          dataKey="value"
                        >
                          {(chartData.length > 0 ? chartData : [{ name: "EMPTY", value: 1, color: "#E2E8F0" }]).map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="text-center">
                        <p className="text-2xl font-extrabold text-slate-900">{stats.todayTotal}</p>
                        <p className="text-xs text-slate-500 font-medium">Total</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex-1 w-full space-y-2.5">
                    {overviewItems.filter((i) => i.count > 0 || ["CONFIRMED", "SCHEDULED", "IN_PROGRESS"].includes(i.status)).map((item) => {
                      const style = STATUS_STYLES[item.status] || STATUS_STYLES.SCHEDULED;
                      return (
                        <div key={item.status} className="flex items-center justify-between text-sm gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: style.chart }} />
                            <span className="font-semibold text-slate-700 capitalize truncate">
                              {item.status.replace(/_/g, " ").toLowerCase()}
                            </span>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            <span className="font-bold text-slate-900">{item.count}</span>
                            <span className="text-slate-400 text-xs w-10 text-right">{item.pct}%</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 mt-5 pt-4 border-t border-slate-100">
                  {[
                    { label: "Total", value: stats.todayTotal },
                    { label: "Completed", value: stats.completed },
                    { label: "Pending", value: stats.pending },
                    { label: "In Progress", value: inProgress },
                    { label: "Others", value: othersCount },
                  ].map((item) => (
                    <div key={item.label} className="text-center px-1">
                      <p className="text-base sm:text-lg font-extrabold text-slate-900">{item.value}</p>
                      <p className="text-[9px] sm:text-[10px] font-bold text-slate-500 uppercase leading-tight mt-0.5">{item.label}</p>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        <div
          className="xl:col-span-6 bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col animate-fade-in-up"
          style={{ animationFillMode: 'both', animationDelay: '350ms' }}
        >
          <div className="px-4 sm:px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <CalendarClock className="h-5 w-5 text-blue-600" />
              <h2 className="text-sm font-bold text-slate-900 tracking-wide uppercase">Upcoming Appointments</h2>
            </div>
            <Link href="/dashboard/appointments" className="text-xs font-bold text-blue-600 hover:text-blue-700 shrink-0">
              View All
            </Link>
          </div>
          <div className="divide-y divide-slate-100 flex-1 overflow-y-auto">
            {loading && upcomingAppointments.length === 0 ? (
              <div className="flex items-center justify-center py-10">
                <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
              </div>
            ) : upcomingAppointments.length === 0 ? (
              <div className="px-5 py-10 text-center">
                <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center mx-auto mb-3">
                  <CalendarDays className="h-7 w-7 text-blue-400" />
                </div>
                <p className="text-sm font-medium text-slate-500">No upcoming appointments</p>
              </div>
            ) : (
              upcomingAppointments.map((appt) => (
                <div key={appt.id} className="px-4 sm:px-5 py-4 hover:bg-slate-50/50 transition-colors">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-blue-600">
                        {formatTime(getAppointmentTime(appt))} · {formatShortDate(getAppointmentTime(appt))}
                      </p>
                      <button
                        type="button"
                        onClick={() => router.push(`/dashboard/patients/${appt.patient?.id}`)}
                        className="font-bold text-slate-900 hover:text-blue-600 transition-colors text-sm mt-0.5 text-left truncate block w-full"
                      >
                        {getPatientName(appt.patient)}
                        {appt.patient?.file_number && (
                          <span className="text-slate-500 font-medium"> #{appt.patient.file_number}</span>
                        )}
                      </button>
                      {getAppointmentReason(appt) !== "—" && (
                        <p className="text-xs text-slate-500 mt-0.5 truncate">{getAppointmentReason(appt)}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Row 5: Quick Actions & Clinic At A Glance */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 sm:gap-6">
        {/* Quick Actions */}
        <div
          className="xl:col-span-6 bg-white rounded-xl border border-slate-200/80 shadow-sm p-4 sm:p-5 animate-fade-in-up"
          style={{ animationFillMode: 'both', animationDelay: '400ms' }}
        >
          <h2 className="text-sm font-bold text-slate-900 tracking-wide uppercase mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: "New Appointment", icon: Calendar, action: () => setShowBookDialog(true), color: "bg-blue-50 text-blue-600" },
              { label: "Add Patient", icon: Plus, action: () => setShowRegisterDialog(true), color: "bg-emerald-50 text-emerald-600" },
              ...(isFinanceVisible ? [
                { label: "Billing", icon: DollarSign, href: "/dashboard/finance", color: "bg-violet-50 text-violet-600" },
                { label: "Reports", icon: BarChart3, href: "/dashboard/finance", color: "bg-amber-50 text-amber-600" },
              ] : []),
            ].map((item) => (
              item.href ? (
                <Link
                  key={item.label}
                  href={item.href}
                  className="flex flex-col items-center justify-center gap-2.5 p-4 sm:p-5 rounded-xl border border-slate-200 hover:border-blue-200 hover:bg-blue-50/30 transition-all group min-h-[100px]"
                >
                  <div className={`w-11 h-11 rounded-xl ${item.color} flex items-center justify-center group-hover:scale-105 transition-transform`}>
                    <item.icon size={22} />
                  </div>
                  <span className="text-xs font-bold text-slate-700 text-center leading-tight">{item.label}</span>
                </Link>
              ) : (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.action}
                  className="flex flex-col items-center justify-center gap-2.5 p-4 sm:p-5 rounded-xl border border-slate-200 hover:border-blue-200 hover:bg-blue-50/30 transition-all group min-h-[100px]"
                >
                  <div className={`w-11 h-11 rounded-xl ${item.color} flex items-center justify-center group-hover:scale-105 transition-transform`}>
                    <item.icon size={22} />
                  </div>
                  <span className="text-xs font-bold text-slate-700 text-center leading-tight">{item.label}</span>
                </button>
              )
            ))}
          </div>
        </div>

        {/* Clinic At A Glance */}
        <div
          className="xl:col-span-6 bg-white rounded-xl border border-slate-200/80 shadow-sm p-4 sm:p-5 min-w-0 animate-fade-in-up"
          style={{ animationFillMode: 'both', animationDelay: '450ms' }}
        >
          <h2 className="text-sm font-bold text-slate-900 tracking-wide uppercase mb-4">Clinic At A Glance</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 min-w-0">
            {[
              { label: "Working Hours Today", value: clinicInfo.workingHours, icon: Clock, iconBg: "bg-blue-50", iconColor: "text-blue-600" },
              { label: "On Duty Doctors", value: `${clinicInfo.onDutyDoctors} Doctor${clinicInfo.onDutyDoctors !== 1 ? "s" : ""}`, icon: Users, iconBg: "bg-emerald-50", iconColor: "text-emerald-600" },
              { label: "Current Branch", value: clinicInfo.currentBranch, icon: Building2, iconBg: "bg-violet-50", iconColor: "text-violet-600" },
              { label: "Clinic", value: clinicInfo.orgName || "—", icon: Landmark, iconBg: "bg-amber-50", iconColor: "text-amber-600" },
            ].map((item) => (
              <div key={item.label} className="flex items-start gap-3 p-3 sm:p-4 rounded-xl bg-slate-50/80 border border-slate-100 min-w-0">
                <div className={`w-10 h-10 rounded-xl ${item.iconBg} flex items-center justify-center shrink-0`}>
                  <item.icon className={`h-5 w-5 ${item.iconColor}`} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide leading-tight">{item.label}</p>
                  <p className="text-sm font-bold text-slate-900 mt-1 leading-snug">{item.value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>



      {/* Dialogs */}
      {showBookDialog && (
        <BookAppointmentDialog
          isOpen={showBookDialog}
          onClose={() => {
            setShowBookDialog(false);
            setPrefilledBooking(null);
          }}
          onSuccess={fetchDashboard}
          prefilledDate={prefilledBooking?.date}
          prefilledTime={prefilledBooking?.time}
          prefilledDoctorId={prefilledBooking?.doctor_id}
          prefilledBranchId={prefilledBooking?.branch_id}
        />
      )}
      {showRegisterDialog && (
        <RegisterPatientDialog
          isOpen={showRegisterDialog}
          onClose={() => setShowRegisterDialog(false)}
          onSuccess={fetchDashboard}
          branches={branches}
        />
      )}
      {rescheduleAppointment && (
        <RescheduleDialog
          isOpen={!!rescheduleAppointment}
          appointment={rescheduleAppointment}
          onClose={() => setRescheduleAppointment(null)}
          onSuccess={fetchDashboard}
        />
      )}
      <AnimatePresence>
        {infoAppointment && (
          <AppointmentInfoModal
            record={infoAppointment}
            onClose={() => setInfoAppointment(null)}
            onSuccess={fetchDashboard}
            allowEditDelete={true}
          />
        )}
      </AnimatePresence>

      {showHolidaysModal && (
        <IndianHolidaysModal
          isOpen={showHolidaysModal}
          onClose={() => setShowHolidaysModal(false)}
          onSelectDate={handleJumpToHolidayDate}
          branchFilter={branchFilter}
          branches={branches}
        />
      )}
    </div>
  );
}
