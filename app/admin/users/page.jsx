"use client";

import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import {
  Users,
  Search,
  Check,
  X,
  Loader2,
  Mail,
  Phone,
  Calendar,
  Building,
  MapPin,
  ChevronDown,
  MoreVertical,
  Eye,
  CheckCircle,
  XCircle,
  User,
  Ban,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { apiFetch, globalApiCache } from "@/lib/api";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { motion, AnimatePresence } from "framer-motion";

const getPaginationGroup = (currentPage, totalPages) => {
  if (totalPages <= 5) return Array.from({ length: totalPages }, (_, i) => i + 1);
  if (currentPage <= 3) return [1, 2, 3, 4, '...', totalPages];
  if (currentPage >= totalPages - 2) return [1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
  return [1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages];
};

export default function AdminUsersPage() {
  const router = useRouter();
  
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [togglingId, setTogglingId] = useState(null);
  const [statusFilter, setStatusFilter] = useState("Active");
  const [openDropdownId, setOpenDropdownId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    let isMounted = true;
    
    async function loadData() {
      // Retrieve cached data on mount (client-side only) to avoid hydration mismatch
      const cached = globalApiCache.get("/admin/users");
      let hasCachedData = false;
      if (cached) {
        try {
          const parsed = JSON.parse(cached.body);
          const data = parsed.data || parsed;
          if (data && data.length > 0 && isMounted) {
            setUsers(data);
            setLoading(false);
            hasCachedData = true;
          }
        } catch (e) {}
      }

      try {
        if (!hasCachedData && isMounted) {
          setLoading(true);
        }
        const res = await apiFetch("/admin/users", { skipCache: false });
        if (res.ok && isMounted) {
          const data = await res.json();
          setUsers(data.data || data);
          setLoading(false);
        }
        if (res.fromCache && isMounted) {
          const freshRes = await apiFetch("/admin/users", { skipCache: true });
          if (freshRes.ok && isMounted) {
            const freshData = await freshRes.json();
            setUsers(freshData.data || freshData);
          }
        }
      } catch (err) {
        console.error("Failed to load users:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadData();
    return () => { isMounted = false; };
  }, []);

  async function handleToggleStatus(userId, currentStatus) {
    setTogglingId(userId);
    const nextStatus = !currentStatus;
    try {
      const res = await apiFetch(`/admin/users/${userId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: nextStatus }),
      });
      if (res.ok) {
        toast.success(`User ${nextStatus ? "activated" : "deactivated"} successfully.`);
        setUsers(prev =>
          prev.map(u => (u.id === userId ? { ...u, is_active: nextStatus } : u))
        );
      } else {
        const errData = await res.json();
        throw new Error(errData.message || "Failed to update user status.");
      }
    } catch (err) {
      toast.error(err.message || "Error toggling user status.");
    } finally {
      setTogglingId(null);
      setOpenDropdownId(null);
    }
  }

  async function handleSetStatus(userId, nextStatus) {
    setTogglingId(userId);
    try {
      const res = await apiFetch(`/admin/users/${userId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: nextStatus }),
      });
      if (res.ok) {
        toast.success(`User ${nextStatus ? "activated" : "deactivated"} successfully.`);
        setUsers(prev =>
          prev.map(u => (u.id === userId ? { ...u, is_active: nextStatus } : u))
        );
      } else {
        const errData = await res.json();
        throw new Error(errData.message || "Failed to update user status.");
      }
    } catch (err) {
      toast.error(err.message || "Error updating user status.");
    } finally {
      setTogglingId(null);
      setOpenDropdownId(null);
    }
  }

  const filteredUsers = users.filter(user => {
    const fullName = `${user.first_name || ""} ${user.last_name || ""}`.toLowerCase();
    const email = (user.email || "").toLowerCase();
    const orgName = (user.organization?.name || "").toLowerCase();
    const query = searchQuery.toLowerCase();

    const isActiveStatus = statusFilter === "Active";
    if (user.is_active !== isActiveStatus) return false;

    return fullName.includes(query) || email.includes(query) || orgName.includes(query);
  });

  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
  const paginatedUsers = filteredUsers.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  if (loading && users.length === 0) {
    return (
      <div className="space-y-6 w-full animate-pulse">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="h-8 w-48 bg-gray-200 rounded-md mb-2"></div>
            <div className="h-4 w-72 bg-gray-200 rounded-md"></div>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-150 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.04)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 gap-4">
            <div className="h-10 w-full max-w-sm bg-gray-200 rounded-xl"></div>
            <div className="h-9 w-32 bg-gray-200 rounded-xl"></div>
          </div>
          <div className="border-t border-gray-100 p-6 space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex justify-between items-center pb-4 border-b border-gray-50 last:border-0 last:pb-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gray-200"></div>
                  <div className="h-5 w-32 bg-gray-200 rounded-md"></div>
                </div>
                <div className="h-6 w-20 bg-gray-200 rounded-md"></div>
                <div className="h-4 w-32 bg-gray-200 rounded-md"></div>
                <div className="h-4 w-24 bg-gray-200 rounded-md"></div>
                <div className="w-4 h-4 rounded-full bg-gray-200"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">User Management</h1>
          <p className="text-sm text-gray-500 mt-1">Manage and monitor all clinic owner accounts across the platform.</p>
        </div>
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-2xl border border-gray-150 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.04)]">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 gap-4">
          {/* Search */}
          <div className="relative w-full max-w-sm">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, email, clinic..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="pl-10 h-10 w-full text-sm text-gray-900 border border-gray-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-gray-400 shadow-sm"
            />
          </div>
          
          {/* Filters */}
          <div className="flex items-center gap-3">

            {/* Active / Inactive Toggle */}
            <div className="flex items-center bg-white border border-gray-200 rounded-xl p-1 shadow-sm">
              <button 
                onClick={() => {
                  setStatusFilter("Active");
                  setCurrentPage(1);
                }}
                className={`px-4 py-1.5 text-sm font-semibold rounded-lg transition-colors ${statusFilter === "Active" ? "bg-blue-50 text-blue-600" : "text-gray-500 hover:text-gray-700"}`}
              >
                Active
              </button>
              <button 
                onClick={() => {
                  setStatusFilter("Inactive");
                  setCurrentPage(1);
                }}
                className={`px-4 py-1.5 text-sm font-semibold rounded-lg transition-colors ${statusFilter === "Inactive" ? "bg-gray-50 text-gray-700" : "text-gray-500 hover:text-gray-700"}`}
              >
                Inactive
              </button>
            </div>
          </div>
        </div>

        {/* Users Table */}
        <div className="border-t border-gray-100 overflow-x-auto xl:overflow-visible">
          <table className="w-full text-left border-collapse block xl:table text-sm text-gray-600">
            <thead className="hidden xl:table-header-group bg-white text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-gray-100">
              <tr className="border-b border-slate-200 bg-white">
                <th className="px-6 py-4 text-left">User</th>
                <th className="px-6 py-4 text-center">Role / ID</th>
                <th className="px-6 py-4 text-center">Clinic & Join Date</th>
                <th className="px-6 py-4 text-center">Contact</th>
                <th className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="block xl:table-row-group p-4 xl:p-0 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-1 gap-4 xl:gap-0 xl:divide-y xl:divide-slate-100">
              {paginatedUsers.length > 0 ? (
                paginatedUsers.map((user, index) => (
                  <React.Fragment key={user.id}>
                    {/* Desktop Table Row */}
                    <tr 
                      className="hidden xl:table-row hover:bg-slate-50/80 transition-colors cursor-pointer"
                      onClick={() => router.push(`/admin/users/${user.id}`)}
                    >
                      <td className="px-6 py-4 text-left">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 font-extrabold text-sm border border-blue-100 shrink-0 shadow-sm">
                            {((user.first_name || "U")[0] + (user.last_name || "")[0]).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900">{user.first_name} {user.last_name}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="inline-flex items-center justify-center px-3 py-1 rounded-lg text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200 shadow-sm whitespace-nowrap">
                          {user.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-1.5 text-xs text-slate-600 font-medium whitespace-nowrap">
                          <span>{user.organization?.name || "No Clinic"}</span>
                          <span className="text-slate-300 font-normal">•</span> 
                          <span>{new Date(user.createdAt || user.created_at).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-2 text-sm font-medium text-slate-700 whitespace-nowrap">
                          <Phone className="h-4 w-4 text-slate-400" />
                          {user.phone || "No Phone"}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center relative">
                         <div className="relative inline-block text-left">
                           {togglingId === user.id ? (
                              <Loader2 className="h-4 w-4 animate-spin text-blue-500 mx-auto" />
                           ) : (
                             <button 
                               onClick={(e) => {
                                 e.stopPropagation();
                                 setOpenDropdownId(openDropdownId === user.id ? null : user.id);
                               }}
                               className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-md transition-colors border border-transparent hover:border-slate-200"
                               title="Actions"
                             >
                               <MoreVertical className="h-4 w-4" />
                             </button>
                           )}

                           <AnimatePresence>
                             {openDropdownId === user.id && (
                               <>
                                 <div 
                                   className="fixed inset-0 z-10"
                                   onClick={(e) => {
                                     e.stopPropagation();
                                     setOpenDropdownId(null);
                                   }}
                                 ></div>
                                 <motion.div 
                                   initial={{ opacity: 0, y: 5 }}
                                   animate={{ opacity: 1, y: 0 }}
                                   exit={{ opacity: 0, y: 5 }}
                                   className="absolute right-0 mt-2 w-44 bg-white rounded-2xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.1)] border border-slate-100 z-20 p-2 origin-top-right text-left"
                                 >
                                   <button 
                                     onClick={(e) => {
                                       e.stopPropagation();
                                       router.push(`/admin/users/${user.id}`);
                                       setOpenDropdownId(null);
                                     }}
                                     className="w-full text-left px-3 py-2.5 text-[13px] font-bold text-slate-700 hover:bg-slate-50 rounded-xl flex items-center gap-3 transition-colors"
                                   >
                                     <User className="h-4 w-4 text-slate-400" />
                                     View Profile
                                   </button>
                                   
                                   {user.is_active ? (
                                     <button 
                                       onClick={(e) => {
                                         e.stopPropagation();
                                         handleSetStatus(user.id, false);
                                       }}
                                       className="w-full text-left px-3 py-2.5 text-[13px] font-bold text-slate-700 hover:bg-orange-50 rounded-xl flex items-center gap-3 transition-colors mt-1"
                                     >
                                       <Ban className="h-4 w-4 text-orange-500" />
                                       Deactivate
                                     </button>
                                   ) : (
                                     <button 
                                       onClick={(e) => {
                                         e.stopPropagation();
                                         handleSetStatus(user.id, true);
                                       }}
                                       className="w-full text-left px-3 py-2.5 text-[13px] font-bold text-slate-700 hover:bg-emerald-50 rounded-xl flex items-center gap-3 transition-colors mt-1"
                                     >
                                       <CheckCircle className="h-4 w-4 text-emerald-500" />
                                       Activate
                                     </button>
                                   )}
                                 </motion.div>
                               </>
                             )}
                           </AnimatePresence>
                         </div>
                      </td>
                    </tr>

                    {/* Mobile / Tablet Card Row */}
                    <tr
                      className="xl:hidden bg-white border border-slate-200 rounded-3xl shadow-sm hover:shadow-md transition-shadow cursor-pointer block p-0 animate-fade-in-up"
                      style={{ animationFillMode: 'both', animationDelay: `${index * 50}ms` }}
                      onClick={() => router.push(`/admin/users/${user.id}`)}
                    >
                      <td className="block w-full p-5 border-b border-slate-100">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="relative">
                              <div className="absolute inset-0 rounded-full bg-blue-500/10 scale-[1.15]" />
                              <div className="relative h-[60px] w-[60px] rounded-full bg-gradient-to-br from-[#6eb0ff] to-[#4536ff] flex items-center justify-center font-bold text-white text-xl shadow-inner">
                                {((user.first_name || "U")[0] + (user.last_name || "")[0]).toUpperCase()}
                              </div>
                            </div>
                            <div className="ml-2">
                              <h3 className="text-base font-bold text-[#1a2538] leading-tight">{user.first_name} {user.last_name}</h3>
                              <div className="inline-flex items-center gap-1.5 mt-2 bg-blue-50 text-blue-600 px-2 py-0.5 rounded-md border border-blue-100">
                                <User size={14} className="text-blue-500" />
                                <span className="text-xs font-bold font-mono">{user.role}</span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="relative">
                            {togglingId === user.id ? (
                              <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
                            ) : (
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setOpenDropdownId(openDropdownId === user.id ? null : user.id);
                                }}
                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-full transition-colors self-start mt-1"
                              >
                                <MoreVertical className="h-6 w-6" />
                              </button>
                            )}

                            <AnimatePresence>
                              {openDropdownId === user.id && (
                                <>
                                  <div 
                                    className="fixed inset-0 z-10"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setOpenDropdownId(null);
                                    }}
                                  ></div>
                                  <motion.div 
                                    initial={{ opacity: 0, y: 5 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: 5 }}
                                    className="absolute right-0 mt-2 w-44 bg-white rounded-2xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.1)] border border-slate-100 z-20 p-2 origin-top-right text-left"
                                  >
                                    <button 
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        router.push(`/admin/users/${user.id}`);
                                        setOpenDropdownId(null);
                                      }}
                                      className="w-full text-left px-3 py-2.5 text-[13px] font-bold text-slate-700 hover:bg-slate-50 rounded-xl flex items-center gap-3 transition-colors"
                                    >
                                      <User className="h-4 w-4 text-slate-400" />
                                      View Profile
                                    </button>
                                    
                                    {user.is_active ? (
                                      <button 
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleSetStatus(user.id, false);
                                        }}
                                        className="w-full text-left px-3 py-2.5 text-[13px] font-bold text-slate-700 hover:bg-orange-50 rounded-xl flex items-center gap-3 transition-colors mt-1"
                                      >
                                        <Ban className="h-4 w-4 text-orange-500" />
                                        Deactivate
                                      </button>
                                    ) : (
                                      <button 
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleSetStatus(user.id, true);
                                        }}
                                        className="w-full text-left px-3 py-2.5 text-[13px] font-bold text-slate-700 hover:bg-emerald-50 rounded-xl flex items-center gap-3 transition-colors mt-1"
                                      >
                                        <CheckCircle className="h-4 w-4 text-emerald-500" />
                                        Activate
                                      </button>
                                    )}
                                  </motion.div>
                                </>
                              )}
                            </AnimatePresence>
                          </div>
                        </div>
                      </td>
                      <td className="block w-full p-5 border-b border-slate-100">
                        <div className="flex items-center gap-4">
                          <div className="h-[52px] w-[52px] rounded-2xl bg-blue-50/80 flex items-center justify-center shrink-0 border border-blue-100/50">
                            <Building className="h-6 w-6 text-blue-600" strokeWidth={2.5} />
                          </div>
                          <div>
                            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Clinic & Join Date</p>
                            <p className="text-[15px] font-semibold text-[#1a2538]">
                              <span>{user.organization?.name || "No Clinic"}</span>
                              <span className="mx-2.5 text-slate-300 font-normal">•</span> 
                              <span>{new Date(user.createdAt || user.created_at).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}</span>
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
                                {user.phone || "No Phone"}
                              </p>
                            </div>
                          </div>
                          {user.phone && (
                            <a
                              href={`tel:${user.phone}`}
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
                ))
              ) : (
                <tr className="col-span-1 md:col-span-2 xl:col-span-1 block xl:table-row w-full">
                  <td colSpan="5" className="px-6 py-12 text-center text-slate-500">
                    <Users size={40} className="text-slate-300 mx-auto mb-3 animate-pulse" />
                    <p className="font-semibold text-slate-800 text-sm">No users found</p>
                    <p className="text-slate-400 text-xs mt-1 px-4">
                      No user accounts match your current filters or search query.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between bg-white rounded-b-2xl">
            <span className="text-sm text-slate-500">
              Showing <span className="font-medium text-slate-900">{(currentPage - 1) * itemsPerPage + 1}</span> to <span className="font-medium text-slate-900">{Math.min(currentPage * itemsPerPage, filteredUsers.length)}</span> of <span className="font-medium text-slate-900">{filteredUsers.length}</span> users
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
  );
}
