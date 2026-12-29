"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ClipboardList, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { apiFetch, globalApiCache } from "@/lib/api";

const BULLET = "• ";
const MAX_LENGTH = 2000;

const toPoints = (text) => text.split(/\r?\n/).map((line) => line.replace(/^\s*•\s*/, "").trim()).filter(Boolean);

/** Adds an instruction to `procedure`, or edits `instruction`. Every line is one bullet point. */
export default function InstructionDialog({ procedure, instruction, isNewProcedure = false, onClose, onSaved }) {
  const [text, setText] = useState(BULLET + toPoints(instruction?.message || "").join(`\n${BULLET}`));
  const [saving, setSaving] = useState(false);
  const points = toPoints(text);

  const insert = (input, value) => {
    input.setRangeText(value, input.selectionStart, input.selectionEnd, "end");
    setText(input.value);
  };

  const handleKeyDown = (e) => {
    if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
    e.preventDefault();
    const input = e.currentTarget;
    const currentLine = input.value.slice(0, input.selectionStart).split("\n").pop();
    if (toPoints(currentLine).length) insert(input, `\n${BULLET}`);
  };

  const handlePaste = (e) => {
    e.preventDefault();
    insert(e.currentTarget, toPoints(e.clipboardData.getData("text")).join(`\n${BULLET}`));
  };

  const handleChange = (e) => {
    const { value } = e.target;
    setText(!text && value && !value.startsWith("•") ? BULLET + value : value);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const message = points.join("\n");
      const res = await apiFetch(instruction ? `/procedure-instructions/${instruction.id}` : "/procedure-instructions", {
        method: instruction ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(instruction ? { message } : { message, procedure_id: procedure.id }),
      });
      if (res.ok) {
        // The catalog list carries the instructions shown while planning a treatment
        globalApiCache.invalidate("/procedure-instructions");
        globalApiCache.invalidate("/catalog");
        toast.success(instruction ? "Instruction updated" : "Instruction added");
        onSaved();
        return;
      }
      const errData = await res.json().catch(() => null);
      toast.error([errData?.message].flat()[0] || "Failed to save instruction");
    } catch (err) {
      console.error(err);
      toast.error("Failed to save instruction");
    }
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 p-4 animate-in fade-in duration-200">
      <motion.form
        role="dialog"
        aria-modal="true"
        aria-labelledby="instruction-dialog-title"
        onSubmit={handleSave}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-xl"
      >
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <ClipboardList className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h3 id="instruction-dialog-title" className="text-lg font-bold text-slate-900">
                {instruction ? "Edit Instruction" : isNewProcedure ? "Add Instructions" : "Add Instruction"}
              </h3>
              <p className="break-words text-sm font-medium text-slate-500">
                {isNewProcedure ? `${procedure.name} was added. What should the patient follow?` : `For ${procedure.name}`}
              </p>
            </div>
          </div>
          <button type="button" aria-label="Close" onClick={onClose} className="cursor-pointer rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-50 hover:text-slate-600">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-2 overflow-y-auto p-6">
          <label htmlFor="instruction-message" className="text-sm font-bold text-slate-900">Message <span className="text-red-500">*</span></label>
          <textarea
            id="instruction-message"
            autoFocus
            rows={8}
            maxLength={MAX_LENGTH}
            value={text}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            onFocus={(e) => e.target.setSelectionRange(e.target.value.length, e.target.value.length)}
            className="w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium leading-relaxed text-slate-700 transition-all focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
          <p className="text-xs font-medium text-slate-500">Press Enter to start a new bullet point.</p>
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-100 px-6 py-4">
          <Button type="button" variant="outline" onClick={onClose} className="h-11 rounded-xl border border-slate-200 bg-white px-5 font-bold text-slate-700 hover:bg-slate-50">
            {isNewProcedure ? "Skip" : "Cancel"}
          </Button>
          <Button type="submit" disabled={saving || points.length === 0} className="flex h-11 items-center gap-2 rounded-xl bg-blue-600 px-8 font-bold text-white shadow-sm hover:bg-blue-700 disabled:opacity-70">
            {saving && <Loader2 size={16} className="animate-spin" />}
            {instruction ? "Save Changes" : "Save Instruction"}
          </Button>
        </div>
      </motion.form>
    </div>
  );
}
