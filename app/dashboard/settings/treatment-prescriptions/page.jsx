"use client";

import { useState } from "react";
import PrescriptionFormDialog from "@/components/prescriptions/prescription-form-dialog";
import RecordListPage from "@/components/records/record-list-page";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/consultation-constants";

const getName = (item) => item.procedure?.name || "—";

// The API returns every treatment prescription of the clinic, so search and paging are applied here
const load = async ({ search, page, pageSize, skipCache }) => {
  const res = await apiFetch("/treatment-prescriptions", { skipCache });
  if (!res.ok) throw new Error("Failed to load /treatment-prescriptions");
  const { data } = await res.json();
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const all = (data || []).filter((item) => {
    const text = [getName(item), ...item.medicines.map((m) => m.medicine_name)].join(" ").toLowerCase();
    return words.every((word) => text.includes(word));
  });
  return { items: all.slice((page - 1) * pageSize, page * pageSize), total: all.length, fromCache: res.fromCache };
};

const columns = [
  { label: "Medicines", isLongText: true, render: (item) => item.medicines.map((m) => m.medicine_name).join(", ") },
  { label: "Advice", isLongText: true, render: (item) => item.advice || "—" },
  { label: "Updated", render: (item) => formatDate(item.updated_at) },
];

const renderCreateForm = ({ onClose, onCreated }) => (
  <PrescriptionFormDialog isTreatmentPrescription onClose={onClose} onSaved={() => onCreated()} />
);

export default function TreatmentPrescriptionsPage() {
  const [editing, setEditing] = useState(null);
  const openEdit = (item, refresh) => setEditing({ item, refresh });

  return (
    <>
      <RecordListPage
        title="Treatment Prescriptions"
        description="Added to the patient automatically when the treatment is selected in a treatment plan"
        nameLabel="Treatment"
        getName={getName}
        columns={columns}
        load={load}
        createLabel="New Prescription"
        renderCreateForm={renderCreateForm}
        recordType="treatment-prescription"
        searchPlaceholder="Search by treatment, medicine..."
        hasInfo={false}
        onOpen={openEdit}
        getEditActions={(item, refresh) => [{ label: "Edit", onClick: () => openEdit(item, refresh) }]}
      />
      {editing && (
        <PrescriptionFormDialog
          isTreatmentPrescription
          prescription={editing.item}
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
