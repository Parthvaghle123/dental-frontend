import React, { useState } from "react";
import { Loader2, AlertTriangle, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";

export default function DeleteExpenseDialog({ open, onClose, expense, onSuccess }) {
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!expense) return;
    setDeleting(true);
    try {
      const res = await apiFetch(`/finance/expenses/${expense.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (res.ok && data.success !== false) {
        toast.success("Expense deleted successfully");
        onSuccess?.();
        onClose();
      } else {
        toast.error(data.message || "Failed to delete expense");
      }
    } catch (error) {
      console.error(error);
      toast.error("An error occurred while deleting the expense");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[400px] p-6 text-center overflow-hidden bg-white">
        <div className="flex flex-col items-center justify-center space-y-4">
          <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center ring-8 ring-red-50/50 mb-2">
            <Trash2 size={28} strokeWidth={2.5} />
          </div>
          
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-slate-900">Delete Expense?</h2>
            <p className="text-sm text-slate-500 max-w-[280px] mx-auto">
              Are you sure you want to delete this expense record? This action cannot be undone.
            </p>
          </div>

          {expense && (
            <div className="w-full bg-slate-50/80 border border-slate-100 rounded-xl p-4 mt-2 mb-2 text-left">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Amount</span>
                <span className="text-sm font-bold text-red-600">₹{expense.amount}</span>
              </div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Category</span>
                <span className="text-sm font-semibold text-slate-700">{expense.category?.name || "N/A"}</span>
              </div>
              {expense.vendor_name && (
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Vendor</span>
                  <span className="text-sm font-semibold text-slate-700">{expense.vendor_name}</span>
                </div>
              )}
            </div>
          )}

          <div className="w-full flex gap-3 pt-2">
            <Button 
              type="button" 
              variant="outline" 
              onClick={onClose} 
              disabled={deleting}
              className="flex-1 h-12 rounded-xl font-bold text-slate-700 border-slate-200 hover:bg-slate-50"
            >
              Cancel
            </Button>
            <Button 
              type="button" 
              onClick={handleDelete} 
              disabled={deleting}
              className="flex-1 h-12 rounded-xl font-bold bg-red-600 hover:bg-red-700 text-white shadow-sm shadow-red-200"
            >
              {deleting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Deleting...
                </>
              ) : (
                "Delete Record"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
