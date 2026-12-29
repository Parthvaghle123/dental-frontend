"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ChevronRight, Loader2, Phone, Search, Users, X } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatIndianPhone } from "@/lib/utils";

const MAX_RESULTS = 50;

/** Asks which patient a new record is for. */
export default function SelectPatientDialog({ title, onSelect, onClose }) {
  const [patients, setPatients] = useState(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");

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
    if (failed) return <p className="py-6 text-center text-sm text-slate-500">Could not load patients. Close this and try again.</p>;
    if (!patients) return <Loader2 className="mx-auto my-6 h-6 w-6 animate-spin text-blue-600" />;
    if (matches.length === 0) return <p className="py-6 text-center text-sm text-slate-500">No patients found</p>;
    return (
      <>
        <p className="mb-2 text-[11px] font-bold uppercase tracking-widest text-slate-400">
          {matches.length} {matches.length === 1 ? "patient" : "patients"}
        </p>
        <ul className="space-y-2">
          {matches.slice(0, MAX_RESULTS).map((p) => (
            <li key={p.id}>
              <button
                type="button"
                onClick={() => onSelect(p)}
                className="group flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 text-left outline-none transition-colors cursor-pointer hover:border-blue-300 hover:bg-blue-50/40 focus-visible:border-blue-500 focus-visible:ring-2 focus-visible:ring-blue-500/20"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-blue-100 bg-blue-50 text-sm font-bold text-blue-600">
                  {`${p.first_name?.[0] || ""}${p.last_name?.[0] || ""}`.toUpperCase() || "PT"}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-slate-900">{p.first_name} {p.last_name}</span>
                  <span className="mt-1 flex items-center gap-1.5 whitespace-nowrap text-xs font-medium text-slate-500">
                    <Phone className="h-3 w-3 shrink-0 text-slate-400" />
                    {formatIndianPhone(p.mobile) || "No Mobile"}
                  </span>
                </span>
                <span className="shrink-0 rounded-md border border-slate-200 bg-slate-100 px-2.5 py-1 font-mono text-xs font-semibold text-slate-700">
                  #{p.file_number || "N/A"}
                </span>
                <ChevronRight className="hidden h-4 w-4 shrink-0 sm:block text-slate-300 transition-colors group-hover:text-blue-600" />
              </button>
            </li>
          ))}
        </ul>
        {matches.length > MAX_RESULTS && (
          <p className="pt-3 text-center text-xs text-slate-400">Showing the first {MAX_RESULTS}. Search to find others.</p>
        )}
      </>
    );
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center p-4 pt-[12vh]">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 bg-slate-900/40" onClick={onClose} />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="select-patient-title"
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="relative flex max-h-[76vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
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
        <div className="shrink-0 px-4 pt-5 pb-4 sm:px-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              autoFocus
              aria-label="Search patients"
              placeholder="Search by name, file number, mobile..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full h-11 pl-9 pr-4 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-white"
            />
          </div>
        </div>
        <div className="min-h-0 overflow-y-auto px-4 pb-4 sm:px-6 sm:pb-6">{renderList()}</div>
      </motion.div>
    </div>
  );
}
