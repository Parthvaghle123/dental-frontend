"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Activity, ChevronsUpDown, Loader2, Plus, Stethoscope, User, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { CustomDatePicker } from "@/components/ui/custom-date-picker";
import { apiFetch } from "@/lib/api";
import { formatDoctorName } from "@/lib/consultation-constants";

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

export default function CreateConsultationDialog({ patientId, patientName, patientBranchId, onClose, onSuccess }) {
  const router = useRouter();
  const [branches, setBranches] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    doctor_id: "",
    consultation_date: new Date().toISOString().split("T")[0],
    chief_complaint: "",
    dental_chart_type: "ADULT",
  });

  useEffect(() => {
    let isCurrent = true;
    const loadList = async (endpoint, setList, skipCache) => {
      try {
        const res = await apiFetch(endpoint, { skipCache });
        if (!res.ok) return;
        const { data } = await res.json();
        if (!isCurrent) return;
        setList(data || []);
        if (res.fromCache) loadList(endpoint, setList, true);
      } catch (err) {
        console.error(err);
      }
    };
    loadList("/branches", setBranches, false);
    loadList("/staff?role=DOCTOR&is_active=true", setDoctors, false);
    return () => {
      isCurrent = false;
    };
  }, []);

  const activeBranchId = typeof window !== "undefined" ? localStorage.getItem("active_branch_id") : null;
  const branch = branches.find((b) => b.id === activeBranchId) || branches.find((b) => b.id === patientBranchId) || branches[0];
  const availableDoctors = doctors.filter((d) => d.branches?.some((b) => b.id === branch?.id));
  const doctorId = (availableDoctors.find((d) => d.id === form.doctor_id) || availableDoctors[0])?.id || "";

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!branch || !doctorId) {
      toast.error("Please select branch and doctor");
      return;
    }

    setCreating(true);
    try {
      const res = await apiFetch("/consultations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, branch_id: branch.id, doctor_id: doctorId, patient_id: patientId }),
      });
      if (res.ok) {
        const { data } = await res.json();
        toast.success("Consultation created successfully!");
        onSuccess(data);
      } else {
        const errData = await res.json().catch(() => null);
        toast.error(errData?.message || "Failed to create consultation");
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to create consultation");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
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
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg"
      >
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50 rounded-t-2xl">
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0 border border-blue-200/50">
              <Stethoscope size={20} />
            </div>
            <div>
              New Consultation
              {patientName && <p className="text-xs font-medium text-slate-500">For {patientName}</p>}
            </div>
          </h3>
          <button
            onClick={() => onClose()}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-200 hover:text-slate-700 transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-slate-700">Doctor <span className="text-red-500">*</span></label>
            <CustomSelect
              value={doctorId}
              onChange={(val) => setForm({ ...form, doctor_id: val })}
              options={availableDoctors.map(d => ({ value: d.id, label: formatDoctorName(d) }))}
              icon={User}
              className="w-full"
              footerAction={(close) => (
                <button
                  type="button"
                  onClick={() => {
                    close();
                    onClose();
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
                date={form.consultation_date}
                setDate={(val) => setForm({ ...form, consultation_date: val })}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">Chart Type</label>
              <CustomSelect
                value={form.dental_chart_type}
                onChange={(val) => setForm({ ...form, dental_chart_type: val })}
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
              value={form.chief_complaint}
              onChange={(e) => setForm({ ...form, chief_complaint: e.target.value })}
              rows={3}
              placeholder="Enter patient's primary concern..."
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/20 focus-visible:border-blue-500 focus-visible:bg-white focus-visible:ring-offset-0 shadow-sm transition-all resize-none font-medium text-slate-700 placeholder:font-normal"
            />
          </div>

          <div className="flex gap-3 pt-3">
            <Button
              type="button"
              onClick={() => onClose()}
              className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl h-12 font-bold transition-colors cursor-pointer border border-slate-200"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={creating}
              className="flex-[2] bg-blue-600 hover:bg-blue-700 text-white rounded-xl h-12 font-bold transition-colors cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed shadow-md shadow-blue-500/20 flex items-center justify-center gap-2"
            >
              {creating ? (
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
  );
}
