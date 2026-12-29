"use client";

import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { apiFetch, globalApiCache } from "@/lib/api";
import { fetchAllActiveCatalog } from "@/lib/catalog";
import { FileText, Loader2, Pill, Trash2, Plus, X, Utensils, CheckSquare, Square } from "lucide-react";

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

const CustomSelect = ({ value, onChange, options, placeholder, disabled, loading, icon: Icon, isSearchable = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const ref = React.useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setIsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedOption = options.find(opt => opt.value === value);
  const visibleOptions = options.filter(opt => opt.label.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div className="relative w-full" ref={ref}>
      <div
        className={`flex items-center justify-between w-full px-4 py-3 border rounded-xl cursor-pointer text-sm bg-white transition-all ${isOpen ? 'border-blue-500 ring-2 ring-blue-500/20 outline-none' : 'border-slate-200 hover:border-slate-300'
          } ${disabled || loading ? 'opacity-50 cursor-not-allowed bg-slate-50' : ''}`}
        onClick={() => {
          if (disabled || loading) return;
          setQuery("");
          setIsOpen(!isOpen);
        }}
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
          {isSearchable && options.length > 0 && (
            <div className="px-2 pb-1">
              <input
                type="text"
                autoFocus
                aria-label="Search options"
                placeholder="Search..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
          )}
          {visibleOptions.length === 0 ? (
            <div className="px-4 py-3 text-sm text-slate-500 text-center">No options available</div>
          ) : (
            visibleOptions.map((opt) => {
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

// Parse dosage strings like "1-0-1" back to the form's toggles
const parseMedicines = (prescription) =>
  (prescription?.medicines || []).map(med => {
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

/** Treatments of the catalog that do not have a treatment prescription yet. */
const loadFreeTreatments = async () => {
  const [catalog, res] = await Promise.all([
    fetchAllActiveCatalog(true),
    apiFetch("/treatment-prescriptions", { skipCache: true }),
  ]);
  if (!res.ok) throw new Error("Failed to load treatment prescriptions");
  const { data } = await res.json();
  const usedIds = new Set(data.map((item) => item.procedure.id));
  return catalog.records.filter((treatment) => !usedIds.has(treatment.id));
};

/**
 * Form to add a prescription for a patient, or to edit `prescription` when one is given.
 * With `isTreatmentPrescription` it saves the prescription of a treatment instead of a patient's.
 */
export default function PrescriptionFormDialog({ patientId, patientName, prescription, isTreatmentPrescription = false, onClose, onSaved }) {
  const isEditing = !!prescription;
  // The treatment form is narrower, so its medicine table needs tighter cells to fit without scrolling
  const cellPadding = isTreatmentPrescription ? "px-1.5" : "px-3";
  const wideCellPadding = isTreatmentPrescription ? "px-2" : "px-4";
  const endpoint = isTreatmentPrescription ? "/treatment-prescriptions" : "/prescriptions";
  const [saving, setSaving] = useState(false);
  const [advice, setAdvice] = useState(prescription?.advice || "");
  const [medicines, setMedicines] = useState(() => parseMedicines(prescription));

  // Cascading Dropdown State
  const [treatmentPlans, setTreatmentPlans] = useState([]);
  const [selectedPlanId, setSelectedPlanId] = useState("");
  const [selectedPhaseId, setSelectedPhaseId] = useState("");
  const [treatments, setTreatments] = useState([]);
  const [selectedTreatmentId, setSelectedTreatmentId] = useState("");
  const [contextsLoading, setContextsLoading] = useState(!isEditing);

  useEffect(() => {
    if (isEditing) return;
    let isCurrent = true;
    if (isTreatmentPrescription) {
      loadFreeTreatments()
        .then((items) => isCurrent && setTreatments(items))
        .catch((err) => {
          console.error(err);
          toast.error("Failed to load treatments");
        })
        .finally(() => isCurrent && setContextsLoading(false));
      return () => {
        isCurrent = false;
      };
    }
    const loadTreatmentPlans = async () => {
      try {
        const res = await apiFetch(`/treatment-plans?patient_id=${patientId}`);
        if (res.ok) {
          const tpData = await res.json();
          const plans = tpData.data?.items || tpData.data || tpData || [];
          if (isCurrent) setTreatmentPlans(Array.isArray(plans) ? plans : []);
        }
      } catch (err) {
        console.error(err);
        toast.error("Failed to load treatment plans");
      } finally {
        if (isCurrent) setContextsLoading(false);
      }
    };
    loadTreatmentPlans();
    return () => {
      isCurrent = false;
    };
  }, [isEditing, isTreatmentPrescription, patientId]);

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

  const isTargetMissing = !isEditing && (isTreatmentPrescription ? !selectedTreatmentId : !selectedPlanId || !selectedPhaseId);

  const handleSavePrescription = async () => {
    if (isTargetMissing) {
      toast.error(isTreatmentPrescription ? "Please select a treatment." : "Please select a treatment plan and phase for this prescription.");
      return;
    }
    if (isTreatmentPrescription && !medicines.some((m) => m.medicine_name.trim())) {
      toast.error("Please add at least one medicine.");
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

      if (!isEditing && isTreatmentPrescription) {
        payload.procedure_id = selectedTreatmentId;
      } else if (!isEditing) {
        payload.treatment_plan_id = selectedPlanId;
        payload.treatment_plan_phase_id = selectedPhaseId;
      }

      let res;
      if (isEditing) {
        res = await apiFetch(`${endpoint}/${prescription.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        res = await apiFetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      if (res.ok) {
        globalApiCache.invalidate(endpoint);
        toast.success(isEditing ? "Prescription updated" : "Prescription created");
        onSaved();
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

  return createPortal(
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6" style={{ zIndex: 99999 }}>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/40"
              onClick={() => onClose()}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className={`relative w-full ${isTreatmentPrescription ? "max-w-3xl" : "max-w-5xl"} bg-white rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]`}
            >
              {/* Modal Header */}
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-white shrink-0">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">{isEditing ? "Edit" : "Add New"} {isTreatmentPrescription && "Treatment "}Prescription</h3>
                    <p className="text-sm text-slate-500 font-medium">
                      {isEditing ? "Modify advice and medicines." : isTreatmentPrescription ? "Create a prescription for a treatment." : "Create a prescription for a treatment phase."}
                      {isTreatmentPrescription && isEditing && ` For ${prescription.procedure?.name}.`}
                      {patientName && ` For ${patientName}.`}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => onClose()}
                  className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-xl transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 overflow-y-auto space-y-6 bg-slate-50/50">
                
                {!isEditing && isTreatmentPrescription && (
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-900">Treatment <span className="text-red-500">*</span></label>
                    <CustomSelect
                      value={selectedTreatmentId}
                      onChange={setSelectedTreatmentId}
                      options={treatments.map((treatment) => ({ value: treatment.id, label: treatment.name }))}
                      placeholder="Select Treatment"
                      loading={contextsLoading}
                      isSearchable
                    />
                    {!contextsLoading && treatments.length === 0 && (
                      <p className="text-xs font-medium text-slate-500">Every treatment in the catalog already has a prescription. Add a treatment in Catalog or edit an existing one.</p>
                    )}
                  </div>
                )}

                {!isEditing && !isTreatmentPrescription && (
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
                    <table className={`w-full text-left text-sm ${isTreatmentPrescription ? "min-w-[700px]" : "min-w-[900px]"}`}>
                      <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                        <tr>
                          <th className={`${wideCellPadding} py-3 w-[25%]`}>Medicine Name</th>
                          <th className={`${wideCellPadding} py-3 w-[25%] text-center`}>Dosage Schedule</th>
                          <th className={`${cellPadding} py-3 w-[15%] text-center`}>Timing</th>
                          <th className={`${cellPadding} py-3 w-[10%] text-center`}>Days</th>
                          <th className={`${cellPadding} py-3 w-[10%] text-center`}>Quantity</th>
                          <th className={`${cellPadding} py-3 w-16 text-center`}>Action</th>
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
                              <td className={`${wideCellPadding} py-3`}>
                                <input
                                  type="text"
                                  value={med.medicine_name}
                                  onChange={(e) => handleMedicineChange(index, "medicine_name", e.target.value)}
                                  placeholder="e.g. Paracetamol"
                                  className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-blue-500/20 rounded-lg p-2.5 text-sm font-semibold text-slate-900 outline-none transition-all placeholder:font-normal h-[42px]"
                                />
                              </td>
                              <td className={`${wideCellPadding} py-3`}>
                                <div className={`flex items-center justify-center ${isTreatmentPrescription ? "gap-1" : "gap-2"}`}>
                                  <button
                                    type="button"
                                    onClick={() => handleMedicineChange(index, "morning", med.morning ? 0 : 1)}
                                    className={`flex items-center ${isTreatmentPrescription ? "gap-1 px-2" : "gap-1.5 px-2.5"} py-1.5 rounded-lg text-xs font-bold transition-all border ${med.morning ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'}`}
                                  >
                                    {med.morning ? <CheckSquare size={14} className="text-blue-500" /> : <Square size={14} className="text-slate-400" />}
                                    Morn
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleMedicineChange(index, "afternoon", med.afternoon ? 0 : 1)}
                                    className={`flex items-center ${isTreatmentPrescription ? "gap-1 px-2" : "gap-1.5 px-2.5"} py-1.5 rounded-lg text-xs font-bold transition-all border ${med.afternoon ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'}`}
                                  >
                                    {med.afternoon ? <CheckSquare size={14} className="text-amber-500" /> : <Square size={14} className="text-slate-400" />}
                                    Aftn
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleMedicineChange(index, "evening", med.evening ? 0 : 1)}
                                    className={`flex items-center ${isTreatmentPrescription ? "gap-1 px-2" : "gap-1.5 px-2.5"} py-1.5 rounded-lg text-xs font-bold transition-all border ${med.evening ? 'bg-indigo-50 text-indigo-700 border-indigo-200' : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'}`}
                                  >
                                    {med.evening ? <CheckSquare size={14} className="text-indigo-500" /> : <Square size={14} className="text-slate-400" />}
                                    Eve
                                  </button>
                                </div>
                              </td>
                              <td className={`${cellPadding} py-3`}>
                                <TimingDropdown
                                  value={med.timing}
                                  onChange={(val) => handleMedicineChange(index, "timing", val)}
                                />
                              </td>
                              <td className={`${cellPadding} py-3 text-center`}>
                                <input
                                  type="number"
                                  min="1"
                                  value={med.duration_days}
                                  onChange={(e) => handleMedicineChange(index, "duration_days", parseInt(e.target.value) || "")}
                                  className="w-16 mx-auto bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-blue-500/20 rounded-lg p-2.5 text-center text-sm font-bold text-slate-900 outline-none transition-all h-[42px]"
                                />
                              </td>
                              <td className={`${cellPadding} py-3 text-center`}>
                                <input
                                  type="number"
                                  min="1"
                                  value={med.quantity}
                                  onChange={(e) => handleMedicineChange(index, "quantity", parseInt(e.target.value) || "")}
                                  className="w-16 mx-auto bg-green-50 border border-green-200 focus:bg-white focus:ring-2 focus:ring-green-500/30 rounded-lg p-2.5 text-center text-sm font-bold text-green-700 outline-none transition-all h-[42px]"
                                />
                              </td>
                              <td className={`${cellPadding} py-3 text-center`}>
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
                  onClick={() => onClose()}
                  className="bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold rounded-xl px-5 h-11"
                  variant="outline"
                >
                  Cancel
                </Button>
                <Button 
                  onClick={handleSavePrescription}
                  disabled={saving || isTargetMissing}
                  className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-8 h-11 flex items-center gap-2 font-bold shadow-sm transition-all active:scale-95 disabled:opacity-70"
                >
                  {saving && <Loader2 size={16} className="animate-spin" />}
                  {isEditing ? "Save Changes" : "Create Prescription"}
                </Button>
              </div>
            </motion.div>
          </div>,
    document.body
  );
}
