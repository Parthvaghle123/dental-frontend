import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Calendar as FileText, Pencil, Trash2, Loader2, Building2, Stethoscope, Clock, ChevronsUpDown, Search } from "lucide-react";
import { formatDate, formatTime } from "@/lib/appointment-utils";
import { apiFetch } from "@/lib/api";
import OffDayNotice from "@/components/appointments/off-day-notice";
import { fetchAvailableSlots, getAppointmentTimeString, timeToMinutes, minutesToTime } from "@/lib/slot-utils";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { WheelDatePicker } from "@/components/ui/wheel-date-picker";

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
        className="flex items-center justify-between w-full min-h-[46px] px-4 py-2 border border-slate-200 rounded-xl text-sm bg-slate-50 cursor-pointer focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500 focus-within:bg-white transition-all hover:bg-slate-100/50"
        onClick={() => {
          setIsOpen(!isOpen);
          if (!isOpen) setSearchTerm("");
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
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const AppointmentInfoModal = ({ record, onClose, onSuccess, allowEditDelete = false }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fetchingSlots, setFetchingSlots] = useState(false);
  const [branches, setBranches] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [allSlots, setAllSlots] = useState([]);
  const [morningSlots, setMorningSlots] = useState([]);
  const [eveningSlots, setEveningSlots] = useState([]);
  const [slotsUnavailableReason, setSlotsUnavailableReason] = useState("");
  const [slotsNotice, setSlotsNotice] = useState("");

  // The original booked time of this appointment — used to keep it visible as 'booked' in the slot grid during editing
  const originalTime = record.scheduled_at ? getAppointmentTimeString(record.scheduled_at) : "";
  const originalDate = record.scheduled_at ? record.scheduled_at.split("T")[0] : "";

  const [formData, setFormData] = useState({
    branch_id: record.branch?.id || record.branch_id || "",
    doctor_id: record.doctor?.id || record.doctor_id || "",
    date: record.scheduled_at ? record.scheduled_at.split("T")[0] : "",
    time: record.scheduled_at ? getAppointmentTimeString(record.scheduled_at) : "",
    duration_minutes: record.duration_minutes || 30,
    notes_for_doctor: record.notes_for_doctor || "",
    treatment_plan_id: record.treatment_plan_id || "",
    treatment_plan_phase_id: record.plan_phase_id || "",
  });

  const formatDoctorName = (doctor) => {
    if (!doctor) return "—";
    return `Dr. ${doctor.first_name} ${doctor.last_name}`;
  };

  const formatRoleName = (role) => {
    if (!role) return "—";
    return role
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(" ");
  };

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case "MAIN_ADMIN":
      case "OWNER":
        return "bg-purple-50 text-purple-700 border-purple-100";
      case "BRANCH_ADMIN":
        return "bg-blue-50 text-blue-700 border-blue-100";
      case "DOCTOR":
        return "bg-emerald-50 text-emerald-700 border-emerald-100";
      case "RECEPTIONIST":
        return "bg-amber-50 text-amber-700 border-amber-100";
      default:
        return "bg-slate-50 text-slate-700 border-slate-100";
    }
  };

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

  // Load branch and doctor list on edit trigger
  useEffect(() => {
    if (isEditing) {
      const fetchEditData = async () => {
        try {
          const [branchesRes, doctorsRes] = await Promise.all([
            apiFetch("/branches"),
            apiFetch("/staff?role=DOCTOR&is_active=true"),
          ]);
          if (branchesRes.ok) {
            const bData = await branchesRes.json();
            setBranches(bData.data || []);
          }
          if (doctorsRes.ok) {
            const dData = await doctorsRes.json();
            setDoctors(dData.data || []);
          }
        } catch (error) {
          console.error("Error fetching doctor/branch list:", error);
          toast.error("Failed to load doctors and branches");
        }
      };
      fetchEditData();
    }
  }, [isEditing]);

  // Load slots when doctor, branch, date changes
  useEffect(() => {
    let isMounted = true;
    const fetchSlots = async (skipCache = false) => {
      if (formData.branch_id && formData.doctor_id && formData.date && isEditing) {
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
            slotDurationMinutes: formData.duration_minutes,
            excludeAppointmentId: record.id,
            skipCache,
          });

          if (!isMounted) return;

          if (result.available || (result.all_slots && result.all_slots.length > 0)) {
            let slotsList = result.slots || [];

            // Re-inject all slots occupied by the original appointment as 'booked' ONLY
            // when the user hasn't yet selected a different time. This covers
            // originalTime + every 15-min increment up to originalTime + duration.
            // Once they pick a new slot, the reactive useEffect (below) will free them up.
            const fetchedDate = formData.date;
            const userStillOnOriginal = !formData.time || formData.time === originalTime;
            if (originalTime && fetchedDate === originalDate && userStillOnOriginal) {
              const origDuration = formData.duration_minutes || 30;
              const origStartMins = timeToMinutes(originalTime);
              // All 15-min slots this appointment originally occupied
              const origOccupied = new Set();
              for (let m = origStartMins; m < origStartMins + origDuration; m += 15) {
                origOccupied.add(minutesToTime(m));
              }
              // Inject/override those slots as booked in the available slots list
              const alreadyTimes = new Set(slotsList.map(s => typeof s === "string" ? s : s?.time));
              origOccupied.forEach(t => {
                if (!alreadyTimes.has(t)) {
                  slotsList = [{ time: t, available: false }, ...slotsList];
                }
              });
              slotsList = slotsList.map(s => {
                const t = typeof s === "string" ? s : s?.time;
                if (origOccupied.has(t)) return { time: t, available: false };
                return s;
              });
            }

            setAvailableSlots(slotsList);
            setAllSlots(result.all_slots || result.slots || []);
            setMorningSlots(result.morning_slots || []);
            setEveningSlots(result.evening_slots || []);
            setSlotsNotice(result.notice || "");

            // Preserve current selection: keep whatever time the user has chosen.
            // Only clear if there's truly no selection yet and we're on a different date.
            setFormData((prev) => {
              const currentTime = prev.time;
              // If user hasn't picked anything yet, keep originalTime as the selection
              if (!currentTime) {
                return { ...prev, time: fetchedDate === originalDate ? originalTime : "" };
              }
              return prev; // Preserve user's selection (original or newly chosen time)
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
        } catch (error) {
          console.error("Error fetching slots:", error);
          toast.error("Failed to load available slots");
        } finally {
          if (!skipCache && isMounted) setFetchingSlots(false);
        }
      }
    };

    if (isEditing) {
      fetchSlots(false).then(() => {
        if (isMounted) fetchSlots(true);
      });
    }

    return () => {
      isMounted = false;
    };
  }, [formData.branch_id, formData.doctor_id, formData.date, formData.duration_minutes, isEditing, record.id]);

  // Reactively update ALL original appointment slots' visual state when the user changes time.
  // Original appointment occupied: [originalTime, originalTime + duration) in 15-min steps.
  // If user picks a NEW time → all those slots go back to white/available (free them up).
  // If user still on original / no selection → keep originalTime slot as green (booked).
  useEffect(() => {
    if (!isEditing || !originalTime || formData.date !== originalDate) return;

    const userPickedNewTime = formData.time && formData.time !== originalTime;
    const originalDuration = formData.duration_minutes || 30;
    const originalStartMins = timeToMinutes(originalTime);

    // Build the set of all 15-min slot times originally occupied by this appointment
    const occupiedByOriginal = new Set();
    for (let m = originalStartMins; m < originalStartMins + originalDuration; m += 15) {
      occupiedByOriginal.add(minutesToTime(m));
    }

    setAvailableSlots(prev => {
      if (!prev || prev.length === 0) return prev;
      return prev.map(s => {
        const t = typeof s === "string" ? s : s?.time;
        if (!occupiedByOriginal.has(t)) return s;

        if (userPickedNewTime) {
          // User picked a new time → free up all originally occupied slots (remove green)
          return { time: t, available: true };
        } else {
          // User still on original or no selection → only keep the START time green (booked)
          // Duration-covered slots (10:15, 10:30…) remain as backend returned them
          if (t === originalTime) return { time: t, available: false };
          return s; // leave as-is from backend
        }
      });
    });
  }, [formData.time, formData.date, formData.duration_minutes, isEditing, originalTime, originalDate]);

  const handleSave = async (e) => {
    e.preventDefault();

    if (!formData.branch_id || !formData.doctor_id || !formData.date || !formData.time) {
      toast.error("Please fill all required fields");
      return;
    }

    setLoading(true);
    try {
      let finalTime = formData.time;
      if (eveningSlots.includes(formData.time)) {
        let [hStr, mStr] = formData.time.split(":");
        let h = parseInt(hStr, 10);
        if (h < 12) h += 12;
        finalTime = `${h.toString().padStart(2, '0')}:${mStr}`;
      }

      const scheduledAt = `${formData.date}T${finalTime}:00Z`;

      const payload = {
        branch_id: formData.branch_id,
        doctor_id: formData.doctor_id,
        scheduled_at: scheduledAt,
        duration_minutes: formData.duration_minutes,
        notes_for_doctor: formData.notes_for_doctor,
      };

      const res = await apiFetch(`/appointments/${record.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        toast.success("Appointment updated successfully!");
        onSuccess && onSuccess();
        onClose();
      } else {
        const errData = await res.json().catch(() => null);
        toast.error(errData?.message || "Failed to update appointment");
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to update appointment");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = () => {
    setShowDeleteConfirm(true);
  };

  const executeDelete = async () => {
    try {
      setLoading(true);
      const res = await apiFetch(`/appointments/${record.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        toast.success("Appointment deleted successfully");
        onSuccess && onSuccess();
        onClose();
      } else {
        const err = await res.json().catch(() => null);
        toast.error(err?.message || "Failed to delete appointment");
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete appointment");
    } finally {
      setLoading(false);
      setShowDeleteConfirm(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/50 p-4 animate-in fade-in duration-200">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] border border-slate-100"
      >
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-slate-50 to-white">
          <h3 className="font-bold text-[#1a2538] text-[20px] leading-tight flex items-center gap-2">
            <FileText className="h-5 w-5 text-blue-500" />
            {isEditing ? "Edit Appointment" : "Appointment Details"}
          </h3>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-700 transition-colors cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {isEditing ? (
            <form onSubmit={handleSave} className="space-y-5 text-left">
              {/* Doctor selection */}
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">Doctor</label>
                <CustomSelect
                  value={formData.doctor_id}
                  onChange={(val) => setFormData({ ...formData, doctor_id: val })}
                  options={doctors.map(d => ({ value: d.id, label: `Dr. ${d.first_name} ${d.last_name}` }))}
                  icon={Stethoscope}
                  searchable={true}
                  placeholder="Select Doctor..."
                />
              </div>

              {/* Branch selection */}
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">Branch</label>
                <CustomSelect
                  value={formData.branch_id}
                  onChange={(val) => setFormData({ ...formData, branch_id: val })}
                  options={branches.map(b => ({ value: b.id, label: b.name }))}
                  icon={Building2}
                  placeholder="Select Branch..."
                />
              </div>

              {/* Date Selection */}
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">Date</label>
                <WheelDatePicker
                  date={formData.date}
                  setDate={(val) => setFormData({ ...formData, date: val })}
                  minDate={new Date().toISOString().split("T")[0]}
                />
              </div>

              {/* Time slot Selection */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 flex items-center justify-between">
                  <span>Time Slot</span>
                  <span className="text-xs font-medium text-slate-500 flex items-center gap-2">
                    <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Booked</span>
                    {fetchingSlots && <span className="text-blue-500 inline-flex items-center gap-1"><Loader2 size={12} className="animate-spin" /> Loading...</span>}
                  </span>
                </label>

                <OffDayNotice message={slotsNotice} />

                {allSlots.length === 0 && !fetchingSlots ? (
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
                            const duration = formData.duration_minutes || 30;
                            // Don't highlight original booked slot as occupied even if duration overlaps it
                            const isOccupied = formData.time && !isSelected && !isBooked && (t_mins > start_mins) && (t_mins < start_mins + duration);
                            return (
                              <button
                                key={`m-${idx}`}
                                type="button"
                                disabled={!isAvailable}
                                onClick={() => setFormData({ ...formData, time: timeStr })}
                                className={`py-2 px-1 rounded-lg text-sm font-semibold border transition-all ${isSelected
                                    ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/20 scale-105'
                                    : isBooked
                                      ? 'bg-emerald-50 text-emerald-600 border-emerald-200 cursor-not-allowed opacity-90'
                                      : isOccupied
                                        ? isAvailable
                                          ? 'bg-blue-50 text-blue-600 border-blue-200 hover:border-blue-300 hover:bg-blue-100/50 cursor-pointer animate-pulse duration-1000'
                                          : 'bg-blue-50/60 text-blue-400 border-blue-100 cursor-not-allowed opacity-70'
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
                            const duration = formData.duration_minutes || 30;
                            // Don't highlight original booked slot as occupied even if duration overlaps it
                            const isOccupied = formData.time && !isSelected && !isBooked && (t_mins > start_mins) && (t_mins < start_mins + duration);
                            return (
                              <button
                                key={`e-${idx}`}
                                type="button"
                                disabled={!isAvailable}
                                onClick={() => setFormData({ ...formData, time: timeStr })}
                                className={`py-2 px-1 rounded-lg text-sm font-semibold border transition-all ${isSelected
                                    ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/20 scale-105'
                                    : isBooked
                                      ? 'bg-emerald-50 text-emerald-600 border-emerald-200 cursor-not-allowed opacity-90'
                                      : isOccupied
                                        ? isAvailable
                                          ? 'bg-blue-50 text-blue-600 border-blue-200 hover:border-blue-300 hover:bg-blue-100/50 cursor-pointer animate-pulse duration-1000'
                                          : 'bg-blue-50/60 text-blue-400 border-blue-100 cursor-not-allowed opacity-70'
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
                      {formatTimeWithAmPm(formData.time)} - {formatTimeWithAmPm(minutesToTime(timeToMinutes(formData.time) + (formData.duration_minutes || 30)))} ({formData.duration_minutes || 30} mins)
                    </span>
                  </div>
                )}
              </div>

              {/* Notes for Doctor */}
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

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 bg-slate-50/50 -mx-6 -mb-6 p-4 rounded-b-2xl">
                <Button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-6 bg-white hover:bg-slate-100 text-slate-700 rounded-xl h-11 font-bold transition-colors cursor-pointer border border-slate-200"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={loading}
                  className="px-8 bg-blue-600 hover:bg-blue-700 text-white rounded-xl h-11 font-bold transition-colors cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed shadow-md shadow-blue-500/20 flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>Save Changes</span>
                  )}
                </Button>
              </div>
            </form>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-x-6 gap-y-4 text-sm">
                <DetailItem label="Scheduled At" value={`${formatDate(record.scheduled_at)} ${formatTime(record.scheduled_at)}`} />
                <DetailItem label="Treatment" value={`${record.treatment_phase?.title || record.treatment_plan?.title || "General Consultation"} (${record.duration_minutes || 15} mins)`} />
                <DetailItem label="Doctor" value={formatDoctorName(record.doctor)} />
                <DetailItem label="Branch" value={record.branch?.name || "—"} />
                <DetailItem label="Status" value={record.status || "Scheduled"} isBadge badgeColor={record.status === "COMPLETED" ? "bg-green-50 text-green-700 border-green-100" : record.status === "CONFIRMED" ? "bg-blue-50 text-blue-700 border-blue-100" : "bg-yellow-50 text-yellow-700 border-yellow-100"} />
                {allowEditDelete ? (
                  <div className="space-y-1 text-left">
                    <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">Actions</span>
                    <div className="flex items-center gap-2 mt-0.5">
                      <button
                        onClick={() => setIsEditing(true)}
                        className="group flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-700 border border-slate-200 rounded-xl hover:bg-slate-50 hover:text-blue-600 transition-colors bg-white cursor-pointer shadow-sm"
                      >
                        <Pencil size={12} className="text-slate-400 group-hover:text-blue-600 transition-colors" />
                        Edit
                      </button>
                      <button
                        onClick={handleDelete}
                        className="group flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-700 border border-slate-200 rounded-xl hover:bg-slate-50 hover:text-red-600 transition-colors bg-white cursor-pointer shadow-sm"
                      >
                        <Trash2 size={12} className="text-slate-400 group-hover:text-red-600 transition-colors" />
                        Delete
                      </button>
                    </div>
                  </div>
                ) : (
                  <div />
                )}
                {record.notes_for_doctor && (
                  <div className="col-span-2">
                    <DetailItem label="Notes for Doctor" value={record.notes_for_doctor} />
                  </div>
                )}
                {record.cancellation_reason && (
                  <div className="col-span-2">
                    <DetailItem label="Cancellation Reason" value={record.cancellation_reason} className="text-red-600" />
                  </div>
                )}
              </div>

              <div className="mt-6 pt-6 border-t border-slate-100 bg-slate-50/50 rounded-xl p-4 border border-slate-100">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Created By Info</p>
                {record.created_by ? (
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
                      {(record.created_by.first_name || "U").charAt(0)}
                    </div>
                    <div>
                      <p className="text-[15px] font-bold text-slate-800">
                        {record.created_by.first_name} {record.created_by.last_name}
                      </p>
                      <span className={`inline-block text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 mt-1 rounded border ${getRoleBadgeColor(record.created_by.role)}`}>
                        {formatRoleName(record.created_by.role)}
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm font-semibold text-slate-500">Creator information not available.</p>
                )}
              </div>
            </>
          )}
        </div>
      </motion.div>

      {/* Delete Confirmation Dialog */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-900/40 p-4 animate-in fade-in duration-200">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-[28px] shadow-[0_20px_50px_rgba(0,0,0,0.15)] w-full max-w-[380px] p-7 flex flex-col items-start text-left gap-3.5 relative border border-slate-50"
            >
              <h3 className="font-extrabold text-[#0f172a] text-[22px] tracking-tight mt-1">
                Delete Appointment?
              </h3>
              <p className="text-slate-500/90 text-[14px] font-medium leading-relaxed">
                Are you sure you want to permanently delete this appointment? This action cannot be undone and will free up the scheduled slot.
              </p>

              <div className="flex items-center justify-center gap-3.5 w-full mt-4">
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 py-3.5 text-sm font-bold text-[#1e293b] border border-slate-200 rounded-[18px] hover:bg-slate-50 transition-colors bg-white cursor-pointer shadow-sm animate-in fade-in zoom-in-95 duration-150"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={executeDelete}
                  disabled={loading}
                  className="flex-1 py-3.5 text-sm font-bold text-white bg-[#e50000] hover:bg-[#c40000] rounded-[18px] transition-colors cursor-pointer shadow-sm disabled:opacity-55 disabled:cursor-not-allowed animate-in fade-in zoom-in-95 duration-150"
                >
                  {loading ? "Deleting..." : "Delete"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const DetailItem = ({ label, value, isBadge, badgeColor, className = "" }) => {
  return (
    <div className="space-y-1 text-left">
      <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">{label}</span>
      {isBadge ? (
        <span className={`inline-block px-2.5 py-0.5 text-xs font-bold rounded-full border ${badgeColor}`}>
          {value}
        </span>
      ) : (
        <span className={`block font-semibold text-slate-700 ${className}`}>{value}</span>
      )}
    </div>
  );
};

export default AppointmentInfoModal;
