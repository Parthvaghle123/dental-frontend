"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  CalendarDays,
  Clock,
  User,
  Building2,
  FileText,
  Loader2,
  Stethoscope,
  Activity,
  ChevronsUpDown,
  CheckCircle2,
  Search,
  Plus,
  ArrowRight,
  Palmtree,
  CalendarOff,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import RegisterPatientDialog from "@/components/patients/register-patient-dialog";
import OffDayNotice from "@/components/appointments/off-day-notice";
import { fetchAvailableSlots, resolveProcedureDuration, timeToMinutes, minutesToTime } from "@/lib/slot-utils";
import { Button } from "@/components/ui/button";
import { CustomDatePicker } from "@/components/ui/custom-date-picker";
import { getIndianHoliday, getHolidayDetail, toggleHolidayCancelled, isHoliday, addClinicHoliday } from "@/lib/holiday-utils";

const CustomSelect = ({ value, onChange, options, icon: Icon, className = "", disabled = false, placeholder = "Select...", searchable = false, footerAction = null }) => {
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
        className="flex items-center justify-between w-full min-h-[46px] px-4 py-2 border border-slate-200 rounded-xl text-sm bg-slate-50 cursor-pointer focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500 focus-within:bg-white transition-all hover:bg-slate-100/50"
        onClick={() => {
          setIsOpen(!isOpen);
          if (!isOpen) setSearchTerm(""); // Reset search on open
        }}
      >
        <div className="flex items-center gap-2.5 truncate pr-4">
          {Icon && <Icon className="h-4 w-4 text-slate-400 shrink-0" />}
          <span className={`font-medium truncate ${selectedOption ? 'text-slate-700' : 'text-slate-400 font-normal'}`}>
            {selectedOption?.label || placeholder}
          </span>
        </div>
        <ChevronsUpDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 shrink-0" />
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
                      className="w-full pl-8 pr-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 bg-slate-50"
                      autoFocus
                    />
                  </div>
                </div>
              )}
              <div className="overflow-y-auto p-1.5 scrollbar-thin scrollbar-thumb-slate-200 flex-1">
                {filteredOptions.length === 0 ? (
                  <div className="px-3 py-4 text-sm text-slate-500 text-center">No options found</div>
                ) : (
                  filteredOptions.map((opt) => (
                    <div
                      key={opt.value}
                      className={`flex items-center px-3 py-2.5 text-sm rounded-lg cursor-pointer transition-colors ${value === opt.value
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
              {footerAction && (
                <div className="border-t border-slate-100 p-1.5 shrink-0 bg-slate-50">
                  {typeof footerAction === 'function' ? footerAction(() => setIsOpen(false)) : footerAction}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const isPatientInBranch = (p, branchId) =>
  !branchId ||
  branchId === "all" ||
  p.branch_id === branchId ||
  p.registration_branch_id === branchId ||
  p.registration_branch?.id === branchId ||
  (p.branches || []).some(b => b.id === branchId || b.branch_id === branchId);

export default function BookAppointmentDialog({
  isOpen,
  onClose,
  onSuccess,
  prefilledPatientId = null,
  prefilledTreatmentPlanId = null,
  prefilledPhaseId = null,
  prefilledBranchId = null,
  prefilledDoctorId = null,
  prefilledDate = null,
  prefilledTime = null
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [fetchingSlots, setFetchingSlots] = useState(false);
  const [slotsUnavailableReason, setSlotsUnavailableReason] = useState("");
  const [slotsNotice, setSlotsNotice] = useState("");
  const [showRegisterPatient, setShowRegisterPatient] = useState(false);

  // Data states
  const [branches, setBranches] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [allSlots, setAllSlots] = useState([]);

  const formatTimeSlot = (timeStr) => {
    if (!timeStr) return "";
    let [hour, minute] = timeStr.split(":");
    hour = parseInt(hour, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    hour = hour % 12;
    if (hour === 0) hour = 12;
    return `${hour.toString().padStart(2, '0')}:${minute}`;
  };

  const formatTimeWithAmPm = (timeStr) => {
    if (!timeStr) return "";
    let [hour, minute] = timeStr.split(":");
    hour = parseInt(hour, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    hour = hour % 12;
    if (hour === 0) hour = 12;
    return `${hour}:${minute} ${ampm}`;
  };
  const [morningSlots, setMorningSlots] = useState([]);
  const [eveningSlots, setEveningSlots] = useState([]);
  const [plans, setPlans] = useState([]);
  const [phases, setPhases] = useState([]);
  const [catalog, setCatalog] = useState([]);
  const [procedureDuration, setProcedureDuration] = useState(30);

  // Form states
  const [formData, setFormData] = useState({
    patient_id: prefilledPatientId || "",
    branch_id: prefilledBranchId || "",
    doctor_id: prefilledDoctorId || "",
    date: prefilledDate || new Date().toISOString().split("T")[0], // YYYY-MM-DD
    time: prefilledTime || "", // HH:MM format
    treatment_plan_id: prefilledTreatmentPlanId || "",
    treatment_plan_phase_id: prefilledPhaseId || "",
    notes_for_doctor: "",
  });

  const [holidayRefreshKey, setHolidayRefreshKey] = useState(0);
  const [showMarkHolidayModal, setShowMarkHolidayModal] = useState(false);
  const [isSavingHoliday, setIsSavingHoliday] = useState(false);
  const [holidayForm, setHolidayForm] = useState({
    date: prefilledDate || new Date().toISOString().split("T")[0],
    name: "",
    branchId: "all",
    icon: "🏖️",
  });

  useEffect(() => {
    const onHolidayUpdated = () => setHolidayRefreshKey((k) => k + 1);
    window.addEventListener("indian_holidays_updated", onHolidayUpdated);
    return () => window.removeEventListener("indian_holidays_updated", onHolidayUpdated);
  }, []);

  const isDateHoliday = useMemo(() => {
    return Boolean(formData.date && isHoliday(formData.date, formData.branch_id));
  }, [formData.date, formData.branch_id, holidayRefreshKey]);

  const holidayDetail = useMemo(() => {
    return formData.date ? getHolidayDetail(formData.date, formData.branch_id) : null;
  }, [formData.date, formData.branch_id, holidayRefreshKey]);

  const currentHoliday = useMemo(() => {
    return isDateHoliday ? (holidayDetail?.holiday || getIndianHoliday(formData.date, formData.branch_id)) : null;
  }, [formData.date, formData.branch_id, isDateHoliday, holidayDetail, holidayRefreshKey]);

  const [isCancellingHoliday, setIsCancellingHoliday] = useState(false);

  const handleCancelHoliday = async () => {
    if (!formData.date) return;
    setIsCancellingHoliday(true);
    try {
      const hol = holidayDetail?.holiday || currentHoliday;
      const res = await toggleHolidayCancelled({
        id: hol?.id,
        date: formData.date,
        branchId: formData.branch_id && formData.branch_id !== "all" ? formData.branch_id : null,
        isCancelled: true,
        name: hol?.name || "Holiday",
        icon: hol?.icon || "🏛️",
      });

      if (res && res.ok) {
        toast.success(`Holiday "${hol?.name || formData.date}" cancelled! Clinic is open.`);
        setHolidayRefreshKey((k) => k + 1);
        setSlotsUnavailableReason("");
        setSlotsNotice("");
        if (typeof onSuccess === "function") {
          onSuccess();
        }
      } else {
        toast.error("Failed to cancel holiday");
      }
    } catch (err) {
      toast.error(err.message || "Failed to cancel holiday");
    } finally {
      setIsCancellingHoliday(false);
    }
  };

  const handleReenableHoliday = async () => {
    if (!formData.date) return;
    setIsCancellingHoliday(true);
    try {
      const hol = holidayDetail?.holiday;
      const res = await toggleHolidayCancelled({
        id: hol?.id,
        date: formData.date,
        branchId: formData.branch_id && formData.branch_id !== "all" ? formData.branch_id : null,
        isCancelled: false,
        name: hol?.name || "Holiday",
      });

      if (res && res.ok) {
        toast.success(`Holiday "${hol?.name || formData.date}" re-enabled! Clinic marked closed.`);
        setHolidayRefreshKey((k) => k + 1);
        setAvailableSlots([]);
        setAllSlots([]);
        setFormData((prev) => ({ ...prev, time: "" }));
      }
    } catch (err) {
      toast.error(err.message || "Failed to re-enable holiday");
    } finally {
      setIsCancellingHoliday(false);
    }
  };

  const handleSaveHoliday = async (e) => {
    if (e && typeof e.preventDefault === "function") e.preventDefault();
    if (!holidayForm.name.trim()) {
      toast.error("Please enter a reason or holiday name");
      return;
    }
    if (!holidayForm.date) {
      toast.error("Please select a date");
      return;
    }

    setIsSavingHoliday(true);
    try {
      const payload = {
        date: holidayForm.date,
        name: holidayForm.name.trim(),
        icon: holidayForm.icon || "🏖️",
        type: "CLINIC",
        is_gazetted: false,
        branch_id: holidayForm.branchId && holidayForm.branchId !== "all"
          ? holidayForm.branchId
          : undefined,
      };

      const res = await addClinicHoliday(payload);
      if (res && res.ok) {
        const branchName = holidayForm.branchId !== "all" 
          ? branches.find(b => b.id === holidayForm.branchId)?.name || "selected branch"
          : "all branches";
        toast.success(`Marked ${holidayForm.date} as holiday for ${branchName}: "${holidayForm.name}"`);
        setShowMarkHolidayModal(false);

        // If marked date is current booking date and affects current branch, clear slots & time
        if (formData.date === holidayForm.date && (holidayForm.branchId === "all" || holidayForm.branchId === formData.branch_id)) {
          setAvailableSlots([]);
          setAllSlots([]);
          setMorningSlots([]);
          setEveningSlots([]);
          setFormData((prev) => ({ ...prev, time: "" }));
        }

        setHolidayRefreshKey((k) => k + 1);
        if (typeof onSuccess === "function") {
          onSuccess();
        }
      } else {
        const errData = res ? await res.json().catch(() => ({})) : {};
        toast.error(errData.message || "Failed to mark clinic holiday");
      }
    } catch (err) {
      console.error("Failed to mark clinic holiday:", err);
      toast.error(err.message || "Failed to mark clinic holiday");
    } finally {
      setIsSavingHoliday(false);
    }
  };

  // Initial Data Fetching
  useEffect(() => {
    if (isOpen) {
      fetchInitialData();
    }
  }, [isOpen]);

  const fetchInitialData = async () => {
    try {
      const [branchesRes, doctorsRes, patientsRes, catalogRes] = await Promise.all([
        apiFetch("/branches"),
        apiFetch("/staff?role=DOCTOR&is_active=true"),
        !prefilledPatientId ? apiFetch("/patients") : Promise.resolve(null),
        apiFetch("/catalog?is_active=true&limit=1000", { skipCache: true }),
      ]);

      if (branchesRes.ok) {
        const bData = await branchesRes.json();
        const branchList = bData.data || [];
        setBranches(branchList);

        if (!prefilledBranchId && branchList.length > 0) {
          const storedId = typeof window !== 'undefined' ? localStorage.getItem('active_branch_id') : null;
          if (storedId && branchList.find(b => b.id === storedId)) {
            setFormData(prev => ({ ...prev, branch_id: storedId }));
          }
        }
      }
      if (doctorsRes.ok) {
        const dData = await doctorsRes.json();
        setDoctors(dData.data || []);
      }
      if (patientsRes && patientsRes.ok) {
        const pData = await patientsRes.json();
        const data = pData.data || pData;
        setPatients(data.records || data.data || data.items || (Array.isArray(data) ? data : []));
      }
      if (catalogRes.ok) {
        const cData = await catalogRes.json();
        setCatalog(cData.data?.records || (Array.isArray(cData.data) ? cData.data : []));
      }

      // If we have a patient, try to load their treatment plans
      if (prefilledPatientId) {
        loadPatientPlans(prefilledPatientId);
      }
      if (prefilledTreatmentPlanId) {
        loadPlanDetails(prefilledTreatmentPlanId);
      }
    } catch (error) {
      console.error("Error fetching initial data:", error);
      toast.error("Failed to load form data");
    }
  };

  const loadPatientPlans = async (patientId) => {
    try {
      const res = await apiFetch(`/treatment-plans?patient_id=${patientId}`);
      if (res.ok) {
        const data = await res.json();
        const fetchedPlans = data.data?.items || data.data || [];
        setPlans(fetchedPlans);
      }
    } catch (err) {
      console.error("Failed to load plans", err);
    }
  };

  const loadPlanDetails = async (planId) => {
    if (!planId) return;
    try {
      const res = await apiFetch(`/treatment-plans/${planId}`);
      if (res.ok) {
        const data = await res.json();
        const plan = data.data || data;
        setPhases(plan.phases || []);
      }
    } catch (err) {
      console.error("Failed to load plan details", err);
    }
  };

  // When patient changes, load their plans (if we want to support dynamic plan linking)
  useEffect(() => {
    if (formData.patient_id && !prefilledPatientId) {
      loadPatientPlans(formData.patient_id);
      // reset plan selections
      setFormData(prev => ({ ...prev, treatment_plan_id: "", treatment_plan_phase_id: "" }));
      setPhases([]);
    }
  }, [formData.patient_id, prefilledPatientId]);

  // When plan changes, load phases from plan detail API
  useEffect(() => {
    if (formData.treatment_plan_id) {
      loadPlanDetails(formData.treatment_plan_id);
    } else {
      setPhases([]);
    }
  }, [formData.treatment_plan_id]);

  // Resolve procedure duration when phase is selected
  useEffect(() => {
    if (formData.treatment_plan_phase_id && phases.length > 0) {
      const selectedPhase = phases.find((p) => p.id === formData.treatment_plan_phase_id);
      const duration = resolveProcedureDuration(selectedPhase?.procedure_id, catalog);
      setProcedureDuration(duration);
    } else if (prefilledPhaseId && phases.length > 0) {
      const selectedPhase = phases.find((p) => p.id === prefilledPhaseId);
      const duration = resolveProcedureDuration(selectedPhase?.procedure_id, catalog);
      setProcedureDuration(duration);
    } else {
      setProcedureDuration(30);
    }
  }, [formData.treatment_plan_phase_id, phases, catalog, prefilledPhaseId]);

  // Automatically adjust selected doctor when the branch changes to ensure only doctors of the selected branch are selected
  useEffect(() => {
    if (formData.branch_id && formData.branch_id !== "all" && doctors.length > 0) {
      const filteredDocs = doctors.filter(d => 
        d.branches && d.branches.some(b => b.id === formData.branch_id)
      );
      if (formData.doctor_id && !filteredDocs.some(d => d.id === formData.doctor_id)) {
        setFormData(prev => ({ ...prev, doctor_id: filteredDocs[0]?.id || "" }));
      } else if (!formData.doctor_id) {
        setFormData(prev => ({ ...prev, doctor_id: filteredDocs[0]?.id || "" }));
      }
    }
  }, [formData.branch_id, doctors]);

  // Automatically reset selected patient if it doesn't belong to the selected branch (only if patients list is loaded)
  useEffect(() => {
    if (formData.branch_id && formData.branch_id !== "all" && patients.length > 0 && formData.patient_id) {
      const filteredPats = patients.filter(p => isPatientInBranch(p, formData.branch_id));
      if (!filteredPats.some(p => p.id === formData.patient_id)) {
        setFormData(prev => ({ ...prev, patient_id: "" }));
      }
    }
  }, [formData.branch_id, patients]);

  // Fetch Slots
  useEffect(() => {
    let isMounted = true;
    const fetchSlots = async (skipCache = false) => {
      if (formData.branch_id && formData.doctor_id && formData.date) {
        if (isHoliday(formData.date, formData.branch_id)) {
          if (isMounted) {
            const hol = getIndianHoliday(formData.date, formData.branch_id);
            setAvailableSlots([]);
            setAllSlots([]);
            setMorningSlots([]);
            setEveningSlots([]);
            setSlotsUnavailableReason(`Clinic is closed on holiday: ${hol?.name || "Official Holiday"}.`);
            setSlotsNotice("");
            setFormData((prev) => ({ ...prev, time: "" }));
            setFetchingSlots(false);
          }
          return false;
        }

        if (!skipCache) {
          setFetchingSlots(true);
          setAvailableSlots([]);
          setAllSlots([]);
          setSlotsUnavailableReason("");
          setSlotsNotice("");
        }
        try {
          const result = await fetchAvailableSlots({
            doctorId: formData.doctor_id,
            branchId: formData.branch_id,
            date: formData.date,
            slotDurationMinutes: procedureDuration,
            skipCache,
          });

          if (!isMounted) return false;

          if (result.available || (result.all_slots && result.all_slots.length > 0)) {
            const slotsList = result.slots || [];
            setAvailableSlots(slotsList);
            setAllSlots(result.all_slots || result.slots || []);
            setMorningSlots(result.morning_slots || []);
            setEveningSlots(result.evening_slots || []);
            setSlotsNotice(result.notice || "");

            const availableTimes = slotsList
              .filter(s => (typeof s === "string" ? true : s?.available !== false))
              .map(s => (typeof s === "string" ? s : s?.time));

            setFormData((prev) => {
              const currentTime = prev.time;
              const isCurrentTimeAvailable = availableTimes.includes(currentTime);
              return {
                ...prev,
                time: isCurrentTimeAvailable && currentTime ? currentTime : "",
              };
            });
          } else {
            setAvailableSlots([]);
            setAllSlots([]);
            setMorningSlots([]);
            setEveningSlots([]);
            setSlotsUnavailableReason(result.reason || "No available slots for this date.");
            setSlotsNotice("");
            setFormData((prev) => ({ ...prev, time: "" }));
          }
          return result.fromCache;
        } catch (error) {
          console.error("Error fetching slots:", error);
          toast.error("Failed to load available slots");
          return false;
        } finally {
          if (!skipCache && isMounted) setFetchingSlots(false);
        }
      }
      return false;
    };

    if (isOpen) {
      fetchSlots(false).then((fromCache) => {
        if (fromCache && isMounted) fetchSlots(true);
      });
    }

    return () => {
      isMounted = false;
    };
  }, [formData.branch_id, formData.doctor_id, formData.date, procedureDuration, isOpen, holidayRefreshKey]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.date && isHoliday(formData.date, formData.branch_id)) {
      const hol = getIndianHoliday(formData.date, formData.branch_id);
      toast.error(`Cannot book appointment: ${formData.date} is a clinic holiday (${hol?.name || "Holiday"}). Please choose another date.`);
      return;
    }

    if (!formData.patient_id || !formData.branch_id || !formData.doctor_id || !formData.date || !formData.time) {
      toast.error("Please fill all required fields");
      return;
    }

    setLoading(true);
    try {
      // Convert evening time slots to 24-hour format (PM) so the database stores the correct timestamp
      let finalTime = formData.time;
      if (eveningSlots.includes(formData.time)) {
        let [hStr, mStr] = formData.time.split(":");
        let h = parseInt(hStr, 10);
        if (h < 12) h += 12;
        finalTime = `${h.toString().padStart(2, '0')}:${mStr}`;
      }

      // Format the date string as UTC to prevent timezone offsets from altering the hour during backend validation
      const scheduledAt = `${formData.date}T${finalTime}:00Z`;

      const payload = {
        patient_id: formData.patient_id,
        branch_id: formData.branch_id,
        doctor_id: formData.doctor_id,
        scheduled_at: scheduledAt,
        duration_minutes: procedureDuration,
        notes_for_doctor: formData.notes_for_doctor,
      };

      if (formData.treatment_plan_id) payload.treatment_plan_id = formData.treatment_plan_id;
      if (formData.treatment_plan_phase_id) payload.treatment_plan_phase_id = formData.treatment_plan_phase_id;

      const res = await apiFetch("/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const result = await res.json();
        toast.success("Appointment booked successfully!");
        onSuccess && onSuccess(result.data || result);
        onClose();
      } else {
        const errData = await res.json().catch(() => null);
        toast.error(errData?.message || "Failed to book appointment");
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to book appointment");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-slate-900/40"
        onClick={onClose}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="px-6 py-4.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/60 shrink-0">
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0 border border-blue-200/50 shadow-2xs">
              <CalendarDays size={20} />
            </div>
            <span>Book Appointment</span>
          </h3>

          <div className="flex items-center gap-2.5">
            {!isDateHoliday && (
              <button
                type="button"
                onClick={() => {
                  setHolidayForm({
                    date: formData.date || new Date().toISOString().split("T")[0],
                    name: "",
                    branchId: formData.branch_id && formData.branch_id !== "all" ? formData.branch_id : "all",
                    icon: "🏖️",
                  });
                  setShowMarkHolidayModal(true);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-amber-50 to-orange-50 hover:from-amber-100 hover:to-orange-100 text-amber-900 border border-amber-200/90 rounded-xl text-xs font-bold transition-all shadow-2xs hover:shadow-xs active:scale-95 cursor-pointer"
                title="Mark this or another date as a clinic holiday to close appointments"
              >
                <Palmtree className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                <span>Mark Holiday</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-200 hover:text-slate-700 transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="p-6 overflow-y-auto">
          <form id="book-appointment-form" onSubmit={handleSubmit} className="space-y-6">
            {/* Section 1: Core Details */}
            <div className="space-y-4">

              {!prefilledPatientId && (
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">Patient <span className="text-red-500">*</span></label>
                  <CustomSelect
                    value={formData.patient_id}
                    onChange={(val) => setFormData({ ...formData, patient_id: val })}
                    options={(() => {
                      const list = patients.filter(p => isPatientInBranch(p, formData.branch_id));
                      return list.map(p => ({
                        value: p.id,
                        label: `${p.first_name} ${p.last_name} (#${p.file_number})`
                      }));
                    })()}
                    icon={User}
                    placeholder="Select Patient..."
                    searchable={true}
                    footerAction={(close) => (
                      <button
                        type="button"
                        onClick={() => {
                          close();
                          setShowRegisterPatient(true);
                        }}
                        className="w-full flex items-center justify-center gap-1.5 py-2 px-3 text-sm font-semibold text-blue-600 hover:text-blue-700 bg-blue-50/50 hover:bg-blue-50 rounded-lg transition-colors border border-dashed border-blue-200 cursor-pointer"
                      >
                        <Plus className="h-4 w-4" />
                        Add New Patient
                      </button>
                    )}
                  />
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">Branch <span className="text-red-500">*</span></label>
                  <CustomSelect
                    value={formData.branch_id}
                    onChange={(val) => setFormData({ ...formData, branch_id: val })}
                    options={branches.map(b => ({ value: b.id, label: b.name }))}
                    icon={Building2}
                  />
                </div> */}
                <div className="space-y-1.5 md:col-span-2">
                  <label className="text-sm font-semibold text-slate-700">Doctor <span className="text-red-500">*</span></label>
                  <CustomSelect
                    value={formData.doctor_id}
                    onChange={(val) => setFormData({ ...formData, doctor_id: val })}
                    options={(() => {
                      let list = doctors;
                      if (formData.branch_id && formData.branch_id !== "all") {
                        list = list.filter(d => 
                          d.branches && d.branches.some(b => b.id === formData.branch_id)
                        );
                      }
                      return list.map(d => ({ value: d.id, label: `Dr. ${d.first_name} ${d.last_name}` }));
                    })()}
                    icon={Stethoscope}
                    searchable={true}
                    footerAction={(close) => (
                      <button
                        type="button"
                        onClick={() => {
                          close();
                          onClose();
                          router.push('/dashboard/settings/staff');
                        }}
                        className="w-full flex items-center justify-center gap-1.5 py-2 px-3 text-sm font-semibold text-blue-600 hover:text-blue-700 bg-blue-50/50 hover:bg-blue-50 rounded-lg transition-colors border border-dashed border-blue-200 cursor-pointer"
                      >
                        <Plus className="h-4 w-4" />
                        Add New Doctor
                      </button>
                    )}
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Date & Time */}
            <div className="space-y-4 pt-4 border-t border-slate-100">

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">Date <span className="text-red-500">*</span></label>
                  <CustomDatePicker
                    portal
                    clearable={false}
                    date={formData.date}
                    setDate={(val) => setFormData({ ...formData, date: val })}
                    minDate={new Date().toISOString().split("T")[0]}
                  />
                </div>

                {isDateHoliday ? (
                  <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-50/90 via-orange-50/50 to-amber-100/60 border border-amber-200/90 shadow-xs space-y-4 animate-in fade-in duration-200">
                    <div className="flex items-start gap-3.5">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white flex items-center justify-center text-2xl shadow-md shadow-amber-500/20 shrink-0 select-none">
                        {currentHoliday?.icon || "🏛️"}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-black uppercase tracking-wider bg-amber-200/90 text-amber-950 border border-amber-300">
                            {currentHoliday?.isGazetted ? "Gazetted Holiday" : currentHoliday?.type === "CLINIC" ? "Clinic Holiday" : "Public Holiday"}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold uppercase tracking-wider bg-rose-100 text-rose-700 border border-rose-200">
                            Clinic Closed
                          </span>
                        </div>
                        <h4 className="text-base font-extrabold text-slate-900 mt-1.5">
                          {currentHoliday?.name}
                        </h4>
                        <p className="text-xs text-slate-600 font-medium mt-1 leading-relaxed">
                          Online appointment booking is unavailable for this date. Clinic operations and doctor schedules are closed in observance of this public holiday.
                        </p>
                      </div>
                    </div>

                    {/* Action Cards for Holiday Resolution */}
                    <div className="pt-2 border-t border-amber-200/70 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-amber-950/70">
                          Schedule Options
                        </span>
                        <span className="text-[10.5px] font-semibold text-amber-800/70">
                          Choose how to proceed
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {/* Option 1: Open Clinic Today (Override Holiday) */}
                        <button
                          type="button"
                          disabled={isCancellingHoliday}
                          onClick={handleCancelHoliday}
                          className="group relative flex items-start gap-3 p-3 rounded-xl border border-emerald-300/90 bg-white hover:bg-emerald-50/70 active:scale-[0.99] text-left transition-all shadow-2xs hover:shadow-xs hover:border-emerald-400 cursor-pointer disabled:opacity-50"
                        >
                          <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                            {isCancellingHoliday ? (
                              <Loader2 size={15} className="animate-spin" />
                            ) : (
                              <CheckCircle2 size={16} />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-xs font-black text-slate-900 group-hover:text-emerald-950 transition-colors">
                                {isCancellingHoliday ? "Opening Clinic..." : "Clinic is Open Today"}
                              </span>
                              <span className="px-1.5 py-0.2 rounded text-[9px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-200">
                                Open
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 group-hover:text-emerald-900 font-medium leading-tight mt-0.5 transition-colors">
                              Cancel holiday & unlock doctor slots
                            </p>
                          </div>
                        </button>

                        {/* Option 2: Select Next Day */}
                        <button
                          type="button"
                          onClick={() => {
                            const parts = (formData.date || "").split("-").map(Number);
                            if (parts.length === 3) {
                              const d = new Date(parts[0], parts[1] - 1, parts[2]);
                              d.setDate(d.getDate() + 1);
                              const y = d.getFullYear();
                              const m = String(d.getMonth() + 1).padStart(2, "0");
                              const day = String(d.getDate()).padStart(2, "0");
                              setFormData((prev) => ({ ...prev, date: `${y}-${m}-${day}` }));
                            }
                          }}
                          className="group relative flex items-start gap-3 p-3 rounded-xl border border-amber-300/80 bg-white hover:bg-amber-50/70 active:scale-[0.99] text-left transition-all shadow-2xs hover:shadow-xs hover:border-amber-400 cursor-pointer"
                        >
                          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                            <CalendarDays size={16} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1">
                              <span className="text-xs font-black text-slate-900 group-hover:text-amber-950 transition-colors">
                                Select Next Day
                              </span>
                              <ArrowRight size={12} className="text-slate-400 group-hover:translate-x-0.5 group-hover:text-amber-600 transition-all" />
                            </div>
                            <p className="text-[11px] text-slate-500 group-hover:text-amber-900 font-medium leading-tight mt-0.5 transition-colors">
                              Check availability for tomorrow
                            </p>
                          </div>
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-sm font-semibold text-slate-700">Link to Treatment Plan (Optional)</label>
                        <CustomSelect
                          value={formData.treatment_plan_id}
                          onChange={(val) => setFormData({ ...formData, treatment_plan_id: val, treatment_plan_phase_id: "" })}
                          options={plans.map(p => ({ value: p.id, label: p.title || "Untitled Plan" }))}
                          icon={Activity}
                          disabled={!!prefilledTreatmentPlanId || plans.length === 0}
                          placeholder={plans.length === 0 ? "No plans available" : "Select Plan..."}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-sm font-semibold text-slate-700">Link to Phase (Optional)</label>
                        <CustomSelect
                          value={formData.treatment_plan_phase_id}
                          onChange={(val) => setFormData({ ...formData, treatment_plan_phase_id: val })}
                          options={phases.map((p, idx) => ({
                            value: p.id,
                            label: `${p.title || `Phase ${idx + 1}`}${p.procedure_id ? ` (${resolveProcedureDuration(p.procedure_id, catalog)} min)` : ""}`,
                          }))}
                          icon={CheckCircle2}
                          disabled={!!prefilledPhaseId || !formData.treatment_plan_id || phases.length === 0}
                          placeholder={!formData.treatment_plan_id ? "Select Plan First" : "Select Phase..."}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-slate-700 flex items-center justify-between">
                        <span>Time Slot <span className="text-red-500">*</span></span>
                        <span className="text-xs font-medium text-slate-500 flex items-center gap-2">
                          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Booked</span>
                          <span>•</span>
                          <span>{procedureDuration} min slots</span>
                          {fetchingSlots && <span className="text-blue-500 ml-2 inline-flex items-center gap-1"><Loader2 size={12} className="animate-spin" /> Loading...</span>}
                        </span>
                      </label>

                      <OffDayNotice message={formData.doctor_id && formData.branch_id ? slotsNotice : ""} />

                      {!formData.doctor_id || !formData.branch_id ? (
                        <div className="p-4 bg-slate-50 border border-slate-200 border-dashed rounded-xl text-center text-sm text-slate-500">
                          Select a doctor and branch to view available slots.
                        </div>
                      ) : allSlots.length === 0 && !fetchingSlots ? (
                        <div className="p-4 bg-red-50 border border-red-100 rounded-xl text-center text-sm text-red-600 font-medium">
                          {slotsUnavailableReason || "No available slots for this date."}
                        </div>
                      ) : (
                        <div className="space-y-4 max-h-56 overflow-y-auto p-1 scrollbar-thin">
                          {morningSlots.length > 0 && (
                            <div>
                              <p className="text-xs font-bold text-slate-400 uppercase mb-2">Morning Phase</p>
                              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                                {morningSlots.map((timeStr, idx) => {
                                  const slotObj = availableSlots.find(s => (typeof s === "string" ? s : s?.time) === timeStr);
                                  const isAvailable = slotObj ? (typeof slotObj === "string" ? true : slotObj.available !== false) : false;
                                  const isBooked = slotObj && typeof slotObj !== "string" && slotObj.available === false;
                                  const isSelected = formData.time === timeStr;
                                  const t_mins = timeToMinutes(timeStr);
                                  const start_mins = formData.time ? timeToMinutes(formData.time) : null;
                                  const duration = procedureDuration || 30;
                                  const isOccupied = formData.time && !isSelected && (t_mins > start_mins) && (t_mins < start_mins + duration);
                                  return (
                                    <button
                                      key={`m-${idx}`}
                                      type="button"
                                      disabled={!isAvailable}
                                      onClick={() => setFormData({ ...formData, time: timeStr })}
                                      className={`py-2 px-1 rounded-lg text-sm font-semibold border transition-all ${
                                        isSelected
                                          ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/20 scale-105'
                                          : isOccupied
                                            ? isAvailable
                                              ? 'bg-blue-50 text-blue-600 border-blue-200 hover:border-blue-300 hover:bg-blue-100/50 cursor-pointer animate-pulse duration-1000'
                                              : 'bg-blue-50/60 text-blue-400 border-blue-100 cursor-not-allowed opacity-70'
                                            : isBooked
                                              ? 'bg-emerald-50 text-emerald-600 border-emerald-200 cursor-not-allowed opacity-90'
                                              : !isAvailable
                                                ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed opacity-60'
                                                : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300 hover:bg-blue-50 cursor-pointer'
                                      }`}
                                    >
                                      {formatTimeSlot(timeStr)}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {eveningSlots.length > 0 && (
                            <div>
                              <p className="text-xs font-bold text-slate-400 uppercase mb-2">Evening Phase</p>
                              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                                {eveningSlots.map((timeStr, idx) => {
                                  const slotObj = availableSlots.find(s => (typeof s === "string" ? s : s?.time) === timeStr);
                                  const isAvailable = slotObj ? (typeof slotObj === "string" ? true : slotObj.available !== false) : false;
                                  const isBooked = slotObj && typeof slotObj !== "string" && slotObj.available === false;
                                  const isSelected = formData.time === timeStr;
                                  const t_mins = timeToMinutes(timeStr);
                                  const start_mins = formData.time ? timeToMinutes(formData.time) : null;
                                  const duration = procedureDuration || 30;
                                  const isOccupied = formData.time && !isSelected && (t_mins > start_mins) && (t_mins < start_mins + duration);
                                  return (
                                    <button
                                      key={`e-${idx}`}
                                      type="button"
                                      disabled={!isAvailable}
                                      onClick={() => setFormData({ ...formData, time: timeStr })}
                                      className={`py-2 px-1 rounded-lg text-sm font-semibold border transition-all ${
                                        isSelected
                                          ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/20 scale-105'
                                          : isOccupied
                                            ? isAvailable
                                              ? 'bg-blue-50 text-blue-600 border-blue-200 hover:border-blue-300 hover:bg-blue-100/50 cursor-pointer animate-pulse duration-1000'
                                              : 'bg-blue-50/60 text-blue-400 border-blue-100 cursor-not-allowed opacity-70'
                                            : isBooked
                                              ? 'bg-emerald-50 text-emerald-600 border-emerald-200 cursor-not-allowed opacity-90'
                                              : !isAvailable
                                                ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed opacity-60'
                                                : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300 hover:bg-blue-50 cursor-pointer'
                                      }`}
                                    >
                                      {formatTimeSlot(timeStr)}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                      {formData.time && (
                        <div className="mt-3.5 p-3 bg-blue-50/50 border border-blue-100 rounded-xl flex items-center justify-between text-sm text-blue-700 font-semibold animate-in fade-in slide-in-from-top-1 duration-200">
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4 text-blue-500" />
                            <span>Selected Time Preview:</span>
                          </div>
                          <span>
                            {formatTimeWithAmPm(formData.time)} - {formatTimeWithAmPm(minutesToTime(timeToMinutes(formData.time) + (procedureDuration || 30)))} ({procedureDuration || 30} mins)
                          </span>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Section 3: Links & Notes */}
            {!isDateHoliday && (
              <div className="space-y-4 pt-4 border-t border-slate-100">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">Notes for Doctor</label>
                  <textarea
                    value={formData.notes_for_doctor}
                    onChange={(e) => setFormData({ ...formData, notes_for_doctor: e.target.value })}
                    rows={2}
                    placeholder="Optional notes or instructions..."
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white transition-all resize-none font-medium text-slate-700 placeholder:font-normal"
                  />
                </div>
              </div>
            )}
          </form>
        </div>

        <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between gap-3 bg-slate-50/50 shrink-0">
          <div className="text-xs text-slate-500 font-medium">
            {isDateHoliday && (
              <span className="inline-flex items-center gap-1.5 text-amber-800 font-bold bg-amber-100/70 px-3 py-1.5 rounded-xl border border-amber-200">
                <span>{currentHoliday?.icon || "🏛️"}</span>
                <span>Booking disabled on public holidays</span>
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <Button
              type="button"
              onClick={onClose}
              className="px-6 bg-white hover:bg-slate-100 text-slate-700 rounded-xl h-12 font-bold transition-colors cursor-pointer border border-slate-200"
            >
              {isDateHoliday ? "Close" : "Cancel"}
            </Button>
            {!isDateHoliday && (
              <Button
                type="submit"
                form="book-appointment-form"
                disabled={loading}
                className="px-8 bg-blue-600 hover:bg-blue-700 text-white rounded-xl h-12 font-bold transition-colors cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed shadow-md shadow-blue-500/20 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    <span>Booking...</span>
                  </>
                ) : (
                  <>
                    <CalendarDays size={18} />
                    <span>Confirm Booking</span>
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </motion.div>
      {showRegisterPatient && (
        <RegisterPatientDialog
          isOpen={showRegisterPatient}
          onClose={() => setShowRegisterPatient(false)}
          redirectOnSuccess={false}
          branches={branches}
          onSuccess={(newPatient) => {
            if (newPatient) {
              setPatients(prev => {
                if (prev.some(p => p.id === newPatient.id)) return prev;
                return [newPatient, ...prev];
              });
              setFormData(prev => ({ ...prev, patient_id: newPatient.id }));
            }
          }}
          onSelectExisting={(existing) => {
            const patient = patients.find(p => p.id === existing.id) || existing;
            if (!isPatientInBranch(patient, formData.branch_id)) {
              toast.error("This patient belongs to another branch. Change the branch to book for them.");
              return;
            }
            setPatients(prev => (prev.some(p => p.id === patient.id) ? prev : [patient, ...prev]));
            setFormData(prev => ({ ...prev, patient_id: patient.id }));
          }}
        />
      )}

      {/* Mark Clinic Holiday Modal Popup */}
      <AnimatePresence>
        {showMarkHolidayModal && (
          <div className="fixed inset-0 z-[100000] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
              onClick={() => !isSavingHoliday && setShowMarkHolidayModal(false)}
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden z-10 flex flex-col"
            >
              {/* Modal Header */}
              <div className="px-6 py-4.5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-amber-50/70 via-orange-50/40 to-white">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center text-lg shadow-2xs border border-amber-200">
                    {holidayForm.icon || "🏖️"}
                  </div>
                  <div>
                    <h4 className="text-base font-extrabold text-slate-900">Mark Clinic Holiday</h4>
                    <p className="text-xs text-slate-500 font-medium">Close clinic and disable appointment slots</p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={isSavingHoliday}
                  onClick={() => setShowMarkHolidayModal(false)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Modal Body */}
              <form onSubmit={handleSaveHoliday} className="p-6 space-y-4">
                {/* Date Selection */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Holiday Date <span className="text-red-500">*</span>
                  </label>
                  <CustomDatePicker
                    portal
                    clearable={false}
                    date={holidayForm.date}
                    setDate={(d) => setHolidayForm(prev => ({ ...prev, date: d }))}
                    minDate={new Date().toISOString().split("T")[0]}
                    placeholder="Select holiday date"
                  />
                  {(() => {
                    const existingHoliday = getHolidayDetail(holidayForm.date, holidayForm.branchId);
                    if (!existingHoliday || existingHoliday.isCancelled) return null;
                    return (
                      <div className="mt-2 p-3 bg-amber-50 border border-amber-300 rounded-xl text-xs text-amber-950 flex items-center justify-between gap-2 shadow-2xs">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-base">{existingHoliday.holiday.icon || "🏛️"}</span>
                          <span className="truncate">
                            <strong>{existingHoliday.holiday.name}</strong> is active (Clinic closed).
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            await toggleHolidayCancelled({
                              id: existingHoliday.holiday.id,
                              date: holidayForm.date,
                              branchId: holidayForm.branchId && holidayForm.branchId !== "all" ? holidayForm.branchId : null,
                              isCancelled: true,
                              name: existingHoliday.holiday.name,
                              icon: existingHoliday.holiday.icon,
                            });
                            toast.success(`Cancelled holiday! Clinic is open on ${holidayForm.date}`);
                            setHolidayRefreshKey(k => k + 1);
                            setShowMarkHolidayModal(false);
                          }}
                          className="px-2.5 py-1 bg-emerald-600 text-white font-bold rounded-lg text-[11px] shrink-0 hover:bg-emerald-700 transition-colors cursor-pointer shadow-2xs"
                        >
                          Cancel Holiday (Open Clinic)
                        </button>
                      </div>
                    );
                  })()}
                </div>

                {/* Reason Field */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Reason / Occasion <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={holidayForm.name}
                    onChange={(e) => setHolidayForm(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g. Clinic Maintenance, Doctor Leave, Festival..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/25 focus:border-amber-400 transition-all bg-white"
                  />

                  {/* Quick Reason Suggestions */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {[
                      { name: "Clinic Maintenance", icon: "🔧" },
                      { name: "Doctor On Leave", icon: "👨‍⚕️" },
                      { name: "Staff Training", icon: "📚" },
                      { name: "Clinic Closed", icon: "🏖️" },
                      { name: "Local Festival", icon: "✨" },
                    ].map((preset) => (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() => setHolidayForm(prev => ({ ...prev, name: preset.name, icon: preset.icon }))}
                        className={`text-[11px] font-bold px-2 py-1 rounded-lg border transition-all cursor-pointer ${
                          holidayForm.name === preset.name
                            ? "bg-amber-100 text-amber-900 border-amber-300 shadow-2xs"
                            : "bg-slate-50 hover:bg-amber-50/60 text-slate-600 hover:text-amber-900 border-slate-200"
                        }`}
                      >
                        <span className="mr-1">{preset.icon}</span>
                        {preset.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Scope Selection (show all branches + all branches option) */}
                {branches.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                        Branch Scope
                      </label>
                      <span className="text-[11px] font-semibold text-slate-500">
                        {holidayForm.branchId === "all" ? "All Locations" : (branches.find(b => b.id === holidayForm.branchId)?.name || "Specific Branch")}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                      {/* All Branches Option */}
                      <button
                        type="button"
                        onClick={() => setHolidayForm(prev => ({ ...prev, branchId: "all" }))}
                        className={`p-2.5 rounded-xl border text-xs font-bold transition-all text-left flex items-center gap-2.5 cursor-pointer ${
                          holidayForm.branchId === "all"
                            ? "bg-amber-50 border-amber-400 text-amber-950 shadow-xs ring-2 ring-amber-300/60"
                            : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100/80 hover:border-slate-300"
                        }`}
                      >
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${holidayForm.branchId === "all" ? "bg-amber-100 text-amber-700" : "bg-white border border-slate-200 text-slate-500"}`}>
                          <Building2 size={16} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="leading-tight font-bold text-slate-900">All Branches</p>
                          <span className="text-[10px] font-normal text-slate-500">Entire clinic closed</span>
                        </div>
                      </button>

                      {/* Every Branch in the Business */}
                      {branches.map((b) => {
                        const isSelected = holidayForm.branchId === b.id;
                        return (
                          <button
                            key={b.id}
                            type="button"
                            onClick={() => setHolidayForm(prev => ({ ...prev, branchId: b.id }))}
                            className={`p-2.5 rounded-xl border text-xs font-bold transition-all text-left flex items-center gap-2.5 cursor-pointer ${
                              isSelected
                                ? "bg-amber-50 border-amber-400 text-amber-950 shadow-xs ring-2 ring-amber-300/60"
                                : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100/80 hover:border-slate-300"
                            }`}
                          >
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${isSelected ? "bg-blue-100 text-blue-700" : "bg-white border border-slate-200 text-slate-500"}`}>
                              <Building2 size={16} />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="leading-tight font-bold text-slate-900 truncate">{b.name}</p>
                              <span className="text-[10px] font-normal text-slate-500 truncate block">
                                {b.city || b.address || "This branch only"}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Information Callout */}
                <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/80 text-xs text-amber-900 flex items-start gap-2.5">
                  <CalendarOff className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    Saving this will close doctor schedules and block all appointment bookings on this date in the system.
                  </p>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    disabled={isSavingHoliday}
                    onClick={() => setShowMarkHolidayModal(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingHoliday || !holidayForm.name.trim()}
                    className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white text-xs font-bold transition-all shadow-md shadow-amber-500/20 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 cursor-pointer"
                  >
                    {isSavingHoliday ? (
                      <>
                        <Loader2 size={14} className="animate-spin" />
                        <span>Saving Holiday...</span>
                      </>
                    ) : (
                      <>
                        <Palmtree size={14} />
                        <span>Mark as Holiday</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
