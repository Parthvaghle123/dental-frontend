"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  FileText, Search, Loader2, Calendar, Stethoscope, Activity
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/consultation-constants";

export default function DentalHistoryTab({ patientId }) {
  const [toothQuery, setToothQuery] = useState("");
  const [historyData, setHistoryData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!toothQuery.trim()) {
      toast.error("Please enter a tooth number.");
      return;
    }

    setLoading(true);
    setHasSearched(true);
    try {
      const res = await apiFetch(`/patients/${patientId}/dental-history/${toothQuery.trim()}`);
      if (res.ok) {
        const data = await res.json();
        setHistoryData(data.data || {});
      } else {
        const data = await res.json();
        toast.error(data.message || "Failed to fetch tooth history.");
        setHistoryData(null);
      }
    } catch (err) {
      console.error(err);
      toast.error("An error occurred while fetching dental history.");
      setHistoryData(null);
    } finally {
      setLoading(false);
    }
  };

  const { consultations = [], treatments = [] } = historyData || {};
  const hasData = consultations.length > 0 || treatments.length > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-6"
    >
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-5 rounded-2xl border border-slate-200 shadow-sm gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <FileText size={20} className="text-blue-500" />
            Dental History
          </h2>
          <p className="text-sm text-slate-500">Search history for a specific tooth</p>
        </div>

        <form onSubmit={handleSearch} className="flex gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Tooth number (e.g., 11, 38)"
              value={toothQuery}
              onChange={(e) => setToothQuery(e.target.value)}
              className="w-full pl-9 pr-4 h-11 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-slate-50 focus:bg-white"
            />
          </div>
          <Button
            type="submit"
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-md font-bold shadow-blue-500/20 px-6 h-11 min-w-[120px]"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : "Search"}
          </Button>
        </form>
      </div>

      {!hasSearched ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-500 bg-white rounded-2xl border border-slate-200 shadow-sm">
          <div className="h-16 w-16 rounded-full bg-slate-50 flex items-center justify-center mb-4">
            <FileText className="h-8 w-8 text-slate-400" />
          </div>
          <p className="text-base font-medium text-slate-900 mb-1">Search for a tooth</p>
          <p className="text-sm text-slate-500">Enter a tooth number to see its history.</p>
        </div>
      ) : loading ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-500">
          <Loader2 className="h-8 w-8 animate-spin text-blue-500 mb-4" />
          <p className="text-sm font-medium">Loading history...</p>
        </div>
      ) : !hasData ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-500 bg-white rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-base font-medium text-slate-900 mb-1">No history found</p>
          <p className="text-sm text-slate-500">No records exist for tooth {toothQuery}.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Consultations */}
          {consultations.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center gap-2">
                <Stethoscope size={18} className="text-blue-500" />
                <h3 className="font-bold text-slate-900">Consultations ({consultations.length})</h3>
              </div>
              <div className="divide-y divide-slate-100">
                {consultations.map((c, i) => (
                  <div key={i} className="p-4 flex flex-col md:flex-row gap-4 justify-between items-start md:items-center hover:bg-slate-50 transition-colors">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Calendar size={14} className="text-slate-400" />
                        <span className="text-sm font-medium text-slate-700">{formatDate(c.consultation_date)}</span>
                      </div>
                      <p className="text-slate-900 font-medium">Chief Complaint: {c.chief_complaint || "None"}</p>
                      {c.notes && <p className="text-sm text-slate-500 mt-1">Notes: {c.notes}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Treatments */}
          {treatments.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center gap-2">
                <Activity size={18} className="text-green-500" />
                <h3 className="font-bold text-slate-900">Treatments ({treatments.length})</h3>
              </div>
              <div className="divide-y divide-slate-100">
                {treatments.map((t, i) => (
                  <div key={i} className="p-4 flex flex-col md:flex-row gap-4 justify-between items-start md:items-center hover:bg-slate-50 transition-colors">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Calendar size={14} className="text-slate-400" />
                        <span className="text-sm font-medium text-slate-700">{formatDate(t.created_at || new Date())}</span>
                      </div>
                      <p className="text-slate-900 font-medium">{t.procedure?.name || "Unknown Procedure"}</p>
                      {t.status && (
                        <span className={`inline-block mt-2 px-2.5 py-1 text-xs font-bold rounded-lg border ${t.status === 'COMPLETED' ? 'bg-green-50 text-green-700 border-green-200' :
                          t.status === 'IN_PROGRESS' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                            'bg-slate-50 text-slate-700 border-slate-200'
                          }`}>
                          {t.status}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}
