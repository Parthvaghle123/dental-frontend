"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  CheckCircle2,
  Loader2,
  ShieldAlert,
  X,
  Plus,
  Upload,
  FileText,
  Stethoscope,
  FileUp,
  Trash2,
  Save,
  Printer,
  ChevronsUpDown,
  Activity,
  Pill,
  Info,
  Utensils,
  Building2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { uploadFile } from "@/lib/upload";
import CreateTreatmentPlanDialog from "@/components/treatment-plans/create-plan-dialog";
import {
  DENTAL_CONDITIONS,
  CHART_TYPES,
  ADULT_TEETH,
  PEDIATRIC_TEETH,
  MIXED_TEETH,
  getConditionMeta,
  formatDate,
  formatDoctorName,
  DOCUMENT_TYPES,
} from "@/lib/consultation-constants";
import { CustomDatePicker } from "@/components/ui/custom-date-picker";

// Custom Select Component
const CustomSelect = ({ value, onChange, options, className = "" }) => {
  const [isOpen, setIsOpen] = useState(false);
  const ref = React.useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setIsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedOption = options.find(o => o.value === value) || options[0];

  return (
    <div className={`relative ${className}`} ref={ref}>
      <div
        className="flex items-center justify-between w-full min-h-[38px] px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white cursor-pointer focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500 transition-all hover:bg-slate-50"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-2 truncate pr-4">
          <span className="font-medium text-slate-700 truncate">{selectedOption?.label || "Select..."}</span>
        </div>
        <ChevronsUpDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 shrink-0" />
      </div>

      {isOpen && (
        <div className="absolute z-50 mt-1 w-full min-w-[150px] right-0 bg-white border border-slate-200 rounded-lg shadow-lg overflow-hidden">
          <div className="max-h-60 overflow-y-auto p-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            {options.map((opt) => (
              <div
                key={opt.value}
                className={`flex items-center px-3 py-2.5 text-sm rounded-md cursor-pointer transition-colors ${value === opt.value
                  ? 'bg-blue-50 text-blue-700 font-medium'
                  : 'text-slate-700 hover:bg-slate-50'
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
        </div>
      )}
    </div>
  );
};

const CONSULTATION_TABS = [
  { id: "clinical", label: "Clinical", icon: Stethoscope },
  { id: "documents", label: "Documents", icon: FileUp },
];

export default function ConsultationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const consultationId = params.id;

  const [consultation, setConsultation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("clinical");

  // Clinical form state
  const [clinicalForm, setClinicalForm] = useState({
    chief_complaint: "",
    clinical_findings: "",
    diagnosis: "",
    advice: "",
    notes_upper: "",
    notes_lower: "",
    dental_chart_type: "ADULT",
    follow_up_date: "",
  });
  const [savingClinical, setSavingClinical] = useState(false);

  // Dental chart state
  const [chartEntries, setChartEntries] = useState([]);
  const [selectedTeeth, setSelectedTeeth] = useState([]);
  const [selectedConditions, setSelectedConditions] = useState([]);
  const [toothNotes, setToothNotes] = useState("");
  const [savingChart, setSavingChart] = useState(false);
  const [customConditions, setCustomConditions] = useState([]);

  // Documents state
  const [documents, setDocuments] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [showAddDocumentModal, setShowAddDocumentModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [documentType, setDocumentType] = useState("XRAY");
  const [deletingDocumentId, setDeletingDocumentId] = useState(null);
  const [isDeletingDocument, setIsDeletingDocument] = useState(false);

  // Complete consultation modal
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [completing, setCompleting] = useState(false);

  // Treatment Plan modal
  const [showCreateTreatmentPlanModal, setShowCreateTreatmentPlanModal] = useState(false);

  // Load consultation data
  const fetchConsultation = async (skipCache = false) => {
    try {
      if (!skipCache) setLoading(true);
      const res = await apiFetch(`/consultations/${consultationId}`, { skipCache });
      if (res.ok) {
        const data = await res.json();
        console.log("Raw GET Consultation Response:", data);
        const consultationData = data.data || data;
        setConsultation(consultationData);
        if (typeof window !== 'undefined') {
          const patientName = consultationData.patient 
            ? `${consultationData.patient.first_name || ''} ${consultationData.patient.last_name || ''}`.trim()
            : (consultationData.patient_name || "");
          const labelText = patientName ? `Consultation: ${patientName}` : "Consultation";
          sessionStorage.setItem(`breadcrumb_${consultationData.id}`, labelText);
          window.dispatchEvent(new CustomEvent('breadcrumb-update', { 
            detail: { segment: consultationData.id, label: labelText } 
          }));
        }
        setClinicalForm({
          chief_complaint: consultationData.chief_complaint || "",
          clinical_findings: consultationData.clinical_findings || "",
          diagnosis: consultationData.diagnosis || "",
          advice: consultationData.advice || "",
          notes_upper: consultationData.notes_upper || "",
          notes_lower: consultationData.notes_lower || "",
          dental_chart_type: consultationData.dental_chart_type || "ADULT",
          follow_up_date: consultationData.follow_up_date || "",
        });
        console.log("Chart Entries extracted:", consultationData.chart_entries || consultationData.chartEntries || consultationData.dental_chart);
        setChartEntries(
          Array.isArray(consultationData.chart_entries) ? consultationData.chart_entries :
            Array.isArray(consultationData.chartEntries) ? consultationData.chartEntries :
              Array.isArray(consultationData.dental_chart) ? consultationData.dental_chart : []
        );
        setDocuments(Array.isArray(consultationData.documents) ? consultationData.documents : []);
        
        if (!skipCache && res.fromCache) {
          setLoading(false);
        }
        return res.fromCache;
      } else {
        throw new Error("Failed to load consultation");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to load consultation details");
      return false;
    } finally {
      if (!skipCache) setLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;
    if (consultationId) {
      fetchConsultation(false).then(fromCache => {
        if (fromCache && isMounted) {
          fetchConsultation(true);
        }
      });
    }
    return () => { isMounted = false; };
  }, [consultationId]);

  useEffect(() => {
    if (chartEntries && chartEntries.length > 0) {
      const defaultValues = DENTAL_CONDITIONS.map(c => c.value);
      const loadedCustoms = [];
      chartEntries.forEach(entry => {
        if (entry.condition && !defaultValues.includes(entry.condition)) {
          if (!loadedCustoms.some(c => c.value === entry.condition)) {
            loadedCustoms.push({
              value: entry.condition,
              label: entry.condition,
              color: entry.color || "#6B7280"
            });
          }
        }
      });
      setCustomConditions(prev => {
        const merged = [...prev];
        loadedCustoms.forEach(c => {
          if (!merged.some(m => m.value === c.value)) {
            merged.push(c);
          }
        });
        return merged;
      });
    }
  }, [chartEntries]);

  const handleSaveClinical = async () => {
    setSavingClinical(true);
    try {
      const payload = { ...clinicalForm };
      if (!payload.follow_up_date) {
        payload.follow_up_date = null;
      }
      
      const res = await apiFetch(`/consultations/${consultationId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        toast.success("Clinical notes saved successfully!");
        await fetchConsultation(true);
      } else {
        const errData = await res.json().catch(() => null);
        toast.error(errData?.message || "Failed to save notes");
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to save notes");
    } finally {
      setSavingClinical(false);
    }
  };

  const handleSaveToothCondition = async () => {
    if (selectedTeeth.length === 0 || selectedConditions.length === 0) return;

    setSavingChart(true);
    try {
      const newEntries = [];
      const allConditions = [...DENTAL_CONDITIONS, ...customConditions];
      for (const tooth of selectedTeeth) {
        for (const condition of selectedConditions) {
          const match = allConditions.find(c => c.value === condition);
          newEntries.push({
            tooth_number: tooth,
            condition: condition,
            notes: toothNotes,
            color: match ? match.color : null,
          });
        }
      }

      // Calculate updated local entries for optimistic update
      let updatedEntries = [...chartEntries];
      for (const newEntry of newEntries) {
        const existingEntryIndex = updatedEntries.findIndex(
          (e) => String(e.tooth_number) === String(newEntry.tooth_number) && e.condition === newEntry.condition
        );
        if (existingEntryIndex >= 0) {
          updatedEntries[existingEntryIndex] = {
            ...updatedEntries[existingEntryIndex],
            notes: newEntry.notes,
            color: newEntry.color,
          };
        } else {
          updatedEntries.push(newEntry);
        }
      }

      const res = await apiFetch(`/consultations/${consultationId}/chart`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entries: newEntries }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.data && Array.isArray(data.data)) {
          let finalEntries = [...chartEntries];
          for (const saved of data.data) {
            const idx = finalEntries.findIndex(e => String(e.tooth_number) === String(saved.tooth_number) && e.condition === saved.condition);
            if (idx >= 0) {
              finalEntries[idx] = saved;
            } else {
              finalEntries.push(saved);
            }
          }
          setChartEntries(finalEntries);
        } else {
          setChartEntries(updatedEntries);
        }
        toast.success("Tooth condition(s) updated!");
        setSelectedTeeth([]);
        setSelectedConditions([]);
        setToothNotes("");
        await fetchConsultation(true);
      } else {
        const errData = await res.json().catch(() => null);
        toast.error(errData?.message || "Failed to update chart");
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to update chart");
    } finally {
      setSavingChart(false);
    }
  };

  const handleRemoveToothEntry = async (entryId) => {
    try {
      const res = await apiFetch(`/consultations/${consultationId}/dental-chart/${entryId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setChartEntries(prev => prev.filter((e) => e.id !== entryId));
        toast.success("Tooth condition removed");
        await fetchConsultation(true);
      } else {
        const errData = await res.json().catch(() => null);
        toast.error(errData?.message || "Failed to remove condition");
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to remove condition");
    }
  };

  const handleCompleteConsultation = async () => {
    const isFormEmpty = !clinicalForm.chief_complaint?.trim() && 
                        !clinicalForm.clinical_findings?.trim() && 
                        !clinicalForm.diagnosis?.trim() && 
                        !clinicalForm.advice?.trim() && 
                        !clinicalForm.notes_upper?.trim() && 
                        !clinicalForm.notes_lower?.trim();
                        
    if (isFormEmpty && chartEntries.length === 0) {
      toast.error("Clinical notes or chart entries are required.");
      setShowCompleteModal(false);
      return;
    }

    setCompleting(true);
    try {
      const res = await apiFetch(`/consultations/${consultationId}/complete`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
      });

      if (res.ok) {
        toast.success("Consultation completed!");
        await fetchConsultation(true);
        setShowCompleteModal(false);
      } else {
        const errData = await res.json().catch(() => null);
        toast.error(errData?.message || "Failed to complete consultation");
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to complete consultation");
    } finally {
      setCompleting(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
  };

  const handleAddDocument = async () => {
    if (!selectedFile) return;

    setUploading(true);
    try {
      // First upload the file
      const uploadData = await uploadFile(selectedFile);
      const fileUrl = uploadData.url || uploadData.file_url;
      const fileKey = uploadData.key || uploadData.file_key || "";

      if (!fileUrl) {
        throw new Error("File upload succeeded but no URL was returned.");
      }

      // Now attach to consultation
      const attachRes = await apiFetch(`/consultations/${consultationId}/documents`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          documents: [
            {
              file_url: fileUrl,
              file_key: fileKey || "",
              file_name: selectedFile.name,
              file_type: documentType,
            }
          ]
        }),
      });

      if (attachRes.ok) {
        toast.success("Document added successfully!");
        await fetchConsultation(true);
        setShowAddDocumentModal(false);
        setSelectedFile(null);
      } else {
        const errData = await attachRes.json().catch(() => null);
        let errorMsg = "Failed to attach document";
        if (errData?.message) errorMsg = errData.message;
        else if (errData?.detail) {
          if (typeof errData.detail === 'string') errorMsg = errData.detail;
          else if (Array.isArray(errData.detail)) errorMsg = errData.detail.map(d => d.msg).join(", ");
        }
        throw new Error(errorMsg);
      }
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Failed to add document");
    } finally {
      setUploading(false);
    }
  };

  const confirmDeleteDocument = async () => {
    if (!deletingDocumentId) return;
    setIsDeletingDocument(true);
    try {
      const res = await apiFetch(`/consultations/${consultationId}/documents/${deletingDocumentId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        toast.success("Document deleted");
        await fetchConsultation(true);
        setDeletingDocumentId(null);
      } else {
        const errData = await res.json().catch(() => null);
        toast.error(errData?.message || "Failed to delete document");
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete document");
    } finally {
      setIsDeletingDocument(false);
    }
  };

  if (loading && !consultation) {
    return (
      <div className="p-6 min-h-[calc(100vh-80px)] bg-gray-50/50 font-sans space-y-6">
        {/* Header Skeleton */}
        <div className="mb-6 flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-slate-200 animate-pulse shrink-0 border border-slate-200" />
            <div className="space-y-2.5">
              <div className="h-7 w-64 bg-slate-200 rounded-lg animate-pulse" />
              <div className="h-4 w-48 bg-slate-200 rounded animate-pulse" />
            </div>
          </div>
          <div className="w-48 h-11 bg-slate-200 rounded-xl animate-pulse hidden sm:block" />
        </div>

        {/* Tabs & Content Skeleton */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="border-b border-slate-100 bg-slate-50/50">
            <div className="flex gap-1 p-1">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-11 w-32 bg-slate-200 rounded-xl animate-pulse m-1" />
              ))}
            </div>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div className="h-32 bg-slate-100 rounded-2xl border border-slate-200 animate-pulse" />
                <div className="h-32 bg-slate-100 rounded-2xl border border-slate-200 animate-pulse" />
                <div className="h-32 bg-slate-100 rounded-2xl border border-slate-200 animate-pulse" />
              </div>
              <div className="h-[450px] bg-slate-100 rounded-2xl border border-slate-200 animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !consultation) {
    return (
      <div className="p-6 min-h-[calc(100vh-80px)] bg-gray-50/50">
        <div className="max-w-md mx-auto text-center py-12 px-4 bg-white rounded-2xl border border-gray-200 shadow-sm">
          <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <ShieldAlert size={32} />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Failed to Load Consultation</h2>
          <p className="text-gray-500 text-sm mb-6">{error}</p>
          <Button onClick={() => fetchConsultation(true)} className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl">
            Retry
          </Button>
        </div>
      </div>
    );
  }

  const isCompleted = consultation.is_completed;

  return (
    <div className="p-6 min-h-[calc(100vh-80px)] bg-gray-50/50 font-sans">
      <div className="animate-fade-in-up" style={{ animationFillMode: 'both', animationDelay: '0ms' }}>
        {/* Header */}
        <div className="mb-8 bg-white p-6 rounded-3xl border border-gray-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 relative">
          {/* Subtle background decoration */}
          <div className="absolute inset-0 overflow-hidden rounded-3xl pointer-events-none">
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-50/50 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
          </div>

          <div className="flex items-center gap-5 relative z-10">
            <button
              onClick={() => router.back()}
              className="w-12 h-12 shrink-0 rounded-2xl border border-gray-100 bg-gray-50 flex items-center justify-center text-gray-600 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-100 transition-all cursor-pointer shadow-sm hover:shadow-md"
            >
              <ArrowLeft size={22} />
            </button>
            
            <div>
              <div className="flex flex-wrap items-center gap-3 mb-2">
                <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
                  Consultation: {formatDate(consultation.consultation_date)}
                </h1>
                {isCompleted && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border shadow-sm bg-emerald-50 text-emerald-700 border-emerald-200">
                    <CheckCircle2 size={14} />
                    Completed
                  </span>
                )}
              </div>
              
              <div className="flex flex-wrap items-center gap-2.5 text-sm font-medium">
                {consultation.patient && (
                  <div className="flex items-center gap-2 px-2.5 py-1 bg-gray-100 rounded-lg text-gray-700 border border-gray-200/60">
                    <div className="w-5 h-5 rounded-full bg-gray-800 text-white flex items-center justify-center text-[10px] font-bold">
                      {consultation.patient.first_name?.charAt(0)}{consultation.patient.last_name?.charAt(0)}
                    </div>
                    <span>{consultation.patient.first_name} {consultation.patient.last_name}</span>
                  </div>
                )}
                
                <span className="text-gray-300 font-bold">•</span>
                
                <div className="flex items-center gap-1.5 text-gray-500">
                  <Building2 size={14} className="text-gray-400" />
                  <span>{consultation.branch?.name || "Parth Dental Clinic"}</span>
                </div>
                
                <span className="text-gray-300 font-bold">•</span>
                
                <div className="flex items-center gap-1.5 text-gray-500">
                  <Stethoscope size={14} className="text-gray-400" />
                  <span>{formatDoctorName(consultation.doctor)}</span>
                </div>
              </div>
            </div>
          </div>

          {!isCompleted ? (
            <div className="flex items-center gap-3 relative z-10 shrink-0">
              <Button
                onClick={() => setShowCreateTreatmentPlanModal(true)}
                className="bg-white hover:bg-gray-50 text-blue-600 border border-gray-200 rounded-xl px-5 py-2.5 h-auto flex items-center gap-2 shadow-sm font-bold text-sm cursor-pointer"
              >
                <Activity size={18} />
                Treatment Plan
              </Button>
              <Button
                onClick={() => setShowCompleteModal(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-5 py-2.5 h-auto flex items-center gap-2 shadow-lg shadow-blue-500/20 font-bold text-sm cursor-pointer"
              >
                <CheckCircle2 size={18} />
                Complete Consultation
              </Button>
            </div>
          ) : null}
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm">
          {/* Tab Navigation */}
          <div className="border-b border-gray-100 bg-gray-50/50 rounded-t-2xl">
            <div className="flex flex-wrap gap-2 p-3">
              {CONSULTATION_TABS.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative flex items-center gap-2 px-5 py-2.5 rounded-full text-[15px] font-bold transition-colors cursor-pointer shrink-0 border border-transparent ${activeTab === tab.id
                      ? "text-blue-600"
                      : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                      }`}
                  >
                    {activeTab === tab.id && (
                      <motion.div
                        layoutId="consultation-tab-indicator"
                        className="absolute inset-0 rounded-full bg-white border border-blue-600 shadow-sm"
                        initial={false}
                        transition={{ type: "spring", stiffness: 500, damping: 35 }}
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-2">
                      <Icon size={18} strokeWidth={2.5} />
                      {tab.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            <AnimatePresence mode="wait">
              {activeTab === "clinical" && (
                <ClinicalTab
                  key="clinical"
                  clinicalForm={clinicalForm}
                  setClinicalForm={setClinicalForm}
                  onSave={handleSaveClinical}
                  saving={savingClinical}
                  isCompleted={isCompleted}
                  consultation={consultation}
                  chartEntries={chartEntries}
                  selectedTeeth={selectedTeeth}
                  setSelectedTeeth={setSelectedTeeth}
                  selectedConditions={selectedConditions}
                  setSelectedConditions={setSelectedConditions}
                  toothNotes={toothNotes}
                  setToothNotes={setToothNotes}
                  onSaveTooth={handleSaveToothCondition}
                  onRemoveEntry={handleRemoveToothEntry}
                  savingChart={savingChart}
                  customConditions={customConditions}
                  setCustomConditions={setCustomConditions}
                />
              )}
              {activeTab === "documents" && (
                <DocumentsTab
                  key="documents"
                  documents={documents}
                  onAddDocument={() => setShowAddDocumentModal(true)}
                  onDeleteDocument={(id) => setDeletingDocumentId(id)}
                  isCompleted={isCompleted}
                />
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Complete Consultation Modal */}
      <AnimatePresence>
        {showCompleteModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/50"
              onClick={() => setShowCompleteModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden"
            >
              <div className="p-6">
                <h3 className="font-bold text-slate-900 text-[22px] mb-2 leading-tight">Complete Consultation?</h3>
                <p className="text-[15px] text-slate-500 leading-relaxed">
                  Are you sure you want to complete this consultation? Once completed, it will be locked and no further changes can be made.
                </p>
              </div>
              <div className="p-5 border-t border-slate-50 bg-white flex justify-end gap-3">
                <button
                  disabled={completing}
                  onClick={() => setShowCompleteModal(false)}
                  className="px-6 py-2.5 border border-slate-200 bg-white text-slate-700 font-bold text-[15px] rounded-xl hover:bg-slate-50 transition-colors shadow-sm disabled:opacity-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  autoFocus
                  disabled={completing}
                  onClick={handleCompleteConsultation}
                  className="px-6 py-2.5 bg-[#16a34a] text-white font-bold text-[15px] rounded-xl hover:bg-green-700 transition-colors shadow-sm border border-transparent disabled:opacity-70 flex items-center justify-center min-w-[120px] cursor-pointer"
                >
                  {completing ? <Loader2 size={18} className="animate-spin" /> : "Complete"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add Document Modal */}
      <AnimatePresence>
        {showAddDocumentModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/50"
              onClick={() => setShowAddDocumentModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg"
            >
              <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                <h3 className="text-lg font-bold text-gray-900">Add Document</h3>
                <button
                  onClick={() => setShowAddDocumentModal(false)}
                  className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-gray-400 hover:text-gray-700 transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700">Select File</label>
                  <div
                    onClick={() => document.getElementById("file-input").click()}
                    className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-all"
                  >
                    {selectedFile ? (
                      <div className="text-sm">
                        {selectedFile.type?.startsWith("image/") ? (
                          <img 
                            src={URL.createObjectURL(selectedFile)} 
                            alt="Preview" 
                            className="mx-auto mb-3 max-h-32 object-contain rounded-lg shadow-sm"
                          />
                        ) : (
                          <FileText size={32} className="mx-auto mb-2 text-blue-600" />
                        )}
                        <p className="font-semibold text-gray-800">{selectedFile.name}</p>
                        <p className="text-gray-500 text-xs mt-1">Click to change</p>
                      </div>
                    ) : (
                      <div className="text-sm">
                        <Upload size={32} className="mx-auto mb-2 text-gray-400" />
                        <p className="font-semibold text-gray-700">Click to upload</p>
                        <p className="text-gray-500 text-xs mt-1">or drag and drop</p>
                      </div>
                    )}
                    <input
                      id="file-input"
                      type="file"
                      accept="image/*,.pdf"
                      className="hidden"
                      onChange={handleFileUpload}
                    />
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  <label className="text-sm font-bold text-gray-700">Document Type</label>
                  <CustomSelect
                    value={documentType}
                    onChange={(val) => setDocumentType(val)}
                    options={DOCUMENT_TYPES}
                  />
                </div>
              </div>

              <div className="p-5 border-t border-slate-50 bg-white flex justify-end gap-3">
                <button
                  disabled={uploading}
                  onClick={() => setShowAddDocumentModal(false)}
                  className="px-6 py-2.5 border border-slate-200 bg-white text-slate-700 font-bold text-[15px] rounded-xl hover:bg-slate-50 transition-colors shadow-sm disabled:opacity-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddDocument}
                  disabled={uploading || !selectedFile}
                  className="px-6 py-2.5 bg-[#2563EB] text-white font-bold text-[15px] rounded-xl hover:bg-blue-700 transition-colors shadow-sm border border-transparent disabled:opacity-70 flex items-center justify-center min-w-[140px] cursor-pointer"
                >
                  {uploading ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    "Add Document"
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showCreateTreatmentPlanModal && consultation && (
          <CreateTreatmentPlanDialog
            isOpen={showCreateTreatmentPlanModal}
            onClose={() => setShowCreateTreatmentPlanModal(false)}
            patientId={consultation.patient_id || consultation.patient?.id}
            consultationId={consultationId}
            branchId={consultation.branch_id}
            onSuccess={(plan) => {
              setShowCreateTreatmentPlanModal(false);
              router.push(`/dashboard/treatment-plans/${plan.id}`);
            }}
          />
        )}
      </AnimatePresence>

      {/* Delete Confirmation Dialog for Documents */}
      {deletingDocumentId && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/50 p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6">
              <h3 className="font-bold text-slate-900 text-[22px] mb-2 leading-tight">Delete Document?</h3>
              <p className="text-[15px] text-slate-500 leading-relaxed">
                Are you sure you want to delete this document? This action cannot be undone.
              </p>
            </div>
            <div className="p-5 border-t border-slate-50 bg-white flex justify-end gap-3">
              <button 
                type="button"
                disabled={isDeletingDocument}
                onClick={() => setDeletingDocumentId(null)}
                className="px-6 py-2.5 border border-slate-200 bg-white text-slate-700 font-bold text-[15px] rounded-xl hover:bg-slate-50 transition-colors shadow-sm disabled:opacity-50 cursor-pointer"
              >
                Cancel
              </button>
              <button 
                type="button"
                autoFocus
                disabled={isDeletingDocument}
                onClick={confirmDeleteDocument}
                className="px-6 py-2.5 bg-[#e60000] text-white font-bold text-[15px] rounded-xl hover:bg-red-700 transition-colors shadow-sm border border-transparent disabled:opacity-70 flex items-center justify-center min-w-[120px] cursor-pointer"
              >
                {isDeletingDocument ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Clinical Tab Component
function ClinicalTab({
  clinicalForm,
  setClinicalForm,
  onSave,
  saving,
  isCompleted,
  consultation,
  chartEntries,
  selectedTeeth,
  setSelectedTeeth,
  selectedConditions,
  setSelectedConditions,
  toothNotes,
  setToothNotes,
  onSaveTooth,
  onRemoveEntry,
  savingChart,
  customConditions = [],
  setCustomConditions,
}) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newConditionName, setNewConditionName] = useState("");
  const [newConditionColor, setNewConditionColor] = useState("#3B82F6");

  const getTeethConfig = () => {
    switch (clinicalForm.dental_chart_type) {
      case "PEDIATRIC":
        return PEDIATRIC_TEETH;
      case "MIXED":
        return MIXED_TEETH;
      default:
        return ADULT_TEETH;
    }
  };

  const teethConfig = getTeethConfig();

  const getToothEntries = (toothNumber) => {
    return chartEntries.filter((e) => String(e.tooth_number) === String(toothNumber));
  };

  const handleToothClick = (toothNumber) => {
    if (isCompleted) return;

    let newSelectedTeeth;
    if (selectedTeeth.includes(toothNumber)) {
      newSelectedTeeth = selectedTeeth.filter(t => t !== toothNumber);
    } else {
      newSelectedTeeth = [...selectedTeeth, toothNumber];
    }
    setSelectedTeeth(newSelectedTeeth);

    if (newSelectedTeeth.length > 0) {
      // Find conditions for each selected tooth
      const conditionsLists = newSelectedTeeth.map(tooth => 
        getToothEntries(tooth).map(e => e.condition)
      );
      
      // Find the intersection (conditions common to all selected teeth)
      const commonConditions = conditionsLists.reduce((acc, curr) => 
        acc.filter(c => curr.includes(c))
      );
      setSelectedConditions(commonConditions);

      // Check notes: if all selected teeth have the same note, show it. Otherwise show empty.
      const firstToothEntries = getToothEntries(newSelectedTeeth[0]);
      const firstNote = firstToothEntries[0]?.notes || "";
      const allHaveSameNote = newSelectedTeeth.every(tooth => {
        const entries = getToothEntries(tooth);
        const note = entries[0]?.notes || "";
        return note === firstNote;
      });
      setToothNotes(allHaveSameNote ? firstNote : "");
    } else {
      setSelectedConditions([]);
      setToothNotes("");
    }
  };

  return (
    <div className="space-y-6 w-full">
      {/* Dental Chart */}
      <div className="space-y-5 w-full">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="text-blue-600">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 22s8-4.5 8-12c0-4.418-3.582-8-8-8s-8 3.582-8 8c0 7.5 8 12 8 12z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M9 10h.01M15 10h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <h3 className="text-base font-semibold text-gray-900">Dental Chart</h3>
          </div>
          {!isCompleted && (
            <CustomSelect
              value={clinicalForm.dental_chart_type}
              onChange={(value) => setClinicalForm({ ...clinicalForm, dental_chart_type: value })}
              options={CHART_TYPES}
              className="w-[120px]"
            />
          )}
        </div>

        <div className="flex flex-col xl:flex-row gap-6 w-full">
          {/* Main Dental Chart Area */}
          <div className="flex-1 bg-white rounded-2xl border border-gray-100 p-8 space-y-8 min-w-0">
            {/* Upper Teeth Arch */}
            <div className="space-y-4 w-full">
              <div className="flex justify-between items-center text-sm font-semibold text-gray-400 uppercase tracking-widest px-2 select-none">
                <span>RIGHT</span>
                <span>UPPER JAW</span>
                <span>LEFT</span>
              </div>
              <div className="flex items-center justify-center gap-1.5 w-full">
                {(() => {
                  const rightPart = teethConfig.upperRight || [];
                  const leftPart = teethConfig.upperLeft || [];
                  const total = rightPart.length + leftPart.length;
                  return (
                    <>
                      {rightPart.map((tooth, index) => (
                        <ToothButton
                          key={tooth}
                          number={tooth}
                          entries={getToothEntries(tooth)}
                          onClick={() => handleToothClick(tooth)}
                          disabled={isCompleted}
                          chartType={clinicalForm.dental_chart_type}
                          position={{ index, total, isUpper: true }}
                          selected={selectedTeeth.includes(tooth)}
                        />
                      ))}
                      
                      {/* Vertical center dotted/dashed divider */}
                      <div className="h-28 border-r-2 border-dashed border-slate-200 mx-3 self-center shrink-0" />

                      {leftPart.map((tooth, index) => (
                        <ToothButton
                          key={tooth}
                          number={tooth}
                          entries={getToothEntries(tooth)}
                          onClick={() => handleToothClick(tooth)}
                          disabled={isCompleted}
                          chartType={clinicalForm.dental_chart_type}
                          position={{ index: index + rightPart.length, total, isUpper: true }}
                          selected={selectedTeeth.includes(tooth)}
                        />
                      ))}
                    </>
                  );
                })()}
              </div>
            </div>

            {/* Horizontal center dotted/dashed divider */}
            <div className="border-t-2 border-dashed border-slate-100 w-full my-2" />

            {/* Lower Teeth Arch */}
            <div className="space-y-4 w-full">
              <div className="flex items-center justify-center gap-1.5 w-full">
                {(() => {
                  const rightPart = [...(teethConfig.lowerRight || [])].reverse();
                  const leftPart = [...(teethConfig.lowerLeft || [])].reverse();
                  const total = rightPart.length + leftPart.length;
                  return (
                    <>
                      {rightPart.map((tooth, index) => (
                        <ToothButton
                          key={tooth}
                          number={tooth}
                          entries={getToothEntries(tooth)}
                          onClick={() => handleToothClick(tooth)}
                          disabled={isCompleted}
                          chartType={clinicalForm.dental_chart_type}
                          position={{ index, total, isUpper: false }}
                          selected={selectedTeeth.includes(tooth)}
                        />
                      ))}

                      {/* Vertical center dotted/dashed divider */}
                      <div className="h-28 border-r-2 border-dashed border-slate-200 mx-3 self-center shrink-0" />

                      {leftPart.map((tooth, index) => (
                        <ToothButton
                          key={tooth}
                          number={tooth}
                          entries={getToothEntries(tooth)}
                          onClick={() => handleToothClick(tooth)}
                          disabled={isCompleted}
                          chartType={clinicalForm.dental_chart_type}
                          position={{ index: index + rightPart.length, total, isUpper: false }}
                          selected={selectedTeeth.includes(tooth)}
                        />
                      ))}
                    </>
                  );
                })()}
              </div>
              <div className="flex justify-between items-center text-sm font-semibold text-gray-400 uppercase tracking-widest px-2 select-none">
                <span>RIGHT</span>
                <span>LOWER JAW</span>
                <span>LEFT</span>
              </div>
            </div>
          </div>

          {/* Right Panel: Legend / Conditions */}
          <div className="w-full xl:w-[320px] shrink-0 bg-white rounded-2xl border border-gray-100 flex flex-col h-[600px] overflow-hidden">
            <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
              <h4 className="font-semibold text-gray-900 text-sm">
                {selectedTeeth.length === 0
                  ? "Select Teeth"
                  : `Selected: ${selectedTeeth.join(", ")}`}
              </h4>
              {selectedTeeth.length > 0 && (
                <button
                  onClick={() => { setSelectedTeeth([]); setSelectedConditions([]); setToothNotes(""); }}
                  className="text-xs text-gray-400 hover:text-gray-600 font-medium"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-1 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-gray-200 [&::-webkit-scrollbar-thumb]:rounded-full">
              {[...DENTAL_CONDITIONS, ...customConditions].map((condition) => (
                <label key={condition.value} className={`flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-colors ${selectedConditions.includes(condition.value) ? 'bg-blue-50/50' : 'hover:bg-gray-50'}`}>
                  <input
                    type="checkbox"
                    className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500 cursor-pointer disabled:opacity-50"
                    checked={selectedConditions.includes(condition.value)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedConditions([...selectedConditions, condition.value]);
                      } else {
                        setSelectedConditions(selectedConditions.filter(c => c !== condition.value));
                        // If the entry is already saved in the database for any of the selected teeth, remove them
                        const matchingEntries = chartEntries.filter(
                          (entry) => selectedTeeth.includes(String(entry.tooth_number)) && entry.condition === condition.value
                        );
                        matchingEntries.forEach(entry => {
                          if (entry.id) {
                            onRemoveEntry(entry.id);
                          }
                        });
                      }
                    }}
                    disabled={isCompleted || selectedTeeth.length === 0}
                  />
                  <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: condition.color }} />
                  <span className="text-sm font-medium text-gray-700">{condition.label}</span>
                </label>
              ))}

              {/* Add Custom Condition Section */}
              {!isCompleted && (
                <div className="pt-2 border-t border-gray-100 mt-2">
                  {!showAddForm ? (
                    <button
                      onClick={() => setShowAddForm(true)}
                      className="flex items-center gap-2 px-3 py-2 w-full text-left text-sm font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50/50 rounded-xl transition-colors cursor-pointer"
                    >
                      <Plus size={16} />
                      Add Custom Condition
                    </button>
                  ) : (
                    <div className="p-3 bg-slate-50 rounded-xl space-y-3 border border-slate-100">
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-bold text-slate-500 uppercase">Condition Name</label>
                        <input
                          type="text"
                          value={newConditionName}
                          onChange={(e) => setNewConditionName(e.target.value)}
                          placeholder="e.g. Deep Cavity"
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
                        />
                      </div>
                      
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-bold text-slate-500 uppercase">Select Color</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={newConditionColor}
                            onChange={(e) => setNewConditionColor(e.target.value)}
                            className="w-8 h-8 rounded-lg cursor-pointer border-0 p-0 bg-transparent shrink-0"
                          />
                          <span className="text-xs text-slate-500 font-mono">{newConditionColor.toUpperCase()}</span>
                        </div>
                      </div>

                      <div className="flex gap-3 pt-2">
                        <button
                          onClick={() => {
                            setShowAddForm(false);
                            setNewConditionName("");
                            setNewConditionColor("#3B82F6");
                          }}
                          className="w-1/2 flex justify-center items-center px-5 py-2.5 h-auto text-sm font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => {
                            const trimmedName = newConditionName.trim();
                            if (!trimmedName) {
                              toast.error("Please enter a condition name");
                              return;
                            }
                            
                            const nameUpper = trimmedName.toUpperCase();
                            const allConditions = [...DENTAL_CONDITIONS, ...customConditions];
                            const exists = allConditions.some(
                              (c) => c.value.toUpperCase() === nameUpper || c.label.toUpperCase() === nameUpper
                            );
                            if (exists) {
                              toast.error("Condition already exists");
                              return;
                            }

                            const newCond = {
                              value: trimmedName,
                              label: trimmedName,
                              color: newConditionColor,
                            };
                            
                            setCustomConditions(prev => [...prev, newCond]);
                            
                            if (selectedTeeth.length > 0) {
                              setSelectedConditions(prev => [...prev, trimmedName]);
                            }

                            toast.success(`"${trimmedName}" added to options!`);
                            setNewConditionName("");
                            setShowAddForm(false);
                          }}
                          className="w-1/2 flex justify-center items-center px-5 py-2.5 h-auto text-sm font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-colors cursor-pointer shadow-lg shadow-blue-500/20"
                        >
                          Add
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="p-5 space-y-4 border-t border-gray-100 bg-gray-50/50">
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-700 uppercase">Notes</label>
                <input
                  type="text"
                  value={toothNotes}
                  onChange={(e) => setToothNotes(e.target.value)}
                  placeholder="Add notes..."
                  disabled={isCompleted || selectedTeeth.length === 0}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all disabled:bg-gray-50 disabled:text-gray-400"
                />
              </div>

              <Button
                onClick={onSaveTooth}
                disabled={savingChart || selectedTeeth.length === 0 || selectedConditions.length === 0}
                className="w-full bg-blue-600 font-bold hover:bg-blue-700 text-white rounded-xl cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed h-11"
              >
                {savingChart ? <Loader2 size={18} className="animate-spin" /> : "Save Selected"}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Clinical Notes */}
      <div className="space-y-4 w-full">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="text-blue-600">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M9 11l3 3L22 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <h3 className="text-base font-semibold text-gray-900">Clinical Notes</h3>
          </div>
          {!isCompleted && (
            <Button
              onClick={onSave}
              disabled={saving}
              className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-4 py-2 h-10 flex items-center gap-2 shadow-sm font-semibold text-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Save size={16} />
              )}
              Save Changes
            </Button>
          )}
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700">Chief Complaint</label>
              <textarea
                value={clinicalForm.chief_complaint}
                onChange={(e) => setClinicalForm({ ...clinicalForm, chief_complaint: e.target.value })}
                disabled={isCompleted}
                rows={3}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all resize-none disabled:bg-gray-50 disabled:text-gray-500"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700">Clinical Findings</label>
              <textarea
                value={clinicalForm.clinical_findings}
                onChange={(e) => setClinicalForm({ ...clinicalForm, clinical_findings: e.target.value })}
                disabled={isCompleted}
                rows={3}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all resize-none disabled:bg-gray-50 disabled:text-gray-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700">Diagnosis</label>
              <textarea
                value={clinicalForm.diagnosis}
                onChange={(e) => setClinicalForm({ ...clinicalForm, diagnosis: e.target.value })}
                disabled={isCompleted}
                rows={3}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all resize-none disabled:bg-gray-50 disabled:text-gray-500"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700">Advice</label>
              <textarea
                value={clinicalForm.advice}
                onChange={(e) => setClinicalForm({ ...clinicalForm, advice: e.target.value })}
                disabled={isCompleted}
                rows={3}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all resize-none disabled:bg-gray-50 disabled:text-gray-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700">Notes (Upper)</label>
              <input
                type="text"
                value={clinicalForm.notes_upper}
                onChange={(e) => setClinicalForm({ ...clinicalForm, notes_upper: e.target.value })}
                disabled={isCompleted}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all disabled:bg-gray-50 disabled:text-gray-500"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700">Notes (Lower)</label>
              <input
                type="text"
                value={clinicalForm.notes_lower}
                onChange={(e) => setClinicalForm({ ...clinicalForm, notes_lower: e.target.value })}
                disabled={isCompleted}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all disabled:bg-gray-50 disabled:text-gray-500"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700">Follow Up Date</label>
            {!isCompleted ? (
              <CustomDatePicker
                date={clinicalForm.follow_up_date}
                setDate={(val) => setClinicalForm({ ...clinicalForm, follow_up_date: val })}
                minDate={new Date().toISOString().split("T")[0]}
              />
            ) : (
              <div className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm bg-gray-50 text-gray-500">
                {clinicalForm.follow_up_date ? new Date(clinicalForm.follow_up_date).toLocaleDateString('en-GB') : 'Not set'}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Tooth Button Component
function ToothButton({ number, entries, onClick, disabled, chartType, position, selected }) {
  const hasEntries = entries.length > 0;
  const primaryCondition = entries[0];
  const meta = primaryCondition ? getConditionMeta(primaryCondition.condition) : null;
  // List of available tooth images from public folder
  const availableAdultTeeth = [
    "11", "12", "13", "14", "15", "16", "17", "18",
    "21", "22", "23", "24", "25", "26", "27", "28",
    "31", "32", "33", "34", "35", "36", "37", "38",
    "41", "42", "43", "44", "45", "46", "47", "48"
  ];
  const availablePediatricTeeth = [
    "51", "52", "53", "54", "55",
    "61", "62", "63", "64", "65",
    "71", "72", "73", "74", "75",
    "81", "82", "83", "84", "85"
  ];

  let toothImagePath = null;
  let hasImage = false;

  if (availableAdultTeeth.includes(String(number))) {
    toothImagePath = `/adult-tooth/adult-teeth_${number}.png`;
    hasImage = true;
  } else if (availablePediatricTeeth.includes(String(number))) {
    toothImagePath = `/pediatric/pediatric_${number}.png`;
    hasImage = true;
  }

  let imgStyle = {
    filter: 'drop-shadow(0px 2px 4px rgba(0,0,0,0.15))'
  };

  if (hasEntries && !selected) {
    const primaryColor = primaryCondition?.color || meta?.color;
    if (primaryColor) {
      imgStyle.filter = `drop-shadow(0px 0px 12px ${primaryColor})`;
    }
  }

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`relative flex flex-col items-center justify-center transition-all cursor-pointer ${disabled ? "cursor-not-allowed opacity-60" : ""} ${selected ? "scale-105 z-20" : "hover:scale-110 hover:-translate-y-1 z-10"}`}
    >
      {hasImage ? (
        <img
          src={toothImagePath}
          alt={`Tooth ${number}`}
          className={`w-24 h-28 object-contain transition-all duration-300 rounded-xl p-1.5 ${selected ? 'border-2 border-blue-500 bg-blue-50/50 shadow-sm' : 'border-2 border-transparent'}`}
          style={imgStyle}
        />
      ) : (
        <span className="text-3xl font-bold text-gray-900">{number}</span>
      )}

      <span className={`text-sm font-bold mt-1.5 transition-colors ${selected ? 'text-blue-600' : 'text-slate-700'}`}>
        {number}
      </span>

      {/* Condition dots */}
      <div className="flex items-center justify-center gap-1 mt-1 min-h-[8px]">
        {entries.map((entry, idx) => {
          if (idx >= 3) return null; // show max 3 dots
          const conditionMeta = getConditionMeta(entry.condition);
          if (!conditionMeta) return null;
          const dotColor = entry.color || conditionMeta.color;
          return (
            <div
              key={entry.id}
              className="w-2 h-2 rounded-full border border-white/50 shadow-sm"
              style={{ backgroundColor: dotColor }}
              title={conditionMeta.label}
            />
          );
        })}
        {entries.length > 3 && (
          <span className="text-[10px] font-bold text-gray-500 leading-none">+{entries.length - 3}</span>
        )}
      </div>
    </button>
  );
}

const TimingDropdown = ({ value, onChange, disabled }) => {
  const [isOpen, setIsOpen] = useState(false);
  const ref = React.useRef(null);
  const options = ["After Meal", "Before Meal", "Sublingual", "As Required"];

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setIsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative w-full" ref={ref}>
      <div
        className={`flex items-center justify-between w-full px-3 py-2.5 border rounded-xl cursor-pointer text-sm bg-white transition-all ${isOpen ? 'border-blue-500 ring-2 ring-blue-500/20 outline-none' : 'border-gray-200 hover:border-gray-300'
          } ${disabled ? 'opacity-50 cursor-not-allowed bg-gray-50' : ''}`}
        onClick={() => !disabled && setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-2 truncate">
          <Utensils size={14} className="text-gray-400 shrink-0" />
          <span className="truncate text-gray-700 font-medium">{value || "Select..."}</span>
        </div>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-gray-500 shrink-0 ml-1">
          <polyline points="6 9 12 15 18 9"></polyline>
        </svg>
      </div>

      {isOpen && !disabled && (
        <div className="absolute z-50 mt-1.5 min-w-[160px] w-[calc(100%+16px)] -ml-2 bg-white border border-gray-100 rounded-xl shadow-lg overflow-hidden py-1">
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
        </div>
      )}
    </div>
  );
};

// Documents Tab Component
function DocumentsTab({ documents, onAddDocument, onDeleteDocument, isCompleted }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-gray-900">Documents</h3>
        {!isCompleted && (
          <Button
            onClick={onAddDocument}
            className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-4 py-2 h-10 flex items-center gap-2 cursor-pointer font-bold"
          >
            <Plus size={16} />
            Add Document
          </Button>
        )}
      </div>

      {documents.length === 0 ? (
        <div className="text-center py-12">
          <FileUp size={40} className="text-gray-300 mx-auto mb-3" />
          <p className="font-semibold text-gray-800">No documents yet</p>
          <p className="text-gray-400 text-sm mt-1">
            Upload X-rays, photos, or other documents
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {documents.map((doc) => (
            <div key={doc.id} className="bg-white border border-gray-200 rounded-xl overflow-hidden group relative">
                {!isCompleted && (
                  <button 
                    onClick={() => onDeleteDocument(doc.id)} 
                    className="absolute z-10 right-2 top-2 bg-white/90 backdrop-blur-sm p-1.5 rounded-lg text-gray-500 hover:text-red-600 hover:bg-white shadow-sm transition-all cursor-pointer"
                    title="Delete document"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              {doc.file_type?.startsWith("image") || doc.file_url?.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                <div className="aspect-square bg-gray-100 relative">
                  <img
                    src={doc.file_url}
                    alt={doc.file_name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100">
                    <a
                      href={doc.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg"
                    >
                      <FileText size={20} className="text-gray-700" />
                    </a>
                  </div>
                </div>
              ) : (
                <div className="aspect-square bg-gray-100 flex items-center justify-center">
                  <FileText size={40} className="text-gray-400" />
                </div>
              )}
              <div className="p-3">
                <p className="text-sm font-semibold text-gray-900 truncate">
                  {doc.file_name}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {doc.file_type}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
