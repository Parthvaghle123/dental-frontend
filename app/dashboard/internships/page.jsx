"use client";

import React, { useState, useEffect } from "react";
import {
  GraduationCap,
  Search,
  Filter,
  LayoutGrid,
  List,
  Mail,
  Phone,
  CheckCircle,
  XCircle,
  Eye,
  FileText,
  User,
  Check,
  X,
  Clock,
  Loader2,
  Calendar,
  AlertCircle,
  Briefcase,
  Star
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export default function InternshipDashboardPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState("grid"); // "grid" or "list"

  // Search & Filter
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [showFilters, setShowFilters] = useState(false);

  // Selected Candidate Modal
  const [selectedApp, setSelectedApp] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const res = await apiFetch("/internships");
      if (res.ok) {
        const json = await res.json();
        // Backend responds as { success: true, data: [...] }
        setApplications(json.data || []);
      } else {
        toast.error("Failed to load applications.");
      }
    } catch (err) {
      console.error("Failed to fetch applications:", err);
      toast.error("An error occurred while fetching applications.");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id, newStatus) => {
    setUpdatingId(id);
    try {
      const res = await apiFetch(`/internships/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      const json = await res.json().catch(() => null);

      if (res.ok && (json?.success || res.status === 200)) {
        toast.success(`Application marked as ${newStatus.toLowerCase()}!`);

        // Update local state
        setApplications(prev =>
          prev.map(app => app.id === id ? { ...app, status: newStatus } : app)
        );

        // Update selected modal details if open
        if (selectedApp && selectedApp.id === id) {
          setSelectedApp(prev => ({ ...prev, status: newStatus }));
        }
      } else {
        toast.error(json?.message || "Failed to update status.");
      }
    } catch (err) {
      console.error("Failed to update status:", err);
      toast.error("An error occurred while updating status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleOpenDetails = async (app) => {
    setSelectedApp(app);

    // Automatically mark PENDING as REVIEWED when admin opens details
    if (app.status === "PENDING") {
      try {
        const res = await apiFetch(`/internships/${app.id}/status`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: "REVIEWED" }),
        });
        if (res.ok) {
          setApplications(prev =>
            prev.map(item => item.id === app.id ? { ...item, status: "REVIEWED" } : item)
          );
          setSelectedApp(prev => ({ ...prev, status: "REVIEWED" }));
        }
      } catch (err) {
        console.error("Auto-review update failed:", err);
      }
    }
  };

  // Filter & Search Logic
  const filteredApps = applications.filter((app) => {
    // Hide disabled records
    if (app.status === "DISABLED") return false;

    const matchesSearch =
      app.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.qualification?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === "ALL" || app.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case "ACCEPTED":
        return "bg-green-50 text-green-700 border-green-200";
      case "REJECTED":
        return "bg-red-50 text-red-700 border-red-200";
      case "REVIEWED":
        return "bg-indigo-50 text-indigo-700 border-indigo-200";
      case "PENDING":
      default:
        return "bg-amber-50 text-amber-700 border-amber-200";
    }
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Title Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2.5">
            {/* <GraduationCap className="h-7 w-7 text-blue-600" /> */}
            Hiring Applications
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            View, review, accept, or reject public internship program applications.
          </p>
        </div>

        {/* <div className="px-4 py-2 bg-blue-50 border border-blue-100 rounded-xl text-blue-700 text-xs font-bold shadow-sm shrink-0">
          Total Applications: {applications.length}
        </div> */}
      </div>

      {/* Main Content Area (Unified Box Design) */}
      <div className="bg-white rounded-[24px] border border-slate-100 shadow-sm flex flex-col">
        {/* Toolbar */}
        <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 rounded-t-[24px]">
          {/* Search */}
          <div className="relative w-full max-w-md">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-slate-400" />
            </div>
            <input
              type="text"
              placeholder="Search candidate, email, or qualification..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-slate-400 font-medium"
            />
          </div>

          {/* Filters */}
          <div className="flex items-center gap-3">


            {/* Toggle View Switch */}
            <div className="bg-slate-100 p-1 rounded-xl flex items-center gap-0.5 border border-slate-200 h-11">
              <button
                onClick={() => setViewMode("grid")}
                className={`p-1.5 rounded-lg transition-all ${viewMode === "grid" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-800"
                  }`}
                title="Grid View"
              >
                <LayoutGrid size={18} />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`p-1.5 rounded-lg transition-all ${viewMode === "list" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-800"
                  }`}
                title="List View"
              >
                <List size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* Content body inside the same box container */}
        <div className="p-6">
          {loading ? (
            viewMode === "grid" ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex gap-5 p-4 items-center animate-pulse">
                    <div className="relative shrink-0">
                      <div className="w-24 h-24 rounded-full border-4 border-slate-50 bg-slate-200"></div>
                    </div>
                    <div className="flex-1 min-w-0 py-1">
                      <div className="h-5 bg-slate-200 rounded-md w-3/4 mb-3"></div>
                      <div className="h-4 bg-slate-200 rounded-full w-1/3 mb-5"></div>
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <div className="w-5 h-5 rounded-full bg-slate-200 shrink-0"></div>
                          <div className="h-3 bg-slate-200 rounded w-1/2"></div>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-5 h-5 rounded-full bg-slate-200 shrink-0"></div>
                          <div className="h-3 bg-slate-200 rounded w-3/4"></div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-slate-200 shadow-sm bg-white">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/50">
                      <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Candidate</th>
                      <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Email</th>
                      <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Mobile</th>
                      <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Qualification</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {[...Array(5)].map((_, i) => (
                      <tr key={i} className="animate-pulse">
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-slate-200 shrink-0"></div>
                            <div>
                              <div className="h-4 bg-slate-200 rounded w-32 mb-2"></div>
                              <div className="h-3 bg-slate-200 rounded w-16"></div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <div className="h-4 bg-slate-200 rounded w-40"></div>
                        </td>
                        <td className="px-6 py-5">
                          <div className="h-4 bg-slate-200 rounded w-28"></div>
                        </td>
                        <td className="px-6 py-5">
                          <div className="h-5 bg-slate-200 rounded-full w-20"></div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          ) : filteredApps.length === 0 ? (
            <div className="py-16 flex flex-col items-center justify-center text-center">
              <div className="h-16 w-16 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-center text-slate-300 mb-4 shadow-inner">
                <GraduationCap size={32} />
              </div>
              <h3 className="font-bold text-slate-900 text-lg">No Applications Found</h3>
              <p className="text-sm text-slate-500 mt-1 max-w-sm">
                We couldn't find any applications matching the current search term or filter parameters.
              </p>
            </div>
          ) : viewMode === "grid" ? (
            /* GRID VIEW (Card Layout) */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredApps.map((app, idx) => (
                <div
                  key={app.id}
                  onClick={() => handleOpenDetails(app)}
                  className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex gap-5 p-4 items-center group relative cursor-pointer hover:shadow-md hover:border-slate-300 transition-all animate-fade-in-up"
                  style={{ animationFillMode: 'both', animationDelay: `${idx * 50}ms` }}
                >
                  {/* Left Side: Avatar */}
                  <div className="relative shrink-0">
                    <div className="relative w-24 h-24 rounded-full border-4 border-blue-50 bg-white overflow-hidden block">
                      {app.profile_image_url ? (
                        <div
                          className="w-full h-full bg-cover bg-center"
                          style={{ backgroundImage: `url('${app.profile_image_url}')` }}
                          title={app.full_name}
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-blue-50 text-blue-500">
                          <User size={32} />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right Side Content */}
                  <div className="flex-1 min-w-0 py-1">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <h3 className="text-[17px] font-bold text-slate-800 leading-tight truncate" title={app.full_name}>
                        {app.full_name}
                      </h3>
                      {app.status && app.status !== "PENDING" && (
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded border shadow-sm shrink-0 ${getStatusBadge(app.status)}`}>
                          {app.status}
                        </span>
                      )}
                    </div>

                    {/* Qualification badge */}
                    <div className="mb-3">
                      <span className="inline-flex items-center bg-[#1a56db] text-white font-semibold px-3 py-0.5 rounded-full text-[10px] tracking-wide">
                        {app.qualification}
                      </span>
                    </div>

                    {/* Details block: Phone & Email */}
                    <div className="space-y-2 text-[13px] text-slate-900 font-bold">
                      {/* Mobile Number Row */}
                      <div className="flex items-center gap-2">
                        <div className="w-5 h-5 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                          <Phone size={10} className="stroke-[2.5]" />
                        </div>
                        <span className="text-slate-300 font-normal">|</span>
                        <a href={`tel:${app.mobile_number}`} onClick={(e) => e.stopPropagation()} className="truncate hover:text-blue-600 transition-colors">
                          {app.mobile_number}
                        </a>
                      </div>

                      {/* Email Row */}
                      <div className="flex items-center gap-2">
                        <div className="w-5 h-5 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                          <Mail size={10} className="stroke-[2.5]" />
                        </div>
                        <span className="text-slate-300 font-normal">|</span>
                        <a href={`mailto:${app.email}`} onClick={(e) => e.stopPropagation()} className="truncate hover:text-blue-600 transition-colors" title={app.email}>
                          {app.email}
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* LIST VIEW (Table Layout) */
            <div className="border border-slate-200 rounded-2xl overflow-hidden">
              <div className="overflow-x-auto w-full">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-white">
                      <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Candidate</th>
                      <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Email</th>
                      <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Mobile</th>
                      <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Qualification</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredApps.map((app, idx) => (
                      <tr
                        key={app.id}
                        onClick={() => handleOpenDetails(app)}
                        className="hover:bg-slate-50/80 transition-colors cursor-pointer animate-fade-in-up"
                        style={{ animationFillMode: 'both', animationDelay: `${idx * 50}ms` }}
                      >
                        {/* Name + Avatar */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            {app.profile_image_url ? (
                              <div className="relative w-10 h-10 rounded-full border border-slate-100 overflow-hidden shrink-0 shadow-sm block">
                                <div
                                  className="w-full h-full bg-cover bg-center"
                                  style={{ backgroundImage: `url('${app.profile_image_url}')` }}
                                  title={app.full_name}
                                />
                              </div>
                            ) : (
                              <div className="w-10 h-10 rounded-full bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center font-bold text-sm shrink-0">
                                {app.full_name ? app.full_name.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase() : "??"}
                              </div>
                            )}
                            <div>
                              <p className="font-semibold text-slate-900">{app.full_name}</p>
                            </div>
                          </div>
                        </td>

                        {/* Email */}
                        <td className="px-6 py-4 text-sm font-medium text-slate-700 truncate max-w-[200px]" title={app.email}>
                          {app.email}
                        </td>

                        {/* Mobile */}
                        <td className="px-6 py-4 text-sm font-medium text-slate-700">
                          {app.mobile_number}
                        </td>

                        {/* Qualification */}
                        <td className="px-6 py-4 text-sm font-medium text-slate-700">
                          {app.qualification}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Detailed Modal Overlay */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-[24px] shadow-2xl w-full max-w-5xl overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col h-[95vh] md:h-auto md:max-h-[95vh]">
            {/* Modal Header */}
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-white shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100">
                  <User size={18} className="stroke-[2.5]" />
                </div>
                <h3 className="text-xl font-bold text-[#14234b]">Application Profile Details</h3>
              </div>
              <button
                onClick={() => setSelectedApp(null)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Content - Two Columns */}
            <div className="flex flex-col md:flex-row flex-1 overflow-y-auto md:overflow-hidden">
              {/* Left Column (Sidebar) */}
              <div className="w-full md:w-[40%] bg-[#f8faff] p-6 md:p-10 flex flex-col relative shrink-0 border-b md:border-b-0 md:border-r border-slate-100 md:overflow-y-auto overflow-visible">
                {/* Decorative shape top right */}
                <div className="absolute top-0 right-0 w-40 h-40 bg-blue-100/30 rounded-bl-full pointer-events-none" />

                {/* Avatar */}
                <div className="flex flex-col items-center relative z-10 pt-2">
                  <div className="relative w-40 h-40 rounded-full border-[6px] border-white shadow-sm bg-white overflow-hidden ring-[6px] ring-blue-100/60 block">
                    {selectedApp.profile_image_url ? (
                      <div
                        className="w-full h-full bg-cover bg-center"
                        style={{ backgroundImage: `url('${selectedApp.profile_image_url}')` }}
                        title={selectedApp.full_name}
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-tr from-blue-50 to-indigo-100 text-blue-500">
                        <User size={64} className="stroke-[1.5]" />
                      </div>
                    )}
                  </div>

                  <h2 className="text-[26px] font-extrabold text-[#14234b] mt-6 text-center leading-tight">
                    {selectedApp.full_name}
                  </h2>
                  <div className="mt-3 flex flex-wrap gap-2 justify-center">
                    <span className="inline-block bg-[#1a56db] text-white font-bold px-4 py-1.5 rounded-full text-[11px] shadow-sm shadow-blue-500/20 tracking-wide">
                      {selectedApp.qualification || "BDS, MDS"}
                    </span>
                    {selectedApp.is_pursuing && (
                      <span className="inline-block bg-[#eaaa08] text-white font-bold px-4 py-1.5 rounded-full text-[11px] shadow-sm shadow-amber-500/20 tracking-wide">
                        Pursuing ({selectedApp.pursuing_year})
                      </span>
                    )}
                  </div>
                </div>

                <hr className="my-8 border-slate-200/80" />

                {/* Contact Info */}
                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-[14px] bg-white border border-slate-100 shadow-sm text-blue-600 flex items-center justify-center shrink-0">
                      <Phone size={20} className="stroke-[2.5]" />
                    </div>
                    <div>
                      <p className="text-[15px] font-extrabold text-[#14234b]">{selectedApp.mobile_number}</p>
                      <p className="text-[12px] text-slate-500 font-semibold mt-0.5">Phone Number</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-[14px] bg-white border border-slate-100 shadow-sm text-blue-600 flex items-center justify-center shrink-0">
                      <Mail size={20} className="stroke-[2.5]" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[15px] font-extrabold text-[#14234b] break-all" title={selectedApp.email}>
                        {selectedApp.email}
                      </p>
                      <p className="text-[12px] text-slate-500 font-semibold mt-0.5">Email Address</p>
                    </div>
                  </div>

                  </div>

                {/* Cover Note Mini Block */}
                <div className="mt-10 bg-[#f4f7ff] border border-blue-100/80 rounded-2xl p-5 shadow-sm">
                  <div className="flex items-center gap-2 mb-3">
                    <FileText size={18} className="text-blue-600 stroke-[2.5]" />
                    <span className="text-[13px] font-bold text-blue-700">Additional Note</span>
                  </div>
                  <p className="text-[13px] text-slate-700 font-semibold leading-relaxed">
                    {selectedApp.cover_note || selectedApp.description || "No cover note provided."}
                  </p>
                </div>
              </div>

              {/* Right Column (Main Content) */}
              <div className="flex-1 bg-white p-6 md:p-12 md:overflow-y-auto space-y-10 md:space-y-12 relative overflow-visible">

                {/* Professional Summary */}
                <section>
                  <div className="flex items-center gap-4">
                    <div className="w-11 h-11 rounded-[14px] bg-[#f4f7ff] text-blue-600 flex items-center justify-center shrink-0">
                      <User size={20} className="stroke-[2.5]" />
                    </div>
                    <h3 className="text-lg font-bold text-[#14234b] shrink-0">Professional Summary</h3>
                    <div className="flex-1 h-px bg-slate-100 relative ml-2">
                      <div className="absolute right-0 w-2 h-2 rounded-full bg-slate-200 -top-[3px]"></div>
                    </div>
                  </div>
                  <div className="mt-6 text-[15px] text-slate-600 font-medium leading-[1.7]">
                    {selectedApp.professional_summary ? (
                      selectedApp.professional_summary
                    ) : (
                      <span className="italic text-slate-400">No professional summary provided.</span>
                    )}
                  </div>
                </section>

                {/* Education */}
                <section>
                  <div className="flex items-center gap-4">
                    <div className="w-11 h-11 rounded-[14px] bg-[#f4f7ff] text-blue-600 flex items-center justify-center shrink-0">
                      <GraduationCap size={20} className="stroke-[2.5]" />
                    </div>
                    <h3 className="text-lg font-bold text-[#14234b] shrink-0">Education</h3>
                    <div className="flex-1 h-px bg-slate-100 relative ml-2">
                      <div className="absolute right-0 w-2 h-2 rounded-full bg-slate-200 -top-[3px]"></div>
                    </div>
                  </div>
                  <div className="mt-8 ml-[22px]">
                    {selectedApp.education && Array.isArray(selectedApp.education) && selectedApp.education.length > 0 ? (
                      <div className="relative border-l border-slate-200 space-y-8">
                        {selectedApp.education.map((edu, idx) => (
                          <div key={idx} className="relative pl-6">
                            <div className="absolute w-3 h-3 bg-blue-600 rounded-full -left-[6.5px] top-1 border-2 border-white shadow-sm"></div>
                            <h4 className="text-base font-bold text-[#14234b]">{edu.degree}</h4>
                            <p className="text-sm text-slate-500 mt-1">{edu.institution}</p>
                          </div>
                        ))}
                      </div>
                    ) : selectedApp.qualification ? (
                      <div className="relative border-l border-slate-200 space-y-8">
                        {selectedApp.qualification.split(',').map((qual, idx) => {
                          const cleanQual = qual.trim();
                          const degreeMap = {
                            'MBBS': 'Bachelor of Medicine, Bachelor of Surgery',
                            'BDS': 'Bachelor of Dental Surgery',
                            'MDS': 'Master of Dental Surgery',
                            'MD': 'Doctor of Medicine',
                            'MS': 'Master of Surgery',
                            'DNB': 'Diplomate of National Board',
                            'DM': 'Doctorate of Medicine',
                            'MCH': 'Master of Chirurgiae',
                            'BHMS': 'Bachelor of Homeopathic Medicine & Surgery',
                            'BAMS': 'Bachelor of Ayurvedic Medicine & Surgery',
                            'BUMS': 'Bachelor of Unani Medicine & Surgery',
                            'BNYS': 'Bachelor of Naturopathy & Yogic Sciences',
                            'BVSC & AH': 'Bachelor of Veterinary Science & Animal Husbandry',
                            'BPT': 'Bachelor of Physiotherapy',
                            'MPT': 'Master of Physiotherapy',
                            'PHARM D': 'Doctor of Pharmacy',
                            'B.SC NURSING': 'Bachelor of Science in Nursing',
                            'M.SC NURSING': 'Master of Science in Nursing',
                            'MD MEDICINE': 'Physician',
                            'MD PEDIATRICS': 'Child Specialist',
                            'MD DERMATOLOGY': 'Skin Specialist',
                            'MD PSYCHIATRY': 'Mental Health Doctor',
                            'MD RADIOLOGY': 'Radiologist',
                            'MD ANESTHESIA': 'Anesthesiologist',
                            'MD PATHOLOGY': 'Pathologist',
                            'MS ORTHOPEDICS': 'Bone Specialist',
                            'MS ENT': 'Ear Nose Throat Specialist',
                            'MS OPHTHALMOLOGY': 'Eye Specialist',
                            'MS GENERAL SURGERY': 'Surgeon',
                            'DM CARDIOLOGY': 'Heart Specialist',
                            'DM NEUROLOGY': 'Brain & Nerve Specialist',
                            'DM GASTROENTEROLOGY': 'Digestive System Specialist',
                            'DM NEPHROLOGY': 'Kidney Specialist',
                            'MCH NEUROSURGERY': 'Brain Surgeon',
                            'MCH PLASTIC SURGERY': 'Plastic Surgeon',
                            'MCH UROLOGY': 'Urinary System Surgeon'
                          };
                          return (
                            <div key={idx} className="relative pl-6">
                              <div className="absolute w-3 h-3 bg-blue-600 rounded-full -left-[6.5px] top-1.5 border-2 border-white shadow-sm ring-2 ring-blue-50"></div>
                              <h4 className="text-[16px] font-extrabold text-[#14234b]">{cleanQual}</h4>
                              {degreeMap[cleanQual.toUpperCase()] && (
                                <p className="text-[13px] text-slate-500 font-medium mt-1">{degreeMap[cleanQual.toUpperCase()]}</p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <span className="italic text-slate-400">No education details provided.</span>
                    )}
                  </div>
                </section>

                {/* Skills */}
                <section>
                  <div className="flex items-center gap-4">
                    <div className="w-11 h-11 rounded-[14px] bg-[#f4f7ff] text-blue-600 flex items-center justify-center shrink-0">
                      <Star size={20} className="stroke-[2.5]" />
                    </div>
                    <h3 className="text-lg font-bold text-[#14234b] shrink-0">Skills</h3>
                    <div className="flex-1 h-px bg-slate-100 relative ml-2">
                      <div className="absolute right-0 w-2 h-2 rounded-full bg-slate-200 -top-[3px]"></div>
                    </div>
                  </div>
                  <div className="mt-8 flex flex-wrap gap-3">
                    {selectedApp.skills ? (
                      (() => {
                        const skillsArray = Array.isArray(selectedApp.skills)
                          ? selectedApp.skills
                          : typeof selectedApp.skills === "string"
                          ? selectedApp.skills.split(",").map(s => s.trim()).filter(Boolean)
                          : [];
                        
                        if (skillsArray.length === 0) {
                          return <span className="italic text-slate-400">No skills listed.</span>;
                        }

                        return skillsArray.map((skill, idx) => (
                          <div key={idx} className="flex items-center gap-2 px-4 py-2 bg-[#f8faff] border border-blue-100 rounded-[10px] text-blue-600 text-[13px] font-bold shadow-sm">
                            <CheckCircle size={14} className="stroke-[2.5]" />
                            {skill}
                          </div>
                        ));
                      })()
                    ) : (
                      <span className="italic text-slate-400">No skills listed.</span>
                    )}
                  </div>
                </section>

                {/* Work Experience Timeline */}
                <section>
                  <div className="flex items-center gap-4">
                    <div className="w-11 h-11 rounded-[14px] bg-[#f4f7ff] text-blue-600 flex items-center justify-center shrink-0">
                      <Briefcase size={20} className="stroke-[2.5]" />
                    </div>
                    <h3 className="text-lg font-bold text-[#14234b] shrink-0">Work Experience</h3>
                    <div className="flex-1 h-px bg-slate-100 relative ml-2">
                      <div className="absolute right-0 w-2 h-2 rounded-full bg-slate-200 -top-[3px]"></div>
                    </div>
                  </div>
                  <div className="mt-8 ml-[22px]">
                    {selectedApp.experiences && Array.isArray(selectedApp.experiences) && selectedApp.experiences.length > 0 ? (
                      <div className="relative border-l border-slate-200 space-y-8">
                        {selectedApp.experiences.map((exp, idx) => (
                          <div key={idx} className="relative pl-6">
                            <div className="absolute w-3 h-3 bg-blue-600 rounded-full -left-[6.5px] top-1.5 border-2 border-white shadow-sm ring-2 ring-blue-50"></div>
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                              <h4 className="text-[16px] font-extrabold text-[#14234b]">{exp.role}</h4>
                              <span className="text-xs text-slate-500 font-bold bg-slate-100 px-2.5 py-1 rounded-md shrink-0">
                                {exp.start_date} – {exp.end_date}
                              </span>
                            </div>
                            <p className="text-sm text-blue-600 font-bold mt-0.5">{exp.company_name}</p>
                            {exp.description && (
                              <p className="text-sm text-slate-600 mt-2 font-medium leading-relaxed">{exp.description}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <span className="italic text-slate-400">No past work experience listed.</span>
                    )}
                  </div>
                </section>

              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
