export const PERIOD_OPTIONS = [
  { value: "today", label: "Today" },
  { value: "week", label: "This Week" },
  { value: "month", label: "This Month" },
  { value: "year", label: "This Year" },
  { value: "custom", label: "Custom Range" },
];

export const PAYMENT_MODES = [
  { value: "CASH", label: "Cash" },
  { value: "UPI", label: "UPI" },
  { value: "ONLINE", label: "Online" },
  { value: "CARD", label: "Card" },
  { value: "CHEQUE", label: "Cheque" },
];

export function buildFinanceQuery({ period = "month", dateFrom, dateTo, branchId, categoryId } = {}) {
  const params = new URLSearchParams();
  if (period) params.set("period", period);
  if (period === "custom" && dateFrom) params.set("date_from", dateFrom);
  if (period === "custom" && dateTo) params.set("date_to", dateTo);
  if (branchId && branchId !== "all") params.set("branch_id", branchId);
  if (categoryId) params.set("category_id", categoryId);
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

export function formatFinanceCurrency(amount, { decimals = false } = {}) {
  if (amount == null || Number.isNaN(Number(amount))) return "—";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: decimals ? 2 : 0,
    maximumFractionDigits: decimals ? 2 : 0,
  }).format(Number(amount));
}

export function formatPeriodLabel(period) {
  const found = PERIOD_OPTIONS.find((p) => p.value === period);
  return found?.label || "This Month";
}

export function formatShortDate(dateStr) {
  if (!dateStr) return "";
  const match = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    const month = parseInt(match[2], 10) - 1;
    const day = match[3];
    return new Date(match[1], month, day).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    });
  }
  return dateStr;
}

export function formatDateRange(start, end) {
  if (!start || !end) return "Select dates";
  const fmt = (d) => {
    const match = d.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!match) return d;
    const month = parseInt(match[2], 10) - 1;
    const day = match[3];
    return new Date(match[1], month, day).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };
  return `${fmt(start)} - ${fmt(end)}`;
}

export const PAYMENT_MODE_COLORS = {
  CASH: { bg: "bg-emerald-50", text: "text-emerald-600", icon: "text-emerald-500" },
  UPI: { bg: "bg-violet-50", text: "text-violet-600", icon: "text-violet-500" },
  ONLINE: { bg: "bg-blue-50", text: "text-blue-600", icon: "text-blue-500" },
  CARD: { bg: "bg-amber-50", text: "text-amber-600", icon: "text-amber-500" },
  CHEQUE: { bg: "bg-slate-50", text: "text-slate-600", icon: "text-slate-500" },
};

export const DEFAULT_BRANCH_COLORS = ["#7C3AED", "#3B82F6", "#F97316", "#10B981", "#EC4899"];
