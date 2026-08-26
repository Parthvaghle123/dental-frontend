import React from "react";
import { motion } from "framer-motion";
import { X, Calendar as FileText } from "lucide-react";
import { formatDate, formatTime } from "@/lib/appointment-utils";

const AppointmentInfoModal = ({ record, onClose }) => {
  const formatDoctorName = (doctor) => {
    if (!doctor) return "—";
    return `Dr. ${doctor.first_name} ${doctor.last_name}`;
  };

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

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/50 p-4 animate-in fade-in duration-200">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden flex flex-col max-h-[90vh] border border-slate-100"
      >
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-slate-50 to-white">
          <h3 className="font-bold text-[#1a2538] text-[20px] leading-tight flex items-center gap-2">
            <FileText className="h-5 w-5 text-blue-500" />
            Appointment Details
          </h3>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-700 transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="grid grid-cols-2 gap-x-6 gap-y-4 text-sm">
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
          </div>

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
        </div>
      </motion.div>
    </div>
  );
};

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

export default AppointmentInfoModal;
