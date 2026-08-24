"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
} from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, AreaChart, Area } from "recharts";
import Cookies from "js-cookie";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { useFeatureAccess } from "@/hooks/useFeatureAccess";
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
import { getDayOfWeekFromDate } from "@/lib/slot-utils";
function formatTimeDisplay(isoString) {
  return formatTime(isoString).replace(/\s(am|pm)$/i, (_, meridiem) => ` ${meridiem.toUpperCase()}`);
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
    <div className="relative min-w-[160px]" ref={ref}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between w-full min-h-[38px] px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white hover:bg-slate-50 transition-all"
      >
        <div className="flex items-center gap-2 truncate">
          {Icon && <Icon className="h-4 w-4 text-slate-400 shrink-0" />}
          <span className="font-medium text-slate-700 truncate">{selected?.label || placeholder}</span>
        </div>
      </button>
      {isOpen && (
        <div className="absolute z-50 mt-1 w-full bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden py-1 max-h-60 overflow-y-auto">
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

function StatCard({ title, value, subtext, icon: Icon, iconBg, iconColor, subtextColor = "text-emerald-600", sparkStroke, sparkFill, delay = "0ms" }) {
  const sparkData = generateSparklineData(value, title.length);
  return (
    <div 
      className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-4 sm:p-5 flex items-center justify-between gap-3 animate-fade-in-up"
      style={{ animationFillMode: 'both', animationDelay: delay }}
    >
      <div className="flex items-center gap-3 sm:gap-4 min-w-0">
        <div className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full ${iconBg} flex items-center justify-center shrink-0`}>
          <Icon className={`h-5 w-5 sm:h-6 sm:w-6 ${iconColor}`} />
        </div>
        <div className="min-w-0">
          <p className="text-xs sm:text-sm font-medium text-slate-500">{title}</p>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">{value}</p>
          {subtext && <p className={`text-[11px] sm:text-xs font-semibold mt-0.5 ${subtextColor}`}>{subtext}</p>}
        </div>
      </div>
      <MiniSparkline data={sparkData} strokeColor={sparkStroke} fillColor={sparkFill} />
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

  return (
    <div className={`flex flex-col p-4 rounded-xl border border-slate-200/80 hover:shadow-sm transition-all ${cardBg} relative overflow-hidden h-full`}>
      {/* Accent left indicator */}
      <div className={`absolute left-0 top-0 bottom-0 w-1 ${borderBarBg}`} />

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
          <span className={`w-2 h-2 rounded-full ${STATUS_BORDER_COLORS[appt.status] || "bg-slate-400"}`}></span>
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

export default function DashboardContent() {
  const router = useRouter();
  // ફીચર પરમિશન ચેક કરવા માટે useFeatureAccess હૂક
  const { hasAccess } = useFeatureAccess();
  const [isFinanceVisible, setIsFinanceVisible] = useState(false);

  useEffect(() => {
    // ફાઇનાન્સ ફીચરની પરમિશન ચેક કરો
    setIsFinanceVisible(hasAccess("finance_mgmt"));
  }, [hasAccess]);


  const [loading, setLoading] = useState(true);
  const [branches, setBranches] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [branchFilter, setBranchFilter] = useState("all");
  const [doctorFilter, setDoctorFilter] = useState("all");
  const [timeFilter, setTimeFilter] = useState("today");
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
  const [showRegisterDialog, setShowRegisterDialog] = useState(false);
  const [rescheduleAppointment, setRescheduleAppointment] = useState(null);

  const handlePrevDay = () => {
    const current = parseLocalYYYYMMDD(selectedDate);
    current.setDate(current.getDate() - 1);
    const prevStr = toLocalYYYYMMDD(current);
    setSelectedDate(prevStr);

    // Auto-sync calendar month if date goes out of currently viewed month
    const [y, m] = prevStr.split("-").map(Number);
    setCalendarMonth(new Date(y, m - 1, 1));
  };

  const handleNextDay = () => {
    const current = parseLocalYYYYMMDD(selectedDate);
    current.setDate(current.getDate() + 1);
    const nextStr = toLocalYYYYMMDD(current);
    setSelectedDate(nextStr);

    // Auto-sync calendar month if date goes out of currently viewed month
    const [y, m] = nextStr.split("-").map(Number);
    setCalendarMonth(new Date(y, m - 1, 1));
  };

  const handleSetToday = () => {
    const today = new Date();
    setSelectedDate(toLocalYYYYMMDD(today));
    setCalendarMonth(today);
  };

  const fetchDashboard = useCallback(async (skipCache = false) => {
    if (!skipCache) setLoading(true);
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
        : `/appointments?date_from=${startDate}&date_to=${endDate}&`;
      if (branchFilter !== "all") todayUrl += `branch_id=${branchFilter}&`;

      let yesterdayUrl = `/appointments?date_from=${yesterday}&date_to=${yesterday}&`;
      if (branchFilter !== "all") yesterdayUrl += `branch_id=${branchFilter}&`;

      let upcomingUrl = `/appointments?date_from=${toDateString(tomorrow)}&date_to=${toDateString(nextWeek)}&`;
      if (branchFilter !== "all") upcomingUrl += `branch_id=${branchFilter}&`;

      const skipStaticCache = skipCache && (branches.length === 0 || doctors.length === 0 || !clinicInfo.orgName);
      const staticFetchOpts = { skipCache: skipStaticCache };
      const fetchOpts = { skipCache };

      const [meRes, branchesRes, doctorsRes, patientsRes, todayRes, yesterdayRes, upcomingRes] = await Promise.all([
        apiFetch("/auth/me", staticFetchOpts),
        apiFetch("/branches", staticFetchOpts),
        apiFetch("/staff?role=DOCTOR&is_active=true", staticFetchOpts),
        apiFetch("/patients", staticFetchOpts),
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

        const sDate = new Date(startDate);
        const eDate = new Date(endDate);
        eDate.setHours(23, 59, 59, 999);

        const filteredPatients = records.filter(p => {
          if (!p.created_at) return false;
          const created = new Date(p.created_at);
          return created >= sDate && created <= eDate;
        });

        totalPatients = filteredPatients.length;

        const monthStart = getMonthStart();
        newPatientsThisMonth = records.filter((p) => {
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
          .filter((a) => !["CANCELLED", "COMPLETED", "NO_SHOW"].includes(a.status))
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

  useEffect(() => {
    let isMounted = true;
    fetchDashboard(false).then((allFromCache) => {
      if (allFromCache && isMounted) {
        // Trigger background refresh if we served from cache
        fetchDashboard(true);
      }
    });
    return () => { isMounted = false; };
  }, [fetchDashboard]);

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

  // Removed DashboardSkeleton to allow instant UI loading

  return (
    <div className="space-y-5 sm:space-y-6 pb-8 font-sans w-full">
      {/* Dashboard Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-500 mt-1">Welcome back! Here's what's happening at your clinic {timeFilter === 'today' ? 'today' : timeFilter === 'week' ? 'this week' : 'this month'}.</p>
        </div>
        <div className="flex bg-slate-100 p-1 rounded-lg shrink-0">
          <button onClick={() => setTimeFilter("today")} className={`px-4 py-1.5 text-sm font-semibold rounded-md transition-all ${timeFilter === "today" ? "bg-white shadow-sm text-slate-900" : "text-slate-500 hover:text-slate-700"}`}>Today</button>
          <button onClick={() => setTimeFilter("week")} className={`px-4 py-1.5 text-sm font-semibold rounded-md transition-all ${timeFilter === "week" ? "bg-white shadow-sm text-slate-900" : "text-slate-500 hover:text-slate-700"}`}>Week</button>
          <button onClick={() => setTimeFilter("month")} className={`px-4 py-1.5 text-sm font-semibold rounded-md transition-all ${timeFilter === "month" ? "bg-white shadow-sm text-slate-900" : "text-slate-500 hover:text-slate-700"}`}>Month</button>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Patients"
          value={stats.totalPatients}
          icon={Users}
          iconBg="bg-emerald-50"
          iconColor="text-emerald-600"
          sparkStroke="#10B981"
          sparkFill="#10B98120"
          delay="0ms"
        />
        <StatCard
          title={timeFilter === "today" ? "Today's Appointments" : timeFilter === "week" ? "This Week's Appointments" : "This Month's Appointments"}
          value={stats.todayTotal}
          icon={Calendar}
          iconBg="bg-blue-50"
          iconColor="text-blue-600"
          sparkStroke="#3B82F6"
          sparkFill="#3B82F620"
          delay="50ms"
        />
        <StatCard
          title="Completed"
          value={stats.completed}
          icon={CheckCircle2}
          iconBg="bg-emerald-50"
          iconColor="text-emerald-600"
          subtextColor="text-emerald-600"
          sparkStroke="#10B981"
          sparkFill="#10B98120"
          delay="100ms"
        />
        <StatCard
          title="Pending"
          value={stats.pending}
          icon={Clock}
          iconBg="bg-amber-50"
          iconColor="text-amber-600"
          subtextColor="text-amber-600"
          sparkStroke="#F59E0B"
          sparkFill="#F59E0B20"
          delay="150ms"
        />
      </div>

      {/* Main Content Calendar & Timeline - FULL WIDTH (col-span-12) */}
      <div className="grid grid-cols-1 2xl:grid-cols-12 min-[1800px]:grid-cols-[minmax(350px,400px)_1fr] gap-5 sm:gap-6">
        {/* Left Column: Calendar & Filters parent card container */}
        <div 
          className="2xl:col-span-3 min-[1800px]:col-span-1 bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 sm:p-5 flex flex-col gap-5 select-none animate-fade-in-up"
          style={{ animationFillMode: 'both', animationDelay: '200ms' }}
        >
          <div className="flex flex-col md:flex-row 2xl:flex-col gap-5">
            <div className="flex flex-col gap-3 flex-1 2xl:flex-none">
              <MiniCalendar
                selectedDate={selectedDate}
                onDateSelect={(date) => {
                  setSelectedDate(date);
                  const [y, m] = date.split("-").map(Number);
                  setCalendarMonth(new Date(y, m - 1, 1));
                }}
                calendarMonth={calendarMonth}
                setCalendarMonth={setCalendarMonth}
              />
            </div>

            {/* Filters & Action Wrapper */}
            <div className="flex-1 2xl:flex-none flex flex-col gap-4 md:self-start 2xl:self-stretch w-full">
              {/* Filters Card Container */}
              <div className="bg-slate-50/30 rounded-xl border border-slate-200/60 p-4 space-y-3.5 w-full">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide">Filters</h3>
                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Branch</label>
                    <FilterSelect
                      value={branchFilter}
                      onChange={setBranchFilter}
                      options={[
                        { value: "all", label: "All Branches" },
                        ...branches.map((b) => ({ value: b.id, label: b.name })),
                      ]}
                      icon={Building2}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Doctor</label>
                    <FilterSelect
                      value={doctorFilter}
                      onChange={setDoctorFilter}
                      options={[
                        { value: "all", label: "All Doctors" },
                        ...doctors.map((d) => ({
                          value: d.id,
                          label: `Dr. ${d.first_name} ${d.last_name || ""}`.trim(),
                        })),
                      ]}
                      icon={Stethoscope}
                    />
                  </div>

                </div>
              </div>

              {/* Mobile/Tablet Add Appointment Button */}
              <button
                type="button"
                onClick={() => setShowBookDialog(true)}
                className="2xl:hidden w-full flex items-center justify-center gap-2 px-4 py-3 bg-white border border-blue-600 hover:bg-blue-50 text-blue-600 font-extrabold rounded-xl shadow-sm hover:shadow transition-all text-sm h-[44px]"
              >
                <Plus size={16} />
                Add Appointment
              </button>
            </div>
          </div>

          {/* Add Appointment Button (Desktop 2xl+) */}
          <button
            type="button"
            onClick={() => setShowBookDialog(true)}
            className="hidden 2xl:flex w-full items-center justify-center gap-2 px-4 py-3 bg-white border border-blue-600 hover:bg-blue-50 text-blue-600 font-extrabold rounded-xl shadow-sm hover:shadow transition-all text-sm h-[44px] mt-auto"
          >
            <Plus size={16} />
            Add Appointment
          </button>
        </div>

        {/* Right Column: Daily Timeline Schedule */}
        <div 
          className="2xl:col-span-9 min-[1800px]:col-span-1 bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col self-stretch w-full animate-fade-in-up"
          style={{ animationFillMode: 'both', animationDelay: '250ms' }}
        >
          {/* Header */}
          <div className="px-4 sm:px-5 py-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50/40 shrink-0">
            <div className="flex flex-col justify-center">
              <span className="text-sm font-bold text-black uppercase tracking-wider mb-0.5">Appointments</span>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-base sm:text-lg font-extrabold text-slate-800 tracking-tight">{formatHeaderDate(selectedDate)}</h2>
              </div>
            </div>

            {/* Header filters */}
            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold text-slate-400 shrink-0">Branch:</span>
                <FilterSelect
                  value={branchFilter}
                  onChange={setBranchFilter}
                  options={[
                    { value: "all", label: "All Branches" },
                    ...branches.map((b) => ({ value: b.id, label: b.name })),
                  ]}
                  icon={Building2}
                />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold text-slate-400 shrink-0">Doctor:</span>
                <FilterSelect
                  value={doctorFilter}
                  onChange={setDoctorFilter}
                  options={[
                    { value: "all", label: "All Doctors" },
                    ...doctors.map((d) => ({
                      value: d.id,
                      label: `Dr. ${d.first_name} ${d.last_name || ""}`.trim(),
                    })),
                  ]}
                  icon={Stethoscope}
                />
              </div>
            </div>
          </div>

          {/* Schedule timeline */}
          <div className="flex-1 p-4 sm:p-5 space-y-4 max-h-[620px] overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center py-16">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
              </div>
            ) : scheduleByDoctor.length === 0 ? (
              <div className="text-center py-16">
                <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-3">
                  <Calendar className="h-8 w-8 text-slate-300" />
                </div>
                <h3 className="text-lg font-bold text-slate-800">No appointments scheduled</h3>
                <p className="text-sm text-slate-500 mt-1">Schedule is clear for the selected date and filters.</p>
              </div>
            ) : (
              (() => {
                const displayGroups = doctorFilter === "all"
                  ? [{
                    isCombined: true,
                    appointments: scheduleByDoctor.flatMap(g => g.appointments),
                  }]
                  : scheduleByDoctor;

                return displayGroups.map((group) => {
                  let combinedShifts = [];
                  if (group.isCombined) {
                    Object.values(doctorSchedules).forEach(shifts => {
                      combinedShifts = combinedShifts.concat(shifts);
                    });
                  } else {
                    combinedShifts = doctorSchedules[group.doctor?.id] || [];
                  }
                  const timelineHours = getTimelineHours(group.appointments, combinedShifts);

                  return (
                    <div key={group.isCombined ? "all-doctors" : (group.doctor?.id || group.doctor?.first_name)} className="border border-slate-200 rounded-xl overflow-hidden bg-white mb-6 last:mb-0 shadow-sm">
                      <div className="flex items-center gap-3 px-4 py-3 bg-slate-50/50 border-b border-slate-200">
                        <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 font-extrabold text-sm border border-blue-100 shadow-sm">
                          {group.isCombined ? <Users className="h-4 w-4" /> : getDoctorInitials(group.doctor)}
                        </div>
                        <div className="min-w-0">
                          <p className="font-extrabold text-slate-900 truncate text-sm sm:text-base">
                            {group.isCombined ? "All Doctors Schedule" : getDoctorName(group.doctor)}
                          </p>
                          <p className="text-xs text-slate-500 truncate mt-0.5">
                            {group.isCombined ? "Clinic Overview" : (group.doctor?.specialization || "General Dentist")}
                          </p>
                        </div>
                        <div className="ml-auto">
                          <span className="px-3 py-1 text-[11px] font-bold text-blue-600 bg-blue-50 border border-blue-100 rounded-full">
                            {group.appointments.length} Appointment{group.appointments.length !== 1 ? "s" : ""}
                          </span>
                        </div>
                      </div>

                      {/* Timeline grid */}
                      <div className="divide-y divide-slate-100">
                        {timelineHours.map(({ value: hourVal, label: hourLabel, phase }, index) => {
                          const prevPhase = index > 0 ? timelineHours[index - 1].phase : null;
                          const showPhaseHeader = phase !== prevPhase;
                          const hourAppointments = group.appointments.filter(appt => getAppointmentHour(appt) === hourVal);
                          return (
                            <React.Fragment key={hourVal}>
                              {showPhaseHeader && (
                                <div className="bg-slate-100/80 px-4 py-1.5 text-[10px] font-extrabold text-slate-500 uppercase tracking-widest border-t border-slate-200">
                                  {phase}
                                </div>
                              )}
                              <div className="flex items-stretch min-h-[72px] border-t border-slate-150/30 first:border-t-0">
                                <div className="w-[88px] pr-4 py-4 text-right shrink-0 border-r border-slate-100 flex items-start justify-end select-none bg-slate-50/10">
                                  <span className="text-[11.5px] font-extrabold text-slate-400">{hourLabel}</span>
                                </div>
                                <div className="flex-1 p-2 bg-slate-50/20 overflow-x-auto min-w-0 styled-scrollbar">
                                  <div className="flex gap-3 items-stretch min-h-full">
                                    {hourAppointments.length > 0 ? (
                                      hourAppointments.map((appt) => (
                                        <div key={appt.id} className="w-[320px] sm:w-[360px] shrink-0 flex flex-col justify-center">
                                          <AppointmentCard
                                            appt={appt}
                                            handleStatusChange={handleStatusChange}
                                            router={router}
                                            setRescheduleAppointment={setRescheduleAppointment}
                                            showDoctorName={group.isCombined}
                                          />
                                        </div>
                                      ))
                                    ) : (
                                      <div className="h-4" />
                                    )}
                                  </div>
                                </div>
                              </div>
                            </React.Fragment>
                          );
                        })}
                      </div>
                    </div>
                  );
                });
              })()
            )}
          </div>

          {/* Footer Navigation */}
          <Link
            href="/dashboard/appointments"
            className="flex items-center justify-center gap-1.5 text-sm font-bold text-blue-600 hover:text-blue-700 hover:bg-blue-50/50 transition-colors bg-blue-50/20 w-full py-4 border-t border-slate-100 mt-auto shrink-0"
          >
            View Full Schedule
            <ArrowRight size={14} />
          </Link>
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
                      <p className="text-xs text-slate-500 mt-0.5 truncate">{getAppointmentReason(appt)}</p>
                    </div>
                    <StatusDropdown
                      status={appt.status}
                      onChange={(s) => handleStatusChange(appt.id, s)}
                      align="right"
                    />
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
          onClose={() => setShowBookDialog(false)}
          onSuccess={fetchDashboard}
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
    </div>
  );
}
