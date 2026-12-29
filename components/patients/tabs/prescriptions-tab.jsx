"use client";

import React, { useState } from "react";
import { createPortal } from "react-dom";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/consultation-constants";
import { Printer, FileText, Activity, MapPin, Phone, Building2, Stethoscope, Loader2, Pill, Edit3, Trash2, Plus } from "lucide-react";
import PrescriptionFormDialog from "@/components/prescriptions/prescription-form-dialog";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import Cookies from "js-cookie";

export default function PrescriptionsTab({ patientId, prescriptions = [], onRefresh, branches = [] }) {
  const isReadOnly = typeof window !== "undefined" && Cookies.get("is_read_only") === "true";

  const getBranchDetails = (prescription) => {
    const activeBranchId = typeof window !== 'undefined' ? localStorage.getItem('active_branch_id') : null;
    if (activeBranchId && activeBranchId !== "all" && branches.length > 0) {
      const activeBranchObj = branches.find(b => b.id === activeBranchId);
      if (activeBranchObj) {
        return {
          name: activeBranchObj.name,
          city: activeBranchObj.city,
          phone: activeBranchObj.phone,
        };
      }
    }
    return {
      name: prescription.branch?.name,
      city: prescription.branch?.city,
      phone: prescription.branch?.phone,
    };
  };

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [formPrescription, setFormPrescription] = useState(null);
  
  // Delete State
  const [deletingId, setDeletingId] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const openForm = (prescription) => {
    setFormPrescription(prescription);
    setShowModal(true);
  };

  const handleDeleteClick = async () => {
    if (!deleteConfirmId) return;
    setDeletingId(deleteConfirmId);
    try {
      const res = await apiFetch(`/prescriptions/${deleteConfirmId}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Prescription deleted successfully");
        onRefresh?.();
      } else {
        toast.error("Failed to delete prescription");
      }
    } catch (err) {
      toast.error("Error deleting prescription");
    } finally {
      setDeletingId(null);
      setDeleteConfirmId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Pill size={20} className="text-blue-500" />
            Patient Prescriptions
          </h2>
          <p className="text-sm text-slate-500">View and manage prescriptions issued to this patient.</p>
        </div>
        <Button 
          disabled={isReadOnly}
          onClick={() => openForm(null)} 
          className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-5 py-2.5 h-auto text-sm flex items-center gap-2 font-bold shadow-sm transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
        >
          <Plus className="h-4 w-4" />
          Add Prescription
        </Button>
      </div>

      {!prescriptions.length ? (
        <div className="py-20 flex flex-col items-center justify-center text-center bg-white rounded-2xl border border-slate-200 shadow-sm">
          <div className="h-16 w-16 bg-slate-50 text-slate-400 rounded-full flex items-center justify-center mb-4">
            <Pill className="h-8 w-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-900">No Prescriptions Found</h3>
          <p className="text-slate-500 mt-1 max-w-md">There are no prescriptions issued for this patient yet.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {prescriptions.map((prescription) => (
            <div key={prescription.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden group">
              {/* Header */}
              <div className="bg-slate-50/50 p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="h-10 w-10 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center shrink-0">
                      <Stethoscope className="h-5 w-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900">Dr. {prescription.doctor?.first_name} {prescription.doctor?.last_name}</h4>
                      <p className="text-xs font-semibold text-slate-500">{prescription.doctor?.qualification || "General Dentist"}</p>
                    </div>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3 text-xs text-slate-600 font-medium">
                    {(() => {
                      const br = getBranchDetails(prescription);
                      return (
                        <>
                          <div className="flex items-center gap-1.5"><Building2 className="h-3.5 w-3.5 text-slate-400" /> {br.name}</div>
                          <div className="hidden sm:block h-1 w-1 rounded-full bg-slate-300"></div>
                          <div className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-slate-400" /> {br.city}</div>
                          <div className="hidden sm:block h-1 w-1 rounded-full bg-slate-300"></div>
                          <div className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5 text-slate-400" /> {br.phone}</div>
                        </>
                      );
                    })()}
                  </div>
                </div>

                <div className="flex flex-col items-end gap-3 shrink-0">
                  <div className="flex items-center gap-2">
                    <button 
                      disabled={isReadOnly}
                      onClick={() => openForm(prescription)} 
                      className="p-2.5 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-blue-600 transition-colors shadow-sm bg-white disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                      title="Edit Prescription"
                    >
                      <Edit3 size={16} />
                    </button>
                    <button 
                      disabled={isReadOnly || deletingId === prescription.id}
                      onClick={() => setDeleteConfirmId(prescription.id)} 
                      className="p-2.5 rounded-xl border border-slate-200 text-slate-500 hover:bg-red-50 hover:text-red-600 hover:border-red-100 transition-colors shadow-sm bg-white disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                      title="Delete Prescription"
                    >
                      {deletingId === prescription.id ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                    </button>
                    <Button 
                      onClick={() => window.open(`/prescriptions/${prescription.id}`, '_blank')} 
                      variant="outline"
                      className="text-blue-600 border-blue-200 hover:bg-blue-50 hover:text-blue-700 rounded-xl font-bold px-5 py-2.5 h-auto text-sm flex items-center gap-2 transition-all active:scale-95"
                    >
                      <Printer className="h-4 w-4" /> Print
                    </Button>
                  </div>

                  <div className="flex flex-col items-end gap-1.5 mt-2">
                    <p className="text-sm font-bold text-slate-900">{formatDate(prescription.consultation_date || prescription.created_at)}</p>
                    {prescription.treatment_plan_phase_id ? (
                      <div className="flex items-center gap-1.5 px-2.5 py-1 bg-purple-50 text-purple-600 text-[10px] font-extrabold uppercase tracking-wider rounded-md border border-purple-100">
                        <Activity className="h-3 w-3" /> Phase Prescription
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 px-2.5 py-1 bg-blue-50 text-blue-600 text-[10px] font-extrabold uppercase tracking-wider rounded-md border border-blue-100">
                        <FileText className="h-3 w-3" /> Consultation Prescription
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="p-5 space-y-6">
                {prescription.advice && (
                  <div>
                    <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-2">
                      <FileText className="h-4 w-4" /> Advice & Notes
                    </h5>
                    <p className="text-sm text-slate-700 bg-slate-50 p-4 rounded-xl border border-slate-100 whitespace-pre-wrap leading-relaxed">{prescription.advice}</p>
                  </div>
                )}

                {prescription.medicines && prescription.medicines.length > 0 && (
                  <div>
                    <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-2">
                      <Pill className="h-4 w-4" /> Prescribed Medicines
                    </h5>
                    <div className="overflow-x-auto rounded-xl border border-slate-200 shadow-sm">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                          <tr>
                            <th className="px-4 py-3 font-semibold">Medicine Name</th>
                            <th className="px-4 py-3 font-semibold">Dosage</th>
                            <th className="px-4 py-3 font-semibold">Timing</th>
                            <th className="px-4 py-3 font-semibold text-center">Duration</th>
                            <th className="px-4 py-3 font-semibold text-center">Quantity</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 bg-white">
                          {prescription.medicines.map((med, idx) => (
                            <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                              <td className="px-4 py-3 font-bold text-slate-900">{med.medicine_name}</td>
                              <td className="px-4 py-3 font-medium text-slate-700">{med.dosage}</td>
                              <td className="px-4 py-3 font-medium text-slate-700">{med.timing}</td>
                              <td className="px-4 py-3 font-medium text-slate-700 text-center">{med.duration_days} Days</td>
                              <td className="px-4 py-3 font-bold text-blue-600 text-center">{med.quantity}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <PrescriptionFormDialog
          patientId={patientId}
          prescription={formPrescription}
          onClose={() => setShowModal(false)}
          onSaved={() => {
            setShowModal(false);
            onRefresh?.();
          }}
        />
      )}

      {/* Delete Confirmation Dialog */}
      {deleteConfirmId && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/50 p-4 animate-in fade-in duration-200" style={{ zIndex: 99999 }}>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6">
              <h3 className="font-bold text-slate-900 text-[22px] mb-2 leading-tight">Delete Prescription?</h3>
              <p className="text-[15px] text-slate-500 leading-relaxed">
                Are you sure you want to delete this prescription? This action cannot be undone.
              </p>
            </div>
            <div className="p-4 bg-slate-50 flex items-center justify-end gap-3 rounded-b-2xl">
              <button
                type="button"
                disabled={deletingId !== null}
                onClick={() => setDeleteConfirmId(null)}
                className="px-6 py-2.5 border border-slate-200 bg-white text-slate-700 font-bold text-[15px] rounded-xl hover:bg-slate-50 transition-colors shadow-sm disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deletingId !== null}
                onClick={handleDeleteClick}
                className="px-6 py-2.5 bg-[#e60000] text-white font-bold text-[15px] rounded-xl hover:bg-red-700 transition-colors shadow-sm border border-transparent disabled:opacity-70 flex items-center justify-center min-w-[120px]"
              >
                {deletingId !== null ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
