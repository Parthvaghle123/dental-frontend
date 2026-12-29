"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ChevronRight, Loader2, Search, Users, X } from "lucide-react";
import { apiFetch } from "@/lib/api";

const MAX_RESULTS = 50;

/** Asks which patient a new record is for. */
export default function SelectPatientDialog({ title, onSelect, onClose }) {
  const [patients, setPatients] = useState(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    let isCurrent = true;
    const load = async (skipCache) => {
      try {
        const res = await apiFetch("/patients", { skipCache });
        if (!res.ok) throw new Error("Failed to load patients");
        const { data } = await res.json();
        if (!isCurrent) return;
        setPatients(data?.records || []);
        if (res.fromCache) load(true);
      } catch (err) {
        console.error(err);
        if (isCurrent && !skipCache) setFailed(true);
      }
    };
    load(false);
    return () => {
      isCurrent = false;
    };
  }, []);

  useEffect(() => {
    const closeOnEscape = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = (patients || []).filter((p) => {
    const text = `${p.first_name || ""} ${p.last_name || ""} #${p.file_number || ""} ${p.mobile || ""}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });

  const renderList = () => {
    if (failed) return <p className="py-10 text-center text-sm text-slate-500">Could not load patients. Close this and try again.</p>;
    if (!patients) return <Loader2 className="mx-auto my-10 h-6 w-6 animate-spin text-blue-600" />;
    if (matches.length === 0) return <p className="py-10 text-center text-sm text-slate-500">No patients found</p>;
    return (
      <>
        <ul className="space-y-1">
          {matches.slice(0, MAX_RESULTS).map((p) => (
            <li key={p.id}>
              <button
                type="button"
                disabled={!!selectedId}
                onClick={() => {
                  setSelectedId(p.id);
                  onSelect(p);
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-slate-50 focus-visible:bg-slate-50 outline-none transition-colors cursor-pointer disabled:cursor-default"
              >
                <span className="h-10 w-10 shrink-0 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-sm border border-blue-100">
                  {`${p.first_name?.[0] || ""}${p.last_name?.[0] || ""}`.toUpperCase() || "PT"}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-slate-900">{p.first_name} {p.last_name}</span>
                  <span className="block text-xs text-slate-500">#{p.file_number || "N/A"}{p.mobile ? ` • ${p.mobile}` : ""}</span>
                </span>
                {selectedId === p.id
                  ? <Loader2 className="h-4 w-4 shrink-0 animate-spin text-blue-600" />
                  : <ChevronRight className="h-4 w-4 shrink-0 text-slate-300" />}
              </button>
            </li>
          ))}
        </ul>
        {matches.length > MAX_RESULTS && (
          <p className="px-3 py-2 text-center text-xs text-slate-400">Showing the first {MAX_RESULTS}. Search to find others.</p>
        )}
      </>
    );
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 bg-slate-900/40" onClick={onClose} />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="select-patient-title"
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="relative flex max-h-[80vh] w-full max-w-md flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 bg-slate-50/50 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-200/50 bg-blue-100 text-blue-600">
              <Users size={20} />
            </div>
            <div>
              <h3 id="select-patient-title" className="text-lg font-bold text-slate-900">{title}</h3>
              <p className="text-xs text-slate-500">Select a patient to continue</p>
            </div>
          </div>
          <button type="button" aria-label="Close" onClick={onClose} className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-200 hover:text-slate-700 transition-colors cursor-pointer">
            <X size={18} />
          </button>
        </div>
        <div className="shrink-0 px-6 pt-4 pb-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              autoFocus
              aria-label="Search patients"
              placeholder="Search by name, file number, mobile..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-white"
            />
          </div>
        </div>
        <div className="min-h-[200px] flex-1 overflow-y-auto px-3 pb-4">{renderList()}</div>
      </motion.div>
    </div>
  );
}
