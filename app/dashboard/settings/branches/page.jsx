"use client";

import React, { useState, useEffect, useRef } from "react";
import { apiFetch, globalApiCache, updateCachedList } from "@/lib/api";
import {
  Building2, MapPin, Phone, MessageSquare, MoreVertical, Plus,
  Search, Palette, Check, X, Building, Edit, Trash, Ban, UploadCloud, Clock
} from "lucide-react";
import { ClockTimePicker } from "@/components/ui/clock-time-picker";
import { motion, AnimatePresence } from "framer-motion";
import Cookies from "js-cookie";
import BranchInfoModal from "@/components/branches/branch-info-modal";

const formatTime = (timeStr) => {
  if (!timeStr) return '--:--';
  const [hourStr, minuteStr] = timeStr.split(':');
  let hour = parseInt(hourStr, 10);
  const minute = minuteStr;
  const ampm = hour >= 12 ? 'PM' : 'AM';
  hour = hour % 12;
  hour = hour ? hour : 12;
  const formattedHour = hour < 10 ? `0${hour}` : hour;
  return `${formattedHour}:${minute} ${ampm}`;
};

export default function ClinicBranchesPage() {
  const currentUserRole = typeof window !== "undefined" ? Cookies.get("user_role") : "";
  const [branches, setBranches] = useState(() => {
    if (typeof window !== "undefined") {
      const cached = globalApiCache.get("/branches");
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
  const [org, setOrg] = useState(null);
  const [loading, setLoading] = useState(() => {
    if (typeof window !== "undefined") {
      return !globalApiCache.get("/branches");
    }
    return true;
  });

  // Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL"); // ALL, ACTIVE, INACTIVE

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [infoBranch, setInfoBranch] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  // Delete modal state
  const [deleteBranchId, setDeleteBranchId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [form, setForm] = useState({
    name: "", city: "", state: "", address: "",
    phone: "", whatsapp_number: "", color_code: "#3B82F6", logo_url: "",
    start_time: "", end_time: ""
  });

  // Action Menu state
  const [activeMenuId, setActiveMenuId] = useState(null);

  // Google Maps Autocomplete custom logic
  const addressContainerRef = useRef(null);
  const [mapsLoaded, setMapsLoaded] = useState(false);
  const [addressPredictions, setAddressPredictions] = useState([]);
  const [showAddressPredictions, setShowAddressPredictions] = useState(false);

  useEffect(() => {
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (!apiKey) return;

    if (window.google && window.google.maps && window.google.maps.places) {
      setMapsLoaded(true);
      return;
    }

    const scriptId = 'google-maps-script';
    if (document.getElementById(scriptId)) return;

    const script = document.createElement('script');
    script.id = scriptId;
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
    script.async = true;
    script.defer = true;
    script.onload = () => setMapsLoaded(true);
    document.head.appendChild(script);
  }, []);

  useEffect(() => {
    if (!mapsLoaded || !window.google || !window.google.maps || !window.google.maps.places) return;

    // Only fetch predictions if the user is typing
    if (!showAddressPredictions) return;

    if (!form.address || form.address.length < 3) {
      setAddressPredictions([]);
      return;
    }

    const service = new window.google.maps.places.AutocompleteService();
    service.getPlacePredictions(
      { input: form.address, types: ['geocode', 'establishment'] },
      (predictions, status) => {
        if (status === window.google.maps.places.PlacesServiceStatus.OK && predictions) {
          setAddressPredictions(predictions);
        } else {
          setAddressPredictions([]);
        }
      }
    );
  }, [form.address, mapsLoaded, showAddressPredictions]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (addressContainerRef.current && !addressContainerRef.current.contains(e.target)) {
        setShowAddressPredictions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleAddressSelect = (prediction) => {
    setShowAddressPredictions(false);

    if (!window.google || !window.google.maps || !window.google.maps.Geocoder) return;

    const geocoder = new window.google.maps.Geocoder();
    geocoder.geocode({ placeId: prediction.place_id }, (results, status) => {
      if (status === "OK" && results[0]) {
        const place = results[0];
        let city = '';
        let state = '';
        let fullAddress = prediction.description;

        place.address_components.forEach(component => {
          const types = component.types;
          if (types.includes('locality')) {
            city = component.long_name;
          }
          if (types.includes('administrative_area_level_2') && !city) {
            city = component.long_name;
          }
          if (types.includes('administrative_area_level_1')) {
            state = component.long_name;
          }
        });

        setForm(prev => ({
          ...prev,
          address: fullAddress,
          city: city || prev.city,
          state: state || prev.state,
        }));
      }
    });
  };

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      const orgCache = await fetchOrg(false);
      const branchesCache = await fetchData(false);
      if (isMounted) {
        if (orgCache) fetchOrg(true);
        if (branchesCache) fetchData(true);
      }
    };
    load();
    return () => { isMounted = false; };
  }, []);

  // Handle keyboard shortcuts for delete modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!deleteBranchId || isDeleting) return;
      if (e.key === "Enter") {
        e.preventDefault();
        handleDeleteBranch(deleteBranchId);
      } else if (e.key === "Escape") {
        setDeleteBranchId(null);
      }
    };

    if (deleteBranchId) {
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [deleteBranchId, isDeleting]);

  const fetchOrg = async (skipCache = false) => {
    try {
      const res = await apiFetch("/organization/me", { skipCache });
      const data = await res.json();
      if (data.success) {
        setOrg(data.data);
      }
      return res.fromCache;
    } catch (err) {
      console.error("Failed to fetch org", err);
      return false;
    }
  };

  const fetchData = async (skipCache = false) => {
    const hasCache = globalApiCache.get("/branches");
    if (!hasCache && !skipCache) setLoading(true);
    try {
      const res = await apiFetch("/branches", { skipCache });
      const data = await res.json();
      if (data.success) {
        setBranches(data.data);
      }
      if (!skipCache && res.fromCache) {
        setLoading(false);
      }
      return res.fromCache;
    } catch (err) {
      console.error("Failed to fetch branches", err);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const filteredBranches = branches.filter(branch => {
    const matchesSearch = (branch.name?.toLowerCase() || "").includes(searchQuery.toLowerCase()) ||
      (branch.city?.toLowerCase() || "").includes(searchQuery.toLowerCase()) ||
      (branch.state?.toLowerCase() || "").includes(searchQuery.toLowerCase()) ||
      (branch.phone || "").includes(searchQuery);

    if (statusFilter === "ACTIVE") return matchesSearch && branch.is_active;
    if (statusFilter === "INACTIVE") return matchesSearch && !branch.is_active;
    return matchesSearch;
  });

  const handleOpenAdd = () => {
    setIsEditing(false);
    setForm({
      name: "", city: "", state: "", address: "",
      phone: "", whatsapp_number: "", color_code: "#3B82F6", logo_url: "",
      start_time: "", end_time: ""
    });
    setError("");
    setIsModalOpen(true);
    setActiveMenuId(null);
  };

  const handleOpenEdit = (branch) => {
    setIsEditing(true);
    setSelectedBranch(branch);
    setForm({
      name: branch.name || "",
      city: branch.city || "",
      state: branch.state || "",
      address: branch.address || "",
      phone: branch.phone || org?.phone || "",
      whatsapp_number: branch.whatsapp_number || "",
      color_code: branch.color_code || "#3B82F6",
      logo_url: branch.logo_url || "",
      start_time: branch.start_time ? branch.start_time.substring(0, 5) : "",
      end_time: branch.end_time ? branch.end_time.substring(0, 5) : ""
    });
    setError("");
    setIsModalOpen(true);
    setActiveMenuId(null);
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 4 * 1024 * 1024) {
      setError("Logo file size must be less than 4MB (due to server limits).");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    setIsSaving(true);
    setError("");

    try {
      const res = await apiFetch(`/upload/file`, {
        method: "POST",
        body: formData
      });
      const data = await res.json();
      if (data.success && data.data?.url) {
        setForm(prev => ({ ...prev, logo_url: data.data.url }));
      } else {
        setError(data.message || "File upload failed.");
      }
    } catch (err) {
      setError("An error occurred during file upload.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Client-side validations
    if (form.name.trim().length < 2) {
      setError("Name must be at least 2 characters.");
      return;
    }
    if (form.city.trim().length < 2) {
      setError("City must be at least 2 characters.");
      return;
    }
    if (form.phone && !/^[0-9]{10}$/.test(form.phone)) {
      setError("Phone number must be exactly 10 digits.");
      return;
    }
    if (form.whatsapp_number && !/^[0-9]{10}$/.test(form.whatsapp_number)) {
      setError("WhatsApp number must be exactly 10 digits.");
      return;
    }
    if (form.color_code && !/^#[0-9A-Fa-f]{6}$/.test(form.color_code)) {
      setError("Color code must be a valid hex color code starting with #.");
      return;
    }
    const timeRegex = /^(0[0-9]|1[0-9]|2[0-3]):[0-5][0-9]$/;
    if (form.start_time && !timeRegex.test(form.start_time)) {
      setError("Start time must be in HH:MM format (e.g., 09:00).");
      return;
    }
    if (form.end_time && !timeRegex.test(form.end_time)) {
      setError("End time must be in HH:MM format (e.g., 21:00).");
      return;
    }

    setIsSaving(true);

    const payload = { ...form };
    if (!payload.start_time) delete payload.start_time;
    if (!payload.end_time) delete payload.end_time;
    if (!payload.phone) delete payload.phone;
    if (!payload.whatsapp_number) delete payload.whatsapp_number;

    try {
      const url = isEditing ? `/branches/${selectedBranch.id}` : `/branches`;
      const method = isEditing ? "PUT" : "POST";

      const res = await apiFetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Something went wrong");
      }

      setIsModalOpen(false);
      if (isEditing) {
        setBranches(prev => prev.map(b => b.id === selectedBranch.id ? { ...b, ...data.data } : b));
        updateCachedList("branches", (list) => list.map(b => b.id === selectedBranch.id ? { ...b, ...data.data } : b));
      } else {
        setBranches(prev => [...prev, data.data]);
        updateCachedList("branches", (list) => [...list, data.data]);
      }
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('branchesUpdated'));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleStatus = async (branch) => {
    try {
      const res = await apiFetch(`/branches/${branch.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: !branch.is_active })
      });
      const data = await res.json();
      if (data.success) {
        setBranches(prev => prev.map(b => b.id === branch.id ? { ...b, is_active: !branch.is_active } : b));
        updateCachedList("branches", (list) => list.map(b => b.id === branch.id ? { ...b, is_active: !branch.is_active } : b));
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new Event('branchesUpdated'));
        }
      }
    } catch (err) {
      console.error("Failed to toggle status", err);
    }
    setActiveMenuId(null);
  };

  const handleDeleteBranch = async (branchId) => {
    setIsDeleting(true);

    try {
      const res = await apiFetch(`/branches/${branchId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setBranches(prev => prev.filter(b => b.id !== branchId));
        updateCachedList("branches", (list) => list.filter(b => b.id !== branchId));
        setDeleteBranchId(null);
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new Event('branchesUpdated'));
        }
      } else {
        alert(data.message || "Failed to delete branch");
      }
    } catch (err) {
      console.error("Failed to delete branch", err);
      alert("An error occurred while deleting the branch.");
    } finally {
      setIsDeleting(false);
    }
    setActiveMenuId(null);
  };

  const copyOrgPhone = () => {
    if (org?.phone) {
      setForm(prev => ({ ...prev, phone: org.phone, whatsapp_number: org.phone }));
    }
  };

  return (
    <div className="space-y-6 pb-8">

      {/* Header */}
      <div className="mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Clinic Branches</h1>
            <p className="mt-0.5 text-sm text-slate-500">Manage physical locations, contact numbers, and appointment badge styling.</p>
          </div>
        </div>
        {currentUserRole !== 'BRANCH_ADMIN' && (
          <button
            onClick={handleOpenAdd}
            className="px-5 py-2.5 bg-blue-600 text-white font-bold text-sm rounded-xl hover:bg-blue-700 transition-colors shadow-sm flex items-center gap-2 shrink-0"
          >
            <Plus className="h-4 w-4" /> Add Branch
          </button>
        )}
      </div>

      {/* Filters Area */}
      <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm mb-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-slate-400" />
          </div>
          <input
            type="text"
            placeholder="Search by name, city, state, or phone..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-slate-900 bg-slate-50"
          />
        </div>

        <div className="flex items-center p-1 bg-slate-50 rounded-full border border-slate-200 w-full md:w-auto shrink-0 overflow-x-auto h-10 shadow-sm">
          <button
            onClick={() => setStatusFilter("ALL")}
            className={`relative px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors cursor-pointer shrink-0 border border-transparent h-full flex items-center justify-center ${statusFilter === "ALL"
              ? "text-blue-600"
              : "text-slate-500 hover:bg-slate-100 hover:text-slate-700"
              }`}
          >
            {statusFilter === "ALL" && (
              <motion.div
                layoutId="branch-tab-indicator"
                className="absolute inset-0 rounded-full bg-white border border-blue-600 shadow-sm"
                initial={false}
                transition={{ type: "spring", stiffness: 500, damping: 35 }}
              />
            )}
            <span className="relative z-10">All Status</span>
          </button>
          <button
            onClick={() => setStatusFilter("ACTIVE")}
            className={`relative px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors cursor-pointer shrink-0 border border-transparent h-full flex items-center justify-center ${statusFilter === "ACTIVE"
              ? "text-blue-600"
              : "text-slate-500 hover:bg-slate-100 hover:text-slate-700"
              }`}
          >
            {statusFilter === "ACTIVE" && (
              <motion.div
                layoutId="branch-tab-indicator"
                className="absolute inset-0 rounded-full bg-white border border-blue-600 shadow-sm"
                initial={false}
                transition={{ type: "spring", stiffness: 500, damping: 35 }}
              />
            )}
            <span className="relative z-10">Active</span>
          </button>
          <button
            onClick={() => setStatusFilter("INACTIVE")}
            className={`relative px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors cursor-pointer shrink-0 border border-transparent h-full flex items-center justify-center ${statusFilter === "INACTIVE"
              ? "text-blue-600"
              : "text-slate-500 hover:bg-slate-100 hover:text-slate-700"
              }`}
          >
            {statusFilter === "INACTIVE" && (
              <motion.div
                layoutId="branch-tab-indicator"
                className="absolute inset-0 rounded-full bg-white border border-blue-600 shadow-sm"
                initial={false}
                transition={{ type: "spring", stiffness: 500, damping: 35 }}
              />
            )}
            <span className="relative z-10">Inactive</span>
          </button>
        </div>
      </div>

      {/* Grid */}
      {loading && branches.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm h-full">
              <div className="flex items-start justify-between mb-5">
                <div className="flex items-center gap-3 w-full">
                  <div className="h-10 w-10 rounded-xl bg-slate-100 animate-pulse shrink-0"></div>
                  <div className="space-y-2.5 w-full flex-1 pr-4">
                    <div className="h-4 w-3/4 bg-slate-100 rounded animate-pulse"></div>
                    <div className="flex gap-2">
                      <div className="h-3 w-16 bg-slate-100 rounded animate-pulse"></div>
                      <div className="h-3 w-20 bg-slate-100 rounded animate-pulse"></div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="space-y-4 pt-4 border-t border-slate-50">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 h-7 w-7 rounded-lg bg-slate-100 animate-pulse shrink-0"></div>
                  <div className="space-y-2 w-full flex-1 py-1">
                    <div className="h-2 w-12 bg-slate-100 rounded animate-pulse"></div>
                    <div className="h-3 w-5/6 bg-slate-100 rounded animate-pulse"></div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 h-7 w-7 rounded-lg bg-slate-100 animate-pulse shrink-0"></div>
                  <div className="space-y-2 w-full flex-1 py-1">
                    <div className="h-2 w-16 bg-slate-100 rounded animate-pulse"></div>
                    <div className="h-3 w-1/2 bg-slate-100 rounded animate-pulse"></div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : filteredBranches.length === 0 ? (
        <div className="py-20 text-center bg-white rounded-2xl border border-slate-200 shadow-sm">
          <Building2 className="h-12 w-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-slate-900">No Branches Found</h3>
          <p className="text-sm text-slate-500 mt-1">Try adjusting your filters or add a new branch.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredBranches.map((branch, idx) => (
            <div key={branch.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow relative group animate-fade-in-up" style={{ animationFillMode: 'both', animationDelay: `${idx * 50}ms` }}>

              <div className="flex items-start justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div
                    className="h-10 w-10 rounded-xl flex items-center justify-center border shrink-0 overflow-hidden"
                    style={
                      branch.logo_url
                        ? { backgroundColor: '#ffffff', borderColor: '#e2e8f0' }
                        : { backgroundColor: `${branch.color_code || '#3B82F6'}15`, color: branch.color_code || '#3B82F6', borderColor: `${branch.color_code || '#3B82F6'}30` }
                    }
                  >
                    {branch.logo_url ? (
                      <img src={branch.logo_url} alt={branch.name} className="h-full w-full object-cover scale-[1.35] translate-y-[2px]" />
                    ) : (
                      <Building2 className="h-5 w-5" />
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 truncate max-w-[180px]" title={branch.name}>{branch.name}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      {branch.is_active ? (
                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                          <div className="h-1.5 w-1.5 rounded-full bg-emerald-500"></div> Active
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                          <div className="h-1.5 w-1.5 rounded-full bg-slate-400"></div> Inactive
                        </div>
                      )}

                      <div className="flex items-center gap-1.5 text-[10px] font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-md" style={{ color: branch.color_code, backgroundColor: `${branch.color_code}15` }}>
                        <Palette className="h-3 w-3" /> Code: {branch.color_code?.toUpperCase()}
                      </div>
                    </div>
                  </div>
                </div>

                {currentUserRole !== 'BRANCH_ADMIN' && (
                  <div className="relative">
                    <button
                      onClick={() => setActiveMenuId(activeMenuId === branch.id ? null : branch.id)}
                      className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors border border-slate-100"
                    >
                      <MoreVertical className="h-4 w-4" />
                    </button>

                    {activeMenuId === branch.id && (
                      <div className="absolute right-0 mt-2 w-40 bg-white rounded-xl shadow-lg border border-slate-200 z-10 py-1.5 overflow-hidden animate-fade-in-up">
                        <button
                          onClick={() => {
                            setInfoBranch(branch);
                            setActiveMenuId(null);
                          }}
                          className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 font-semibold flex items-center gap-3 transition-colors"
                        >
                          <Building2 className="h-4 w-4 text-slate-400" /> Info
                        </button>
                        <button
                          onClick={() => handleOpenEdit(branch)}
                          className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 font-semibold flex items-center gap-3 transition-colors"
                        >
                          <Edit className="h-4 w-4 text-slate-400" /> Edit Details
                        </button>
                        <button
                          onClick={() => handleToggleStatus(branch)}
                          className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 font-semibold flex items-center gap-3 transition-colors"
                        >
                          {branch.is_active ? <Ban className="h-4 w-4 text-orange-500" /> : <Check className="h-4 w-4 text-emerald-500" />}
                          {branch.is_active ? "Inactive" : "Active"}
                        </button>

                        <div className="h-px bg-slate-100 my-1 mx-3"></div>

                        <button
                          onClick={() => {
                            setDeleteBranchId(branch.id);
                            setActiveMenuId(null);
                          }}
                          className="w-full text-left px-4 py-2 text-sm text-slate-900 hover:bg-slate-50 font-bold flex items-center gap-3 transition-colors"
                        >
                          <Trash className="h-4 w-4 text-slate-700" /> Delete
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="space-y-4 pt-4 border-t border-slate-50">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 h-7 w-7 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                    <MapPin className="h-3.5 w-3.5 text-blue-500" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Address</p>
                    <p className="text-sm font-bold text-slate-700 leading-tight">
                      {[
                        branch.address,
                        branch.city && (!branch.address || !branch.address.includes(branch.city)) ? branch.city : null,
                        branch.state && (!branch.address || !branch.address.includes(branch.state)) ? branch.state : null
                      ].filter(Boolean).join(', ')}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="mt-0.5 h-7 w-7 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                    <Phone className="h-3.5 w-3.5 text-blue-500" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Phone Number</p>
                    <p className="text-sm font-bold text-slate-700 leading-tight">{branch.phone || org?.phone || 'N/A'}</p>
                  </div>
                </div>

                {(branch.start_time || branch.end_time) && (
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 h-7 w-7 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                      <Clock className="h-3.5 w-3.5 text-blue-500" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Working Hours</p>
                      <p className="text-sm font-bold text-slate-700 leading-tight">
                        {formatTime(branch.start_time)} - {formatTime(branch.end_time)}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {branch.whatsapp_number && (
                <div className="mt-5 pt-3 border-t border-emerald-50">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-emerald-50 rounded-lg text-emerald-700 text-xs font-bold border border-emerald-100/50">
                    <MessageSquare className="h-3.5 w-3.5" />
                    WhatsApp: {branch.whatsapp_number}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] animate-fade-in-up">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Building className="h-5 w-5 text-blue-600" />
                {isEditing ? "Edit Branch Details" : "Add New Branch"}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 hover:bg-slate-200 rounded-lg text-slate-500 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto">
              {error && (
                <div className="mb-6 p-3 bg-red-50 text-red-600 text-sm rounded-xl border border-red-100">
                  {error}
                </div>
              )}

              <form id="branchForm" onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Branch Name *</label>
                    <input
                      type="text" required
                      className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 font-medium text-slate-900"
                      placeholder="e.g. Smile Dental - Downtown"
                      value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                    />
                  </div>

                  <div className="md:col-span-2 relative" ref={addressContainerRef}>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Address *</label>
                    <input
                      type="text" required
                      className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 font-medium text-slate-900 bg-white"
                      placeholder="e.g. 123 Main St (Start typing to search)"
                      value={form.address}
                      onChange={e => {
                        setForm({ ...form, address: e.target.value });
                        setShowAddressPredictions(true);
                      }}
                      onFocus={() => setShowAddressPredictions(true)}
                      autoComplete="off"
                    />

                    {showAddressPredictions && addressPredictions.length > 0 && (
                      <div className="absolute z-50 mt-1 bg-white border border-slate-200/80 rounded-2xl shadow-xl w-full left-0 overflow-hidden top-full">
                        <div className="py-1.5 max-h-[250px] overflow-y-auto style-scrollbar">
                          {addressPredictions.map((prediction) => (
                            <button
                              type="button"
                              key={prediction.place_id}
                              onClick={() => handleAddressSelect(prediction)}
                              className="flex items-center w-full px-4 py-3 text-[14px] font-medium text-left transition-all cursor-pointer text-[#0f172a] hover:bg-slate-50 hover:text-slate-900"
                            >
                              {prediction.description}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">City *</label>
                    <input
                      type="text" required
                      className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 font-medium text-slate-900"
                      placeholder="e.g. New York"
                      value={form.city} onChange={e => setForm({ ...form, city: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">State *</label>
                    <input
                      type="text" required
                      className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 font-medium text-slate-900"
                      placeholder="e.g. NY"
                      value={form.state} onChange={e => setForm({ ...form, state: e.target.value })}
                    />
                  </div>

                  <div className="md:col-span-2 p-4 bg-slate-50 border border-slate-200 rounded-xl">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-sm font-bold text-slate-900">Contact Details</h4>
                      {/* <button
                        type="button"
                        onClick={copyOrgPhone}
                        className="text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors"
                      >
                        Copy from Org
                      </button> */}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Phone Number *</label>
                        <input
                          type="text" required maxLength="10"
                          className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 font-medium text-slate-900 bg-white"
                          placeholder="10 digit number"
                          value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value.replace(/\D/g, '') })}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">WhatsApp Number</label>
                        <input
                          type="text" maxLength="10"
                          className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 font-medium text-slate-900 bg-white"
                          placeholder="Optional"
                          value={form.whatsapp_number} onChange={e => setForm({ ...form, whatsapp_number: e.target.value.replace(/\D/g, '') })}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="md:col-span-2 p-4 bg-slate-50 border border-slate-200 rounded-xl">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-sm font-bold text-slate-900">Working Hours</h4>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Start Time</label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-[#b0bac8] z-10">
                            <Clock size={17} strokeWidth={2} />
                          </div>
                          <ClockTimePicker
                            id="start_time"
                            value={form.start_time}
                            onChange={(val) => setForm({ ...form, start_time: val })}
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">End Time</label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-[#b0bac8] z-10">
                            <Clock size={17} strokeWidth={2} />
                          </div>
                          <ClockTimePicker
                            id="end_time"
                            value={form.end_time}
                            onChange={(val) => setForm({ ...form, end_time: val })}
                            align="right"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Badge Color Code *</label>
                    <div className="flex items-center gap-3">
                      <input
                        type="color" required
                        className="h-10 w-12 rounded-lg cursor-pointer border-0 p-0"
                        value={form.color_code} onChange={e => setForm({ ...form, color_code: e.target.value })}
                      />
                      <input
                        type="text" required pattern="^#[0-9a-fA-F]{6}$"
                        className="flex-1 px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 font-medium text-slate-900"
                        placeholder="#3B82F6"
                        value={form.color_code} onChange={e => setForm({ ...form, color_code: e.target.value })}
                      />
                    </div>
                    <p className="text-xs text-slate-500 mt-2">This color is used for appointment badges on the calendar.</p>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Branch Logo</label>
                    <div className="bg-slate-50/50 border border-slate-200 rounded-xl p-5">
                      <div className="flex flex-col items-center gap-4">
                        <div className="w-full">
                          <label className="border-2 border-dashed border-slate-200 hover:border-blue-300 rounded-xl p-6 flex flex-col items-center justify-center bg-white cursor-pointer hover:bg-slate-50/50 transition-colors relative min-h-[140px] select-none">
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={handleLogoUpload}
                            />
                            {form.logo_url ? (
                              <div className="flex flex-col items-center gap-3">
                                <img src={form.logo_url} alt="Branch Logo Preview" className="h-20 object-contain" />
                                <p className="text-xs text-slate-500 font-medium">Click to change or replace current logo</p>
                              </div>
                            ) : (
                              <div className="flex flex-col items-center text-center">
                                <div className="h-10 w-10 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-3">
                                  <UploadCloud className="h-5 w-5" />
                                </div>
                                <p className="text-sm font-bold text-slate-900">Click to upload branch logo</p>
                                <p className="text-xs text-slate-400 mt-1">Supported formats: JPG, PNG, WEBP (Max 4MB)</p>
                              </div>
                            )}
                          </label>
                        </div>
                        {form.logo_url && (
                          <button
                            type="button"
                            onClick={() => setForm(prev => ({ ...prev, logo_url: "" }))}
                            className="px-4 py-2 bg-red-50 text-red-600 hover:bg-red-100 font-bold text-xs rounded-lg transition-colors border border-red-100/50 flex items-center gap-1.5 self-center shadow-sm"
                          >
                            <Trash className="h-3.5 w-3.5" /> Remove Branch Logo
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </form>
            </div>

            <div className="p-5 border-t border-slate-100 bg-slate-50/50 flex justify-end gap-3 rounded-b-2xl shrink-0">
              <button
                type="button" onClick={() => setIsModalOpen(false)}
                className="px-5 py-2.5 bg-white border border-slate-200 text-slate-700 font-bold text-sm rounded-xl hover:bg-slate-50 transition-colors shadow-sm"
              >
                Cancel
              </button>
              <button
                type="submit" form="branchForm" disabled={isSaving}
                className="px-6 py-2.5 bg-blue-600 text-white font-bold text-sm rounded-xl hover:bg-blue-700 transition-colors shadow-sm flex items-center gap-2 disabled:opacity-70"
              >
                {isSaving ? "Saving..." : (isEditing ? "Update Branch" : "Create Branch")}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteBranchId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6">
              <h3 className="font-bold text-slate-900 text-[22px] mb-2 leading-tight">Delete Clinic Branch?</h3>
              <p className="text-[15px] text-slate-500 leading-relaxed">
                Are you sure you want to delete this branch? This action cannot be undone.
              </p>
            </div>
            <div className="p-5 border-t border-slate-50 bg-white flex justify-end gap-3">
              <button
                disabled={isDeleting}
                onClick={() => setDeleteBranchId(null)}
                className="px-6 py-2.5 border border-slate-200 bg-white text-slate-700 font-bold text-[15px] rounded-xl hover:bg-slate-50 transition-colors shadow-sm disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                autoFocus
                disabled={isDeleting}
                onClick={() => handleDeleteBranch(deleteBranchId)}
                className="px-6 py-2.5 bg-[#e60000] text-white font-bold text-[15px] rounded-xl hover:bg-red-700 transition-colors shadow-sm border border-transparent disabled:opacity-70 flex items-center justify-center min-w-[120px]"
              >
                {isDeleting ? "Deleting..." : "Delete Branch"}
              </button>
            </div>
          </div>
        </div>
      )}

      <AnimatePresence>
        {infoBranch && (
          <BranchInfoModal
            branch={infoBranch}
            onClose={() => setInfoBranch(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
