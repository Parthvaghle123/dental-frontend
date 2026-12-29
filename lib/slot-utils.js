import { apiFetch } from "./api";
import { isHoliday, getIndianHoliday } from "./holiday-utils";

const DAY_NAMES = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];
const INACTIVE_STATUSES = ["CANCELLED", "RESCHEDULED", "NO_SHOW"];

export function normalizeTime(timeStr) {
  if (!timeStr) return "00:00";
  const parts = timeStr.split(":");
  return `${parts[0].padStart(2, "0")}:${parts[1].padStart(2, "0")}`;
}

export function timeToMinutes(timeStr) {
  const [h, m] = normalizeTime(timeStr).split(":").map(Number);
  return h * 60 + m;
}

export function minutesToTime(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function getDayOfWeekFromDate(dateStr) {
  const d = new Date(`${dateStr}T12:00:00Z`);
  return DAY_NAMES[d.getUTCDay()];
}

export function generateSlotsForRange(startTime, endTime, slotDurationMinutes) {
  const start = timeToMinutes(startTime);
  const end = timeToMinutes(endTime);
  const slots = [];

  if (!slotDurationMinutes || slotDurationMinutes <= 0 || start >= end) {
    return slots;
  }

  let current = start;
  while (current + slotDurationMinutes <= end) {
    slots.push(minutesToTime(current));
    current += slotDurationMinutes;
  }

  return slots;
}

export function slotsOverlap(start1, duration1, start2, duration2) {
  const s1 = timeToMinutes(start1);
  const e1 = s1 + duration1;
  const s2 = timeToMinutes(start2);
  const e2 = s2 + duration2;
  return s1 < e2 && s2 < e1;
}

export function getAppointmentTimeString(scheduledAt) {
  if (!scheduledAt) return "";
  const match = String(scheduledAt).match(/T(\d{2}:\d{2})/);
  return match ? match[1] : normalizeTime(String(scheduledAt).slice(11, 16));
}

export function filterAvailableSlots(allSlots, bookedAppointments, slotDurationMinutes, excludeAppointmentId = null) {
  return allSlots.filter((slot) =>
    !bookedAppointments.some((appt) => {
      if (excludeAppointmentId && appt.id === excludeAppointmentId) return false;
      const apptTime = getAppointmentTimeString(appt.scheduled_at);
      const apptDuration = appt.duration_minutes || 15;
      return slotsOverlap(slot, slotDurationMinutes, apptTime, apptDuration);
    })
  );
}

export function resolveProcedureDuration(procedureId, catalog = []) {
  if (!procedureId) return 30;
  const proc = catalog.find((p) => p.id === procedureId);
  return proc?.duration_minutes || 30;
}

function formatDayName(dayOfWeek) {
  return dayOfWeek.charAt(0) + dayOfWeek.slice(1).toLowerCase();
}

function getUnavailableMessage(reason, dayOfWeek, hasBranchSchedule) {
  if (reason === "No schedule") {
    if (!hasBranchSchedule) {
      return "This doctor has no schedule at this branch. Please add the doctor's schedule in Settings first.";
    }
    return `Doctor is not available on ${formatDayName(dayOfWeek)}. Please select another date.`;
  }
  if (reason === "Doctor is on leave") {
    return "Doctor is on leave on this date. Please select another date.";
  }
  return reason || "No available slots for this date.";
}

/**
 * Fetches available appointment slots using doctor schedules, leaves,
 * existing appointments, and the selected procedure duration.
 */
export async function fetchAvailableSlots({
  doctorId,
  branchId,
  date,
  slotDurationMinutes = 30,
  excludeAppointmentId = null,
  skipCache = false,
}) {
  if (date && isHoliday(date, branchId)) {
    const hol = getIndianHoliday(date, branchId);
    return {
      available: false,
      reason: `Clinic is closed on holiday: ${hol?.name || "Official Holiday"}.`,
      slots: [],
      all_slots: [],
      morning_slots: [],
      evening_slots: [],
      fromCache: false,
    };
  }

  const duration = slotDurationMinutes || 30;
  const dayOfWeek = getDayOfWeekFromDate(date);

  try {
    let slotsUrl = `/appointments/slots?doctor_id=${doctorId}&branch_id=${branchId}&date_from=${date}&date_to=${date}&duration_minutes=${duration}`;
    if (excludeAppointmentId) {
      slotsUrl += `&exclude_appointment_id=${excludeAppointmentId}`;
    }

    const [schedulesRes, slotsRes] = await Promise.all([
      apiFetch(`/doctors/${doctorId}/schedules`, { skipCache }),
      apiFetch(slotsUrl, { skipCache }),
    ]);

    const fromCache = schedulesRes.fromCache || slotsRes.fromCache;

    const schedulesData = schedulesRes.ok ? (await schedulesRes.json()).data || [] : [];
    const daySchedules = schedulesData.filter(
      (sch) => sch.branch_id === branchId && sch.day_of_week === dayOfWeek && sch.is_available
    );

    // Assume a schedule exists if the lookup failed, so we never wrongly say there is none
    const hasBranchSchedule =
      !schedulesRes.ok || schedulesData.some((sch) => sch.branch_id === branchId && sch.is_available);

    let potentialMorningSlots = [];
    let potentialEveningSlots = [];
    let potentialAllSlots = [];

    for (const sch of daySchedules) {
      const slots = generateSlotsForRange(sch.start_time, sch.end_time, 15);
      if (sch.shift === "MORNING") {
        potentialMorningSlots.push(...slots);
      } else if (sch.shift === "EVENING") {
        potentialEveningSlots.push(...slots);
      }
      potentialAllSlots.push(...slots);
    }

    potentialMorningSlots = [...new Set(potentialMorningSlots)].sort((a, b) => timeToMinutes(a) - timeToMinutes(b));
    potentialEveningSlots = [...new Set(potentialEveningSlots)].sort((a, b) => timeToMinutes(a) - timeToMinutes(b));
    potentialAllSlots = [...new Set(potentialAllSlots)].sort((a, b) => timeToMinutes(a) - timeToMinutes(b));

    if (!slotsRes.ok) {
      return {
        available: false,
        reason: "Failed to fetch slots from backend",
        slots: [],
        all_slots: potentialAllSlots,
        morning_slots: [],
        evening_slots: [],
        slot_duration_minutes: duration,
        fromCache
      };
    }

    const slotsJson = await slotsRes.json();
    const dayData = slotsJson.data?.[0];

    if (!dayData || !dayData.available) {
      return {
        available: false,
        reason: getUnavailableMessage(dayData?.reason, dayOfWeek, hasBranchSchedule),
        slots: [],
        all_slots: [],
        morning_slots: [],
        evening_slots: [],
        slot_duration_minutes: duration,
        fromCache
      };
    }

    let rawSlots = dayData.slots || [];
    // The schedule has no hours for an off day, so the backend's own slots are the full list
    if (dayData.off_day) {
      const getShiftTimes = (shift) =>
        rawSlots.filter((group) => group.shift === shift).flatMap((group) => group.slots.map((slot) => slot.time));
      potentialMorningSlots = getShiftTimes("MORNING");
      potentialEveningSlots = getShiftTimes("EVENING");
      potentialAllSlots = [...potentialMorningSlots, ...potentialEveningSlots];
    }
    let availableSlots = [];
    if (rawSlots.length > 0 && rawSlots[0] && Array.isArray(rawSlots[0].slots)) {
      rawSlots.forEach(group => {
        availableSlots.push(...group.slots);
      });
    } else {
      availableSlots = rawSlots.map(s => typeof s === "string" ? s : s?.time || s).filter(s => typeof s === "string");
    }

    const todayDateStr = new Date().toISOString().split("T")[0];
    if (date < todayDateStr) {
      availableSlots = [];
    } else if (date === todayDateStr) {
      const now = new Date();
      const currentMinutes = now.getHours() * 60 + now.getMinutes();

      availableSlots = availableSlots.filter(slotObj => {
        const slot = typeof slotObj === "string" ? slotObj : slotObj?.time;
        if (!slot || typeof slot !== "string") return false;

        // Keep booked slots (available is false) in the list regardless of current time
        if (slotObj && typeof slotObj !== "string" && slotObj.available === false) {
          return true;
        }

        let [h, m] = slot.split(":").map(Number);
        // Convert evening 12-hour values to 24-hour equivalent for comparison
        if (potentialEveningSlots.includes(slot) && h < 12) {
          h += 12;
        }
        const slotMinutes = h * 60 + m;
        return slotMinutes > currentMinutes;
      });
    }

    const morningSlots = potentialMorningSlots;
    const eveningSlots = potentialEveningSlots;

    return {
      available: availableSlots.length > 0,
      slot_duration_minutes: duration,
      total_slots: potentialAllSlots.length,
      available_slots: availableSlots.length,
      slots: availableSlots,
      all_slots: potentialAllSlots,
      morning_slots: morningSlots,
      evening_slots: eveningSlots,
      notice: dayData.off_day
        ? `${formatDayName(dayOfWeek)} is not in this doctor's schedule. You can still book a slot.`
        : "",
      fromCache
    };
  } catch (error) {
    console.error("Error in fetchAvailableSlots:", error);
    return {
      available: false,
      reason: "An error occurred while fetching slots.",
      slots: [],
      all_slots: [],
      morning_slots: [],
      evening_slots: [],
      slot_duration_minutes: duration,
      fromCache: false
    };
  }
}
