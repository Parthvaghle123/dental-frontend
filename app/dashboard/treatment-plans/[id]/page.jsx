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
  CalendarDays,
  Check,
  Stethoscope,
  Banknote,
  Clock,
  Activity,
  FileText,
  PlayCircle,
  Building2,
  MoreVertical,
  Pencil,
  Trash2,
  Settings,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import BookAppointmentDialog from "@/components/appointments/book-appointment-dialog";
import MultiSelectTeethDropdown from "@/components/treatment-plans/multi-select-teeth-dropdown";

const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount || 0);
};

const formatDate = (dateString) => {
  if (!dateString) return "N/A";
  const d = new Date(dateString);
  return d.toLocaleDateString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

export default function TreatmentPlanDetailPage() {
  const params = useParams();
  const router = useRouter();
  const planId = params.id;

  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [consultationTeeth, setConsultationTeeth] = useState([]);
  const [consultationTeethDetails, setConsultationTeethDetails] = useState([]);
  const [procedures, setProcedures] = useState([]);

  const [showAddPhase, setShowAddPhase] = useState(false);
  const [showMarkDone, setShowMarkDone] = useState(false);
  const [selectedPhase, setSelectedPhase] = useState(null);

  const [showEditPhase, setShowEditPhase] = useState(false);
  const [selectedPhaseForEdit, setSelectedPhaseForEdit] = useState(null);

  const [showDeletePhase, setShowDeletePhase] = useState(false);
  const [selectedPhaseForDelete, setSelectedPhaseForDelete] = useState(null);
  const [isDeletingPhase, setIsDeletingPhase] = useState(false);

  const [openPhaseMenuId, setOpenPhaseMenuId] = useState(null);
  const [openPlanMenu, setOpenPlanMenu] = useState(false);

  const [showEditPlan, setShowEditPlan] = useState(false);
  const [showChangeStatus, setShowChangeStatus] = useState(false);

  const [showBookAppointmentModal, setShowBookAppointmentModal] = useState(false);
  const [selectedPhaseForBooking, setSelectedPhaseForBooking] = useState(null);

  const fetchPlan = async (skipCache = true) => {
    try {
      if (!skipCache) setLoading(true);
      const res = await apiFetch(`/treatment-plans/${planId}`, { skipCache });
      if (res.ok) {
        const data = await res.json();
        const planData = data.data || data;
        setPlan(planData);
        if (typeof window !== 'undefined') {
          const planTitle = planData.title || "Treatment Plan";
          sessionStorage.setItem(`breadcrumb_${planData.id}`, planTitle);
          window.dispatchEvent(new CustomEvent('breadcrumb-update', {
            detail: { segment: planData.id, label: planTitle }
          }));
        }

        // Fetch consultation details to get selected teeth
        try {
          const invRes = await apiFetch(`/invoices?treatment_plan_id=${planId}`, { skipCache });
          if (invRes.ok) {
            const invData = await invRes.json();
            const invoicesList = invData.invoices || invData.data?.invoices || [];
            // Find an invoice that has a consultation_id
            const invoiceWithCons = invoicesList.find(inv => inv.consultation_id);
            if (invoiceWithCons) {
              const consId = invoiceWithCons.consultation_id;
              const consRes = await apiFetch(`/consultations/${consId}`, { skipCache });
              if (consRes.ok) {
                const consData = await consRes.json();
                const consultation = consData.data || consData;
                const entries = Array.isArray(consultation.dental_chart) ? consultation.dental_chart : [];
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
              }
            } else {
              // Fallback: Check consultations of this patient
              const patientId = planData.patient?.id;
              if (patientId) {
                const consRes = await apiFetch(`/consultations?patient_id=${patientId}`, { skipCache });
                if (consRes.ok) {
                  const consListData = await consRes.json();
                  const consultations = consListData.items || consListData.data?.items || [];
                  if (consultations.length > 0) {
                    const recentConsId = consultations[0].id;
                    const consDetailRes = await apiFetch(`/consultations/${recentConsId}`, { skipCache });
                    if (consDetailRes.ok) {
                      const consDetailData = await consDetailRes.json();
                      const consultation = consDetailData.data || consDetailData;
                      const entries = Array.isArray(consultation.dental_chart) ? consultation.dental_chart : [];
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
                    }
                  }
                }
              }
            }
          }
        } catch (e) {
          console.error("Failed to fetch consultation teeth:", e);
        }
      } else {
        throw new Error("Failed to load treatment plan");
      }
      return res.fromCache;
    } catch (err) {
      console.error(err);
      setError("Failed to load treatment plan details");
      return false;
    } finally {
      if (!skipCache) setLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;
    if (planId) {
      fetchPlan(false).then((c) => {
        if (c && isMounted) fetchPlan(true);
      });
    }
    return () => { isMounted = false; };
  }, [planId]);

  useEffect(() => {
    let isMounted = true;
    const fetchProcedures = async (skipCache = false) => {
      try {
        const res = await apiFetch("/catalog?is_active=true", { skipCache });
        if (res.ok) {
          const data = await res.json();
          if (isMounted) setProcedures(data.data?.records || (Array.isArray(data.data) ? data.data : []));
        }
        return res.fromCache;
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

    return () => { isMounted = false; };
  }, []);

  const handleDeletePhase = async () => {
    if (!selectedPhaseForDelete) return;
    setIsDeletingPhase(true);
    try {
      const res = await apiFetch(`/treatment-plans/${planId}/phases/${selectedPhaseForDelete.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        toast.success("Phase deleted successfully");
        setShowDeletePhase(false);
        fetchPlan();
      } else {
        const errData = await res.json().catch(() => null);
        toast.error(errData?.message || "Failed to delete phase");
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete phase");
    } finally {
      setIsDeletingPhase(false);
    }
  };

  if (loading && !plan) {
    return (
      <div className="p-6 min-h-[calc(100vh-80px)] bg-slate-50/50 font-sans">
        {/* Skeleton Header */}
        <div className="mb-8 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-5">
            <div className="w-12 h-12 shrink-0 rounded-2xl bg-slate-200 animate-pulse" />
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className="h-8 w-48 bg-slate-200 rounded-lg animate-pulse" />
                <div className="h-6 w-20 bg-slate-200 rounded-full animate-pulse" />
              </div>
              <div className="flex items-center gap-3">
                <div className="h-6 w-32 bg-slate-200 rounded-lg animate-pulse" />
                <div className="h-2 w-2 rounded-full bg-slate-200 animate-pulse" />
                <div className="h-6 w-32 bg-slate-200 rounded-lg animate-pulse" />
                <div className="h-2 w-2 rounded-full bg-slate-200 animate-pulse" />
                <div className="h-6 w-32 bg-slate-200 rounded-lg animate-pulse" />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
          {/* Left Column (Summary & Progress) */}
          <div className="xl:col-span-4 space-y-6">
            <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-9 h-9 rounded-xl bg-slate-200 animate-pulse" />
                <div className="h-6 w-32 bg-slate-200 rounded-lg animate-pulse" />
              </div>
              <div className="flex justify-between items-center"><div className="h-5 w-20 bg-slate-200 rounded animate-pulse" /><div className="h-5 w-16 bg-slate-200 rounded animate-pulse" /></div>
              <div className="flex justify-between items-center"><div className="h-5 w-20 bg-slate-200 rounded animate-pulse" /><div className="h-5 w-16 bg-slate-200 rounded animate-pulse" /></div>
              <div className="mt-6 mb-4 h-16 bg-slate-200 rounded-2xl animate-pulse" />
              <div className="h-12 bg-slate-200 rounded-xl animate-pulse" />
              <div className="h-12 bg-slate-200 rounded-xl animate-pulse" />
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="h-6 w-40 bg-slate-200 rounded-lg animate-pulse" />
                <div className="h-6 w-16 bg-slate-200 rounded-full animate-pulse" />
              </div>
              <div className="h-2.5 w-full bg-slate-200 rounded-full animate-pulse" />
              <div className="flex justify-end"><div className="h-4 w-20 bg-slate-200 rounded animate-pulse" /></div>
            </div>

            <div className="h-16 w-full bg-slate-200 rounded-2xl animate-pulse" />
          </div>

          {/* Right Column (Phases) */}
          <div className="xl:col-span-8">
            <div className="bg-white rounded-3xl border border-slate-200 p-6 min-h-[500px]">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-slate-200 animate-pulse" />
                  <div className="h-6 w-40 bg-slate-200 rounded-lg animate-pulse" />
                </div>
                <div className="h-8 w-24 bg-slate-200 rounded-full animate-pulse" />
              </div>

              <div className="space-y-6">
                {[1, 2].map((i) => (
                  <div key={i} className="border border-slate-100 rounded-2xl p-5 shadow-sm space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-slate-200 animate-pulse" />
                        <div className="h-6 w-32 bg-slate-200 rounded-lg animate-pulse" />
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-24 bg-slate-200 rounded-lg animate-pulse" />
                        <div className="h-9 w-28 bg-slate-200 rounded-lg animate-pulse" />
                      </div>
                    </div>
                    <div className="h-16 bg-slate-50 rounded-xl animate-pulse" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !plan) {
    return (
      <div className="p-6 min-h-[calc(100vh-80px)] bg-slate-50/50 flex items-center justify-center">
        <div className="max-w-md w-full text-center py-12 px-6 bg-white rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/40">
          <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-5">
            <ShieldAlert size={40} />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 mb-2">Error</h2>
          <p className="text-slate-500 text-base mb-8">{error}</p>
          <Button onClick={fetchPlan} className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl h-12 px-8 font-bold text-base shadow-lg shadow-blue-500/20">
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  const isCompleted = plan.status === "COMPLETED";
  const completedPhasesCount = plan.phases?.filter((p) => p.status === "COMPLETED").length || 0;
  const totalPhasesCount = plan.phases?.length || 1;
  const progressPercent = Math.round((completedPhasesCount / totalPhasesCount) * 100) || 0;

  return (
    <div className="p-6 min-h-[calc(100vh-80px)] bg-slate-50/50 font-sans">
      <div className="animate-fade-in-up" style={{ animationFillMode: 'both', animationDelay: '0ms' }}>
      {/* Header */}
      <div className="mb-8 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 relative">
        {/* Subtle background decoration */}
        <div className="absolute inset-0 overflow-hidden rounded-3xl pointer-events-none">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-50/50 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        </div>

        <div className="flex items-center gap-5 relative z-10">
          <button
            onClick={() => router.push(`/dashboard/patients/${plan.patient?.id || ""}`)}
            className="w-12 h-12 shrink-0 rounded-2xl border border-slate-100 bg-slate-50 flex items-center justify-center text-slate-600 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-100 transition-all cursor-pointer shadow-sm hover:shadow-md"
          >
            <ArrowLeft size={22} />
          </button>

          <div>
            <div className="flex flex-wrap items-center gap-3 mb-2">
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                {plan.title || "Treatment Plan"}
              </h1>
              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border shadow-sm ${isCompleted
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-blue-50 text-blue-700 border-blue-200"
                }`}>
                {isCompleted ? <CheckCircle2 size={14} /> : <PlayCircle size={14} />}
                {plan.status === "ACTIVE" ? "ACTIVE" : plan.status}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 text-sm font-medium">
              <div className="flex items-center gap-2 px-2.5 py-1 bg-slate-100 rounded-lg text-slate-700 border border-slate-200/60">
                <div className="w-5 h-5 rounded-full bg-slate-800 text-white flex items-center justify-center text-[10px] font-bold">
                  {plan.patient?.first_name?.charAt(0)}{plan.patient?.last_name?.charAt(0)}
                </div>
                <span>{plan.patient?.first_name} {plan.patient?.last_name}</span>
              </div>

              <span className="text-slate-300 font-bold">•</span>

              <div className="flex items-center gap-1.5 text-slate-500">
                <Building2 size={14} className="text-slate-400" />
                <span>{plan.branch?.name || "Parth Dental Clinic"}</span>
              </div>

              <span className="text-slate-300 font-bold">•</span>

              <div className="flex items-center gap-1.5 text-slate-500">
                <Stethoscope size={14} className="text-slate-400" />
                <span>Dr. {plan.created_by?.first_name} {plan.created_by?.last_name}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="absolute top-6 right-6 z-20">
          <button
            onClick={() => setOpenPlanMenu(!openPlanMenu)}
            className="p-2 hover:bg-slate-100 rounded-xl text-slate-400 transition-colors cursor-pointer flex items-center justify-center w-10 h-10 border border-slate-100 shadow-sm bg-white"
          >
            <MoreVertical size={20} />
          </button>
          <AnimatePresence>
            {openPlanMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setOpenPlanMenu(false)} />
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 5 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 5 }}
                  className="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl shadow-xl border border-slate-100 py-1.5 z-50 overflow-hidden"
                >
                  <button
                    onClick={() => { setOpenPlanMenu(false); setShowEditPlan(true); }}
                    className="w-full px-4 py-2.5 text-left text-[14px] font-medium text-slate-700 hover:bg-slate-50 hover:text-blue-600 flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <Pencil size={16} /> Edit Plan Details
                  </button>
                  <button
                    onClick={() => { setOpenPlanMenu(false); setShowChangeStatus(true); }}
                    className="w-full px-4 py-2.5 text-left text-[14px] font-medium text-slate-700 hover:bg-slate-50 hover:text-blue-600 flex items-center gap-2.5 transition-colors border-t border-slate-100 cursor-pointer"
                  >
                    <Settings size={16} /> Change Status
                  </button>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        {/* Cost Summary Column */}
        <div className="xl:col-span-4 space-y-6">
          {/* Cost Summary Card */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center border border-purple-100">
                <Banknote size={18} />
              </div>
              <h3 className="font-extrabold text-slate-900 text-lg">Cost Summary</h3>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-slate-600 font-semibold text-sm">Total Cost</span>
                <span className="font-bold text-slate-900">{formatCurrency(plan.total_cost)}</span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-slate-600 font-semibold text-sm">Discount</span>
                <span className="font-bold text-red-500 bg-red-50 px-2.5 py-0.5 rounded-full text-xs">
                  -{formatCurrency(plan.discount)}
                </span>
              </div>

              <div className="mt-6 mb-4">
                <div className="bg-[#4F46E5] text-white p-4 rounded-2xl shadow-md flex justify-between items-center">
                  <span className="font-bold">Final Cost</span>
                  <span className="font-extrabold text-2xl tracking-tight">{formatCurrency(plan.final_cost || plan.payment_summary?.final_cost)}</span>
                </div>
              </div>

              <div className="pt-2 space-y-3">
                <div className="flex justify-between items-center text-sm px-4 py-3 border border-emerald-100 bg-emerald-50/50 rounded-xl">
                  <span className="text-emerald-600 font-semibold flex items-center gap-2"><CheckCircle2 size={16} /> Paid So Far</span>
                  <span className="font-bold text-emerald-600 text-base">{formatCurrency(plan.payment_summary?.paid_so_far)}</span>
                </div>
                <div className="flex justify-between items-center text-sm px-4 py-3 border border-orange-100 bg-orange-50/50 rounded-xl">
                  <span className="text-orange-600 font-semibold flex items-center gap-2"><Clock size={16} /> Pending</span>
                  <span className="font-bold text-orange-600 text-base">{formatCurrency(plan.payment_summary?.remaining)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Treatment Progress Card */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="font-extrabold text-slate-900 text-lg">Treatment Progress</span>
              <span className="text-blue-600 font-bold bg-blue-50 px-3 py-1 rounded-full text-xs">{completedPhasesCount}/{totalPhasesCount} done</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2.5 mb-2 overflow-hidden">
              <div
                className="bg-blue-600 h-2.5 rounded-full transition-all duration-1000 ease-out"
                style={{ width: `${progressPercent}%` }}
              ></div>
            </div>
            <p className="text-xs font-bold text-slate-500 text-right">{progressPercent}% Completed</p>
          </div>

          {!isCompleted && (
            <Button
              onClick={() => setShowAddPhase(true)}
              className="w-full bg-[#1D4ED8] hover:bg-blue-700 text-white rounded-2xl py-7 h-auto flex items-center justify-center gap-2 font-bold text-base cursor-pointer transition-all active:scale-[0.98]"
            >
              <div className="w-5 h-5 rounded-full border border-white/40 flex items-center justify-center text-white text-xs">
                <Plus size={14} strokeWidth={3} />
              </div>
              Add New Phase
            </Button>
          )}
        </div>

        {/* Phases Column */}
        <div className="xl:col-span-8">
          <div className="bg-white rounded-3xl border border-slate-200 h-full p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100">
                  <Stethoscope size={18} />
                </div>
                <h3 className="font-extrabold text-slate-900 text-lg">Treatment Phases</h3>
              </div>
              <span className="text-xs font-bold text-blue-700 bg-blue-50 px-3 py-1.5 rounded-full">
                {plan.phases?.length || 0} Phases
              </span>
            </div>

            <div className="space-y-4">
              {(!plan.phases || plan.phases.length === 0) ? (
                <div className="text-center py-16 text-slate-500 bg-white rounded-2xl border border-slate-200">
                  <div className="w-20 h-20 bg-slate-50 text-slate-300 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Stethoscope size={40} />
                  </div>
                  <p className="font-semibold text-slate-700 text-lg mb-1">No phases added yet</p>
                  <p className="text-sm text-slate-500">Click "Add New Phase" to start building this treatment plan.</p>
                </div>
              ) : (
                plan.phases.map((phase, idx) => (
                  <div
                    key={phase.id || idx}
                    className={`relative rounded-2xl border border-slate-200 p-5 ${phase.status === "COMPLETED" ? "bg-slate-50/50 opacity-80" : "bg-white"
                      }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                      <div className="flex items-center gap-4">
                        <span className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-sm font-bold">
                          {phase.phase_number || idx + 1}
                        </span>
                        <h4 className={`font-extrabold text-lg ${phase.status === "COMPLETED" ? "text-slate-500 line-through" : "text-slate-900"}`}>
                          {phase.title}
                        </h4>
                      </div>

                      <div className="flex items-center gap-3">
                        {phase.status === "COMPLETED" ? (
                          <div className="text-right text-xs text-slate-500">
                            <span className="inline-flex items-center gap-1.5 font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-100">
                              <CheckCircle2 size={14} /> Completed
                            </span>
                          </div>
                        ) : (
                          <>
                            {phase.appointment_id ? (
                              <div className="text-right text-xs text-slate-500">
                                <span className="inline-flex items-center gap-1.5 font-bold text-blue-700 bg-blue-50 px-3 py-1.5 rounded-full border border-blue-200 shadow-sm">
                                  <CalendarDays size={14} /> Appt Booked
                                </span>
                              </div>
                            ) : (
                              <Button
                                variant="outline"
                                className="text-sm h-9 bg-white border-blue-200 text-blue-600 hover:bg-blue-50 font-bold rounded-lg px-4"
                                onClick={() => { setSelectedPhaseForBooking(phase); setShowBookAppointmentModal(true); }}
                              >
                                <CalendarDays size={16} className="mr-1.5" />
                                Book Appt
                              </Button>
                            )}
                            <Button
                              className="text-sm h-9 bg-[#10B981] hover:bg-emerald-600 text-white font-bold rounded-lg px-4"
                              onClick={() => { setSelectedPhase(phase); setShowMarkDone(true); }}
                            >
                              <CheckCircle2 size={16} className="mr-1.5" />
                              Mark Done
                            </Button>
                          </>
                        )}
                        <div className="relative ml-2">
                          <button
                            onClick={() => setOpenPhaseMenuId(openPhaseMenuId === phase.id ? null : phase.id)}
                            className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 transition-colors h-9 w-9 flex items-center justify-center cursor-pointer"
                          >
                            <MoreVertical size={18} />
                          </button>
                          <AnimatePresence>
                            {openPhaseMenuId === phase.id && (
                              <>
                                <div className="fixed inset-0 z-40" onClick={() => setOpenPhaseMenuId(null)} />
                                <motion.div
                                  initial={{ opacity: 0, scale: 0.95, y: 5 }}
                                  animate={{ opacity: 1, scale: 1, y: 0 }}
                                  exit={{ opacity: 0, scale: 0.95, y: 5 }}
                                  className="absolute right-0 top-full mt-1 w-36 bg-white rounded-xl shadow-xl border border-slate-100 py-1.5 z-50 overflow-hidden"
                                >
                                  <button
                                    onClick={() => { setOpenPhaseMenuId(null); setSelectedPhaseForEdit(phase); setShowEditPhase(true); }}
                                    className="w-full px-4 py-2 text-left text-[14px] font-medium text-slate-700 hover:bg-slate-50 hover:text-blue-600 flex items-center gap-2.5 transition-colors cursor-pointer"
                                  >
                                    <Pencil size={15} /> Edit
                                  </button>
                                  <button
                                    onClick={() => { setOpenPhaseMenuId(null); setSelectedPhaseForDelete(phase); setShowDeletePhase(true); }}
                                    className="w-full px-4 py-2 text-left text-[14px] font-medium text-red-600 hover:bg-red-50 flex items-center gap-2.5 transition-colors border-t border-slate-100 cursor-pointer"
                                  >
                                    <Trash2 size={15} /> Delete
                                  </button>
                                </motion.div>
                              </>
                            )}
                          </AnimatePresence>
                        </div>
                      </div>
                    </div>

                    {/* Inner Grey Box */}
                    <div className="bg-[#F8FAFC] border border-slate-100 rounded-xl p-4 ml-0 sm:ml-12 grid grid-cols-2 gap-4">
                      <div className="flex flex-col">
                        <span className="text-slate-400 font-bold text-[10px] uppercase tracking-widest mb-1">TOOTH NOS</span>
                        <span className="font-bold text-slate-800 text-base">{phase.tooth_numbers || "N/A"}</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-slate-400 font-bold text-[10px] uppercase tracking-widest mb-1">COST</span>
                        <span className="font-extrabold text-blue-600 text-base">
                          {formatCurrency(Number(phase.cost) * (phase.quantity || 1))}
                          {phase.quantity > 1 && (
                            <span className="text-xs text-slate-400 font-semibold block sm:inline sm:ml-1">
                              ({formatCurrency(phase.cost)} × {phase.quantity})
                            </span>
                          )}
                        </span>
                      </div>

                      {phase.procedure_name && (
                        <div className="flex flex-col col-span-2 mt-1">
                          <span className="text-slate-400 font-bold text-[10px] uppercase tracking-widest mb-1">PROCEDURE</span>
                          <span className="font-bold text-slate-800 text-sm">{phase.procedure_name}</span>
                        </div>
                      )}

                      {phase.doctor_notes && (
                        <div className="col-span-2 mt-2 pt-3 border-t border-slate-200/60">
                          <span className="text-slate-400 font-bold text-[10px] uppercase tracking-widest mb-1 block">DOCTOR NOTES</span>
                          <p className="text-sm text-slate-600">{phase.doctor_notes}</p>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
      </div>

      {/* Add Phase Modal */}
      <AnimatePresence>
        {showAddPhase && (
          <AddPhaseDialog
            planId={planId}
            consultationTeeth={consultationTeeth}
            consultationTeethDetails={consultationTeethDetails}
            existingPhases={plan?.phases || []}
            procedures={procedures}
            onClose={() => setShowAddPhase(false)}
            onSuccess={() => { setShowAddPhase(false); fetchPlan(); }}
          />
        )}
      </AnimatePresence>

      {/* Mark Done Modal */}
      <AnimatePresence>
        {showMarkDone && selectedPhase && (
          <MarkDoneDialog
            planId={planId}
            phase={selectedPhase}
            onClose={() => setShowMarkDone(false)}
            onSuccess={() => { setShowMarkDone(false); fetchPlan(); }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showBookAppointmentModal && selectedPhaseForBooking && (
          <BookAppointmentDialog
            isOpen={showBookAppointmentModal}
            onClose={() => {
              setShowBookAppointmentModal(false);
              setSelectedPhaseForBooking(null);
            }}
            prefilledPatientId={plan?.patient?.id}
            prefilledTreatmentPlanId={plan?.id}
            prefilledPhaseId={selectedPhaseForBooking?.id}
            onSuccess={() => {
              fetchPlan();
            }}
          />
        )}
      </AnimatePresence>

      {/* Delete Phase Confirmation */}
      {showDeletePhase && selectedPhaseForDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 animate-in fade-in duration-200">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden"
          >
            <div className="p-6">
              <h3 className="font-bold text-slate-900 text-[22px] mb-2 leading-tight">Delete Phase?</h3>
              <p className="text-[15px] text-slate-500 leading-relaxed">
                Are you sure you want to delete <strong>{selectedPhaseForDelete.title}</strong>? This action cannot be undone.
              </p>
            </div>
            <div className="p-5 border-t border-slate-50 bg-white flex justify-end gap-3">
              <button
                disabled={isDeletingPhase}
                onClick={() => setShowDeletePhase(false)}
                className="px-6 py-2.5 border border-slate-200 bg-white text-slate-700 font-bold text-[15px] rounded-xl hover:bg-slate-50 transition-colors shadow-sm disabled:opacity-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                disabled={isDeletingPhase}
                onClick={handleDeletePhase}
                className="px-6 py-2.5 bg-[#e60000] text-white font-bold text-[15px] rounded-xl hover:bg-red-700 transition-colors shadow-sm border border-transparent disabled:opacity-70 flex items-center justify-center min-w-[120px] cursor-pointer"
              >
                {isDeletingPhase ? "Deleting..." : "Delete"}
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Edit Phase Modal */}
      <AnimatePresence>
        {showEditPhase && selectedPhaseForEdit && (
          <EditPhaseDialog
            planId={planId}
            phase={selectedPhaseForEdit}
            consultationTeeth={consultationTeeth}
            consultationTeethDetails={consultationTeethDetails}
            existingPhases={plan?.phases || []}
            procedures={procedures}
            onClose={() => setShowEditPhase(false)}
            onSuccess={() => { setShowEditPhase(false); fetchPlan(); }}
          />
        )}
      </AnimatePresence>

      {/* Edit Plan Modal */}
      <AnimatePresence>
        {showEditPlan && (
          <EditPlanDialog
            plan={plan}
            onClose={() => setShowEditPlan(false)}
            onSuccess={() => { setShowEditPlan(false); fetchPlan(); }}
          />
        )}
      </AnimatePresence>

      {/* Change Status Modal */}
      <AnimatePresence>
        {showChangeStatus && (
          <ChangeStatusDialog
            plan={plan}
            onClose={() => setShowChangeStatus(false)}
            onSuccess={() => { setShowChangeStatus(false); fetchPlan(); }}
          />
        )}
      </AnimatePresence>

    </div>
  );
}

// Quick inline dialog components to avoid multiple file hopping, using same framer-motion style
function AddPhaseDialog({ planId, consultationTeeth = [], consultationTeethDetails = [], existingPhases = [], procedures = [], onClose, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    procedure_id: "",
    tooth_numbers: "",
    separate_cost: false,
    quantity: 1,
    cost: "",
    discount: 0,
    doctor_notes: "",
  });

  const selectProcedure = (proc) => {
    setFormData(prev => ({
      ...prev,
      title: proc.name,
      cost: proc.default_cost,
      procedure_id: proc.id
    }));
  };

  useEffect(() => {
    const teethCount = formData.tooth_numbers ? formData.tooth_numbers.split(',').map(t => t.trim()).filter(Boolean).length : 0;
    const newQty = (formData.separate_cost && teethCount > 0) ? teethCount : 1;
    if (formData.quantity !== newQty) {
      setFormData(prev => ({ ...prev, quantity: newQty }));
    }
  }, [formData.tooth_numbers, formData.separate_cost]);

  const availableTeethForThisPhase = consultationTeeth;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...formData,
        quantity: Number(formData.quantity) || 1,
        cost: Number(formData.cost) || 0,
        discount: Number(formData.discount) || 0,
      };

      if (!payload.procedure_id) delete payload.procedure_id;
      if (!payload.doctor_notes) delete payload.doctor_notes;

      const res = await apiFetch(`/treatment-plans/${planId}/phases`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        toast.success("Phase added successfully");
        onSuccess();
      } else {
        const errData = await res.json().catch(() => null);
        toast.error(errData?.message || "Failed to add phase");
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to add phase");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="absolute inset-0 bg-slate-900/40"
        onClick={onClose}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50 rounded-t-2xl shrink-0">
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0 border border-blue-200/50">
              <Plus size={20} />
            </div>
            Add Treatment Phase
          </h3>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-200 hover:text-slate-700 transition-colors cursor-pointer">
            <X size={18} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto custom-scrollbar">
          <form id="add-phase-form" onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">Treatment Name <span className="text-red-500">*</span></label>
              <div className="relative group">
                <input
                  required
                  type="text"
                  placeholder="e.g., Root Canal Treatment"
                  value={formData.title}
                  onChange={(e) => {
                    const val = e.target.value;
                    setFormData(prev => {
                      const updated = { ...prev, title: val };
                      const proc = procedures.find(p => p.name?.toLowerCase() === val.toLowerCase());
                      if (proc) {
                        updated.cost = proc.default_cost;
                        updated.procedure_id = proc.id;
                      } else {
                        updated.procedure_id = "";
                      }
                      return updated;
                    });
                  }}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/20 focus-visible:border-blue-500 focus-visible:ring-offset-0 transition-all bg-slate-50/50 focus-visible:bg-white shadow-sm font-medium text-slate-700"
                />

                <div className="absolute z-50 w-full mt-1.5 bg-white border border-slate-200 rounded-xl shadow-lg hidden group-focus-within:block max-h-60 overflow-y-auto p-1.5">
                  {procedures.filter(p => p.name?.toLowerCase().includes((formData.title || "").toLowerCase())).length > 0 ? (
                    procedures.filter(p => p.name?.toLowerCase().includes((formData.title || "").toLowerCase())).map(p => (
                      <div
                        key={p.id}
                        className="px-3 py-2.5 hover:bg-blue-50 hover:text-blue-700 rounded-lg cursor-pointer text-sm text-slate-700 font-medium transition-colors flex justify-between items-center"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          selectProcedure(p);
                          document.activeElement?.blur();
                        }}
                      >
                        <span>{p.name}</span>
                        <span className="text-slate-400 text-xs font-semibold">₹{p.default_cost}</span>
                      </div>
                    ))
                  ) : (
                    <div className="px-3 py-2 text-sm text-slate-500 italic">No treatments found.</div>
                  )}
                  <div className="border-t border-slate-100 my-1"></div>
                  <div
                    className="px-3 py-2 text-blue-600 hover:bg-blue-50 rounded-lg cursor-pointer text-sm font-semibold flex items-center gap-2 transition-colors"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      window.location.href = '/dashboard/settings/catalog';
                    }}
                  >
                    <Plus size={14} />
                    Add New Treatment
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">Tooth Numbers</label>
              <MultiSelectTeethDropdown
                selectedTeeth={formData.tooth_numbers ? formData.tooth_numbers.split(',').map(t => t.trim()).filter(Boolean) : []}
                availableTeeth={availableTeethForThisPhase}
                teethDetails={consultationTeethDetails}
                separateCost={formData.separate_cost}
                onSeparateCostChange={(val) => setFormData({ ...formData, separate_cost: val })}
                onChange={(newTeeth) => setFormData({ ...formData, tooth_numbers: newTeeth.join(', ') })}
                placeholder="Select teeth..."
              />
              {formData.cost && formData.tooth_numbers && formData.quantity > 1 && (
                <div className="mt-2.5 px-4 py-2.5 bg-blue-50/70 border border-blue-100 rounded-xl flex items-center justify-between text-blue-700">
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-600/90">Total Phase Cost</span>
                  <span className="text-sm font-extrabold flex items-center gap-1.5">
                    ₹{Number(formData.cost) * formData.quantity}
                    <span className="text-xs font-semibold text-blue-500/80 normal-case">
                      (₹{formData.cost} × {formData.quantity} Teeth)
                    </span>
                  </span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">Cost (₹) <span className="text-red-500">*</span></label>
                <input
                  required
                  type="number"
                  min="0"
                  placeholder="0.00"
                  value={formData.cost}
                  onChange={(e) => setFormData({ ...formData, cost: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/20 focus-visible:border-blue-500 focus-visible:ring-offset-0 transition-all bg-slate-50/50 focus-visible:bg-white shadow-sm font-medium text-slate-700"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">Discount (₹)</label>
                <input
                  type="number"
                  min="0"
                  placeholder="0.00"
                  value={formData.discount}
                  onChange={(e) => setFormData({ ...formData, discount: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/20 focus-visible:border-blue-500 focus-visible:ring-offset-0 transition-all bg-slate-50/50 focus-visible:bg-white shadow-sm font-medium text-slate-700"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">Doctor Notes</label>
              <textarea
                placeholder="Optional notes for the doctor..."
                rows={3}
                value={formData.doctor_notes}
                onChange={(e) => setFormData({ ...formData, doctor_notes: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/20 focus-visible:border-blue-500 focus-visible:ring-offset-0 transition-all bg-slate-50/50 focus-visible:bg-white shadow-sm resize-none font-medium text-slate-700"
              />
            </div>
          </form>
        </div>
        <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-end gap-3 bg-slate-50/50 rounded-b-2xl shrink-0">
          <Button type="button" onClick={onClose} variant="outline" className="h-11 px-6 rounded-xl font-bold bg-white text-slate-700 border-slate-200 hover:bg-slate-50 cursor-pointer">
            Cancel
          </Button>
          <Button type="submit" form="add-phase-form" disabled={loading} className="h-11 px-8 rounded-xl font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20 cursor-pointer">
            {loading ? <span className="flex items-center gap-2"><Loader2 size={18} className="animate-spin" /> Saving...</span> : <span className="flex items-center gap-2"><Plus size={18} /> Save Phase</span>}
          </Button>
        </div>
      </motion.div>
    </div>
  );
}

function MarkDoneDialog({ planId, phase, onClose, onSuccess }) {
  const [loading, setLoading] = useState(false);

  const handleMarkDone = async () => {
    setLoading(true);
    try {
      const res = await apiFetch(`/treatment-plans/${planId}/phases/${phase.id}/complete`, {
        method: "PATCH",
      });

      if (res.ok) {
        toast.success("Phase marked as completed!");
        onSuccess();
      } else {
        const errData = await res.json().catch(() => null);
        toast.error(errData?.message || "Failed to complete phase");
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to complete phase");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 animate-in fade-in duration-200">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden"
      >
        <div className="p-6">
          <h3 className="font-bold text-slate-900 text-[22px] mb-2 leading-tight">Mark Phase as Done?</h3>
          <p className="text-[15px] text-slate-500 leading-relaxed">
            Are you sure you want to mark <strong>{phase.title}</strong> as completed? This action cannot be undone.
          </p>
        </div>
        <div className="p-5 border-t border-slate-50 bg-white flex justify-end gap-3">
          <button
            disabled={loading}
            onClick={onClose}
            className="px-6 py-2.5 border border-slate-200 bg-white text-slate-700 font-bold text-[15px] rounded-xl hover:bg-slate-50 transition-colors shadow-sm disabled:opacity-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            disabled={loading}
            onClick={handleMarkDone}
            className="px-6 py-2.5 bg-green-600 text-white font-bold text-[15px] rounded-xl hover:bg-green-700 transition-colors shadow-sm border border-transparent disabled:opacity-70 flex items-center justify-center min-w-[120px] cursor-pointer"
          >
            {loading ? "Completing..." : "Yes, Complete It"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function EditPhaseDialog({ planId, phase, consultationTeeth = [], consultationTeethDetails = [], existingPhases = [], procedures = [], onClose, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const initialTeethCount = phase.tooth_numbers ? phase.tooth_numbers.split(',').map(t => t.trim()).filter(Boolean).length : 0;
  const [formData, setFormData] = useState({
    title: phase.title || "",
    procedure_id: phase.procedure_id || "",
    procedure_name: phase.procedure_name || "",
    tooth_numbers: phase.tooth_numbers || "",
    separate_cost: phase.quantity > 1 && phase.quantity === initialTeethCount,
    quantity: phase.quantity || 1,
    cost: phase.cost || "",
    doctor_notes: phase.doctor_notes || "",
  });

  const selectProcedure = (proc) => {
    setFormData(prev => ({
      ...prev,
      title: proc.name,
      cost: proc.default_cost,
      procedure_id: proc.id,
      procedure_name: proc.name
    }));
  };

  useEffect(() => {
    const teethCount = formData.tooth_numbers ? formData.tooth_numbers.split(',').map(t => t.trim()).filter(Boolean).length : 0;
    const newQty = (formData.separate_cost && teethCount > 0) ? teethCount : 1;
    if (formData.quantity !== newQty) {
      setFormData(prev => ({ ...prev, quantity: newQty }));
    }
  }, [formData.tooth_numbers, formData.separate_cost]);

  const availableTeethForThisPhase = consultationTeeth;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...formData,
        cost: Number(formData.cost) || 0,
      };

      delete payload.procedure_name;

      const res = await apiFetch(`/treatment-plans/${planId}/phases/${phase.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        toast.success("Phase updated successfully");
        onSuccess();
      } else {
        const errData = await res.json().catch(() => null);
        toast.error(errData?.message || "Failed to update phase");
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to update phase");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="absolute inset-0 bg-slate-900/40"
        onClick={onClose}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg flex flex-col max-h-[90vh]"
      >
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50 rounded-t-2xl shrink-0">
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0 border border-blue-200/50">
              <Pencil size={20} />
            </div>
            Edit Treatment Phase
          </h3>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-200 hover:text-slate-700 transition-colors cursor-pointer">
            <X size={18} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto custom-scrollbar">
          <form id="edit-phase-form" onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">Phase Title <span className="text-red-500">*</span></label>
              <div className="relative group">
                <input
                  required
                  type="text"
                  placeholder="e.g., Phase 2: RCT Tooth 11"
                  value={formData.title}
                  onChange={(e) => {
                    const val = e.target.value;
                    setFormData(prev => {
                      const updated = { ...prev, title: val };
                      const proc = procedures.find(p => p.name?.toLowerCase() === val.toLowerCase());
                      if (proc) {
                        updated.cost = proc.default_cost;
                        updated.procedure_id = proc.id;
                        updated.procedure_name = proc.name;
                      } else {
                        updated.procedure_id = "";
                      }
                      return updated;
                    });
                  }}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/20 focus-visible:border-blue-500 focus-visible:ring-offset-0 transition-all bg-slate-50/50 focus-visible:bg-white shadow-sm font-medium text-slate-700"
                />

                <div className="absolute z-50 w-full mt-1.5 bg-white border border-slate-200 rounded-xl shadow-lg hidden group-focus-within:block max-h-60 overflow-y-auto p-1.5">
                  {procedures.filter(p => p.name?.toLowerCase().includes((formData.title || "").toLowerCase())).length > 0 ? (
                    procedures.filter(p => p.name?.toLowerCase().includes((formData.title || "").toLowerCase())).map(p => (
                      <div
                        key={p.id}
                        className="px-3 py-2.5 hover:bg-blue-50 hover:text-blue-700 rounded-lg cursor-pointer text-sm text-slate-700 font-medium transition-colors flex justify-between items-center"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          selectProcedure(p);
                          document.activeElement?.blur();
                        }}
                      >
                        <span>{p.name}</span>
                        <span className="text-slate-400 text-xs font-semibold">₹{p.default_cost}</span>
                      </div>
                    ))
                  ) : (
                    <div className="px-3 py-2 text-sm text-slate-500 italic">No treatments found.</div>
                  )}
                  <div className="border-t border-slate-100 my-1"></div>
                  <div
                    className="px-3 py-2 text-blue-600 hover:bg-blue-50 rounded-lg cursor-pointer text-sm font-semibold flex items-center gap-2 transition-colors"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      window.location.href = '/dashboard/settings/catalog';
                    }}
                  >
                    <Plus size={14} />
                    Add New Treatment
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">Tooth Numbers</label>
              <MultiSelectTeethDropdown
                selectedTeeth={formData.tooth_numbers ? formData.tooth_numbers.split(',').map(t => t.trim()).filter(Boolean) : []}
                availableTeeth={availableTeethForThisPhase}
                teethDetails={consultationTeethDetails}
                separateCost={formData.separate_cost}
                onSeparateCostChange={(val) => setFormData({ ...formData, separate_cost: val })}
                onChange={(newTeeth) => setFormData({ ...formData, tooth_numbers: newTeeth.join(', ') })}
                placeholder="Select teeth..."
              />
              {formData.cost && formData.tooth_numbers && formData.quantity > 1 && (
                <div className="mt-2.5 px-4 py-2.5 bg-blue-50/70 border border-blue-100 rounded-xl flex items-center justify-between text-blue-700">
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-600/90">Total Phase Cost</span>
                  <span className="text-sm font-extrabold flex items-center gap-1.5">
                    ₹{Number(formData.cost) * formData.quantity}
                    <span className="text-xs font-semibold text-blue-500/80 normal-case">
                      (₹{formData.cost} × {formData.quantity} Teeth)
                    </span>
                  </span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5 col-span-2 sm:col-span-1">
                <label className="text-sm font-semibold text-slate-700">Procedure Name</label>
                <input
                  type="text"
                  placeholder="e.g., Root Canal Treatment"
                  value={formData.procedure_name}
                  onChange={(e) => setFormData({ ...formData, procedure_name: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/20 focus-visible:border-blue-500 focus-visible:ring-offset-0 transition-all bg-slate-50/50 focus-visible:bg-white shadow-sm font-medium text-slate-700"
                />
              </div>
              <div className="space-y-1.5 col-span-2 sm:col-span-1">
                <label className="text-sm font-semibold text-slate-700">Cost (₹) <span className="text-red-500">*</span></label>
                <input
                  required
                  type="number"
                  min="0"
                  placeholder="0.00"
                  value={formData.cost}
                  onChange={(e) => setFormData({ ...formData, cost: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/20 focus-visible:border-blue-500 focus-visible:ring-offset-0 transition-all bg-slate-50/50 focus-visible:bg-white shadow-sm font-medium text-slate-700"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">Doctor Notes</label>
              <textarea
                placeholder="Optional notes for the doctor..."
                rows={3}
                value={formData.doctor_notes}
                onChange={(e) => setFormData({ ...formData, doctor_notes: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/20 focus-visible:border-blue-500 focus-visible:ring-offset-0 transition-all bg-slate-50/50 focus-visible:bg-white shadow-sm resize-none font-medium text-slate-700"
              />
            </div>
          </form>
        </div>
        <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-end gap-3 bg-slate-50/50 rounded-b-2xl shrink-0">
          <Button type="button" onClick={onClose} variant="outline" className="h-11 px-6 rounded-xl font-bold bg-white text-slate-700 border-slate-200 hover:bg-slate-50 cursor-pointer">
            Cancel
          </Button>
          <Button type="submit" form="edit-phase-form" disabled={loading} className="h-11 px-8 rounded-xl font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20 cursor-pointer">
            {loading ? <span className="flex items-center gap-2"><Loader2 size={18} className="animate-spin" /> Saving...</span> : <span className="flex items-center gap-2"><Check size={18} /> Update Phase</span>}
          </Button>
        </div>
      </motion.div>
    </div>
  );
}

function EditPlanDialog({ plan, onClose, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: plan.title || "",
    total_cost: plan.total_cost || 0,
    discount: plan.discount || 0,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        title: formData.title,
        total_cost: Number(formData.total_cost) || 0,
        discount: Number(formData.discount) || 0,
      };

      const res = await apiFetch(`/treatment-plans/${plan.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        toast.success("Treatment plan updated successfully");
        onSuccess();
      } else {
        const errData = await res.json().catch(() => null);
        toast.error(errData?.message || "Failed to update treatment plan");
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to update treatment plan");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="absolute inset-0 bg-slate-900/40"
        onClick={onClose}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg flex flex-col"
      >
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50 rounded-t-2xl shrink-0">
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0 border border-blue-200/50">
              <Pencil size={20} />
            </div>
            Edit Plan Details
          </h3>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-200 hover:text-slate-700 transition-colors cursor-pointer">
            <X size={18} />
          </button>
        </div>

        <div className="p-6">
          <form id="edit-plan-form" onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">Plan Title <span className="text-red-500">*</span></label>
              <input
                required
                type="text"
                placeholder="e.g., Full Mouth Rehabilitation"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/20 focus-visible:border-blue-500 focus-visible:ring-offset-0 transition-all bg-slate-50/50 focus-visible:bg-white shadow-sm font-medium text-slate-700"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">Total Cost (₹)</label>
                <input
                  type="number"
                  min="0"
                  placeholder="0.00"
                  value={formData.total_cost}
                  onChange={(e) => setFormData({ ...formData, total_cost: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/20 focus-visible:border-blue-500 focus-visible:ring-offset-0 transition-all bg-slate-50/50 focus-visible:bg-white shadow-sm font-medium text-slate-700"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">Discount (₹)</label>
                <input
                  type="number"
                  min="0"
                  placeholder="0.00"
                  value={formData.discount}
                  onChange={(e) => setFormData({ ...formData, discount: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/20 focus-visible:border-blue-500 focus-visible:ring-offset-0 transition-all bg-slate-50/50 focus-visible:bg-white shadow-sm font-medium text-slate-700"
                />
              </div>
            </div>
          </form>
        </div>
        <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-end gap-3 bg-slate-50/50 rounded-b-2xl shrink-0">
          <Button type="button" onClick={onClose} variant="outline" className="h-11 px-6 rounded-xl font-bold bg-white text-slate-700 border-slate-200 hover:bg-slate-50 cursor-pointer">
            Cancel
          </Button>
          <Button type="submit" form="edit-plan-form" disabled={loading} className="h-11 px-8 rounded-xl font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20 cursor-pointer">
            {loading ? <span className="flex items-center gap-2"><Loader2 size={18} className="animate-spin" /> Saving...</span> : <span className="flex items-center gap-2"><Check size={18} /> Update Plan</span>}
          </Button>
        </div>
      </motion.div>
    </div>
  );
}

function ChangeStatusDialog({ plan, onClose, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(plan.status || "ACTIVE");

  const handleUpdateStatus = async () => {
    setLoading(true);
    try {
      const res = await apiFetch(`/treatment-plans/${plan.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (res.ok) {
        toast.success("Treatment plan status updated!");
        onSuccess();
      } else {
        const errData = await res.json().catch(() => null);
        toast.error(errData?.message || "Failed to update status");
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to update status");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 animate-in fade-in duration-200">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden"
      >
        <div className="p-6">
          <h3 className="font-bold text-slate-900 text-[22px] mb-4 leading-tight">Change Plan Status</h3>
          <div className="space-y-3">
            {['ACTIVE', 'COMPLETED', 'CANCELLED'].map((s) => (
              <div
                key={s}
                onClick={() => setStatus(s)}
                className={`p-3 border rounded-xl flex items-center justify-between cursor-pointer transition-colors ${status === s ? 'border-blue-500 bg-blue-50' : 'border-slate-200 hover:bg-slate-50'}`}
              >
                <span className="font-semibold text-slate-700">{s}</span>
                {status === s && <CheckCircle2 size={18} className="text-blue-600" />}
              </div>
            ))}
          </div>
        </div>
        <div className="p-5 border-t border-slate-50 bg-white flex justify-end gap-3">
          <button
            disabled={loading}
            onClick={onClose}
            className="px-6 py-2.5 border border-slate-200 bg-white text-slate-700 font-bold text-[15px] rounded-xl hover:bg-slate-50 transition-colors shadow-sm disabled:opacity-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            disabled={loading}
            onClick={handleUpdateStatus}
            className="px-6 py-2.5 bg-blue-600 text-white font-bold text-[15px] rounded-xl hover:bg-blue-700 transition-colors shadow-sm border border-transparent disabled:opacity-70 flex items-center justify-center min-w-[120px] cursor-pointer"
          >
            {loading ? "Updating..." : "Update Status"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
