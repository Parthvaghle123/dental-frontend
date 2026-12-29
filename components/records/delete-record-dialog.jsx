"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Loader2, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";

const RECORDS = {
  consultation: {
    name: "Consultation",
    message: "Are you sure you want to permanently delete this consultation record? This action cannot be undone and will remove all associated dental chart findings.",
    alsoDeletes: ["Associated treatment plans", "Associated prescriptions", "Associated appointments", "Associated invoices and payments"],
  },
  "treatment-plan": {
    name: "Treatment Plan",
    message: "Are you sure you want to permanently delete this treatment plan? This action cannot be undone.",
  },
  invoice: {
    name: "Invoice",
    message: "Are you sure you want to permanently delete this invoice? This action cannot be undone and will delete all associated invoice line items.",
  },
  prescription: {
    name: "Prescription",
    message: "Are you sure you want to delete this prescription? This action cannot be undone.",
  },
  "procedure-instruction": {
    name: "Instruction",
    message: "Are you sure you want to delete this instruction? It will no longer show in treatment plans.",
  },
  "treatment-prescription": {
    name: "Treatment Prescription",
    message: "New treatment plans will no longer get this prescription. Prescriptions already given to patients stay as they are.",
  },
};

export default function DeleteRecordDialog({ type, id, onClose, onDeleted }) {
  const [isDeleting, setIsDeleting] = useState(false);
  const { name, message, alsoDeletes } = RECORDS[type];

  const handleDelete = async () => {
    setIsDeleting(true);
    const failed = `Failed to delete ${name.toLowerCase()}.`;
    try {
      const res = await apiFetch(`/${type}s/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success(`${name} deleted successfully.`);
        onDeleted();
        return;
      }
      const errData = await res.json().catch(() => null);
      toast.error(errData?.message || failed);
    } catch (err) {
      console.error(err);
      toast.error(failed);
    }
    setIsDeleting(false);
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/50 p-4 animate-in fade-in duration-200">
      <motion.div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-record-title"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden"
      >
        <div className="p-6">
          <h3 id="delete-record-title" className="font-bold text-slate-900 text-[22px] mb-2 leading-tight">Delete {name}?</h3>
          <p className="text-[15px] text-slate-500 leading-relaxed">{message}</p>
          {alsoDeletes && (
            <div className="mt-4 p-3 bg-red-50/85 rounded-xl border border-red-100 flex gap-2.5 text-red-700 text-xs">
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <span className="font-semibold block">Warning: This will also permanently delete:</span>
                <ul className="list-disc list-inside space-y-0.5 opacity-90">
                  {alsoDeletes.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
            </div>
          )}
        </div>
        <div className="p-5 border-t border-slate-50 bg-white flex justify-end gap-3">
          <button
            type="button"
            autoFocus
            disabled={isDeleting}
            onClick={onClose}
            className="px-6 py-2.5 border border-slate-200 bg-white text-slate-700 font-bold text-[15px] rounded-xl hover:bg-slate-50 transition-colors shadow-sm disabled:opacity-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isDeleting}
            onClick={handleDelete}
            className="px-6 py-2.5 bg-[#e60000] text-white font-bold text-[15px] rounded-xl hover:bg-red-700 transition-colors shadow-sm border border-transparent disabled:opacity-70 flex items-center justify-center min-w-[120px] cursor-pointer"
          >
            {isDeleting && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
            {isDeleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
