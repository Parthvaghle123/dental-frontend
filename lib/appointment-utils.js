import {
  Clock,
  CheckCircle2,
  PlayCircle,
  XCircle,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

export const STATUS_STYLES = {
  SCHEDULED: { bg: "bg-slate-100", text: "text-slate-700", border: "border-slate-200", icon: Clock, chart: "#94A3B8" },
  CONFIRMED: { bg: "bg-blue-50", text: "text-blue-700", border: "border-blue-200", icon: CheckCircle2, chart: "#3B82F6" },
  IN_PROGRESS: { bg: "bg-yellow-50", text: "text-yellow-700", border: "border-yellow-200", icon: PlayCircle, chart: "#F59E0B" },
  COMPLETED: { bg: "bg-green-50", text: "text-green-700", border: "border-green-200", icon: CheckCircle2, chart: "#10B981" },
  CANCELLED: { bg: "bg-red-50", text: "text-red-700", border: "border-red-200", icon: XCircle, chart: "#EF4444" },
  NO_SHOW: { bg: "bg-orange-50", text: "text-orange-700", border: "border-orange-200", icon: AlertCircle, chart: "#F97316" },
  RESCHEDULED: { bg: "bg-purple-50", text: "text-purple-700", border: "border-purple-200", icon: RefreshCw, chart: "#A855F7" },
};

export const STATUS_LEGEND = [
  { status: "SCHEDULED", label: "Scheduled", color: "bg-slate-400" },
  { status: "CONFIRMED", label: "Confirmed", color: "bg-blue-500" },
  { status: "IN_PROGRESS", label: "In Progress", color: "bg-amber-500" },
  { status: "COMPLETED", label: "Completed", color: "bg-green-500" },
  { status: "NO_SHOW", label: "No Show", color: "bg-red-500" },
  { status: "CANCELLED", label: "Cancelled", color: "bg-red-300 ring-2 ring-red-500" },
  { status: "RESCHEDULED", label: "Rescheduled", color: "bg-purple-500" },
];

export function formatTime(isoString) {
  if (!isoString) return "N/A";
  const match = isoString.match(/T(\d{2}):(\d{2})/);
  if (match) {
    let hour = parseInt(match[1], 10);
    const minute = match[2];
    const ampm = hour >= 12 ? "pm" : "am";
    hour = hour % 12;
    if (hour === 0) hour = 12;
    return `${hour < 10 ? "0" + hour : hour}:${minute} ${ampm}`;
  }
  return "N/A";
}

export function formatDate(isoString) {
  if (!isoString) return "N/A";
  const match = isoString.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    const year = match[1];
    const month = parseInt(match[2], 10) - 1;
    const day = match[3];
    const d = new Date(year, month, day);
    return d.toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" });
  }
  return "N/A";
}

export function formatShortDate(isoString) {
  if (!isoString) return "N/A";
  const match = isoString.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    const month = parseInt(match[2], 10) - 1;
    const day = match[3];
    const d = new Date(match[1], month, day);
    return d.toLocaleDateString("en-IN", { month: "short", day: "numeric" });
  }
  return "N/A";
}

export function getAppointmentTime(appt) {
  return appt.rescheduled_at || appt.rescheduled_time || appt.scheduled_at;
}

export function getPatientName(patient) {
  if (!patient) return "Unknown";
  return `${patient.first_name || ""} ${patient.last_name || ""}`.trim() || "Unknown";
}

export function getDoctorName(doctor) {
  if (!doctor) return "Unknown";
  const name = `${doctor.first_name || ""} ${doctor.last_name || ""}`.trim();
  return name ? `Dr. ${name}` : "Unknown";
}

export function getAppointmentReason(appt) {
  return appt.reason || appt.notes || appt.chief_complaint || appt.purpose || "—";
}

export function getDurationLabel(appt) {
  const mins = appt.duration_minutes || appt.slot_duration || 30;
  return `${mins} mins`;
}

export function countByStatus(appointments) {
  const counts = {};
  appointments.forEach((appt) => {
    counts[appt.status] = (counts[appt.status] || 0) + 1;
  });
  return counts;
}

export function toDateString(date) {
  return date.toISOString().split("T")[0];
}

export function getYesterdayString() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return toDateString(d);
}

export function getMonthStart() {
  const d = new Date();
  d.setDate(1);
  d.setHours(0, 0, 0, 0);
  return d;
}
