import React from "react";
import { motion } from "framer-motion";
import { X, Building2 } from "lucide-react";

const formatTime = (timeStr) => {
  if (!timeStr) return '--:--';
  const [hourStr, minuteStr] = timeStr.split(':');
  let hour = parseInt(hourStr, 10);
  const minute = minuteStr;
  const ampm = hour >= 12 ? 'PM' : 'AM';
  hour = hour % 12;
  hour = hour ? hour : 12;
  const formattedHour = hour < 10 ? `0${hour}` : hour;
  return `${formattedHour}:${minute} ${ampm}`;
};

const BranchInfoModal = ({ branch, onClose }) => {
  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/50 p-4 animate-in fade-in duration-200">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden flex flex-col max-h-[90vh] border border-slate-100 relative"
      >
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-slate-50 to-white">
          <h3 className="font-bold text-[#1a2538] text-[20px] leading-tight flex items-center gap-2">
            <Building2 className="h-5 w-5 text-blue-500" />
            Branch Info
          </h3>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-700 transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
            <div className="flex items-center gap-4 border-b border-slate-100 pb-6">
                <div 
                    className="w-16 h-16 rounded-full flex items-center justify-center font-bold text-2xl shadow-sm border"
                    style={{ 
                        backgroundColor: `${branch.color_code || '#3B82F6'}15`, 
                        color: branch.color_code || '#3B82F6',
                        borderColor: `${branch.color_code || '#3B82F6'}30`
                    }}
                >
                    {branch.name ? branch.name.substring(0, 2).toUpperCase() : "BR"}
                </div>
                <div>
                    <h3 className="font-bold text-[#1a2538] text-xl">
                        {branch.name}
                    </h3>
                    <p className="text-sm font-semibold text-slate-500 mt-1">Code: {branch.color_code}</p>
                </div>
            </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-6 text-sm">
            <DetailItem label="Address" value={`${branch.address || '—'}, ${branch.city || '—'}, ${branch.state || '—'}`} className="col-span-2" />
            <DetailItem label="Phone" value={branch.phone || '—'} />
            <DetailItem label="WhatsApp" value={branch.whatsapp_number || '—'} />
            <DetailItem label="Working Hours" value={`${formatTime(branch.start_time)} - ${formatTime(branch.end_time)}`} />
            <DetailItem label="Status" value={branch.is_active ? "Active" : "Inactive"} isBadge badgeColor={branch.is_active ? "bg-green-50 text-green-700 border-green-100" : "bg-red-50 text-red-700 border-red-100"} />
          </div>

        </div>
      </motion.div>
    </div>
  );
};

const DetailItem = ({ label, value, isBadge, badgeColor, className = "" }) => {
  return (
    <div className={`space-y-1 ${className}`}>
      <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">{label}</span>
      {isBadge ? (
        <span className={`inline-block px-2.5 py-0.5 text-xs font-bold rounded-full border ${badgeColor}`}>
          {value}
        </span>
      ) : (
        <span className="block font-semibold text-slate-700">{value}</span>
      )}
    </div>
  );
};

export default BranchInfoModal;
