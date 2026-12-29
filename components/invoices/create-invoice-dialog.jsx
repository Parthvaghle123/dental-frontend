"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Loader2, Plus, Receipt, ChevronsUpDown, Building2, Trash2, Stethoscope, Activity } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { CustomDatePicker } from "@/components/ui/custom-date-picker";
import { formatDoctorName } from "@/lib/consultation-constants";

const CustomSelect = ({ value, onChange, options, icon: Icon, className = "", placeholder = "Select..." }) => {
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
        className="flex items-center justify-between w-full min-h-[46px] px-4 py-2 border border-slate-200 rounded-xl text-sm bg-slate-50 cursor-pointer focus-within:ring-4 focus-within:ring-blue-500/10 focus-within:border-blue-500 focus-within:bg-white transition-all hover:bg-slate-100/50"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-2.5 truncate pr-4">
          {Icon && <Icon className="h-4 w-4 text-slate-400 shrink-0" />}
          <span className={`font-medium truncate ${selectedOption ? 'text-slate-700' : 'text-slate-400 font-normal'}`}>
            {selectedOption?.label || placeholder}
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

export default function CreateInvoiceDialog({ isOpen, onClose, patientId, patientName, patientBranchId, onSuccess, editInvoice }) {
  const [loading, setLoading] = useState(false);
  const [branches, setBranches] = useState([]);

  const [consultations, setConsultations] = useState([]);
  const [treatmentPlans, setTreatmentPlans] = useState([]);

  const [formData, setFormData] = useState({
    branch_id: "",
    consultation_id: "",
    treatment_plan_id: "",
    invoice_date: new Date().toISOString().split("T")[0],
    consultation_fee: 0,
    other_amount: 0,
    discount: 0,
    gst_percentage: 0,
    notes: "",
    line_items: [
      {
        description: "",
        tooth_numbers: "",
        quantity: 1,
        unit_cost: 0,
        discount: 0
      }
    ]
  });

  useEffect(() => {
    if (editInvoice && isOpen) {
      setFormData({
        branch_id: editInvoice.branch_id || "",
        consultation_id: editInvoice.consultation_id || "",
        treatment_plan_id: editInvoice.treatment_plan_id || "",
        invoice_date: editInvoice.invoice_date ? editInvoice.invoice_date.split("T")[0] : new Date().toISOString().split("T")[0],
        consultation_fee: editInvoice.consultation_fee || 0,
        other_amount: editInvoice.other_amount || 0,
        discount: editInvoice.discount || 0,
        gst_percentage: editInvoice.gst_percentage || 0,
        notes: editInvoice.notes || "",
        line_items: editInvoice.line_items?.length > 0 ? editInvoice.line_items.map(item => ({
          description: item.description || "",
          tooth_numbers: item.tooth_numbers || "",
          quantity: item.quantity || 1,
          unit_cost: item.unit_cost || 0,
          discount: item.discount || 0
        })) : [
          {
            description: "",
            tooth_numbers: "",
            quantity: 1,
            unit_cost: 0,
            discount: 0
          }
        ]
      });
    } else if (isOpen && !editInvoice) {
      setFormData({
        branch_id: "",
        consultation_id: "",
        treatment_plan_id: "",
        invoice_date: new Date().toISOString().split("T")[0],
        consultation_fee: 0,
        other_amount: 0,
        discount: 0,
        gst_percentage: 0,
        notes: "",
        line_items: [
          {
            description: "",
            tooth_numbers: "",
            quantity: 1,
            unit_cost: 0,
            discount: 0
          }
        ]
      });
    }
  }, [isOpen, editInvoice]);

  // Calculate totals
  const lineItemsTotal = formData.line_items.reduce((acc, item) => {
    return acc + ((Number(item.unit_cost) || 0) * (Number(item.quantity) || 1)) - (Number(item.discount) || 0);
  }, 0);

  const subtotal = lineItemsTotal + (Number(formData.consultation_fee) || 0) + (Number(formData.other_amount) || 0);
  const afterDiscount = Math.max(0, subtotal - (Number(formData.discount) || 0));
  const total = afterDiscount;

  useEffect(() => {
    if (isOpen) {
      const fetchBranches = async () => {
        try {
          const res = await apiFetch("/branches");
          if (res.ok) {
            const data = await res.json();
            const branchList = data.data || data;
            setBranches(branchList);
            if (branchList.length > 0 && !editInvoice) {
              const storedId = typeof window !== 'undefined' ? localStorage.getItem('active_branch_id') : null;
              let defaultBranch = (storedId && storedId !== "all" && branchList.find(b => b.id === storedId)) ? storedId : null;
              
              if (!defaultBranch && patientBranchId) {
                defaultBranch = branchList.find(b => b.id === patientBranchId) ? patientBranchId : null;
              }
              
              if (!defaultBranch) {
                defaultBranch = branchList[0].id;
              }
              setFormData(prev => ({ ...prev, branch_id: defaultBranch }));
            }
          }
        } catch (err) {
          console.error("Failed to fetch branches", err);
        }
      };

      const fetchConsultationsAndPlans = async () => {
        if (!patientId) return;
        try {
          const [consRes, tpRes] = await Promise.all([
            apiFetch(`/consultations?patient_id=${patientId}`),
            apiFetch(`/treatment-plans?patient_id=${patientId}`)
          ]);

          if (consRes.ok) {
            const data = await consRes.json();
            setConsultations(Array.isArray(data.data?.items) ? data.data.items : Array.isArray(data.data) ? data.data : []);
          }

          if (tpRes.ok) {
            const data = await tpRes.json();
            setTreatmentPlans(Array.isArray(data.data?.items) ? data.data.items : Array.isArray(data.data) ? data.data : []);
          }
        } catch (err) {
          console.error("Failed to fetch history", err);
        }
      };

      fetchBranches();
      fetchConsultationsAndPlans();
    }
  }, [isOpen, patientId]);

  if (!isOpen) return null;

  const handleLinkConsultation = async (id) => {
    setFormData(prev => ({ ...prev, consultation_id: id }));
    if (!id) return;

    try {
      const res = await apiFetch(`/consultations/${id}`);
      if (res.ok) {
        const data = await res.json();
        const consData = data.data || data;

        let docFee = 0;

        // Fetch doctor's profile to get their fee
        const doctorId = consData.doctor_id || consData.doctor?.id;
        if (doctorId) {
          try {
            const profileRes = await apiFetch(`/doctors/${doctorId}/profile`);
            if (profileRes.ok) {
              const profileData = await profileRes.json();
              if (profileData.data?.default_consultation_fee) {
                docFee = profileData.data.default_consultation_fee;
              }
            }
          } catch (e) {
            console.error("Failed to fetch doctor profile", e);
          }
        }

        // Auto-fill consultation fee
        setFormData(prev => ({ ...prev, consultation_fee: docFee }));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleLinkTreatmentPlan = async (id) => {
    setFormData(prev => ({ ...prev, treatment_plan_id: id }));
    if (!id) return;

    try {
      const res = await apiFetch(`/treatment-plans/${id}`);
      if (res.ok) {
        const data = await res.json();
        const tpData = data.data || data;

        if (tpData.phases && tpData.phases.length > 0) {
          const newItems = tpData.phases.map(p => ({
            description: p.title ? `${p.title} - Phase ${p.phase_number}` : `Phase ${p.phase_number}`,
            tooth_numbers: p.tooth_numbers || "",
            quantity: Number(p.quantity) || 1,
            unit_cost: Number(p.cost) || 0,
            discount: 0
          }));
          setFormData(prev => ({
            ...prev,
            line_items: newItems,
            discount: Number(tpData.discount) || prev.discount
          }));
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddLineItem = () => {
    setFormData(prev => ({
      ...prev,
      line_items: [
        ...prev.line_items,
        { description: "", tooth_numbers: "", quantity: 1, unit_cost: 0, discount: 0 }
      ]
    }));
  };

  const handleRemoveLineItem = (index) => {
    setFormData(prev => ({
      ...prev,
      line_items: prev.line_items.filter((_, i) => i !== index)
    }));
  };

  const updateLineItem = (index, field, value) => {
    setFormData(prev => {
      const newItems = [...prev.line_items];
      newItems[index] = { ...newItems[index], [field]: value };
      return { ...prev, line_items: newItems };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.branch_id) {
      toast.error("Please select a branch");
      return;
    }
    if (formData.line_items.length === 0 && Number(formData.consultation_fee) === 0 && Number(formData.other_amount) === 0) {
      toast.error("Invoice must have at least one line item, consultation fee, or other amount");
      return;
    }

    // Filter out completely empty line items
    const validLineItems = formData.line_items.filter(item => item.description || Number(item.unit_cost) > 0);

    setLoading(true);
    try {
      const payload = {
        patient_id: patientId,
        branch_id: formData.branch_id,
        consultation_id: formData.consultation_id || undefined,
        treatment_plan_id: formData.treatment_plan_id || undefined,
        invoice_date: formData.invoice_date,
        consultation_fee: Number(formData.consultation_fee) || 0,
        other_amount: Number(formData.other_amount) || 0,
        discount: Number(formData.discount) || 0,
        notes: formData.notes,
        line_items: validLineItems.map(item => ({
          description: item.description,
          tooth_numbers: item.tooth_numbers,
          quantity: Number(item.quantity) || 1,
          unit_cost: Number(item.unit_cost) || 0,
          discount: Number(item.discount) || 0
        }))
      };

      const url = editInvoice ? `/invoices/${editInvoice.id}` : "/invoices";
      const method = editInvoice ? "PUT" : "POST";

      const res = await apiFetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const data = await res.json();
        toast.success(`Invoice ${editInvoice ? "updated" : "created"} successfully`);
        onSuccess(data.data || data);
      } else {
        const errData = await res.json().catch(() => null);
        toast.error(errData?.message || `Failed to ${editInvoice ? "update" : "create"} invoice`);
      }
    } catch (err) {
      console.error(err);
      toast.error(`Failed to ${editInvoice ? "update" : "create"} invoice`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-slate-900/40"
        onClick={onClose}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50 rounded-t-2xl shrink-0">
          <h3 className="text-xl font-bold text-slate-900 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0 border border-blue-200/50">
              <Receipt size={20} />
            </div>
            <div>
              {editInvoice ? "Edit Invoice" : "Create Invoice"}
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

        {/* Content */}
        <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">Invoice Date <span className="text-red-500">*</span></label>
              <CustomDatePicker
                portal
                clearable={false}
                date={formData.invoice_date}
                setDate={(val) => setFormData({ ...formData, invoice_date: val })}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">Treatment Plan</label>
              <CustomSelect
                value={formData.treatment_plan_id || ""}
                onChange={(val) => handleLinkTreatmentPlan(val)}
                options={[
                  { value: "", label: "None" },
                  ...treatmentPlans.map(tp => ({
                    value: tp.id,
                    label: `${new Date(tp.created_at).toLocaleDateString()} - ${tp.title}`
                  }))
                ]}
                icon={Activity}
                placeholder="Select Treatment Plan"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 pt-4 border-t border-slate-100">
            <div className="space-y-1.5 md:col-span-2">
              <label className="text-sm font-semibold text-slate-700">Consultation</label>
              <CustomSelect
                value={formData.consultation_id || ""}
                onChange={(val) => handleLinkConsultation(val)}
                options={[
                  { value: "", label: "None" },
                  ...consultations.map(c => ({
                    value: c.id,
                    label: `${new Date(c.consultation_date).toLocaleDateString()} - ${formatDoctorName(c.doctor)}${c.chief_complaint ? ` - ${c.chief_complaint}` : ""}`
                  }))
                ]}
                icon={Stethoscope}
                placeholder="Select Consultation"
              />
            </div>
          </div>

          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Treatment Plan Items</h4>
            </div>

            <div className="space-y-4">
              {formData.line_items.map((item, idx) => (
                <div key={idx} className="p-4 bg-slate-50 border border-slate-200 rounded-xl relative group">

                  <div className="grid grid-cols-12 gap-4">
                    <div className="col-span-12 md:col-span-5 space-y-1.5">
                      <label className="text-xs font-semibold text-slate-600">Description</label>
                      <input
                        type="text"
                        value={item.description}
                        onChange={(e) => updateLineItem(idx, "description", e.target.value)}
                        placeholder="Procedure or item description"
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                      />
                    </div>
                    <div className="col-span-6 md:col-span-2 space-y-1.5">
                      <label className="text-xs font-semibold text-slate-600">Tooth Nos.</label>
                      <input
                        type="text"
                        value={item.tooth_numbers}
                        onChange={(e) => updateLineItem(idx, "tooth_numbers", e.target.value)}
                        placeholder="e.g. 14, 15"
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                      />
                    </div>
                    <div className="col-span-6 md:col-span-1 space-y-1.5">
                      <label className="text-xs font-semibold text-slate-600">Qty</label>
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => updateLineItem(idx, "quantity", e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                      />
                    </div>
                    <div className="col-span-6 md:col-span-2 space-y-1.5">
                      <label className="text-xs font-semibold text-slate-600">Unit Cost (₹)</label>
                      <input
                        type="number"
                        min="0"
                        value={item.unit_cost}
                        onChange={(e) => updateLineItem(idx, "unit_cost", e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                      />
                    </div>
                    <div className="col-span-6 md:col-span-2 space-y-1.5">
                      <label className="text-xs font-semibold text-slate-600">Discount (₹)</label>
                      <input
                        type="number"
                        min="0"
                        placeholder="0.00"
                        value={(!item.discount || Number(item.discount) === 0) ? "" : item.discount}
                        onChange={(e) => updateLineItem(idx, "discount", e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                      />
                    </div>
                  </div>
                </div>
              ))}
              {formData.line_items.length === 0 && (
                <div className="text-center py-6 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50">
                  <p className="text-sm text-slate-500 font-medium">No line items added. Link a Treatment Plan to auto-fill.</p>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Additional Details</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-600 whitespace-nowrap">Consultation Fee (₹)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0.00"
                    value={(!formData.consultation_fee || Number(formData.consultation_fee) === 0) ? "" : formData.consultation_fee}
                    onChange={(e) => setFormData({ ...formData, consultation_fee: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-600 whitespace-nowrap">Other Amount (₹)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0.00"
                    value={(!formData.other_amount || Number(formData.other_amount) === 0) ? "" : formData.other_amount}
                    onChange={(e) => setFormData({ ...formData, other_amount: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-xs font-semibold text-slate-600">Overall Discount (₹)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0.00"
                    value={(!formData.discount || Number(formData.discount) === 0) ? "" : formData.discount}
                    onChange={(e) => setFormData({ ...formData, discount: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
              </div>
              <div className="space-y-1.5 pt-2">
                <label className="text-xs font-semibold text-slate-600">Notes (Optional)</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={2}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none"
                  placeholder="Any additional information..."
                />
              </div>
            </div>

            <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-6 flex flex-col justify-center">
              <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">Invoice Summary</h4>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-500">Treatment Plan Items</span>
                  <span className="font-medium text-slate-900">₹{lineItemsTotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-500">Consultation Fee</span>
                  <span className="font-medium text-slate-900">₹{(Number(formData.consultation_fee) || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-500">Other Amount</span>
                  <span className="font-medium text-slate-900">₹{(Number(formData.other_amount) || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center text-sm border-t border-slate-100 pt-3">
                  <span className="text-slate-500 font-medium">Subtotal</span>
                  <span className="font-bold text-slate-900">₹{subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center text-sm text-red-600">
                  <span className="font-medium">Overall Discount</span>
                  <span className="font-bold">-₹{(Number(formData.discount) || 0).toLocaleString()}</span>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 flex justify-between items-end">
                <span className="text-base font-bold text-slate-700">Total Amount</span>
                <span className="text-3xl font-black text-blue-600">₹{Math.round(total).toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-end gap-3 bg-slate-50/50 rounded-b-2xl shrink-0">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="h-11 px-6 rounded-xl font-bold"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={loading}
            className="h-11 px-8 rounded-xl font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20"
          >
            {loading ? (
              <span className="flex items-center gap-2"><Loader2 size={18} className="animate-spin" /> Saving...</span>
            ) : (
              <span className="flex items-center gap-2"><Receipt size={18} /> {editInvoice ? "Update Invoice" : "Create Invoice"}</span>
            )}
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
