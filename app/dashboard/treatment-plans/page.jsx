"use client";

import CreateTreatmentPlanDialog from "@/components/treatment-plans/create-plan-dialog";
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

const renderCreateForm = ({ onCreated, ...props }) => (
  <CreateTreatmentPlanDialog {...props} isOpen onSuccess={(plan) => onCreated(`/dashboard/treatment-plans/${plan.id}`)} />
);

export default function TreatmentPlansPage() {
  return (
    <RecordListPage
      title="Treatment Plans"
      description="All patient treatment plans in this branch"
      columns={columns}
      load={load}
      createLabel="New Treatment Plan"
      renderCreateForm={renderCreateForm}
      recordType="treatment-plan"
      searchPlaceholder="Search by patient, file number, mobile, plan..."
      statusFilters={STATUS_FILTERS}
      getHref={(p) => `/dashboard/treatment-plans/${p.id}`}
    />
  );
}
