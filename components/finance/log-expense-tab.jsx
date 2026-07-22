"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Loader2,
  Plus,
  ChevronDown,
  Check,
  Building2,
  Tag,
  Calendar,
  IndianRupee,
  CreditCard,
  Store,
  FileText,
  ClipboardList,
  Info,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { CustomDatePicker } from "@/components/ui/custom-date-picker";
import { PAYMENT_MODES, PAYMENT_MODE_COLORS } from "@/lib/finance-utils";
import { TabPageHeader, PAYMENT_ICONS } from "./finance-ui";
import AddCategoryDialog from "./add-category-dialog";

const emptyForm = (defaultBranchId = "") => ({
  branch_id: defaultBranchId,
  category_id: "",
  amount: "",
  expense_date: new Date().toISOString().split("T")[0],
  payment_mode: "CASH",
  vendor_name: "",
  description: "",
});

function FormField({ label, required, icon: Icon, children }) {
  return (
    <div>
      <label className="flex items-center gap-1.5 text-sm font-medium text-slate-700 mb-2">
        {Icon && <Icon size={14} className="text-slate-400" />}
        {label}
        {required && <span className="text-red-500">*</span>}
      </label>
      {children}
    </div>
  );
}

function DropdownField({ label, required, icon: Icon, value, display, open, setOpen, onToggle, children }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open, setOpen]);

  return (
    <FormField label={label} required={required} icon={Icon}>
      <div className="relative" ref={ref}>
        <button
          type="button"
          onClick={onToggle}
          className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl border text-sm transition-all ${open
              ? "border-blue-400 bg-blue-50/30 ring-2 ring-blue-500/10"
              : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50"
            }`}
        >
          <span className={value ? "text-slate-900 font-medium" : "text-slate-400"}>{display}</span>
          <ChevronDown size={15} className={`text-slate-400 transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
        {open && (
          <div className="absolute z-30 top-full left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-xl shadow-xl py-1 max-h-52 overflow-y-auto">
            {children}
          </div>
        )}
      </div>
    </FormField>
  );
}

export default function LogExpenseTab({ branches = [], onSuccess }) {
  const [form, setForm] = useState(emptyForm());
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [branchOpen, setBranchOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);

  const fetchCategories = async () => {
    try {
      setLoadingCategories(true);
      const res = await apiFetch("/finance/expense-categories");
      if (res.ok) {
        const data = await res.json();
        setCategories(data.data || []);
      }
    } catch (err) {
      console.error("Failed to load categories:", err);
    } finally {
      setLoadingCategories(false);
    }
  };

  useEffect(() => {
    fetchCategories();
    if (branches.length > 0) {
      setForm((f) => ({ ...f, branch_id: f.branch_id || branches[0].id }));
    }
  }, [branches]);

  const closeAllDropdowns = () => {
    setBranchOpen(false);
    setCategoryOpen(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.branch_id) { toast.error("Please select a branch"); return; }
    if (!form.category_id) { toast.error("Please select a category"); return; }
    if (!form.amount || Number(form.amount) <= 0) { toast.error("Please enter a valid amount"); return; }

    setSubmitting(true);
    try {
      const res = await apiFetch("/finance/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          branch_id: form.branch_id,
          category_id: form.category_id,
          amount: Number(form.amount),
          expense_date: form.expense_date,
          payment_mode: form.payment_mode,
          vendor_name: form.vendor_name || undefined,
          description: form.description || undefined,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        toast.success("Expense logged successfully");
        setForm(emptyForm(branches[0]?.id || ""));
        onSuccess?.();
      } else {
        toast.error(data.message || "Failed to log expense");
      }
    } catch (err) {
      console.error(err);
      toast.error("An error occurred while logging expense");
    } finally {
      setSubmitting(false);
    }
  };

  const selectedBranch = branches.find((b) => b.id === form.branch_id);
  const selectedCategory = categories.find((c) => c.id === form.category_id);

  return (
    <div className="space-y-6">


      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Main Form */}
        <div className="xl:col-span-2">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            {/* Form Header Banner */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                  <ClipboardList size={20} className="text-white" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-white">New Expense Entry</h3>
                  <p className="text-xs text-blue-200 mt-0.5">Fill in the details below to log an expense</p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-7">
              {/* Section: Basic Details */}
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                  <Building2 size={12} /> Basic Details
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <DropdownField
                    label="Branch"
                    required
                    icon={Building2}
                    value={form.branch_id}
                    display={selectedBranch?.name || "Select branch"}
                    open={branchOpen}
                    setOpen={setBranchOpen}
                    onToggle={() => { closeAllDropdowns(); setBranchOpen(!branchOpen); }}
                  >
                    {branches.map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => { setForm({ ...form, branch_id: b.id }); setBranchOpen(false); }}
                        className={`w-full flex items-center justify-between px-3.5 py-2.5 text-sm hover:bg-blue-50 transition-colors ${form.branch_id === b.id ? "bg-blue-50 text-blue-700" : "text-slate-700"}`}
                      >
                        <span className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: b.color_code || "#7C3AED" }} />
                          {b.name}
                        </span>
                        {form.branch_id === b.id && <Check size={14} className="text-blue-600" />}
                      </button>
                    ))}
                  </DropdownField>

                  <div>
                    <DropdownField
                      label="Category"
                      required
                      icon={Tag}
                      value={form.category_id}
                      display={loadingCategories ? "Loading..." : selectedCategory?.name || "Select category"}
                      open={categoryOpen}
                      setOpen={setCategoryOpen}
                      onToggle={() => { closeAllDropdowns(); setCategoryOpen(!categoryOpen); }}
                    >
                      {categories.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => { setForm({ ...form, category_id: c.id }); setCategoryOpen(false); }}
                          className={`w-full flex items-center justify-between px-3.5 py-2.5 text-sm hover:bg-blue-50 transition-colors ${form.category_id === c.id ? "bg-blue-50 text-blue-700" : "text-slate-700"}`}
                        >
                          <span className="flex items-center gap-2">
                            {c.name}
                            {c.is_custom && (
                              <span className="text-[10px] font-semibold bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded">Custom</span>
                            )}
                          </span>
                          {form.category_id === c.id && <Check size={14} className="text-blue-600" />}
                        </button>
                      ))}
                    </DropdownField>
                    <button
                      type="button"
                      onClick={() => setShowAddCategory(true)}
                      className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800 mt-2 transition-colors"
                    >
                      <Plus size={13} /> Add Custom Category
                    </button>
                  </div>
                </div>
              </div>

              {/* Section: Amount & Date */}
              <div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField label="Amount" required icon={IndianRupee}>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-semibold">₹</span>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={form.amount}
                        onChange={(e) => setForm({ ...form, amount: e.target.value })}
                        placeholder="0.00"
                        className="w-full pl-8 pr-4 py-3 rounded-xl border border-slate-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all"
                      />
                    </div>
                  </FormField>

                  <FormField label="Expense Date" required icon={Calendar}>
                    <CustomDatePicker
                      date={form.expense_date}
                      setDate={(d) => setForm({ ...form, expense_date: d })}
                      placeholder="Select date"
                    />
                  </FormField>
                </div>
              </div>

              {/* Section: Payment Mode */}
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                  <CreditCard size={12} /> Payment Mode
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
                  {PAYMENT_MODES.map((m) => {
                    const Icon = PAYMENT_ICONS[m.value] || PAYMENT_ICONS.CASH;
                    const colors = PAYMENT_MODE_COLORS[m.value] || PAYMENT_MODE_COLORS.CASH;
                    const isSelected = form.payment_mode === m.value;
                    return (
                      <button
                        key={m.value}
                        type="button"
                        onClick={() => setForm({ ...form, payment_mode: m.value })}
                        className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all ${isSelected
                            ? "border-blue-500 bg-blue-50 shadow-sm shadow-blue-100"
                            : "border-slate-100 bg-white hover:border-slate-200 hover:bg-slate-50"
                          }`}
                      >
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isSelected ? "bg-blue-100" : colors.bg}`}>
                          <Icon size={16} className={isSelected ? "text-blue-600" : colors.icon} />
                        </div>
                        <span className={`text-xs font-semibold ${isSelected ? "text-blue-700" : "text-slate-600"}`}>
                          {m.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Section: Optional */}
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                  <FileText size={12} /> Additional Info <span className="font-normal normal-case text-slate-300">(optional)</span>
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField label="Vendor Name" icon={Store}>
                    <input
                      type="text"
                      value={form.vendor_name}
                      onChange={(e) => setForm({ ...form, vendor_name: e.target.value })}
                      placeholder="e.g. ABC Supplies"
                      className="w-full px-3.5 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all"
                    />
                  </FormField>
                  <FormField label="Description" icon={FileText}>
                    <input
                      type="text"
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      placeholder="Brief notes about this expense"
                      className="w-full px-3.5 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all"
                    />
                  </FormField>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100">
                <Button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto min-w-[180px] bg-blue-600 hover:bg-blue-700 text-white h-11 px-8 rounded-xl font-semibold shadow-sm shadow-blue-200"
                >
                  {submitting ? (
                    <span className="flex items-center gap-2">
                      <Loader2 size={18} className="animate-spin" /> Saving...
                    </span>
                  ) : (
                    "Log Expense"
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="bg-blue-50 border border-blue-100 rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles size={16} className="text-blue-600" />
              <h4 className="text-sm font-bold text-blue-900">Quick Tips</h4>
            </div>
            <ul className="space-y-2.5">
              {[
                "Select the correct branch for accurate reporting",
                "Use custom categories for unique expense types",
                "Add vendor names to track supplier spending",
                "Expenses appear instantly in the Expenses tab",
              ].map((tip, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-blue-700/80 leading-relaxed">
                  <span className="w-4 h-4 rounded-full bg-blue-200 text-blue-700 text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  {tip}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <Info size={16} className="text-slate-400" />
              <h4 className="text-sm font-semibold text-slate-800">Available Categories</h4>
            </div>
            {loadingCategories ? (
              <div className="flex justify-center py-4">
                <Loader2 size={20} className="animate-spin text-blue-400" />
              </div>
            ) : categories.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {categories.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, category_id: c.id }))}
                    className={`text-xs font-medium px-2.5 py-1.5 rounded-lg border transition-all ${form.category_id === c.id
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-slate-50 text-slate-600 border-slate-100 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                      }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400">No categories loaded</p>
            )}
          </div>

          {form.amount && Number(form.amount) > 0 && (
            <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-5">
              <p className="text-[11px] font-semibold text-emerald-600 uppercase tracking-wide mb-1">Preview</p>
              <p className="text-2xl font-bold text-emerald-700">
                ₹{Number(form.amount).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
              </p>
              <p className="text-xs text-emerald-600/70 mt-1">
                {selectedCategory?.name || "Category"} · {selectedBranch?.name || "Branch"} · {form.payment_mode}
              </p>
            </div>
          )}
        </div>
      </div>

      <AddCategoryDialog
        open={showAddCategory}
        onClose={() => setShowAddCategory(false)}
        onAdded={(newCat) => {
          setCategories((prev) => [...prev, newCat]);
          setForm((f) => ({ ...f, category_id: newCat.id }));
          setShowAddCategory(false);
        }}
      />
    </div>
  );
}
