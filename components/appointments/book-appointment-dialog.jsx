"use client";

import React, { useState, useEffect, useRef } from "react";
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
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import RegisterPatientDialog from "@/components/patients/register-patient-dialog";
import { fetchAvailableSlots, resolveProcedureDuration, timeToMinutes, minutesToTime } from "@/lib/slot-utils";
import { Button } from "@/components/ui/button";
import { CustomDatePicker } from "@/components/ui/custom-date-picker";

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
        apiFetch("/catalog?is_active=true", { skipCache: true }),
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
      const filteredPats = patients.filter(p => 
        p.branch_id === formData.branch_id ||
        p.registration_branch_id === formData.branch_id ||
        p.registration_branch?.id === formData.branch_id ||
        (p.branches && p.branches.some(b => b.id === formData.branch_id || b.branch_id === formData.branch_id))
      );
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
        if (!skipCache) {
          setFetchingSlots(true);
          setAvailableSlots([]);
          setAllSlots([]);
          setSlotsUnavailableReason("");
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
  }, [formData.branch_id, formData.doctor_id, formData.date, procedureDuration, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();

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
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50 shrink-0">
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0 border border-blue-200/50">
              <CalendarDays size={20} />
            </div>
            Book Appointment
          </h3>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-200 hover:text-slate-700 transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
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
                      let list = patients;
                      if (formData.branch_id && formData.branch_id !== "all") {
                        list = list.filter(p => 
                          p.branch_id === formData.branch_id ||
                          p.registration_branch_id === formData.branch_id ||
                          p.registration_branch?.id === formData.branch_id ||
                          (p.branches && p.branches.some(b => b.id === formData.branch_id || b.branch_id === formData.branch_id))
                        );
                      }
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
                    date={formData.date}
                    setDate={(val) => setFormData({ ...formData, date: val })}
                    minDate={new Date().toISOString().split("T")[0]}
                  />
                </div>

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
              </div>
            </div>

            {/* Section 3: Links & Notes */}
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
          </form>
        </div>

        <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-end gap-3 bg-slate-50/50 shrink-0">
          <Button
            type="button"
            onClick={onClose}
            className="px-6 bg-white hover:bg-slate-100 text-slate-700 rounded-xl h-12 font-bold transition-colors cursor-pointer border border-slate-200"
          >
            Cancel
          </Button>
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
        />
      )}
    </div>
  );
}
