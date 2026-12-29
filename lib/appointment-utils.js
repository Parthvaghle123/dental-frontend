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

/** Returns the number for a wa.me link, or shows why it cannot be used. */
function getWhatsAppPhone(mobile, toast) {
  if (!mobile) {
    toast?.error("Patient does not have a phone number registered.");
    return null;
  }

  const cleanPhone = mobile.replace(/[^\d]/g, "");
  if (cleanPhone.length < 10) {
    toast?.error("Patient does not have a valid phone number.");
    return null;
  }

  return cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
}

export function shareInstructionsOnWhatsApp({ patient, treatment, points, clinic }, toast) {
  const phone = getWhatsAppPhone(patient?.mobile, toast);
  if (!phone) return;
  const message = [
    `Hello ${getPatientName(patient)},`,
    `Please follow these instructions for your *${treatment}* treatment:`,
    points.map((point) => `• ${point}`).join("\n"),
    `Thank you,\n${clinic || "DentCare360"}`,
  ].join("\n\n");
  window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, "_blank");
}

export function shareAppointmentOnWhatsApp(appt, toast) {
  const formattedPhone = getWhatsAppPhone(appt?.patient?.mobile, toast);
  if (!formattedPhone) return;
  const toBold = (str) => {
    if (!str) return "";
    return str
      .toString()
      .split("")
      .map((char) => {
        const code = char.charCodeAt(0);
        if (code >= 65 && code <= 90) return String.fromCodePoint(code - 65 + 0x1d5d4);
        if (code >= 97 && code <= 122) return String.fromCodePoint(code - 97 + 0x1d5ee);
        if (code >= 48 && code <= 57) return String.fromCodePoint(code - 48 + 0x1d7ec);
        return char;
      })
      .join("");
  };

  const patientName = toBold(
    `${appt.patient?.first_name || ""} ${appt.patient?.last_name || ""}`.trim()
  );
  const dateTime = appt.rescheduled_at || appt.rescheduled_time || appt.scheduled_at;
  const dateStr = toBold(formatDate(dateTime));
  const timeStr = toBold(formatTime(dateTime));
  const doctorName = toBold(
    `Dr. ${appt.doctor?.first_name || ""} ${appt.doctor?.last_name || ""}`.trim()
  );
  const branchName = toBold(appt.branch?.name || "DentCare360");
  const rawBranchName = appt.branch?.name || "DentCare360";

  const message = `Hello ${patientName},\n\nYour appointment has been successfully scheduled. Please find your appointment details below:\n\n Date: ${dateStr}\n Time: ${timeStr}\n Doctor: ${doctorName}\n Clinic: ${branchName}\n\nWe look forward to seeing you.\n\nThank you,\n${rawBranchName}`;

  const encodedMessage = encodeURIComponent(message);
  const whatsappUrl = `https://wa.me/${formattedPhone}?text=${encodedMessage}`;

  window.open(whatsappUrl, "_blank");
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
