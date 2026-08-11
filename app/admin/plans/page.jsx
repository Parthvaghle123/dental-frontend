"use client";

import React, { useEffect, useState } from "react";
import {
  ClipboardList,
  Plus,
  Edit2,
  Trash2,
  Loader2,
  CheckCircle,
  XCircle,
  X,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { toast } from "sonner";

export default function AdminPlansPage() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Form states
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [priceMonthly, setPriceMonthly] = useState("");
  const [type, setType] = useState("SOFTWARE");
  const [maxBranches, setMaxBranches] = useState("");
  const [maxPatients, setMaxPatients] = useState("");
  const [maxAppointments, setMaxAppointments] = useState("");
  const [razorpayPlanId, setRazorpayPlanId] = useState("");
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    loadPlans();
  }, []);

  async function loadPlans() {
    try {
      const res = await apiFetch("/admin/plans");
      if (res.ok) {
        const data = await res.json();
        setPlans(data.data || data);
      }
    } catch (err) {
      console.error("Failed to load plans:", err);
    } finally {
      setLoading(false);
    }
  }

  function openCreateModal() {
    setEditingPlan(null);
    setName("");
    setDescription("");
    setPriceMonthly("");
    setType("SOFTWARE");
    setMaxBranches("");
    setMaxPatients("");
    setMaxAppointments("");
    setRazorpayPlanId("");
    setIsActive(true);
    setIsModalOpen(true);
  }

  function openEditModal(plan) {
    setEditingPlan(plan);
    setName(plan.name || "");
    setDescription(plan.description || "");
    setPriceMonthly(String(plan.price_monthly || ""));
    setType(plan.type || "SOFTWARE");
    setMaxBranches(plan.max_branches !== null && plan.max_branches !== undefined ? String(plan.max_branches) : "");
    setMaxPatients(plan.max_patients !== null && plan.max_patients !== undefined ? String(plan.max_patients) : "");
    setMaxAppointments(plan.max_appointments !== null && plan.max_appointments !== undefined ? String(plan.max_appointments) : "");
    setRazorpayPlanId(plan.razorpay_plan_id || "");
    setIsActive(plan.is_active !== false);
    setIsModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!name || !priceMonthly) {
      toast.error("Name and monthly price are required.");
      return;
    }

    setSubmitting(true);
    const payload = {
      name,
      description: description || null,
      price_monthly: Number(priceMonthly),
      type,
      max_branches: maxBranches !== "" ? Number(maxBranches) : null,
      max_patients: maxPatients !== "" ? Number(maxPatients) : null,
      max_appointments: maxAppointments !== "" ? Number(maxAppointments) : null,
      razorpay_plan_id: razorpayPlanId || null,
      is_active: isActive,
    };

    try {
      let res;
      if (editingPlan) {
        res = await apiFetch(`/admin/plans/${editingPlan.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        res = await apiFetch("/admin/plans", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      if (res.ok) {
        toast.success(`Plan ${editingPlan ? "updated" : "created"} successfully.`);
        setIsModalOpen(false);
        loadPlans();
      } else {
        const errData = await res.json();
        throw new Error(errData.message || "Failed to save plan.");
      }
    } catch (err) {
      toast.error(err.message || "An error occurred while saving the plan.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(planId) {
    if (!confirm("Are you sure you want to deactivate this plan?")) return;
    try {
      const res = await apiFetch(`/admin/plans/${planId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        toast.success("Plan deactivated successfully.");
        loadPlans();
      } else {
        throw new Error("Failed to deactivate plan.");
      }
    } catch (err) {
      toast.error(err.message || "Error deactivating plan.");
    }
  }

  if (loading) {
    return (
      <div className="flex h-[60vh] flex-col items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        <p className="mt-4 text-sm font-semibold text-gray-500">Loading subscription plans...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto relative">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Plan Management</h1>
          <p className="text-sm text-gray-500 mt-1">Configure application subscription plans, limits, and prices for clinics.</p>
        </div>
        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 h-10 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/20 leading-none cursor-pointer shrink-0"
        >
          <Plus className="h-4 w-4" /> Create New Plan
        </button>
      </div>

      {/* Grid of Plans */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {plans.length > 0 ? (
          plans.map((plan) => (
            <div
              key={plan.id}
              className={`bg-white border rounded-2xl p-6 flex flex-col justify-between hover:shadow-md transition-all duration-300 ${
                plan.is_active ? "border-gray-150" : "border-red-100 bg-red-50/10 opacity-75"
              }`}
            >
              <div>
                <div className="flex items-start justify-between">
                  <div>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-100">
                      {plan.type}
                    </span>
                    <h3 className="text-lg font-bold text-gray-900 mt-2 tracking-tight">{plan.name}</h3>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {plan.is_active ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                        <CheckCircle className="h-3 w-3" /> Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-full border border-red-100">
                        <XCircle className="h-3 w-3" /> Inactive
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex items-baseline">
                  <span className="text-3xl font-extrabold text-gray-900">₹{Math.round(plan.price_monthly)}</span>
                  <span className="text-gray-400 text-sm font-medium ml-1">/ month</span>
                </div>

                {plan.description && (
                  <p className="text-xs text-gray-500 mt-3.5 leading-relaxed">{plan.description}</p>
                )}

                {/* Plan limits list */}
                <div className="mt-5 pt-5 border-t border-gray-100 space-y-2.5 text-xs text-gray-600">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Max Branches</span>
                    <span className="font-bold text-gray-800">
                      {plan.max_branches !== null ? plan.max_branches : "Unlimited"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Max Patients</span>
                    <span className="font-bold text-gray-800">
                      {plan.max_patients !== null ? plan.max_patients : "Unlimited"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Max Appointments</span>
                    <span className="font-bold text-gray-800">
                      {plan.max_appointments !== null ? plan.max_appointments : "Unlimited"}
                    </span>
                  </div>
                  {plan.razorpay_plan_id && (
                    <div className="flex justify-between">
                      <span className="text-gray-400">Razorpay ID</span>
                      <span className="font-mono text-[10px] text-gray-500 truncate max-w-[140px]" title={plan.razorpay_plan_id}>
                        {plan.razorpay_plan_id}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="mt-6 pt-5 border-t border-gray-100 flex items-center justify-end gap-3.5">
                <button
                  onClick={() => openEditModal(plan)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700 bg-blue-50 px-2.5 py-1.5 rounded-lg border border-blue-100 cursor-pointer focus:outline-none transition-colors"
                >
                  <Edit2 className="h-3 w-3" /> Edit
                </button>
                {plan.is_active && (
                  <button
                    onClick={() => handleDelete(plan.id)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-red-600 hover:text-red-700 bg-red-50 px-2.5 py-1.5 rounded-lg border border-red-100 cursor-pointer focus:outline-none transition-colors"
                  >
                    <Trash2 className="h-3 w-3" /> Deactivate
                  </button>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full py-12 text-center text-gray-400 text-sm">
            No plans configured. Create one above to get started.
          </div>
        )}
      </div>

      {/* Modal Backdrop & Dialog */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-gray-150 overflow-hidden flex flex-col transform transition-all duration-300 scale-100">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-base font-bold text-gray-900">
                {editingPlan ? "Edit Subscription Plan" : "Create New Subscription Plan"}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 hover:bg-slate-100 rounded-lg text-gray-400 hover:text-gray-600 transition-colors cursor-pointer focus:outline-none"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto max-h-[75vh]">
              {/* Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Plan Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Pro Plan"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-10 w-full px-3 text-sm border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-slate-400"
                />
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Description</label>
                <textarea
                  placeholder="Summarize the plan perks/features..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows="3"
                  className="w-full p-3 text-sm border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-slate-400 resize-none"
                />
              </div>

              {/* Price & Type */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Monthly Price (INR) *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    placeholder="1999"
                    value={priceMonthly}
                    onChange={(e) => setPriceMonthly(e.target.value)}
                    className="h-10 w-full px-3 text-sm border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-slate-400"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Plan Type</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="h-10 w-full px-3 text-sm border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-800"
                  >
                    <option value="SOFTWARE">SOFTWARE</option>
                    <option value="MARKETING">MARKETING</option>
                    <option value="BUNDLE">BUNDLE</option>
                  </select>
                </div>
              </div>

              {/* Feature Limits */}
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Max Branches</label>
                  <input
                    type="number"
                    min="1"
                    placeholder="Unlimited"
                    value={maxBranches}
                    onChange={(e) => setMaxBranches(e.target.value)}
                    className="h-10 w-full px-3 text-sm border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-slate-400"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Max Patients</label>
                  <input
                    type="number"
                    min="1"
                    placeholder="Unlimited"
                    value={maxPatients}
                    onChange={(e) => setMaxPatients(e.target.value)}
                    className="h-10 w-full px-3 text-sm border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-slate-400"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Max Appts</label>
                  <input
                    type="number"
                    min="1"
                    placeholder="Unlimited"
                    value={maxAppointments}
                    onChange={(e) => setMaxAppointments(e.target.value)}
                    className="h-10 w-full px-3 text-sm border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-slate-400"
                  />
                </div>
              </div>

              {/* Razorpay Plan ID */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Razorpay Plan ID</label>
                <input
                  type="text"
                  placeholder="e.g. plan_N123xyz"
                  value={razorpayPlanId}
                  onChange={(e) => setRazorpayPlanId(e.target.value)}
                  className="h-10 w-full px-3 text-sm border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-slate-400"
                />
              </div>

              {/* Active Toggle */}
              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="h-4 w-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
                />
                <label htmlFor="isActive" className="text-sm font-semibold text-slate-700 cursor-pointer">
                  Plan is currently active and selectable
                </label>
              </div>

              {/* Footer Buttons */}
              <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="h-10 px-4 border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold rounded-xl transition-all cursor-pointer focus:outline-none"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="h-10 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/20 inline-flex items-center gap-2 cursor-pointer"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  Save Plan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
