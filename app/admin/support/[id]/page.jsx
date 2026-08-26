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

      <div className="bg-white border border-slate-100 rounded-3xl p-8 shadow-[0_8px_30px_rgb(0,0,0,0.02)] flex flex-col w-full">

        {/* Header inside the card */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-8 pb-8 border-b border-slate-100">
          <div>
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">Support Request Details</h1>
            <p className="text-sm text-slate-505 mt-1.5 leading-relaxed">
              Review ticket information and attachments.
            </p>
          </div>
          <div className="shrink-0">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[10px] font-extrabold shadow-sm tracking-wide ${ticket.status === "OPEN" ? "bg-amber-50 text-amber-600 border-amber-200" :
                ticket.status === "IN_PROGRESS" ? "bg-blue-50 text-blue-750 border-blue-200" :
                  "bg-emerald-50 text-emerald-700 border-emerald-200"
              }`}>
              {ticket.status === "OPEN" && <AlertCircle size={12} strokeWidth={3} />}
              {ticket.status === "IN_PROGRESS" && <Clock size={12} strokeWidth={3} />}
              {ticket.status === "RESOLVED" && <CheckCircle2 size={12} strokeWidth={3} />}
              {ticket.status.replace("_", " ")}
            </span>
          </div>
        </div>

        <div className="space-y-8">

          {/* Problem Name */}
          <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-700">Topic / Area</label>
            <div className="w-full h-12 px-4 rounded-xl border border-slate-200 bg-white text-slate-800 text-sm font-bold flex items-center gap-3 truncate shadow-sm">
              <span className="w-2.5 h-2.5 rounded-full bg-[#3b82f6] shrink-0" />
              {ticket.problem_name}
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-700">Problem Description</label>
            <div className="w-full min-h-[120px] p-4 rounded-2xl border border-slate-200 bg-white text-slate-700 text-sm leading-relaxed whitespace-pre-wrap font-medium shadow-sm">
              {ticket.description}
            </div>
          </div>

          {/* Created Date */}
          <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-700">Date & Time Created</label>
            <div className="w-full h-12 px-4 rounded-xl border border-slate-200 bg-white text-slate-800 text-sm font-bold flex items-center gap-3 shadow-sm">
              <Calendar size={16} className="text-slate-400" strokeWidth={2.5} />
              {formatDateTime(ticket.created_at)}
            </div>
          </div>

          {/* Media Attachments */}
          {(ticket.image_url || ticket.video_url) && (
            <div className="pt-6 border-t border-slate-100 space-y-6">

              {ticket.image_url && (
                <div className="space-y-2">
                  <label className="block text-sm font-bold text-slate-700">Attached Image</label>
                  <div className="border-2 border-dashed rounded-2xl p-7 flex flex-col items-center justify-center border-slate-200 bg-slate-50/50 shadow-sm">
                    <a
                      href={ticket.image_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block overflow-hidden rounded-xl border border-slate-200 bg-white hover:opacity-95 transition-opacity max-h-[500px]"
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
                <div className="space-y-2">
                  <label className="block text-sm font-bold text-slate-700">Attached Video</label>
                  <div className="border-2 border-dashed rounded-2xl p-7 flex flex-col items-center justify-center border-slate-200 bg-slate-50/50 shadow-sm">
                    <div className="rounded-xl border border-slate-200 bg-black overflow-hidden w-full aspect-video">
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
          <div className="pt-6 border-t border-slate-100">
            <h3 className="text-xl font-bold text-slate-800 tracking-tight mb-6">Reporter Details</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">

              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-700">Name</label>
                <div className="w-full h-12 px-4 rounded-xl border border-slate-200 bg-white text-slate-800 text-sm font-bold flex items-center gap-3 shadow-sm">
                  <User size={16} className="text-slate-400" strokeWidth={2.5} />
                  {ticket.user?.first_name} {ticket.user?.last_name}
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-700">Email</label>
                <div className="w-full h-12 px-4 rounded-xl border border-slate-200 bg-white text-slate-800 text-sm font-bold flex items-center gap-3 shadow-sm">
                  <Mail size={16} className="text-slate-400" strokeWidth={2.5} />
                  {ticket.user?.email}
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-700">Phone</label>
                <div className="w-full h-12 px-4 rounded-xl border border-slate-200 bg-white text-slate-800 text-sm font-bold flex items-center gap-3 shadow-sm">
                  <Phone size={16} className="text-slate-400" strokeWidth={2.5} />
                  {ticket.user?.phone || "N/A"}
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-700">Clinic</label>
                <div className="w-full h-12 px-4 rounded-xl border border-slate-200 bg-white text-slate-800 text-sm font-bold flex items-center gap-3 truncate shadow-sm">
                  <Building size={16} className="text-slate-400" strokeWidth={2.5} />
                  {ticket.organization?.name || "N/A"}
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
