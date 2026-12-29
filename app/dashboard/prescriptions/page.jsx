"use client";

import { useState } from "react";
import PrescriptionFormDialog from "@/components/prescriptions/prescription-form-dialog";
import RecordListPage from "@/components/records/record-list-page";
import { apiFetch } from "@/lib/api";
import { formatDate, formatDoctorName } from "@/lib/consultation-constants";

// The prescriptions API has no branch filter, search or paging, so they are applied here
const load = async ({ branchId, search, page, pageSize, skipCache }) => {
  const res = await apiFetch("/prescriptions", { skipCache });
  if (!res.ok) throw new Error("Failed to load /prescriptions");
  const { data } = await res.json();
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const all = (data || []).filter((p) => {
    if (branchId && p.branch?.id !== branchId) return false;
    const text = [
      p.patient?.first_name,
      p.patient?.last_name,
      `#${p.patient?.file_number}`,
      p.patient?.mobile,
      ...(p.medicines || []).map((m) => m.medicine_name),
    ].join(" ").toLowerCase();
    return words.every((word) => text.includes(word));
  });
  return { items: all.slice((page - 1) * pageSize, page * pageSize), total: all.length, fromCache: res.fromCache };
};

const columns = [
  { label: "Date", render: (p) => formatDate(p.created_at) },
  { label: "Medicines", isLongText: true, render: (p) => p.medicines?.map((m) => m.medicine_name).join(", ") || "—" },
  { label: "Doctor", render: (p) => formatDoctorName(p.doctor) },
];

const renderCreateForm = ({ patientId, patientName, onClose, onCreated }) => (
  <PrescriptionFormDialog patientId={patientId} patientName={patientName} onClose={onClose} onSaved={() => onCreated()} />
);

export default function PrescriptionsPage() {
  const [editing, setEditing] = useState(null);

  return (
    <>
      <RecordListPage
        title="Prescriptions"
        description="All patient prescriptions in this branch"
        columns={columns}
        load={load}
        createLabel="New Prescription"
        renderCreateForm={renderCreateForm}
        recordType="prescription"
        searchPlaceholder="Search by patient, file number, mobile, medicine..."
        hasInfo={false}
        getEditActions={(prescription, refresh) => [{ label: "Edit", onClick: () => setEditing({ prescription, refresh }) }]}
        getHref={(p) => `/prescriptions/${p.id}`}
        openInNewTab
      />
      {editing && (
        <PrescriptionFormDialog
          patientId={editing.prescription.patient?.id}
          prescription={editing.prescription}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            editing.refresh();
          }}
        />
      )}
    </>
  );
}
