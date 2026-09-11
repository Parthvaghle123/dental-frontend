"use client";

import React, { useState, useEffect } from "react";
import { apiFetch, globalApiCache, updateCachedList } from "@/lib/api";
import {
  Search, Check, X, ShieldAlert, FileText, Loader2, Plus,
  Filter, LayoutGrid, List as ListIcon, Pencil, Trash2,
  FolderPlus, CheckCircle2, Trash, CheckCircle, MoreVertical
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export default function MedicalConditionsPage() {
  const [conditions, setConditions] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState("list"); // 'list' or 'grid'

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  const [openMenuId, setOpenMenuId] = useState(null);

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [deletingConditionId, setDeletingConditionId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [form, setForm] = useState({ name: "" });

  const deduplicateConditions = (list = []) => {
    if (!Array.isArray(list)) return [];
    const seen = new Set();
    const result = [];
    for (const item of list) {
      const norm = (item.name || "").trim().toLowerCase();
      if (norm && !seen.has(norm)) {
        seen.add(norm);
        result.push(item);
      }
    }
    return result;
  };

  useEffect(() => {
    // Read from cache immediately on mount (client-only, no SSR mismatch)
    const cached = globalApiCache.get("/medical-conditions");
    if (cached && cached.body) {
      try {
        const parsed = JSON.parse(cached.body);
        const data = parsed.data || parsed || [];
        if (data.length > 0) {
          const unique = deduplicateConditions(data);
          // If cached data had duplicates, bust the cache immediately
          if (unique.length !== data.length) {
            globalApiCache.invalidate("/medical-conditions");
          }
          setConditions(unique);
          setLoading(false);
        }
      } catch (e) {}
    }

    let isMounted = true;
    fetchData(true).then(() => {
      // Data refreshed from network
    });
    return () => { isMounted = false; };
  }, []);

  const DEFAULT_CONDITIONS = [
    'Diabetes',
    'Hypertension',
    'Asthma',
    'Cardiac Disease',
    'Bleeding Disorder',
    'Allergies'
  ];

  const fetchData = async (skipCache = true) => {
    const hasCache = globalApiCache.get("/medical-conditions");
    if (!hasCache && !skipCache) setLoading(true);
    try {
      const res = await apiFetch("/medical-conditions", { skipCache });
      const data = await res.json();
      if (data.data) {
        const unique = deduplicateConditions(data.data);
        setConditions(unique);
      }
      if (!skipCache && res.fromCache) {
          setLoading(false);
      }
      return res.fromCache;
    } catch (err) {
      console.error("Failed to fetch medical conditions", err);
      toast.error("Failed to load medical conditions.");
      return false;
    } finally {
      setLoading(false);
    }
  };

  const filteredConditions = conditions.filter(c => {
    const matchesSearch = (c.name?.toLowerCase() || "").includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  const totalPages = Math.ceil(filteredConditions.length / itemsPerPage);
  const paginatedConditions = filteredConditions.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const activeCount = conditions.filter(c => c.is_active).length;
  const inactiveCount = conditions.filter(c => !c.is_active).length;
  const totalCount = conditions.length;

  const handleOpenAdd = () => {
    setForm({ name: "" });
    setError("");
    setEditingId(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (condition) => {
    setForm({ name: condition.name });
    setError("");
    setEditingId(condition.id);
    setIsModalOpen(true);
    setOpenMenuId(null);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setForm({ name: "" });
    setError("");
    setEditingId(null);
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      setError("Condition name is required");
      return;
    }
    if (form.name.trim().length < 2) {
      setError("Condition name must be at least 2 characters long");
      return;
    }

    setIsSaving(true);
    setError("");

    try {
      const url = editingId ? `/medical-conditions/${editingId}` : "/medical-conditions";
      const method = editingId ? "PUT" : "POST";

      const res = await apiFetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form)
      });
      const data = await res.json();

      if (res.ok) {
        toast.success(`Medical condition ${editingId ? "updated" : "added"} successfully.`);
        if (editingId) {
          setConditions(prev => deduplicateConditions(prev.map(c => c.id === editingId ? { ...c, ...data.data } : c)));
          globalApiCache.invalidate("/medical-conditions");
        } else {
          setConditions(prev => deduplicateConditions([...prev, data.data]));
          globalApiCache.invalidate("/medical-conditions");
        }
        handleCloseModal();
      } else {
        const errorMsg = Array.isArray(data.message) ? data.message[0] : (data.message || `Failed to ${editingId ? "update" : "save"} medical condition`);
        setError(errorMsg);
        toast.error(errorMsg);
      }
    } catch (err) {
      console.error("Save error", err);
      setError("An unexpected error occurred");
      toast.error("An unexpected error occurred");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteCondition = (id) => {
    setDeletingConditionId(id);
    setOpenMenuId(null);
  };

  const confirmDeleteCondition = async () => {
    if (!deletingConditionId) return;
    setIsDeleting(true);
    try {
      const res = await apiFetch(`/medical-conditions/${deletingConditionId}`, {
        method: "DELETE"
      });
      if (res.ok) {
        toast.success("Medical condition deleted successfully.");
        setConditions(prev => prev.filter(c => c.id !== deletingConditionId));
        globalApiCache.invalidate("/medical-conditions");
        setDeletingConditionId(null);
      } else {
        const data = await res.json();
        toast.error(data.message || "Failed to delete condition.");
      }
    } catch (err) {
      console.error("Delete error", err);
      toast.error("An unexpected error occurred.");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleToggleStatus = async (condition) => {
    setOpenMenuId(null);
    try {
      const res = await apiFetch(`/medical-conditions/${condition.id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ is_active: !condition.is_active })
      });
      if (res.ok) {
        toast.success(`Condition marked as ${!condition.is_active ? 'active' : 'inactive'}.`);
        setConditions(prev => prev.map(c => c.id === condition.id ? { ...c, is_active: !condition.is_active } : c));
        updateCachedList("medical-conditions", (list) => list.map(c => c.id === condition.id ? { ...c, is_active: !condition.is_active } : c));
      } else {
        const data = await res.json();
        toast.error(data.message || "Failed to update status.");
      }
    } catch (err) {
      console.error("Status update error", err);
      toast.error("An unexpected error occurred.");
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Unknown date";
    const options = { day: 'numeric', month: 'short', year: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-GB', options);
  };

  return (
    <div className="space-y-6 w-full h-full pb-8 animate-in fade-in slide-in-from-bottom-4 duration-500">

      {/* Top Header Card */}
      <div className="bg-white rounded-[24px] border border-slate-100 shadow-sm p-8 relative overflow-hidden">
        {/* Background illustration/gradient elements */}
        <div className="absolute right-0 top-0 w-1/3 h-full bg-gradient-to-l from-blue-50/50 to-transparent pointer-events-none" />

        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center relative z-10 gap-8 lg:gap-12 w-full">

          <div className="flex flex-col gap-8 flex-1 min-w-0">
            {/* Title Section */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <ShieldAlert size={24} className="stroke-[1.5]" />
              </div>
              <div className="min-w-0">
                <h1 className="text-[24px] sm:text-[28px] font-bold text-slate-900 tracking-tight truncate">Medical Conditions Master</h1>
                <p className="text-slate-500 font-medium text-sm sm:text-base truncate">Manage the master list of medical conditions.</p>
              </div>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full">
              {/* Total Conditions */}
              <div className="flex items-center gap-4 px-5 py-4 bg-white border border-slate-100 rounded-2xl shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
                <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <FileText size={20} />
                </div>
                <div className="overflow-hidden">
                  <h3 className="text-xl font-bold text-slate-900 leading-none mb-1 truncate">{totalCount}</h3>
                  <p className="text-xs text-slate-500 font-medium truncate">Total Conditions</p>
                </div>
              </div>

              {/* Active */}
              <div className="flex items-center gap-4 px-5 py-4 bg-white border border-slate-100 rounded-2xl shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
                <div className="h-10 w-10 rounded-xl bg-green-50 text-green-600 flex items-center justify-center shrink-0">
                  <CheckCircle2 size={20} />
                </div>
                <div className="overflow-hidden">
                  <h3 className="text-xl font-bold text-slate-900 leading-none mb-1 truncate">{activeCount}</h3>
                  <p className="text-xs text-slate-500 font-medium truncate">Active</p>
                </div>
              </div>

              {/* Inactive */}
              <div className="flex items-center gap-4 px-5 py-4 bg-white border border-slate-100 rounded-2xl shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
                <div className="h-10 w-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                  <Trash size={20} />
                </div>
                <div className="overflow-hidden">
                  <h3 className="text-xl font-bold text-slate-900 leading-none mb-1 truncate">{inactiveCount}</h3>
                  <p className="text-xs text-slate-500 font-medium truncate">Inactive</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Section: Folder Icon and Button */}
          <div className="flex flex-col items-center gap-5 w-full lg:w-[240px] xl:w-[280px] shrink-0 lg:mr-8 mt-4 lg:mt-0">
            <div className="w-full h-24 bg-gradient-to-br from-blue-100 to-blue-200/50 rounded-2xl flex items-center justify-center relative shadow-inner">
              {/* Simulating the 3D folder illustration from the screenshot */}
              <FolderPlus size={48} className="text-blue-500 drop-shadow-md" />
              <div className="absolute -top-2 -right-2 bg-white rounded-full p-1 shadow-sm">
                <div className="h-6 w-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
                  <Plus size={14} />
                </div>
              </div>
            </div>
            <Button
              onClick={handleOpenAdd}
              className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-lg shadow-blue-500/20 px-6 h-11 w-full font-bold transition-all"
            >
              <Plus size={18} className="mr-2" />
              Add Condition
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="bg-white rounded-[24px] border border-slate-100 shadow-sm flex flex-col">
        {/* Toolbar */}
        <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 rounded-t-[24px]">
          <div className="relative w-full max-w-md">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-slate-400" />
            </div>
            <input
              type="text"
              placeholder="Search medical conditions..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-11 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-slate-400 font-medium"
            />
          </div>

          <div className="flex items-center gap-3">
            <Button variant="outline" className="rounded-xl border-slate-200 text-slate-700 font-medium h-11 px-4 hidden sm:flex items-center gap-2">
              <Filter size={16} />
              Filter
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 flex flex-col">
          {loading && conditions.length === 0 ? (
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-5">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="p-5 rounded-2xl border border-slate-100 bg-white shadow-sm flex flex-col gap-6 animate-pulse">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 w-full">
                      <div className="h-12 w-12 rounded-2xl bg-slate-100 shrink-0"></div>
                      <div className="h-5 w-1/2 bg-slate-100 rounded-lg"></div>
                    </div>
                    <div className="h-8 w-8 rounded-full bg-slate-100 shrink-0"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : filteredConditions.length === 0 ? (
            <div className="flex flex-col items-center justify-center flex-1 py-16 text-slate-500">
              <div className="h-16 w-16 rounded-full bg-slate-50 flex items-center justify-center mb-4 border border-slate-100">
                <Search className="h-8 w-8 text-slate-400" />
              </div>
              <p className="text-lg font-bold text-slate-900 mb-1">No conditions found</p>
              <p className="text-sm text-slate-500">Try adjusting your search or add a new condition.</p>
            </div>
          ) : (
            // GRID VIEW
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-5">
              {paginatedConditions.map((condition) => (
                <div
                  key={condition.id}
                  className="p-5 rounded-2xl border border-slate-200 bg-white shadow-[0_2px_10px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_30px_rgba(0,0,0,0.04)] hover:border-slate-300 transition-all group relative flex flex-col gap-6"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 truncate mr-2">
                      <div className="h-12 w-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100 shrink-0">
                        <FileText size={20} className="stroke-[2]" />
                      </div>
                      <h3 className="font-bold text-slate-900 text-[17px] truncate">{condition.name}</h3>
                    </div>

                    {!DEFAULT_CONDITIONS.includes(condition.name) && (
                      <div className="relative shrink-0">
                        <button
                          onClick={() => setOpenMenuId(openMenuId === condition.id ? null : condition.id)}
                          className="h-8 w-8 rounded-full hover:bg-slate-100 text-slate-400 flex items-center justify-center transition-colors"
                        >
                          <MoreVertical size={18} />
                        </button>

                        <AnimatePresence>
                          {openMenuId === condition.id && (
                            <>
                              <div
                                className="fixed inset-0 z-40"
                                onClick={() => setOpenMenuId(null)}
                              />
                              <motion.div
                                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                                className="absolute right-0 top-10 w-44 bg-white rounded-xl shadow-xl border border-slate-100 py-1.5 z-50 overflow-hidden"
                              >
                                <button onClick={() => handleToggleStatus(condition)} className="w-full px-4 py-2.5 text-left text-[14px] font-bold text-slate-700 hover:bg-slate-50 hover:text-blue-600 flex items-center gap-2.5 transition-colors border-b border-slate-100 whitespace-nowrap">
                                  {condition.is_active !== false ? (
                                    <><X size={16} /> Mark Inactive</>
                                  ) : (
                                    <><CheckCircle2 size={16} /> Mark Active</>
                                  )}
                                </button>
                                <button onClick={() => handleOpenEdit(condition)} className="w-full px-4 py-2.5 text-left text-[14px] font-bold text-slate-700 hover:bg-slate-50 hover:text-blue-600 flex items-center gap-2.5 transition-colors whitespace-nowrap">
                                  <Pencil size={16} /> Edit
                                </button>
                                <button onClick={() => handleDeleteCondition(condition.id)} className="w-full px-4 py-2.5 text-left text-[14px] font-bold text-red-600 hover:bg-red-50 flex items-center gap-2.5 transition-colors whitespace-nowrap">
                                  <Trash2 size={16} /> Delete
                                </button>
                              </motion.div>
                            </>
                          )}
                        </AnimatePresence>
                      </div>
                    )}
                  </div>

                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer Pagination */}
        {filteredConditions.length > itemsPerPage && (
          <div className="p-4 border-t border-slate-100 bg-slate-50/30 flex items-center justify-between mt-auto rounded-b-[24px]">
            <p className="text-sm text-slate-500 font-medium">
              Showing <span className="font-bold text-slate-700">{(currentPage - 1) * itemsPerPage + 1}</span> to <span className="font-bold text-slate-700">{Math.min(currentPage * itemsPerPage, filteredConditions.length)}</span> of <span className="font-bold text-slate-700">{filteredConditions.length}</span> conditions
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="h-8 w-8 rounded border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-50 disabled:opacity-50 transition-colors"
              >
                <span className="text-xs font-bold">&lt;</span>
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`h-8 w-8 rounded flex items-center justify-center font-bold text-sm transition-colors ${currentPage === page ? 'bg-blue-600 text-white' : 'border border-slate-200 text-slate-500 hover:bg-slate-50'}`}
                >
                  {page}
                </button>
              ))}

              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="h-8 w-8 rounded border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-50 disabled:opacity-50 transition-colors"
              >
                <span className="text-xs font-bold">&gt;</span>
              </button>
            </div>
          </div>
        )}

      </div>

      {/* Add Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={handleCloseModal}
              className="fixed inset-0 bg-slate-900/40 z-[100]"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-white rounded-[24px] shadow-2xl z-[101] overflow-hidden border border-slate-100"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between p-6 border-b border-slate-100">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
                    <FolderPlus size={24} />
                  </div>
                  <div>
                    <h2 className="font-bold text-slate-900 text-xl tracking-tight">{editingId ? "Edit Condition" : "Add Condition"}</h2>
                    <p className="text-sm text-slate-500 font-medium">{editingId ? "Update medical condition details" : "Create a new medical condition"}</p>
                  </div>
                </div>
                <button
                  onClick={handleCloseModal}
                  className="h-9 w-9 rounded-xl hover:bg-slate-100 text-slate-500 flex items-center justify-center transition-colors border border-transparent hover:border-slate-200"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6">
                {error && (
                  <div className="mb-5 p-4 bg-red-50 border border-red-100 text-red-600 rounded-xl text-sm font-bold flex items-center gap-3">
                    <ShieldAlert size={18} />
                    {error}
                  </div>
                )}
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700">Condition Name <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => {
                      setForm({ ...form, name: e.target.value });
                      if (error) setError("");
                    }}
                    className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:ring-offset-0 transition-all placeholder:text-slate-400"
                    placeholder="e.g. Hypertension, Diabetes..."
                  />
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex justify-end gap-3">
                <Button
                  onClick={handleCloseModal}
                  variant="outline"
                  className="rounded-xl border-slate-200 hover:bg-slate-100 text-slate-700 h-11 px-6 font-bold"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSave}
                  disabled={isSaving}
                  className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white h-11 px-8 shadow-md shadow-blue-500/20 font-bold"
                >
                  {isSaving ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</>
                  ) : (
                    <><Check className="mr-2 h-4 w-4" /> Save Condition</>
                  )}
                </Button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Dialog */}
      {deletingConditionId && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/50 p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6">
              <h3 className="font-bold text-slate-900 text-[22px] mb-2 leading-tight">Delete Condition?</h3>
              <p className="text-[15px] text-slate-500 leading-relaxed">
                Are you sure you want to delete this medical condition? This action cannot be undone.
              </p>
            </div>
            <div className="p-5 border-t border-slate-50 bg-white flex justify-end gap-3">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeletingConditionId(null)}
                className="px-6 py-2.5 border border-slate-200 bg-white text-slate-700 font-bold text-[15px] rounded-xl hover:bg-slate-50 transition-colors shadow-sm disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                autoFocus
                disabled={isDeleting}
                onClick={confirmDeleteCondition}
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
