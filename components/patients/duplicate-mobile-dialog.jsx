"use client";

import { motion } from "framer-motion";
import { Loader2, Users, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function DuplicateMobileDialog({
  mobile,
  existingPatients,
  confirmLabel,
  onConfirm,
  onClose,
  isSubmitting,
  selectLabel,
  onSelect,
  canSelect = () => true,
}) {
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="absolute inset-0 bg-slate-900/40"
        onClick={() => !isSubmitting && onClose()}
      />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="duplicate-mobile-title"
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-hidden flex flex-col z-10"
      >
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50 shrink-0">
          <h4 id="duplicate-mobile-title" className="text-md font-bold text-slate-900 flex items-center gap-2">
            <Users size={18} className="text-amber-500" />
            Mobile number already in use
          </h4>
          <button
            type="button"
            aria-label="Close"
            disabled={isSubmitting}
            onClick={onClose}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-200 hover:text-slate-700 transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-6 space-y-4 overflow-y-auto">
          <p className="text-sm text-slate-600">
            <strong className="text-slate-900">{mobile}</strong> is already saved for:
          </p>
          <ul className="space-y-2">
            {existingPatients.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">
                    {p.first_name} {p.last_name}
                  </p>
                  <p className="text-xs text-slate-500">
                    #{p.file_number}{p.is_active === false && " • Inactive"}
                  </p>
                </div>
                {onSelect && canSelect(p) && (
                  <Button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => onSelect(p)}
                    className="shrink-0 bg-white hover:bg-slate-100 text-blue-600 rounded-lg h-9 px-3 text-xs font-bold border border-slate-200 cursor-pointer"
                  >
                    {selectLabel}
                  </Button>
                )}
              </li>
            ))}
          </ul>
          <p className="text-sm text-slate-600">
            Is this another family member who shares the same number?
          </p>
        </div>

        <div className="px-6 py-4 border-t border-slate-100 flex flex-wrap justify-end gap-3 bg-slate-50/50 shrink-0">
          <Button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            className="px-5 bg-white hover:bg-slate-100 text-slate-700 rounded-xl h-11 font-bold border border-slate-200 cursor-pointer"
          >
            Change Number
          </Button>
          <Button
            type="button"
            disabled={isSubmitting}
            onClick={onConfirm}
            className="px-5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl h-11 font-bold cursor-pointer disabled:opacity-70 flex items-center gap-2"
          >
            {isSubmitting && <Loader2 size={16} className="animate-spin" />}
            {confirmLabel}
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
