"use client";

import CreateInvoiceDialog from "@/components/invoices/create-invoice-dialog";
import RecordListPage, { StatusBadge, loadPagedRecords } from "@/components/records/record-list-page";
import { formatCurrency, formatDate } from "@/lib/consultation-constants";

const load = (options) => loadPagedRecords("/invoices", "invoices", "status", options);

const STATUSES = {
  DRAFT: ["Draft", "gray"],
  ISSUED: ["Issued", "blue"],
  PARTIALLY_PAID: ["Partially Paid", "yellow"],
  PAID: ["Paid", "green"],
  CANCELLED: ["Cancelled", "red"],
};

const STATUS_FILTERS = Object.entries(STATUSES)
  .filter(([value]) => value !== "DRAFT")
  .map(([value, [label]]) => [value, label]);

const columns = [
  { label: "Invoice No.", render: (i) => <span className="font-semibold text-slate-900">{i.invoice_number || "—"}</span> },
  { label: "Date", render: (i) => formatDate(i.invoice_date) },
  { label: "Total", render: (i) => formatCurrency(i.total) },
  { label: "Pending", render: (i) => formatCurrency(i.pending_amount) },
  {
    label: "Status",
    render: (i) => {
      const [label, tone] = STATUSES[i.status] || [i.status, "gray"];
      return <StatusBadge tone={tone}>{label}</StatusBadge>;
    },
  },
];

const renderCreateForm = ({ branchId, onCreated, ...props }) => (
  <CreateInvoiceDialog
    {...props}
    isOpen
    patientBranchId={branchId}
    onSuccess={(invoice) => onCreated(`/dashboard/invoices/${invoice.id}`)}
  />
);

export default function InvoicesPage() {
  return (
    <RecordListPage
      title="Invoices"
      description="All patient invoices in this branch"
      columns={columns}
      load={load}
      createLabel="New Invoice"
      renderCreateForm={renderCreateForm}
      recordType="invoice"
      searchPlaceholder="Search by patient, file number, mobile, invoice no..."
      statusFilters={STATUS_FILTERS}
      getHref={(i) => `/dashboard/invoices/${i.id}`}
    />
  );
}
