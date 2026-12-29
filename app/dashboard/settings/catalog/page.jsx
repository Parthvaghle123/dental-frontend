"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { apiFetch, globalApiCache, updateCachedList } from "@/lib/api";
import InstructionDialog from "@/components/catalog/instruction-dialog";
import {
  ClipboardList, Search, Plus, Clock, IndianRupee,
  MoreVertical, Check, X, Activity, ChevronLeft, ChevronRight, Edit2, CheckCircle2, XCircle, ChevronsUpDown, Trash2
} from "lucide-react";

const CustomSelect = ({ value, onChange, options, icon: Icon, className = "" }) => {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setIsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedOption = options.find(o => o.value === value) || options[0];

  return (
    <div className={`relative ${className}`} ref={ref}>
      <div
        className="flex items-center justify-between w-full min-h-[38px] px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white cursor-pointer focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500 transition-all hover:bg-slate-50"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-2 truncate pr-4">
          {Icon && <Icon className="h-4 w-4 text-slate-400 shrink-0" />}
          <span className="font-medium text-slate-700 truncate">{selectedOption?.label || "Select..."}</span>
        </div>
        <ChevronsUpDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 shrink-0" />
      </div>

      {isOpen && (
        <div className="absolute z-50 mt-1 w-full min-w-[150px] right-0 bg-white border border-slate-200 rounded-lg shadow-lg overflow-hidden animate-fade-in-up">
          <div className="max-h-60 overflow-y-auto p-1">
            {options.map((opt) => (
              <div
                key={opt.value}
                className={`flex items-center px-3 py-2.5 text-sm rounded-md cursor-pointer transition-colors ${value === opt.value
                  ? 'bg-blue-50 text-blue-700 font-medium'
                  : 'text-slate-700 hover:bg-slate-50'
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
        </div>
      )}
    </div>
  );
};

export default function CatalogPage() {
  const [procedures, setProcedures] = useState(() => {
    if (typeof window !== "undefined") {
      const cached = globalApiCache.get("/catalog?is_active=true&limit=1000");
      if (cached && cached.body) {
        try {
          const parsed = JSON.parse(cached.body);
          return parsed.data?.records || parsed.data || parsed || [];
        } catch (e) {
          return [];
        }
      }
    }
    return [];
  });
  const [loading, setLoading] = useState(() => {
    if (typeof window !== "undefined") {
      return !globalApiCache.get("/catalog?is_active=true&limit=1000");
    }
    return true;
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("Active");
  const [actionDropdownOpen, setActionDropdownOpen] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Form State
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState({
    name: "",
    default_cost: "",
    duration_minutes: "30"
  });

  useEffect(() => {
    let isMounted = true;
    fetchCatalog(false).then((fromCache) => {
        if (fromCache && isMounted) fetchCatalog(true);
    });
    return () => { isMounted = false; };
  }, [statusFilter]);

  const fetchCatalog = async (skipCache = false) => {
    const isActiveParam = statusFilter === "Active" ? "true" : "false";
    const url = `/catalog?is_active=${isActiveParam}&limit=1000`;
    const hasCache = globalApiCache.get(url);
    if (!hasCache && !skipCache) setLoading(true);
    try {
      const res = await apiFetch(url, { skipCache });
      const data = await res.json();
      if (data.success) {
        setProcedures(data.data?.records || []);
      }
      if (!skipCache && res.fromCache) {
          setLoading(false);
      }
      return res.fromCache;
    } catch (err) {
      console.error("Failed to fetch catalog", err);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const router = useRouter();
  const openInstructions = (id) => router.push(`/dashboard/settings/catalog/${id}`);
  const [newProcedure, setNewProcedure] = useState(null);
  const [editingProcedure, setEditingProcedure] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setIsSaving(true);

    try {
      const payload = {
        name: form.name,
        default_cost: Number(form.default_cost),
        duration_minutes: Number(form.duration_minutes)
      };

      const res = await apiFetch("/catalog", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to add procedure.");
      }

      setSuccess(`Added procedure: ${form.name}`);
      setForm({ name: "", default_cost: "", duration_minutes: "30" });
      if (data.data) {
        setProcedures(prev => [data.data, ...prev]);
        updateCachedList("catalog", (list) => [data.data, ...list]);
        setNewProcedure(data.data);
      }
      setTimeout(() => setSuccess(""), 5000);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!editingProcedure) return;

    setIsUpdating(true);
    try {
      const payload = {
        name: editingProcedure.name,
        default_cost: Number(editingProcedure.default_cost),
        duration_minutes: Number(editingProcedure.duration_minutes)
      };

      const res = await apiFetch(`/catalog/${editingProcedure.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to update procedure.");
      }

      setSuccess(`Updated procedure: ${payload.name}`);
      setEditingProcedure(null);
      if (data.data) {
        setProcedures(prev => prev.map(p => p.id === editingProcedure.id ? data.data : p));
        updateCachedList("catalog", (list) => list.map(p => p.id === editingProcedure.id ? data.data : p));
      }
      setTimeout(() => setSuccess(""), 5000);
    } catch (err) {
      alert(err.message);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    try {
      const res = await apiFetch(`/catalog/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: !currentStatus })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to change status.");
      }

      setProcedures(prev => prev.map(p => p.id === id ? { ...p, is_active: !currentStatus } : p).filter(p => (statusFilter === "Active" ? p.is_active : !p.is_active)));
      updateCachedList("catalog", (list) => list.map(p => p.id === id ? { ...p, is_active: !currentStatus } : p));
    } catch (err) {
      alert(err.message);
    }
  };

  const [deleteProcedureId, setDeleteProcedureId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const confirmDeleteProcedure = async () => {
    if (!deleteProcedureId) return;
    setIsDeleting(true);
    try {
      const res = await apiFetch(`/catalog/${deleteProcedureId}`, {
        method: "DELETE",
      });

      const data = await res.json();
      if (!res.ok || (data && data.success === false)) {
        throw new Error(data.message || "Failed to delete procedure.");
      }

      setSuccess("Procedure deleted successfully.");
      setDeleteProcedureId(null);
      setProcedures(prev => prev.filter(p => p.id !== deleteProcedureId));
      updateCachedList("catalog", (list) => list.filter(p => p.id !== deleteProcedureId));
      setTimeout(() => setSuccess(""), 5000);
    } catch (err) {
      alert(err.message || "Failed to delete procedure");
    } finally {
      setIsDeleting(false);
      setActionDropdownOpen(null);
    }
  };

  const filteredProcedures = procedures.filter(p =>
    (p.name || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalPages = Math.ceil(filteredProcedures.length / itemsPerPage) || 1;
  const paginatedProcedures = filteredProcedures.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  // Reset to page 1 if search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const getPaginationGroup = () => {
    if (totalPages <= 5) return Array.from({ length: totalPages }, (_, i) => i + 1);
    if (currentPage <= 3) return [1, 2, 3, 4, '...', totalPages];
    if (currentPage >= totalPages - 2) return [1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    return [1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages];
  };

  return (
    <div className="space-y-6 pb-8">

      {/* Header */}
      <div className="mb-8 flex items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Procedure Catalog</h1>
          <p className="mt-0.5 text-sm text-slate-500">Manage dental procedures, standard costs, and durations.</p>
        </div>
      </div>

      <div className="flex flex-col 2xl:flex-row gap-6 items-start">

        {/* Left Column: Catalog List */}
        <div className="w-full 2xl:w-2/3">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
            <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center bg-slate-50/50 rounded-t-xl">
              <div className="relative w-full sm:max-w-md">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Search className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  type="text"
                  placeholder="Search procedures..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-900 bg-white"
                />
              </div>
              <div className="flex items-center gap-4 w-full sm:w-auto mt-4 sm:mt-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-500 tracking-wider">STATUS:</span>
                  <div className="relative min-w-[120px]">
                    <CustomSelect
                      value={statusFilter}
                      onChange={setStatusFilter}
                      options={[
                        { value: "Active", label: "Active" },
                        { value: "Inactive", label: "Inactive" },
                      ]}
                    />
                  </div>
                </div>

              </div>
            </div>

            {/* Desktop Table View */}
            <div className="hidden xl:block w-full overflow-visible">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-white">
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Procedure Name</th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Default Cost</th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Duration</th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading && procedures.length === 0 ? (
                    Array.from({ length: 5 }).map((_, idx) => (
                      <tr key={idx}>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="h-9 w-9 rounded-full bg-slate-200 animate-pulse shrink-0"></div>
                            <div className="h-4 w-40 bg-slate-200 rounded animate-pulse"></div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-1.5">
                            <div className="h-3.5 w-3.5 bg-slate-200 rounded-full animate-pulse"></div>
                            <div className="h-4 w-16 bg-slate-200 rounded animate-pulse"></div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-1.5">
                            <div className="h-3.5 w-3.5 bg-slate-200 rounded-full animate-pulse"></div>
                            <div className="h-4 w-12 bg-slate-200 rounded animate-pulse"></div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="h-5 w-16 bg-slate-200 rounded-full animate-pulse"></div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-2">
                            <div className="h-7 w-7 bg-slate-200 rounded-md animate-pulse"></div>
                            <div className="h-7 w-7 bg-slate-200 rounded-md animate-pulse"></div>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : paginatedProcedures.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="px-6 py-12 text-center">
                        <ClipboardList className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                        <h3 className="text-sm font-bold text-slate-900">No procedures found</h3>
                        <p className="text-sm text-slate-500 mt-1">Try a different search or add a new procedure.</p>
                      </td>
                    </tr>
                  ) : (
                    paginatedProcedures.map((proc) => (
                      <tr
                        key={proc.id}
                        tabIndex={0}
                        title="View instructions"
                        onClick={() => openInstructions(proc.id)}
                        onKeyDown={(e) => e.key === "Enter" && openInstructions(proc.id)}
                        className={`cursor-pointer outline-none focus-visible:bg-slate-50 transition-colors ${proc.is_active ? 'hover:bg-slate-50/80' : 'bg-slate-50/50 opacity-80'}`}>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className={`h-9 w-9 rounded-full flex items-center justify-center font-bold text-sm border shrink-0 ${proc.is_active ? 'bg-blue-50 text-blue-600 border-blue-100' : 'bg-slate-100 text-slate-400 border-slate-200'}`}>
                              <Activity className="h-4 w-4" />
                            </div>
                            <span className={`font-semibold ${proc.is_active ? 'text-slate-900' : 'text-slate-500'}`}>{proc.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className={`flex items-center gap-1.5 font-bold ${proc.is_active ? 'text-slate-700' : 'text-slate-500'}`}>
                            <IndianRupee className="h-3.5 w-3.5 text-slate-400" />
                            {proc.default_cost?.toLocaleString()}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className={`flex items-center gap-1.5 font-medium text-sm ${proc.is_active ? 'text-slate-600' : 'text-slate-400'}`}>
                            <Clock className="h-3.5 w-3.5 text-slate-400" />
                            {proc.duration_minutes} min
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${proc.is_active ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-slate-100 text-slate-500 border-slate-200'}`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${proc.is_active ? 'bg-emerald-500' : 'bg-slate-400'}`}></span>
                            {proc.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
                          <div className="relative flex justify-end">
                            <button
                              onClick={() => setActionDropdownOpen(actionDropdownOpen === proc.id ? null : proc.id)}
                              className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-md transition-colors border border-transparent hover:border-slate-200"
                            >
                              <MoreVertical className="h-4 w-4" />
                            </button>

                            {actionDropdownOpen === proc.id && (
                              <div className="absolute right-0 mt-8 w-44 bg-white border border-slate-200 rounded-lg shadow-lg overflow-hidden z-50 animate-fade-in-up text-left font-bold">
                                <div className="p-1">
                                  <button
                                    onClick={() => openInstructions(proc.id)}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-blue-600 rounded-md transition-colors text-left"
                                  >
                                    <ClipboardList className="h-4 w-4" /> Instructions
                                  </button>
                                  <button
                                    onClick={() => {
                                      setEditingProcedure(proc);
                                      setActionDropdownOpen(null);
                                    }}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-blue-600 rounded-md transition-colors text-left"
                                  >
                                    <Edit2 className="h-4 w-4" /> Edit Procedure
                                  </button>
                                  <button
                                    onClick={() => {
                                      handleToggleStatus(proc.id, proc.is_active);
                                      setActionDropdownOpen(null);
                                    }}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-blue-600 rounded-md transition-colors text-left"
                                  >
                                    {proc.is_active ? (
                                      <><XCircle className="h-4 w-4 text-slate-400" /> Mark Inactive</>
                                    ) : (
                                      <><CheckCircle2 className="h-4 w-4 text-slate-400" /> Mark Active</>
                                    )}
                                  </button>
                                  <div className="h-px bg-slate-100 my-1"></div>
                                  <button
                                    onClick={() => {
                                      setDeleteProcedureId(proc.id);
                                      setActionDropdownOpen(null);
                                    }}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-md transition-colors text-left"
                                  >
                                    <Trash2 className="h-4 w-4" /> Delete Catalog
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Mobile/Tablet Card View */}
            <div className="xl:hidden w-full p-4 md:p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              {loading && procedures.length === 0 ? (
                Array.from({ length: 4 }).map((_, idx) => (
                  <div key={idx} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm animate-pulse">
                    <div className="flex items-start gap-4 border-b border-slate-100 pb-5 mb-5">
                      <div className="h-12 w-12 rounded-[14px] bg-slate-200 shrink-0"></div>
                      <div className="flex-1 space-y-2 mt-1">
                        <div className="h-5 w-40 bg-slate-200 rounded"></div>
                        <div className="h-4 w-20 bg-slate-200 rounded"></div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="h-12 bg-slate-200 rounded-xl"></div>
                      <div className="h-12 bg-slate-200 rounded-xl"></div>
                    </div>
                  </div>
                ))
              ) : paginatedProcedures.length === 0 ? (
                <div className="p-8 text-center text-slate-500 bg-white rounded-2xl border border-slate-200 md:col-span-2">
                  <ClipboardList className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                  <h3 className="text-sm font-bold text-slate-900">No procedures found</h3>
                  <p className="text-sm text-slate-500 mt-1">Try a different search or add a new procedure.</p>
                </div>
              ) : (
                paginatedProcedures.map((proc) => (
                  <div key={proc.id} onClick={() => openInstructions(proc.id)} className={`cursor-pointer bg-white rounded-2xl border border-slate-200 p-5 shadow-sm transition-shadow ${proc.is_active ? 'hover:shadow-md' : 'opacity-80'}`}>
                    <div className="flex items-start gap-4 border-b border-slate-100 pb-5 mb-5">
                      <div className={`h-12 w-12 rounded-[14px] flex items-center justify-center shrink-0 ${proc.is_active ? 'bg-blue-50 text-blue-600 border border-blue-100' : 'bg-slate-50 text-slate-400 border border-slate-200'}`}>
                        <Activity className="h-5 w-5" />
                      </div>
                      <div className="flex-1 min-w-0 mt-1">
                        <h3 className={`font-bold text-lg truncate ${proc.is_active ? 'text-slate-900' : 'text-slate-500'}`}>{proc.name}</h3>
                      </div>
                      <div className="relative" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => setActionDropdownOpen(actionDropdownOpen === proc.id ? null : proc.id)}
                          className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-colors border border-slate-200"
                        >
                          <MoreVertical className="h-5 w-5" />
                        </button>

                        {actionDropdownOpen === proc.id && (
                          <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden z-50 animate-fade-in-up" >
                            <div className="p-1.5">
                              <button
                                onClick={() => openInstructions(proc.id)}
                                className="w-full flex items-center gap-2.5 px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 hover:text-blue-600 rounded-lg transition-colors text-left"
                              >
                                <ClipboardList className="h-4 w-4" /> Instructions
                              </button>
                              <button
                                onClick={() => {
                                  setEditingProcedure(proc);
                                  setActionDropdownOpen(null);
                                }}
                                className="w-full flex items-center gap-2.5 px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 hover:text-blue-600 rounded-lg transition-colors text-left"
                              >
                                <Edit2 className="h-4 w-4" /> Edit Procedure
                              </button>
                              <button
                                onClick={() => {
                                  handleToggleStatus(proc.id, proc.is_active);
                                  setActionDropdownOpen(null);
                                }}
                                className="w-full flex items-center gap-2.5 px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 hover:text-blue-600 rounded-lg transition-colors text-left"
                              >
                                {proc.is_active ? (
                                  <><XCircle className="h-4 w-4" /> Mark Inactive</>
                                ) : (
                                  <><CheckCircle2 className="h-4 w-4" /> Mark Active</>
                                )}
                              </button>
                              <div className="h-px bg-slate-100 my-1"></div>
                              <button
                                onClick={() => {
                                  setDeleteProcedureId(proc.id);
                                  setActionDropdownOpen(null);
                                }}
                                className="w-full flex items-center gap-2.5 px-3 py-2 text-sm font-bold text-red-600 hover:bg-red-50 rounded-lg transition-colors text-left"
                              >
                                <Trash2 className="h-4 w-4" /> Delete Procedure
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-y-5 gap-x-4">
                      <div>
                        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Cost</span>
                        <div className={`flex items-center gap-1.5 font-bold ${proc.is_active ? 'text-slate-700' : 'text-slate-500'}`}>
                          <IndianRupee className="h-3.5 w-3.5 text-slate-400" />
                          {proc.default_cost?.toLocaleString()}
                        </div>
                      </div>

                      <div>
                        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Duration</span>
                        <div className={`flex items-center gap-1.5 font-medium text-sm ${proc.is_active ? 'text-slate-600' : 'text-slate-400'}`}>
                          <Clock className="h-4 w-4 text-slate-400" />
                          {proc.duration_minutes} min
                        </div>
                      </div>

                      <div className="col-span-2">
                        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Status</span>
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${proc.is_active ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-slate-100 text-slate-500 border-slate-200'}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${proc.is_active ? 'bg-emerald-500' : 'bg-slate-400'}`}></span>
                          {proc.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="px-6 py-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 bg-white rounded-b-xl">
                <span className="text-sm text-slate-500">
                  Showing <span className="font-medium text-slate-900">{(currentPage - 1) * itemsPerPage + (filteredProcedures.length > 0 ? 1 : 0)}</span> to <span className="font-medium text-slate-900">{Math.min(currentPage * itemsPerPage, filteredProcedures.length)}</span> of <span className="font-medium text-slate-900">{filteredProcedures.length}</span> procedures
                </span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="p-1.5 rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>

                  <div className="flex items-center gap-1">
                    {getPaginationGroup().map((item, index) => {
                      if (item === '...') {
                        return <span key={`ellipsis-${index}`} className="px-1 text-slate-400">...</span>;
                      }
                      return (
                        <button
                          key={item}
                          onClick={() => setCurrentPage(item)}
                          className={`h-8 w-8 rounded-md text-sm font-medium transition-colors ${currentPage === item ? 'bg-blue-600 text-white border-blue-600' : 'border border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                        >
                          {item}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="p-1.5 rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>

        {/* Right Column: Add Procedure Form */}
        <div className="w-full 2xl:w-1/3">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm sticky top-6 animate-fade-in-up">
            <div className="p-6 border-b border-slate-100 bg-slate-50/50 rounded-t-xl">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Plus className="h-5 w-5 text-blue-600" />
                Add New Procedure
              </h2>
              <p className="mt-1 text-sm text-slate-500">Quickly add a new procedure to your clinic catalog.</p>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6 bg-white rounded-b-xl">
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm animate-fade-in-up flex items-start gap-2">
                  <X className="h-4 w-4 shrink-0 mt-0.5" /> <span>{error}</span>
                </div>
              )}

              {success && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-600 rounded-lg text-sm flex items-center gap-2 animate-fade-in-up">
                  <Check className="h-4 w-4" /> {success}
                </div>
              )}

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700 flex items-center gap-1">
                    Procedure Name <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Activity className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="text" required
                      className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-white"
                      placeholder="e.g. Root Canal - Molar"
                      value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700 flex items-center gap-1">
                      Cost (₹) <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <input
                        type="number" required min="0"
                        className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-white"
                        placeholder="5000"
                        value={form.default_cost} onChange={e => setForm({ ...form, default_cost: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700 flex items-center gap-1">
                      Duration (Min) <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <input
                        type="number" required min="1"
                        className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-white"
                        placeholder="30"
                        value={form.duration_minutes} onChange={e => setForm({ ...form, duration_minutes: e.target.value })}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button" onClick={() => setForm({ name: "", default_cost: "", duration_minutes: "30" })}
                  className="flex-1 px-4 py-2.5 border border-slate-200 text-slate-700 font-bold text-sm rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors flex items-center justify-center gap-2"
                >
                  Cancel
                </button>
                <button
                  type="submit" disabled={isSaving}
                  className="flex-1 px-4 py-2.5 bg-blue-600 text-white font-bold text-sm rounded-lg hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isSaving ? "Saving..." : "Add Procedure"}
                </button>
              </div>
            </form>
          </div>
        </div>

      </div>

      {newProcedure && (
        <InstructionDialog
          isNewProcedure
          procedure={newProcedure}
          onClose={() => setNewProcedure(null)}
          onSaved={() => setNewProcedure(null)}
        />
      )}

      {/* Edit Procedure Modal */}
      {editingProcedure && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h3 className="font-bold text-slate-900 text-lg flex items-center gap-2">
                <Edit2 className="h-5 w-5 text-blue-600" />
                Edit Procedure
              </h3>
              <button
                onClick={() => setEditingProcedure(null)}
                className="p-1.5 hover:bg-slate-200 rounded-lg text-slate-500 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="p-6 space-y-5">
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700 flex items-center gap-1">
                  Procedure Name <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Activity className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="text" required
                    className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-white font-medium text-slate-900"
                    placeholder="e.g. Root Canal"
                    value={editingProcedure.name}
                    onChange={e => setEditingProcedure({ ...editingProcedure, name: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700 flex items-center gap-1">
                    Cost (₹) <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="number" required min="0"
                      className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-white font-medium text-slate-900"
                      value={editingProcedure.default_cost}
                      onChange={e => setEditingProcedure({ ...editingProcedure, default_cost: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700 flex items-center gap-1">
                    Duration (Min) <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="number" required min="1"
                      className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-white font-medium text-slate-900"
                      value={editingProcedure.duration_minutes}
                      onChange={e => setEditingProcedure({ ...editingProcedure, duration_minutes: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-5 mt-2 flex justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingProcedure(null)}
                  className="px-5 py-2.5 border border-slate-200 bg-white text-slate-700 font-bold text-sm rounded-lg hover:bg-slate-50 transition-colors shadow-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="px-5 py-2.5 bg-blue-600 text-white font-bold text-sm rounded-lg hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-70 flex items-center gap-2"
                >
                  <Check className="h-4 w-4" />
                  {isUpdating ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Delete Procedure Modal */}
      {deleteProcedureId && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6">
              <h3 className="font-bold text-slate-900 text-[22px] mb-2 leading-tight">Delete Procedure?</h3>
              <p className="text-[15px] text-slate-500 leading-relaxed">
                Are you sure you want to delete this procedure? This action cannot be undone.
              </p>
            </div>
            <div className="p-5 border-t border-slate-50 bg-white flex justify-end gap-3">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeleteProcedureId(null)}
                className="px-6 py-2.5 border border-slate-200 bg-white text-slate-700 font-bold text-[15px] rounded-xl hover:bg-slate-50 transition-colors shadow-sm disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                autoFocus
                disabled={isDeleting}
                onClick={confirmDeleteProcedure}
                className="px-6 py-2.5 bg-[#e60000] text-white font-bold text-[15px] rounded-xl hover:bg-red-700 transition-colors shadow-sm border border-transparent disabled:opacity-70 flex items-center justify-center min-w-[120px]"
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
