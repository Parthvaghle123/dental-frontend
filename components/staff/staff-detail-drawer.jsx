"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { apiFetch } from "@/lib/api";
import {
  User, Mail, Shield, Building2, Trash2, Check, Plus, AlertTriangle, ChevronsUpDown, X
} from "lucide-react";
import { toast } from "sonner";

const CustomSelect = ({ value, onChange, options, icon: Icon, className = "", disabled = false }) => {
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
        className={`flex items-center justify-between w-full min-h-[42px] px-3 py-2 border border-slate-200 rounded-lg text-sm transition-all ${disabled ? 'bg-slate-50 text-slate-500 cursor-not-allowed' : 'bg-white cursor-pointer focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500 hover:bg-slate-50'}`}
        onClick={() => {
          if (!disabled) setIsOpen(!isOpen);
        }}
      >
        <div className="flex items-center gap-2 truncate pr-4">
          {Icon && <Icon className="h-4 w-4 text-slate-400 shrink-0" />}
          <span className={`font-medium truncate ${!value ? 'text-slate-400' : 'text-slate-700'}`}>{selectedOption?.label || "Select..."}</span>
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

export default function StaffDetailDrawer({ staffId, initialData, isOpen, onClose, onUpdate }) {
  const [staff, setStaff] = useState(initialData || null);
  const [allBranches, setAllBranches] = useState([]);
  const [isLoading, setIsLoading] = useState(!initialData);
  const [isSaving, setIsSaving] = useState(false);
  const [revokeBranchId, setRevokeBranchId] = useState(null);
  const [isRevoking, setIsRevoking] = useState(false);

  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    role: "DOCTOR"
  });

  const [branchToAssign, setBranchToAssign] = useState("");
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const lastFetchedIdRef = useRef(null);

  useEffect(() => {
    if (isOpen && staffId) {
      if (initialData) {
        setStaff(initialData);
        setFormData({
          first_name: initialData.first_name || "",
          last_name: initialData.last_name || "",
          email: initialData.email || "",
          role: initialData.role || "DOCTOR"
        });
        setIsLoading(false);
      }
      if (lastFetchedIdRef.current !== staffId) {
        lastFetchedIdRef.current = staffId;
        fetchStaffDetails();
        fetchAllBranches();
      }
    } else {
      // Reset state on close
      setStaff(null);
      setError(null);
      setSuccess(null);
      lastFetchedIdRef.current = null;
    }
  }, [isOpen, staffId, initialData]);

  const fetchStaffDetails = async () => {
    if (!initialData) setIsLoading(true);
    try {
      const res = await apiFetch(`/staff/${staffId}`);
      const data = await res.json();
      if (data.success && data.data) {
        setStaff(data.data);
        setFormData({
          first_name: data.data.first_name || "",
          last_name: data.data.last_name || "",
          email: data.data.email || "",
          role: data.data.role || "DOCTOR"
        });
        if (onUpdate) onUpdate(data.data);
      }
    } catch (err) {
      setError("Failed to fetch staff details.");
    } finally {
      if (!initialData) setIsLoading(false);
    }
  };

  const fetchAllBranches = async () => {
    try {
      const res = await apiFetch("/branches");
      const data = await res.json();
      if (data.success && data.data) {
        setAllBranches(data.data);
      }
    } catch (err) {
      console.error("Failed to fetch branches", err);
    }
  };

  const handleUpdateDetails = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const payload = { ...formData };
      delete payload.email;
      delete payload.role;

      const res = await apiFetch(`/staff/${staffId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSuccess("Staff details updated successfully.");
        fetchStaffDetails();
        if (onUpdate && data.data) onUpdate(data.data);
        setTimeout(() => {
          setSuccess(null);
          onClose();
        }, 2000);
      } else {
        setError(data.message || "Failed to update staff details.");
      }
    } catch (err) {
      setError("Failed to update staff details.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleAssignBranch = async () => {
    if (!branchToAssign) return;
    setError(null);
    setSuccess(null);
    try {
      const res = await apiFetch(`/staff/${staffId}/branches/${branchToAssign}`, {
        method: "POST"
      });
      const data = await res.json();
      if (res.ok) {
        setSuccess("Branch assigned successfully.");
        fetchStaffDetails();
        setBranchToAssign("");
        setTimeout(() => setSuccess(null), 3000);
      } else {
        setError(data.message || "Failed to assign branch.");
      }
    } catch (err) {
      setError("Failed to assign branch.");
    }
  };

  const confirmRevokeBranch = async () => {
    if (!revokeBranchId) return;
    setError(null);
    setSuccess(null);
    setIsRevoking(true);
    try {
      const res = await apiFetch(`/staff/${staffId}/branches/${revokeBranchId}`, {
        method: "DELETE"
      });
      const data = await res.json();
      if (res.ok) {
        setSuccess("Branch revoked successfully.");
        fetchStaffDetails();
        setRevokeBranchId(null);
        setTimeout(() => setSuccess(null), 3000);
      } else {
        setError(data.message || "Failed to revoke branch.");
      }
    } catch (err) {
      setError("Failed to revoke branch.");
    } finally {
      setIsRevoking(false);
    }
  };

  const assignedBranchIds = staff?.branches?.map(b => b.id) || [];
  const unassignedBranches = allBranches.filter(b => !assignedBranchIds.includes(b.id));

  return (
    <AnimatePresence>
      {isOpen && staffId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/40"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative bg-white rounded-2xl shadow-2xl w-full max-w-[500px] overflow-hidden flex flex-col max-h-[90vh]"
          >
            {/* Drawer Header */}
            <div className="px-6 py-5 border-b border-slate-200 bg-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-lg border border-blue-100">
                    {staff ? (`${staff.first_name?.[0] || 'U'}${staff.last_name?.[0] || ''}`).toUpperCase() : '...'}
                  </div>
                  {staff && (
                    <span className={`absolute bottom-0 right-0 block h-3 w-3 rounded-full border-2 border-white ring-1 ${staff.status === 'ACTIVE' ? 'bg-emerald-500 ring-emerald-500/20' : 'bg-slate-400 ring-slate-400/20'}`} />
                  )}
                </div>
                <div>
                  <h3 className="font-bold text-slate-950 text-base leading-tight">
                    {staff ? `${staff.first_name} ${staff.last_name}` : 'Loading...'}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">Manage staff details and branch access</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-lg border border-slate-200 bg-white shadow-sm flex items-center justify-center text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {error && (
                <div className="p-4 bg-red-50 border border-red-200 text-red-600 rounded-xl text-sm flex items-start gap-2">
                  <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" /> <span>{error}</span>
                </div>
              )}

              {success && (
                <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-600 rounded-xl text-sm flex items-center gap-2">
                  <Check className="h-5 w-5" /> {success}
                </div>
              )}

              {isLoading ? (
                <div className="flex items-center justify-center h-48">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
              ) : !staff ? (
                <div className="text-center py-10 text-slate-500">Staff not found</div>
              ) : (
                <form onSubmit={handleUpdateDetails} className="space-y-8">
                  <div>
                    <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-4">
                      <User className="h-4 w-4 text-blue-600" />
                      Staff Information
                    </h2>
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-slate-700">First Name</label>
                          <input
                            type="text"
                            required
                            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                            value={formData.first_name}
                            onChange={e => setFormData({ ...formData, first_name: e.target.value })}
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-slate-700">Last Name</label>
                          <input
                            type="text"
                            required
                            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                            value={formData.last_name}
                            onChange={e => setFormData({ ...formData, last_name: e.target.value })}
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                          Email Address
                        </label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                          <input
                            type="email"
                            disabled
                            className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 text-slate-500 cursor-not-allowed"
                            value={formData.email}
                            onChange={e => setFormData({ ...formData, email: e.target.value })}
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                          Role
                        </label>
                        <CustomSelect
                          value={formData.role}
                          onChange={v => setFormData({ ...formData, role: v })}
                          disabled={true}
                          icon={Shield}
                          options={[
                            { value: "DOCTOR", label: "Doctor" },
                            { value: "RECEPTIONIST", label: "Receptionist" },
                            { value: "BRANCH_ADMIN", label: "Branch Admin" },
                          ]}
                          className="w-full"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Branches Section */}
                  <div className="pt-2">
                    <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-4">
                      <Building2 className="h-4 w-4 text-blue-600" />
                      Assigned Branches
                    </h2>

                    <div className="space-y-4">
                      {staff.branches && staff.branches.length > 0 ? (
                        <ul className="space-y-2">
                          {staff.branches.map(branch => (
                            <li key={branch.id} className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
                              <div className="font-medium text-xs text-slate-800">{branch.name}</div>
                              <button
                                type="button"
                                onClick={() => setRevokeBranchId(branch.id)}
                                className="p-1.5 text-rose-500 hover:bg-rose-100 rounded-md transition-colors"
                                title="Revoke Branch"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-xs text-slate-500 text-center py-2">No branches assigned.</p>
                      )}

                      {unassignedBranches.length > 0 && (
                        <div className="pt-4 border-t border-slate-100">
                          <label className="text-xs font-semibold text-slate-700 mb-2 block">Assign New Branch</label>
                          <div className="flex gap-2">
                            <div className="flex-1">
                              <CustomSelect
                                value={branchToAssign}
                                onChange={setBranchToAssign}
                                options={[
                                  { value: "", label: "Select a branch..." },
                                  ...unassignedBranches.map(b => ({ value: b.id, label: b.name }))
                                ]}
                              />
                            </div>
                            <button
                              type="button"
                              onClick={handleAssignBranch}
                              disabled={!branchToAssign}
                              className="px-3 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-900 disabled:opacity-50 transition-colors"
                            >
                              <Plus className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="pt-4 flex justify-end">
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="px-5 py-2 bg-blue-600 text-white font-medium text-sm rounded-lg hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-70 flex items-center gap-2"
                    >
                      {isSaving ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </form>
              )}
            </div>

            {revokeBranchId && (
              <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4 animate-in fade-in duration-200">
                <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
                  <div className="p-6">
                    <h3 className="font-bold text-slate-900 text-[22px] mb-2 leading-tight">Revoke Branch Access?</h3>
                    <p className="text-[15px] text-slate-500 leading-relaxed">
                      Are you sure you want to revoke this branch's access for the staff member?
                    </p>
                  </div>
                  <div className="p-5 border-t border-slate-50 bg-white flex justify-end gap-3">
                    <button
                      type="button"
                      disabled={isRevoking}
                      onClick={() => setRevokeBranchId(null)}
                      className="px-6 py-2.5 border border-slate-200 bg-white text-slate-700 font-bold text-[15px] rounded-xl hover:bg-slate-50 transition-colors shadow-sm disabled:opacity-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      autoFocus
                      disabled={isRevoking}
                      onClick={confirmRevokeBranch}
                      className="px-6 py-2.5 bg-[#e60000] text-white font-bold text-[15px] rounded-xl hover:bg-red-700 transition-colors shadow-sm border border-transparent disabled:opacity-70 flex items-center justify-center min-w-[120px]"
                    >
                      {isRevoking ? "Revoking..." : "Revoke"}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
