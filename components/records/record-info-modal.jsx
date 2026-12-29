"use client";

import { motion } from "framer-motion";
import { FileText, Loader2, X } from "lucide-react";
import { formatDate, formatTime, formatCurrency, formatDoctorName, getChartTypeLabel } from "@/lib/consultation-constants";

export default function RecordInfoModal({ type, record, loading, onClose }) {
  const formatRoleName = (role) => {
    if (!role) return "—";
    return role
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(" ");
  };

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case "MAIN_ADMIN":
      case "OWNER":
        return "bg-purple-50 text-purple-700 border-purple-100";
      case "BRANCH_ADMIN":
        return "bg-blue-50 text-blue-700 border-blue-100";
      case "DOCTOR":
        return "bg-emerald-50 text-emerald-700 border-emerald-100";
      case "RECEPTIONIST":
        return "bg-amber-50 text-amber-700 border-amber-100";
      default:
        return "bg-slate-50 text-slate-700 border-slate-100";
    }
  };

  const getTitle = () => {
    switch (type) {
      case "consultation": return "Consultation Details";
      case "treatment-plan": return "Treatment Plan Details";
      case "appointment": return "Appointment Details";
      case "invoice": return "Invoice Details";
      default: return "Record Details";
    }
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/50 p-4 animate-in fade-in duration-200">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden flex flex-col max-h-[90vh] border border-slate-100"
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-slate-50 to-white">
          <h3 className="font-bold text-[#1a2538] text-[20px] leading-tight flex items-center gap-2">
            <FileText className="h-5 w-5 text-blue-500" />
            {getTitle()}
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-left">
          {loading && !record ? (
            <div className="flex flex-col items-center justify-center py-12 gap-3">
              <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
              <p className="text-sm font-semibold text-slate-500">Loading details from server...</p>
            </div>
          ) : !record ? (
            <div className="text-center py-12 text-slate-500">
              Failed to load record details.
            </div>
          ) : (
            <>
              {/* Record Metadata Fields */}
              <div className="grid grid-cols-2 gap-x-6 gap-y-4 text-sm">
                {type === "consultation" && (
                  <>
                    <DetailItem label="Consultation Date" value={formatDate(record.consultation_date)} />
                    <DetailItem label="Doctor" value={formatDoctorName(record.doctor)} />
                    <DetailItem label="Dental Chart Type" value={getChartTypeLabel(record.dental_chart_type)} />
                    <DetailItem label="Status" value={record.is_completed ? "Completed" : "Open"} isBadge badgeColor={record.is_completed ? "bg-green-50 text-green-700 border-green-100" : "bg-yellow-50 text-yellow-700 border-yellow-100"} />
                  </>
                )}

                {type === "treatment-plan" && (
                  <>
                    <DetailItem label="Plan Title" value={record.title || "Untitled Plan"} />
                    <DetailItem label="Status" value={record.status || "ACTIVE"} isBadge badgeColor={record.status === "COMPLETED" ? "bg-green-50 text-green-700 border-green-100" : "bg-blue-50 text-blue-700 border-blue-100"} />
                    <DetailItem label="Total Cost" value={formatCurrency(record.total_cost || 0)} />
                    <DetailItem label="Total Phases" value={record.total_phases || 0} />
                  </>
                )}

                {type === "appointment" && (
                  <>
                    <DetailItem label="Scheduled At" value={`${formatDate(record.scheduled_at)} ${formatTime(record.scheduled_at)}`} />
                    <DetailItem label="Duration" value={`${record.duration_minutes} minutes`} />
                    <DetailItem label="Doctor" value={formatDoctorName(record.doctor)} />
                    <DetailItem label="Branch" value={record.branch?.name || "—"} />
                    <DetailItem label="Status" value={record.status || "Scheduled"} isBadge badgeColor={record.status === "COMPLETED" ? "bg-green-50 text-green-700 border-green-100" : record.status === "CONFIRMED" ? "bg-blue-50 text-blue-700 border-blue-100" : "bg-yellow-50 text-yellow-700 border-yellow-100"} />
                    {record.cancellation_reason && (
                      <div className="col-span-2">
                        <DetailItem label="Cancellation Reason" value={record.cancellation_reason} className="text-red-600" />
                      </div>
                    )}
                  </>
                )}

                {type === "invoice" && (
                  <>
                    <DetailItem label="Invoice No." value={record.invoice_number} />
                    <DetailItem label="Invoice Date" value={formatDate(record.invoice_date)} />
                    <DetailItem label="Status" value={record.status || "UNPAID"} isBadge badgeColor={record.status === "PAID" ? "bg-green-50 text-green-700 border-green-100" : record.status === "PARTIAL" || record.status === "PARTIALLY_PAID" ? "bg-yellow-50 text-yellow-700 border-yellow-100" : "bg-red-50 text-red-700 border-red-100"} />
                    <DetailItem label="Discount" value={formatCurrency(record.discount || 0)} />
                    <DetailItem label="GST" value={`${record.gst_percentage || 0}% (${formatCurrency(record.gst_amount || 0)})`} />
                    <DetailItem label="Total Amount" value={formatCurrency(record.total || 0)} className="font-bold text-[#1a2538]" />
                    <DetailItem label="Paid Amount" value={formatCurrency(record.paid_amount || 0)} className="text-green-600 font-bold" />
                    <DetailItem label="Pending Balance" value={formatCurrency(record.pending_amount || 0)} className="text-red-600 font-bold" />
                  </>
                )}
              </div>

              {/* Creator Info Section */}
              <div className="mt-6 pt-6 border-t border-slate-100 bg-slate-50/50 rounded-xl p-4 border border-slate-100">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Created By Info</p>
                {record.created_by ? (
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
                      {(record.created_by.first_name || "U").charAt(0)}
                    </div>
                    <div>
                      <p className="text-[15px] font-bold text-slate-800">
                        {record.created_by.first_name} {record.created_by.last_name}
                      </p>
                      <span className={`inline-block text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 mt-1 rounded border ${getRoleBadgeColor(record.created_by.role)}`}>
                        {formatRoleName(record.created_by.role)}
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm font-semibold text-slate-500">Creator information not available.</p>
                )}
              </div>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}

const DetailItem = ({ label, value, isBadge, badgeColor, className = "" }) => {
  return (
    <div className="space-y-1">
      <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">{label}</span>
      {isBadge ? (
        <span className={`inline-block px-2.5 py-0.5 text-xs font-bold rounded-full border ${badgeColor}`}>
          {value}
        </span>
      ) : (
        <span className={`block font-semibold text-slate-700 ${className}`}>{value}</span>
      )}
    </div>
  );
};
