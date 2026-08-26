"use client";

import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import {
  MessageSquare,
  Search,
  Calendar,
  User,
  Building,
  Image as ImageIcon,
  Video,
  CheckCircle2,
  Clock,
  AlertCircle,
  HelpCircle,
  ChevronDown,
  Loader2,
  Phone,
  MoreVertical,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useRouter } from "next/navigation";
import { ResponsiveContainer, AreaChart, Area } from "recharts";


const getPaginationGroup = (currentPage, totalPages) => {
  if (totalPages <= 5) return Array.from({ length: totalPages }, (_, i) => i + 1);
  if (currentPage <= 3) return [1, 2, 3, 4, '...', totalPages];
  if (currentPage >= totalPages - 2) return [1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
  return [1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages];
};

// Helper to generate sparkline data
function generateSparklineData(value, seed = 1) {
  const points = 7;
  const base = Math.max(Number(value) || 0, 1);
  return Array.from({ length: points }, (_, i) => {
    const progress = i / (points - 1);
    const wave = Math.sin(i * seed * 0.9) * 0.12;
    const v = i === points - 1 ? base : Math.max(0, Math.round(base * (0.35 + progress * 0.55 + wave)));
    return { v };
  });
}

// Sparkline component matching the dashboard design
function MiniSparkline({ data, strokeColor, fillColor }) {
  return (
    <div className="hidden sm:block w-[72px] h-[36px] shrink-0">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 2, right: 2, left: 0, bottom: 2 }}>
          <Area
            type="monotone"
            dataKey="v"
            stroke={strokeColor}
            fill={fillColor}
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

// Standard StatCard component
function StatCard({ title, value, icon: Icon, iconBg, iconColor, sparkStroke, sparkFill }) {
  const sparkData = generateSparklineData(value, title.length);
  return (
    <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-4 sm:p-5 flex items-center justify-between gap-3 h-[104px]">
      <div className="flex items-center gap-3 sm:gap-4 min-w-0">
        <div className={`w-11 h-11 sm:w-12 sm:h-12 rounded-xl ${iconBg} flex items-center justify-center shrink-0`}>
          <Icon className={`h-5 w-5 sm:h-6 sm:w-6 ${iconColor}`} />
        </div>
        <div className="min-w-0">
          <p className="text-xs sm:text-sm font-medium text-slate-500">{title}</p>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">{value}</p>
        </div>
      </div>
      <MiniSparkline data={sparkData} strokeColor={sparkStroke} fillColor={sparkFill} />
    </div>
  );
}

export default function AdminSupportPage() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [updatingId, setUpdatingId] = useState(null);
  const router = useRouter();
  const [openDropdownId, setOpenDropdownId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const fetchTickets = async () => {
    try {
      const res = await apiFetch("/support", { skipCache: true });
      const result = await res.json();
      if (res.ok && result.success) {
        setTickets(result.data || []);
      } else {
        toast.error(result.message || "Failed to load support tickets.");
      }
    } catch (err) {
      console.error("Failed to fetch support tickets:", err);
      toast.error("Failed to load support tickets.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const handleStatusChange = async (ticketId, newStatus) => {
    setUpdatingId(ticketId);
    try {
      const res = await apiFetch(`/support/${ticketId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        toast.success(`Ticket status updated to ${newStatus}.`);
        // Update state locally
        setTickets(prev =>
          prev.map(t => (t.id === ticketId ? { ...t, status: newStatus } : t))
        );
      } else {
        toast.error(result.message || "Failed to update status.");
      }
    } catch (err) {
      console.error("Failed to update status:", err);
      toast.error("Failed to update status.");
    } finally {
      setUpdatingId(null);
    }
  };

  // Filter and search logic
  const filteredTickets = tickets.filter(ticket => {
    const uName = `${ticket.user?.first_name || ""} ${ticket.user?.last_name || ""}`.toLowerCase();
    const uEmail = (ticket.user?.email || "").toLowerCase();
    const orgName = (ticket.organization?.name || "").toLowerCase();
    const probName = (ticket.problem_name || "").toLowerCase();
    const query = searchQuery.toLowerCase();

    const matchesStatus = statusFilter === "ALL" || ticket.status === statusFilter;
    const matchesSearch =
      uName.includes(query) ||
      uEmail.includes(query) ||
      orgName.includes(query) ||
      probName.includes(query);

    return matchesStatus && matchesSearch;
  });

  const totalPages = Math.ceil(filteredTickets.length / itemsPerPage);
  const paginatedTickets = filteredTickets.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  // Stats calculation
  const totalCount = tickets.length;
  const openCount = tickets.filter(t => t.status === "OPEN").length;
  const progressCount = tickets.filter(t => t.status === "IN_PROGRESS").length;
  const resolvedCount = tickets.filter(t => t.status === "RESOLVED").length;

  const formatDateTime = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    
    // Format Date: DD/MM/YYYY
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    
    // Format Time: hh:mm:ss AM/PM
    let hours = date.getHours();
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    
    hours = hours % 12;
    hours = hours ? hours : 12; // the hour '0' should be '12'
    const hoursStr = String(hours).padStart(2, '0');
    
    return `${day}/${month}/${year}, ${hoursStr}:${minutes}:${seconds} ${ampm}`;
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case "OPEN":
        return "bg-amber-50 text-amber-700 border-amber-200/60";
      case "IN_PROGRESS":
        return "bg-blue-50 text-blue-700 border-blue-200/60";
      case "RESOLVED":
        return "bg-emerald-50 text-emerald-700 border-emerald-200/60";
      default:
        return "bg-slate-50 text-slate-700 border-slate-200/60";
    }
  };

  return (
    <div className="space-y-6 w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Support Management</h1>
          <p className="text-sm text-gray-500 mt-1">View and manage support tickets and issues submitted by users.</p>
        </div>
      </div>

      {/* Stats Summary Rows */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          title="Total Tickets"
          value={totalCount}
          icon={HelpCircle}
          iconBg="bg-slate-50"
          iconColor="text-slate-500"
          sparkStroke="#94A3B8"
          sparkFill="#94A3B820"
        />
        <StatCard
          title="Open"
          value={openCount}
          icon={AlertCircle}
          iconBg="bg-amber-50"
          iconColor="text-amber-500"
          sparkStroke="#F59E0B"
          sparkFill="#F59E0B20"
        />
        <StatCard
          title="In Progress"
          value={progressCount}
          icon={Clock}
          iconBg="bg-blue-50"
          iconColor="text-blue-500"
          sparkStroke="#3B82F6"
          sparkFill="#3B82F620"
        />
        <StatCard
          title="Resolved"
          value={resolvedCount}
          icon={CheckCircle2}
          iconBg="bg-emerald-50"
          iconColor="text-emerald-500"
          sparkStroke="#10B981"
          sparkFill="#10B98120"
        />
      </div>

      {/* Main Card with Toolbar & Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col w-full">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 gap-4 bg-white">
          {/* Search */}
          <div className="relative w-full max-w-sm">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by name, clinic, problem..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="pl-10 h-10 w-full text-sm text-slate-700 border border-slate-200 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-slate-400 shadow-sm"
            />
          </div>
          
          {/* Filters */}
          <div className="flex items-center gap-3">
            {/* Status Filter Toggle */}
            <div className="flex items-center bg-white border border-slate-200 rounded-xl p-1 shadow-sm">
              {["ALL", "OPEN", "IN_PROGRESS", "RESOLVED"].map(status => (
                <button
                  key={status}
                  onClick={() => {
                    setStatusFilter(status);
                    setCurrentPage(1);
                  }}
                  className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    statusFilter === status
                      ? "bg-blue-50 text-blue-600"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {status.replace("_", " ")}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Tickets Table */}
        <div className="border-t border-slate-100/60">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <Loader2 className="animate-spin text-blue-600" size={32} />
              <p className="text-sm font-bold text-slate-500">Loading support tickets...</p>
            </div>
          ) : filteredTickets.length === 0 ? (
            <div className="py-20 px-4 text-center flex flex-col items-center">
              <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 mb-4">
                <MessageSquare size={30} />
              </div>
              <h3 className="text-lg font-bold text-slate-800">No support tickets found</h3>
              <p className="text-slate-500 text-sm mt-1 max-w-sm">
                We couldn't find any tickets matching your search query or selected filters.
              </p>
            </div>
          ) : (
            <table className="w-full text-left text-sm text-slate-600 min-w-[800px]">
              <thead className="bg-white text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4 text-center">User</th>
                  <th className="px-6 py-4 text-center">Role / ID</th>
                  <th className="px-6 py-4 text-center">Clinic & Date</th>
                  <th className="px-6 py-4 text-center">Contact</th>
                  <th className="px-6 py-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100/60 bg-white">
                {paginatedTickets.map((ticket) => (
                  <tr
                    key={ticket.id}
                    onClick={() => router.push(`/admin/support/${ticket.id}`)}
                    className="hover:bg-slate-50/50 transition-colors cursor-pointer"
                  >
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 font-extrabold text-sm shadow-[0_2px_8px_-3px_rgba(59,130,246,0.15)] shrink-0 border border-blue-100">
                          {((ticket.user?.first_name || "U")[0] + (ticket.user?.last_name || "")[0]).toUpperCase()}
                        </div>
                        <p className="font-bold text-slate-900 text-sm whitespace-nowrap">
                          {ticket.user?.first_name} {ticket.user?.last_name}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-lg text-xs font-bold bg-slate-55 bg-opacity-80 text-slate-500 border border-slate-200 shadow-sm whitespace-nowrap">
                        {ticket.user?.role || "USER"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <p className="text-xs font-bold text-slate-500 uppercase tracking-wide flex items-center justify-center gap-1.5 whitespace-nowrap">
                        {ticket.organization?.name || "No Clinic"}
                        <span className="text-slate-300">•</span>
                        <span className="text-slate-400 normal-case">
                          {new Date(ticket.created_at).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}
                        </span>
                      </p>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-2 text-sm font-medium text-slate-600 whitespace-nowrap">
                        <Phone className="h-4 w-4 text-slate-400" />
                        {ticket.user?.phone || "No Phone"}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center" onClick={(e) => e.stopPropagation()}>
                      <div className="relative inline-block text-left">
                        <button
                          disabled={updatingId === ticket.id || ticket.status === "RESOLVED"}
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenDropdownId(openDropdownId === ticket.id ? null : ticket.id);
                          }}
                          className={`px-3 py-1.5 rounded-lg border text-[10px] font-extrabold flex items-center gap-1.5 transition-all outline-none mx-auto shadow-sm cursor-pointer ${
                            ticket.status === "RESOLVED" ? "opacity-80 cursor-not-allowed" : "cursor-pointer"
                          } ${getStatusBadgeClass(
                            ticket.status
                          )}`}
                        >
                          {updatingId === ticket.id ? (
                            <Loader2 className="animate-spin text-blue-600" size={10} />
                          ) : (
                            ticket.status
                          )}
                          {ticket.status !== "RESOLVED" && <ChevronDown size={11} />}
                        </button>

                        {openDropdownId === ticket.id && ticket.status !== "RESOLVED" && (
                          <>
                            <div
                              className="fixed inset-0 z-10"
                              onClick={(e) => {
                                  e.stopPropagation();
                                  setOpenDropdownId(null);
                                }}
                            ></div>
                            <div className="absolute right-0 mt-2 w-44 bg-white rounded-lg shadow-[0_4px_20px_-4px_rgba(0,0,0,0.1)] border border-slate-200 z-20 p-1 origin-top-right">
                              {["OPEN", "IN_PROGRESS", "RESOLVED"]
                                .filter(status => {
                                  if (ticket.status === "OPEN") {
                                    return status === "IN_PROGRESS" || status === "RESOLVED";
                                  }
                                  if (ticket.status === "IN_PROGRESS") {
                                    return status === "RESOLVED";
                                  }
                                  return false;
                                })
                                .map(status => (
                                  <button
                                    key={status}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleStatusChange(ticket.id, status);
                                      setOpenDropdownId(null);
                                    }}
                                    className={`w-full text-left px-2.5 py-2 text-[12px] font-bold hover:bg-slate-50 rounded-md flex items-center gap-3 transition-colors ${
                                      ticket.status === status ? "text-blue-600 font-extrabold bg-blue-50/40" : "text-slate-700"
                                    }`}
                                  >
                                    <span className={`w-2 h-2 rounded-full ${
                                      status === "OPEN" ? "bg-amber-500" : status === "IN_PROGRESS" ? "bg-blue-500" : "bg-emerald-500"
                                    }`} />
                                    {status.replace("_", " ")}
                                  </button>
                                ))}
                            </div>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between bg-white rounded-b-2xl">
            <span className="text-sm text-slate-500">
              Showing <span className="font-medium text-slate-900">{(currentPage - 1) * itemsPerPage + 1}</span> to <span className="font-medium text-slate-900">{Math.min(currentPage * itemsPerPage, filteredTickets.length)}</span> of <span className="font-medium text-slate-900">{filteredTickets.length}</span> tickets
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
