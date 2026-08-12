"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowLeft,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Clock,
  Image as ImageIcon,
  Video,
  User,
  Building,
  Mail,
  Phone,
  Calendar,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

const formatDateTime = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  let hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12;
  const hoursStr = String(hours).padStart(2, '0');
  return `${day}/${month}/${year}, ${hoursStr}:${minutes} ${ampm}`;
};

export default function SupportTicketDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    async function loadTicket() {
      try {
        const res = await apiFetch(`/support/${params.id}`);
        const result = await res.json();
        if (res.ok && result.success) {
          setTicket(result.data);
        } else {
          toast.error(result.message || "Failed to load ticket.");
          router.push("/admin/support");
        }
      } catch (err) {
        console.error(err);
        toast.error("Failed to load ticket.");
        router.push("/admin/support");
      } finally {
        setLoading(false);
      }
    }
    if (params.id) {
      loadTicket();
    }
  }, [params.id, router]);

  const handleStatusChange = async (newStatus) => {
    setUpdating(true);
    try {
      const res = await apiFetch(`/support/${ticket.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        toast.success(`Ticket marked as ${newStatus}.`);
        setTicket({ ...ticket, status: newStatus, updated_at: new Date().toISOString() });
      } else {
        toast.error(result.message || "Failed to update status.");
      }
    } catch (err) {
      toast.error("Error updating status.");
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-3">
        <Loader2 className="animate-spin text-[#3b82f6] w-8 h-8" />
        <p className="text-[14px] font-semibold text-[#64748b]">Loading support ticket details...</p>
      </div>
    );
  }

  if (!ticket) return null;

  return (
    <div className="w-full max-w-[900px] mx-auto px-4 py-8 font-sans">
      
      {/* Back Button */}
      <button
        onClick={() => router.back()}
        className="mb-6 flex items-center gap-2 text-[#64748b] hover:text-[#1e293b] font-bold text-[14px] transition-colors"
      >
        <ArrowLeft size={18} strokeWidth={2.5} /> Back to Support
      </button>

      <div className="bg-white rounded-[24px] p-8 sm:p-10 shadow-sm border border-slate-100">
        
        {/* Header inside the card */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-8 pb-8 border-b border-[#f1f5f9]">
          <div>
            <h1 className="text-[22px] font-extrabold text-[#1e293b] tracking-tight">Support Request Details</h1>
            <p className="text-[14px] font-medium text-[#64748b] mt-1.5 leading-relaxed">
              Review ticket information, attachments, and manage status.
            </p>
          </div>
          <div className="shrink-0">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[11px] font-extrabold shadow-sm tracking-wide ${
              ticket.status === "OPEN" ? "bg-amber-50 text-amber-600 border-amber-200" :
              ticket.status === "IN_PROGRESS" ? "bg-blue-50 text-blue-600 border-blue-200" :
              "bg-emerald-50 text-emerald-600 border-emerald-200"
            }`}>
              {ticket.status === "OPEN" && <AlertCircle size={14} strokeWidth={3} />}
              {ticket.status === "IN_PROGRESS" && <Clock size={14} strokeWidth={3} />}
              {ticket.status === "RESOLVED" && <CheckCircle2 size={14} strokeWidth={3} />}
              {ticket.status.replace("_", " ")}
            </span>
          </div>
        </div>

        <div className="space-y-8">
          
          {/* Problem Name */}
          <div className="space-y-2.5">
            <label className="block text-[14px] font-bold text-[#1e293b]">
              Problem Name
            </label>
            <div className="w-full min-h-12 px-4 py-3 rounded-[14px] border border-[#e2e8f0] bg-[#f8fafc] text-[#334155] text-[14px] font-bold flex items-center">
              {ticket.problem_name}
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2.5">
            <label className="block text-[14px] font-bold text-[#1e293b]">
              Description
            </label>
            <div className="w-full p-4 rounded-[14px] border border-[#e2e8f0] bg-[#f8fafc] text-[#334155] text-[14px] font-medium whitespace-pre-wrap min-h-[140px] leading-relaxed">
              {ticket.description}
            </div>
          </div>

          {/* Attachments (only if exist) */}
          {(ticket.image_url || ticket.video_url) && (
            <div className="pt-4 border-t border-[#f1f5f9] space-y-8">
              
              {ticket.image_url && (
                <div className="space-y-2.5">
                  <label className="block text-[14px] font-bold text-[#1e293b]">Attached Image</label>
                  <div className="border-[1.5px] border-dashed rounded-[20px] p-4 flex flex-col items-center justify-center border-[#e2e8f0] bg-[#f8fafc]">
                    <a
                      href={ticket.image_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block overflow-hidden rounded-[14px] border border-slate-200 bg-white hover:opacity-95 transition-opacity max-h-[500px]"
                    >
                      <img
                        src={ticket.image_url}
                        alt="Attachment"
                        className="w-full h-auto object-contain max-h-[500px]"
                      />
                    </a>
                  </div>
                </div>
              )}

              {ticket.video_url && (
                <div className="space-y-2.5">
                  <label className="block text-[14px] font-bold text-[#1e293b]">Attached Video</label>
                  <div className="border-[1.5px] border-dashed rounded-[20px] p-4 flex flex-col items-center justify-center border-[#e2e8f0] bg-[#f8fafc]">
                    <div className="rounded-[14px] border border-slate-200 bg-black overflow-hidden w-full aspect-video">
                      <video
                        src={ticket.video_url}
                        controls
                        className="w-full h-full"
                        preload="metadata"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Reporter Details (Form Style) */}
          <div className="pt-4 border-t border-[#f1f5f9]">
            <h3 className="text-[16px] font-extrabold text-[#1e293b] mb-6">Reporter Details</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              
              <div className="space-y-2.5">
                <label className="block text-[13px] font-bold text-[#64748b]">Name</label>
                <div className="w-full h-11 px-4 rounded-[12px] border border-[#e2e8f0] bg-[#f8fafc] text-[#334155] text-[14px] font-bold flex items-center gap-3">
                  <User size={16} className="text-[#94a3b8]" strokeWidth={2.5} />
                  {ticket.user?.first_name} {ticket.user?.last_name}
                </div>
              </div>

              <div className="space-y-2.5">
                <label className="block text-[13px] font-bold text-[#64748b]">Email</label>
                <div className="w-full h-11 px-4 rounded-[12px] border border-[#e2e8f0] bg-[#f8fafc] text-[#334155] text-[14px] font-bold flex items-center gap-3">
                  <Mail size={16} className="text-[#94a3b8]" strokeWidth={2.5} />
                  {ticket.user?.email}
                </div>
              </div>

              <div className="space-y-2.5">
                <label className="block text-[13px] font-bold text-[#64748b]">Phone</label>
                <div className="w-full h-11 px-4 rounded-[12px] border border-[#e2e8f0] bg-[#f8fafc] text-[#334155] text-[14px] font-bold flex items-center gap-3">
                  <Phone size={16} className="text-[#94a3b8]" strokeWidth={2.5} />
                  {ticket.user?.phone || "N/A"}
                </div>
              </div>

              <div className="space-y-2.5">
                <label className="block text-[13px] font-bold text-[#64748b]">Clinic</label>
                <div className="w-full h-11 px-4 rounded-[12px] border border-[#e2e8f0] bg-[#f8fafc] text-[#334155] text-[14px] font-bold flex items-center gap-3 truncate">
                  <Building size={16} className="text-[#94a3b8]" strokeWidth={2.5} />
                  {ticket.organization?.name || "N/A"}
                </div>
              </div>

            </div>
          </div>

          {/* Manage Status */}
          <div className="pt-8 border-t border-[#f1f5f9]">
            <h3 className="text-[16px] font-extrabold text-[#1e293b] mb-6">Manage Status</h3>
            <div className="flex flex-col sm:flex-row gap-4">
              
              <button
                disabled={updating || ticket.status === "OPEN"}
                onClick={() => handleStatusChange("OPEN")}
                className={`flex-1 h-12 px-4 rounded-[14px] border-[1.5px] transition-all flex items-center justify-center gap-2 ${
                  ticket.status === "OPEN" 
                  ? "bg-amber-50 border-amber-300 text-amber-700 font-extrabold cursor-default" 
                  : "bg-white border-[#e2e8f0] text-[#64748b] hover:border-[#cbd5e1] font-bold cursor-pointer"
                }`}
              >
                <AlertCircle size={18} strokeWidth={2.5} className={ticket.status === "OPEN" ? "text-amber-500" : "text-[#94a3b8]"} /> 
                Open
              </button>

              <button
                disabled={updating || ticket.status === "IN_PROGRESS" || ticket.status === "RESOLVED"}
                onClick={() => handleStatusChange("IN_PROGRESS")}
                className={`flex-1 h-12 px-4 rounded-[14px] border-[1.5px] transition-all flex items-center justify-center gap-2 ${
                  ticket.status === "IN_PROGRESS" 
                  ? "bg-blue-50 border-blue-300 text-blue-700 font-extrabold cursor-default" 
                  : ticket.status === "RESOLVED"
                  ? "opacity-50 cursor-not-allowed bg-slate-50 border-[#e2e8f0] text-slate-400 font-bold"
                  : "bg-white border-[#e2e8f0] text-[#64748b] hover:border-[#cbd5e1] font-bold cursor-pointer"
                }`}
              >
                <Clock size={18} strokeWidth={2.5} className={ticket.status === "IN_PROGRESS" ? "text-blue-500" : "text-[#94a3b8]"} /> 
                In Progress
              </button>

              <button
                disabled={updating || ticket.status === "RESOLVED"}
                onClick={() => handleStatusChange("RESOLVED")}
                className={`flex-1 h-12 px-4 rounded-[14px] border-[1.5px] transition-all flex items-center justify-center gap-2 ${
                  ticket.status === "RESOLVED" 
                  ? "bg-emerald-50 border-emerald-300 text-emerald-700 font-extrabold cursor-default shadow-sm" 
                  : "bg-white border-[#e2e8f0] text-[#64748b] hover:border-[#cbd5e1] font-bold cursor-pointer"
                }`}
              >
                <CheckCircle2 size={18} strokeWidth={2.5} className={ticket.status === "RESOLVED" ? "text-emerald-500" : "text-[#94a3b8]"} /> 
                Resolved
              </button>

            </div>
            {ticket.status === "RESOLVED" && (
              <p className="text-[12px] font-semibold text-[#94a3b8] text-center mt-4">
                This ticket has been resolved and its status cannot be changed.
              </p>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
