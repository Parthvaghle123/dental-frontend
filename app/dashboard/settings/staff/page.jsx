"use client";

import React, { useState, useEffect, useRef } from "react";
import { apiFetch, globalApiCache, updateCachedList } from "@/lib/api";
import {
  Search, UserPlus, Building2, User, Mail,
  Check, ChevronsUpDown, X, MoreVertical, Shield, MapPin, ChevronLeft, ChevronRight, Edit2, Trash2, UserX, UserCheck
} from "lucide-react";
import Link from "next/link";
import Cookies from "js-cookie";
import StaffDetailDrawer from "@/components/staff/staff-detail-drawer";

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

export default function StaffPage() {
  const currentUserRole = typeof window !== "undefined" ? Cookies.get("user_role") : "";
  const [staff, setStaff] = useState(() => {
    if (typeof window !== "undefined") {
      const cached = globalApiCache.get("/staff?is_active=true");
      if (cached && cached.body) {
        try {
          const parsed = JSON.parse(cached.body);
          return parsed.data || parsed || [];
        } catch (e) {
          return [];
        }
      }
    }
    return [];
  });
  const [branches, setBranches] = useState([]);
  const [isLoading, setIsLoading] = useState(() => {
    if (typeof window !== "undefined") {
      return !globalApiCache.get("/staff?is_active=true");
    }
    return true;
  });
  const [actionDropdownOpen, setActionDropdownOpen] = useState(null);

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedStaffId, setSelectedStaffId] = useState(null);
  const [deleteStaffId, setDeleteStaffId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("All Roles");
  const [branchFilter, setBranchFilter] = useState("All Branches");
  const [statusFilter, setStatusFilter] = useState("Active");

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    role: "DOCTOR",
    branch_ids: [],
    primary_branch_id: ""
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const [branchDropdownOpen, setBranchDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    let isMounted = true;
    fetchBranches(false).then((fromCache) => {
        if (fromCache && isMounted) fetchBranches(true);
    });

    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setBranchDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
        isMounted = false;
        document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    fetchStaff(false).then((fromCache) => {
        if (fromCache && isMounted) fetchStaff(true);
    });
    return () => { isMounted = false; };
  }, [statusFilter]);

  const fetchBranches = async (skipCache = false) => {
    try {
      const res = await apiFetch("/branches", { skipCache });
      const data = await res.json();
      if (data.success && data.data) {
        setBranches(data.data);
        if (data.data.length > 0) {
          const storedId = typeof window !== 'undefined' ? localStorage.getItem('active_branch_id') : null;
          const defaultBranch = storedId && data.data.find(b => b.id === storedId) ? storedId : data.data[0].id;
          setFormData(prev => ({
            ...prev,
            branch_ids: [defaultBranch],
            primary_branch_id: defaultBranch
          }));
        }
      }
      return res.fromCache;
    } catch (err) {
      console.error("Failed to fetch branches", err);
      // Fallback for visual layout during dev if API fails
      if (branches.length === 0) {
        setBranches([
          { id: "uuid-branch-1", name: "Surat Main" },
          { id: "uuid-branch-2", name: "Vadodara Clinic" }
        ]);
      }
      return false;
    }
  };

  const fetchStaff = async (skipCache = false) => {
    try {
      let queryParam = "";
      if (statusFilter === "Active") {
        queryParam = "is_active=true";
      } else if (statusFilter === "Pending") {
        queryParam = "is_pending=true";
      } else {
        queryParam = "is_active=false";
      }
      const url = `/staff?${queryParam}`;
      const hasCache = globalApiCache.get(url);
      if (!hasCache && !skipCache) setIsLoading(true);
      const res = await apiFetch(url, { skipCache });
      const data = await res.json();
      if (data.success && data.data) {
        setStaff(data.data);
      }
      if (!skipCache && res.fromCache) {
          setIsLoading(false);
      }
      return res.fromCache;
    } catch (err) {
      console.error("Failed to fetch staff", err);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleStatus = async (staffId, currentStatus) => {
    try {
      const newStatus = currentStatus === "ACTIVE" ? "INACTIVE" : "ACTIVE";
      const res = await apiFetch(`/staff/${staffId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus, is_active: newStatus === "ACTIVE" }),
      });
      if (res.ok) {
        const shouldKeep = 
          (statusFilter === "Active" && (newStatus === "ACTIVE" || newStatus === "PENDING")) ||
          (statusFilter === "Pending" && newStatus === "PENDING") ||
          (statusFilter === "Inactive" && newStatus === "INACTIVE");
        
        if (shouldKeep) {
          setStaff(prev => prev.map(s => s.id === staffId ? { ...s, status: newStatus, is_active: newStatus === "ACTIVE" } : s));
          updateCachedList("staff", (list) => list.map(s => s.id === staffId ? { ...s, status: newStatus, is_active: newStatus === "ACTIVE" } : s));
        } else {
          setStaff(prev => prev.filter(s => s.id !== staffId));
          updateCachedList("staff", (list) => list.filter(s => s.id !== staffId));
        }
      } else {
        const errorData = await res.json();
        toast.error(errorData.message || "Failed to update staff status");
      }
    } catch (err) {
      console.error("Failed to update status", err);
      toast.error("An error occurred while updating status");
    } finally {
      setActionDropdownOpen(null);
    }
  };

  const confirmDeleteStaff = async () => {
    if (!deleteStaffId) return;
    setIsDeleting(true);
    try {
      const res = await apiFetch(`/staff/${deleteStaffId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setDeleteStaffId(null);
        setStaff(prev => prev.filter(s => s.id !== deleteStaffId));
        updateCachedList("staff", (list) => list.filter(s => s.id !== deleteStaffId));
      }
    } catch (err) {
      console.error("Failed to delete staff", err);
    } finally {
      setIsDeleting(false);
      setActionDropdownOpen(null);
    }
  };

  const handleBranchSelect = (branchId) => {
    let newBranchIds = [...formData.branch_ids];
    if (newBranchIds.includes(branchId)) {
      newBranchIds = newBranchIds.filter(id => id !== branchId);
    } else {
      newBranchIds.push(branchId);
    }

    let newPrimary = formData.primary_branch_id;
    if (newBranchIds.length === 1) {
      newPrimary = newBranchIds[0];
    } else if (newBranchIds.length === 0) {
      newPrimary = "";
    } else if (!newBranchIds.includes(newPrimary)) {
      newPrimary = "";
    }

    setFormData({
      ...formData,
      branch_ids: newBranchIds,
      primary_branch_id: newPrimary
    });
  };

  const removeBranch = (branchId, e) => {
    e.stopPropagation();
    handleBranchSelect(branchId);
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (formData.branch_ids.length > 1 && !formData.primary_branch_id) {
      setError("Please select a primary branch when assigning multiple branches to this user.");
      return;
    }

    if (formData.branch_ids.length === 0) {
      setError("Please select at least one branch.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await apiFetch("/staff/invite-staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.message || "Failed to invite staff.");
      } else {
        setSuccess(`Invitation sent to ${formData.email}`);
        const storedId = typeof window !== 'undefined' ? localStorage.getItem('active_branch_id') : null;
        const defaultBranch = storedId && branches.find(b => b.id === storedId) ? storedId : (branches[0]?.id || "");
        setFormData({
          first_name: "",
          last_name: "",
          email: "",
          role: "DOCTOR",
          branch_ids: defaultBranch ? [defaultBranch] : [],
          primary_branch_id: defaultBranch
        });
        if (data.data) {
          const newStatus = data.data.status || "PENDING";
          const shouldKeep = 
            (statusFilter === "Active" && (newStatus === "ACTIVE" || newStatus === "PENDING")) ||
            (statusFilter === "Pending" && newStatus === "PENDING") ||
            (statusFilter === "Inactive" && newStatus === "INACTIVE");
          
          if (shouldKeep) {
            setStaff(prev => [...prev, data.data]);
            updateCachedList("staff", (list) => [...list, data.data]);
          }
        }
        setTimeout(() => setSuccess(null), 5000);
      }
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredStaff = staff.filter(member => {
    const searchStr = `${member.first_name || ''} ${member.last_name || ''} ${member.email || ''}`.toLowerCase();
    const matchesSearch = searchStr.includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter === "All Roles" || member.role === roleFilter;
    const matchesBranch = branchFilter === "All Branches" || (member.branches && member.branches.some(b => b.id === branchFilter || b.name === branchFilter));
    return matchesSearch && matchesRole && matchesBranch;
  });

  const totalPages = Math.ceil(filteredStaff.length / itemsPerPage) || 1;
  const paginatedStaff = filteredStaff.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  // Reset to page 1 if search/filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, roleFilter, branchFilter]);

  const getPaginationGroup = () => {
    if (totalPages <= 5) return Array.from({ length: totalPages }, (_, i) => i + 1);
    if (currentPage <= 3) return [1, 2, 3, 4, '...', totalPages];
    if (currentPage >= totalPages - 2) return [1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    return [1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages];
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="mb-6 flex items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Staff Members</h1>
          <p className="mt-0.5 text-sm text-slate-500">Manage your team, their roles, and branch access.</p>
        </div>
      </div>

      <div className="flex flex-col 2xl:flex-row gap-6 items-start">
        {/* Right Column: Invite Form */}
        <div className="w-full 2xl:w-1/3 order-2">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm sticky top-6 animate-fade-in-up">
            <div className="p-6 border-b border-slate-100 bg-slate-50/50 rounded-t-xl">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <UserPlus className="h-5 w-5 text-blue-600" />
                Invite New Staff
              </h2>
              <p className="mt-1 text-sm text-slate-500">Add a new team member and assign them to specific branches.</p>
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
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700 flex items-center gap-1">
                      First Name <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <input
                        type="text"
                        required
                        placeholder="Jane"
                        className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-white"
                        value={formData.first_name}
                        onChange={e => setFormData({ ...formData, first_name: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-700 flex items-center gap-1">
                      Last Name <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <input
                        type="text"
                        required
                        placeholder="Smith"
                        className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-white"
                        value={formData.last_name}
                        onChange={e => setFormData({ ...formData, last_name: e.target.value })}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700 flex items-center gap-1">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="email"
                      required
                      placeholder="jane.smith@example.com"
                      className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-white"
                      value={formData.email}
                      onChange={e => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700 flex items-center gap-1">
                    Role <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <CustomSelect
                      value={formData.role}
                      onChange={val => setFormData({ ...formData, role: val })}
                      icon={Shield}
                      options={[
                        { value: "DOCTOR", label: "Doctor" },
                        { value: "RECEPTIONIST", label: "Receptionist" },
                        ...(currentUserRole !== "BRANCH_ADMIN" ? [{ value: "BRANCH_ADMIN", label: "Branch Admin" }] : []),
                      ]}
                      className="w-full"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="h-8 w-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                      <Building2 className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">Assign to Branches</h3>
                      <p className="text-xs text-slate-500">Select one or more branches for this staff member.</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {/* Multi-Select Branches */}
                    <div className="relative" ref={dropdownRef}>
                      <div
                        className="w-full min-h-[42px] px-3 py-2 border border-slate-200 rounded-lg text-sm focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500 transition-all bg-white cursor-pointer flex flex-wrap gap-1.5 items-center justify-between"
                        onClick={() => setBranchDropdownOpen(!branchDropdownOpen)}
                      >
                        <div className="flex flex-wrap gap-1.5 items-center flex-1">
                          {formData.branch_ids.length === 0 && (
                            <span className="text-slate-400 flex items-center gap-1.5 px-1 py-0.5">
                              <MapPin className="h-4 w-4" /> Select branches
                            </span>
                          )}
                          {formData.branch_ids.map(id => {
                            const b = branches.find(br => br.id === id);
                            return b ? (
                              <span key={id} className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 border border-slate-200 px-2 py-1 rounded-md text-xs font-medium">
                                {b.name}
                                <button type="button" onClick={(e) => removeBranch(id, e)} className="text-slate-400 hover:text-slate-600 ml-0.5">
                                  <X className="h-3 w-3" />
                                </button>
                              </span>
                            ) : null;
                          })}
                        </div>
                        <ChevronsUpDown className="h-4 w-4 text-slate-400 shrink-0 ml-2" />
                      </div>

                      {branchDropdownOpen && (
                        <div className="absolute z-10 mt-1 w-full bg-white border border-slate-200 rounded-lg shadow-lg overflow-hidden animate-fade-in-up">
                          <div className="max-h-48 overflow-y-auto p-1">
                            {branches.map(b => {
                              const isSelected = formData.branch_ids.includes(b.id);
                              return (
                                <div
                                  key={b.id}
                                  className={`flex items-center px-3 py-2.5 rounded-md text-sm cursor-pointer transition-colors ${isSelected ? 'bg-blue-50 text-blue-700' : 'hover:bg-slate-50 text-slate-700'}`}
                                  onClick={() => handleBranchSelect(b.id)}
                                >
                                  <div className={`w-4 h-4 rounded border flex items-center justify-center mr-3 ${isSelected ? 'bg-blue-600 border-blue-600' : 'border-slate-300'}`}>
                                    {isSelected && <Check className="h-3 w-3 text-white" />}
                                  </div>
                                  <span className="font-medium">{b.name}</span>
                                </div>
                              );
                            })}
                            {branches.length === 0 && (
                              <div className="px-3 py-2 text-sm text-slate-500 text-center">No branches found</div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Primary Branch Selection - Animates in if multiple branches selected */}
                    {formData.branch_ids.length > 1 && (
                      <div className="space-y-1.5 animate-fade-in-up">
                        <label className="text-sm font-semibold text-slate-700 flex items-center gap-1">
                          Select Primary Branch <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                          <select
                            className="w-full pl-9 pr-10 py-2.5 border border-slate-200 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 appearance-none bg-white cursor-pointer"
                            value={formData.primary_branch_id}
                            onChange={e => setFormData({ ...formData, primary_branch_id: e.target.value })}
                            required
                          >
                            <option value="" disabled>Select a branch</option>
                            {formData.branch_ids.map(id => {
                              const b = branches.find(br => br.id === id);
                              return b ? <option key={b.id} value={b.id}>{b.name}</option> : null;
                            })}
                          </select>
                          <ChevronsUpDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  className="flex-1 px-4 py-2.5 border border-slate-200 text-slate-700 font-bold text-sm rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors flex items-center justify-center gap-2"
                  onClick={() => setFormData({
                    first_name: "", last_name: "", email: "", role: "DOCTOR", branch_ids: [], primary_branch_id: ""
                  })}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 px-4 py-2.5 bg-blue-600 text-white font-bold text-sm rounded-lg hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >

                  {isSubmitting ? "Sending..." : "Send Invitation"}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Left Column: Staff List */}
        <div className="w-full 2xl:w-2/3 order-1">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
            <div className="p-4 border-b border-slate-100 flex flex-col 2xl:flex-row gap-4 justify-between items-start 2xl:items-center bg-slate-50/50 rounded-t-xl">
              <div className="relative w-full flex-1 min-w-[200px] max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search staff by name, email, or phone..."
                  className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-white"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="flex flex-wrap items-center gap-3 w-full 2xl:w-auto">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-500 tracking-wider">STATUS:</span>
                  <div className="relative min-w-[120px]">
                    <CustomSelect
                      value={statusFilter}
                      onChange={setStatusFilter}
                      options={[
                        { value: "Active", label: "Active" },
                        { value: "Pending", label: "Pending" },
                        { value: "Inactive", label: "Inactive" },
                      ]}
                    />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-500 tracking-wider">ROLE:</span>
                  <div className="relative min-w-[140px]">
                    <CustomSelect
                      value={roleFilter}
                      onChange={setRoleFilter}
                      options={[
                        { value: "All Roles", label: "All Roles" },
                        { value: "DOCTOR", label: "Doctor" },
                        { value: "RECEPTIONIST", label: "Receptionist" },
                        ...(currentUserRole !== "BRANCH_ADMIN" ? [{ value: "BRANCH_ADMIN", label: "Branch Admin" }] : []),
                      ]}
                    />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-500 tracking-wider">BRANCH:</span>
                  <div className="relative min-w-[160px]">
                    <CustomSelect
                      value={branchFilter}
                      onChange={setBranchFilter}
                      options={[
                        { value: "All Branches", label: "All Branches" },
                        ...branches.map(b => ({ value: b.id, label: b.name }))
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
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Staff Member</th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">Role</th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">Branches</th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">Status</th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {isLoading && staff.length === 0 ? (
                    Array.from({ length: 5 }).map((_, idx) => (
                      <tr key={idx}>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-full bg-slate-200 animate-pulse"></div>
                            <div className="space-y-2">
                              <div className="h-4 w-32 bg-slate-200 rounded animate-pulse"></div>
                              <div className="h-3 w-40 bg-slate-200 rounded animate-pulse"></div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <div className="h-6 w-20 bg-slate-200 rounded-full mx-auto animate-pulse"></div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <div className="h-6 w-24 bg-slate-200 rounded-full mx-auto animate-pulse"></div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <div className="h-6 w-16 bg-slate-200 rounded-full mx-auto animate-pulse"></div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <div className="h-7 w-7 bg-slate-200 rounded-md mx-auto animate-pulse"></div>
                        </td>
                      </tr>
                    ))
                  ) : paginatedStaff.length > 0 ? paginatedStaff.map((member, idx) => (
                    <tr key={member.id || idx} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-sm border border-blue-100">
                            {(member.first_name?.[0] || 'U')}{(member.last_name?.[0] || '')}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900">{member.first_name} {member.last_name}</p>
                            <p className="text-sm text-slate-500">{member.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100 capitalize">
                          {member.role?.toLowerCase() || 'Doctor'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
                          {member.branches?.[0]?.name || 'All Branches'}
                          {member.branches?.length > 1 && <span className="ml-1 text-slate-400">+{member.branches.length - 1}</span>}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
                          member.status === 'INACTIVE' 
                            ? 'bg-red-50 text-red-700 border-red-100' 
                            : member.status === 'PENDING'
                            ? 'bg-amber-50 text-amber-700 border-amber-100'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-100'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            member.status === 'INACTIVE' 
                              ? 'bg-red-500' 
                              : member.status === 'PENDING'
                              ? 'bg-amber-500'
                              : 'bg-emerald-500'
                          }`}></span>
                          {member.status === 'PENDING' ? 'Pending' : member.status === 'INACTIVE' ? 'Inactive' : 'Active'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="relative">
                          <button
                            onClick={() => setActionDropdownOpen(actionDropdownOpen === member.id ? null : member.id)}
                            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-md transition-colors border border-transparent hover:border-slate-200"
                          >
                            <MoreVertical className="h-4 w-4" />
                          </button>

                          {actionDropdownOpen === member.id && (
                            <div className="absolute right-0 mt-1 w-48 bg-white border border-slate-200 rounded-lg shadow-lg overflow-hidden z-50 animate-fade-in-up font-bold">
                              <div className="p-1">
                                <button
                                  onClick={() => {
                                    setSelectedStaffId(member.id);
                                    setIsDrawerOpen(true);
                                    setActionDropdownOpen(null);
                                  }}
                                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-blue-600 rounded-md transition-colors text-left"
                                >
                                  <Edit2 className="h-4 w-4" /> View/Edit
                                </button>
                                <button
                                  onClick={() => handleToggleStatus(member.id, member.status)}
                                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-blue-600 rounded-md transition-colors text-left"
                                >
                                  {member.status === "ACTIVE" ? (
                                    <><UserX className="h-4 w-4" /> Mark Inactive</>
                                  ) : (
                                    <><UserCheck className="h-4 w-4" /> Mark Active</>
                                  )}
                                </button>
                                <div className="h-px bg-slate-100 my-1"></div>
                                <button
                                  onClick={() => {
                                    setDeleteStaffId(member.id);
                                    setActionDropdownOpen(null);
                                  }}
                                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-md transition-colors text-left"
                                >
                                  <Trash2 className="h-4 w-4" /> Delete Staff
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan="5" className="px-6 py-12 text-center text-slate-500">
                        No staff members found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Mobile/Tablet Card View */}
            <div className="xl:hidden w-full p-4 md:p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              {isLoading && staff.length === 0 ? (
                Array.from({ length: 4 }).map((_, idx) => (
                  <div key={idx} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm animate-pulse">
                    <div className="flex items-start gap-4 border-b border-slate-100 pb-5 mb-5">
                      <div className="h-14 w-14 rounded-full bg-slate-200 shrink-0"></div>
                      <div className="flex-1 space-y-2 mt-1">
                        <div className="h-5 w-40 bg-slate-200 rounded"></div>
                        <div className="h-4 w-48 bg-slate-200 rounded"></div>
                      </div>
                      <div className="h-8 w-8 rounded-lg bg-slate-200"></div>
                    </div>
                    <div className="grid grid-cols-1 gap-6">
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-11 rounded-xl bg-slate-200 shrink-0"></div>
                        <div className="space-y-2">
                          <div className="h-3 w-12 bg-slate-200 rounded"></div>
                          <div className="h-6 w-20 bg-slate-200 rounded-full"></div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-11 rounded-xl bg-slate-200 shrink-0"></div>
                        <div className="space-y-2">
                          <div className="h-3 w-16 bg-slate-200 rounded"></div>
                          <div className="h-6 w-32 bg-slate-200 rounded-full"></div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-11 rounded-xl bg-slate-200 shrink-0"></div>
                        <div className="space-y-2">
                          <div className="h-3 w-12 bg-slate-200 rounded"></div>
                          <div className="h-6 w-24 bg-slate-200 rounded-full"></div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : paginatedStaff.length > 0 ? (
                paginatedStaff.map(member => (
                  <div key={member.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-start gap-4 border-b border-slate-100 pb-5 mb-5">
                      <div className="h-14 w-14 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xl border-4 border-blue-50 shrink-0">
                        {(member.first_name?.[0] || 'U')}{(member.last_name?.[0] || '')}
                      </div>
                      <div className="flex-1 min-w-0 mt-0.5">
                        <h3 className="font-bold text-slate-900 text-xl truncate">{member.first_name} {member.last_name}</h3>
                        <div className="flex items-center gap-2 text-slate-500 mt-1.5">
                          <Mail className="h-4 w-4 text-blue-500 shrink-0" />
                          <p className="text-[15px] truncate text-slate-600">{member.email}</p>
                        </div>
                      </div>

                      <div className="relative">
                        <button
                          onClick={() => setActionDropdownOpen(actionDropdownOpen === member.id ? null : member.id)}
                          className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-colors border border-slate-200"
                        >
                          <MoreVertical className="h-5 w-5" />
                        </button>

                        {actionDropdownOpen === member.id && (
                          <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden z-50 animate-fade-in-up">
                            <div className="p-1.5">
                              <button
                                onClick={() => {
                                  setSelectedStaffId(member.id);
                                  setIsDrawerOpen(true);
                                  setActionDropdownOpen(null);
                                }}
                                className="w-full flex items-center gap-2.5 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-blue-600 rounded-lg transition-colors text-left"
                              >
                                <Edit2 className="h-4 w-4" /> View/Edit Details
                              </button>
                              <button
                                onClick={() => handleToggleStatus(member.id, member.status)}
                                className="w-full flex items-center gap-2.5 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-blue-600 rounded-lg transition-colors text-left"
                              >
                                {member.status === "ACTIVE" ? (
                                  <><UserX className="h-4 w-4" /> Mark Inactive</>
                                ) : (
                                  <><UserCheck className="h-4 w-4" /> Mark Active</>
                                )}
                              </button>
                              <div className="h-px bg-slate-100 my-1"></div>
                              <button
                                onClick={() => {
                                  setDeleteStaffId(member.id);
                                  setActionDropdownOpen(null);
                                }}
                                className="w-full flex items-center gap-2.5 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors text-left"
                              >
                                <Trash2 className="h-4 w-4" /> Delete Staff
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-y-6 gap-x-4">
                      <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-[14px] bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                          <User className="h-5 w-5" />
                        </div>
                        <div>
                          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Role</span>
                          <span className="inline-flex items-center px-3.5 py-1.5 rounded-full text-sm font-medium bg-blue-50/70 text-blue-700 capitalize border border-blue-100">
                            {member.role?.toLowerCase() || 'Doctor'}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-[14px] bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                          <Building2 className="h-5 w-5" />
                        </div>
                        <div>
                          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Branches</span>
                          <span className="inline-flex items-center px-3.5 py-1.5 rounded-full text-sm font-medium bg-indigo-50/70 text-indigo-700 capitalize border border-indigo-100">
                            {member.branches?.[0]?.name || 'All Branches'}
                            {member.branches?.length > 1 && <span className="ml-1 opacity-70">+{member.branches.length - 1}</span>}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 col-span-1">
                        <div className={`h-12 w-12 rounded-[14px] flex items-center justify-center shrink-0 ${
                          member.status === 'INACTIVE' 
                            ? 'bg-red-50 text-red-600' 
                            : member.status === 'PENDING'
                            ? 'bg-amber-50 text-amber-600'
                            : 'bg-emerald-50 text-emerald-600'
                        }`}>
                          <Shield className="h-5 w-5" />
                        </div>
                        <div>
                          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Status</span>
                          <span className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-medium border ${
                            member.status === 'INACTIVE' 
                              ? 'bg-red-50 text-red-700 border-red-100' 
                              : member.status === 'PENDING'
                              ? 'bg-amber-50 text-amber-700 border-amber-100'
                              : 'bg-emerald-50 text-emerald-700 border-emerald-100'
                          }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${
                              member.status === 'INACTIVE' 
                                ? 'bg-red-500' 
                                : member.status === 'PENDING'
                                ? 'bg-amber-500'
                                : 'bg-emerald-500'
                            }`}></span>
                            {member.status === 'PENDING' ? 'Pending' : member.status === 'INACTIVE' ? 'Inactive' : 'Active'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-slate-500 bg-white rounded-2xl border border-slate-200 md:col-span-2">
                  No staff members found.
                </div>
              )}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between bg-white">
                <span className="text-sm text-slate-500">
                  Showing <span className="font-medium text-slate-900">{(currentPage - 1) * itemsPerPage + 1}</span> to <span className="font-medium text-slate-900">{Math.min(currentPage * itemsPerPage, filteredStaff.length)}</span> of <span className="font-medium text-slate-900">{filteredStaff.length}</span> staff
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
      </div>
      <StaffDetailDrawer
        staffId={selectedStaffId}
        initialData={staff.find(s => s.id === selectedStaffId)}
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onUpdate={(updatedStaff) => {
          if (updatedStaff) {
            const existingMember = staff.find(s => s.id === updatedStaff.id);
            const mergedStaff = existingMember ? { ...existingMember, ...updatedStaff } : updatedStaff;
            const newStatus = mergedStaff.status;
            const shouldKeep = 
              (statusFilter === "Active" && (newStatus === "ACTIVE" || newStatus === "PENDING")) ||
              (statusFilter === "Pending" && newStatus === "PENDING") ||
              (statusFilter === "Inactive" && newStatus === "INACTIVE");
            
            if (shouldKeep) {
              setStaff(prev => prev.map(s => s.id === updatedStaff.id ? mergedStaff : s));
            } else {
              setStaff(prev => prev.filter(s => s.id !== updatedStaff.id));
            }
          }
        }}
      />

      {deleteStaffId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6">
              <h3 className="font-bold text-slate-900 text-[22px] mb-2 leading-tight">Delete Staff Member?</h3>
              <p className="text-[15px] text-slate-500 leading-relaxed">
                Are you sure you want to delete this staff member? This action cannot be undone.
              </p>
            </div>
            <div className="p-5 border-t border-slate-50 bg-white flex justify-end gap-3">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeleteStaffId(null)}
                className="px-6 py-2.5 border border-slate-200 bg-white text-slate-700 font-bold text-[15px] rounded-xl hover:bg-slate-50 transition-colors shadow-sm disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                autoFocus
                disabled={isDeleting}
                onClick={confirmDeleteStaff}
                className="px-6 py-2.5 bg-[#e60000] text-white font-bold text-[15px] rounded-xl hover:bg-red-700 transition-colors shadow-sm border border-transparent disabled:opacity-70 flex items-center justify-center min-w-[120px]"
              >
                {isDeleting ? "Deleting..." : "Delete Staff"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
