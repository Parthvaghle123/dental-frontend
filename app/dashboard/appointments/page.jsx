"use client";

import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import {
  Calendar as CalendarIcon,
  Plus,
  Search,
  Filter,
  User,
  Building2,
  Clock,
  MoreVertical,
  MoreHorizontal,
  Loader2,
  Stethoscope,
  ChevronsUpDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { apiFetch, globalApiCache, updateCachedList } from "@/lib/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { formatTime, formatDate } from "@/lib/appointment-utils";
import { StatusDropdown } from "@/components/appointments/appointment-status";

import BookAppointmentDialog from "@/components/appointments/book-appointment-dialog";
import RescheduleDialog from "@/components/appointments/reschedule-dialog";
import AppointmentInfoModal from "@/components/appointments/appointment-info-modal";
import { CustomDatePicker } from "@/components/ui/custom-date-picker";
import Cookies from "js-cookie";

const getPaginationGroup = (currentPage, totalPages) => {
  if (totalPages <= 5) return Array.from({ length: totalPages }, (_, i) => i + 1);
  if (currentPage <= 3) return [1, 2, 3, 4, '...', totalPages];
  if (currentPage >= totalPages - 2) return [1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
  return [1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages];
};

const PaginationControls = ({ currentPage, totalPages, totalItems, itemsPerPage, onPageChange }) => {
  if (totalPages <= 1) return null;
  return (
    <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between bg-white rounded-b-xl">
      <span className="text-sm text-slate-500">
        Showing <span className="font-medium text-slate-900">{(currentPage - 1) * itemsPerPage + 1}</span> to <span className="font-medium text-slate-900">{Math.min(currentPage * itemsPerPage, totalItems)}</span> of <span className="font-medium text-slate-900">{totalItems}</span> appointments
      </span>

      <div className="flex items-center gap-2">
        <button
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage === 1}
          className="p-1.5 rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-1">
          {getPaginationGroup(currentPage, totalPages).map((item, index) => {
            if (item === '...') {
              return <span key={`ellipsis-${index}`} className="px-1 text-slate-400">...</span>;
            }
            return (
              <button
                key={item}
                onClick={() => onPageChange(item)}
                className={`h-8 w-8 rounded-md text-sm font-medium transition-colors cursor-pointer ${currentPage === item ? 'bg-blue-600 text-white border-blue-600' : 'border border-slate-200 text-slate-600 hover:bg-slate-50'}`}
              >
                {item}
              </button>
            );
          })}
        </div>

        <button
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage === totalPages}
          className="p-1.5 rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

const CustomSelect = ({ value, onChange, options, icon: Icon, className = "", disabled = false, placeholder = "Select...", searchable = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const ref = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setIsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedOption = options.find(o => o.value === value);
  const filteredOptions = searchable
    ? options.filter(o => o.label.toLowerCase().includes(searchTerm.toLowerCase()))
    : options;

  return (
    <div className={`relative ${className} ${disabled ? 'opacity-60 pointer-events-none' : ''}`} ref={ref}>
      <div
        className="flex items-center justify-between w-full min-h-[38px] px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white cursor-pointer focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500 transition-all hover:bg-slate-50"
        onClick={() => {
          setIsOpen(!isOpen);
          if (!isOpen) setSearchTerm("");
        }}
      >
        <div className="flex items-center gap-2 truncate pr-2">
          {Icon && <Icon className="h-4 w-4 text-slate-400 shrink-0" />}
          <span className={`font-medium truncate ${selectedOption ? 'text-slate-700' : 'text-slate-400 font-normal'}`}>
            {selectedOption?.label || placeholder}
          </span>
        </div>
        <ChevronsUpDown className="h-4 w-4 text-slate-400 shrink-0" />
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
            className="absolute z-[60] mt-1.5 w-full right-0 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden"
          >
            <div className="max-h-60 flex flex-col overflow-hidden">
              {searchable && (
                <div className="p-2 border-b border-slate-100 shrink-0">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-8 pr-3 py-1.5 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 bg-slate-50"
                      autoFocus
                    />
                  </div>
                </div>
              )}
              <div className="overflow-y-auto p-1.5 scrollbar-thin scrollbar-thumb-slate-200 flex-1">
                {filteredOptions.length === 0 ? (
                  <div className="px-3 py-3 text-sm text-slate-500 text-center">No options found</div>
                ) : (
                  filteredOptions.map((opt) => (
                    <div
                      key={opt.value}
                      className={`flex items-center px-3 py-2 text-sm rounded-lg cursor-pointer transition-colors ${value === opt.value
                        ? 'bg-blue-50 text-blue-700 font-semibold'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium'
                        }`}
                      onClick={() => {
                        onChange(opt.value);
                        setIsOpen(false);
                      }}
                    >
                      {opt.label}
                    </div>
                  ))
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const getLatestAppointmentsPerPatient = (appointments) => {
  if (!appointments || !Array.isArray(appointments)) return [];

  const statusPriority = {
    'IN_PROGRESS': 1,
    'CONFIRMED': 1,
    'SCHEDULED': 1,
    'COMPLETED': 2,
    'NO_SHOW': 3,
    'RESCHEDULED': 4,
    'CANCELLED': 4
  };

  const getPriority = (status) => statusPriority[status] || 99;

  const sorted = [...appointments].sort((a, b) => {
    const pA = getPriority(a.status);
    const pB = getPriority(b.status);
    if (pA !== pB) return pA - pB;

    const dateA = new Date(a.rescheduled_at || a.rescheduled_time || a.scheduled_at).getTime();
    const dateB = new Date(b.rescheduled_at || b.rescheduled_time || b.scheduled_at).getTime();
    return dateB - dateA;
  });

  const latestMap = new Map();

  sorted.forEach(appt => {
    const patientId = appt.patient?.id || appt.patient_id;
    if (patientId && !latestMap.has(patientId)) {
      latestMap.set(patientId, appt);
    }
  });

  return Array.from(latestMap.values());
};

export default function AppointmentsPage() {
  const router = useRouter();

  // UI State
  const [activeTab, setActiveTab] = useState("today");
  const [showBookDialog, setShowBookDialog] = useState(false);

  // Data State
  const [branches, setBranches] = useState([]);
  const [doctors, setDoctors] = useState([]);

  // Filters
  const [branchFilter, setBranchFilter] = useState(() => {
    if (typeof window !== "undefined") {
      const role = Cookies.get("user_role");
      if (role === "MAIN_ADMIN") {
        return "all";
      }
      return localStorage.getItem("active_branch_id") || "all";
    }
    return "all";
  });
  const [doctorFilter, setDoctorFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const [todayData, setTodayData] = useState([]);
  const [allAppointments, setAllAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Action states
  const [rescheduleAppointment, setRescheduleAppointment] = useState(null);
  const [infoAppointment, setInfoAppointment] = useState(null);

  const fetchFilters = async () => {
    try {
      const [branchesRes, doctorsRes] = await Promise.all([
        apiFetch("/branches"),
        apiFetch("/staff?role=DOCTOR&is_active=true")
      ]);
      if (branchesRes.ok) {
        const data = await branchesRes.json();
        setBranches(data.data || []);
      }
      if (doctorsRes.ok) {
        const data = await doctorsRes.json();
        setDoctors(data.data || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchTodaySchedule = async (skipCache = false) => {
    let url = "/appointments/today?";
    if (branchFilter !== "all") url += `branch_id=${branchFilter}&`;

    const hasCache = globalApiCache.get(url);
    if (!hasCache && !skipCache) setLoading(true);
    try {

      const res = await apiFetch(url, { skipCache });
      if (res.ok) {
        const data = await res.json();
        let filteredData = data.data;

        let flattenedAppointments = [];
        if (filteredData && filteredData.by_doctor) {
          filteredData.by_doctor.forEach(docGroup => {
            // frontend doctor filtering if api doesn't handle it
            if (doctorFilter !== "all" && docGroup.doctor?.id !== doctorFilter) return;

            const docAppts = docGroup.appointments.map(appt => ({
              ...appt,
              doctor: docGroup.doctor,
              branch: appt.branch || { name: branches.find(b => b.id === (branchFilter !== "all" ? branchFilter : appt.branch_id))?.name || "N/A" }
            }));
            flattenedAppointments = [...flattenedAppointments, ...docAppts];
          });
        }
        setTodayData(flattenedAppointments);
      }
      return res.fromCache;
    } catch (err) {
      console.error(err);
      toast.error("Failed to fetch today's schedule");
      return false;
    } finally {
      if (!skipCache) setLoading(false);
    }
  };

  const fetchAllAppointments = async (skipCache = false) => {
    let url = "/appointments?limit=1000&";
    if (branchFilter !== "all") url += `branch_id=${branchFilter}&`;
    if (doctorFilter !== "all") url += `doctor_id=${doctorFilter}&`;
    if (statusFilter !== "all") url += `status=${statusFilter}&`;
    if (dateFrom) url += `date_from=${dateFrom}&`;
    if (dateTo) url += `date_to=${dateTo}&`;

    const hasCache = globalApiCache.get(url);
    if (!hasCache && !skipCache) setLoading(true);
    try {

      const res = await apiFetch(url, { skipCache });
      if (res.ok) {
        const data = await res.json();
        setAllAppointments(data.data?.data || data.data?.items || data.data || []);
      }
      return res.fromCache;
    } catch (err) {
      console.error(err);
      toast.error("Failed to fetch appointments");
      return false;
    } finally {
      if (!skipCache) setLoading(false);
    }
  };

  useEffect(() => {
    fetchFilters();
  }, []);

  useEffect(() => {
    const handleBranchChanged = () => {
      if (typeof window !== "undefined") {
        const role = Cookies.get("user_role");
        if (role === "MAIN_ADMIN") {
          setBranchFilter("all");
        } else {
          setBranchFilter(localStorage.getItem("active_branch_id") || "all");
        }
      }
    };
    window.addEventListener("branchChanged", handleBranchChanged);
    return () => {
      window.removeEventListener("branchChanged", handleBranchChanged);
    };
  }, []);

  useEffect(() => {
    const role = typeof window !== "undefined" ? Cookies.get("user_role") : null;
    if (role !== "MAIN_ADMIN" && branches.length > 0 && (branchFilter === "all" || !branches.find(b => b.id === branchFilter))) {
      const stored = typeof window !== 'undefined' ? localStorage.getItem('active_branch_id') : null;
      const validStored = stored && branches.find(b => b.id === stored);
      const defaultBranchId = validStored ? stored : branches[0].id;
      setBranchFilter(defaultBranchId);
      if (typeof window !== 'undefined' && localStorage.getItem('active_branch_id') !== defaultBranchId) {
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
    let isMounted = true;
    if (activeTab === "today") {
      fetchTodaySchedule(false).then(c => {
        if (c && isMounted) fetchTodaySchedule(true);
      });
    } else {
      fetchAllAppointments(false).then(c => {
        if (c && isMounted) fetchAllAppointments(true);
      });
    }

    const interval = setInterval(() => {
      if (isMounted) {
        if (activeTab === "today") {
          fetchTodaySchedule(true);
        } else {
          fetchAllAppointments(true);
        }
      }
    }, 10000); // 10 seconds polling

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [activeTab, branchFilter, doctorFilter, statusFilter, dateFrom, dateTo]);
  const handleWhatsAppShare = (appt) => {
    const mobile = appt.patient?.mobile;
    if (!mobile) {
      toast.error("Patient does not have a phone number registered.");
      return;
    }

    const cleanPhone = mobile.replace(/[^\d]/g, '');
    if (cleanPhone.length < 10) {
      toast.error("Patient does not have a valid phone number.");
      return;
    }

    const formattedPhone = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
    const toBold = (str) => {
      if (!str) return "";
      return str.toString().split('').map(char => {
        const code = char.charCodeAt(0);
        if (code >= 65 && code <= 90) return String.fromCodePoint(code - 65 + 0x1D5D4);
        if (code >= 97 && code <= 122) return String.fromCodePoint(code - 97 + 0x1D5EE);
        if (code >= 48 && code <= 57) return String.fromCodePoint(code - 48 + 0x1D7EC);
        return char;
      }).join('');
    };

    const patientName = toBold(`${appt.patient?.first_name || ""} ${appt.patient?.last_name || ""}`.trim());
    const dateTime = appt.rescheduled_at || appt.rescheduled_time || appt.scheduled_at;
    const dateStr = toBold(formatDate(dateTime));
    const timeStr = toBold(formatTime(dateTime));
    const doctorName = toBold(`Dr. ${appt.doctor?.first_name || ""} ${appt.doctor?.last_name || ""}`.trim());
    const branchName = toBold(appt.branch?.name || "DentCare360");
    const rawBranchName = appt.branch?.name || "DentCare360";

    const message = `Hello ${patientName},\n\nYour appointment has been successfully scheduled. Please find your appointment details below:\n\n Date: ${dateStr}\n Time: ${timeStr}\n Doctor: ${doctorName}\n Clinic: ${branchName}\n\nWe look forward to seeing you.\n\nThank you,\n${rawBranchName}`;

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${formattedPhone}?text=${encodedMessage}`;

    window.open(whatsappUrl, "_blank");
  };

  const handleStatusChange = async (appointmentId, newStatus, reason = "") => {
    try {
      const payload = { status: newStatus };
      if (newStatus === "CANCELLED") {
        if (!reason) {
          const input = window.prompt("Please enter cancellation reason:");
          if (input === null) return; // cancelled prompt
          if (!input.trim()) {
            toast.error("Cancellation reason is required");
            return;
          }
          payload.cancellation_reason = input;
        } else {
          payload.cancellation_reason = reason;
        }
      }

      const res = await apiFetch(`/appointments/${appointmentId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        toast.success(`Appointment status updated to ${newStatus}`);
        const updateState = (prev) => prev.map(appt => appt.id === appointmentId ? { ...appt, status: newStatus } : appt);
        setTodayData(updateState);
        setAllAppointments(updateState);
        updateCachedList("appointments", (list) => list.map(appt => appt.id === appointmentId ? { ...appt, status: newStatus } : appt));
      } else {
        const err = await res.json().catch(() => null);
        toast.error(err?.message || "Failed to update status");
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to update status");
    }
  };

  return (
    <div className="space-y-6 pb-8 font-sans">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Appointments</h1>
          <p className="mt-1 text-sm text-slate-500">Manage all your clinic appointments in one place</p>
        </div>
        <Button
          onClick={() => setShowBookDialog(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-5 py-2.5 h-auto text-sm flex items-center gap-2 shadow-lg shadow-blue-500/20 font-bold shrink-0"
        >
          <Plus className="h-4 w-4" />
          Book Appointment
        </Button>
      </div>

      {/* Table & Filters Area */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
        {/* Table Header / Filters */}
        <div className="relative z-10 p-4 border-b border-slate-100 flex flex-col 2xl:flex-row gap-4 justify-between items-start 2xl:items-center bg-slate-50/50 rounded-t-2xl">
          {/* Tabs */}
          <div className="flex bg-white rounded-full border border-slate-200 p-1 w-full 2xl:w-auto shrink-0 h-10 shadow-sm">
            <button
              onClick={() => setActiveTab("today")}
              className={`relative flex-1 2xl:flex-none flex items-center justify-center gap-2 h-full px-5 rounded-full font-bold transition-colors text-sm cursor-pointer ${activeTab === "today"
                ? "text-blue-600"
                : "text-slate-500 hover:bg-slate-50 hover:text-slate-700"
                }`}
            >
              {activeTab === "today" && (
                <motion.div
                  layoutId="appointment-tab-indicator"
                  className="absolute inset-0 rounded-full bg-white border border-blue-600 shadow-sm"
                  initial={false}
                  transition={{ type: "spring", stiffness: 500, damping: 35 }}
                />
              )}
              <span className="relative z-10 flex items-center gap-2">
                <Clock size={16} /> Today
              </span>
            </button>
            <button
              onClick={() => setActiveTab("all")}
              className={`relative flex-1 2xl:flex-none flex items-center justify-center gap-2 h-full px-5 rounded-full font-bold transition-colors text-sm cursor-pointer ${activeTab === "all"
                ? "text-blue-600"
                : "text-slate-500 hover:bg-slate-50 hover:text-slate-700"
                }`}
            >
              {activeTab === "all" && (
                <motion.div
                  layoutId="appointment-tab-indicator"
                  className="absolute inset-0 rounded-full bg-white border border-blue-600 shadow-sm"
                  initial={false}
                  transition={{ type: "spring", stiffness: 500, damping: 35 }}
                />
              )}
              <span className="relative z-10 flex items-center gap-2">
                <CalendarIcon size={16} /> All
              </span>
            </button>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-3 w-full 2xl:w-auto">
            {activeTab === "today" && (
              <div className="relative min-w-[300px] w-full md:w-auto md:flex-1">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search size={15} className="text-slate-400" />
                </div>
                <input
                  type="text"
                  placeholder="Search patient..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 min-h-[38px] bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium placeholder:font-normal"
                />
              </div>
            )}


            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500 tracking-wider">DOCTOR:</span>
              <div className="relative min-w-[200px]">
                <CustomSelect
                  value={doctorFilter}
                  onChange={setDoctorFilter}
                  options={[
                    { value: "all", label: "All Doctors" },
                    ...doctors
                      .filter(d => branchFilter === "all" || d.branches?.some(b => b.id === branchFilter))
                      .map(d => ({ value: d.id, label: `Dr. ${d.first_name} ${d.last_name}` }))
                  ]}
                  icon={Stethoscope}
                  searchable={true}
                />
              </div>
            </div>

            {activeTab === "all" && (
              <>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-500 tracking-wider">STATUS:</span>
                  <div className="relative min-w-[170px]">
                    <CustomSelect
                      value={statusFilter}
                      onChange={setStatusFilter}
                      options={[
                        { value: "all", label: "All Statuses" },
                        { value: "SCHEDULED", label: "Scheduled" },
                        { value: "CONFIRMED", label: "Confirmed" },
                        { value: "IN_PROGRESS", label: "In Progress" },
                        { value: "COMPLETED", label: "Completed" },
                        { value: "CANCELLED", label: "Cancelled" },
                        { value: "NO_SHOW", label: "No Show" },
                        { value: "RESCHEDULED", label: "Rescheduled" }
                      ]}
                      icon={Filter}
                      searchable={false}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-500 tracking-wider">FROM:</span>
                  <div className="relative min-w-[150px]">
                    <CustomDatePicker
                      date={dateFrom}
                      setDate={setDateFrom}
                      placeholder="Start date"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-500 tracking-wider">TO:</span>
                  <div className="relative min-w-[150px]">
                    <CustomDatePicker
                      date={dateTo}
                      setDate={setDateTo}
                      minDate={dateFrom}
                      placeholder="End date"
                      align="right"
                    />
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        <div>
          <AnimatePresence mode="wait">
            <AppointmentsTable
              key={activeTab}
              loading={loading}
              appointments={(activeTab === "today" ? todayData.filter(appt => appt.status !== "RESCHEDULED") : allAppointments.filter(appt => statusFilter !== "all" || appt.status !== "RESCHEDULED")).filter(appt => {
                if (!searchQuery) return true;
                const q = searchQuery.toLowerCase();
                const patientName = `${appt.patient?.first_name || ""} ${appt.patient?.last_name || ""}`.toLowerCase();
                const patientMobile = appt.patient?.mobile || "";
                return patientName.includes(q) || patientMobile.includes(q);
              })}
              router={router}
              onStatusChange={handleStatusChange}
              onReschedule={(appt) => setRescheduleAppointment(appt)}
              onViewInfo={(appt) => setInfoAppointment(appt)}
              onWhatsAppShare={handleWhatsAppShare}
            />
          </AnimatePresence>
        </div>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {showBookDialog && (
          <BookAppointmentDialog
            isOpen={showBookDialog}
            onClose={() => setShowBookDialog(false)}
            onSuccess={() => {
              fetchTodaySchedule(true);
              fetchAllAppointments(true);
            }}
          />
        )}
        {rescheduleAppointment && (
          <RescheduleDialog
            isOpen={!!rescheduleAppointment}
            appointment={rescheduleAppointment}
            onClose={() => setRescheduleAppointment(null)}
            onSuccess={() => {
              fetchTodaySchedule(true);
              fetchAllAppointments(true);
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {infoAppointment && (
          <AppointmentInfoModal
            record={infoAppointment}
            onClose={() => setInfoAppointment(null)}
            onSuccess={() => {
              fetchTodaySchedule(true);
              fetchAllAppointments(true);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Appointments Table Component
// ---------------------------------------------------------------------------
function AppointmentsTable({ appointments, loading, router, onStatusChange, onReschedule, onViewInfo, onWhatsAppShare }) {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    setCurrentPage(1);
  }, [appointments]);

  const totalPages = Math.ceil(appointments.length / itemsPerPage) || 1;
  const paginatedItems = appointments.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  if (!loading && appointments.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-20 h-20 bg-slate-50 text-slate-300 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-100">
          <Search size={40} />
        </div>
        <h3 className="text-xl font-bold text-slate-800 mb-1">No Results Found</h3>
        <p className="text-slate-500">Try adjusting your filters to find what you&apos;re looking for.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white rounded-b-2xl">
      <div className="overflow-x-auto xl:overflow-visible bg-slate-50 xl:bg-white rounded-xl xl:rounded-none p-2 xl:p-0">
        <table className="w-full text-left border-collapse block xl:table">
          <thead className="hidden xl:table-header-group">
            <tr className="border-b border-slate-200 bg-white">
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Date & Time</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">Patient</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">Doctor</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">Branch</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">Status</th>
              <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">Action</th>
            </tr>
          </thead>
          <tbody className="grid grid-cols-1 md:grid-cols-2 xl:table-row-group gap-4 xl:gap-0 xl:space-y-0 divide-y-0 xl:divide-y xl:divide-slate-100">
            {loading && appointments.length === 0 ? (
              Array.from({ length: 5 }).map((_, idx) => (
                <React.Fragment key={idx}>
                  <tr className="hidden xl:table-row">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="h-4 w-24 bg-slate-200 rounded animate-pulse" />
                      <div className="h-3 w-16 bg-slate-200 rounded animate-pulse mt-2" />
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="h-4 w-32 bg-slate-200 rounded animate-pulse mx-auto" />
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="h-4 w-28 bg-slate-200 rounded animate-pulse mx-auto" />
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="h-4 w-24 bg-slate-200 rounded animate-pulse mx-auto" />
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="h-6 w-20 bg-slate-200 rounded-full animate-pulse mx-auto" />
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="h-8 w-8 bg-slate-200 rounded-lg animate-pulse mx-auto" />
                    </td>
                  </tr>
                  <tr className="xl:hidden block border border-slate-200 rounded-2xl p-4 bg-white shadow-sm">
                    <td className="block w-full space-y-4">
                      <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                        <div className="space-y-2">
                          <div className="h-3 w-16 bg-slate-200 rounded animate-pulse" />
                          <div className="h-4 w-24 bg-slate-200 rounded animate-pulse" />
                        </div>
                        <div className="h-6 w-20 bg-slate-200 rounded-full animate-pulse" />
                      </div>
                      <div className="flex justify-between items-center pt-2">
                        <div className="space-y-2">
                          <div className="h-3 w-16 bg-slate-200 rounded animate-pulse" />
                          <div className="h-4 w-32 bg-slate-200 rounded animate-pulse" />
                        </div>
                      </div>
                    </td>
                  </tr>
                </React.Fragment>
              ))
            ) : (
              paginatedItems.length > 0 && paginatedItems.map((appt, idx) => {
                const isLastRows = idx >= paginatedItems.length - 2 && paginatedItems.length > 2;
                return (
                  <React.Fragment key={appt.id}>
                    {/* Desktop Table Row */}
                    <tr
                      className="hidden xl:table-row hover:bg-slate-50 transition-colors animate-fade-in-up cursor-pointer"
                      style={{ animationFillMode: 'both', animationDelay: `${idx * 50}ms` }}
                      onClick={() => onViewInfo(appt)}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="font-bold text-slate-900 text-sm">{formatDate(appt.rescheduled_at || appt.rescheduled_time || appt.scheduled_at)}</div>
                        <div className="text-xs text-slate-500 mt-1 flex items-center gap-1.5 font-medium">
                          <Clock size={12} className="text-blue-500" />
                          {formatTime(appt.rescheduled_at || appt.rescheduled_time || appt.scheduled_at)}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="font-bold text-slate-900 text-sm cursor-pointer hover:text-blue-600 transition-colors" onClick={(e) => { e.stopPropagation(); router.push(`/dashboard/patients/${appt.patient?.id}`); }}>
                          {appt.patient?.first_name} {appt.patient?.last_name}
                        </div>
                        <div className="text-xs text-slate-500 mt-1">{appt.patient?.mobile}</div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 text-xs font-bold border border-slate-200">
                          Dr. {appt.doctor?.first_name}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="text-sm font-semibold text-slate-700">{appt.branch?.name}</span>
                      </td>
                      <td className="px-6 py-4 text-center flex justify-center" onClick={(e) => e.stopPropagation()}>
                        <StatusDropdown
                          status={appt.status}
                          onChange={(newStatus) => onStatusChange(appt.id, newStatus)}
                          isLastRows={isLastRows}
                        />
                      </td>
                      <td className="px-6 py-4 text-center" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => onWhatsAppShare(appt)}
                            className="text-emerald-500 hover:text-emerald-600 hover:bg-emerald-50 p-2 rounded-full transition-colors"
                            title="Share on WhatsApp"
                          >
                            <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                              <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.517 2.266 2.27 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.713-1.458L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.42 9.864-9.858.002-2.634-1.013-5.11-2.861-6.958-1.848-1.847-4.32-2.86-6.956-2.861-5.441 0-9.866 4.422-9.87 9.86-.001 1.761.47 3.479 1.365 5.011l-.994 3.634 3.725-.978zm11.567-5.631c-.321-.161-1.902-.938-2.198-1.046-.296-.108-.512-.161-.727.161-.215.321-.832 1.046-1.02 1.262-.188.216-.377.242-.698.082-1.558-.773-2.62-1.329-3.674-3.143-.321-.549.321-.51.917-1.702.099-.2.05-.375-.025-.536-.075-.161-.727-1.75-.996-2.399-.261-.627-.529-.542-.727-.552-.188-.01-.403-.012-.619-.012-.215 0-.567.081-.861.398-.296.317-1.128 1.1-1.128 2.684 0 1.583 1.153 3.11 1.312 3.326.161.216 2.27 3.465 5.5 4.862.768.332 1.368.531 1.835.68.772.245 1.475.21 2.03.128.619-.092 1.902-.777 2.172-1.528.27-.75.27-1.395.188-1.529-.083-.134-.304-.215-.626-.376z" />
                            </svg>
                          </button>
                          <ActionMenu
                            appointment={appt}
                            onViewDetails={(id) => router.push(`/dashboard/patients/${id}`)}
                            onReschedule={onReschedule}
                            onViewInfo={onViewInfo}
                            isLastRows={isLastRows}
                          />
                        </div>
                      </td>
                    </tr>

                    {/* Mobile / Tablet Card Row */}
                    <tr
                      className="xl:hidden bg-white border border-slate-200 rounded-[20px] shadow-sm hover:shadow-md transition-shadow block p-0 text-left animate-fade-in-up cursor-pointer"
                      style={{ animationFillMode: 'both', animationDelay: `${idx * 50}ms` }}
                      onClick={() => onViewInfo(appt)}
                    >
                      <td className="block w-full p-5 border-b border-slate-100">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Date & Time</p>
                            <p className="text-lg font-bold text-[#1a2538]">{formatDate(appt.rescheduled_at || appt.rescheduled_time || appt.scheduled_at)}</p>
                            <p className="text-[13px] font-medium text-slate-500 mt-1 flex items-center gap-1.5"><Clock size={14} className="text-blue-500" /> {formatTime(appt.rescheduled_at || appt.rescheduled_time || appt.scheduled_at)}</p>
                          </div>
                          <div className="self-start mt-1" onClick={(e) => e.stopPropagation()}>
                            <StatusDropdown
                              status={appt.status}
                              onChange={(newStatus) => onStatusChange(appt.id, newStatus)}
                              isLastRows={false}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="block w-full p-5 border-b border-slate-100">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Patient</p>
                            <p
                              className="text-[16px] font-bold text-[#1a2538] hover:text-blue-600 transition-colors truncate cursor-pointer"
                              onClick={(e) => { e.stopPropagation(); router.push(`/dashboard/patients/${appt.patient?.id}`); }}
                            >
                              {appt.patient?.first_name} {appt.patient?.last_name}
                            </p>
                            <p className="text-[13px] text-slate-500 mt-1">{appt.patient?.mobile}</p>
                          </div>
                          <div>
                            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Doctor & Branch</p>
                            <p className="text-[16px] font-bold text-[#1a2538] truncate">Dr. {appt.doctor?.first_name}</p>
                            <p className="text-[13px] text-slate-500 mt-1 truncate">{appt.branch?.name}</p>
                          </div>
                        </div>
                      </td>
                      <td className="block w-full p-4 px-5" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-between">
                          <span className="text-[15px] text-slate-500">Actions</span>
                          <div>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => onWhatsAppShare(appt)}
                                className="text-emerald-500 hover:text-emerald-600 hover:bg-emerald-50 p-2 rounded-full transition-colors"
                                title="Share on WhatsApp"
                              >
                                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                  <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.517 2.266 2.27 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.713-1.458L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.42 9.864-9.858.002-2.634-1.013-5.11-2.861-6.958-1.848-1.847-4.32-2.86-6.956-2.861-5.441 0-9.866 4.422-9.87 9.86-.001 1.761.47 3.479 1.365 5.011l-.994 3.634 3.725-.978zm11.567-5.631c-.321-.161-1.902-.938-2.198-1.046-.296-.108-.512-.161-.727.161-.215.321-.832 1.046-1.02 1.262-.188.216-.377.242-.698.082-1.558-.773-2.62-1.329-3.674-3.143-.321-.549.321-.51.917-1.702.099-.2.05-.375-.025-.536-.075-.161-.727-1.75-.996-2.399-.261-.627-.529-.542-.727-.552-.188-.01-.403-.012-.619-.012-.215 0-.567.081-.861.398-.296.317-1.128 1.1-1.128 2.684 0 1.583 1.153 3.11 1.312 3.326.161.216 2.27 3.465 5.5 4.862.768.332 1.368.531 1.835.68.772.245 1.475.21 2.03.128.619-.092 1.902-.777 2.172-1.528.27-.75.27-1.395.188-1.529-.083-.134-.304-.215-.626-.376z" />
                                </svg>
                              </button>
                              <ActionMenu
                                appointment={appt}
                                onViewDetails={(id) => router.push(`/dashboard/patients/${id}`)}
                                onReschedule={onReschedule}
                                onViewInfo={onViewInfo}
                                isLastRows={false}
                              />
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  </React.Fragment>
                )
              }
              )
            )}
          </tbody>
        </table>
      </div>

      {!loading && appointments.length > 0 && (
        <PaginationControls
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={appointments.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
        />
      )}
    </div>
  );
}

function ActionMenu({ appointment, onReschedule, onViewDetails, onViewInfo, isLastRows }) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef(null);
  const dropdownRef = useRef(null);
  const [coords, setCoords] = useState({ top: 0, left: 0 });

  const toggleMenu = () => {
    if (!isOpen && ref.current) {
      const rect = ref.current.getBoundingClientRect();
      const hasReschedule = (appointment.status === "SCHEDULED" || appointment.status === "CONFIRMED") && onReschedule;
      const menuHeight = hasReschedule ? 84 : 44;
      const topPos = isLastRows ? rect.top - menuHeight - 4 : rect.bottom + 4;
      setCoords({ top: topPos, left: rect.right - 160 });
    }
    setIsOpen(!isOpen);
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target) && dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    const handleScroll = (e) => {
      if (dropdownRef.current && dropdownRef.current.contains(e.target)) return;
      setIsOpen(false);
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      window.addEventListener("scroll", handleScroll, true);
      window.addEventListener("resize", handleScroll);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("scroll", handleScroll, true);
      window.removeEventListener("resize", handleScroll);
    };
  }, [isOpen]);

  return (
    <div className="relative inline-block text-left" ref={ref}>
      <Button
        variant="ghost"
        className="h-8 w-8 p-0 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
        onClick={toggleMenu}
      >
        <MoreVertical size={18} />
      </Button>

      {typeof document !== "undefined" && createPortal(
        <AnimatePresence>
          {isOpen && (
            <motion.div
              ref={dropdownRef}
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.15 }}
              style={{ position: 'fixed', top: coords.top, left: coords.left, width: '160px', zIndex: 9999 }}
              className="bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden"
            >
              <div className="p-1.5 flex flex-col ">
                <button
                  onClick={() => { setIsOpen(false); onViewInfo(appointment); }}
                  className="w-full text-left px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900 rounded-lg font-bold transition-colors"
                >
                  Info
                </button>
                <button
                  onClick={() => { setIsOpen(false); onViewDetails(appointment.patient?.id); }}
                  className="w-full text-left px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900 rounded-lg font-bold transition-colors"
                >
                  View Details
                </button>
                {(appointment.status === "SCHEDULED" || appointment.status === "CONFIRMED") && onReschedule && (
                  <button
                    onClick={() => { setIsOpen(false); onReschedule(appointment); }}
                    className="w-full text-left px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900 rounded-lg font-bold transition-colors"
                  >
                    Reschedule
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </div>
  );
}
