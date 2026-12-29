"use client";

import React, { useState, useEffect, useRef } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  User,
  Phone,
  MapPin,
  Calendar,
  Plus,
  Edit3,
  FileText,
  CheckCircle2,
  Clock,
  Stethoscope,
  Activity,
  CreditCard,
  MoreHorizontal,
  MoreVertical,
  Loader2,
  ShieldAlert,
  ChevronLeft,
  ChevronRight,

  X,
  Wallet,
  ChevronsUpDown,
  Building2,
  Receipt,
  Pill
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { apiFetch, globalApiCache } from "@/lib/api";
import { formatIndianPhone } from "@/lib/utils";
import { formatDate, formatTime, formatCurrency, formatDoctorName } from "@/lib/consultation-constants";
import { shareAppointmentOnWhatsApp } from "@/lib/appointment-utils";
import CreateTreatmentPlanDialog from "@/components/treatment-plans/create-plan-dialog";
import BookAppointmentDialog from "@/components/appointments/book-appointment-dialog";
import EditPatientDialog from "@/components/patients/edit-patient-dialog";
import CreateInvoiceDialog from "@/components/invoices/create-invoice-dialog";
import { CustomDatePicker } from "@/components/ui/custom-date-picker";
import MedicalHistoryTab from "@/components/patients/tabs/medical-history-tab";
import PrescriptionsTab from "@/components/patients/tabs/prescriptions-tab";
import Cookies from "js-cookie";

const getPaginationGroup = (currentPage, totalPages) => {
  if (totalPages <= 5) return Array.from({ length: totalPages }, (_, i) => i + 1);
  if (currentPage <= 3) return [1, 2, 3, 4, '...', totalPages];
  if (currentPage >= totalPages - 2) return [1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
  return [1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages];
};

const PaginationControls = ({ currentPage, totalPages, totalItems, itemsPerPage, onPageChange }) => {
  const startItem = totalItems === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  return (
    <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between bg-white rounded-b-xl">
      <span className="text-sm text-slate-500">
        Showing <span className="font-medium text-slate-900">{startItem}</span> to <span className="font-medium text-slate-900">{endItem}</span> of <span className="font-medium text-slate-900">{totalItems}</span> entries
      </span>

      {totalPages > 1 && (
        <div className="flex items-center gap-2">
          <button
            onClick={() => onPageChange(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            className="p-1.5 rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-1">
            {getPaginationGroup(currentPage, totalPages).map((item, index) => {
              if (item === '...') {
                return <span key={`ellipsis-${index}`} className="px-1 text-slate-400">...</span>;
              }
              return (
                <button
                  key={item}
                  onClick={() => onPageChange(item)}
                  className={`h-8 w-8 rounded-md text-sm font-medium transition-colors cursor-pointer ${currentPage === item ? 'bg-blue-600 text-white border-blue-600' : 'border border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                >
                  {item}
                </button>
              );
            })}
          </div>

          <button
            onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
            className="p-1.5 rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
};

// Tab items
const TABS = [
  { id: "consultations", label: "Consultations", icon: Stethoscope },
  { id: "treatment-plans", label: "Treatment Plans", icon: Activity },
  { id: "prescriptions", label: "Prescriptions", icon: Pill },
  { id: "appointments", label: "Appointments", icon: Calendar },
  { id: "invoices", label: "Invoices", icon: CreditCard },
  { id: "medical-history", label: "Medical History", icon: ShieldAlert },
];

const CustomSelect = ({ value, onChange, options, icon: Icon, className = "", footerAction = null }) => {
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
        className="flex items-center justify-between w-full min-h-[46px] px-4 py-2 border border-slate-200 rounded-xl text-sm bg-slate-50/50 cursor-pointer focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500 focus-within:bg-white transition-all hover:bg-slate-50 shadow-sm"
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
            <div className="max-h-60 flex flex-col overflow-hidden">
              <div className="overflow-y-auto p-1.5 scrollbar-thin scrollbar-thumb-slate-200 flex-1">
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
              {footerAction && (
                <div className="border-t border-slate-100 p-1.5 shrink-0 bg-slate-50">
                  {typeof footerAction === 'function' ? footerAction(() => setIsOpen(false)) : footerAction}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default function PatientHubPage() {
  const params = useParams();
  const router = useRouter();
  const patientId = params.id;
  const createType = useSearchParams().get("create");
  const isReadOnly = typeof window !== "undefined" && Cookies.get("is_read_only") === "true";

  const [patient, setPatient] = useState({});

  useEffect(() => {
    try {
      const cached = globalApiCache.get(`/patients/${patientId}`);
      if (cached) {
        const parsed = JSON.parse(cached.body);
        setPatient(parsed.data || parsed);
      }
    } catch (e) {
      console.error("Error loading initial patient cache:", e);
    }
  }, [patientId]);
  const [balance, setBalance] = useState({ billed: 0, paid: 0, pending: 0 });
  const [activeTab, setActiveTab] = useState("consultations");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Tab data states
  const [consultations, setConsultations] = useState([]);
  const [treatmentPlans, setTreatmentPlans] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [medicalConditions, setMedicalConditions] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);

  // New consultation & Treatment Plan modals
  const [showNewConsultationModal, setShowNewConsultationModal] = useState(false);
  const [showCreateTreatmentPlanModal, setShowCreateTreatmentPlanModal] = useState(false);
  const [showBookAppointmentModal, setShowBookAppointmentModal] = useState(false);
  const [showCreateInvoiceModal, setShowCreateInvoiceModal] = useState(false);
  const [showEditPatientModal, setShowEditPatientModal] = useState(false);
  const [openNewPrescription, setOpenNewPrescription] = useState(false);
  const [activeBranchId, setActiveBranchId] = useState(() => (typeof window !== 'undefined' ? localStorage.getItem('active_branch_id') || '' : ''));

  // Form states for new consultation
  const [branches, setBranches] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [consultationForm, setConsultationForm] = useState({
    branch_id: "",
    doctor_id: "",
    consultation_date: new Date().toISOString().split("T")[0],
    chief_complaint: "",
    dental_chart_type: "ADULT",
  });
  const [creatingConsultation, setCreatingConsultation] = useState(false);
  const [deletingConsultationId, setDeletingConsultationId] = useState(null);
  const [isDeletingConsultation, setIsDeletingConsultation] = useState(false);
  const [updatingConsultationId, setUpdatingConsultationId] = useState(null);
  const [deletingTreatmentPlanId, setDeletingTreatmentPlanId] = useState(null);
  const [isDeletingTreatmentPlan, setIsDeletingTreatmentPlan] = useState(false);
  const [deletingAppointmentId, setDeletingAppointmentId] = useState(null);
  const [isDeletingAppointment, setIsDeletingAppointment] = useState(false);
  const [viewingAppointment, setViewingAppointment] = useState(null);
  const [deletingInvoiceId, setDeletingInvoiceId] = useState(null);
  const [isDeletingInvoice, setIsDeletingInvoice] = useState(false);

  // Info Modal states
  const [infoRecord, setInfoRecord] = useState(null);
  const [infoType, setInfoType] = useState(null);
  const [infoLoading, setInfoLoading] = useState(false);

  const handleInfoClick = async (type, item) => {
    setInfoType(type);
    setInfoRecord(item);
    setInfoLoading(true);
    try {
      let endpoint = "";
      if (type === "consultation") endpoint = `/consultations/${item.id}`;
      else if (type === "treatment-plan") endpoint = `/treatment-plans/${item.id}`;
      else if (type === "appointment") endpoint = `/appointments/${item.id}`;
      else if (type === "invoice") endpoint = `/invoices/${item.id}`;

      const res = await apiFetch(endpoint, { skipCache: true });
      if (res.ok) {
        const body = await res.json();
        const responseData = body.data || body;
        setInfoRecord(responseData);
      } else {
        throw new Error("Failed to fetch info details");
      }
    } catch (err) {
      console.error(`Error fetching ${type} info:`, err);
    } finally {
      setInfoLoading(false);
    }
  };

  // Listen to branch change events from sidebar / header in real time
  useEffect(() => {
    const handleBranchChanged = () => {
      if (typeof window !== "undefined") {
        const storedId = localStorage.getItem("active_branch_id") || "";
        setActiveBranchId(storedId);

        // Update consultation form branch to the new active branch
        if (storedId && storedId !== "all") {
          setConsultationForm(prev => ({
            ...prev,
            branch_id: storedId,
            doctor_id: ""
          }));
        } else if (branches.length > 0) {
          const patientBranchId = patient?.branch_id || patient?.registration_branch_id || patient?.registration_branch?.id;
          const defaultBranch = (patientBranchId && branches.find(b => b.id === patientBranchId))
            ? patientBranchId
            : branches[0]?.id || "";
          setConsultationForm(prev => ({
            ...prev,
            branch_id: defaultBranch,
            doctor_id: ""
          }));
        }

        // Dynamically reload all tab data for this patient with fresh content
        loadAllData(true);
      }
    };

    window.addEventListener("branchChanged", handleBranchChanged);
    return () => {
      window.removeEventListener("branchChanged", handleBranchChanged);
    };
  }, [branches, patient]);

  // Open the form requested by the "New ..." buttons on the record list pages
  useEffect(() => {
    // The forms take their default branch from the patient, so wait for it
    if (!createType || !patient?.id) return;
    const timer = setTimeout(() => {
      // Drop the parameter so a refresh or Back does not open the form again
      window.history.replaceState(null, "", window.location.pathname);
      if (isReadOnly) return;
      if (createType === "consultation") {
        setActiveTab("consultations");
        setShowNewConsultationModal(true);
      } else if (createType === "treatment-plan") {
        setActiveTab("treatment-plans");
        setShowCreateTreatmentPlanModal(true);
      } else if (createType === "invoice") {
        setActiveTab("invoices");
        setShowCreateInvoiceModal(true);
      } else if (createType === "prescription") {
        setActiveTab("prescriptions");
        setOpenNewPrescription(true);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [createType, patient?.id, isReadOnly]);

  // Sync consultationForm.branch_id when consultation modal opens
  useEffect(() => {
    if (showNewConsultationModal && branches.length > 0) {
      const storedId = (typeof window !== 'undefined' ? localStorage.getItem('active_branch_id') : null) || activeBranchId;
      const patientBranchId = patient?.branch_id || patient?.registration_branch_id || patient?.registration_branch?.id;
      const defaultBranch = (storedId && storedId !== "all" && branches.find(b => b.id === storedId))
        ? storedId
        : (patientBranchId && branches.find(b => b.id === patientBranchId) ? patientBranchId : branches[0]?.id || "");
      
      setConsultationForm(prev => ({
        ...prev,
        branch_id: defaultBranch
      }));
    }
  }, [showNewConsultationModal, branches, patient, activeBranchId]);

  // Automatically adjust selected doctor when the branch changes to ensure only doctors of the selected branch are selected
  useEffect(() => {
    if (consultationForm.branch_id && consultationForm.branch_id !== "all" && doctors.length > 0) {
      const filtered = doctors.filter(d => 
        d.branches && d.branches.some(b => b.id === consultationForm.branch_id)
      );
      if (!consultationForm.doctor_id || !filtered.some(d => d.id === consultationForm.doctor_id)) {
        setConsultationForm(prev => ({ ...prev, doctor_id: filtered[0]?.id || "" }));
      }
    }
  }, [consultationForm.branch_id, doctors]);

  // Load initial data
  const fetchPatient = async (skipCache = false) => {
    try {
      const res = await apiFetch(`/patients/${patientId}`, { skipCache });
      if (res.ok) {
        const data = await res.json();
        const patientData = data.data || data;
        setPatient(patientData);
        if (typeof window !== 'undefined') {
          const patientName = `${patientData.first_name} ${patientData.last_name}`;
          sessionStorage.setItem(`breadcrumb_${patientData.id}`, patientName);
          window.dispatchEvent(new CustomEvent('breadcrumb-update', {
            detail: { segment: patientData.id, label: patientName }
          }));
        }
      } else {
        throw new Error("Failed to load patient");
      }
      return res.fromCache;
    } catch (err) {
      console.error(err);
      setError("Failed to load patient details");
      return false;
    }
  };

  const fetchBalance = async () => {
    // We now calculate balance in fetchInvoices to ensure it's always in sync
  };

  const fetchConsultations = async (skipCache = false) => {
    try {
      const res = await apiFetch(`/consultations?patient_id=${patientId}`, { skipCache });
      if (res.ok) {
        const data = await res.json();
        setConsultations(data.data?.data || data.data?.items || (Array.isArray(data.data) ? data.data : []));
      } else {
        setConsultations([]);
      }
      return res.fromCache;
    } catch (err) {
      console.error(err);
      setConsultations([]);
      return false;
    }
  };

  const handleConsultationStatusChange = async ({ id, is_completed: isCompleted }) => {
    setUpdatingConsultationId(id);
    try {
      if (!isCompleted) {
        // Same rule as the consultation page: an empty consultation can't be completed
        const detailRes = await apiFetch(`/consultations/${id}`, { skipCache: true });
        if (!detailRes.ok) throw new Error("Failed to load consultation");
        const { data: detail } = await detailRes.json();
        const hasNotes = ["chief_complaint", "clinical_findings", "diagnosis", "advice", "notes_upper", "notes_lower"]
          .some((field) => detail[field]?.trim());
        if (!hasNotes && !detail.dental_chart?.length) {
          toast.error("Clinical notes or chart entries are required.");
          return;
        }
      }

      const res = await apiFetch(`/consultations/${id}/${isCompleted ? "reopen" : "complete"}`, { method: "PATCH" });
      if (res.ok) {
        toast.success(isCompleted ? "Consultation reopened!" : "Consultation completed!");
        globalApiCache.invalidate(`/consultations/${id}`);
        await fetchConsultations(true);
      } else {
        const errData = await res.json().catch(() => null);
        toast.error(errData?.message || "Failed to update consultation status.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to update consultation status.");
    } finally {
      setUpdatingConsultationId(null);
    }
  };

  const handleDeleteConsultation = async (consultationId) => {
    setIsDeletingConsultation(true);
    try {
      const res = await apiFetch(`/consultations/${consultationId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        toast.success("Consultation permanently deleted.");
        setDeletingConsultationId(null);
        globalApiCache.invalidate("consultations");
        globalApiCache.invalidate("treatment-plans");
        globalApiCache.invalidate("appointments");
        globalApiCache.invalidate("invoices");
        globalApiCache.invalidate("prescriptions");
        await Promise.all([
          fetchConsultations(true),
          fetchTreatmentPlans(true),
          fetchAppointments(true),
          fetchInvoices(true),
          fetchPrescriptions(true),
        ]);
      } else {
        const errData = await res.json().catch(() => null);
        toast.error(errData?.message || "Failed to delete consultation.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete consultation.");
    } finally {
      setIsDeletingConsultation(false);
    }
  };

  const fetchTreatmentPlans = async (skipCache = false) => {
    try {
      const res = await apiFetch(`/treatment-plans?patient_id=${patientId}`, { skipCache });
      if (res.ok) {
        const data = await res.json();
        setTreatmentPlans(data.data?.data || data.data?.items || (Array.isArray(data.data) ? data.data : []));
      } else {
        setTreatmentPlans([]);
      }
      return res.fromCache;
    } catch (err) {
      console.error(err);
      setTreatmentPlans([]);
      return false;
    }
  };

  const handleDeleteTreatmentPlan = async (planId) => {
    setIsDeletingTreatmentPlan(true);
    try {
      const res = await apiFetch(`/treatment-plans/${planId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        toast.success("Treatment plan deleted successfully.");
        setDeletingTreatmentPlanId(null);
        globalApiCache.invalidate("appointments");
        globalApiCache.invalidate("invoices");
        globalApiCache.invalidate("treatment-plans");
        globalApiCache.invalidate("prescriptions");
        await Promise.all([
          fetchTreatmentPlans(true),
          fetchAppointments(true),
          fetchInvoices(true),
          fetchPrescriptions(true),
        ]);
      } else {
        const errData = await res.json().catch(() => null);
        toast.error(errData?.message || "Failed to delete treatment plan.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete treatment plan.");
    } finally {
      setIsDeletingTreatmentPlan(false);
    }
  };

  const fetchAppointments = async (skipCache = false) => {
    try {
      const res = await apiFetch(`/appointments?patient_id=${patientId}`, { skipCache });
      if (res.ok) {
        const data = await res.json();
        setAppointments(data.data?.data || data.data?.items || (Array.isArray(data.data) ? data.data : []));
      } else {
        setAppointments([]);
      }
      return res.fromCache;
    } catch (err) {
      console.error(err);
      setAppointments([]);
      return false;
    }
  };

  const handleDeleteAppointment = async (appointmentId) => {
    setIsDeletingAppointment(true);
    try {
      const res = await apiFetch(`/appointments/${appointmentId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        toast.success("Appointment deleted successfully.");
        setDeletingAppointmentId(null);
        await fetchAppointments(true);
      } else {
        const errData = await res.json().catch(() => null);
        toast.error(errData?.message || "Failed to delete appointment.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete appointment.");
    } finally {
      setIsDeletingAppointment(false);
    }
  };

  const fetchPrescriptions = async (skipCache = false) => {
    try {
      const res = await apiFetch(`/prescriptions?patient_id=${patientId}`, { skipCache });
      if (res.ok) {
        const data = await res.json();
        setPrescriptions(data.data?.data || data.data?.items || (Array.isArray(data.data) ? data.data : []));
      } else {
        setPrescriptions([]);
      }
      return res.fromCache;
    } catch (err) {
      console.error(err);
      setPrescriptions([]);
      return false;
    }
  };

  const fetchInvoices = async (skipCache = false) => {
    try {
      // First attempt: fetch with patient_id filter
      let res = await apiFetch(`/invoices?patient_id=${patientId}`, { skipCache });

      // If it fails (e.g. 500 error because backend doesn't support the query param), fallback to fetching all
      if (!res.ok) {
        console.warn("Fetching invoices with patient_id failed, falling back to fetch all");
        res = await apiFetch(`/invoices`, { skipCache });
      }

      if (res.ok) {
        const data = await res.json();

        // Extremely robust array extraction
        let fetchedInvoices = [];
        if (Array.isArray(data)) fetchedInvoices = data;
        else if (Array.isArray(data.data)) fetchedInvoices = data.data;
        else if (Array.isArray(data.items)) fetchedInvoices = data.items;
        else if (Array.isArray(data.invoices)) fetchedInvoices = data.invoices;
        else if (data.data && Array.isArray(data.data.items)) fetchedInvoices = data.data.items;
        else if (data.data && Array.isArray(data.data.data)) fetchedInvoices = data.data.data;
        else if (data.data && Array.isArray(data.data.invoices)) fetchedInvoices = data.data.invoices;

        // Extremely robust filtering
        fetchedInvoices = fetchedInvoices.filter(inv => {
          const id = inv.patient_id || inv.patientId || inv.patient?.id || (inv.patient && inv.patient._id) || (typeof inv.patient === 'string' ? inv.patient : null);
          // Also check if backend successfully filtered it, we might not need to filter if it matches exactly
          return !id || String(id) === String(patientId);
        });

        setInvoices(fetchedInvoices);

        // Calculate balances
        let billed = 0;
        let paid = 0;
        let pending = 0;
        fetchedInvoices.forEach(inv => {
          if (inv.status !== 'CANCELLED') {
            billed += Number(inv.total) || 0;
            paid += Number(inv.paid_amount) || 0;
            pending += Number(inv.pending_amount) || 0;
          }
        });
        setBalance({ billed, paid, pending });
      } else {
        setInvoices([]);
        setBalance({ billed: 0, paid: 0, pending: 0 });
      }
      return res.fromCache;
    } catch (err) {
      console.error("fetchInvoices error:", err);
      setInvoices([]);
      setBalance({ billed: 0, paid: 0, pending: 0 });
      return false;
    }
  };

  const handleDeleteInvoice = async (invoiceId) => {
    setIsDeletingInvoice(true);
    try {
      const res = await apiFetch(`/invoices/${invoiceId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        toast.success("Invoice deleted successfully.");
        setDeletingInvoiceId(null);
        await fetchInvoices(true);
        await fetchPatient(true);
      } else {
        const errData = await res.json().catch(() => null);
        toast.error(errData?.message || "Failed to delete invoice.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete invoice.");
    } finally {
      setIsDeletingInvoice(false);
    }
  };

  const fetchBranchesAndDoctors = async (skipCache = false) => {
    try {
      const [branchesRes, doctorsRes] = await Promise.all([
        apiFetch("/branches", { skipCache }),
        apiFetch("/staff?role=DOCTOR&is_active=true", { skipCache }),
      ]);
      if (branchesRes.ok) {
        const branchesData = await branchesRes.json();
        const branchList = branchesData.data || branchesData || [];
        setBranches(branchList);

        if (branchList.length > 0) {
          const storedId = typeof window !== 'undefined' ? localStorage.getItem('active_branch_id') : null;
          const defaultBranch = storedId && branchList.find(b => b.id === storedId) ? storedId : branchList[0].id;
          setConsultationForm(prev => ({ ...prev, branch_id: defaultBranch }));
        }
      }
      if (doctorsRes.ok) {
        const doctorsData = await doctorsRes.json();
        setDoctors(doctorsData.data || doctorsData || []);
      }
      return branchesRes.fromCache && doctorsRes.fromCache;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const fetchMedicalConditions = async (skipCache = false) => {
    try {
      if (skipCache) {
        globalApiCache.invalidate(`/patients/${patientId}/medical-conditions`);
      }
      const res = await apiFetch(`/patients/${patientId}/medical-conditions`, { skipCache });
      if (res.ok) {
        const data = await res.json();
        setMedicalConditions(data.data || []);
      }
      return res.fromCache;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const loadAllData = async (skipCache = false) => {
    const isSkip = typeof skipCache === 'boolean' ? skipCache : true;
    if (!isSkip) setLoading(true);

    const exec = async (fn) => {
      const fromCache = await fn(isSkip);
      if (fromCache && !isSkip) {
        fn(true);
      }
    };

    await Promise.all([
      exec(fetchPatient),
      fetchBalance(),
      exec(fetchConsultations),
      exec(fetchTreatmentPlans),
      exec(fetchAppointments),
      exec(fetchInvoices),
      exec(fetchBranchesAndDoctors),
      exec(fetchMedicalConditions),
      exec(fetchPrescriptions),
    ]);

    if (!isSkip) setLoading(false);
  };

  useEffect(() => {
    let isMounted = true;
    if (patientId) {
      const isJustCreated = typeof window !== 'undefined' && sessionStorage.getItem(`just_created_patient_${patientId}`) === 'true';

      const exec = async (fn) => {
        const fromCache = await fn(false);
        if (fromCache && isMounted) {
          fn(true);
        }
      };

      if (isJustCreated) {
        // Clear the creation flag so subsequent updates/refreshes run normally
        sessionStorage.removeItem(`just_created_patient_${patientId}`);
        // We already initialized the state synchronously from cache, so skip initial request
      } else {
        exec(fetchPatient);
      }

      fetchBalance();
      exec(fetchConsultations);
      exec(fetchTreatmentPlans);
      exec(fetchAppointments);
      exec(fetchInvoices);
      exec(fetchBranchesAndDoctors);
      exec(fetchMedicalConditions);
      exec(fetchPrescriptions);

      return () => {
        isMounted = false;
      };
    }
    return () => { isMounted = false; };
  }, [patientId]);

  const handleToggleStatus = async () => {
    try {
      const res = await apiFetch(`/patients/${patientId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: !patient.is_active })
      });
      if (res.ok) {
        toast.success(`Patient marked as ${!patient.is_active ? 'Active' : 'Inactive'}`);
        setPatient(prev => ({ ...prev, is_active: !prev.is_active }));
      } else {
        toast.error("Failed to update status");
      }
    } catch (err) {
      toast.error("Error updating status");
    }
  };

  const handleCreateConsultation = async (e) => {
    e.preventDefault();
    if (!consultationForm.branch_id || !consultationForm.doctor_id) {
      toast.error("Please select branch and doctor");
      return;
    }

    setCreatingConsultation(true);
    try {
      const res = await apiFetch("/consultations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...consultationForm, patient_id: patientId }),
      });

      if (res.ok) {
        const data = await res.json();
        toast.success("Consultation created successfully!");
        setShowNewConsultationModal(false);
        const storedId = typeof window !== 'undefined' ? localStorage.getItem('active_branch_id') : null;
        const defaultBranch = storedId && branches.find(b => b.id === storedId) ? storedId : (branches[0]?.id || "");
        setConsultationForm({
          branch_id: defaultBranch,
          doctor_id: "",
          consultation_date: new Date().toISOString().split("T")[0],
          chief_complaint: "",
          dental_chart_type: "ADULT",
        });
        await fetchConsultations(true);
        router.push(`/dashboard/consultations/${data.data.id}`);
      } else {
        const errData = await res.json().catch(() => null);
        toast.error(errData?.message || "Failed to create consultation");
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to create consultation");
    } finally {
      setCreatingConsultation(false);
    }
  };

  // Removed full-page skeleton to allow UI to load directly
  if (error) {
    return (
      <div className="space-y-6 pb-8">
        <div className="max-w-md mx-auto text-center py-12 px-4 bg-white rounded-2xl border border-gray-200 shadow-sm">
          <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <ShieldAlert size={32} />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Failed to Load Patient</h2>
          <p className="text-gray-500 text-sm mb-6">{error}</p>
          <Button onClick={loadAllData} className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl">
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8 font-sans">
      {/* Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 md:p-6 relative overflow-hidden">
        {/* Subtle decorative background glow */}
        <div className="absolute top-0 right-0 w-72 h-72 bg-gradient-to-bl from-blue-50/60 via-indigo-50/30 to-transparent rounded-full blur-2xl pointer-events-none -mr-20 -mt-20" />

        <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-6 relative z-10">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-5 flex-1 w-full text-center sm:text-left">
            {/* Avatar with Initials & Status Dot */}
            <div className="relative shrink-0">
              <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-tr from-blue-600 via-indigo-600 to-violet-600 text-white font-bold text-xl sm:text-2xl rounded-2xl flex items-center justify-center shadow-md shadow-blue-500/20 ring-4 ring-blue-50/80 tracking-wider">
                {((patient.first_name?.[0] || "") + (patient.last_name?.[0] || "")).toUpperCase() || (
                  <User size={32} strokeWidth={2} />
                )}
              </div>
              <div
                className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 border-white flex items-center justify-center ${
                  patient.is_active ? "bg-emerald-500 shadow-xs shadow-emerald-500/40" : "bg-slate-400"
                }`}
                title={patient.is_active ? "Active Patient" : "Inactive Patient"}
              >
                <div className="w-1.5 h-1.5 rounded-full bg-white" />
              </div>
            </div>

            <div className="space-y-2.5 flex-1">
              <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 justify-center sm:justify-start">
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                  {patient.first_name} {patient.last_name}
                </h1>
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-semibold w-fit mx-auto sm:mx-0 ${
                    patient.is_active
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200/80"
                      : "bg-slate-100 text-slate-600 border border-slate-200"
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      patient.is_active ? "bg-emerald-500 animate-pulse" : "bg-slate-400"
                    }`}
                  />
                  {patient.is_active ? "Active Patient" : "Inactive Patient"}
                </span>
              </div>

              {/* Patient Meta Badges Strip */}
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-0.5">
                {/* File Number */}
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold bg-slate-100 text-slate-800 border border-slate-200/80">
                  <span className="text-slate-400 font-medium">ID</span>
                  <span className="font-mono">#{patient.file_number || "N/A"}</span>
                </div>

                {/* Age */}
                {patient.age && (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-medium bg-blue-50/90 text-blue-700 border border-blue-100/90">
                    <Calendar size={13} className="text-blue-500" />
                    <span>{patient.age} Yrs</span>
                  </div>
                )}

                {/* Gender */}
                {patient.gender && (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-medium bg-purple-50/90 text-purple-700 border border-purple-100/90 capitalize">
                    <User size={13} className="text-purple-500" />
                    <span>{patient.gender}</span>
                  </div>
                )}

                {/* Mobile Phone */}
                {patient.mobile && (
                  <a
                    href={`tel:${patient.mobile}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-medium bg-emerald-50/90 text-emerald-700 border border-emerald-100/90 hover:bg-emerald-100 hover:border-emerald-200 transition-all group"
                  >
                    <Phone size={13} className="text-emerald-600 group-hover:scale-110 transition-transform" />
                    <span>{formatIndianPhone(patient.mobile)}</span>
                  </a>
                )}

                {/* City */}
                {patient.city && (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-medium bg-amber-50/90 text-amber-800 border border-amber-100/90">
                    <MapPin size={13} className="text-amber-500" />
                    <span>{patient.city}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="shrink-0 flex sm:flex-row md:flex-col items-center justify-center w-full md:w-auto gap-2">
            <Button
              disabled={isReadOnly}
              onClick={() => setShowEditPatientModal(true)}
              className="w-full sm:w-auto md:w-full font-semibold rounded-xl px-4 py-2.5 h-auto text-xs bg-blue-600 hover:bg-blue-700 text-white shadow-sm shadow-blue-500/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Edit3 className="h-3.5 w-3.5" />
              Edit Patient
            </Button>
            <Button
              disabled={isReadOnly}
              variant="outline"
              onClick={handleToggleStatus}
              className={`w-full sm:w-auto md:w-full font-semibold rounded-xl px-4 py-2.5 h-auto text-xs border transition-all ${
                patient.is_active
                  ? "border-slate-200 text-slate-600 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200"
                  : "border-emerald-200 text-emerald-600 hover:bg-emerald-50 hover:border-emerald-300"
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {patient.is_active ? "Mark Inactive" : "Mark Active"}
            </Button>
          </div>
        </div>
      </div>

      {/* Balance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <div className="bg-gradient-to-r from-blue-50/50 to-indigo-50/50 rounded-2xl border border-gray-200 shadow-sm p-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
              <FileText size={32} />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-600 uppercase tracking-wide">Total Billed</p>
              <p className="text-3xl font-bold text-blue-600 mt-1">{formatCurrency(balance?.billed || 0)}</p>
            </div>
          </div>
        </div>
        <div className="bg-gradient-to-r from-green-50/50 to-emerald-50/50 rounded-2xl border border-gray-200 shadow-sm p-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-green-50 text-green-600 rounded-2xl flex items-center justify-center">
              <Wallet size={32} />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-600 uppercase tracking-wide">Total Paid</p>
              <p className="text-3xl font-bold text-green-600 mt-1">{formatCurrency(balance?.paid || 0)}</p>
            </div>
          </div>
        </div>
        <div className="bg-gradient-to-r from-red-50/50 to-rose-50/50 rounded-2xl border border-gray-200 shadow-sm p-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-red-50 text-red-600 rounded-2xl flex items-center justify-center">
              <CreditCard size={32} />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-600 uppercase tracking-wide">Pending Amount</p>
              <p className="text-3xl font-bold text-red-600 mt-1">{formatCurrency(balance?.pending || 0)}</p>
            </div>
          </div>
        </div>
      </div>


      {/* Tabs */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm xl:overflow-visible overflow-hidden">
        {/* Tab Navigation */}
        <div className="border-b border-gray-100 bg-gray-50/50">
          <div className="flex flex-wrap gap-2 p-3">
            {TABS.map((tab) => {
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
                      layoutId="patient-tab-indicator"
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
        <div key={activeTab} className="p-6 animate-fade-in-up">
          <AnimatePresence mode="wait">
            {activeTab === "consultations" && (
              <ConsultationsTab
                key="consultations"
                consultations={consultations}
                onRefresh={() => fetchConsultations(true)}
                onAdd={() => setShowNewConsultationModal(true)}
                isReadOnly={isReadOnly}
                onDeleteClick={(id) => setDeletingConsultationId(id)}
                onStatusChange={handleConsultationStatusChange}
                updatingStatusId={updatingConsultationId}
                onInfoClick={(item) => handleInfoClick("consultation", item)}
              />
            )}
            {activeTab === "treatment-plans" && (
              <TreatmentPlansTab
                key="treatment-plans"
                treatmentPlans={treatmentPlans}
                onAdd={() => setShowCreateTreatmentPlanModal(true)}
                isReadOnly={isReadOnly}
                onDeleteClick={(id) => setDeletingTreatmentPlanId(id)}
                onInfoClick={(item) => handleInfoClick("treatment-plan", item)}
              />
            )}
            {activeTab === "appointments" && (
              <AppointmentsTab
                key="appointments"
                appointments={appointments.filter(appt => appt.status !== "RESCHEDULED")}
                patient={patient}
                onAdd={() => setShowBookAppointmentModal(true)}
                isReadOnly={isReadOnly}
                onDeleteClick={(id) => setDeletingAppointmentId(id)}
                onViewClick={(app) => setViewingAppointment(app)}
                onInfoClick={(item) => handleInfoClick("appointment", item)}
              />
            )}
            {activeTab === "invoices" && (
              <InvoicesTab
                key="invoices"
                invoices={invoices}
                onAdd={() => setShowCreateInvoiceModal(true)}
                isReadOnly={isReadOnly}
                onDeleteClick={(id) => setDeletingInvoiceId(id)}
                onInfoClick={(item) => handleInfoClick("invoice", item)}
              />
            )}
            {activeTab === "medical-history" && (
              <MedicalHistoryTab
                key="medical-history"
                patientId={patientId}
                conditions={medicalConditions}
                onRefresh={() => fetchMedicalConditions(true)}
              />
            )}
            {activeTab === "prescriptions" && (
              <PrescriptionsTab
                key="prescriptions"
                patientId={patientId}
                prescriptions={prescriptions}
                onRefresh={() => fetchPrescriptions(true)}
                openNewForm={openNewPrescription}
                onNewFormOpened={() => setOpenNewPrescription(false)}
                branches={branches}
              />
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* New Consultation Modal */}
      <AnimatePresence>
        {showNewConsultationModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/40"
              onClick={() => setShowNewConsultationModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg"
            >
              <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50 rounded-t-2xl">
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0 border border-blue-200/50">
                    <Stethoscope size={20} />
                  </div>
                  New Consultation
                </h3>
                <button
                  onClick={() => setShowNewConsultationModal(false)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-200 hover:text-slate-700 transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
              <form onSubmit={handleCreateConsultation} className="p-6 space-y-5">
                {/* <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">Branch <span className="text-red-500">*</span></label>
                  <CustomSelect
                    value={consultationForm.branch_id}
                    onChange={(val) => setConsultationForm({ ...consultationForm, branch_id: val })}
                    options={branches.map(b => ({ value: b.id, label: b.name }))}
                    icon={Building2}
                    className="w-full"
                  />
                </div> */}

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">Doctor <span className="text-red-500">*</span></label>
                  <CustomSelect
                    value={consultationForm.doctor_id}
                    onChange={(val) => setConsultationForm({ ...consultationForm, doctor_id: val })}
                    options={(() => {
                      let list = doctors;
                      if (consultationForm.branch_id && consultationForm.branch_id !== "all") {
                        list = list.filter(d => 
                          d.branches && d.branches.some(b => b.id === consultationForm.branch_id)
                        );
                      }
                      return list.map(d => ({ value: d.id, label: formatDoctorName(d) }));
                    })()}
                    icon={User}
                    className="w-full"
                    footerAction={(close) => (
                      <button
                        type="button"
                        onClick={() => {
                          close();
                          setShowNewConsultationModal(false);
                          router.push('/dashboard/settings/staff');
                        }}
                        className="w-full flex items-center justify-center gap-1.5 py-2 px-3 text-sm font-semibold text-blue-600 hover:text-blue-700 bg-blue-50/50 hover:bg-blue-50 rounded-lg transition-colors border border-dashed border-blue-200 cursor-pointer"
                      >
                        <Plus className="h-4 w-4" />
                        Add New Doctor
                      </button>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">Date <span className="text-red-500">*</span></label>
                    <CustomDatePicker
                      date={consultationForm.consultation_date}
                      setDate={(val) => setConsultationForm({ ...consultationForm, consultation_date: val })}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700">Chart Type</label>
                    <CustomSelect
                      value={consultationForm.dental_chart_type}
                      onChange={(val) => setConsultationForm({ ...consultationForm, dental_chart_type: val })}
                      options={[
                        { value: "ADULT", label: "Adult" },
                        { value: "PEDIATRIC", label: "Pediatric" },
                        { value: "MIXED", label: "Mixed" }
                      ]}
                      icon={Activity}
                      className="w-full"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">Chief Complaint</label>
                  <textarea
                    value={consultationForm.chief_complaint}
                    onChange={(e) => setConsultationForm({ ...consultationForm, chief_complaint: e.target.value })}
                    rows={3}
                    placeholder="Enter patient's primary concern..."
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/20 focus-visible:border-blue-500 focus-visible:bg-white focus-visible:ring-offset-0 shadow-sm transition-all resize-none font-medium text-slate-700 placeholder:font-normal"
                  />
                </div>

                <div className="flex gap-3 pt-3">
                  <Button
                    type="button"
                    onClick={() => setShowNewConsultationModal(false)}
                    className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl h-12 font-bold transition-colors cursor-pointer border border-slate-200"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={creatingConsultation}
                    className="flex-[2] bg-blue-600 hover:bg-blue-700 text-white rounded-xl h-12 font-bold transition-colors cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed shadow-md shadow-blue-500/20 flex items-center justify-center gap-2"
                  >
                    {creatingConsultation ? (
                      <>
                        <Loader2 size={18} className="animate-spin" />
                        <span>Creating...</span>
                      </>
                    ) : (
                      <>
                        <Stethoscope size={18} />
                        <span>Create Consultation</span>
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showCreateTreatmentPlanModal && (
          <CreateTreatmentPlanDialog
            isOpen={showCreateTreatmentPlanModal}
            onClose={() => setShowCreateTreatmentPlanModal(false)}
            patientId={patientId}
            branchId={(() => {
              const activeBranch = (typeof window !== 'undefined' ? localStorage.getItem('active_branch_id') : null) || activeBranchId;
              if (activeBranch && activeBranch !== "all") return activeBranch;
              return patient?.branch_id || patient?.registration_branch_id || patient?.registration_branch?.id;
            })()}
            onSuccess={(plan) => {
              setShowCreateTreatmentPlanModal(false);
              router.push(`/dashboard/treatment-plans/${plan.id}`);
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showBookAppointmentModal && (
          <BookAppointmentDialog
            isOpen={showBookAppointmentModal}
            onClose={() => setShowBookAppointmentModal(false)}
            prefilledPatientId={patientId}
            prefilledBranchId={(() => {
              const activeBranch = (typeof window !== 'undefined' ? localStorage.getItem('active_branch_id') : null) || activeBranchId;
              if (activeBranch && activeBranch !== "all") return activeBranch;
              return patient?.branch_id || patient?.registration_branch_id || patient?.registration_branch?.id;
            })()}
            onSuccess={async () => {
              await fetchAppointments(true);
              setActiveTab("appointments");
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {infoType && (
          <RecordInfoModal
            type={infoType}
            record={infoRecord}
            loading={infoLoading}
            onClose={() => {
              setInfoType(null);
              setInfoRecord(null);
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showCreateInvoiceModal && (
          <CreateInvoiceDialog
            isOpen={showCreateInvoiceModal}
            onClose={() => setShowCreateInvoiceModal(false)}
            patientId={patientId}
            patientBranchId={(() => {
              const activeBranch = (typeof window !== 'undefined' ? localStorage.getItem('active_branch_id') : null) || activeBranchId;
              if (activeBranch && activeBranch !== "all") return activeBranch;
              return patient?.branch_id || patient?.registration_branch_id || patient?.registration_branch?.id;
            })()}
            onSuccess={async (newInvoice) => {
              setShowCreateInvoiceModal(false);
              await fetchInvoices(true);
              setActiveTab("invoices");
              if (newInvoice?.id) {
                router.push(`/dashboard/invoices/${newInvoice.id}`);
              }
            }}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {showEditPatientModal && (
          <EditPatientDialog
            isOpen={showEditPatientModal}
            onClose={() => setShowEditPatientModal(false)}
            patientData={patient}
            branches={branches}
            onSuccess={async () => {
              setShowEditPatientModal(false);
              await Promise.all([
                fetchPatient(true),
                fetchMedicalConditions(true),
              ]);
            }}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {deletingConsultationId && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/50 p-4 animate-in fade-in duration-200">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden"
            >
              <div className="p-6">
                <h3 className="font-bold text-slate-900 text-[22px] mb-2 leading-tight">Delete Consultation?</h3>
                <p className="text-[15px] text-slate-500 leading-relaxed">
                  Are you sure you want to permanently delete this consultation record? This action cannot be undone and will remove all associated dental chart findings.
                </p>
                <div className="mt-4 p-3 bg-red-50/85 rounded-xl border border-red-100 flex gap-2.5 text-red-700 text-xs">
                  <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <span className="font-semibold block">Warning: This will also permanently delete:</span>
                    <ul className="list-disc list-inside space-y-0.5 opacity-90">
                      <li>Associated treatment plans</li>
                      <li>Associated prescriptions</li>
                      <li>Associated appointments</li>
                      <li>Associated invoices and payments</li>
                    </ul>
                  </div>
                </div>
              </div>
              <div className="p-5 border-t border-slate-50 bg-white flex justify-end gap-3">
                <button
                  type="button"
                  disabled={isDeletingConsultation}
                  onClick={() => setDeletingConsultationId(null)}
                  className="px-6 py-2.5 border border-slate-200 bg-white text-slate-700 font-bold text-[15px] rounded-xl hover:bg-slate-50 transition-colors shadow-sm disabled:opacity-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  autoFocus
                  disabled={isDeletingConsultation}
                  onClick={() => handleDeleteConsultation(deletingConsultationId)}
                  className="px-6 py-2.5 bg-[#e60000] text-white font-bold text-[15px] rounded-xl hover:bg-red-700 transition-colors shadow-sm border border-transparent disabled:opacity-70 flex items-center justify-center min-w-[120px] cursor-pointer"
                >
                  {isDeletingConsultation ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  {isDeletingConsultation ? "Deleting..." : "Delete"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {deletingTreatmentPlanId && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/50 p-4 animate-in fade-in duration-200">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden"
            >
              <div className="p-6">
                <h3 className="font-bold text-slate-900 text-[22px] mb-2 leading-tight">Delete Treatment Plan?</h3>
                <p className="text-[15px] text-slate-500 leading-relaxed">
                  Are you sure you want to permanently delete this treatment plan? This action cannot be undone.
                </p>
                <div className="mt-4 p-3 bg-red-50/85 rounded-xl border border-red-100 flex gap-2.5 text-red-700 text-xs">
                  <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <span className="font-semibold block">Warning: This will also permanently delete:</span>
                    <ul className="list-disc list-inside space-y-0.5 opacity-90">
                      <li>Associated plan phases and records</li>
                      <li>Associated prescriptions</li>
                      <li>Associated appointments</li>
                      <li>Associated invoices and payments</li>
                    </ul>
                  </div>
                </div>
              </div>
              <div className="p-5 border-t border-slate-50 bg-white flex justify-end gap-3">
                <button
                  type="button"
                  disabled={isDeletingTreatmentPlan}
                  onClick={() => setDeletingTreatmentPlanId(null)}
                  className="px-6 py-2.5 border border-slate-200 bg-white text-slate-700 font-bold text-[15px] rounded-xl hover:bg-slate-50 transition-colors shadow-sm disabled:opacity-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  autoFocus
                  disabled={isDeletingTreatmentPlan}
                  onClick={() => handleDeleteTreatmentPlan(deletingTreatmentPlanId)}
                  className="px-6 py-2.5 bg-[#e60000] text-white font-bold text-[15px] rounded-xl hover:bg-red-700 transition-colors shadow-sm border border-transparent disabled:opacity-70 flex items-center justify-center min-w-[120px] cursor-pointer"
                >
                  {isDeletingTreatmentPlan ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  {isDeletingTreatmentPlan ? "Deleting..." : "Delete"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {deletingAppointmentId && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/50 p-4 animate-in fade-in duration-200">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden"
            >
              <div className="p-6">
                <h3 className="font-bold text-slate-900 text-[22px] mb-2 leading-tight">Delete Appointment?</h3>
                <p className="text-[15px] text-slate-500 leading-relaxed">
                  Are you sure you want to permanently delete this appointment? This action cannot be undone and will free up the scheduled slot.
                </p>
              </div>
              <div className="p-5 border-t border-slate-50 bg-white flex justify-end gap-3">
                <button
                  type="button"
                  disabled={isDeletingAppointment}
                  onClick={() => setDeletingAppointmentId(null)}
                  className="px-6 py-2.5 border border-slate-200 bg-white text-slate-700 font-bold text-[15px] rounded-xl hover:bg-slate-50 transition-colors shadow-sm disabled:opacity-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  autoFocus
                  disabled={isDeletingAppointment}
                  onClick={() => handleDeleteAppointment(deletingAppointmentId)}
                  className="px-6 py-2.5 bg-[#e60000] text-white font-bold text-[15px] rounded-xl hover:bg-red-700 transition-colors shadow-sm border border-transparent disabled:opacity-70 flex items-center justify-center min-w-[120px] cursor-pointer"
                >
                  {isDeletingAppointment ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  {isDeletingAppointment ? "Deleting..." : "Delete"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {viewingAppointment && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/50 p-4 animate-in fade-in duration-200">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden"
            >
              <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-5 relative text-white flex justify-between items-center">
                <h3 className="font-bold text-lg">Appointment Details</h3>
                <button
                  onClick={() => setViewingAppointment(null)}
                  className="text-white/80 hover:text-white hover:bg-white/10 rounded-lg p-1 transition-colors"
                >
                  <span className="text-xl font-semibold">&times;</span>
                </button>
              </div>
              <div className="p-6 space-y-4 text-left">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1">Date & Time</span>
                    <span className="block text-[15px] font-bold text-[#1a2538]">
                      {formatDate(viewingAppointment.rescheduled_at || viewingAppointment.rescheduled_time || viewingAppointment.scheduled_at)}
                    </span>
                    <span className="block text-sm font-medium text-slate-500 mt-0.5">
                      {formatTime(viewingAppointment.rescheduled_at || viewingAppointment.rescheduled_time || viewingAppointment.scheduled_at)}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1">Treatment</span>
                    <span className="text-[15px] font-semibold text-[#1a2538] block">
                      {viewingAppointment.treatment_phase?.title || viewingAppointment.treatment_plan?.title || "General Consultation"} ({viewingAppointment.duration_minutes || 15} mins)
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1">Doctor</span>
                    <span className="text-[15px] font-semibold text-[#1a2538]">{formatDoctorName(viewingAppointment.doctor)}</span>
                  </div>
                  <div>
                    <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1">Status</span>
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${viewingAppointment.status === "COMPLETED"
                        ? "bg-green-50 text-green-600 border-green-100"
                        : viewingAppointment.status === "CONFIRMED"
                          ? "bg-blue-50 text-blue-600 border-blue-100"
                          : "bg-yellow-50 text-yellow-600 border-yellow-100"
                        }`}
                    >
                      {viewingAppointment.status || "Scheduled"}
                    </span>
                  </div>
                </div>

                {viewingAppointment.notes_for_doctor && (
                  <div>
                    <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1">Notes for Doctor</span>
                    <p className="text-[15px] text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100 italic">
                      "{viewingAppointment.notes_for_doctor}"
                    </p>
                  </div>
                )}
              </div>
              <div className="p-5 border-t border-slate-50 bg-white flex justify-end">
                <button
                  onClick={() => setViewingAppointment(null)}
                  className="px-6 py-2.5 bg-blue-600 text-white font-bold text-[15px] rounded-xl hover:bg-blue-700 transition-colors shadow-sm cursor-pointer"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {deletingInvoiceId && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/50 p-4 animate-in fade-in duration-200">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden"
            >
              <div className="p-6">
                <h3 className="font-bold text-slate-900 text-[22px] mb-2 leading-tight">Delete Invoice?</h3>
                <p className="text-[15px] text-slate-500 leading-relaxed">
                  Are you sure you want to permanently delete this invoice? This action cannot be undone and will delete all associated invoice line items.
                </p>
              </div>
              <div className="p-5 border-t border-slate-50 bg-white flex justify-end gap-3">
                <button
                  type="button"
                  disabled={isDeletingInvoice}
                  onClick={() => setDeletingInvoiceId(null)}
                  className="px-6 py-2.5 border border-slate-200 bg-white text-slate-700 font-bold text-[15px] rounded-xl hover:bg-slate-50 transition-colors shadow-sm disabled:opacity-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  autoFocus
                  disabled={isDeletingInvoice}
                  onClick={() => handleDeleteInvoice(deletingInvoiceId)}
                  className="px-6 py-2.5 bg-[#e60000] text-white font-bold text-[15px] rounded-xl hover:bg-red-700 transition-colors shadow-sm border border-transparent disabled:opacity-70 flex items-center justify-center min-w-[120px] cursor-pointer"
                >
                  {isDeletingInvoice ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  {isDeletingInvoice ? "Deleting..." : "Delete"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Consultations Tab Component
function ConsultationsTab({ consultations, onRefresh, onAdd, isReadOnly, onDeleteClick, onInfoClick, onStatusChange, updatingStatusId }) {
  const router = useRouter();
  const safeConsultations = Array.isArray(consultations) ? consultations : [];
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const totalPages = Math.ceil(safeConsultations.length / itemsPerPage) || 1;
  const paginatedItems = safeConsultations.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const [activeMenuId, setActiveMenuId] = useState(null);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Stethoscope size={20} className="text-blue-500" />
            Patient Consultations
          </h2>
          <p className="text-sm text-slate-500">View and manage consultations for this patient.</p>
        </div>
        <Button
          disabled={isReadOnly}
          onClick={onAdd}
          className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-5 py-2.5 h-auto text-sm flex items-center gap-2 font-bold shadow-sm transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
        >
          <Plus className="h-4 w-4" /> Add Consultation
        </Button>
      </div>
      <div className="space-y-4 bg-white rounded-xl border border-slate-200 shadow-sm xl:overflow-visible overflow-hidden">
        {safeConsultations.length === 0 ? (
          <div className="text-center py-12">
            <Stethoscope size={40} className="text-gray-300 mx-auto mb-3" />
            <p className="font-semibold text-gray-800">No consultations yet</p>
            <p className="text-gray-400 text-sm mt-1">
              Start by creating a new consultation
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto xl:overflow-visible bg-slate-50 xl:bg-white rounded-xl xl:rounded-none p-2 xl:p-0">
            <table className="w-full text-center border-collapse block xl:table">
              <thead className="hidden xl:table-header-group">
                <tr className="border-b border-gray-100">
                  <th className="py-3 px-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="py-3 px-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Chief Complaint
                  </th>
                  <th className="py-3 px-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Doctor
                  </th>
                  <th className="py-3 px-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="py-3 px-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="grid grid-cols-1 md:grid-cols-2 xl:table-row-group gap-4 xl:gap-0 xl:space-y-0">
                {paginatedItems.map((consultation) => (
                  <React.Fragment key={consultation.id}>
                    {/* Desktop Table Row */}
                    <tr
                      className="hidden xl:table-row border-b border-gray-50 hover:bg-blue-50/30 transition-colors cursor-pointer"
                      onClick={() => router.push(`/dashboard/consultations/${consultation.id}`)}
                    >
                      <td className="py-4 px-4">
                        <span className="text-sm font-semibold text-gray-700">
                          {formatDate(consultation.consultation_date)}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <span className="text-sm text-gray-600">
                          {consultation.chief_complaint || "—"}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <span className="text-sm text-gray-600">
                          {formatDoctorName(consultation.doctor)}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${consultation.is_completed
                            ? "bg-green-50 text-green-600 border-green-100"
                            : "bg-yellow-50 text-yellow-600 border-yellow-100"
                            }`}
                        >
                          {consultation.is_completed ? (
                            <CheckCircle2 size={12} />
                          ) : (
                            <Clock size={12} />
                          )}
                          {consultation.is_completed ? "Completed" : "Open"}
                        </span>
                      </td>
                      <td className="py-4 px-4 relative" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveMenuId(activeMenuId === consultation.id ? null : consultation.id);
                          }}
                          className="w-8 h-8 rounded-lg bg-gray-50 hover:bg-blue-50 text-gray-400 hover:text-blue-600 transition-colors flex items-center justify-center mx-auto border border-transparent hover:border-slate-200"
                        >
                          <MoreVertical size={16} />
                        </button>

                        <AnimatePresence>
                          {activeMenuId === consultation.id && (
                            <>
                              <div className="fixed inset-0 z-10" onClick={() => setActiveMenuId(null)} />
                              <motion.div
                                initial={{ opacity: 0, y: 5 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 5 }}
                                className="absolute right-1/2 translate-x-1/2 mt-1 w-32 bg-white rounded-xl shadow-lg border border-slate-200 z-20 py-1.5 overflow-hidden"
                              >
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setActiveMenuId(null);
                                    router.push(`/dashboard/consultations/${consultation.id}`);
                                  }}
                                  className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                                >
                                  View
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setActiveMenuId(null);
                                    onInfoClick(consultation);
                                  }}
                                  className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                                >
                                  Info
                                </button>
                                <button
                                  disabled={isReadOnly || !!updatingStatusId}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setActiveMenuId(null);
                                    onStatusChange(consultation);
                                  }}
                                  className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 font-semibold flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                  {consultation.is_completed ? "Open" : "Complete"}
                                </button>
                                <button
                                  disabled={isReadOnly}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setActiveMenuId(null);
                                    onDeleteClick(consultation.id);
                                  }}
                                  className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 font-semibold flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                  Delete
                                </button>
                              </motion.div>
                            </>
                          )}
                        </AnimatePresence>
                      </td>
                    </tr>

                    {/* Mobile / Tablet Card Row */}
                    <tr className="xl:hidden bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-md transition-shadow cursor-pointer block p-0 text-left" onClick={() => router.push(`/dashboard/consultations/${consultation.id}`)}>
                      <td className="block w-full p-4 border-b border-slate-100">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1">Date</p>
                            <p className="text-[15px] font-bold text-[#1a2538]">{formatDate(consultation.consultation_date)}</p>
                          </div>
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold border ${consultation.is_completed
                              ? "bg-green-50 text-green-700 border-green-200 shadow-sm"
                              : "bg-yellow-50 text-yellow-700 border-yellow-200 shadow-sm"
                              }`}
                          >
                            {consultation.is_completed ? <CheckCircle2 size={14} className="text-green-600" /> : <Clock size={14} className="text-yellow-600" />}
                            {consultation.is_completed ? "Completed" : "Open"}
                          </span>
                        </div>
                      </td>
                      <td className="block w-full p-4 border-b border-slate-100">
                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1">Chief Complaint</p>
                        <p className="text-[15px] font-semibold text-[#1a2538]">{consultation.chief_complaint || "—"}</p>
                      </td>
                      <td className="block w-full p-4" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1">Doctor</p>
                            <p className="text-[15px] font-semibold text-[#1a2538]">{formatDoctorName(consultation.doctor)}</p>
                          </div>
                          <div className="relative">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveMenuId(activeMenuId === consultation.id ? null : consultation.id);
                              }}
                              className="p-2 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-xl transition-colors border border-blue-100"
                            >
                              <MoreVertical className="h-5 w-5" />
                            </button>

                            <AnimatePresence>
                              {activeMenuId === consultation.id && (
                                <>
                                  <div className="fixed inset-0 z-10" onClick={() => setActiveMenuId(null)} />
                                  <motion.div
                                    initial={{ opacity: 0, y: 5 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: 5 }}
                                    className="absolute right-0 bottom-full mb-1 w-32 bg-white rounded-xl shadow-lg border border-slate-200 z-20 py-1.5 overflow-hidden"
                                  >
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setActiveMenuId(null);
                                        router.push(`/dashboard/consultations/${consultation.id}`);
                                      }}
                                      className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                                    >
                                      View
                                    </button>
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setActiveMenuId(null);
                                        onInfoClick(consultation);
                                      }}
                                      className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                                    >
                                      Info
                                    </button>
                                    <button
                                      disabled={isReadOnly || !!updatingStatusId}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setActiveMenuId(null);
                                        onStatusChange(consultation);
                                      }}
                                      className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 font-semibold flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                      {consultation.is_completed ? "Open" : "Complete"}
                                    </button>
                                    <button
                                      disabled={isReadOnly}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setActiveMenuId(null);
                                        onDeleteClick(consultation.id);
                                      }}
                                      className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 font-semibold flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                      Delete
                                    </button>
                                  </motion.div>
                                </>
                              )}
                            </AnimatePresence>
                          </div>
                        </div>
                      </td>
                    </tr>
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <PaginationControls
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={safeConsultations.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
        />
      </div>
    </div>
  );
}

// Treatment Plans Tab Component
function TreatmentPlansTab({ treatmentPlans, onAdd, isReadOnly, onDeleteClick, onInfoClick }) {
  const router = useRouter();
  const safePlans = Array.isArray(treatmentPlans) ? treatmentPlans : [];
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const totalPages = Math.ceil(safePlans.length / itemsPerPage) || 1;
  const paginatedItems = safePlans.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const [activeMenuId, setActiveMenuId] = useState(null);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Activity size={20} className="text-blue-500" />
            Treatment Plans
          </h2>
          <p className="text-sm text-slate-500">View and manage treatment plans for this patient.</p>
        </div>
        <Button
          disabled={isReadOnly}
          onClick={onAdd}
          className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-5 py-2.5 h-auto text-sm flex items-center gap-2 font-bold shadow-sm transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
        >
          <Plus className="h-4 w-4" /> Add Plan
        </Button>
      </div>
      <div className="space-y-4 bg-white rounded-xl border border-slate-200 shadow-sm xl:overflow-visible overflow-hidden">
        {safePlans.length === 0 ? (
          <div className="text-center py-12">
            <Activity size={40} className="text-gray-300 mx-auto mb-3" />
            <p className="font-semibold text-gray-800">No treatment plans yet</p>
            <p className="text-gray-400 text-sm mt-1">
              Treatment plans will appear here
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto xl:overflow-visible bg-slate-50 xl:bg-white rounded-xl xl:rounded-none p-2 xl:p-0">
            <table className="w-full text-center border-collapse block xl:table">
              <thead className="hidden xl:table-header-group">
                <tr className="border-b border-gray-100">
                  <th className="py-3 px-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Plan Title
                  </th>
                  <th className="py-3 px-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Progress
                  </th>
                  <th className="py-3 px-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Cost
                  </th>
                  <th className="py-3 px-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="py-3 px-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="grid grid-cols-1 md:grid-cols-2 xl:table-row-group gap-4 xl:gap-0 xl:space-y-0">
                {paginatedItems.map((plan) => (
                  <React.Fragment key={plan.id}>
                    <tr
                      className="hidden xl:table-row border-b border-gray-50 hover:bg-blue-50/30 transition-colors cursor-pointer"
                      onClick={() => router.push(`/dashboard/treatment-plans/${plan.id}`)}
                    >
                      <td className="py-4 px-4">
                        <span className="text-sm font-semibold text-gray-700">
                          {plan.title || "Untitled Plan"}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2 justify-center">
                          <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-blue-600"
                              style={{ width: `${typeof plan.progress === 'object' ? plan.progress?.percentage : (plan.progress || 0)}%` }}
                            />
                          </div>
                          <span className="text-xs font-bold text-gray-600">
                            {typeof plan.progress === 'object' ? plan.progress?.percentage : (plan.progress || 0)}%
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className="text-sm text-gray-600">
                          {formatCurrency(plan.final_cost || plan.total_cost || 0)}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${plan.status === "COMPLETED"
                            ? "bg-green-50 text-green-600 border-green-100"
                            : "bg-blue-50 text-blue-600 border-blue-100"
                            }`}
                        >
                          {plan.status || "ACTIVE"}
                        </span>
                      </td>
                      <td className="py-4 px-4 relative" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveMenuId(activeMenuId === plan.id ? null : plan.id);
                          }}
                          className="w-8 h-8 rounded-lg bg-gray-50 hover:bg-blue-50 text-gray-400 hover:text-blue-600 transition-colors flex items-center justify-center mx-auto border border-transparent hover:border-slate-200"
                        >
                          <MoreVertical size={16} />
                        </button>

                        <AnimatePresence>
                          {activeMenuId === plan.id && (
                            <>
                              <div className="fixed inset-0 z-10" onClick={() => setActiveMenuId(null)} />
                              <motion.div
                                initial={{ opacity: 0, y: 5 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 5 }}
                                className="absolute right-1/2 translate-x-1/2 mt-1 w-32 bg-white rounded-xl shadow-lg border border-slate-200 z-20 py-1.5 overflow-hidden"
                              >
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setActiveMenuId(null);
                                    router.push(`/dashboard/treatment-plans/${plan.id}`);
                                  }}
                                  className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                                >
                                  View
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setActiveMenuId(null);
                                    onInfoClick(plan);
                                  }}
                                  className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                                >
                                  Info
                                </button>
                                <button
                                  disabled={isReadOnly}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setActiveMenuId(null);
                                    onDeleteClick(plan.id);
                                  }}
                                  className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 font-semibold flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                  Delete
                                </button>
                              </motion.div>
                            </>
                          )}
                        </AnimatePresence>
                      </td>
                    </tr>

                    {/* Mobile / Tablet Card Row */}
                    <tr className="xl:hidden bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-md transition-shadow cursor-pointer block p-0 text-left" onClick={() => router.push(`/dashboard/treatment-plans/${plan.id}`)}>
                      <td className="block w-full p-4 border-b border-slate-100">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1">Plan Title</p>
                            <p className="text-[15px] font-bold text-[#1a2538]">{plan.title || "Untitled Plan"}</p>
                          </div>
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold border ${plan.status === "COMPLETED"
                              ? "bg-green-50 text-green-700 border-green-200 shadow-sm"
                              : "bg-blue-50 text-blue-700 border-blue-200 shadow-sm"
                              }`}
                          >
                            {plan.status || "ACTIVE"}
                          </span>
                        </div>
                      </td>
                      <td className="block w-full p-4 border-b border-slate-100">
                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2">Progress</p>
                        <div className="flex items-center gap-3">
                          <div className="flex-1 h-2.5 bg-gray-100 rounded-full overflow-hidden shadow-inner border border-gray-200/50">
                            <div
                              className="h-full bg-blue-600 rounded-full"
                              style={{ width: `${typeof plan.progress === 'object' ? plan.progress?.percentage : (plan.progress || 0)}%` }}
                            />
                          </div>
                          <span className="text-sm font-bold text-[#1a2538]">
                            {typeof plan.progress === 'object' ? plan.progress?.percentage : (plan.progress || 0)}%
                          </span>
                        </div>
                      </td>
                      <td className="block w-full p-4" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1">Cost</p>
                            <p className="text-[15px] font-semibold text-[#1a2538]">{formatCurrency(plan.final_cost || plan.total_cost || 0)}</p>
                          </div>
                          <div className="relative">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveMenuId(activeMenuId === plan.id ? null : plan.id);
                              }}
                              className="p-2 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-xl transition-colors border border-blue-100"
                            >
                              <MoreVertical className="h-5 w-5" />
                            </button>

                            <AnimatePresence>
                              {activeMenuId === plan.id && (
                                <>
                                  <div className="fixed inset-0 z-10" onClick={() => setActiveMenuId(null)} />
                                  <motion.div
                                    initial={{ opacity: 0, y: 5 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: 5 }}
                                    className="absolute right-0 mt-1 w-32 bg-white rounded-xl shadow-lg border border-slate-200 z-20 py-1.5 overflow-hidden"
                                  >
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setActiveMenuId(null);
                                        router.push(`/dashboard/treatment-plans/${plan.id}`);
                                      }}
                                      className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                                    >
                                      View
                                    </button>
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setActiveMenuId(null);
                                        onInfoClick(plan);
                                      }}
                                      className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                                    >
                                      Info
                                    </button>
                                    <button
                                      disabled={isReadOnly}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setActiveMenuId(null);
                                        onDeleteClick(plan.id);
                                      }}
                                      className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 font-semibold flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                      Delete
                                    </button>
                                  </motion.div>
                                </>
                              )}
                            </AnimatePresence>
                          </div>
                        </div>
                      </td>
                    </tr>
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <PaginationControls
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={safePlans.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
        />
      </div>
    </div>
  );
}

// Appointments Tab Component
function AppointmentsTab({ appointments, patient, onAdd, isReadOnly, onDeleteClick, onViewClick, onInfoClick }) {
  const router = useRouter();
  const safeAppointments = Array.isArray(appointments) ? appointments : [];
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const totalPages = Math.ceil(safeAppointments.length / itemsPerPage) || 1;
  const paginatedItems = safeAppointments.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const [activeMenuId, setActiveMenuId] = useState(null);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Calendar size={20} className="text-blue-500" />
            Appointments
          </h2>
          <p className="text-sm text-slate-500">View and manage appointments for this patient.</p>
        </div>
        <Button
          disabled={isReadOnly}
          onClick={onAdd}
          className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-5 py-2.5 h-auto text-sm flex items-center gap-2 font-bold shadow-sm transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
        >
          <Plus className="h-4 w-4" /> Add Appointment
        </Button>
      </div>
      <div className="space-y-4 bg-white rounded-xl border border-slate-200 shadow-sm xl:overflow-visible overflow-hidden">
        {safeAppointments.length === 0 ? (
          <div className="text-center py-12">
            <Calendar size={40} className="text-gray-300 mx-auto mb-3" />
            <p className="font-semibold text-gray-800">No appointments yet</p>
            <p className="text-gray-400 text-sm mt-1">
              Book an appointment to get started
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto xl:overflow-visible bg-slate-50 xl:bg-white rounded-xl xl:rounded-none p-2 xl:p-0">
            <table className="w-full text-center border-collapse block xl:table">
              <thead className="hidden xl:table-header-group">
                <tr className="border-b border-gray-100">
                  <th className="py-3 px-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Date & Time
                  </th>
                  <th className="py-3 px-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Doctor
                  </th>
                  <th className="py-3 px-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Linked To
                  </th>
                  <th className="py-3 px-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="py-3 px-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="grid grid-cols-1 md:grid-cols-2 xl:table-row-group gap-4 xl:gap-0 xl:space-y-0">
                {paginatedItems.map((appointment) => (
                  <React.Fragment key={appointment.id}>
                    {/* Desktop Table Row */}
                    <tr
                      className="hidden xl:table-row border-b border-gray-50 transition-colors"
                    >
                      <td className="py-4 px-4">
                        <span className="block text-sm font-semibold text-gray-700">
                          {formatDate(appointment.rescheduled_at || appointment.rescheduled_time || appointment.scheduled_at)}
                        </span>
                        <span className="block text-xs font-medium text-gray-500 mt-0.5">
                          {formatTime(appointment.rescheduled_at || appointment.rescheduled_time || appointment.scheduled_at)}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <span className="text-sm text-gray-600">
                          {formatDoctorName(appointment.doctor)}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <span className="text-sm text-gray-600">
                          {appointment.treatment_phase?.title || appointment.treatment_plan?.title || "—"}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${appointment.status === "COMPLETED"
                            ? "bg-green-50 text-green-600 border-green-100"
                            : appointment.status === "CONFIRMED"
                              ? "bg-blue-50 text-blue-600 border-blue-100"
                              : "bg-yellow-50 text-yellow-600 border-yellow-100"
                            }`}
                        >
                          {appointment.status || "Scheduled"}
                        </span>
                      </td>
                      <td className="py-4 px-4 relative" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveMenuId(activeMenuId === appointment.id ? null : appointment.id);
                          }}
                          className="w-8 h-8 rounded-lg bg-gray-50 hover:bg-blue-50 text-gray-400 hover:text-blue-600 transition-colors flex items-center justify-center mx-auto border border-transparent hover:border-slate-200"
                        >
                          <MoreVertical size={16} />
                        </button>

                        <AnimatePresence>
                          {activeMenuId === appointment.id && (
                            <>
                              <div className="fixed inset-0 z-10" onClick={() => setActiveMenuId(null)} />
                              <motion.div
                                initial={{ opacity: 0, y: 5 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 5 }}
                                className="absolute right-1/2 translate-x-1/2 mt-1 w-32 bg-white rounded-xl shadow-lg border border-slate-200 z-20 py-1.5 overflow-hidden"
                              >
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setActiveMenuId(null);
                                    onViewClick(appointment);
                                  }}
                                  className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                                >
                                  View
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setActiveMenuId(null);
                                    onInfoClick(appointment);
                                  }}
                                  className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                                >
                                  Info
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setActiveMenuId(null);
                                    shareAppointmentOnWhatsApp(
                                      { ...appointment, patient: appointment.patient || patient },
                                      toast
                                    );
                                  }}
                                  className="w-full text-left px-4 py-2 text-sm text-emerald-600 hover:bg-emerald-50 font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                                >
                                  WhatsApp
                                </button>
                                <button
                                  disabled={isReadOnly}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setActiveMenuId(null);
                                    onDeleteClick(appointment.id);
                                  }}
                                  className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 font-semibold flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                  Delete
                                </button>
                              </motion.div>
                            </>
                          )}
                        </AnimatePresence>
                      </td>
                    </tr>

                    {/* Mobile / Tablet Card Row */}
                    <tr className="xl:hidden bg-white border border-slate-200 rounded-2xl shadow-sm transition-shadow block p-0 text-left">
                      <td className="block w-full p-4 border-b border-slate-100">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1">Date & Time</p>
                            <p className="text-[15px] font-bold text-[#1a2538]">{formatDate(appointment.rescheduled_at || appointment.rescheduled_time || appointment.scheduled_at)}</p>
                            <p className="text-sm font-medium text-slate-500 mt-0.5">{formatTime(appointment.rescheduled_at || appointment.rescheduled_time || appointment.scheduled_at)}</p>
                          </div>
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold border shadow-sm ${appointment.status === "COMPLETED"
                              ? "bg-green-50 text-green-700 border-green-200"
                              : appointment.status === "CONFIRMED"
                                ? "bg-blue-50 text-blue-700 border-blue-200"
                                : "bg-yellow-50 text-yellow-700 border-yellow-200"
                              }`}
                          >
                            {appointment.status || "Scheduled"}
                          </span>
                        </div>
                      </td>
                      <td className="block w-full p-4 border-b border-slate-100">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1">Doctor</p>
                            <p className="text-[15px] font-semibold text-[#1a2538]">{formatDoctorName(appointment.doctor)}</p>
                          </div>
                          <div>
                            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1">Linked To</p>
                            <p className="text-[15px] font-semibold text-[#1a2538] truncate">{appointment.treatment_phase?.title || appointment.treatment_plan?.title || "—"}</p>
                          </div>
                        </div>
                      </td>
                      <td className="block w-full p-4 border-t border-slate-100/50" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end relative">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveMenuId(activeMenuId === appointment.id ? null : appointment.id);
                            }}
                            className="p-2 bg-blue-50 text-blue-600 rounded-xl transition-colors border border-blue-100 flex items-center justify-center"
                          >
                            <MoreVertical className="h-5 w-5" />
                          </button>

                          <AnimatePresence>
                            {activeMenuId === appointment.id && (
                              <>
                                <div className="fixed inset-0 z-10" onClick={() => setActiveMenuId(null)} />
                                <motion.div
                                  initial={{ opacity: 0, y: 5 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  exit={{ opacity: 0, y: 5 }}
                                  className="absolute right-0 mt-1 w-32 bg-white rounded-xl shadow-lg border border-slate-200 z-20 py-1.5 overflow-hidden text-left"
                                >
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setActiveMenuId(null);
                                      onViewClick(appointment);
                                    }}
                                    className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                                  >
                                    View
                                  </button>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setActiveMenuId(null);
                                      onInfoClick(appointment);
                                    }}
                                    className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                                  >
                                    Info
                                  </button>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setActiveMenuId(null);
                                      shareAppointmentOnWhatsApp(
                                        { ...appointment, patient: appointment.patient || patient },
                                        toast
                                      );
                                    }}
                                    className="w-full text-left px-4 py-2 text-sm text-emerald-600 hover:bg-emerald-50 font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                                  >
                                    WhatsApp
                                  </button>
                                  <button
                                    disabled={isReadOnly}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setActiveMenuId(null);
                                      onDeleteClick(appointment.id);
                                    }}
                                    className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 font-semibold flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                  >
                                    Delete
                                  </button>
                                </motion.div>
                              </>
                            )}
                          </AnimatePresence>
                        </div>
                      </td>
                    </tr>
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <PaginationControls
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={safeAppointments.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
        />
      </div>
    </div>
  );
}

// Invoices Tab Component
function InvoicesTab({ invoices, onAdd, isReadOnly, onDeleteClick, onInfoClick }) {
  const router = useRouter();
  const safeInvoices = Array.isArray(invoices) ? invoices : [];
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const totalPages = Math.ceil(safeInvoices.length / itemsPerPage) || 1;
  const paginatedItems = safeInvoices.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const [activeMenuId, setActiveMenuId] = useState(null);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <CreditCard size={20} className="text-blue-500" />
            Invoices
          </h2>
          <p className="text-sm text-slate-500">View and manage invoices for this patient.</p>
        </div>
        <Button
          disabled={isReadOnly}
          onClick={onAdd}
          className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-5 py-2.5 h-auto text-sm flex items-center gap-2 font-bold shadow-sm transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
        >
          <Plus className="h-4 w-4" /> Add Invoice
        </Button>
      </div>
      <div className="space-y-4 bg-white rounded-xl border border-slate-200 shadow-sm xl:overflow-visible overflow-hidden">
        {safeInvoices.length === 0 ? (
          <div className="text-center py-12">
            <CreditCard size={40} className="text-gray-300 mx-auto mb-3" />
            <p className="font-semibold text-gray-800">No invoices yet</p>
            <p className="text-gray-400 text-sm mt-1">
              Invoices will appear here
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto xl:overflow-visible bg-slate-50 xl:bg-white rounded-xl xl:rounded-none p-2 xl:p-0">
            <table className="w-full text-center border-collapse block xl:table">
              <thead className="hidden xl:table-header-group">
                <tr className="border-b border-gray-100">
                  <th className="py-3 px-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Invoice No.
                  </th>
                  <th className="py-3 px-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="py-3 px-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Total
                  </th>
                  <th className="py-3 px-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Paid
                  </th>
                  <th className="py-3 px-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="py-3 px-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="grid grid-cols-1 md:grid-cols-2 xl:table-row-group gap-4 xl:gap-0 xl:space-y-0">
                {paginatedItems.map((invoice) => (
                  <React.Fragment key={invoice.id}>
                    {/* Desktop Table Row */}
                    <tr
                      className="hidden xl:table-row border-b border-gray-50 hover:bg-blue-50/30 transition-colors cursor-pointer"
                      onClick={() => router.push(`/dashboard/invoices/${invoice.id}`)}
                    >
                      <td className="py-4 px-4">
                        <span className="text-sm font-mono font-bold text-gray-700">
                          {invoice.invoice_number || "—"}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <span className="text-sm text-gray-600">
                          {formatDate(invoice.invoice_date)}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <span className="text-sm text-gray-600">
                          {formatCurrency(invoice.total)}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <span className="text-sm text-gray-600">
                          {formatCurrency(invoice.paid_amount || invoice.paid || 0)}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${invoice.status === "PAID"
                            ? "bg-green-50 text-green-600 border-green-100"
                            : invoice.status === "PARTIAL"
                              ? "bg-yellow-50 text-yellow-600 border-yellow-100"
                              : "bg-red-50 text-red-600 border-red-100"
                            }`}
                        >
                          {invoice.status || "UNPAID"}
                        </span>
                      </td>
                      <td className="py-4 px-4 relative" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveMenuId(activeMenuId === invoice.id ? null : invoice.id);
                          }}
                          className="w-8 h-8 rounded-lg bg-gray-50 hover:bg-blue-50 text-gray-400 hover:text-blue-600 transition-colors flex items-center justify-center mx-auto border border-transparent hover:border-slate-200"
                        >
                          <MoreVertical size={16} />
                        </button>

                        <AnimatePresence>
                          {activeMenuId === invoice.id && (
                            <>
                              <div className="fixed inset-0 z-10" onClick={() => setActiveMenuId(null)} />
                              <motion.div
                                initial={{ opacity: 0, y: 5 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 5 }}
                                className="absolute right-1/2 translate-x-1/2 mt-1 w-32 bg-white rounded-xl shadow-lg border border-slate-200 z-20 py-1.5 overflow-hidden text-left"
                              >
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setActiveMenuId(null);
                                    router.push(`/dashboard/invoices/${invoice.id}`);
                                  }}
                                  className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                                >
                                  View
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setActiveMenuId(null);
                                    onInfoClick(invoice);
                                  }}
                                  className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                                >
                                  Info
                                </button>
                                <button
                                  disabled={isReadOnly}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setActiveMenuId(null);
                                    onDeleteClick(invoice.id);
                                  }}
                                  className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 font-semibold flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                  Delete
                                </button>
                              </motion.div>
                            </>
                          )}
                        </AnimatePresence>
                      </td>
                    </tr>

                    {/* Mobile / Tablet Card Row */}
                    <tr className="xl:hidden bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-md transition-shadow cursor-pointer block p-0 text-left" onClick={() => router.push(`/dashboard/invoices/${invoice.id}`)}>
                      <td className="block w-full p-4 border-b border-slate-100">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1">Invoice No & Date</p>
                            <p className="text-[15px] font-bold font-mono text-[#1a2538]">{invoice.invoice_number || "—"}</p>
                            <p className="text-sm font-medium text-slate-500 mt-0.5">{formatDate(invoice.invoice_date)}</p>
                          </div>
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold border shadow-sm ${invoice.status === "PAID"
                              ? "bg-green-50 text-green-700 border-green-200"
                              : invoice.status === "PARTIAL"
                                ? "bg-yellow-50 text-yellow-700 border-yellow-200"
                                : "bg-red-50 text-red-700 border-red-200"
                              }`}
                          >
                            {invoice.status || "UNPAID"}
                          </span>
                        </div>
                      </td>
                      <td className="block w-full p-4 border-b border-slate-100">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1">Total Amount</p>
                            <p className="text-lg font-bold text-[#1a2538]">{formatCurrency(invoice.total)}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1">Paid Amount</p>
                            <p className="text-[15px] font-semibold text-green-600">{formatCurrency(invoice.paid_amount || invoice.paid || 0)}</p>
                          </div>
                        </div>
                      </td>
                      <td className="block w-full p-4" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-slate-500">View details</span>
                          <div className="relative">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveMenuId(activeMenuId === invoice.id ? null : invoice.id);
                              }}
                              className="p-2 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-xl transition-colors border border-blue-100"
                            >
                              <MoreVertical className="h-5 w-5" />
                            </button>

                            <AnimatePresence>
                              {activeMenuId === invoice.id && (
                                <>
                                  <div className="fixed inset-0 z-10" onClick={() => setActiveMenuId(null)} />
                                  <motion.div
                                    initial={{ opacity: 0, y: 5 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: 5 }}
                                    className="absolute right-0 mt-1 w-32 bg-white rounded-xl shadow-lg border border-slate-200 z-20 py-1.5 overflow-hidden text-left"
                                  >
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setActiveMenuId(null);
                                        router.push(`/dashboard/invoices/${invoice.id}`);
                                      }}
                                      className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                                    >
                                      View
                                    </button>
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setActiveMenuId(null);
                                        onInfoClick(invoice);
                                      }}
                                      className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                                    >
                                      Info
                                    </button>
                                    <button
                                      disabled={isReadOnly}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setActiveMenuId(null);
                                        onDeleteClick(invoice.id);
                                      }}
                                      className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 font-semibold flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                      Delete
                                    </button>
                                  </motion.div>
                                </>
                              )}
                            </AnimatePresence>
                          </div>
                        </div>
                      </td>
                    </tr>
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <PaginationControls
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={safeInvoices.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
        />
      </div>
    </div>
  );
}

const RecordInfoModal = ({ type, record, loading, onClose }) => {
  const formatRoleName = (role) => {
    if (!role) return "—";
    return role
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(" ");
  };

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case "MAIN_ADMIN":
      case "OWNER":
        return "bg-purple-50 text-purple-700 border-purple-100";
      case "BRANCH_ADMIN":
        return "bg-blue-50 text-blue-700 border-blue-100";
      case "DOCTOR":
        return "bg-emerald-50 text-emerald-700 border-emerald-100";
      case "RECEPTIONIST":
        return "bg-amber-50 text-amber-700 border-amber-100";
      default:
        return "bg-slate-50 text-slate-700 border-slate-100";
    }
  };

  const getTitle = () => {
    switch (type) {
      case "consultation": return "Consultation Details";
      case "treatment-plan": return "Treatment Plan Details";
      case "appointment": return "Appointment Details";
      case "invoice": return "Invoice Details";
      default: return "Record Details";
    }
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/50 p-4 animate-in fade-in duration-200">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden flex flex-col max-h-[90vh] border border-slate-100"
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-slate-50 to-white">
          <h3 className="font-bold text-[#1a2538] text-[20px] leading-tight flex items-center gap-2">
            <FileText className="h-5 w-5 text-blue-500" />
            {getTitle()}
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-left">
          {loading && !record ? (
            <div className="flex flex-col items-center justify-center py-12 gap-3">
              <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
              <p className="text-sm font-semibold text-slate-500">Loading details from server...</p>
            </div>
          ) : !record ? (
            <div className="text-center py-12 text-slate-500">
              Failed to load record details.
            </div>
          ) : (
            <>
              {/* Record Metadata Fields */}
              <div className="grid grid-cols-2 gap-x-6 gap-y-4 text-sm">
                {type === "consultation" && (
                  <>
                    <DetailItem label="Consultation Date" value={formatDate(record.consultation_date)} />
                    <DetailItem label="Doctor" value={formatDoctorName(record.doctor)} />
                    <DetailItem label="Dental Chart Type" value={record.dental_chart_type} />
                    <DetailItem label="Status" value={record.is_completed ? "Completed" : "Open"} isBadge badgeColor={record.is_completed ? "bg-green-50 text-green-700 border-green-100" : "bg-yellow-50 text-yellow-700 border-yellow-100"} />
                  </>
                )}

                {type === "treatment-plan" && (
                  <>
                    <DetailItem label="Plan Title" value={record.title || "Untitled Plan"} />
                    <DetailItem label="Status" value={record.status || "ACTIVE"} isBadge badgeColor={record.status === "COMPLETED" ? "bg-green-50 text-green-700 border-green-100" : "bg-blue-50 text-blue-700 border-blue-100"} />
                    <DetailItem label="Total Cost" value={formatCurrency(record.total_cost || 0)} />
                    <DetailItem label="Total Phases" value={record.total_phases || 0} />
                  </>
                )}

                {type === "appointment" && (
                  <>
                    <DetailItem label="Scheduled At" value={`${formatDate(record.scheduled_at)} ${formatTime(record.scheduled_at)}`} />
                    <DetailItem label="Duration" value={`${record.duration_minutes} minutes`} />
                    <DetailItem label="Doctor" value={formatDoctorName(record.doctor)} />
                    <DetailItem label="Branch" value={record.branch?.name || "—"} />
                    <DetailItem label="Status" value={record.status || "Scheduled"} isBadge badgeColor={record.status === "COMPLETED" ? "bg-green-50 text-green-700 border-green-100" : record.status === "CONFIRMED" ? "bg-blue-50 text-blue-700 border-blue-100" : "bg-yellow-50 text-yellow-700 border-yellow-100"} />
                    {record.cancellation_reason && (
                      <div className="col-span-2">
                        <DetailItem label="Cancellation Reason" value={record.cancellation_reason} className="text-red-600" />
                      </div>
                    )}
                  </>
                )}

                {type === "invoice" && (
                  <>
                    <DetailItem label="Invoice No." value={record.invoice_number} />
                    <DetailItem label="Invoice Date" value={formatDate(record.invoice_date)} />
                    <DetailItem label="Status" value={record.status || "UNPAID"} isBadge badgeColor={record.status === "PAID" ? "bg-green-50 text-green-700 border-green-100" : record.status === "PARTIAL" || record.status === "PARTIALLY_PAID" ? "bg-yellow-50 text-yellow-700 border-yellow-100" : "bg-red-50 text-red-700 border-red-100"} />
                    <DetailItem label="Discount" value={formatCurrency(record.discount || 0)} />
                    <DetailItem label="GST" value={`${record.gst_percentage || 0}% (${formatCurrency(record.gst_amount || 0)})`} />
                    <DetailItem label="Total Amount" value={formatCurrency(record.total || 0)} className="font-bold text-[#1a2538]" />
                    <DetailItem label="Paid Amount" value={formatCurrency(record.paid_amount || 0)} className="text-green-600 font-bold" />
                    <DetailItem label="Pending Balance" value={formatCurrency(record.pending_amount || 0)} className="text-red-600 font-bold" />
                  </>
                )}
              </div>

              {/* Creator Info Section */}
              <div className="mt-6 pt-6 border-t border-slate-100 bg-slate-50/50 rounded-xl p-4 border border-slate-100">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Created By Info</p>
                {record.created_by ? (
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
                      {(record.created_by.first_name || "U").charAt(0)}
                    </div>
                    <div>
                      <p className="text-[15px] font-bold text-slate-800">
                        {record.created_by.first_name} {record.created_by.last_name}
                      </p>
                      <span className={`inline-block text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 mt-1 rounded border ${getRoleBadgeColor(record.created_by.role)}`}>
                        {formatRoleName(record.created_by.role)}
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm font-semibold text-slate-500">Creator information not available.</p>
                )}
              </div>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
};

const DetailItem = ({ label, value, isBadge, badgeColor, className = "" }) => {
  return (
    <div className="space-y-1">
      <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">{label}</span>
      {isBadge ? (
        <span className={`inline-block px-2.5 py-0.5 text-xs font-bold rounded-full border ${badgeColor}`}>
          {value}
        </span>
      ) : (
        <span className={`block font-semibold text-slate-700 ${className}`}>{value}</span>
      )}
    </div>
  );
};

