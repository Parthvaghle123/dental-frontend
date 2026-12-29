"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  CalendarDays,
  Loader2,
  Clock,
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import OffDayNotice from "@/components/appointments/off-day-notice";
import { fetchAvailableSlots, resolveProcedureDuration, timeToMinutes, minutesToTime } from "@/lib/slot-utils";
import { Button } from "@/components/ui/button";
import { CustomDatePicker } from "@/components/ui/custom-date-picker";

export default function RescheduleDialog({
  isOpen,
  onClose,
  onSuccess,
  appointment
}) {
  const [loading, setLoading] = useState(false);
  const [fetchingSlots, setFetchingSlots] = useState(false);

  // Data states
  const [availableSlots, setAvailableSlots] = useState([]);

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

  const [allSlots, setAllSlots] = useState([]);
  const [morningSlots, setMorningSlots] = useState([]);
  const [eveningSlots, setEveningSlots] = useState([]);
  const [slotsUnavailableReason, setSlotsUnavailableReason] = useState("");
  const [slotsNotice, setSlotsNotice] = useState("");

  const appointmentDuration = appointment?.duration_minutes || 30;

  // Form states
  const [formData, setFormData] = useState({
    date: appointment?.scheduled_at ? new Date(appointment.scheduled_at).toISOString().split("T")[0] : new Date().toISOString().split("T")[0],
    time: "",
    reason: "",
  });

  // Fetch Slots when date changes (or initially)
  useEffect(() => {
    let isMounted = true;
    const fetchSlots = async (skipCache = false) => {
      const docId = appointment?.doctor?.id || appointment?.doctor_id;
      const branchId = appointment?.branch?.id || appointment?.branch_id;

      if (docId && branchId && formData.date) {
        if (!skipCache) {
          setFetchingSlots(true);
          setAvailableSlots([]);
          setAllSlots([]);
          setSlotsUnavailableReason("");
          setSlotsNotice("");
          setFormData(prev => ({ ...prev, time: "" }));
        }
        try {
          const result = await fetchAvailableSlots({
            doctorId: docId,
            branchId,
            date: formData.date,
            slotDurationMinutes: appointmentDuration,
            excludeAppointmentId: appointment?.id,
            skipCache,
          });

          if (!isMounted) return false;

          if (result.available || (result.all_slots && result.all_slots.length > 0)) {
            setAvailableSlots(result.slots || []);
            setAllSlots(result.all_slots || result.slots || []);
            setMorningSlots(result.morning_slots || []);
            setEveningSlots(result.evening_slots || []);
            setSlotsNotice(result.notice || "");
          } else {
            setAvailableSlots([]);
            setAllSlots([]);
            setMorningSlots([]);
            setEveningSlots([]);
            setSlotsUnavailableReason(result.reason || "No available slots for this date.");
            setSlotsNotice("");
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

    if (isOpen && appointment) {
      fetchSlots(false).then((fromCache) => {
        if (fromCache && isMounted) fetchSlots(true);
      });
    }
    return () => { isMounted = false; };
  }, [formData.date, appointment, isOpen, appointmentDuration]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.date || !formData.time) {
      toast.error("Please select a new date and time");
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
        scheduled_at: scheduledAt,
        duration_minutes: appointmentDuration,
        reason: formData.reason,
      };

      const res = await apiFetch(`/appointments/${appointment.id}/reschedule`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const result = await res.json();
        toast.success("Appointment rescheduled successfully!");
        onSuccess && onSuccess(result.data || result);
        onClose();
      } else {
        const errData = await res.json().catch(() => null);
        toast.error(errData?.message || "Failed to reschedule appointment");
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to reschedule appointment");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !appointment) return null;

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
            Reschedule Appointment
          </h3>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-200 hover:text-slate-700 transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto">
          <div className="mb-6 p-4 bg-blue-50/50 border border-blue-100 rounded-xl">
            <p className="text-sm text-slate-600 mb-1">Rescheduling appointment for</p>
            <p className="font-bold text-slate-900">{appointment.patient?.first_name} {appointment.patient?.last_name}</p>
            <p className="text-sm text-slate-500 mt-1">Dr. {appointment.doctor?.first_name} • {appointment.branch?.name}</p>
          </div>

          <form id="reschedule-form" onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">New Date <span className="text-red-500">*</span></label>
                <CustomDatePicker
                  portal
                  clearable={false}
                  date={formData.date}
                  setDate={(val) => setFormData({ ...formData, date: val })}
                  minDate={new Date().toISOString().split("T")[0]}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 flex items-center justify-between">
                  <span>New Time Slot <span className="text-red-500">*</span></span>
                  <span className="text-xs font-medium text-slate-500 flex items-center gap-2">
                    <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Booked</span>
                    <span>•</span>
                    <span>{appointmentDuration} min slots</span>
                    {fetchingSlots && <span className="text-blue-500 ml-2 inline-flex items-center gap-1"><Loader2 size={12} className="animate-spin" /> Loading...</span>}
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
                            const duration = appointmentDuration || 30;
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
                            const duration = appointmentDuration || 30;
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
                      {formatTimeWithAmPm(formData.time)} - {formatTimeWithAmPm(minutesToTime(timeToMinutes(formData.time) + (appointmentDuration || 30)))} ({appointmentDuration || 30} mins)
                    </span>
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">Reason (Optional)</label>
                <textarea
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  rows={2}
                  placeholder="Why is this appointment being rescheduled?"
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
            form="reschedule-form"
            disabled={loading}
            className="px-8 bg-blue-600 hover:bg-blue-700 text-white rounded-xl h-12 font-bold transition-colors cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed shadow-md shadow-blue-500/20 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                <span>Rescheduling...</span>
              </>
            ) : (
              <>
                <CalendarDays size={18} />
                <span>Confirm Reschedule</span>
              </>
            )}
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
