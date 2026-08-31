"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Plus,
    Search,
    Users,
    MapPin,
    Phone,
    Calendar,
    Sparkles,
    ShieldAlert,
    Loader2,
    ChevronLeft,
    ChevronRight,
    User,
    X,
    MapPinCheck,
    Check,
    BadgeAlert,
    SlidersHorizontal,
    ChevronDown,
    ListFilter,
    MoreVertical,
    Edit3,
    Clock,
    AlertTriangle,
    Contact,
    Building2,
    Ban
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiFetch, globalApiCache, updateCachedList } from "@/lib/api";
import RegisterPatientDialog from "@/components/patients/register-patient-dialog";
import Cookies from "js-cookie";

const getPaginationGroup = (currentPage, totalPages) => {
    if (totalPages <= 5) return Array.from({ length: totalPages }, (_, i) => i + 1);
    if (currentPage <= 3) return [1, 2, 3, 4, '...', totalPages];
    if (currentPage >= totalPages - 2) return [1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    return [1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages];
};

const formatRoleName = (role) => {
    if (!role) return "—";
    return role.split("_").map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(" ");
};

const getRoleBadgeColor = (role) => {
    switch (role) {
        case "MAIN_ADMIN":
        case "OWNER": return "bg-purple-50 text-purple-700 border-purple-100";
        case "BRANCH_ADMIN": return "bg-blue-50 text-blue-700 border-blue-100";
        case "DOCTOR": return "bg-emerald-50 text-emerald-700 border-emerald-100";
        case "RECEPTIONIST": return "bg-amber-50 text-amber-700 border-amber-100";
        default: return "bg-slate-50 text-slate-700 border-slate-100";
    }
};

export default function PatientsPage() {
    const router = useRouter();
    const isReadOnly = typeof window !== "undefined" && Cookies.get("is_read_only") === "true";

    const handlePatientClick = (patient) => {
        if (typeof window !== "undefined") {
            try {
                const cacheData = {
                    body: JSON.stringify({ message: "Patient fetched successfully.", data: patient }),
                    status: 200,
                    statusText: "OK",
                    headers: { "content-type": "application/json" }
                };
                globalApiCache.set(`/patients/${patient.id}`, cacheData);
                
                const patientName = `${patient.first_name} ${patient.last_name}`;
                sessionStorage.setItem(`breadcrumb_${patient.id}`, patientName);
                window.dispatchEvent(new CustomEvent('breadcrumb-update', {
                    detail: { segment: patient.id, label: patientName }
                }));
            } catch (e) {
                console.error("Error caching patient on click:", e);
            }
        }
        router.push(`/dashboard/patients/${patient.id}`);
    };

    // Patients List States
    const [patients, setPatients] = useState(() => {
        if (typeof window !== "undefined") {
            const cached = globalApiCache.get("/patients");
            if (cached && cached.body) {
                try {
                    const parsed = JSON.parse(cached.body);
                    const list = parsed.data?.records || parsed.data || parsed || [];
                    return list;
                } catch (e) {
                    return [];
                }
            }
        }
        return [];
    });
    const [branches, setBranches] = useState([]);
    const [loading, setLoading] = useState(() => {
        if (typeof window !== "undefined") {
            return !globalApiCache.get("/patients");
        }
        return true;
    });
    const [error, setError] = useState(null);

    // Filters & Search for List
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("true");
    const [branchFilter, setBranchFilter] = useState("all");
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    // Dropdown states for List
    const [isBranchDropdownOpen, setIsBranchDropdownOpen] = useState(false);
    const [isStatusDropdownOpen, setIsStatusDropdownOpen] = useState(false);
    const [activeMenuId, setActiveMenuId] = useState(null);

    // Patient Detail Drawer States
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [selectedPatient, setSelectedPatient] = useState(null);
    const [drawerLoading, setDrawerLoading] = useState(false);

    // Register Patient Dialog
    const [showRegisterDialog, setShowRegisterDialog] = useState(false);

    // --- Fetch Functions ---
    const fetchBranches = async (skipCache = false) => {
        try {
            const res = await apiFetch("/branches", { skipCache });
            if (res.ok) {
                const data = await res.json();
                const list = data.data || data || [];
                setBranches(list);
            }
            return res.fromCache;
        } catch (err) {
            console.error("Failed to load branches:", err);
            return false;
        }
    };

    const fetchPatients = async (skipCache = false) => {
        try {
            let url = "/patients";
            if (statusFilter === "true" || statusFilter === "false") {
                url += `?is_active=${statusFilter}`;
            }

            const hasCache = globalApiCache.get(url);
            if (!hasCache && !skipCache) setLoading(true);
            setError(null);

            const res = await apiFetch(url, { skipCache });
            if (res.ok) {
                const result = await res.json();
                const data = result.data || result;
                const recordList = data.records || data || [];
                setPatients(recordList);

                // Pre-populate cache for all patients in the list
                if (typeof window !== "undefined") {
                    try {
                        recordList.forEach((p) => {
                            const cacheKey = `/patients/${p.id}`;
                            const existing = globalApiCache.get(cacheKey);
                            if (!existing) {
                                const cacheData = {
                                    body: JSON.stringify({ message: "Patient fetched successfully.", data: p }),
                                    status: 200,
                                    statusText: "OK",
                                    headers: { "content-type": "application/json" }
                                };
                                globalApiCache.set(cacheKey, cacheData);
                            }
                        });
                    } catch (e) {
                        console.error("Error pre-populating patient list cache:", e);
                    }
                }
            } else {
                const errData = await res.json().catch(() => null);
                setError(errData?.message || `Failed to fetch patients. (Status: ${res.status})`);
            }

            if (!skipCache && res.fromCache) {
                setLoading(false);
            }

            return res.fromCache;
        } catch (err) {
            console.error("Error loading patients:", err);
            setError("An error occurred while loading patient records.");
            return false;
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let isMounted = true;
        fetchBranches(false).then((fromCache) => {
            if (fromCache && isMounted) fetchBranches(true);
        });
        return () => { isMounted = false; };
    }, []);

    useEffect(() => {
        let isMounted = true;
        fetchPatients(false).then((fromCache) => {
            if (fromCache && isMounted) fetchPatients(true);
        });

        const interval = setInterval(() => {
            if (isMounted) {
                fetchPatients(true);
            }
        }, 10000); // 10 seconds polling

        return () => {
            isMounted = false;
            clearInterval(interval);
        };
    }, [statusFilter]);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery, statusFilter, branchFilter]);

    const handleToggleStatus = async (patientId, currentStatus) => {
        try {
            const res = await apiFetch(`/patients/${patientId}/status`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ is_active: !currentStatus })
            });
            if (res.ok) {
                toast.success(`Patient marked as ${!currentStatus ? 'Active' : 'Inactive'}`);
                setPatients(patients.map(p => p.id === patientId ? { ...p, is_active: !currentStatus } : p));
                updateCachedList("patients", (list) => list.map(p => p.id === patientId ? { ...p, is_active: !currentStatus } : p));
            } else {
                toast.error("Failed to update status");
            }
        } catch (err) {
            toast.error("Error updating status");
        }
        setActiveMenuId(null);
    };

    // --- Patient Detail Drawer Functions ---
    const handleOpenDrawer = (patient) => {
        setSelectedPatient(patient);
        setIsDrawerOpen(true);
        setDrawerLoading(false);
    };

    const handleCloseDrawer = () => {
        setIsDrawerOpen(false);
        setTimeout(() => setSelectedPatient(null), 300);
    };

    const filteredPatients = patients.filter(patient => {
        const searchStr = `${patient.first_name || ''} ${patient.last_name || ''} ${patient.file_number || ''} ${patient.mobile || ''}`.toLowerCase();
        const matchesSearch = searchStr.includes(searchQuery.toLowerCase());
        const matchesStatus = statusFilter === "all" || (statusFilter === "true" ? patient.is_active : !patient.is_active);
        const matchesBranch = branchFilter === "all" || patient.registration_branch_id === branchFilter;
        return matchesSearch && matchesStatus && matchesBranch;
    });

    const totalPages = Math.ceil(filteredPatients.length / itemsPerPage) || 1;
    const paginatedPatients = filteredPatients.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    return (
        <div className="space-y-6 pb-8">
            <div className="mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="flex items-center gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">Patient Records</h1>
                        <p className="mt-1 text-sm text-slate-500">Manage patient files and register new patients.</p>
                    </div>
                </div>
                <Button
                    disabled={isReadOnly}
                    onClick={() => setShowRegisterDialog(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-5 py-2.5 h-auto text-sm flex items-center gap-2 shadow-lg shadow-blue-500/20 font-bold disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
                >
                    <Plus className="h-4 w-4" />
                    Register Patient
                </Button>
            </div>

            <div>
                {/* Patients List */}
                <div className="w-full">
                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
                        <div className="p-4 border-b border-slate-100 flex flex-col xl:flex-row gap-4 justify-between items-start xl:items-center bg-slate-50/50 rounded-t-xl">
                            {/* Search */}
                            <div className="relative w-full flex-1 min-w-[200px] max-w-md">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Search by name, file number, mobile..."
                                    value={searchQuery}
                                    onChange={(e) => {
                                        setSearchQuery(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                    className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-white"
                                />
                            </div>

                            {/* Filters */}
                            <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto">
                                {/* Branch Filter */}
                                <div className="relative z-10">
                                    <button
                                        onClick={() => !loading && setIsBranchDropdownOpen(!isBranchDropdownOpen)}
                                        disabled={loading}
                                        className={`w-full min-w-[180px] px-3 py-2 border border-slate-200 rounded-lg text-sm font-medium bg-white text-slate-700 hover:bg-slate-50 transition-all flex items-center justify-between gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed
                                        ${isBranchDropdownOpen ? "border-blue-500 ring-2 ring-blue-500/20" : "border-slate-200"}
                                        `}
                                    >
                                        <div className="flex items-center gap-2 truncate">
                                            <MapPin size={16} className="text-slate-400 shrink-0" />
                                            <span className="truncate">
                                                {branchFilter === "all" ? "All Branches" : (branches.find(b => b.id === branchFilter)?.name || "All Branches")}
                                            </span>
                                        </div>
                                        <ChevronDown size={16} className={`text-slate-400 transition-transform duration-200 shrink-0 ${isBranchDropdownOpen ? "rotate-180" : ""}`} />
                                    </button>

                                    <AnimatePresence>
                                        {isBranchDropdownOpen && (
                                            <>
                                                <div className="fixed inset-0 z-0" onClick={() => setIsBranchDropdownOpen(false)} />
                                                <motion.div
                                                    initial={{ opacity: 0, y: 5 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    exit={{ opacity: 0, y: 5 }}
                                                    transition={{ duration: 0.15 }}
                                                    className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-lg z-20 overflow-hidden max-h-48 overflow-y-auto p-1 space-y-0.5"
                                                >
                                                    <div
                                                        onClick={() => {
                                                            setBranchFilter("all");
                                                            setIsBranchDropdownOpen(false);
                                                            setCurrentPage(1);
                                                        }}
                                                        className={`flex items-center justify-between px-3 py-2.5 rounded-md cursor-pointer transition-colors text-sm font-medium
                                                        ${branchFilter === "all" ? "bg-blue-50 text-blue-700" : "hover:bg-slate-50 text-slate-700"}
                                                        `}
                                                    >
                                                        <span>All Branches</span>
                                                        {branchFilter === "all" && <Check size={14} className="text-blue-500 shrink-0" />}
                                                    </div>

                                                    {branches.map((branch) => {
                                                        const isActive = branchFilter === branch.id;
                                                        return (
                                                            <div
                                                                key={branch.id}
                                                                onClick={() => {
                                                                    setBranchFilter(branch.id);
                                                                    setIsBranchDropdownOpen(false);
                                                                    setCurrentPage(1);
                                                                }}
                                                                className={`flex items-center justify-between px-3 py-2.5 rounded-md cursor-pointer transition-colors text-sm font-medium
                                                                ${isActive ? "bg-blue-50 text-blue-700" : "hover:bg-slate-50 text-slate-700"}
                                                                `}
                                                            >
                                                                <span className="truncate mr-2">{branch.name}</span>
                                                                {isActive && <Check size={14} className="text-blue-500 shrink-0" />}
                                                            </div>
                                                        );
                                                    })}
                                                </motion.div>
                                            </>
                                        )}
                                    </AnimatePresence>
                                </div>

                                {/* Status Filter Pills */}
                                <div className="flex items-center gap-1 border border-slate-200 p-1 rounded-full bg-slate-50">
                                    <button
                                        onClick={() => {
                                            setStatusFilter("true");
                                            setCurrentPage(1);
                                        }}
                                        className={`relative px-4 py-1.5 rounded-full text-sm font-bold transition-colors cursor-pointer shrink-0 border border-transparent ${statusFilter === "true"
                                            ? "text-blue-600"
                                            : "text-slate-500 hover:bg-slate-100 hover:text-slate-700"
                                            }`}
                                    >
                                        {statusFilter === "true" && (
                                            <motion.div
                                                layoutId="status-tab-indicator"
                                                className="absolute inset-0 rounded-full bg-white border border-blue-600 shadow-sm"
                                                initial={false}
                                                transition={{ type: "spring", stiffness: 500, damping: 35 }}
                                            />
                                        )}
                                        <span className="relative z-10">Active</span>
                                    </button>
                                    <button
                                        onClick={() => {
                                            setStatusFilter("false");
                                            setCurrentPage(1);
                                        }}
                                        className={`relative px-4 py-1.5 rounded-full text-sm font-bold transition-colors cursor-pointer shrink-0 border border-transparent ${statusFilter === "false"
                                            ? "text-blue-600"
                                            : "text-slate-500 hover:bg-slate-100 hover:text-slate-700"
                                            }`}
                                    >
                                        {statusFilter === "false" && (
                                            <motion.div
                                                layoutId="status-tab-indicator"
                                                className="absolute inset-0 rounded-full bg-white border border-blue-600 shadow-sm"
                                                initial={false}
                                                transition={{ type: "spring", stiffness: 500, damping: 35 }}
                                            />
                                        )}
                                        <span className="relative z-10">Inactive</span>
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="overflow-x-auto xl:overflow-visible">
                            <table className="w-full text-left border-collapse block xl:table">
                                <thead className="hidden xl:table-header-group">
                                    <tr className="border-b border-slate-200 bg-white">
                                        <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Patient</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">File #</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">Demographics</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">Contact</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="block xl:table-row-group p-4 xl:p-0 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-1 gap-4 xl:gap-0 xl:divide-y xl:divide-slate-100">
                                    {loading && patients.length === 0 ? (
                                        Array.from({ length: 5 }).map((_, idx) => (
                                            <tr key={idx}>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="h-10 w-10 rounded-full bg-slate-200 animate-pulse" />
                                                        <div className="space-y-2">
                                                            <div className="h-4 w-32 bg-slate-200 rounded animate-pulse" />
                                                            <div className="h-3 w-40 bg-slate-200 rounded animate-pulse" />
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    <div className="h-6 w-16 bg-slate-200 rounded mx-auto animate-pulse" />
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    <div className="h-6 w-20 bg-slate-200 rounded mx-auto animate-pulse" />
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    <div className="h-6 w-24 bg-slate-200 rounded mx-auto animate-pulse" />
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    <div className="h-7 w-7 bg-slate-200 rounded-md mx-auto animate-pulse" />
                                                </td>
                                            </tr>
                                        ))
                                    ) : error ? (
                                        <tr className="col-span-1 md:col-span-2 xl:col-span-1 block xl:table-row w-full">
                                            <td colSpan={5} className="px-6 py-12 text-center">
                                                <div className="max-w-md mx-auto">
                                                    <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                                                        <ShieldAlert size={32} />
                                                    </div>
                                                    <h2 className="text-lg font-bold text-slate-900 mb-2">Failed to Load Patients</h2>
                                                    <p className="text-slate-500 text-sm mb-6">{error}</p>
                                                    <Button onClick={() => fetchPatients(true)} className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg">
                                                        Retry Loading
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : paginatedPatients.length > 0 ? (
                                        paginatedPatients.map((patient, index) => {
                                            const initials = `${patient.first_name?.[0] || ""}${patient.last_name?.[0] || ""}`.toUpperCase() || "PT";
                                            return (
                                                <React.Fragment key={patient.id}>
                                                    {/* Desktop Table Row */}
                                                    <tr
                                                        className="hidden xl:table-row hover:bg-slate-50/80 transition-colors cursor-pointer animate-fade-in-up"
                                                        style={{ animationFillMode: 'both', animationDelay: `${index * 50}ms` }}
                                                        onClick={() => handlePatientClick(patient)}
                                                    >
                                                        <td className="px-6 py-4">
                                                            <div className="flex items-center gap-3">
                                                                <div className="h-10 w-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-sm border border-blue-100">
                                                                    {initials}
                                                                </div>
                                                                <div>
                                                                    <p className="font-semibold text-slate-900">{patient.first_name} {patient.last_name}</p>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 text-center">
                                                            <span className="text-xs font-mono font-semibold bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md border border-slate-200">
                                                                #{patient.file_number || "N/A"}
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-4 text-center">
                                                            <div className="flex items-center justify-center gap-1.5 text-xs text-slate-600 font-medium">
                                                                <span>{patient.gender}</span>
                                                                {patient.age !== null && patient.age !== undefined && (
                                                                    <>
                                                                        <span className="text-slate-300 font-normal">•</span>
                                                                        <span>{patient.age} Yrs</span>
                                                                    </>
                                                                )}
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 text-center">
                                                            <div className="flex items-center justify-center gap-2">
                                                                <Phone size={14} className="text-slate-400" />
                                                                <span className="text-sm font-medium text-slate-700">
                                                                    {patient.mobile ? patient.mobile.replace(/(\d{3})(\d{3})(\d{4})/, "$1-$2-$3") : "No Mobile"}
                                                                </span>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 text-center relative">
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    setActiveMenuId(activeMenuId === patient.id ? null : patient.id);
                                                                }}
                                                                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-md transition-colors border border-transparent hover:border-slate-200"
                                                            >
                                                                <MoreVertical className="h-4 w-4" />
                                                            </button>

                                                            <AnimatePresence>
                                                                {activeMenuId === patient.id && (
                                                                    <motion.div
                                                                        initial={{ opacity: 0, y: 5 }}
                                                                        animate={{ opacity: 1, y: 0 }}
                                                                        exit={{ opacity: 0, y: 5 }}
                                                                        className="absolute right-14 top-1/2 -translate-y-1/2 w-40 bg-white rounded-xl shadow-lg border border-slate-200 z-[60] py-1.5 overflow-hidden"
                                                                    >
                                                                        <button
                                                                            onClick={(e) => {
                                                                                e.stopPropagation();
                                                                                setActiveMenuId(null);
                                                                                handleOpenDrawer(patient);
                                                                            }}
                                                                            className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 font-semibold flex items-center gap-3 transition-colors"
                                                                        >
                                                                            <Contact className="h-4 w-4 text-slate-400" /> Info
                                                                        </button>
                                                                        <button
                                                                            onClick={(e) => {
                                                                                e.stopPropagation();
                                                                                handlePatientClick(patient);
                                                                            }}
                                                                            className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 font-semibold flex items-center gap-3 transition-colors"
                                                                        >
                                                                            <User className="h-4 w-4 text-slate-400" /> View Profile
                                                                        </button>
                                                                        <button
                                                                            disabled={isReadOnly}
                                                                            onClick={(e) => {
                                                                                e.stopPropagation();
                                                                                handleToggleStatus(patient.id, patient.is_active);
                                                                            }}
                                                                            className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 font-semibold flex items-center gap-3 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                                                        >
                                                                            {patient.is_active ? <Ban className="h-4 w-4 text-orange-500" /> : <Check className="h-4 w-4 text-emerald-500" />}
                                                                            {patient.is_active ? "Inactive" : "Active"}
                                                                        </button>
                                                                    </motion.div>
                                                                )}
                                                            </AnimatePresence>
                                                        </td>
                                                    </tr>

                                                    {/* Mobile / Tablet Card Row */}
                                                    <tr
                                                        className="xl:hidden bg-white border border-slate-200 rounded-3xl shadow-sm hover:shadow-md transition-shadow cursor-pointer block p-0 animate-fade-in-up"
                                                        style={{ animationFillMode: 'both', animationDelay: `${index * 50}ms` }}
                                                        onClick={() => handlePatientClick(patient)}
                                                    >
                                                        <td className="block w-full p-5 border-b border-slate-100">
                                                            <div className="flex items-center justify-between">
                                                                <div className="flex items-center gap-4">
                                                                    <div className="relative">
                                                                        <div className="absolute inset-0 rounded-full bg-blue-500/10 scale-[1.15]" />
                                                                        <div className="relative h-[60px] w-[60px] rounded-full bg-gradient-to-br from-[#6eb0ff] to-[#4536ff] flex items-center justify-center font-bold text-white text-xl shadow-inner">
                                                                            {initials}
                                                                        </div>
                                                                    </div>
                                                                    <div className="ml-2">
                                                                        <h3 className="text-base font-bold text-[#1a2538] leading-tight">{patient.first_name} {patient.last_name}</h3>
                                                                        <div className="inline-flex items-center gap-1.5 mt-2 bg-blue-50 text-blue-600 px-2 py-0.5 rounded-md border border-blue-100">
                                                                            <Contact size={14} className="text-blue-500" />
                                                                            <span className="text-xs font-bold font-mono">#{patient.file_number || "000000"}</span>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                                <button
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        handleOpenDrawer(patient);
                                                                    }}
                                                                    className="px-3 py-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg border border-blue-100 transition-colors self-start mt-1 text-sm font-semibold flex items-center gap-2"
                                                                >
                                                                    <Contact className="h-4 w-4" /> Info
                                                                </button>
                                                            </div>
                                                        </td>
                                                        <td className="block w-full p-5 border-b border-slate-100">
                                                            <div className="flex items-center gap-4">
                                                                <div className="h-[52px] w-[52px] rounded-2xl bg-blue-50/80 flex items-center justify-center shrink-0 border border-blue-100/50">
                                                                    <User className="h-6 w-6 text-blue-600" strokeWidth={2.5} />
                                                                </div>
                                                                <div>
                                                                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Gender & Age</p>
                                                                    <p className="text-[15px] font-semibold text-[#1a2538]">
                                                                        <span className="uppercase">{patient.gender || "UNKNOWN"}</span>
                                                                        <span className="mx-2.5 text-slate-300 font-normal">•</span>
                                                                        {patient.age !== null && patient.age !== undefined ? `${patient.age} Yrs` : "N/A"}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="block w-full p-5">
                                                            <div className="flex items-center justify-between">
                                                                <div className="flex items-center gap-4">
                                                                    <div className="h-[52px] w-[52px] rounded-2xl bg-emerald-50 flex items-center justify-center shrink-0 border border-emerald-100/50">
                                                                        <Phone className="h-6 w-6 text-emerald-600" strokeWidth={2.5} />
                                                                    </div>
                                                                    <div>
                                                                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Phone Number</p>
                                                                        <p className="text-[15px] font-semibold text-[#1a2538] tracking-wide">
                                                                            {patient.mobile ? patient.mobile.replace(/(\d{3})(\d{3})(\d{4})/, "$1-$2-$3") : "No Mobile"}
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                                {patient.mobile && (
                                                                    <a
                                                                        href={`tel:${patient.mobile}`}
                                                                        onClick={(e) => e.stopPropagation()}
                                                                        className="h-[48px] w-[48px] rounded-full bg-emerald-50 flex items-center justify-center hover:bg-emerald-100 transition-colors border border-emerald-100/50 shadow-sm"
                                                                    >
                                                                        <Phone className="h-[22px] w-[22px] text-emerald-600" strokeWidth={2.5} />
                                                                    </a>
                                                                )}
                                                            </div>
                                                        </td>
                                                    </tr>
                                                </React.Fragment>
                                            );
                                        })
                                    ) : (
                                        <tr className="col-span-1 md:col-span-2 xl:col-span-1 block xl:table-row w-full">
                                            <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                                                <Users size={40} className="text-slate-300 mx-auto mb-3 animate-pulse" />
                                                <p className="font-semibold text-slate-800 text-sm">No patients found</p>
                                                <p className="text-slate-400 text-xs mt-1 px-4">
                                                    No patient files match your current filters. Try refining your search query or filters.
                                                </p>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination Controls */}
                        {totalPages > 1 && (
                            <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between bg-white">
                                <span className="text-sm text-slate-500">
                                    Showing <span className="font-medium text-slate-900">{(currentPage - 1) * itemsPerPage + 1}</span> to <span className="font-medium text-slate-900">{Math.min(currentPage * itemsPerPage, filteredPatients.length)}</span> of <span className="font-medium text-slate-900">{filteredPatients.length}</span> patients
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
                                        {getPaginationGroup(currentPage, totalPages).map((item, index) => {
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

            {/* Register Patient Dialog */}
            <AnimatePresence>
                {showRegisterDialog && (
                    <RegisterPatientDialog
                        isOpen={showRegisterDialog}
                        onClose={() => setShowRegisterDialog(false)}
                        branches={branches}
                        onSuccess={(newPatient) => {
                            if (newPatient) {
                                setPatients(prev => [newPatient, ...prev]);
                                updateCachedList("patients", (list) => [newPatient, ...list]);
                            }
                        }}
                    />
                )}
            </AnimatePresence>

            {/* Patient Detail Modal */}
            <AnimatePresence>
                {isDrawerOpen && selectedPatient && (
                    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/50 p-4 animate-in fade-in duration-200">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ type: "spring", duration: 0.3 }}
                            className="bg-white rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden flex flex-col max-h-[90vh] border border-slate-100 relative"
                        >
                            {/* Header */}
                            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-slate-50 to-white">
                                <h3 className="font-bold text-[#1a2538] text-[20px] leading-tight flex items-center gap-2">
                                    <User className="h-5 w-5 text-blue-500" />
                                    Patient Info
                                </h3>
                                <button
                                    onClick={handleCloseDrawer}
                                    className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-700 transition-colors"
                                >
                                    <X size={16} />
                                </button>
                            </div>

                            {/* Content */}
                            <div className="flex-1 overflow-y-auto p-6 bg-slate-50/30">
                                {drawerLoading ? (
                                    <div className="flex justify-center items-center py-10">
                                        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
                                    </div>
                                ) : (
                                    <div className="space-y-6">
                                        {/* Patient Basic Info */}
                                        <div className="flex items-center gap-4 border-b border-slate-100 pb-6">
                                            <div className="w-16 h-16 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-2xl shadow-sm border border-blue-200">
                                                {(`${selectedPatient.first_name || ""} ${selectedPatient.last_name || ""}`).split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase() || "PT"}
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-[#1a2538] text-xl">
                                                    {selectedPatient.first_name} {selectedPatient.last_name}
                                                </h3>
                                                <p className="text-sm font-semibold text-slate-500 mt-1">File No: #{selectedPatient.file_number || "N/A"}</p>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-x-6 gap-y-6 text-sm">
                                            <div className="space-y-1">
                                                <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">Mobile</span>
                                                <span className="block font-semibold text-slate-700">{selectedPatient.mobile || "—"}</span>
                                            </div>
                                            <div className="space-y-1">
                                                <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">Age & Gender</span>
                                                <span className="block font-semibold text-slate-700">
                                                    {selectedPatient.age !== null && selectedPatient.age !== undefined ? `${selectedPatient.age} Yrs` : "N/A"} • {selectedPatient.gender || "—"}
                                                </span>
                                            </div>
                                            <div className="space-y-1">
                                                <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">Registration Branch</span>
                                                <span className="block font-semibold text-slate-700">{selectedPatient.registration_branch?.name || "Main Clinic"}</span>
                                            </div>
                                            <div className="space-y-1">
                                                <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">Status</span>
                                                <span className={`inline-block px-2.5 py-0.5 text-xs font-bold rounded-full border ${selectedPatient.is_active ? "bg-green-50 text-green-700 border-green-100" : "bg-red-50 text-red-700 border-red-100"}`}>
                                                    {selectedPatient.is_active ? "Active" : "Inactive"}
                                                </span>
                                            </div>
                                            {selectedPatient.notes && (
                                                <div className="col-span-2 space-y-1">
                                                    <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">Clinical Notes</span>
                                                    <div className="bg-orange-50 p-4 rounded-xl border border-orange-100 text-sm font-medium text-orange-800 whitespace-pre-wrap flex gap-3 shadow-sm">
                                                        <AlertTriangle className="text-orange-500 shrink-0 mt-0.5" size={18} />
                                                        <p className="leading-relaxed">
                                                            {selectedPatient.notes}
                                                        </p>
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {/* Creator Info Section */}
                                        <div className="mt-6 pt-6 border-t border-slate-100 bg-slate-50/50 rounded-xl p-4 border border-slate-100">
                                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Created By Info</p>
                                            {selectedPatient.created_by ? (
                                                <div className="flex items-center gap-3">
                                                    <div className="h-10 w-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
                                                        {(selectedPatient.created_by.first_name || "U").charAt(0)}
                                                    </div>
                                                    <div>
                                                        <p className="text-[15px] font-bold text-slate-800">
                                                            {selectedPatient.created_by.first_name} {selectedPatient.created_by.last_name}
                                                        </p>
                                                        <span className={`inline-block text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 mt-1 rounded border ${getRoleBadgeColor(selectedPatient.created_by.role)}`}>
                                                            {formatRoleName(selectedPatient.created_by.role)}
                                                        </span>
                                                    </div>
                                                </div>
                                            ) : (
                                                <p className="text-sm font-semibold text-slate-500">Creator information not available.</p>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
