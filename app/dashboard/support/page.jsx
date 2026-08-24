"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Upload,
  Video,
  Send,
  Loader2,
  CheckCircle2,
  Trash2,
  AlertCircle,
  MoreVertical,
  Pencil,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { apiFetch } from "@/lib/api";
import { uploadFile } from "@/lib/upload";

const getPaginationGroup = (currentPage, totalPages) => {
  if (totalPages <= 6) return Array.from({ length: totalPages }, (_, i) => i + 1);
  if (currentPage <= 3) return [1, 2, 3, 4, '...', totalPages];
  if (currentPage >= totalPages - 2) return [1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
  return [1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages];
};

export default function SupportPage() {
  const router = useRouter();
  const [problemName, setProblemName] = useState("");
  const [description, setDescription] = useState("");

  const [tickets, setTickets] = useState([]);
  const [ticketsLoading, setTicketsLoading] = useState(true);
  const [editingTicket, setEditingTicket] = useState(null);
  const [activeMenuId, setActiveMenuId] = useState(null);
  const [deletingTicketId, setDeletingTicketId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const fetchTickets = async () => {
    try {
      const res = await apiFetch(`/support?t=${Date.now()}`, { skipCache: true });
      if (res.ok) {
        const data = await res.json();
        setTickets(data.data || []);
        setCurrentPage(1);
      }
    } catch (err) {
      console.error("Failed to load support tickets:", err);
    } finally {
      setTicketsLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();

    // Poll for status updates every 10 seconds
    const interval = setInterval(() => {
      fetchTickets();
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  // Image Upload State
  const [imageFile, setImageFile] = useState(null);
  const [imageUrl, setImageUrl] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const imageInputRef = useRef(null);

  // Video Upload State
  const [videoFile, setVideoFile] = useState(null);
  const [videoUrl, setVideoUrl] = useState("");
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const videoInputRef = useRef(null);

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Helper to handle file uploads to Cloudinary
  const handleUpload = async (file, type) => {
    if (type === "image") {
      setUploadingImage(true);
      try {
        const res = await uploadFile(file);
        if (res && res.url) {
          setImageUrl(res.url);
          toast.success("Image uploaded successfully.");
        } else {
          throw new Error("Failed to get file URL.");
        }
      } catch (err) {
        console.error("Image upload error:", err);
        toast.error(err.message || "Failed to upload image. Please try again.");
        resetFile("image");
      } finally {
        setUploadingImage(false);
      }
    } else if (type === "video") {
      setUploadingVideo(true);
      try {
        const res = await uploadFile(file);
        if (res && res.url) {
          setVideoUrl(res.url);
          toast.success("Video uploaded successfully.");
        } else {
          throw new Error("Failed to get file URL.");
        }
      } catch (err) {
        console.error("Video upload error:", err);
        toast.error(err.message || "Failed to upload video. Please try again.");
        resetFile("video");
      } finally {
        setUploadingVideo(false);
      }
    }
  };

  const handleFileChange = (e, type) => {
    const file = e.target.files[0];
    if (!file) return;
    validateAndProcessFile(file, type);
  };

  const validateAndProcessFile = (file, type) => {
    if (type === "image") {
      if (!file.type.startsWith("image/")) {
        toast.error("Only image files are allowed.");
        return;
      }
      if (file.size > 4 * 1024 * 1024) {
        toast.error("Image size must be less than 4MB (due to server limits).");
        return;
      }
      setImageFile(file);
      // Create local preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
      handleUpload(file, "image");
    } else if (type === "video") {
      const allowedVideoTypes = ["video/mp4", "video/webm", "video/ogg", "video/quicktime", "video/x-matroska"];
      if (!allowedVideoTypes.includes(file.type) && !file.name.endsWith(".mkv") && !file.name.endsWith(".mov")) {
        toast.error("Only MP4, WEBM, MOV, and MKV video formats are supported.");
        return;
      }
      if (file.size > 20 * 1024 * 1024) {
        toast.error("Video size must be less than 20MB (due to server limits).");
        return;
      }
      setVideoFile(file);
      handleUpload(file, "video");
    }
  };

  const resetFile = (type) => {
    if (type === "image") {
      setImageFile(null);
      setImageUrl("");
      setImagePreview(null);
      if (imageInputRef.current) imageInputRef.current.value = "";
    } else if (type === "video") {
      setVideoFile(null);
      setVideoUrl("");
      if (videoInputRef.current) videoInputRef.current.value = "";
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e, type) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      validateAndProcessFile(file, type);
    }
  };

  const handleCancel = () => {
    setProblemName("");
    setDescription("");
    resetFile("image");
    resetFile("video");
    if (editingTicket) {
      setEditingTicket(null);
    } else {
      router.back();
    }
  };

  const handleEditClick = (ticket) => {
    setEditingTicket(ticket);
    setProblemName(ticket.problem_name || "");
    setDescription(ticket.description || "");
    setImageUrl(ticket.image_url || "");
    setImagePreview(ticket.image_url || null);
    setImageFile(null);
    setVideoUrl(ticket.video_url || "");
    setVideoFile(null);
    setActiveMenuId(null);

    // Smooth scroll to form container
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteClick = (ticketId) => {
    setDeletingTicketId(ticketId);
    setActiveMenuId(null);
  };

  const confirmDelete = async () => {
    if (!deletingTicketId) return;
    setIsDeleting(true);
    try {
      const res = await apiFetch(`/support/${deletingTicketId}`, {
        method: "DELETE"
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Support ticket deleted successfully.");
        setTickets(prev => prev.filter(t => t.id !== deletingTicketId));
        setDeletingTicketId(null);
      } else {
        toast.error(data.message || "Failed to delete support ticket.");
      }
    } catch (err) {
      console.error("Delete support ticket error:", err);
      toast.error("An error occurred while deleting the support ticket.");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!problemName.trim()) {
      toast.error("Problem name is required.");
      return;
    }
    if (!description.trim()) {
      toast.error("Description is required.");
      return;
    }
    if (uploadingImage || uploadingVideo) {
      toast.info("Please wait for files to finish uploading.");
      return;
    }

    setIsSubmitting(true);
    try {
      const url = editingTicket ? `/support/${editingTicket.id}` : "/support";
      const method = editingTicket ? "PUT" : "POST";

      const res = await apiFetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          problem_name: problemName,
          description: description,
          image_url: imageUrl || null,
          video_url: videoUrl || null,
        }),
      });

      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.message || "Failed to submit problem.");
      }

      toast.success(editingTicket ? "Problem updated successfully." : "Problem submitted successfully.");
      // Reset form
      setProblemName("");
      setDescription("");
      resetFile("image");
      resetFile("video");

      if (editingTicket) {
        setTickets(prev => prev.map(t => t.id === editingTicket.id ? result.data : t));
        setEditingTicket(null);
      } else {
        if (result.data) {
          setTickets(prev => [result.data, ...prev]);
        } else {
          fetchTickets();
        }
      }
    } catch (err) {
      console.error("Submit support ticket error:", err);
      toast.error(err.message || "An error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8">
      {/* Main Form Container */}
      <div
        className="bg-white border border-slate-100 rounded-3xl p-8 shadow-[0_8px_30px_rgb(0,0,0,0.02)] animate-fade-in-up"
        style={{ animationFillMode: 'both', animationDelay: '0ms' }}
      >
        <div className="mb-8">
          <h2 className="text-xl font-bold text-slate-800 tracking-tight">
            {editingTicket ? "Edit Support Ticket" : "Submit a Problem"}
          </h2>
          <p className="text-slate-500 text-sm mt-1.5 leading-relaxed">
            {editingTicket
              ? "Update details about the issue you are facing."
              : "Please provide details about the issue you are facing. Our team will get back to you soon."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Problem Name */}
          <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-700">
              Problem Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="Enter problem name (e.g. Unable to transfer money)"
              value={problemName}
              onChange={(e) => setProblemName(e.target.value)}
              className="w-full h-12 px-4 rounded-xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 hover:border-slate-350 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-all outline-none text-sm font-medium"
            />
          </div>

          {/* Description */}
          <div className="space-y-2 relative">
            <label className="block text-sm font-bold text-slate-700">
              Description <span className="text-red-500">*</span>
            </label>
            <textarea
              required
              rows={5}
              placeholder="Describe your problem in detail..."
              value={description}
              onChange={(e) => {
                if (e.target.value.length <= 1000) {
                  setDescription(e.target.value);
                }
              }}
              className="w-full p-4 rounded-xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 hover:border-slate-350 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-all outline-none text-sm font-medium resize-none min-h-[140px]"
            />
            <div className="text-right text-[11px] font-bold text-slate-400">
              {description.length} / 1000
            </div>
          </div>

          {/* Image Upload */}
          <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-700">
              Upload Image <span className="text-slate-400 font-normal">(Optional)</span>
            </label>
            <p className="text-xs font-semibold text-slate-500">
              Upload screenshot or image related to the problem (JPG, PNG, WEBP - Max 4MB)
            </p>
            <div
              onClick={() => imageInputRef.current.click()}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, "image")}
              className={`border-2 border-dashed rounded-2xl p-7 flex flex-col items-center justify-center cursor-pointer transition-all duration-300 ${imageFile || imageUrl
                ? "border-slate-200 bg-slate-50/50"
                : "border-blue-200/80 bg-blue-50/5 hover:border-blue-400 hover:bg-blue-50/20"
                }`}
            >
              <input
                type="file"
                ref={imageInputRef}
                accept="image/*"
                onChange={(e) => handleFileChange(e, "image")}
                className="hidden"
              />

              {imageFile || imageUrl ? (
                <div className="flex items-center gap-4 w-full" onClick={(e) => e.stopPropagation()}>
                  {(imagePreview || imageUrl) && (
                    <img
                      src={imagePreview || imageUrl}
                      alt="Preview"
                      className="w-14 h-14 object-cover rounded-xl border border-slate-200 shadow-sm"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-700 truncate">
                      {imageFile ? imageFile.name : "Uploaded Image"}
                    </p>
                    {imageFile && (
                      <p className="text-xs text-slate-400 font-semibold">{(imageFile.size / 1024 / 1024).toFixed(2)} MB</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {uploadingImage ? (
                      <Loader2 className="animate-spin text-blue-600" size={20} />
                    ) : (
                      <button
                        type="button"
                        onClick={() => resetFile("image")}
                        className="text-slate-400 hover:text-red-500 transition-colors p-1"
                      >
                        <Trash2 size={18} />
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
                    <Upload size={22} />
                  </div>
                  <p className="text-sm font-bold text-slate-700">
                    Click to upload image <span className="text-slate-400 font-normal">or drag and drop</span>
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Video Upload */}
          <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-700">
              Upload Video <span className="text-slate-400 font-normal">(Optional)</span>
            </label>
            <p className="text-xs font-semibold text-slate-500">
              Upload a short video that shows the issue (MP4, WEBM, MOV, MKV - Max 20MB)
            </p>
            <div
              onClick={() => videoInputRef.current.click()}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, "video")}
              className={`border-2 border-dashed rounded-2xl p-7 flex flex-col items-center justify-center cursor-pointer transition-all duration-300 ${videoFile || videoUrl
                ? "border-slate-200 bg-slate-50/50"
                : "border-blue-200/80 bg-blue-50/5 hover:border-blue-400 hover:bg-blue-50/20"
                }`}
            >
              <input
                type="file"
                ref={videoInputRef}
                accept="video/*"
                onChange={(e) => handleFileChange(e, "video")}
                className="hidden"
              />

              {videoFile || videoUrl ? (
                <div className="flex items-center gap-4 w-full" onClick={(e) => e.stopPropagation()}>
                  <div className="w-14 h-14 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-500">
                    <Video size={24} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-700 truncate">
                      {videoFile ? videoFile.name : "Uploaded Video"}
                    </p>
                    {videoFile && (
                      <p className="text-xs text-slate-400 font-semibold">{(videoFile.size / 1024 / 1024).toFixed(2)} MB</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {uploadingVideo ? (
                      <Loader2 className="animate-spin text-blue-600" size={20} />
                    ) : (
                      <button
                        type="button"
                        onClick={() => resetFile("video")}
                        className="text-slate-400 hover:text-red-500 transition-colors p-1"
                      >
                        <Trash2 size={18} />
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
                    <Video size={22} />
                  </div>
                  <p className="text-sm font-bold text-slate-700">
                    Click to upload video <span className="text-slate-400 font-normal">or drag and drop</span>
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end items-center gap-3 pt-6 border-t border-slate-100">
            <button
              type="button"
              onClick={handleCancel}
              className="h-11 px-6 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-bold text-sm transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || uploadingImage || uploadingVideo}
              className="h-11 px-6 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm flex items-center gap-2 shadow-sm transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="animate-spin" size={16} /> Submitting...
                </>
              ) : (
                <>
                  <Send size={15} /> {editingTicket ? "Update Problem" : "Submit Problem"}
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Submitted Issues Table */}
      <div className="mt-12 bg-white border border-slate-100 rounded-3xl p-8 shadow-[0_8px_30px_rgb(0,0,0,0.02)] animate-fade-in-up">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-slate-800 tracking-tight">Your Submitted Issues</h2>
          <p className="text-slate-500 text-sm mt-1.5 leading-relaxed">
            Track the status of all support tickets you have submitted.
          </p>
        </div>

        {ticketsLoading ? (
          <div className="py-12 flex justify-center items-center">
            <Loader2 className="animate-spin text-blue-600" size={24} />
            <span className="ml-2.5 text-slate-500 text-sm font-semibold">Loading tickets...</span>
          </div>
        ) : tickets.length > 0 ? (() => {
          const itemsPerPage = 5;
          const totalPages = Math.ceil(tickets.length / itemsPerPage);
          const paginatedTickets = tickets.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

          return (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/50">
                    <th className="px-5 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Date</th>
                    <th className="px-5 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Problem Name</th>
                    <th className="px-5 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Description</th>
                    <th className="px-5 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Status</th>
                    <th className="px-5 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {paginatedTickets.map((ticket) => {
                    const hasImage = !!ticket.image_url;
                    const hasVideo = !!ticket.video_url;

                  // Status badge styling
                  let statusBg = "bg-blue-50 text-blue-700 border-blue-100";
                  if (ticket.status === "RESOLVED" || ticket.status === "COMPLETED") {
                    statusBg = "bg-emerald-50 text-emerald-700 border-emerald-100";
                  } else if (ticket.status === "IN_PROGRESS") {
                    statusBg = "bg-amber-50 text-amber-700 border-amber-100";
                  } else if (ticket.status === "CANCELLED") {
                    statusBg = "bg-rose-50 text-rose-700 border-rose-100";
                  }

                  return (
                    <tr key={ticket.id} className="hover:bg-slate-50/40 transition-colors">
                      <td className="px-5 py-4 whitespace-nowrap text-slate-500 font-semibold text-xs">
                        {ticket.created_at ? new Date(ticket.created_at).toLocaleDateString('en-GB', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric'
                        }) : "-"}
                      </td>
                      <td className="px-5 py-4">
                        <span className="font-bold text-slate-800 text-sm">{ticket.problem_name}</span>
                      </td>
                      <td className="px-5 py-4 max-w-[280px]">
                        <p className="text-slate-500 text-sm truncate" title={ticket.description}>
                          {ticket.description}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-center">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${statusBg}`}>
                          {ticket.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-center relative">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveMenuId(activeMenuId === ticket.id ? null : ticket.id);
                          }}
                          className="p-1.5 text-slate-400 hover:text-slate-650 hover:bg-slate-100 rounded-md transition-colors border border-transparent hover:border-slate-200"
                        >
                          <MoreVertical className="h-4 w-4" />
                        </button>

                        <AnimatePresence>
                          {activeMenuId === ticket.id && (
                            <>
                              <div className="fixed inset-0 z-50" onClick={() => setActiveMenuId(null)} />
                              <motion.div
                                initial={{ opacity: 0, y: 5 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 5 }}
                                transition={{ duration: 0.15 }}
                                className="absolute right-14 top-1/2 -translate-y-1/2 w-40 bg-white rounded-xl shadow-lg border border-slate-200 z-[60] py-1.5 overflow-hidden flex flex-col"
                              >
                                {ticket.status !== "IN_PROGRESS" && ticket.status !== "RESOLVED" && ticket.status !== "COMPLETED" && (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleEditClick(ticket);
                                    }}
                                    className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 font-semibold flex items-center gap-3 transition-colors cursor-pointer"
                                  >
                                    <Pencil className="h-4 w-4 text-slate-400" /> Edit
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteClick(ticket.id);
                                  }}
                                  className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 font-semibold flex items-center gap-3 transition-colors cursor-pointer"
                                >
                                  <Trash2 className="h-4 w-4 text-red-500" /> Delete
                                </button>
                              </motion.div>
                            </>
                          )}
                        </AnimatePresence>
                      </td>
                    </tr>
                  );
                  })}
                </tbody>
              </table>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between bg-white mt-4">
                  <span className="text-sm text-slate-500 font-semibold">
                    Showing <span className="font-bold text-slate-900">{(currentPage - 1) * itemsPerPage + 1}</span> to <span className="font-bold text-slate-900">{Math.min(currentPage * itemsPerPage, tickets.length)}</span> of <span className="font-bold text-slate-900">{tickets.length}</span> issues
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                      className="p-1.5 rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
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
                            type="button"
                            key={item}
                            onClick={() => setCurrentPage(item)}
                            className={`h-8 w-8 rounded-md text-sm font-bold transition-colors cursor-pointer ${currentPage === item ? 'bg-blue-600 text-white border-blue-600' : 'border border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                          >
                            {item}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                      className="p-1.5 rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })() : (
          <div className="py-12 text-center text-slate-500 bg-slate-50/30 rounded-2xl border border-slate-100">
            <AlertCircle className="mx-auto text-slate-400 mb-2" size={32} />
            <p className="text-sm font-semibold text-slate-700">No support tickets found</p>
            <p className="text-xs text-slate-400 mt-1">You haven't submitted any problems yet.</p>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deletingTicketId && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6">
              <h3 className="font-bold text-slate-900 text-[22px] mb-2 leading-tight">Delete support ticket?</h3>
              <p className="text-[15px] text-slate-500 leading-relaxed">
                Are you sure you want to delete this issue? This action cannot be undone.
              </p>
            </div>
            <div className="p-5 border-t border-slate-50 bg-white flex justify-end gap-3">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeletingTicketId(null)}
                className="px-6 py-2.5 border border-slate-200 bg-white text-slate-700 font-bold text-[15px] rounded-xl hover:bg-slate-50 transition-colors shadow-sm disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                autoFocus
                disabled={isDeleting}
                onClick={confirmDelete}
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
