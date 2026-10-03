"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  ShieldAlert, Plus, Loader2, Trash2, FileText, AlertTriangle
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch, globalApiCache } from "@/lib/api";
import { Button } from "@/components/ui/button";
import AddMedicalConditionDialog from "@/components/patients/add-medical-condition-dialog";
import { formatDate } from "@/lib/consultation-constants";
import Cookies from "js-cookie";

export default function MedicalHistoryTab({ patientId, conditions = [], onRefresh }) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [editingRecord, setEditingRecord] = useState(null);
  const isReadOnly = typeof window !== "undefined" && Cookies.get("is_read_only") === "true";

  const handleDelete = async (conditionRecordId) => {
    setDeletingId(conditionRecordId);
    try {
      const res = await apiFetch(`/patients/${patientId}/medical-conditions/${conditionRecordId}`, {
        method: "DELETE"
      });
      if (res.ok) {
        toast.success("Medical condition removed.");
        globalApiCache.invalidate(`/patients/${patientId}/medical-conditions`);
        globalApiCache.invalidate(`/patients/${patientId}`);
        if (onRefresh) await onRefresh();
      } else {
        const data = await res.json();
        toast.error(data.message || "Failed to remove condition.");
      }
    } catch (err) {
      console.error(err);
      toast.error("An error occurred while removing condition.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-6"
    >
      <div className="flex justify-between items-center bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <ShieldAlert size={20} className="text-blue-500" />
            Medical Conditions
          </h2>
          <p className="text-sm text-slate-500">Manage patient's medical history</p>
        </div>
        <Button
          disabled={isReadOnly}
          onClick={() => setShowAddModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-5 py-2.5 h-auto text-sm flex items-center gap-2 font-bold shadow-sm transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
        >
          <Plus className="h-4 w-4" />
          Add Condition
        </Button>
      </div>

      {conditions.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-slate-500 bg-white rounded-2xl border border-slate-200 shadow-sm">
          <div className="h-16 w-16 rounded-full bg-slate-50 flex items-center justify-center mb-4">
            <ShieldAlert className="h-8 w-8 text-slate-400" />
          </div>
          <p className="text-base font-bold stext-slate-900 mb-1">No medical conditions recorded</p>
          <p className="text-sm text-slate-500 font-bold">Click "Add Condition" to record a new one.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {conditions.map((record) => (
            <div key={record.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-blue-50 to-transparent rounded-bl-full opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
              <div className="flex items-start justify-between relative z-10">
                <div className="flex gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <FileText size={18} />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">{record.condition_name || 'Unknown Condition'}</h3>
                    <p className="text-xs text-slate-500 mt-1">Added: {formatDate(record.created_at)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    disabled={isReadOnly}
                    onClick={() => {
                      setEditingRecord(record);
                      setShowAddModal(true);
                    }}
                    className="p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    title="Edit Condition"
                  >
                    <FileText size={16} />
                  </button>
                  <button
                    disabled={isReadOnly || deletingId === record.id}
                    onClick={() => handleDelete(record.id)}
                    className="p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    title="Remove Condition"
                  >
                    {deletingId === record.id ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                  </button>
                </div>
              </div>
              {record.notes && (
                <div className="mt-4 p-3 bg-yellow-50/50 rounded-xl border border-yellow-100 flex gap-2 relative z-10">
                  <AlertTriangle size={14} className="text-yellow-600 shrink-0 mt-0.5" />
                  <p className="text-sm text-slate-700 italic">{record.notes}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {showAddModal && (
        <AddMedicalConditionDialog
          isOpen={showAddModal}
          onClose={() => {
            setShowAddModal(false);
            setEditingRecord(null);
          }}
          onSuccess={onRefresh}
          patientId={patientId}
          editRecord={editingRecord}
        />
      )}
    </motion.div>
  );
}
