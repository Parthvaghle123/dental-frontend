import React, { useState, useEffect, useRef } from "react";
import {
  Loader2,
  ChevronDown,
  Check,
  Building2,
  Tag,
  Calendar,
  IndianRupee,
  CreditCard,
  Store,
  FileText,
  Plus,
  ClipboardList,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { CustomDatePicker } from "@/components/ui/custom-date-picker";
import { PAYMENT_MODES, PAYMENT_MODE_COLORS } from "@/lib/finance-utils";
import { PAYMENT_ICONS } from "./finance-ui";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import AddCategoryDialog from "./add-category-dialog";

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
          className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-sm transition-all ${open
              ? "border-blue-400 bg-blue-50/30 ring-2 ring-blue-500/10"
              : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50"
            }`}
        >
          <span className={value ? "text-slate-900 font-medium" : "text-slate-400"}>{display}</span>
          <ChevronDown size={15} className={`text-slate-400 transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
        {open && (
          <div className="absolute z-50 top-full left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-xl shadow-xl py-1 max-h-48 overflow-y-auto">
            {children}
          </div>
        )}
      </div>
    </FormField>
  );
}

export default function EditExpenseDialog({ open, onClose, expense, branches = [], onSuccess }) {
  const [form, setForm] = useState({
    branch_id: "",
    category_id: "",
    amount: "",
    expense_date: new Date().toISOString().split("T")[0],
    payment_mode: "CASH",
    vendor_name: "",
    description: "",
  });
  
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [branchOpen, setBranchOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);

  useEffect(() => {
    if (open) {
      fetchCategories();
    }
  }, [open]);

  useEffect(() => {
    if (expense && open) {
      setForm({
        branch_id: expense.branch_id || (branches.length > 0 ? branches[0].id : ""),
        category_id: expense.category_id || "",
        amount: expense.amount || "",
        expense_date: expense.expense_date ? new Date(expense.expense_date).toISOString().split("T")[0] : new Date().toISOString().split("T")[0],
        payment_mode: expense.payment_mode || "CASH",
        vendor_name: expense.vendor_name || "",
        description: expense.description || "",
      });
    }
  }, [expense, open, branches]);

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
      const res = await apiFetch(`/finance/expenses/${expense.id}`, {
        method: "PUT",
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
      if (res.ok && data.success !== false) {
        toast.success("Expense updated successfully");
        onSuccess?.();
        onClose();
      } else {
        toast.error(data.message || "Failed to update expense");
      }
    } catch (err) {
      console.error(err);
      toast.error("An error occurred while updating expense");
    } finally {
      setSubmitting(false);
    }
  };

  const selectedBranch = branches.find((b) => b.id === form.branch_id);
  const selectedCategory = categories.find((c) => c.id === form.category_id);

  return (
    <Dialog open={open} onOpenChange={(val) => { if (!val) onClose(); }}>
      <DialogContent className="sm:max-w-[600px] p-0 overflow-hidden bg-slate-50" showCloseButton={false}>
        <DialogHeader className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-5 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-all outline-none focus:ring-2 focus:ring-white/50"
          >
            <X size={18} />
            <span className="sr-only">Close</span>
          </button>
          <DialogTitle className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <ClipboardList size={20} className="text-white" />
            </div>
            <div className="text-left">
              <span className="text-base font-semibold text-white">Edit Expense Entry</span>
              <p className="text-xs text-blue-200 mt-0.5 font-normal">Update the details for this expense</p>
            </div>
          </DialogTitle>
          <DialogDescription className="hidden">
            Update the details for this expense record.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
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
                  className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all bg-white"
                />
              </div>
            </FormField>

            <FormField label="Expense Date" required icon={Calendar}>
              <CustomDatePicker
                date={form.expense_date}
                setDate={(d) => setForm({ ...form, expense_date: d })}
                placeholder="Select date"
                className="bg-white"
              />
            </FormField>
          </div>

          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <CreditCard size={12} /> Payment Mode
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {PAYMENT_MODES.map((m) => {
                const Icon = PAYMENT_ICONS[m.value] || PAYMENT_ICONS.CASH;
                const colors = PAYMENT_MODE_COLORS[m.value] || PAYMENT_MODE_COLORS.CASH;
                const isSelected = form.payment_mode === m.value;
                return (
                  <button
                    key={m.value}
                    type="button"
                    onClick={() => setForm({ ...form, payment_mode: m.value })}
                    className={`flex flex-col items-center gap-1.5 p-2.5 rounded-xl border-2 transition-all ${isSelected
                        ? "border-blue-500 bg-blue-50 shadow-sm shadow-blue-100"
                        : "border-slate-100 bg-white hover:border-slate-200 hover:bg-slate-50"
                      }`}
                  >
                    <div className={`w-6 h-6 rounded flex items-center justify-center ${isSelected ? "bg-blue-100" : colors.bg}`}>
                      <Icon size={14} className={isSelected ? "text-blue-600" : colors.icon} />
                    </div>
                    <span className={`text-[10px] font-semibold ${isSelected ? "text-blue-700" : "text-slate-600"}`}>
                      {m.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Vendor Name" icon={Store}>
              <input
                type="text"
                value={form.vendor_name}
                onChange={(e) => setForm({ ...form, vendor_name: e.target.value })}
                placeholder="e.g. ABC Supplies"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all bg-white"
              />
            </FormField>
            <FormField label="Description" icon={FileText}>
              <input
                type="text"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Brief notes"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all bg-white"
              />
            </FormField>
          </div>

          <div className="pt-4 mt-6 border-t border-slate-200 flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={submitting}
              className="w-full sm:w-auto min-w-[120px] h-11 rounded-xl font-semibold text-slate-700"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto min-w-[180px] bg-blue-600 hover:bg-blue-700 text-white h-11 px-8 rounded-xl font-bold shadow-sm shadow-blue-200"
            >
              {submitting ? (
                <>
                  <Loader2 size={16} className="animate-spin mr-2" /> Saving...
                </>
              ) : (
                "Update Expense"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
      <AddCategoryDialog
        open={showAddCategory}
        onClose={() => setShowAddCategory(false)}
        onAdded={(newCat) => {
          setCategories((prev) => [...prev, newCat]);
          setForm((f) => ({ ...f, category_id: newCat.id }));
          setShowAddCategory(false);
        }}
      />
    </Dialog>
  );
}
