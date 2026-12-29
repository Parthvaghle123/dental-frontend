"use client";

import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/consultation-constants";
import { Printer, FileText, Activity, MapPin, Phone, Building2, Stethoscope, Loader2, Pill, Edit3, Trash2, Plus, X, Utensils, Info, Calendar, CheckSquare, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import Cookies from "js-cookie";

const TimingDropdown = ({ value, onChange, disabled }) => {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef(null);
  const dropdownRef = useRef(null);
  const [coords, setCoords] = useState({ top: 0, left: 0, width: 0 });
  const options = ["After Meal", "Before Meal", "Sublingual", "As Required"];

  const toggleMenu = () => {
    if (!isOpen && ref.current) {
      const rect = ref.current.getBoundingClientRect();
      setCoords({ top: rect.bottom + 6, left: rect.left, width: rect.width });
    }
    setIsOpen(!isOpen);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (ref.current && !ref.current.contains(event.target) && dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    const handleScroll = (e) => {
      if (dropdownRef.current && dropdownRef.current.contains(e.target)) return;
      setIsOpen(false);
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      window.addEventListener("scroll", handleScroll, true);
      window.addEventListener("resize", handleScroll);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("scroll", handleScroll, true);
      window.removeEventListener("resize", handleScroll);
    };
  }, [isOpen]);

  return (
    <div className="relative w-full" ref={ref}>
      <div
        className={`flex items-center justify-between w-full px-3 py-2 border rounded-xl cursor-pointer text-sm bg-white transition-all h-[42px] ${isOpen ? 'border-blue-500 ring-2 ring-blue-500/20 outline-none' : 'border-slate-200 hover:border-slate-300'
          } ${disabled ? 'opacity-50 cursor-not-allowed bg-slate-50' : ''}`}
        onClick={() => !disabled && toggleMenu()}
      >
        <div className="flex items-center gap-2 truncate">
          <Utensils size={14} className="text-slate-400 shrink-0" />
          <span className="truncate text-slate-700 font-medium">{value || "Select..."}</span>
        </div>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-slate-500 shrink-0 ml-1">
          <polyline points="6 9 12 15 18 9"></polyline>
        </svg>
      </div>

      {isOpen && !disabled && document.body
        ? createPortal(
            <div
              ref={dropdownRef}
              style={{ position: 'fixed', top: coords.top, left: coords.left, width: Math.max(coords.width + 16, 160), zIndex: 999999 }}
              className="-ml-2 bg-white border border-slate-100 rounded-xl shadow-lg overflow-hidden py-1 animate-in fade-in zoom-in-95 duration-100"
            >
              {options.map((opt) => {
                const isSelected = value === opt;
                return (
                  <div
                    key={opt}
                    className={`flex items-center justify-between px-4 py-2.5 text-sm cursor-pointer transition-colors ${isSelected
                      ? 'bg-blue-50/70 text-blue-600 font-medium'
                      : 'text-slate-600 hover:bg-slate-50'
                      }`}
                    onClick={() => {
                      onChange(opt);
                      setIsOpen(false);
                    }}
                  >
                    {opt}
                    {isSelected && (
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-600 shrink-0">
                        <polyline points="20 6 9 17 4 12"></polyline>
                      </svg>
                    )}
                  </div>
                );
              })}
            </div>,
            document.body
          )
        : null}
    </div>
  );
};

const CustomSelect = ({ value, onChange, options, placeholder, disabled, loading, icon: Icon }) => {
  const [isOpen, setIsOpen] = useState(false);
  const ref = React.useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setIsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedOption = options.find(opt => opt.value === value);

  return (
    <div className="relative w-full" ref={ref}>
      <div
        className={`flex items-center justify-between w-full px-4 py-3 border rounded-xl cursor-pointer text-sm bg-white transition-all ${isOpen ? 'border-blue-500 ring-2 ring-blue-500/20 outline-none' : 'border-slate-200 hover:border-slate-300'
          } ${disabled || loading ? 'opacity-50 cursor-not-allowed bg-slate-50' : ''}`}
        onClick={() => !disabled && !loading && setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-2 truncate">
          {loading ? (
            <Loader2 size={16} className="text-slate-400 shrink-0 animate-spin" />
          ) : Icon ? (
            <Icon size={16} className="text-slate-400 shrink-0" />
          ) : null}
          <span className={`truncate font-medium ${selectedOption ? 'text-slate-900' : 'text-slate-500'}`}>
            {loading ? "Loading..." : (selectedOption?.label || placeholder)}
          </span>
        </div>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={`text-slate-400 shrink-0 ml-1 transition-transform ${isOpen ? 'rotate-180' : ''}`}>
          <polyline points="6 9 12 15 18 9"></polyline>
        </svg>
      </div>

      {isOpen && !disabled && !loading && (
        <div className="absolute z-[100] mt-1.5 min-w-[200px] w-full bg-white border border-slate-100 rounded-xl shadow-lg overflow-hidden py-1 max-h-60 overflow-y-auto">
          {options.length === 0 ? (
            <div className="px-4 py-3 text-sm text-slate-500 text-center">No options available</div>
          ) : (
            options.map((opt) => {
              const isSelected = value === opt.value;
              return (
                <div
                  key={opt.value}
                  className={`flex items-center justify-between px-4 py-2.5 text-sm cursor-pointer transition-colors ${isSelected
                    ? 'bg-blue-50/70 text-blue-600 font-medium'
                    : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  onClick={() => {
                    onChange(opt.value);
                    setIsOpen(false);
                  }}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected && (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-blue-600 shrink-0 ml-2">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};

export default function PrescriptionsTab({ patientId, prescriptions = [], onRefresh, branches = [], openNewForm = false, onNewFormOpened }) {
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
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  
  // Delete State
  const [deletingId, setDeletingId] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  // Form State
  const [editId, setEditId] = useState(null);
  const [advice, setAdvice] = useState("");
  const [medicines, setMedicines] = useState([]);
  
  // Cascading Dropdown State
  const [treatmentPlans, setTreatmentPlans] = useState([]);
  const [selectedPlanId, setSelectedPlanId] = useState("");
  const [selectedPhaseId, setSelectedPhaseId] = useState("");
  const [contextsLoading, setContextsLoading] = useState(false);



  const loadTreatmentPlans = async () => {
    setContextsLoading(true);
    try {
      const res = await apiFetch(`/treatment-plans?patient_id=${patientId}`);
      if (res.ok) {
        const tpData = await res.json();
        let plans = tpData.data?.items || tpData.data || tpData || [];
        if (!Array.isArray(plans)) plans = [];
        setTreatmentPlans(plans);
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to load treatment plans");
    } finally {
      setContextsLoading(false);
    }
  };

  const handleAddClick = () => {
    setIsEditing(false);
    setEditId(null);
    setAdvice("");
    setMedicines([]);
    setSelectedPlanId("");
    setSelectedPhaseId("");
    loadTreatmentPlans();
    setShowModal(true);
  };

  useEffect(() => {
    if (!openNewForm) return;
    const timer = setTimeout(() => {
      handleAddClick();
      onNewFormOpened?.();
    }, 0);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openNewForm]);

  const handleEditClick = (prescription) => {
    setIsEditing(true);
    setEditId(prescription.id);
    setAdvice(prescription.advice || "");
    
    // Parse dosage strings back to toggles
    const parsedMedicines = (prescription.medicines || []).map(med => {
      let morning = 0, afternoon = 0, evening = 0;
      if (med.dosage) {
        const parts = med.dosage.split("-");
        if (parts.length >= 3) {
          morning = parseInt(parts[0]) || 0;
          afternoon = parseInt(parts[1]) || 0;
          evening = parseInt(parts[2]) || 0;
        } else if (parts.length === 2) {
          morning = parseInt(parts[0]) || 0;
          evening = parseInt(parts[1]) || 0;
        } else if (parts.length === 4) {
          morning = parseInt(parts[0]) || 0;
          afternoon = parseInt(parts[1]) || 0;
          evening = parseInt(parts[3]) || 0; // Using Night as evening for parsing
        }
      }
      return {
        ...med,
        morning: morning > 0 ? 1 : 0,
        afternoon: afternoon > 0 ? 1 : 0,
        evening: evening > 0 ? 1 : 0
      };
    });
    setMedicines(parsedMedicines);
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

  const handleAddMedicine = () => {
    setMedicines([...medicines, {
      medicine_name: "",
      morning: 1,
      afternoon: 0,
      evening: 1,
      quantity: 2, // (1+0+1)*1
      duration_days: 1,
      timing: "After Meal"
    }]);
  };

  const handleRemoveMedicine = (index) => {
    setMedicines(medicines.filter((_, i) => i !== index));
  };

  const handleMedicineChange = (index, field, value) => {
    const newMeds = [...medicines];
    newMeds[index][field] = value;

    // Auto-calculate quantity if toggles or duration changed
    if (["morning", "afternoon", "evening", "duration_days"].includes(field)) {
      const m = newMeds[index];
      const sum = (m.morning ? 1 : 0) + (m.afternoon ? 1 : 0) + (m.evening ? 1 : 0);
      const days = parseInt(m.duration_days) || 0;
      newMeds[index].quantity = sum * days;
    }

    setMedicines(newMeds);
  };

  const handleSavePrescription = async () => {
    if (!isEditing && (!selectedPlanId || !selectedPhaseId)) {
      toast.error("Please select a treatment plan and phase for this prescription.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        advice,
        medicines: medicines
          .filter(m => m.medicine_name.trim() !== "")
          .map(m => ({
            medicine_name: m.medicine_name,
            dosage: `${m.morning ? 1 : 0}-${m.afternoon ? 1 : 0}-${m.evening ? 1 : 0}`,
            quantity: m.quantity,
            duration_days: m.duration_days,
            timing: m.timing
          }))
      };

      if (!isEditing) {
        payload.treatment_plan_id = selectedPlanId;
        payload.treatment_plan_phase_id = selectedPhaseId;
      }

      let res;
      if (isEditing) {
        res = await apiFetch(`/prescriptions/${editId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        res = await apiFetch(`/prescriptions`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      if (res.ok) {
        toast.success(isEditing ? "Prescription updated" : "Prescription created");
        setShowModal(false);
        onRefresh?.();
      } else {
        const errData = await res.json().catch(() => null);
        toast.error(errData?.message || "Failed to save prescription");
      }
    } catch (err) {
      toast.error("Error saving prescription");
    } finally {
      setSaving(false);
    }
  };



  // Find phases for the selected plan
  const selectedPlan = treatmentPlans.find(p => p.id === selectedPlanId);
  const availablePhases = selectedPlan?.phases || [];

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
          onClick={handleAddClick} 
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
                      onClick={() => handleEditClick(prescription)} 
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

      {/* Add / Edit Prescription Modal */}
      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {showModal && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6" style={{ zIndex: 99999 }}>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/40"
              onClick={() => setShowModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-5xl bg-white rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              {/* Modal Header */}
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-white shrink-0">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">{isEditing ? "Edit Prescription" : "Add New Prescription"}</h3>
                    <p className="text-sm text-slate-500 font-medium">
                      {isEditing ? "Modify advice and medicines." : "Create a prescription for a treatment phase."}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowModal(false)}
                  className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-xl transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 overflow-y-auto space-y-6 bg-slate-50/50">
                
                {!isEditing && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-900">Treatment Plan <span className="text-red-500">*</span></label>
                      <CustomSelect
                        value={selectedPlanId}
                        onChange={(val) => {
                          setSelectedPlanId(val);
                          setSelectedPhaseId(""); // Reset phase when plan changes
                        }}
                        options={treatmentPlans.map(plan => ({
                          value: plan.id,
                          label: `${plan.title || plan.name || "Unnamed Plan"} ${plan.status ? `(${plan.status})` : ""}`
                        }))}
                        placeholder="Select Treatment Plan"
                        loading={contextsLoading}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-900">Phase <span className="text-red-500">*</span></label>
                      <CustomSelect
                        value={selectedPhaseId}
                        onChange={(val) => setSelectedPhaseId(val)}
                        options={availablePhases.map((phase, i) => ({
                          value: phase.id,
                          label: `${phase.title || phase.name || "Untitled"} (Phase ${phase.phase_number || i + 1})`
                        }))}
                        placeholder="Select Phase"
                        disabled={!selectedPlanId || availablePhases.length === 0}
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-900">Advice / Notes</label>
                  <textarea
                    value={advice}
                    onChange={(e) => setAdvice(e.target.value)}
                    rows={3}
                    placeholder="Enter advice or notes for the patient..."
                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium text-slate-700 resize-none"
                  />
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <Pill size={16} className="text-blue-500" /> Prescribed Medicines
                    </label>
                    <button 
                      type="button" 
                      onClick={handleAddMedicine} 
                      className="text-sm text-blue-600 font-bold hover:text-blue-700 flex items-center gap-1.5 cursor-pointer bg-blue-50/50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors"
                    >
                      <Plus size={16} strokeWidth={2.5} /> Add Medicine
                    </button>
                  </div>

                  <div className="border border-slate-200 rounded-xl shadow-sm overflow-x-auto xl:overflow-visible bg-white">
                    <table className="w-full text-left text-sm min-w-[900px]">
                      <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                        <tr>
                          <th className="px-4 py-3 w-[25%]">Medicine Name</th>
                          <th className="px-4 py-3 w-[25%] text-center">Dosage Schedule</th>
                          <th className="px-3 py-3 w-[15%] text-center">Timing</th>
                          <th className="px-3 py-3 w-[10%] text-center">Days</th>
                          <th className="px-3 py-3 w-[10%] text-center">Quantity</th>
                          <th className="px-3 py-3 w-16 text-center">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {medicines.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="px-6 py-8 text-center">
                              <p className="text-sm font-semibold text-slate-500">No medicines added.</p>
                            </td>
                          </tr>
                        ) : (
                          medicines.map((med, index) => (
                            <tr key={index} className="hover:bg-slate-50/30 transition-colors">
                              <td className="px-4 py-3">
                                <input
                                  type="text"
                                  value={med.medicine_name}
                                  onChange={(e) => handleMedicineChange(index, "medicine_name", e.target.value)}
                                  placeholder="e.g. Paracetamol"
                                  className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-blue-500/20 rounded-lg p-2.5 text-sm font-semibold text-slate-900 outline-none transition-all placeholder:font-normal h-[42px]"
                                />
                              </td>
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-2 justify-center">
                                  <button
                                    type="button"
                                    onClick={() => handleMedicineChange(index, "morning", med.morning ? 0 : 1)}
                                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all border ${med.morning ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'}`}
                                  >
                                    {med.morning ? <CheckSquare size={14} className="text-blue-500" /> : <Square size={14} className="text-slate-400" />}
                                    Morn
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleMedicineChange(index, "afternoon", med.afternoon ? 0 : 1)}
                                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all border ${med.afternoon ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'}`}
                                  >
                                    {med.afternoon ? <CheckSquare size={14} className="text-amber-500" /> : <Square size={14} className="text-slate-400" />}
                                    Aftn
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleMedicineChange(index, "evening", med.evening ? 0 : 1)}
                                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all border ${med.evening ? 'bg-indigo-50 text-indigo-700 border-indigo-200' : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'}`}
                                  >
                                    {med.evening ? <CheckSquare size={14} className="text-indigo-500" /> : <Square size={14} className="text-slate-400" />}
                                    Eve
                                  </button>
                                </div>
                              </td>
                              <td className="px-3 py-3">
                                <TimingDropdown
                                  value={med.timing}
                                  onChange={(val) => handleMedicineChange(index, "timing", val)}
                                />
                              </td>
                              <td className="px-3 py-3 text-center">
                                <input
                                  type="number"
                                  min="1"
                                  value={med.duration_days}
                                  onChange={(e) => handleMedicineChange(index, "duration_days", parseInt(e.target.value) || "")}
                                  className="w-16 mx-auto bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-blue-500/20 rounded-lg p-2.5 text-center text-sm font-bold text-slate-900 outline-none transition-all h-[42px]"
                                />
                              </td>
                              <td className="px-3 py-3 text-center">
                                <input
                                  type="number"
                                  min="1"
                                  value={med.quantity}
                                  onChange={(e) => handleMedicineChange(index, "quantity", parseInt(e.target.value) || "")}
                                  className="w-16 mx-auto bg-green-50 border border-green-200 focus:bg-white focus:ring-2 focus:ring-green-500/30 rounded-lg p-2.5 text-center text-sm font-bold text-green-700 outline-none transition-all h-[42px]"
                                />
                              </td>
                              <td className="px-3 py-3 text-center">
                                <button
                                  type="button"
                                  onClick={() => handleRemoveMedicine(index)}
                                  className="bg-red-50 text-red-500 hover:bg-red-100 hover:text-red-600 p-2 rounded-lg cursor-pointer transition-colors shadow-sm"
                                  title="Remove Medicine"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="px-6 py-4 border-t border-slate-100 bg-white flex justify-end gap-3 shrink-0">
                <Button 
                  onClick={() => setShowModal(false)}
                  className="bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold rounded-xl px-5 h-11"
                  variant="outline"
                >
                  Cancel
                </Button>
                <Button 
                  onClick={handleSavePrescription}
                  disabled={saving || (!isEditing && (!selectedPlanId || !selectedPhaseId))}
                  className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-8 h-11 flex items-center gap-2 font-bold shadow-sm transition-all active:scale-95 disabled:opacity-70"
                >
                  {saving && <Loader2 size={16} className="animate-spin" />}
                  {isEditing ? "Save Changes" : "Create Prescription"}
                </Button>
              </div>
            </motion.div>
          </div>
        )}
        </AnimatePresence>,
        document.body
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
