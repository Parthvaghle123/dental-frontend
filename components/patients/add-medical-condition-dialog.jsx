"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  FileText,
  Loader2,
  ChevronDown,
  Check,
  ShieldAlert,
  Info
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch, globalApiCache } from "@/lib/api";
import { Button } from "@/components/ui/button";

export default function AddMedicalConditionDialog({ isOpen, onClose, onSuccess, patientId, editRecord }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [conditionsMaster, setConditionsMaster] = useState([]);
  const [loadingConditions, setLoadingConditions] = useState(false);
  const [isConditionDropdownOpen, setIsConditionDropdownOpen] = useState(false);
  
  const [formData, setFormData] = useState({
    condition_id: "",
    notes: ""
  });

  useEffect(() => {
    if (isOpen) {
      if (editRecord) {
        setFormData({ condition_id: editRecord.condition_id || "", notes: editRecord.notes || "" });
      } else {
        setFormData({ condition_id: "", notes: "" });
      }
      setIsConditionDropdownOpen(false);
      fetchConditionsMaster();
    }
  }, [isOpen, editRecord]);

  const fetchConditionsMaster = async () => {
    setLoadingConditions(true);
    try {
      const res = await apiFetch("/medical-conditions");
      if (res.ok) {
        const data = await res.json();
        setConditionsMaster(data.data || []);
      }
    } catch (err) {
      console.error("Failed to load conditions master:", err);
    } finally {
      setLoadingConditions(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.condition_id) {
      toast.error("Please select a medical condition.");
      return;
    }

    setIsSubmitting(true);
    try {
      const url = editRecord 
        ? `/patients/${patientId}/medical-conditions/${editRecord.id}`
        : `/patients/${patientId}/medical-conditions`;
      const method = editRecord ? "PUT" : "POST";

      const payload = {
        condition_id: formData.condition_id,
        notes: formData.notes?.trim() || null,
      };

      const res = await apiFetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success(`Medical condition ${editRecord ? "updated" : "added"} successfully!`);
        globalApiCache.invalidate(`/patients/${patientId}/medical-conditions`);
        globalApiCache.invalidate(`/patients/${patientId}`);
        if (onSuccess) await onSuccess();
        onClose();
      } else {
        toast.error(data.message || `Failed to ${editRecord ? "update" : "add"} medical condition.`);
      }
    } catch (err) {
      console.error("Error adding medical condition:", err);
      toast.error("An error occurred while adding the condition.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedCondition = conditionsMaster.find(c => c.id === formData.condition_id);

  return typeof document !== 'undefined' ? createPortal(
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}
            className="fixed inset-0 bg-slate-900/40 z-[100]"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 10 }} transition={{ duration: 0.15 }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-white rounded-2xl shadow-xl z-[101] flex flex-col max-h-[90vh] overflow-hidden"
          >
            <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
                  <ShieldAlert size={20} className="stroke-[2]" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900">{editRecord ? "Edit Medical Condition" : "Add Medical Condition"}</h2>
                  <p className="text-sm text-slate-500">{editRecord ? "Update patient's medical condition notes" : "Record a patient's medical condition"}</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="h-8 w-8 rounded-lg hover:bg-slate-200 text-slate-500 flex items-center justify-center transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto custom-scrollbar">
              <form id="add-condition-form" onSubmit={handleSubmit} className="space-y-5">
                {/* Condition Selection */}
                <div className="space-y-1.5 relative">
                  <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
                    Condition <span className="text-red-500">*</span>
                  </label>
                  <div
                    className={`flex items-center justify-between w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm transition-colors ${editRecord ? "bg-slate-50 cursor-not-allowed opacity-80" : "cursor-pointer hover:bg-slate-50"}`}
                    onClick={() => !editRecord && setIsConditionDropdownOpen(!isConditionDropdownOpen)}
                  >
                    <span className={selectedCondition || editRecord ? "text-slate-900" : "text-slate-400"}>
                      {editRecord ? editRecord.condition_name : (selectedCondition ? selectedCondition.name : (loadingConditions ? "Loading..." : "Select Condition"))}
                    </span>
                    {!editRecord && <ChevronDown size={16} className={`text-slate-400 transition-transform ${isConditionDropdownOpen ? "rotate-180" : ""}`} />}
                  </div>

                  <AnimatePresence>
                    {isConditionDropdownOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                        className="absolute z-10 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-60 overflow-y-auto p-1"
                      >
                        {conditionsMaster.map(cond => (
                          <div
                            key={cond.id}
                            className={`px-3 py-2 text-sm rounded-lg cursor-pointer transition-colors ${
                              formData.condition_id === cond.id ? "bg-blue-50 text-blue-700 font-medium" : "hover:bg-slate-50 text-slate-700"
                            }`}
                            onClick={() => {
                              setFormData(prev => ({ ...prev, condition_id: cond.id }));
                              setIsConditionDropdownOpen(false);
                            }}
                          >
                            {cond.name}
                          </div>
                        ))}
                        {conditionsMaster.length === 0 && !loadingConditions && (
                          <div className="p-3 text-sm text-slate-500 text-center">No conditions available. Add from settings.</div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Notes */}
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
                    Notes <span className="text-slate-400 font-normal">(Optional)</span>
                  </label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                    className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-slate-400 resize-none min-h-[100px]"
                    placeholder="Add any relevant notes about this condition..."
                  />
                </div>
              </form>
            </div>

            <div className="p-5 border-t border-slate-100 bg-slate-50/50 flex justify-end gap-3 shrink-0">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="h-10 px-5 rounded-xl border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors"
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                form="add-condition-form"
                disabled={isSubmitting || (!editRecord && !formData.condition_id)}
                className="h-10 px-6 rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20 transition-all font-medium flex items-center gap-2"
              >
                {isSubmitting ? <><Loader2 size={16} className="animate-spin" /> Saving...</> : <><Check size={16} /> {editRecord ? "Update Condition" : "Add Condition"}</>}
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body
  ) : null;
}
