export const DENTAL_CONDITIONS = [
  { value: "CARIES", label: "Caries", color: "#EF4444", marker: "dot" },
  { value: "FRACTURE", label: "Fracture", color: "#F97316", marker: "dot" },
  { value: "MOBILITY", label: "Mobility", color: "#EAB308", marker: "dot" },
  { value: "ROOT_STUMP", label: "Root Stump", color: "#92400E", marker: "dot" },
  { value: "MISSING_TOOTH", label: "Missing Tooth", color: "#9CA3AF", marker: "x" },
  { value: "IMPACTED", label: "Impacted", color: "#9333EA", marker: "dot" },
  { value: "SUPRA_ERUPTED", label: "Supra Erupted", color: "#06B6D4", marker: "dot" },
  { value: "PERIAPICAL_ABSCESS", label: "Periapical Abscess", color: "#B91C1C", marker: "dot" },
  { value: "RCT_DONE", label: "RCT Done", color: "#2563EB", marker: "dot" },
  { value: "CROWN", label: "Crown", color: "#D97706", marker: "crown" },
  { value: "BRIDGE", label: "Bridge", color: "#64748B", marker: "dot" },
  { value: "IMPLANT", label: "Implant", color: "#0D9488", marker: "dot" },
];

export const CHART_TYPES = [
  { value: "ADULT", label: "Permanent" },
  { value: "PEDIATRIC", label: "Deciduous" },
];

// No longer offered for new charts, but older consultations can still have it
const MIXED_CHART_TYPE = { value: "MIXED", label: "Mixed" };

export function getChartTypeOptions(currentType) {
  return currentType === MIXED_CHART_TYPE.value ? [...CHART_TYPES, MIXED_CHART_TYPE] : CHART_TYPES;
}

export function getChartTypeLabel(type) {
  return getChartTypeOptions(type).find((option) => option.value === type)?.label || "—";
}

export const ADULT_TEETH = {
  upperRight: ["18", "17", "16", "15", "14", "13", "12", "11"],
  upperLeft: ["21", "22", "23", "24", "25", "26", "27", "28"],
  lowerLeft: ["38", "37", "36", "35", "34", "33", "32", "31"],
  lowerRight: ["41", "42", "43", "44", "45", "46", "47", "48"],
};

export const PEDIATRIC_TEETH = {
  upperRight: ["55", "54", "53", "52", "51"],
  upperLeft: ["61", "62", "63", "64", "65"],
  lowerLeft: ["75", "74", "73", "72", "71"],
  lowerRight: ["81", "82", "83", "84", "85"],
};

export const MIXED_TEETH = {
  upperRight: ["18", "55", "54", "53", "52", "51"],
  upperLeft: ["61", "62", "63", "64", "65", "28"],
  lowerLeft: ["38", "75", "74", "73", "72", "71"],
  lowerRight: ["81", "82", "83", "84", "85", "48"],
};

/**
 * Text for one or more comma-separated teeth. Deciduous teeth (51-85) keep the quadrant
 * digit and show their position as a letter, e.g. "16, 55" becomes "16, 5E".
 */
export function formatToothNumbers(toothNumbers) {
  return String(toothNumbers ?? "")
    .split(",")
    .map((tooth) => tooth.trim().replace(/^([5-8])([1-5])$/, (_, quadrant, position) => quadrant + "ABCDE"[position - 1]))
    .join(", ");
}

/**
 * Picture for a tooth number. Deciduous teeth (51-85) use the permanent tooth of the
 * same shape, so both charts look alike; their molars match permanent molars, not premolars.
 */
export function getToothImagePath(toothNumber) {
  let quadrant = Math.floor(Number(toothNumber) / 10);
  let position = Number(toothNumber) % 10;
  if (quadrant >= 5 && quadrant <= 8 && position >= 1 && position <= 5) {
    quadrant -= 4;
    if (position === 4) position = 7;
    else if (position === 5) position = 6;
  }
  if (!(quadrant >= 1 && quadrant <= 4 && position >= 1 && position <= 8)) return null;
  return `/adult-tooth/adult-teeth_${quadrant}${position}.png`;
}

export function getToothType(toothNumber) {
  const num = parseInt(toothNumber, 10);
  if (isNaN(num)) return "incisor";

  const secondDigit = num % 10;

  if (toothNumber.startsWith("5") || toothNumber.startsWith("6") ||
      toothNumber.startsWith("7") || toothNumber.startsWith("8")) {
    if (secondDigit === 1) return "primary_incisor";
    if (secondDigit === 2) return "primary_incisor";
    if (secondDigit === 3) return "primary_canine";
    if (secondDigit === 4) return "primary_molar";
    if (secondDigit === 5) return "primary_molar";
  }

  if (secondDigit === 1) return "incisor";
  if (secondDigit === 2) return "incisor";
  if (secondDigit === 3) return "canine";
  if (secondDigit === 4) return "premolar";
  if (secondDigit === 5) return "premolar";
  if (secondDigit === 6) return "molar";
  if (secondDigit === 7) return "molar";
  if (secondDigit === 8) return "molar";

  return "incisor";
}

export const DOCUMENT_TYPES = [
  { value: "XRAY", label: "X-Ray" },
  { value: "INTRAORAL_PHOTO", label: "Intraoral Photo" },
  { value: "LAB_REPORT", label: "Lab Report" },
  { value: "OTHER", label: "Other" },
];

export function getConditionMeta(condition) {
  return DENTAL_CONDITIONS.find((c) => c.value === condition) || {
    value: condition,
    label: condition,
    color: "#6B7280",
    marker: "dot",
  };
}

export function formatDoctorName(doctor) {
  if (!doctor) return "—";
  const name = `${doctor.first_name || ""} ${doctor.last_name || ""}`.trim();
  return name ? `Dr. ${name}` : "—";
}

export function formatDate(dateStr, options = {}) {
  if (!dateStr) return "—";
  
  // Extract just the date part (YYYY-MM-DD) to prevent timezone shifts
  const match = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    const year = match[1];
    const month = parseInt(match[2], 10) - 1;
    const day = match[3];
    return new Date(year, month, day).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      ...options,
    });
  }
  
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...options,
  });
}

export function formatTime(isoString) {
  if (!isoString) return "—";
  // Ignore timezone offsets added by backend (assume time is already local)
  const match = isoString.match(/T(\d{2}):(\d{2})/);
  if (match) {
    let hour = parseInt(match[1], 10);
    const minute = match[2];
    const ampm = hour >= 12 ? 'pm' : 'am';
    hour = hour % 12;
    if (hour === 0) hour = 12;
    return `${hour < 10 ? '0' + hour : hour}:${minute} ${ampm}`;
  }
  
  // Fallback
  return new Date(isoString).toLocaleTimeString("en-IN", { hour: '2-digit', minute: '2-digit' });
}

export function formatCurrency(amount) {
  if (amount == null) return "—";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}
