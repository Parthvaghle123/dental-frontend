"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { X, Loader2, Plus, Activity, ChevronsUpDown, Stethoscope } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { fetchAllActiveCatalog } from "@/lib/catalog";
import InstructionPoints from "@/components/catalog/instruction-points";
import MultiSelectTeethDropdown from "@/components/treatment-plans/multi-select-teeth-dropdown";

const CustomSelect = ({ value, onChange, options, icon: Icon, className = "" }) => {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setIsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedOption = options.find(o => o.value === value);

  return (
    <div className={`relative ${className}`} ref={ref}>
      <div
        className="flex items-center justify-between w-full min-h-[46px] px-4 py-2 border border-slate-200 rounded-xl text-sm bg-slate-50 cursor-pointer focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500 focus-within:bg-white transition-all hover:bg-slate-100/50"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-2.5 truncate pr-4">
          {Icon && <Icon className="h-4 w-4 text-slate-400 shrink-0" />}
          <span className={`font-medium truncate ${selectedOption ? 'text-slate-700' : 'text-slate-400 font-normal'}`}>
            {selectedOption?.label || "Select..."}
          </span>
        </div>
        <ChevronsUpDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 shrink-0" />
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
            className="absolute z-50 mt-1.5 w-full right-0 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden"
          >
            <div className="max-h-60 overflow-y-auto p-1.5 scrollbar-thin scrollbar-thumb-slate-200">
              {options.map((opt) => (
                <div
                  key={opt.value}
                  className={`flex items-center px-3 py-2.5 text-sm rounded-lg cursor-pointer transition-colors ${value === opt.value
                    ? 'bg-blue-50 text-blue-700 font-semibold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium'
                    }`}
                  onClick={() => {
                    onChange(opt.value);
                    setIsOpen(false);
                  }}
                >
                  {opt.label}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default function CreateTreatmentPlanDialog({ isOpen, onClose, patientId, patientName, consultationId, branchId, onSuccess }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    notes: "",
    discount: 0,
    phases: [
      {
        title: "",
        procedure_id: "",
        duration_minutes: "",
        tooth_numbers: "",
        separate_cost: false,
        quantity: 1,
        cost: "",
        discount: 0,
        doctor_notes: ""
      }
    ]
  });

  const [consultations, setConsultations] = useState([]);
  const [selectedConsultation, setSelectedConsultation] = useState(consultationId || "");
  const [loadingConsultations, setLoadingConsultations] = useState(false);
  const [procedures, setProcedures] = useState([]);
  const [consultationTeeth, setConsultationTeeth] = useState([]);
  const [consultationTeethDetails, setConsultationTeethDetails] = useState([]);

  useEffect(() => {
    let isMounted = true;
    if (isOpen) {
      const fetchProcedures = async (skipCache = false) => {
        try {
          const { records, fromCache } = await fetchAllActiveCatalog(skipCache);
          if (isMounted) setProcedures(records);
          return fromCache;
        } catch (e) {
          console.error("Failed to fetch procedures", e);
          return false;
        }
      };
      
      fetchProcedures(false).then((fromCache) => {
        if (fromCache && isMounted) {
          fetchProcedures(true);
        }
      });
    }
    return () => { isMounted = false; };
  }, [isOpen]);


  useEffect(() => {
    if (isOpen && !consultationId && patientId) {
      const fetchConsultations = async () => {
        setLoadingConsultations(true);
        try {
          const res = await apiFetch(`/consultations?patient_id=${patientId}`);
          if (res.ok) {
            const data = await res.json();
            const list = Array.isArray(data.data?.items) ? data.data.items : Array.isArray(data.data) ? data.data : [];
            const uncompletedList = list.filter(c => !c.is_completed);
            setConsultations(uncompletedList);
            if (uncompletedList.length > 0) {
              setSelectedConsultation(uncompletedList[0].id);
            } else {
              setSelectedConsultation("");
            }
          }
        } catch (err) {
          console.error(err);
        } finally {
          setLoadingConsultations(false);
        }
      };
      fetchConsultations();
    }
  }, [isOpen, consultationId, patientId]);

  // Fetch consultation details when selectedConsultation changes to auto-fill tooth numbers
  useEffect(() => {
    if (selectedConsultation && isOpen) {
      const fetchConsultationDetails = async () => {
        try {
          const res = await apiFetch(`/consultations/${selectedConsultation}`);
          if (res.ok) {
            const data = await res.json();
            const consData = data.data || data;
            const entries = Array.isArray(consData.chart_entries) ? consData.chart_entries :
              Array.isArray(consData.chartEntries) ? consData.chartEntries :
                Array.isArray(consData.dental_chart) ? consData.dental_chart : [];

            const teeth = [...new Set(entries.map(e => String(e.tooth_number)))].filter(Boolean);
            setConsultationTeeth(teeth);

            const grouped = {};
            entries.forEach(entry => {
              const num = String(entry.tooth_number);
              if (!num) return;
              if (!grouped[num]) grouped[num] = [];
              grouped[num].push(entry);
            });
            const details = Object.keys(grouped).map(num => ({
              toothNumber: num,
              entries: grouped[num],
              conditions: grouped[num].map(e => e.condition).filter(Boolean),
            }));
            setConsultationTeethDetails(details);

            if (teeth.length > 0) {
              const teethStr = teeth.join(", ");
              // Update the first phase's tooth_numbers if it's currently empty
              setFormData(prev => {
                const newPhases = [...prev.phases];
                if (!newPhases[0].tooth_numbers) {
                  newPhases[0].tooth_numbers = teethStr;
                }
                return { ...prev, phases: newPhases };
              });
            }
          }
        } catch (err) {
          console.error("Failed to fetch consultation details for auto-fill", err);
        }
      };
      fetchConsultationDetails();
    } else {
      setConsultationTeeth([]);
      setConsultationTeethDetails([]);
    }
  }, [selectedConsultation, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedConsultation) {
      toast.error("Please select a consultation first");
      return;
    }

    setLoading(true);
    try {
      const processedPhases = formData.phases.map(p => {
        const phase = {
          title: p.title,
          procedure_id: p.procedure_id,
          tooth_numbers: p.tooth_numbers,
          quantity: Number(p.quantity) || 1,
          cost: Number(p.cost) || 0,
          discount: Number(p.discount) || 0,
          doctor_notes: p.doctor_notes,
        };

        // Backend validation fails if we send empty string for a UUID field
        if (!phase.procedure_id) delete phase.procedure_id;
        if (!phase.doctor_notes) delete phase.doctor_notes;

        return phase;
      });

      let currentBranchId = branchId;
      if (!currentBranchId) {
        const cons = consultations.find(c => c.id === selectedConsultation);
        currentBranchId = cons?.branch_id || cons?.branch?.id;
      }

      if (!currentBranchId) {
        try {
          const res = await apiFetch('/branches');
          if (res.ok) {
            const data = await res.json();
            const branches = data.data || data;
            if (branches.length > 0) {
              currentBranchId = branches[0].id;
            }
          }
        } catch (e) {
          console.error("Failed to fetch fallback branch:", e);
        }
      }

      if (!currentBranchId) {
        toast.error("Could not determine branch. Please check your settings.");
        setLoading(false);
        return;
      }

      const payload = {
        patient_id: patientId,
        consultation_id: selectedConsultation,
        title: formData.title,
        notes: formData.notes,
        discount: Number(formData.discount) || 0,
        phases: processedPhases
      };

      if (currentBranchId) {
        payload.branch_id = currentBranchId;
      }

      const res = await apiFetch(`/treatment-plans`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const data = await res.json();
        toast.success("Treatment plan created successfully");
        onSuccess(data.data || data);
      } else {
        const errData = await res.json().catch(() => null);
        toast.error(errData?.message || "Failed to create treatment plan");
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to create treatment plan");
    } finally {
      setLoading(false);
    }
  };

  const selectProcedure = (index, proc) => {
    const newPhases = [...formData.phases];
    newPhases[index] = {
      ...newPhases[index],
      title: proc.name,
      cost: proc.default_cost,
      procedure_id: proc.id,
      duration_minutes: proc.duration_minutes || 30,
    };
    
    const phase = newPhases[index];
    const teethCount = phase.tooth_numbers ? phase.tooth_numbers.split(',').map(t => t.trim()).filter(Boolean).length : 0;
    phase.quantity = (phase.separate_cost && teethCount > 0) ? teethCount : 1;

    setFormData({ ...formData, phases: newPhases });
  };

  const handlePhaseChange = (index, field, value) => {
    const newPhases = [...formData.phases];
    newPhases[index][field] = value;
    
    const phase = newPhases[index];
    const teethCount = phase.tooth_numbers ? phase.tooth_numbers.split(',').map(t => t.trim()).filter(Boolean).length : 0;
    phase.quantity = (phase.separate_cost && teethCount > 0) ? teethCount : 1;

    setFormData({ ...formData, phases: newPhases });
  };

  const addPhase = () => {
    setFormData({
      ...formData,
      phases: [
        ...formData.phases,
        { title: "", procedure_id: "", duration_minutes: "", tooth_numbers: "", separate_cost: false, quantity: 1, cost: "", discount: 0, doctor_notes: "" }
      ]
    });
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="absolute inset-0 bg-slate-900/40"
        onClick={onClose}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50 shrink-0">
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0 border border-blue-200/50">
              <Activity size={20} />
            </div>
            <div>
              Create Treatment Plan
              {patientName && <p className="text-xs font-medium text-slate-500">For {patientName}</p>}
            </div>
          </h3>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-200 hover:text-slate-700 transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>
        <div className="p-6 overflow-y-auto space-y-6">
          <form id="create-tp-form" onSubmit={handleSubmit} className="space-y-6">

            {/* Plan Details Section */}
            <div className="space-y-5">
              <h4 className="font-semibold text-slate-900 border-b border-slate-100 pb-2">Plan Details</h4>

              {!consultationId && (
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">Link to Consultation <span className="text-red-500">*</span></label>
                  {loadingConsultations ? (
                    <div className="text-sm text-slate-500 font-medium">Loading consultations...</div>
                  ) : (
                    <CustomSelect
                      value={selectedConsultation}
                      onChange={(val) => setSelectedConsultation(val)}
                      options={consultations.map(c => ({
                        value: c.id,
                        label: `${new Date(c.consultation_date).toLocaleDateString()} - ${c.chief_complaint || "No complaint"}`
                      }))}
                      icon={Stethoscope}
                      className="w-full"
                    />
                  )}
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">Plan Title <span className="text-red-500">*</span></label>
                <input
                  required
                  type="text"
                  placeholder="e.g., Full Mouth Rehabilitation"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white transition-all font-medium text-slate-700 placeholder:font-normal"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">Overall Notes</label>
                <textarea
                  placeholder="General notes for this treatment plan..."
                  rows={2}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white transition-all resize-none font-medium text-slate-700 placeholder:font-normal"
                />
              </div>
            </div>

            {/* Phases Section */}
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h4 className="font-semibold text-slate-900">Initial Phases</h4>
              </div>

              {formData.phases.map((phase, index) => (
                <div key={index} className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-4 relative">
                  <div className="absolute top-3 right-4 text-xs font-bold text-slate-400 bg-slate-100 px-2.5 py-1 rounded-md">Phase {index + 1}</div>

                  <div className="space-y-1.5 pt-2">
                    <label className="text-sm font-semibold text-slate-700">Treatment Name <span className="text-red-500">*</span></label>
                    <div className="relative group">
                      <input
                        required
                        type="text"
                        placeholder="e.g., Phase 1: RCT"
                        value={phase.title}
                        onChange={(e) => {
                           const val = e.target.value;
                           handlePhaseChange(index, "title", val);
                           
                           const proc = procedures.find(p => p.name?.toLowerCase() === val.toLowerCase());
                           if (proc) {
                             selectProcedure(index, proc);
                           } else {
                             handlePhaseChange(index, "procedure_id", "");
                             handlePhaseChange(index, "duration_minutes", "");
                           }
                        }}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white transition-all font-medium text-slate-700 placeholder:font-normal"
                      />
                      
                      <div className="absolute z-50 w-full mt-1.5 bg-white border border-slate-200 rounded-xl shadow-lg hidden group-focus-within:block max-h-60 overflow-y-auto p-1.5">
                        {procedures.filter(p => p.name?.toLowerCase().includes((phase.title || "").toLowerCase())).length > 0 ? (
                          procedures.filter(p => p.name?.toLowerCase().includes((phase.title || "").toLowerCase())).map(p => (
                            <div 
                              key={p.id}
                              className="px-3 py-2 hover:bg-blue-50 hover:text-blue-700 rounded-lg cursor-pointer text-sm text-slate-700 font-medium transition-colors flex justify-between items-center"
                              onMouseDown={(e) => {
                                 e.preventDefault();
                                 selectProcedure(index, p);
                                 document.activeElement?.blur();
                              }}
                            >
                              <span>{p.name}</span> 
                              <span className="text-slate-400 text-xs font-semibold">₹{p.default_cost} · {p.duration_minutes || 30} min</span>
                            </div>
                          ))
                        ) : (
                          <div className="px-3 py-2 text-sm text-slate-500 italic">No treatments found.</div>
                        )}
                        <div className="border-t border-slate-100 p-1.5 shrink-0 bg-slate-50 mt-1">
                          <button
                            type="button"
                            onMouseDown={(e) => {
                               e.preventDefault();
                               onClose();
                               router.push('/dashboard/settings/catalog');
                            }}
                            className="w-full flex items-center justify-center gap-1.5 py-2 px-3 text-sm font-semibold text-blue-600 hover:text-blue-700 bg-blue-50/50 hover:bg-blue-50 rounded-lg transition-colors border border-dashed border-blue-200 cursor-pointer"
                          >
                            <Plus size={14} />
                            Add New Treatment
                          </button>
                        </div>
                      </div>
                    </div>
                    <InstructionPoints
                      title="Instructions"
                      points={procedures.find((p) => p.id === phase.procedure_id)?.instructions}
                      className="rounded-xl border border-blue-100 bg-blue-50/50 px-4 py-3"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-sm font-semibold text-slate-700">Duration (Min)</label>
                      <input
                        type="text"
                        readOnly
                        placeholder="Auto-filled from catalog"
                        value={phase.duration_minutes ? `${phase.duration_minutes} min` : ""}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-100 text-sm font-medium text-slate-600 cursor-not-allowed"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-sm font-semibold text-slate-700">Cost (₹) <span className="text-red-500">*</span></label>
                      <input
                        required
                        type="number"
                        min="0"
                        placeholder="0.00"
                        value={phase.cost}
                        onChange={(e) => handlePhaseChange(index, "cost", e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white transition-all font-medium text-slate-700 placeholder:font-normal"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-sm font-semibold text-slate-700">Tooth Numbers</label>
                      <MultiSelectTeethDropdown
                        selectedTeeth={phase.tooth_numbers ? phase.tooth_numbers.split(',').map(t => t.trim()).filter(Boolean) : []}
                        availableTeeth={consultationTeeth}
                        teethDetails={consultationTeethDetails}
                        separateCost={phase.separate_cost}
                        onSeparateCostChange={(val) => handlePhaseChange(index, "separate_cost", val)}
                        onChange={(newTeeth) => handlePhaseChange(index, "tooth_numbers", newTeeth.join(', '))}
                        placeholder="Select teeth..."
                      />
                      {phase.cost && phase.tooth_numbers && phase.quantity > 1 && (
                        <div className="mt-2.5 px-4 py-2.5 bg-blue-50/70 border border-blue-100 rounded-xl flex items-center justify-between text-blue-700">
                          <span className="text-xs font-bold uppercase tracking-wider text-blue-600/90">Total Phase Cost</span>
                          <span className="text-sm font-extrabold flex items-center gap-1.5">
                            ₹{Number(phase.cost) * phase.quantity}
                            <span className="text-xs font-semibold text-blue-500/80 normal-case">
                              (₹{phase.cost} × {phase.quantity} Teeth)
                            </span>
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              <Button
                type="button"
                variant="outline"
                onClick={addPhase}
                className="w-full border-dashed border-2 border-slate-200 text-slate-600 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50/50 rounded-xl h-12 font-semibold transition-all cursor-pointer"
              >
                <Plus size={16} className="mr-2" />
                Add Another Phase
              </Button>
            </div>

          </form>
        </div>
        <div className="px-6 py-4 border-t border-slate-100 flex gap-3 shrink-0 bg-slate-50/50">
          <Button
            type="button"
            onClick={onClose}
            className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl h-12 font-bold transition-colors cursor-pointer border border-slate-200"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="create-tp-form"
            disabled={loading}
            className="flex-[2] bg-blue-600 hover:bg-blue-700 text-white rounded-xl h-12 font-bold transition-colors cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed shadow-md shadow-blue-500/20 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Activity size={18} />
                <span>Save Treatment Plan</span>
              </>
            )}
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
