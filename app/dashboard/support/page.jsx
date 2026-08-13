"use client";

import React, { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Upload,
  Video,
  Send,
  Loader2,
  CheckCircle2,
  Trash2,
  AlertCircle
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { uploadFile } from "@/lib/upload";

export default function SupportPage() {
  const router = useRouter();
  const [problemName, setProblemName] = useState("");
  const [description, setDescription] = useState("");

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
    router.back();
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
      const res = await apiFetch("/support", {
        method: "POST",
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

      toast.success("Problem submitted successfully.");
      // Reset form
      setProblemName("");
      setDescription("");
      resetFile("image");
      resetFile("video");
    } catch (err) {
      console.error("Submit support ticket error:", err);
      toast.error(err.message || "An error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-8">
      {/* Header Section */}
      <div className="mb-8 text-left">
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Support</h1>
        <p className="text-slate-500 text-sm mt-1.5 font-medium">Raise a problem or report an issue</p>
      </div>

      {/* Main Form Container */}
      <div 
        className="bg-white border border-slate-100 rounded-3xl p-8 shadow-[0_8px_30px_rgb(0,0,0,0.02)] animate-fade-in-up"
        style={{ animationFillMode: 'both', animationDelay: '0ms' }}
      >
        <div className="mb-8">
          <h2 className="text-xl font-bold text-slate-800 tracking-tight">Submit a Problem</h2>
          <p className="text-slate-500 text-sm mt-1.5 leading-relaxed">
            Please provide details about the issue you are facing. Our team will get back to you soon.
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
              className={`border-2 border-dashed rounded-2xl p-7 flex flex-col items-center justify-center cursor-pointer transition-all duration-300 ${imageFile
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

              {imageFile ? (
                <div className="flex items-center gap-4 w-full" onClick={(e) => e.stopPropagation()}>
                  {imagePreview && (
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-14 h-14 object-cover rounded-xl border border-slate-200 shadow-sm"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-700 truncate">{imageFile.name}</p>
                    <p className="text-xs text-slate-400 font-semibold">{(imageFile.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {uploadingImage ? (
                      <Loader2 className="animate-spin text-blue-600" size={20} />
                    ) : imageUrl ? (
                      <CheckCircle2 className="text-emerald-600" size={20} />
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
              className={`border-2 border-dashed rounded-2xl p-7 flex flex-col items-center justify-center cursor-pointer transition-all duration-300 ${videoFile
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

              {videoFile ? (
                <div className="flex items-center gap-4 w-full" onClick={(e) => e.stopPropagation()}>
                  <div className="w-14 h-14 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-500">
                    <Video size={24} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-700 truncate">{videoFile.name}</p>
                    <p className="text-xs text-slate-400 font-semibold">{(videoFile.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {uploadingVideo ? (
                      <Loader2 className="animate-spin text-blue-600" size={20} />
                    ) : videoUrl ? (
                      <CheckCircle2 className="text-emerald-600" size={20} />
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
                  <Send size={15} /> Submit Problem
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
