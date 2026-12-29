"use client";

import RecordListPage, { StatusBadge, loadPagedRecords } from "@/components/records/record-list-page";
import { formatDate, formatDoctorName } from "@/lib/consultation-constants";

const load = (options) => loadPagedRecords("/consultations", "items", "is_completed", options);

const STATUS_FILTERS = [["false", "Open"], ["true", "Completed"]];

const columns = [
  { label: "Date", render: (c) => formatDate(c.consultation_date) },
  { label: "Chief Complaint", isLongText: true, render: (c) => c.chief_complaint || "—" },
  { label: "Doctor", render: (c) => formatDoctorName(c.doctor) },
  {
    label: "Status",
    render: (c) => <StatusBadge tone={c.is_completed ? "green" : "yellow"}>{c.is_completed ? "Completed" : "Open"}</StatusBadge>,
  },
];

export default function ConsultationsPage() {
  return (
    <RecordListPage
      title="Consultations"
      description="All patient consultations in this branch"
      columns={columns}
      load={load}
      viewLabel="View Consultation"
      createLabel="New Consultation"
      createType="consultation"
      searchPlaceholder="Search by patient, file number, mobile, complaint..."
      statusFilters={STATUS_FILTERS}
      getHref={(c) => `/dashboard/consultations/${c.id}`}
    />
  );
}
