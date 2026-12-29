"use client";

import RecordListPage, { StatusBadge, loadPagedRecords } from "@/components/records/record-list-page";
import { formatCurrency, formatDate } from "@/lib/consultation-constants";

const load = (options) => loadPagedRecords("/treatment-plans", "items", "status", options);

const STATUSES = {
  ACTIVE: ["Active", "blue"],
  COMPLETED: ["Completed", "green"],
  ON_HOLD: ["On Hold", "yellow"],
  CANCELLED: ["Cancelled", "red"],
};

const STATUS_FILTERS = Object.entries(STATUSES)
  .filter(([value]) => value !== "ON_HOLD")
  .map(([value, [label]]) => [value, label]);

const columns = [
  { label: "Date", render: (p) => formatDate(p.created_at) },
  { label: "Treatment Plan", isLongText: true, render: (p) => p.title || "—" },
  { label: "Cost", render: (p) => formatCurrency(p.final_cost) },
  {
    label: "Status",
    render: (p) => {
      const [label, tone] = STATUSES[p.status] || [p.status, "gray"];
      return <StatusBadge tone={tone}>{label}</StatusBadge>;
    },
  },
];

export default function TreatmentPlansPage() {
  return (
    <RecordListPage
      title="Treatment Plans"
      description="All patient treatment plans in this branch"
      columns={columns}
      load={load}
      viewLabel="View Plan"
      createLabel="New Treatment Plan"
      createType="treatment-plan"
      searchPlaceholder="Search by patient, file number, mobile, plan..."
      statusFilters={STATUS_FILTERS}
      getHref={(p) => `/dashboard/treatment-plans/${p.id}`}
    />
  );
}
