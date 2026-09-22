"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Sparkles,
  Download,
  Share2,
  Calendar as CalendarIcon,
  Check,
  RefreshCw,
  Copy,
  Sliders,
  Image as ImageIcon,
  Eye,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  History,
  CheckCircle2,
  Key,
  Search,
  Plus,
  Maximize2,
  Upload,
  User,
  Building,
  Phone,
  MapPin,
  Trash2,
  Zap,
  ChevronDown,
  Save,
  Settings2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { apiFetch } from "@/lib/api";
import { uploadFile } from "@/lib/upload";
import { toast } from "sonner";

/**
 * Reusable elegant dropdown select component with icons, subtitles, and click-outside handling
 */
function NiceSelect({
  value,
  onChange,
  options = [],
  placeholder = "Select option...",
  icon: Icon,
  className = "",
  size = "md",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedOption = options.find((opt) => String(opt.value) === String(value));

  const sizeClasses =
    size === "sm"
      ? "min-h-[36px] px-2.5 py-1.5 text-xs"
      : "min-h-[42px] px-3.5 py-2 text-xs sm:text-sm";

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full ${sizeClasses} bg-white rounded-xl border font-medium transition-all flex items-center justify-between gap-2 shadow-2xs text-left cursor-pointer ${
          isOpen
            ? "border-indigo-500 ring-2 ring-indigo-500/20 shadow-xs"
            : "border-gray-300 hover:border-gray-400 hover:bg-slate-50/60 text-gray-800"
        }`}
      >
        <div className="flex items-center gap-2 truncate min-w-0">
          {Icon && <Icon className="w-3.5 h-3.5 text-indigo-600 shrink-0" />}
          {selectedOption?.icon && <span className="shrink-0 text-base">{selectedOption.icon}</span>}
          <div className="truncate">
            <span className="truncate block font-semibold text-gray-900">
              {selectedOption ? selectedOption.label : placeholder}
            </span>
            {selectedOption?.subtitle && (
              <span className="text-[11px] text-gray-400 block truncate font-normal leading-tight">
                {selectedOption.subtitle}
              </span>
            )}
          </div>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-gray-400 shrink-0 transition-transform duration-200 ${
            isOpen ? "rotate-180 text-indigo-600" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className="absolute z-50 left-0 right-0 mt-1.5 bg-white border border-gray-200 rounded-2xl shadow-xl overflow-hidden animate-in fade-in-0 zoom-in-95 duration-100 max-h-64 overflow-y-auto p-1.5">
          {options.length === 0 ? (
            <div className="p-3 text-center text-xs text-gray-400">No options available</div>
          ) : (
            options.map((opt) => {
              const isSelected = String(opt.value) === String(value);
              return (
                <div
                  key={opt.value}
                  onClick={() => {
                    onChange(opt.value);
                    setIsOpen(false);
                  }}
                  className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs sm:text-sm cursor-pointer transition-colors ${
                    isSelected
                      ? "bg-indigo-50 text-indigo-950 font-semibold"
                      : "text-gray-700 hover:bg-slate-50 hover:text-gray-900"
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate min-w-0">
                    {opt.icon && <span className="shrink-0 text-base">{opt.icon}</span>}
                    <div className="truncate">
                      <span className="block truncate">{opt.label}</span>
                      {opt.subtitle && (
                        <span className="text-[11px] text-gray-400 block truncate font-normal">
                          {opt.subtitle}
                        </span>
                      )}
                    </div>
                  </div>
                  {isSelected && <Check className="w-4 h-4 text-indigo-600 shrink-0" />}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const AVAILABLE_YEARS = [2025, 2026, 2027, 2028, 2029, 2030];

export default function FestivalPosterStudio() {
  const [activeTab, setActiveTab] = useState("gallery"); // "gallery" | "calendar" | "config" | "credits"

  // Data states
  const [upcomingHolidays, setUpcomingHolidays] = useState([]);
  const [selectedHoliday, setSelectedHoliday] = useState(null);
  const [branches, setBranches] = useState([]);
  const [selectedBranchId, setSelectedBranchId] = useState("");
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState("");

  const [loadingUpcoming, setLoadingUpcoming] = useState(true);
  const [generatingArt, setGeneratingArt] = useState(false);
  const [contextLoading, setContextLoading] = useState(false);

  // Poster context & artwork
  const [posterContext, setPosterContext] = useState(null);
  const [artworkUrl, setArtworkUrl] = useState("");
  const [customGreeting, setCustomGreeting] = useState("");
  const [customPrompt, setCustomPrompt] = useState("");

  // Doctor & Clinic uploaded assets
  const [doctorPhotoUrl, setDoctorPhotoUrl] = useState("");
  const [clinicLogoUrl, setClinicLogoUrl] = useState("");
  const [savingSettings, setSavingSettings] = useState(false);
  const [uploadingDocPhoto, setUploadingDocPhoto] = useState(false);
  const [uploadingClinicLogo, setUploadingClinicLogo] = useState(false);

  // Gallery search filter & modal preview
  const [galleryFilter, setGalleryFilter] = useState("");
  const [previewPoster, setPreviewPoster] = useState(null);

  // Categorized display toggles
  const [displayOptions, setDisplayOptions] = useState({
    // Organization
    showOrganizationLogo: true,
    showOrganizationName: true,
    showClinicName: true,
    showBranchName: false,
    showTagline: false,
    // Doctor
    showDoctorPhoto: true,
    showDoctor: true,
    showQualification: true,
    showSpecialization: true,
    showRegistrationNumber: false,
    showExperience: false,
    // Contact & Location
    showMobile: true,
    showWhatsapp: true,
    showEmail: false,
    showWebsite: false,
    showAddress: true,
    // Festival & Services
    showGreeting: true,
    showDate: true,
    showServices: false,
  });

  // Custom text overrides
  const [systemOverrides, setSystemOverrides] = useState({
    customTagline: "Advanced Dental Care & Multi-Speciality Clinic",
    customMobile: "",
    customWhatsapp: "",
    customAddress: "",
    customServices: "Root Canal Treatment, Dental Implants, Braces & Aligners, Teeth Whitening",
  });

  // Calendar view state (defaulting to 2026 for rich Indian festival dataset)
  const [calendarYear, setCalendarYear] = useState(2026);
  const [calendarMonth, setCalendarMonth] = useState(2); // 0-indexed: March (Holi, Dhuleti, Eid, Ram Navami)

  // Real generated posters history (fetched from API & persisted locally)
  const [generatedGallery, setGeneratedGallery] = useState([]);
  const [loadingGallery, setLoadingGallery] = useState(true);

  // Quota & Credits state (prominently highlighted)
  const [credits, setCredits] = useState({
    totalMonthly: 25,
    usedThisMonth: 8,
  });

  // Audit Log history
  const [auditLog, setAuditLog] = useState([
    {
      id: "log-1",
      festival: "Makar Sankranti",
      icon: "🪁",
      date: "2026-01-14",
      timestamp: "2026-01-10 09:30 AM",
      status: "Completed",
      doctor: "Dr. Dental Specialist",
    },
    {
      id: "log-2",
      festival: "Republic Day",
      icon: "🇮🇳",
      date: "2026-01-26",
      timestamp: "2026-01-22 03:15 PM",
      status: "Completed",
      doctor: "Dr. Dental Specialist",
    },
  ]);

  const canvasRef = useRef(null);

  // Load persisted config, assets, and fetch real generated posters from API
  useEffect(() => {
    try {
      const savedToggles = localStorage.getItem("festival_poster_toggles");
      if (savedToggles) setDisplayOptions(JSON.parse(savedToggles));

      const savedOverrides = localStorage.getItem("festival_poster_overrides");
      if (savedOverrides) setSystemOverrides(JSON.parse(savedOverrides));

      // Clean local storage of any previous static dummy posters (id 101-104)
      const savedGallery = localStorage.getItem("festival_poster_gallery");
      let initialClean = [];
      if (savedGallery) {
        const parsed = JSON.parse(savedGallery);
        if (Array.isArray(parsed)) {
          initialClean = parsed.filter(
            (p) =>
              p.id !== 101 &&
              p.id !== 102 &&
              p.id !== 103 &&
              p.id !== 104 &&
              !p.artworkUrl?.includes("photo-1616428236109") &&
              !p.artworkUrl?.includes("photo-1596727147705") &&
              !p.artworkUrl?.includes("photo-1574895697207") &&
              !p.artworkUrl?.includes("photo-1532375810709")
          );
          setGeneratedGallery(initialClean);
          localStorage.setItem("festival_poster_gallery", JSON.stringify(initialClean));
        }
      }

      const savedDocPhoto = localStorage.getItem("festival_poster_doc_photo");
      if (savedDocPhoto) setDoctorPhotoUrl(savedDocPhoto);

      const savedLogo = localStorage.getItem("festival_poster_clinic_logo");
      if (savedLogo) setClinicLogoUrl(savedLogo);

      const savedLogs = localStorage.getItem("festival_poster_audit_log");
      if (savedLogs) setAuditLog(JSON.parse(savedLogs));
    } catch (e) {
      console.warn("Could not load stored poster preferences:", e);
    }
  }, []);

  // Fetch persistent studio configurations and branding from database
  useEffect(() => {
    async function loadDbSettings() {
      try {
        const query = selectedBranchId ? `?branch_id=${selectedBranchId}` : "";
        const res = await apiFetch(`/festival-posters/settings${query}`);
        if (res.ok) {
          const json = await res.json();
          const dbSettings = json.data;
          if (dbSettings) {
            if (dbSettings.doctor_photo_url) {
              setDoctorPhotoUrl(dbSettings.doctor_photo_url);
            }
            if (dbSettings.clinic_logo_url) {
              setClinicLogoUrl(dbSettings.clinic_logo_url);
            }
            if (dbSettings.custom_greeting) {
              setCustomGreeting(dbSettings.custom_greeting);
            }
            if (dbSettings.doctor_id) {
              setSelectedDoctorId(dbSettings.doctor_id);
            }
            if (dbSettings.display_options && typeof dbSettings.display_options === "object") {
              setDisplayOptions((prev) => ({ ...prev, ...dbSettings.display_options }));
            }
            if (dbSettings.system_overrides && typeof dbSettings.system_overrides === "object") {
              setSystemOverrides((prev) => ({ ...prev, ...dbSettings.system_overrides }));
            }
          }
        }
      } catch (err) {
        console.warn("Could not load DB poster settings, using local preferences:", err);
      }
    }
    loadDbSettings();
  }, [selectedBranchId]);

  // Fetch official API-generated posters from backend
  useEffect(() => {
    async function loadApiGallery() {
      try {
        setLoadingGallery(true);
        const res = await apiFetch("/festival-posters/gallery");
        if (res.ok) {
          const json = await res.json();
          const apiList = Array.isArray(json.data) ? json.data : [];
          if (apiList.length > 0) {
            setGeneratedGallery((prev) => {
              const map = new Map();
              // First put API posters
              apiList.forEach((item) => map.set(String(item.id), item));
              // Then retain any locally generated posters that are clean
              prev.forEach((item) => {
                if (item.id !== 101 && item.id !== 102 && item.id !== 103 && item.id !== 104) {
                  map.set(String(item.id), item);
                }
              });
              const merged = Array.from(map.values());
              try {
                localStorage.setItem("festival_poster_gallery", JSON.stringify(merged.slice(0, 50)));
              } catch (e) {}
              return merged;
            });
          }
        }
      } catch (err) {
        console.warn("Could not load gallery from API:", err);
      } finally {
        setLoadingGallery(false);
      }
    }
    loadApiGallery();
  }, []);

  // 1. Fetch initial holidays for the calendar year, plus branches & doctors
  useEffect(() => {
    async function loadYearHolidays() {
      try {
        setLoadingUpcoming(true);
        const res = await apiFetch(`/festival-posters/upcoming?year=${calendarYear}`);
        if (res.ok) {
          const data = await res.json();
          const list = data.data || [];
          setUpcomingHolidays(list);
          if (list.length > 0 && !selectedHoliday) {
            const monthPrefix = `${calendarYear}-${String(calendarMonth + 1).padStart(2, "0")}`;
            const matchInMonth = list.find((h) => h.date.startsWith(monthPrefix));
            setSelectedHoliday(matchInMonth || list[0]);
          }
        }
      } catch (err) {
        console.error("Error loading festival holidays:", err);
      } finally {
        setLoadingUpcoming(false);
      }
    }

    loadYearHolidays();
  }, [calendarYear]);

  // 2. Fetch Branches & Doctors
  useEffect(() => {
    async function loadEntities() {
      try {
        // Fetch Branches
        const bRes = await apiFetch("/branches");
        if (bRes.ok) {
          const bData = await bRes.json();
          const bList = bData.data || bData || [];
          setBranches(bList);
          const savedBranch = localStorage.getItem("festival_poster_branch_id");
          if (savedBranch && bList.some((b) => b.id === savedBranch)) {
            setSelectedBranchId(savedBranch);
          } else if (bList.length > 0) {
            setSelectedBranchId(bList[0].id);
          }
        }

        // Fetch Doctors from /staff?role=DOCTOR
        let docList = [];
        try {
          const dRes = await apiFetch("/staff?role=DOCTOR&is_active=true");
          if (dRes.ok) {
            const dData = await dRes.json();
            docList = dData.data || dData.records || [];
          }
        } catch (e) {
          console.warn("Could not load /staff?role=DOCTOR:", e);
        }

        // If no doctors found with role=DOCTOR, try general /staff
        if (!docList || docList.length === 0) {
          try {
            const allStaffRes = await apiFetch("/staff");
            if (allStaffRes.ok) {
              const allStaffData = await allStaffRes.json();
              const allRecords = allStaffData.data || allStaffData.records || [];
              docList = allRecords.filter(
                (s) => s.role === "DOCTOR" || s.role === "OWNER" || s.role === "BRANCH_ADMIN"
              );
              if (docList.length === 0 && allRecords.length > 0) {
                docList = allRecords;
              }
            }
          } catch (e) {}
        }

        // Guaranteed fallback if database is empty/fresh
        if (!docList || docList.length === 0) {
          docList = [
            {
              id: "doc-principal-1",
              first_name: "Parth",
              last_name: "Vaghela",
              qualification: "BDS, MDS",
              specialization: "Dental Surgeon & Implantologist",
              role: "DOCTOR",
            },
          ];
        }

        setDoctors(docList);
        const savedDoc = localStorage.getItem("festival_poster_doctor_id");
        if (savedDoc && docList.some((d) => d.id === savedDoc)) {
          setSelectedDoctorId(savedDoc);
        } else if (docList.length > 0) {
          setSelectedDoctorId(docList[0].id);
        }
      } catch (err) {
        console.error("Error loading branches/doctors:", err);
      }
    }

    loadEntities();
  }, []);

  // 3. Fetch runtime context when selected holiday, branch or doctor changes
  useEffect(() => {
    async function loadContext() {
      if (!selectedHoliday) return;
      try {
        setContextLoading(true);
        const params = new URLSearchParams();
        if (selectedHoliday.date) params.append("date", selectedHoliday.date);
        if (selectedHoliday.id) params.append("holiday_id", selectedHoliday.id);
        if (selectedBranchId) params.append("branch_id", selectedBranchId);
        if (selectedDoctorId) params.append("doctor_id", selectedDoctorId);

        const res = await apiFetch(`/festival-posters/context?${params.toString()}`);
        if (res.ok) {
          const data = await res.json();
          const ctx = data.data;

          // Enrich context with active doctor metadata from frontend list
          const activeDoc = doctors.find((d) => d.id === selectedDoctorId);
          if (activeDoc) {
            const rawName =
              activeDoc.name ||
              `${activeDoc.first_name || ""} ${activeDoc.last_name || ""}`.trim() ||
              "Dental Specialist";
            const docFullName = rawName.startsWith("Dr.") ? rawName : `Dr. ${rawName}`;
            ctx.doctor = {
              ...ctx.doctor,
              name: docFullName,
              qualification:
                activeDoc.qualification || ctx.doctor?.qualification || "BDS, MDS",
              specialization:
                activeDoc.specialization ||
                activeDoc.doctor_profile?.specialization ||
                ctx.doctor?.specialization ||
                "Dental Surgeon & Implantologist",
            };
          }

          setPosterContext(ctx);
          setCustomGreeting(
            ctx?.event?.greeting || selectedHoliday.template?.greeting || ""
          );

          if (!artworkUrl) {
            const fallbackArt = getCuratedVisual(ctx.event?.name);
            setArtworkUrl(fallbackArt);
          }
        }
      } catch (err) {
        console.error("Failed to load poster context:", err);
      } finally {
        setContextLoading(false);
      }
    }

    loadContext();
  }, [selectedHoliday, selectedBranchId, selectedDoctorId, doctors]);

  // Save Settings to persist defaults in Database & LocalStorage
  const handleSaveSettings = async () => {
    try {
      setSavingSettings(true);
      // 1. Instant local cache persistence
      localStorage.setItem("festival_poster_toggles", JSON.stringify(displayOptions));
      localStorage.setItem("festival_poster_overrides", JSON.stringify(systemOverrides));
      if (selectedBranchId) localStorage.setItem("festival_poster_branch_id", selectedBranchId);
      if (selectedDoctorId) localStorage.setItem("festival_poster_doctor_id", selectedDoctorId);
      if (customGreeting) localStorage.setItem("festival_poster_custom_greeting", customGreeting);
      if (doctorPhotoUrl) localStorage.setItem("festival_poster_doc_photo", doctorPhotoUrl);
      if (clinicLogoUrl) localStorage.setItem("festival_poster_clinic_logo", clinicLogoUrl);

      // 2. Persist to PostgreSQL Database
      const selectedDocObj = doctors.find((d) => d.id === selectedDoctorId);
      const computedDocName =
        systemOverrides.doctorName ||
        (selectedDocObj
          ? (selectedDocObj.name || `${selectedDocObj.first_name || ""} ${selectedDocObj.last_name || ""}`.trim())
          : "") ||
        posterContext?.doctor?.name ||
        "Dr. Dental Specialist";
      const finalDocName = computedDocName.toLowerCase().startsWith("dr")
        ? computedDocName
        : `Dr. ${computedDocName}`;

      const res = await apiFetch("/festival-posters/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          branch_id: selectedBranchId || undefined,
          doctor_id: selectedDoctorId || undefined,
          doctor_name: finalDocName,
          doctor_photo_url: doctorPhotoUrl || undefined,
          clinic_logo_url: clinicLogoUrl || undefined,
          custom_greeting: customGreeting || undefined,
          display_options: displayOptions,
          system_overrides: {
            ...systemOverrides,
            doctorName: finalDocName,
          },
        }),
      });

      if (res.ok) {
        const json = await res.json();
        const savedData = json.data;
        if (savedData?.doctor_photo_url) {
          setDoctorPhotoUrl(savedData.doctor_photo_url);
          try {
            localStorage.setItem("festival_poster_doc_photo", savedData.doctor_photo_url);
          } catch (e) {}
        }
        if (savedData?.clinic_logo_url) {
          setClinicLogoUrl(savedData.clinic_logo_url);
          try {
            localStorage.setItem("festival_poster_clinic_logo", savedData.clinic_logo_url);
          } catch (e) {}
        }
        if (savedData?.doctor_name) {
          setSystemOverrides((prev) => ({ ...prev, doctorName: savedData.doctor_name }));
        }

        toast.success("Studio settings saved to database successfully!", {
          description: `Doctor: ${savedData?.doctor_name || finalDocName}. All photos and clinic assets are permanently stored in Cloudinary & Database.`,
        });
      } else {
        toast.success("Settings saved locally!");
      }
    } catch (err) {
      console.error("Error saving settings:", err);
      toast.error("Failed to save settings to server.");
    } finally {
      setSavingSettings(false);
    }
  };

  function getCuratedVisual(name = "") {
    const clean = name.toLowerCase();
    if (clean.includes("krishna") || clean.includes("janmashtami")) {
      return "https://images.unsplash.com/photo-1596727147705-61a532a659bd?q=80&w=1080&auto=format&fit=crop";
    }
    if (clean.includes("diwali") || clean.includes("deepavali") || clean.includes("dhanteras") || clean.includes("kali")) {
      return "https://images.unsplash.com/photo-1574895697207-e0708f51278b?q=80&w=1080&auto=format&fit=crop";
    }
    if (clean.includes("holi") || clean.includes("dhuleti")) {
      return "https://images.unsplash.com/photo-1616428236109-17d59858348d?q=80&w=1080&auto=format&fit=crop";
    }
    if (clean.includes("ganesh")) {
      return "https://images.unsplash.com/photo-1567591370504-20922880b91e?q=80&w=1080&auto=format&fit=crop";
    }
    if (clean.includes("shivratri")) {
      return "https://images.unsplash.com/photo-1616046229478-9901c5536a45?q=80&w=1080&auto=format&fit=crop";
    }
    if (clean.includes("eid") || clean.includes("bakrid") || clean.includes("muharram")) {
      return "https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?q=80&w=1080&auto=format&fit=crop";
    }
    if (clean.includes("independence") || clean.includes("republic")) {
      return "https://images.unsplash.com/photo-1532375810709-75b1da00537c?q=80&w=1080&auto=format&fit=crop";
    }
    if (clean.includes("raksha") || clean.includes("rakhi")) {
      return "https://images.unsplash.com/photo-1629853488805-4c07921a9c24?q=80&w=1080&auto=format&fit=crop";
    }
    if (clean.includes("christmas")) {
      return "https://images.unsplash.com/photo-1543258103-a62bdc069871?q=80&w=1080&auto=format&fit=crop";
    }
    return "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=1080&auto=format&fit=crop";
  }

  // Handle Photo Uploads with Cloud Storage & Persistent URLs
  const handleDoctorPhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      toast.error("Doctor photo must be under 8MB");
      return;
    }

    try {
      setUploadingDocPhoto(true);
      toast.info("Uploading doctor photo to Cloudinary...", { duration: 2500 });
      // 1. Direct Cloudinary upload
      const uploaded = await uploadFile(file);
      if (uploaded?.url) {
        setDoctorPhotoUrl(uploaded.url);
        try {
          localStorage.setItem("festival_poster_doc_photo", uploaded.url);
        } catch (err) {}
        toast.success("Doctor photo uploaded to Cloudinary successfully!");
        return;
      }
    } catch (err) {
      console.warn("Direct Cloudinary upload failed, trying server upload:", err);
      // 2. Server upload fallback
      try {
        const formData = new FormData();
        formData.append("file", file);
        const res = await apiFetch("/upload/file", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();
        const uploadedUrl = data?.data?.url || data?.url;
        if (uploadedUrl) {
          setDoctorPhotoUrl(uploadedUrl);
          try {
            localStorage.setItem("festival_poster_doc_photo", uploadedUrl);
          } catch (e) {}
          toast.success("Doctor photo uploaded to Cloudinary successfully!");
          return;
        }
      } catch (e2) {
        console.warn("Server upload also failed:", e2);
      }
      toast.error("Could not upload photo to Cloudinary. Please try again.");
    } finally {
      setUploadingDocPhoto(false);
    }
  };

  const handleClinicLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      toast.error("Clinic logo must be under 8MB");
      return;
    }

    try {
      setUploadingClinicLogo(true);
      toast.info("Uploading clinic logo to Cloudinary...", { duration: 2500 });
      // 1. Direct Cloudinary upload
      const uploaded = await uploadFile(file);
      if (uploaded?.url) {
        setClinicLogoUrl(uploaded.url);
        try {
          localStorage.setItem("festival_poster_clinic_logo", uploaded.url);
        } catch (err) {}
        toast.success("Clinic logo uploaded to Cloudinary successfully!");
        return;
      }
    } catch (err) {
      console.warn("Direct Cloudinary upload failed, trying server upload:", err);
      // 2. Server upload fallback
      try {
        const formData = new FormData();
        formData.append("file", file);
        const res = await apiFetch("/upload/file", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();
        const uploadedUrl = data?.data?.url || data?.url;
        if (uploadedUrl) {
          setClinicLogoUrl(uploadedUrl);
          try {
            localStorage.setItem("festival_poster_clinic_logo", uploadedUrl);
          } catch (e) {}
          toast.success("Clinic logo uploaded to Cloudinary successfully!");
          return;
        }
      } catch (e2) {
        console.warn("Server upload also failed:", e2);
      }
      toast.error("Could not upload clinic logo to Cloudinary. Please try again.");
    } finally {
      setUploadingClinicLogo(false);
    }
  };

  // Toggle helper
  const handleToggle = (key) => {
    setDisplayOptions((prev) => {
      const updated = { ...prev, [key]: !prev[key] };
      try {
        localStorage.setItem("festival_poster_toggles", JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
  };

  // Bulk select or deselect category fields
  const selectCategoryFields = (keys, value) => {
    setDisplayOptions((prev) => {
      const updated = { ...prev };
      keys.forEach((k) => {
        updated[k] = value;
      });
      try {
        localStorage.setItem("festival_poster_toggles", JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
  };

  // Helper to load images reliably
  const loadImageAsync = (src) =>
    new Promise((resolve) => {
      if (!src) return resolve(null);
      const img = new window.Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });

  // Offscreen compositor to export a fully branded poster
  async function compositePosterImage(bgSourceUrl) {
    if (!posterContext) return bgSourceUrl;
    try {
      const offscreen = document.createElement("canvas");
      const width = 1080;
      const height = 1350;
      offscreen.width = width;
      offscreen.height = height;
      const ctx = offscreen.getContext("2d");

      const [bgImg, docImg, logoImg] = await Promise.all([
        loadImageAsync(bgSourceUrl || getCuratedVisual(posterContext.event?.name)),
        loadImageAsync(doctorPhotoUrl),
        loadImageAsync(clinicLogoUrl),
      ]);

      if (bgImg) {
        drawPoster(ctx, bgImg, docImg, logoImg, width, height);
      } else {
        drawFallbackGradient(ctx, width, height);
        drawBrandingLayer(ctx, docImg, logoImg, width, height);
      }

      return offscreen.toDataURL("image/png");
    } catch (err) {
      console.warn("Could not export offscreen canvas, falling back to background URL:", err);
      return bgSourceUrl;
    }
  }

  // 4. Generate artwork and save to Gallery
  async function handleGeneratePoster() {
    if (!selectedHoliday) {
      toast.error("Please select a festival holiday first.");
      return;
    }
    try {
      setGeneratingArt(true);
      toast.info("Composing and generating personalized festival poster...", { duration: 4000 });

      const res = await apiFetch("/festival-posters/generate-art", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: selectedHoliday.date,
          holiday_id: selectedHoliday.id,
          branch_id: selectedBranchId,
          doctor_id: selectedDoctorId,
          custom_greeting: customGreeting,
          custom_prompt_additions: customPrompt || "",
          display_options: displayOptions,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const payload = data.data;
        if (payload?.artworkUrl) {
          setArtworkUrl(payload.artworkUrl);

          // Composite the full branded poster with uploaded doctor photo & clinic logo
          const compositeUrl = await compositePosterImage(payload.artworkUrl);

          const newPost = {
            id: Date.now(),
            name: selectedHoliday.name,
            date: selectedHoliday.date,
            icon: selectedHoliday.icon || "✨",
            artworkUrl: compositeUrl,
            doctorName: posterContext?.doctor?.name || "Dr. Dental Specialist",
            createdAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          };

          // Save to local gallery and persist
          setGeneratedGallery((prev) => {
            const updated = [newPost, ...prev];
            try {
              localStorage.setItem("festival_poster_gallery", JSON.stringify(updated.slice(0, 50)));
            } catch (e) {}
            return updated;
          });

          // Also save to backend API gallery storage (Cloudinary & PostgreSQL)
          apiFetch("/festival-posters/save", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(newPost),
          })
            .then(async (saveRes) => {
              if (saveRes.ok) {
                const saveJson = await saveRes.json();
                const savedPoster = saveJson.data;
                if (savedPoster?.artworkUrl && savedPoster.artworkUrl !== newPost.artworkUrl) {
                  // Replace base64 artwork with permanent Cloudinary HTTPS URL
                  setGeneratedGallery((prev) => {
                    const mapped = prev.map((p) =>
                      p.id === newPost.id ? { ...p, artworkUrl: savedPoster.artworkUrl } : p
                    );
                    try {
                      localStorage.setItem("festival_poster_gallery", JSON.stringify(mapped.slice(0, 50)));
                    } catch (e) {}
                    return mapped;
                  });
                }
              }
            })
            .catch((e) => console.warn("Could not save to API gallery:", e));

          // Add to Audit Log
          const newLog = {
            id: `log-${Date.now()}`,
            festival: selectedHoliday.name,
            icon: selectedHoliday.icon || "✨",
            date: selectedHoliday.date,
            timestamp: new Date().toLocaleString([], {
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            }),
            status: "Completed",
            doctor: posterContext?.doctor?.name || "Dr. Dental Specialist",
          };

          setAuditLog((prev) => {
            const updatedLogs = [newLog, ...prev];
            try {
              localStorage.setItem("festival_poster_audit_log", JSON.stringify(updatedLogs.slice(0, 25)));
            } catch (e) {}
            return updatedLogs;
          });

          setCredits((prev) => ({ ...prev, usedThisMonth: prev.usedThisMonth + 1 }));

          toast.success("Festival poster generated and saved to your Poster Gallery!");
          setActiveTab("gallery");
        }
      } else {
        toast.error("Poster generation failed. Please try again.");
      }
    } catch (err) {
      console.error("Poster generation error:", err);
      toast.error("Failed to generate poster. Please check your network.");
    } finally {
      setGeneratingArt(false);
    }
  }

  // 5. Background HTML5 Canvas compositor (used for Downloads & WhatsApp)
  useEffect(() => {
    if (!canvasRef.current || !posterContext) return;

    let cancelled = false;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const width = 1080;
    const height = 1350;

    canvas.width = width;
    canvas.height = height;

    Promise.all([
      loadImageAsync(artworkUrl || getCuratedVisual(posterContext.event?.name)),
      loadImageAsync(doctorPhotoUrl),
      loadImageAsync(clinicLogoUrl),
    ]).then(([bgImg, docImg, logoImg]) => {
      if (cancelled) return;
      if (bgImg) {
        drawPoster(ctx, bgImg, docImg, logoImg, width, height);
      } else {
        drawFallbackGradient(ctx, width, height);
        drawBrandingLayer(ctx, docImg, logoImg, width, height);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [posterContext, artworkUrl, displayOptions, customGreeting, systemOverrides, doctorPhotoUrl, clinicLogoUrl]);

  function drawPoster(ctx, bgImg, docImg, logoImg, width, height) {
    const imgAspect = bgImg.width / bgImg.height;
    const canvasAspect = width / height;
    let renderW, renderH, renderX, renderY;

    if (imgAspect > canvasAspect) {
      renderH = height;
      renderW = height * imgAspect;
      renderX = (width - renderW) / 2;
      renderY = 0;
    } else {
      renderW = width;
      renderH = width / imgAspect;
      renderX = 0;
      renderY = (height - renderH) / 2;
    }
    ctx.drawImage(bgImg, renderX, renderY, renderW, renderH);

    // Top darkening for header visibility
    const topGradient = ctx.createLinearGradient(0, 0, 0, 260);
    topGradient.addColorStop(0, "rgba(10, 15, 30, 0.88)");
    topGradient.addColorStop(0.7, "rgba(10, 15, 30, 0.45)");
    topGradient.addColorStop(1, "rgba(10, 15, 30, 0)");
    ctx.fillStyle = topGradient;
    ctx.fillRect(0, 0, width, 260);

    // AI dynamic footer darkening
    const footerH = 270;
    const bottomGradient = ctx.createLinearGradient(0, height - footerH - 120, 0, height);
    bottomGradient.addColorStop(0, "rgba(7, 11, 22, 0)");
    bottomGradient.addColorStop(0.35, "rgba(7, 11, 22, 0.82)");
    bottomGradient.addColorStop(1, "rgba(7, 11, 22, 0.98)");
    ctx.fillStyle = bottomGradient;
    ctx.fillRect(0, height - footerH - 120, width, footerH + 120);

    drawBrandingLayer(ctx, docImg, logoImg, width, height);
  }

  function drawFallbackGradient(ctx, width, height) {
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, "#0f172a");
    gradient.addColorStop(0.5, "#1e1b4b");
    gradient.addColorStop(1, "#311042");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  }

  function drawBrandingLayer(ctx, docImg, logoImg, width, height) {
    const event = posterContext.event;
    const org = posterContext.organization;
    const clinic = posterContext.clinic;
    const doctor = posterContext.doctor;
    const contact = posterContext.contact;

    // --- TOP BAR: Logo, Organization & Clinic Branding ---
    const topY = 55;
    if (
      displayOptions.showOrganizationName ||
      displayOptions.showOrganizationLogo ||
      displayOptions.showClinicName
    ) {
      ctx.save();
      ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
      ctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
      ctx.lineWidth = 1.5;
      roundRect(ctx, 40, topY, width - 80, 74, 37);
      ctx.fill();
      ctx.stroke();

      let textStartX = 65;

      // Draw emblem / logo if enabled
      if (displayOptions.showOrganizationLogo) {
        if (logoImg) {
          ctx.save();
          ctx.beginPath();
          roundRect(ctx, textStartX, topY + 12, 50, 50, 14);
          ctx.clip();
          ctx.fillStyle = "#ffffff";
          ctx.fill();
          ctx.drawImage(logoImg, textStartX, topY + 12, 50, 50);
          ctx.restore();
          textStartX += 62;
        } else {
          ctx.fillStyle = "#38bdf8";
          ctx.beginPath();
          ctx.arc(textStartX + 20, topY + 37, 18, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "#0f172a";
          ctx.font = "bold 20px 'Segoe UI Emoji', sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("🦷", textStartX + 20, topY + 38);
          textStartX += 52;
        }
      }

      // Clinic / Org Title
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 24px 'Inter', sans-serif";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      const mainTitle =
        (displayOptions.showClinicName ? clinic.name : org.name) || "DentCare Dental Clinic";
      ctx.fillText(mainTitle, textStartX, topY + 26);

      // Subtitle: Tagline or Branch
      ctx.fillStyle = "#94a3b8";
      ctx.font = "500 14px 'Inter', sans-serif";
      let subTitle = "";
      if (displayOptions.showTagline) {
        subTitle = systemOverrides.customTagline || org.tagline || "Advanced Oral Healthcare";
      } else if (displayOptions.showBranchName && clinic.branchName) {
        subTitle = `${clinic.branchName} Branch`;
      } else {
        subTitle = "Excellence in Modern Dentistry";
      }
      ctx.fillText(subTitle, textStartX, topY + 50);

      ctx.fillStyle = "#fbbf24";
      ctx.font = "600 14px 'Inter', sans-serif";
      ctx.textAlign = "right";
      ctx.fillText("PREMIUM DENTAL CARE", width - 75, topY + 37);
      ctx.restore();
    }

    // --- CENTER: Festive Greeting, Icon & Event Title ---
    const footerH = 270;
    const centerGreetingY = height - footerH - 170;

    if (displayOptions.showGreeting || displayOptions.showDate) {
      ctx.save();
      ctx.textAlign = "center";

      ctx.font = "46px 'Segoe UI Emoji', sans-serif";
      ctx.shadowColor = "rgba(0, 0, 0, 0.9)";
      ctx.shadowBlur = 14;
      ctx.fillText(event.icon || "✨", width / 2, centerGreetingY - 50);

      const greetingText = customGreeting || event.greeting || `Happy ${event.name}`;
      ctx.fillStyle = "#fde047";
      ctx.font = "italic 600 34px 'Georgia', serif";
      ctx.shadowColor = "rgba(0, 0, 0, 0.9)";
      ctx.shadowBlur = 12;
      ctx.fillText(greetingText, width / 2, centerGreetingY);

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 58px 'Georgia', serif";
      ctx.shadowColor = "rgba(0, 0, 0, 0.95)";
      ctx.shadowBlur = 20;
      ctx.fillText(event.name, width / 2, centerGreetingY + 62);

      if (displayOptions.showDate && event.date) {
        const dateStr = new Date(event.date).toLocaleDateString("en-US", {
          day: "numeric",
          month: "long",
          year: "numeric",
        });
        ctx.shadowBlur = 0;
        ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
        ctx.font = "500 18px 'Inter', sans-serif";
        ctx.fillText(`Auspicious Occasion • ${dateStr}`, width / 2, centerGreetingY + 110);
      }
      ctx.restore();
    }

    // --- BOTTOM FOOTER: Clinic & Doctor Branding Card ---
    const footerY = height - footerH - 35;

    ctx.save();
    ctx.fillStyle = "rgba(15, 23, 42, 0.96)";
    ctx.strokeStyle = "rgba(251, 191, 36, 0.5)";
    ctx.lineWidth = 1.5;
    roundRect(ctx, 40, footerY, width - 80, footerH, 24);
    ctx.fill();
    ctx.stroke();

    // Gold accent top bar
    const goldBarGradient = ctx.createLinearGradient(40, footerY, width - 40, footerY);
    goldBarGradient.addColorStop(0, "#f59e0b");
    goldBarGradient.addColorStop(0.5, "#fbbf24");
    goldBarGradient.addColorStop(1, "#f59e0b");
    ctx.fillStyle = goldBarGradient;
    roundRect(ctx, 40, footerY, width - 80, 5, { tl: 24, tr: 24, bl: 0, br: 0 });
    ctx.fill();

    // 1. Doctor photo avatar on left if provided and enabled
    let contentLeftX = 75;
    if (displayOptions.showDoctorPhoto) {
      const centerX = 125;
      const centerY = footerY + 80;
      const radius = 45;

      if (docImg) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(docImg, centerX - radius, centerY - radius, radius * 2, radius * 2);
        ctx.restore();

        // Border ring around doctor photo
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius + 1, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        // Placeholder circular doctor badge
        ctx.fillStyle = "rgba(245, 158, 11, 0.15)";
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = "#fbbf24";
        ctx.font = "bold 34px 'Segoe UI Emoji', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("👨‍⚕️", centerX, centerY);
      }
      contentLeftX = 190;
    }

    // 2. Doctor credentials next to photo
    let leftY = footerY + 45;
    if (displayOptions.showDoctor && doctor.name) {
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 26px 'Inter', sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(doctor.name, contentLeftX, leftY);

      leftY += 28;
      if (displayOptions.showQualification && doctor.qualification) {
        ctx.fillStyle = "#fbbf24";
        ctx.font = "600 17px 'Inter', sans-serif";
        ctx.fillText(doctor.qualification, contentLeftX, leftY);
      }

      leftY += 24;
      if (displayOptions.showSpecialization && doctor.specialization) {
        ctx.fillStyle = "#cbd5e1";
        ctx.font = "500 15px 'Inter', sans-serif";
        ctx.fillText(doctor.specialization, contentLeftX, leftY);
      }

      if (displayOptions.showRegistrationNumber) {
        leftY += 22;
        ctx.fillStyle = "#94a3b8";
        ctx.font = "500 13px 'Inter', sans-serif";
        ctx.fillText(`Reg: ${doctor.registrationNumber || "Dental Council Reg #"}`, contentLeftX, leftY);
      }

      if (displayOptions.showExperience) {
        leftY += 22;
        ctx.fillStyle = "#38bdf8";
        ctx.font = "600 13px 'Inter', sans-serif";
        ctx.fillText(doctor.experience || "10+ Years Experience", contentLeftX, leftY);
      }
    }

    // 3. Right side: Clinic Logo Badge & Contact details
    let rightY = footerY + 45;
    let rightTextX = width - 75;

    if (displayOptions.showOrganizationLogo && logoImg) {
      const logoW = 56;
      const logoH = 56;
      const logoX = width - 75 - logoW;
      const logoY = footerY + 30;

      ctx.save();
      ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
      roundRect(ctx, logoX - 4, logoY - 4, logoW + 8, logoH + 8, 12);
      ctx.fill();
      ctx.drawImage(logoImg, logoX, logoY, logoW, logoH);
      ctx.restore();

      rightTextX = logoX - 20;
    }

    ctx.textAlign = "right";

    const phoneNum = systemOverrides.customMobile || contact.mobile;
    if (displayOptions.showMobile && phoneNum) {
      ctx.fillStyle = "#38bdf8";
      ctx.font = "bold 22px 'Inter', sans-serif";
      ctx.fillText(`📞  ${phoneNum}`, rightTextX, rightY);
      rightY += 28;
    }

    const whatsappNum = systemOverrides.customWhatsapp || contact.whatsapp;
    if (displayOptions.showWhatsapp && whatsappNum) {
      ctx.fillStyle = "#4ade80";
      ctx.font = "600 18px 'Inter', sans-serif";
      ctx.fillText(`💬  ${whatsappNum}`, rightTextX, rightY);
      rightY += 28;
    }

    if (displayOptions.showEmail && contact.email) {
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "500 15px 'Inter', sans-serif";
      ctx.fillText(`✉️  ${contact.email}`, rightTextX, rightY);
      rightY += 26;
    }

    if (displayOptions.showWebsite && contact.website) {
      ctx.fillStyle = "#f59e0b";
      ctx.font = "600 15px 'Inter', sans-serif";
      ctx.fillText(`🌐  ${contact.website.replace("https://", "")}`, rightTextX, rightY);
      rightY += 26;
    }

    // Horizontal separator
    const dividerY = footerY + footerH - 65;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(75, dividerY);
    ctx.lineTo(width - 75, dividerY);
    ctx.stroke();

    // Bottom Bar of Card: Address, Services or Radiant Smiles Wish
    const addressY = dividerY + 36;
    ctx.textAlign = "left";
    ctx.fillStyle = "#94a3b8";
    ctx.font = "15px 'Inter', sans-serif";

    let fullAddress = "";
    if (displayOptions.showBranchName && clinic.branchName) {
      fullAddress += `${clinic.branchName} • `;
    }
    const clinicAddr = systemOverrides.customAddress || clinic.address;
    if (displayOptions.showAddress && clinicAddr) {
      fullAddress += `${clinicAddr}, ${clinic.city || ""}`;
    } else {
      fullAddress += `${clinic.name || "DentCare Dental Clinic"} • Advanced Oral Healthcare`;
    }

    if (fullAddress.length > 70) {
      fullAddress = fullAddress.substring(0, 67) + "...";
    }

    ctx.fillText(`📍  ${fullAddress}`, 75, addressY);

    ctx.textAlign = "right";
    if (displayOptions.showServices) {
      const servicesStr = systemOverrides.customServices || "Implants • Root Canal • Braces • Whitening";
      ctx.fillStyle = "#fde047";
      ctx.font = "600 14px 'Inter', sans-serif";
      ctx.fillText(servicesStr, width - 75, addressY);
    } else {
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "italic 15px 'Georgia', serif";
      ctx.fillText(`Wishing you healthy & radiant smiles ✨`, width - 75, addressY);
    }

    ctx.restore();
  }

  function roundRect(ctx, x, y, width, height, radius) {
    if (typeof radius === "number") {
      radius = { tl: radius, tr: radius, br: radius, bl: radius };
    } else {
      radius = { tl: 0, tr: 0, br: 0, bl: 0, ...radius };
    }
    ctx.beginPath();
    ctx.moveTo(x + radius.tl, y);
    ctx.lineTo(x + width - radius.tr, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius.tr);
    ctx.lineTo(x + width, y + height - radius.br);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius.br, y + height);
    ctx.lineTo(x + radius.bl, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius.bl);
    ctx.lineTo(x, y + radius.tl);
    ctx.quadraticCurveTo(x, y, x + radius.tl, y);
    ctx.closePath();
  }

  // Calendar Helpers
  const firstDayOfMonth = new Date(calendarYear, calendarMonth, 1).getDay();
  const daysInMonth = new Date(calendarYear, calendarMonth + 1, 0).getDate();

  const prevMonthDays = [];
  const prevMonthTotal = new Date(calendarYear, calendarMonth, 0).getDate();
  for (let i = firstDayOfMonth - 1; i >= 0; i--) {
    prevMonthDays.push(prevMonthTotal - i);
  }

  const currentMonthDays = [];
  for (let i = 1; i <= daysInMonth; i++) {
    currentMonthDays.push(i);
  }

  const getHolidaysForDate = (dayNumber) => {
    const formattedDate = `${calendarYear}-${String(calendarMonth + 1).padStart(2, "0")}-${String(dayNumber).padStart(2, "0")}`;
    return upcomingHolidays.filter((h) => h.date === formattedDate);
  };

  const handleLaunchPosterForHoliday = (holiday) => {
    setSelectedHoliday(holiday);
    setActiveTab("config");
    toast.success(`Loaded ${holiday.name} into Studio & Config!`);
  };

  const handlePrevMonth = () => {
    if (calendarMonth === 0) {
      setCalendarMonth(11);
      setCalendarYear((y) => y - 1);
    } else {
      setCalendarMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (calendarMonth === 11) {
      setCalendarMonth(0);
      setCalendarYear((y) => y + 1);
    } else {
      setCalendarMonth((m) => m + 1);
    }
  };

  const handleTodayJump = () => {
    const today = new Date();
    setCalendarYear(today.getFullYear());
    setCalendarMonth(today.getMonth());
  };

  const filteredGallery = generatedGallery.filter((post) =>
    post.name.toLowerCase().includes(galleryFilter.toLowerCase())
  );

  const remainingQuota = Math.max(0, credits.totalMonthly - credits.usedThisMonth);

  // NiceSelect options data mapping
  const doctorOptions = doctors.map((d) => {
    const rawName =
      d.name || `${d.first_name || ""} ${d.last_name || ""}`.trim() || "Dental Specialist";
    const fullName = rawName.startsWith("Dr.") ? rawName : `Dr. ${rawName}`;
    const spec =
      d.specialization ||
      d.doctor_profile?.specialization ||
      d.qualification ||
      "Dental Surgeon & Specialist";
    return {
      value: d.id,
      label: fullName,
      subtitle: spec,
      icon: "👨‍⚕️",
    };
  });

  const branchOptions = branches.map((b) => ({
    value: b.id,
    label: b.name,
    subtitle: b.city ? `${b.city} (Active Branch)` : "Main Clinic",
    icon: "🏥",
  }));

  const monthOptions = MONTH_NAMES.map((m, idx) => ({
    value: idx,
    label: m,
    icon: "📅",
  }));

  const yearOptions = AVAILABLE_YEARS.map((y) => ({
    value: y,
    label: `${y}`,
    icon: "🗓️",
  }));

  return (
    <div className="min-h-screen bg-slate-50/50 p-6 lg:p-8 space-y-6">
      {/* Hidden background canvas for high-DPI poster image generation */}
      <canvas ref={canvasRef} style={{ display: "none" }} />

      {/* ========================================================================= */}
      {/* 1ST ROW: TITLE & HIGHLIGHTED REMAINING QUOTA ACROSS FULL WIDTH */}
      {/* ========================================================================= */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-gray-200/80">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-amber-500/10 text-amber-600 border border-amber-500/20 shadow-xs shrink-0">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-gray-900">
              Festival Poster Studio
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
              Automated festive calendar greetings with dynamic clinic branding, doctor photos & instant sharing.
            </p>
          </div>
        </div>

        {/* Highlighted Quota Box */}
        <div
          onClick={() => setActiveTab("credits")}
          className="cursor-pointer group flex items-center gap-4 bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-amber-500/5 p-3 px-4 rounded-2xl border-2 border-amber-300 hover:border-amber-400 hover:shadow-md transition-all shrink-0"
          title="Click to view full quota and generation logs"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
            <Zap className="w-5 h-5 fill-white" />
          </div>
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-gray-800">Remaining Quota:</span>
              <Badge className="bg-amber-500 hover:bg-amber-600 text-white font-extrabold px-2 py-0.5 text-xs shadow-2xs">
                {remainingQuota} Left
              </Badge>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-gray-500">
              <span>{credits.usedThisMonth} of {credits.totalMonthly} used</span>
              <span className="text-amber-700 font-semibold group-hover:underline">
                • View History →
              </span>
            </div>
          </div>
          <div className="w-20 hidden sm:block">
            <Progress
              value={(credits.usedThisMonth / credits.totalMonthly) * 100}
              className="h-2 rounded-full bg-amber-100"
            />
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2ND ROW: FULL-WIDTH SHADCN TABS */}
      {/* ========================================================================= */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full flex flex-col gap-6">
        <TabsList className="w-full grid grid-cols-2 md:grid-cols-4 h-13 p-1.5 bg-slate-100/90 rounded-2xl border border-gray-200/90 shadow-2xs gap-1.5">
          <TabsTrigger
            value="gallery"
            className="h-10 text-xs sm:text-sm font-semibold rounded-xl data-active:bg-white data-active:text-gray-900 data-active:shadow-xs transition-all gap-2"
          >
            <ImageIcon className="w-4 h-4 text-blue-600 shrink-0" />
            <span>Poster Gallery</span>
            <span className="ml-1 text-[10px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-bold">
              {generatedGallery.length}
            </span>
          </TabsTrigger>

          <TabsTrigger
            value="calendar"
            className="h-10 text-xs sm:text-sm font-semibold rounded-xl data-active:bg-white data-active:text-gray-900 data-active:shadow-xs transition-all gap-2"
          >
            <CalendarIcon className="w-4 h-4 text-amber-600 shrink-0" />
            <span>Holiday Calendar</span>
          </TabsTrigger>

          <TabsTrigger
            value="config"
            className="h-10 text-xs sm:text-sm font-semibold rounded-xl data-active:bg-white data-active:text-gray-900 data-active:shadow-xs transition-all gap-2"
          >
            <Sliders className="w-4 h-4 text-indigo-600 shrink-0" />
            <span>Studio & Config</span>
          </TabsTrigger>

          <TabsTrigger
            value="credits"
            className="h-10 text-xs sm:text-sm font-semibold rounded-xl data-active:bg-white data-active:text-gray-900 data-active:shadow-xs transition-all gap-2"
          >
            <CreditCard className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Quota & History</span>
          </TabsTrigger>
        </TabsList>

        {/* ========================================================================= */}
        {/* TAB 1: 🖼️ POSTER GALLERY */}
        {/* ========================================================================= */}
        <TabsContent value="gallery" className="space-y-6 outline-none w-full">
          <Card className="border-gray-200 shadow-sm bg-white rounded-2xl">
            <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <ImageIcon className="w-5 h-5 text-blue-600" />
                  <h2 className="text-base sm:text-lg font-bold text-gray-900">
                    Your Generated Festival Posters
                  </h2>
                  <Badge variant="outline" className="text-xs font-semibold">
                    {filteredGallery.length} Available
                  </Badge>
                </div>
                <p className="text-xs text-gray-500 mt-0.5">
                  Instant PNG download, WhatsApp sharing, and high-resolution presentation.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <Input
                    value={galleryFilter}
                    onChange={(e) => setGalleryFilter(e.target.value)}
                    placeholder="Search by festival..."
                    className="pl-9 text-xs w-48 sm:w-56 h-9 rounded-xl"
                  />
                </div>

                <Button
                  onClick={() => setActiveTab("config")}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs h-9 px-4 rounded-xl shadow-xs flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  Generate New Poster
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Posters Grid */}
          {loadingGallery ? (
            <div className="p-16 text-center space-y-3 bg-white rounded-3xl border border-gray-200 shadow-2xs">
              <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin mx-auto" />
              <p className="text-xs font-semibold text-gray-600">Loading generated posters from API...</p>
            </div>
          ) : filteredGallery.length === 0 ? (
            <Card className="border-dashed border-2 border-indigo-200/80 p-12 sm:p-16 text-center space-y-5 bg-white/80 backdrop-blur-sm rounded-3xl shadow-xs">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500/10 to-amber-500/10 text-indigo-600 border border-indigo-100 flex items-center justify-center mx-auto shadow-2xs">
                <Sparkles className="w-8 h-8 text-indigo-600" />
              </div>
              <div className="space-y-1.5 max-w-md mx-auto">
                <h3 className="text-base sm:text-lg font-bold text-gray-900">
                  {galleryFilter ? "No matching posters found" : "No generated posters yet"}
                </h3>
                <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">
                  {galleryFilter
                    ? `No posters found matching "${galleryFilter}". Try clearing your search.`
                    : "Generate your personalized festival greetings with clinic branding and doctor credentials using the AI generation API."}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Button
                  onClick={() => setActiveTab("calendar")}
                  variant="outline"
                  className="text-xs font-semibold px-4 py-2.5 rounded-xl border-gray-300 hover:bg-slate-50 cursor-pointer"
                >
                  <CalendarIcon className="w-4 h-4 mr-1.5 text-amber-600" />
                  Select from Holiday Calendar
                </Button>
                <Button
                  onClick={() => setActiveTab("config")}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-5 py-2.5 rounded-xl shadow-xs cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 mr-1.5 text-amber-300" />
                  Generate in Studio
                </Button>
              </div>
            </Card>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {filteredGallery.map((item) => (
                <Card
                  key={item.id}
                  className="group overflow-hidden border-gray-200 hover:border-indigo-300 hover:shadow-xl transition-all duration-300 bg-white flex flex-col rounded-2xl"
                >
                  <div className="aspect-[4/5] bg-slate-900 relative overflow-hidden">
                    <img
                      src={item.artworkUrl}
                      alt={item.name}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = getCuratedVisual(item.name);
                      }}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />

                    {/* Gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-black/30 opacity-60 group-hover:opacity-90 transition-opacity" />

                    {/* Top Festival Badge */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-950/80 text-white backdrop-blur-xs border border-white/20 flex items-center gap-1.5 shadow-sm">
                        <span>{item.icon}</span> {item.name}
                      </span>
                    </div>

                    {/* Hover Action Overlay */}
                    <div className="absolute inset-0 bg-slate-950/75 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2.5 p-5">
                      <Button
                        size="sm"
                        onClick={() => {
                          const link = document.createElement("a");
                          link.download = `festival-${item.name.toLowerCase().replace(/[^a-z0-9]/g, "-")}.png`;
                          link.href = item.artworkUrl;
                          link.target = "_blank";
                          link.click();
                          toast.success(`Downloaded ${item.name} poster!`);
                        }}
                        className="w-full bg-amber-500 hover:bg-amber-600 text-white font-semibold text-xs flex items-center justify-center gap-1.5 shadow-sm rounded-xl h-9"
                      >
                        <Download className="w-3.5 h-3.5" /> Download Poster
                      </Button>

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          const text = encodeURIComponent(
                            `*Happy ${item.name}!* 🌟\n\nWishing you joy, prosperity and radiant smiles!\n\nWarm regards,\n*DentCare Dental Clinic*\n✨ Book your dental check-up today!`
                          );
                          window.open(`https://api.whatsapp.com/send?text=${text}`, "_blank");
                        }}
                        className="w-full border-white/30 bg-slate-900/90 hover:bg-slate-800 text-emerald-400 font-semibold text-xs flex items-center justify-center gap-1.5 rounded-xl h-9"
                      >
                        <Share2 className="w-3.5 h-3.5" /> Share on WhatsApp
                      </Button>

                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setPreviewPoster(item)}
                        className="w-full text-slate-300 hover:text-white hover:bg-white/10 text-xs flex items-center justify-center gap-1.5 rounded-xl h-9"
                      >
                        <Maximize2 className="w-3.5 h-3.5" /> View Poster
                      </Button>

                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setArtworkUrl(item.artworkUrl);
                          const matchingHol = upcomingHolidays.find((h) => h.name.toLowerCase() === item.name.toLowerCase());
                          if (matchingHol) setSelectedHoliday(matchingHol);
                          setActiveTab("config");
                          toast.success(`Opened ${item.name} in Studio & Config!`);
                        }}
                        className="w-full text-amber-300 hover:text-amber-200 hover:bg-white/10 text-xs flex items-center justify-center gap-1.5 rounded-xl h-9"
                      >
                        <Eye className="w-3.5 h-3.5" /> Edit Configuration →
                      </Button>
                    </div>
                  </div>

                  {/* Card Details Footer */}
                  <CardContent className="p-4 flex-1 flex flex-col justify-between space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-bold text-sm text-gray-900 truncate">{item.name}</h4>
                        <p className="text-[11px] text-gray-500">{item.date}</p>
                      </div>
                      <span className="text-[10px] text-gray-400 shrink-0">{item.createdAt}</span>
                    </div>

                    <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500">
                      <span className="truncate">{item.doctorName}</span>
                      <span
                        className="font-semibold text-indigo-600 hover:underline cursor-pointer"
                        onClick={() => {
                          setArtworkUrl(item.artworkUrl);
                          setActiveTab("config");
                        }}
                      >
                        Edit
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* ========================================================================= */}
        {/* TAB 2: 📅 HOLIDAY CALENDAR */}
        {/* ========================================================================= */}
        <TabsContent value="calendar" className="outline-none w-full">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
            <div className="xl:col-span-8 space-y-4">
              <Card className="border-gray-200 shadow-sm bg-white rounded-2xl">
                <CardHeader className="pb-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <CalendarIcon className="w-5 h-5 text-amber-600" />
                      <div>
                        <CardTitle className="text-lg font-bold text-gray-900">
                          {MONTH_NAMES[calendarMonth]} {calendarYear}
                        </CardTitle>
                        <CardDescription className="text-xs">
                          Indian Festival holidays highlighted. Click any holiday to generate a poster.
                        </CardDescription>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="w-36">
                        <NiceSelect
                          value={calendarMonth}
                          onChange={(val) => setCalendarMonth(Number(val))}
                          options={monthOptions}
                          size="sm"
                        />
                      </div>

                      <div className="w-28">
                        <NiceSelect
                          value={calendarYear}
                          onChange={(val) => setCalendarYear(Number(val))}
                          options={yearOptions}
                          size="sm"
                        />
                      </div>

                      <div className="flex items-center gap-1">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handlePrevMonth}
                          className="h-8 px-2 rounded-lg"
                          title="Previous Month"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleTodayJump}
                          className="h-8 text-xs font-semibold px-2.5 rounded-lg"
                        >
                          Today
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleNextMonth}
                          className="h-8 px-2 rounded-lg"
                          title="Next Month"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardHeader>

                <CardContent>
                  <div className="grid grid-cols-7 text-center font-semibold text-xs text-gray-500 pb-2 border-b border-gray-200">
                    <span className="text-rose-600">Sun</span>
                    <span>Mon</span>
                    <span>Tue</span>
                    <span>Wed</span>
                    <span>Thu</span>
                    <span>Fri</span>
                    <span>Sat</span>
                  </div>

                  <div className="grid grid-cols-7 gap-2 pt-3">
                    {prevMonthDays.map((d) => (
                      <div
                        key={`prev-${d}`}
                        className="h-24 p-2 rounded-xl border border-dashed border-gray-200 bg-gray-50/50 text-gray-300 text-xs flex flex-col justify-between"
                      >
                        <span>{d}</span>
                      </div>
                    ))}

                    {currentMonthDays.map((dayNum) => {
                      const holidaysOnDay = getHolidaysForDate(dayNum);
                      const hasHoliday = holidaysOnDay.length > 0;
                      const isSelected =
                        selectedHoliday &&
                        selectedHoliday.date ===
                          `${calendarYear}-${String(calendarMonth + 1).padStart(2, "0")}-${String(dayNum).padStart(2, "0")}`;

                      return (
                        <div
                          key={`day-${dayNum}`}
                          onClick={() => {
                            if (hasHoliday) {
                              setSelectedHoliday(holidaysOnDay[0]);
                            }
                          }}
                          className={`h-24 p-2 rounded-xl border transition-all flex flex-col justify-between text-xs cursor-pointer ${
                            isSelected
                              ? "border-amber-500 bg-amber-50/90 shadow-md ring-2 ring-amber-400"
                              : hasHoliday
                              ? "border-amber-300 bg-gradient-to-br from-amber-50/70 to-orange-50/40 hover:border-amber-400 hover:shadow-sm"
                              : "border-gray-200 bg-white hover:bg-gray-50"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span
                              className={`font-semibold text-xs ${
                                hasHoliday ? "text-amber-900 font-bold" : "text-gray-700"
                              }`}
                            >
                              {dayNum}
                            </span>
                            {hasHoliday && (
                              <span className="text-base shrink-0 animate-bounce">
                                {holidaysOnDay[0].icon || "✨"}
                              </span>
                            )}
                          </div>

                          {hasHoliday && (
                            <div className="space-y-1 overflow-hidden">
                              {holidaysOnDay.map((h) => (
                                <div
                                  key={h.id || h.name}
                                  className={`px-1.5 py-0.5 rounded text-[10px] font-semibold truncate border ${
                                    h.is_gazetted
                                      ? "bg-amber-100 text-amber-900 border-amber-300"
                                      : "bg-emerald-100 text-emerald-900 border-emerald-300"
                                  }`}
                                >
                                  {h.name}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="xl:col-span-4 space-y-4">
              <Card className="border-gray-200 shadow-sm bg-white rounded-2xl">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <Badge variant="outline" className="bg-amber-50 border-amber-300 text-amber-800 text-xs">
                      Holiday Details
                    </Badge>
                    {selectedHoliday?.is_gazetted ? (
                      <Badge className="bg-amber-600 text-white text-[10px]">Gazetted Holiday</Badge>
                    ) : (
                      <Badge variant="secondary" className="text-[10px]">
                        Cultural Festival
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-3 pt-2">
                    <span className="text-3xl p-2.5 rounded-2xl bg-amber-50 border border-amber-200 shadow-xs">
                      {selectedHoliday?.icon || "✨"}
                    </span>
                    <div>
                      <CardTitle className="text-lg font-bold text-gray-900 leading-tight">
                        {selectedHoliday?.name || "Select a Festival Date"}
                      </CardTitle>
                      <p className="text-xs text-gray-500 mt-0.5">{selectedHoliday?.date}</p>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  {selectedHoliday?.template ? (
                    <div className="space-y-3 text-xs bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                      <div>
                        <span className="font-semibold text-slate-700 block mb-0.5">Visual Theme:</span>
                        <p className="text-slate-600 leading-relaxed">
                          {selectedHoliday.template.visualTheme}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-200/80">
                        <div>
                          <span className="font-semibold text-slate-700 block">Color Palette:</span>
                          <span className="text-slate-600 capitalize">
                            {selectedHoliday.template.colorDirection}
                          </span>
                        </div>
                        <div>
                          <span className="font-semibold text-slate-700 block">Mood:</span>
                          <span className="text-slate-600 capitalize">
                            {selectedHoliday.template.mood}
                          </span>
                        </div>
                      </div>

                      <div className="pt-1 border-t border-slate-200/80">
                        <span className="font-semibold text-slate-700 block">Default Greeting:</span>
                        <span className="text-amber-700 font-semibold italic">
                          "{selectedHoliday.template.greeting}"
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="text-xs text-gray-400 py-4 text-center">
                      Select any highlighted festive date from the calendar to inspect its cultural specifications.
                    </div>
                  )}

                  {selectedHoliday && (
                    <Button
                      onClick={() => handleLaunchPosterForHoliday(selectedHoliday)}
                      className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-semibold py-5 text-sm shadow-md rounded-xl flex items-center justify-center gap-2"
                    >
                      <Sparkles className="w-4 h-4 text-amber-200" />
                      Generate Poster in Studio
                    </Button>
                  )}
                </CardContent>
              </Card>

              <Card className="border-gray-200 bg-white p-4 space-y-2.5 rounded-2xl shadow-2xs">
                <span className="text-xs font-bold text-gray-700 uppercase tracking-wider block">
                  All Holidays in {calendarYear}:
                </span>
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {upcomingHolidays.map((h) => (
                    <div
                      key={h.id || h.name}
                      onClick={() => {
                        setSelectedHoliday(h);
                        const parts = h.date.split("-");
                        if (parts.length === 3) {
                          setCalendarMonth(parseInt(parts[1], 10) - 1);
                        }
                      }}
                      className={`p-2 rounded-xl border transition-all cursor-pointer flex items-center justify-between text-xs ${
                        selectedHoliday?.name === h.name
                          ? "border-amber-400 bg-amber-50 font-semibold"
                          : "border-gray-100 hover:border-amber-300 hover:bg-gray-50"
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <span>{h.icon || "✨"}</span>
                        <span className="text-gray-800 truncate">{h.name}</span>
                      </div>
                      <span className="text-[11px] text-gray-400 shrink-0">{h.date}</span>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* ========================================================================= */}
        {/* TAB 3: ⚙️ STUDIO & CONFIG (CATEGORIZED SECTIONS, PHOTO UPLOAD, NO CANVAS PREVIEW) */}
        {/* ========================================================================= */}
        <TabsContent value="config" className="outline-none w-full space-y-6">
          {/* Top Defaults Banner with Prominent Save Button */}
          <div className="bg-gradient-to-r from-indigo-50 via-white to-amber-50/50 border border-indigo-100 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                <Settings2 className="w-5 h-5" />
              </div>
              <div className="space-y-0.5">
                <h3 className="text-sm sm:text-base font-bold text-gray-900">
                  Festival Poster Studio Configurations
                </h3>
                <p className="text-xs text-gray-500 max-w-xl">
                  These clinic branding, doctor credentials, and contact badges apply as defaults across all your festival greetings.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 shrink-0">
              <Button
                type="button"
                onClick={handleSaveSettings}
                disabled={savingSettings}
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xs flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                {savingSettings ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" /> Saving to DB...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" /> Save Poster Settings
                  </>
                )}
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            {/* ========================================= */}
            {/* CATEGORY 1: 🏢 ORGANIZATION & CLINIC BRANDING */}
            {/* ========================================= */}
            <Card className="border-gray-200 shadow-sm bg-white rounded-2xl">
              <CardHeader className="pb-3 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Building className="w-5 h-5 text-indigo-600" />
                    <div>
                      <CardTitle className="text-base font-bold text-gray-900">
                        Organization & Clinic Branding
                      </CardTitle>
                      <CardDescription className="text-xs">
                        Clinic name, branch location, tagline, and emblem logo.
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        selectCategoryFields(
                          ["showOrganizationLogo", "showOrganizationName", "showClinicName", "showBranchName", "showTagline"],
                          true
                        )
                      }
                      className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 hover:underline px-1.5 py-0.5"
                    >
                      Select All
                    </button>
                    <span className="text-gray-300">|</span>
                    <button
                      type="button"
                      onClick={() =>
                        selectCategoryFields(
                          ["showOrganizationLogo", "showOrganizationName", "showClinicName", "showBranchName", "showTagline"],
                          false
                        )
                      }
                      className="text-[11px] font-semibold text-gray-400 hover:text-gray-600 hover:underline px-1.5 py-0.5"
                    >
                      Clear
                    </button>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-4 pt-4">
                {/* Clinic Logo Upload */}
                <div className="p-3.5 rounded-xl border border-dashed border-gray-300 bg-slate-50 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-white border border-gray-200 flex items-center justify-center overflow-hidden shrink-0 shadow-2xs">
                      {clinicLogoUrl ? (
                        <img src={clinicLogoUrl} alt="Logo" className="w-full h-full object-contain p-1" />
                      ) : (
                        <Building className="w-6 h-6 text-gray-400" />
                      )}
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-gray-800 block">Clinic Logo / Emblem</span>
                      <p className="text-[11px] text-gray-400">Fits into top bar and footer card</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <label className={`cursor-pointer ${uploadingClinicLogo ? "opacity-60 pointer-events-none" : ""}`}>
                      <input type="file" accept="image/*" onChange={handleClinicLogoUpload} disabled={uploadingClinicLogo} className="hidden" />
                      <span className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 inline-flex items-center gap-1 shadow-2xs">
                        {uploadingClinicLogo ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-600" /> Uploading...
                          </>
                        ) : (
                          <>
                            <Upload className="w-3.5 h-3.5" /> Upload Logo
                          </>
                        )}
                      </span>
                    </label>
                    {clinicLogoUrl && (
                      <button
                        onClick={() => {
                          setClinicLogoUrl("");
                          localStorage.removeItem("festival_poster_clinic_logo");
                        }}
                        className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50"
                        title="Remove Logo"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Branch Selection */}
                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-gray-700">Active Clinic Branch</Label>
                  <NiceSelect
                    value={selectedBranchId}
                    onChange={(val) => setSelectedBranchId(val)}
                    options={branchOptions}
                    icon={Building}
                    placeholder="Select active clinic branch..."
                  />
                </div>

                {/* Custom Tagline */}
                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-gray-700">Clinic Tagline Quote</Label>
                  <Input
                    value={systemOverrides.customTagline}
                    onChange={(e) =>
                      setSystemOverrides((prev) => ({ ...prev, customTagline: e.target.value }))
                    }
                    placeholder="e.g. Specialized Oral Healthcare & Implant Center"
                    className="text-xs rounded-xl"
                  />
                </div>

                {/* Multi-select Checkboxes */}
                <div className="space-y-1.5 pt-2">
                  <span className="text-xs font-bold text-gray-600 block uppercase tracking-wider">
                    Fields to include on poster:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {[
                      { key: "showOrganizationLogo", label: "Include Clinic Logo" },
                      { key: "showOrganizationName", label: "Include Org Name" },
                      { key: "showClinicName", label: "Include Clinic Name" },
                      { key: "showBranchName", label: "Include Branch Name" },
                      { key: "showTagline", label: "Include Clinic Tagline" },
                    ].map((item) => (
                      <div
                        key={item.key}
                        onClick={() => handleToggle(item.key)}
                        className={`p-2.5 rounded-xl border text-left flex items-center gap-2.5 font-medium transition-all cursor-pointer ${
                          displayOptions[item.key]
                            ? "border-indigo-400 bg-indigo-50/70 text-indigo-950 font-semibold shadow-2xs"
                            : "border-gray-200 bg-white hover:bg-gray-50 text-gray-600"
                        }`}
                      >
                        <div
                          className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                            displayOptions[item.key]
                              ? "bg-indigo-600 border-indigo-600 text-white"
                              : "border-gray-300 bg-white"
                          }`}
                        >
                          {displayOptions[item.key] && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>
                        <span className="text-xs truncate">{item.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* ========================================= */}
            {/* CATEGORY 2: 👨‍⚕️ DOCTOR PROFILE & HEADSHOT */}
            {/* ========================================= */}
            <Card className="border-gray-200 shadow-sm bg-white rounded-2xl">
              <CardHeader className="pb-3 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <User className="w-5 h-5 text-indigo-600" />
                    <div>
                      <CardTitle className="text-base font-bold text-gray-900">
                        Doctor Profile & Photo
                      </CardTitle>
                      <CardDescription className="text-xs">
                        Upload doctor photo and select credentials for poster footer.
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        selectCategoryFields(
                          ["showDoctorPhoto", "showDoctor", "showQualification", "showSpecialization", "showRegistrationNumber", "showExperience"],
                          true
                        )
                      }
                      className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 hover:underline px-1.5 py-0.5"
                    >
                      Select All
                    </button>
                    <span className="text-gray-300">|</span>
                    <button
                      type="button"
                      onClick={() =>
                        selectCategoryFields(
                          ["showDoctorPhoto", "showDoctor", "showQualification", "showSpecialization", "showRegistrationNumber", "showExperience"],
                          false
                        )
                      }
                      className="text-[11px] font-semibold text-gray-400 hover:text-gray-600 hover:underline px-1.5 py-0.5"
                    >
                      Clear
                    </button>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-4 pt-4">
                {/* Doctor Photo Upload */}
                <div className="p-3.5 rounded-xl border border-dashed border-amber-300 bg-amber-50/50 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-full bg-white border-2 border-amber-400 flex items-center justify-center overflow-hidden shrink-0 shadow-xs">
                      {doctorPhotoUrl ? (
                        <img src={doctorPhotoUrl} alt="Doctor" className="w-full h-full object-cover" />
                      ) : (
                        <User className="w-7 h-7 text-amber-500" />
                      )}
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-gray-900 block">
                        Doctor Headshot Photo
                      </span>
                      <p className="text-[11px] text-gray-500">
                        Automatically framed inside the poster footer
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <label className={`cursor-pointer ${uploadingDocPhoto ? "opacity-60 pointer-events-none" : ""}`}>
                      <input type="file" accept="image/*" onChange={handleDoctorPhotoUpload} disabled={uploadingDocPhoto} className="hidden" />
                      <span className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 inline-flex items-center gap-1 shadow-2xs">
                        {uploadingDocPhoto ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-600" /> Uploading...
                          </>
                        ) : (
                          <>
                            <Upload className="w-3.5 h-3.5" /> Upload Photo
                          </>
                        )}
                      </span>
                    </label>
                    {doctorPhotoUrl && (
                      <button
                        onClick={() => {
                          setDoctorPhotoUrl("");
                          localStorage.removeItem("festival_poster_doc_photo");
                        }}
                        className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50"
                        title="Remove Photo"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Doctor Select */}
                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-gray-700">Select Featured Doctor</Label>
                  <NiceSelect
                    value={selectedDoctorId}
                    onChange={(val) => setSelectedDoctorId(val)}
                    options={doctorOptions}
                    icon={User}
                    placeholder="Select featured doctor..."
                  />
                </div>

                {/* Multi-select Checkboxes */}
                <div className="space-y-1.5 pt-2">
                  <span className="text-xs font-bold text-gray-600 block uppercase tracking-wider">
                    Doctor elements to include:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {[
                      { key: "showDoctorPhoto", label: "Include Doctor Photo" },
                      { key: "showDoctor", label: "Include Doctor Name" },
                      { key: "showQualification", label: "Degree / Qualification" },
                      { key: "showSpecialization", label: "Dental Specialization" },
                      { key: "showRegistrationNumber", label: "Registration Number" },
                      { key: "showExperience", label: "Years of Experience" },
                    ].map((item) => (
                      <div
                        key={item.key}
                        onClick={() => handleToggle(item.key)}
                        className={`p-2.5 rounded-xl border text-left flex items-center gap-2.5 font-medium transition-all cursor-pointer ${
                          displayOptions[item.key]
                            ? "border-indigo-400 bg-indigo-50/70 text-indigo-950 font-semibold shadow-2xs"
                            : "border-gray-200 bg-white hover:bg-gray-50 text-gray-600"
                        }`}
                      >
                        <div
                          className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                            displayOptions[item.key]
                              ? "bg-indigo-600 border-indigo-600 text-white"
                              : "border-gray-300 bg-white"
                          }`}
                        >
                          {displayOptions[item.key] && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>
                        <span className="text-xs truncate">{item.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* ========================================= */}
            {/* CATEGORY 3: 📞 CONTACT & LOCATION DETAILS */}
            {/* ========================================= */}
            <Card className="border-gray-200 shadow-sm bg-white rounded-2xl">
              <CardHeader className="pb-3 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Phone className="w-5 h-5 text-indigo-600" />
                    <div>
                      <CardTitle className="text-base font-bold text-gray-900">
                        Contact & Location Details
                      </CardTitle>
                      <CardDescription className="text-xs">
                        Clinic phone, WhatsApp, and street address.
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        selectCategoryFields(
                          ["showMobile", "showWhatsapp", "showEmail", "showWebsite", "showAddress"],
                          true
                        )
                      }
                      className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 hover:underline px-1.5 py-0.5"
                    >
                      Select All
                    </button>
                    <span className="text-gray-300">|</span>
                    <button
                      type="button"
                      onClick={() =>
                        selectCategoryFields(
                          ["showMobile", "showWhatsapp", "showEmail", "showWebsite", "showAddress"],
                          false
                        )
                      }
                      className="text-[11px] font-semibold text-gray-400 hover:text-gray-600 hover:underline px-1.5 py-0.5"
                    >
                      Clear
                    </button>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-4 pt-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs font-semibold text-gray-700">Mobile Phone</Label>
                    <Input
                      value={systemOverrides.customMobile}
                      onChange={(e) =>
                        setSystemOverrides((prev) => ({ ...prev, customMobile: e.target.value }))
                      }
                      placeholder="e.g. +91 98765 43210"
                      className="text-xs rounded-xl"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs font-semibold text-gray-700">WhatsApp Inquiry Number</Label>
                    <Input
                      value={systemOverrides.customWhatsapp}
                      onChange={(e) =>
                        setSystemOverrides((prev) => ({ ...prev, customWhatsapp: e.target.value }))
                      }
                      placeholder="e.g. +91 98765 43210"
                      className="text-xs rounded-xl"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-gray-700">Clinic Street Address & City</Label>
                  <Input
                    value={systemOverrides.customAddress}
                    onChange={(e) =>
                      setSystemOverrides((prev) => ({ ...prev, customAddress: e.target.value }))
                    }
                    placeholder="e.g. 102 Crystal Arcade, Opp. City Mall, Surat"
                    className="text-xs rounded-xl"
                  />
                </div>

                {/* Multi-select Checkboxes */}
                <div className="space-y-1.5 pt-2">
                  <span className="text-xs font-bold text-gray-600 block uppercase tracking-wider">
                    Contact fields to include:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {[
                      { key: "showMobile", label: "Include Mobile Number" },
                      { key: "showWhatsapp", label: "Include WhatsApp Link" },
                      { key: "showEmail", label: "Include Clinic Email" },
                      { key: "showWebsite", label: "Include Website URL" },
                      { key: "showAddress", label: "Include Full Address" },
                    ].map((item) => (
                      <div
                        key={item.key}
                        onClick={() => handleToggle(item.key)}
                        className={`p-2.5 rounded-xl border text-left flex items-center gap-2.5 font-medium transition-all cursor-pointer ${
                          displayOptions[item.key]
                            ? "border-indigo-400 bg-indigo-50/70 text-indigo-950 font-semibold shadow-2xs"
                            : "border-gray-200 bg-white hover:bg-gray-50 text-gray-600"
                        }`}
                      >
                        <div
                          className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                            displayOptions[item.key]
                              ? "bg-indigo-600 border-indigo-600 text-white"
                              : "border-gray-300 bg-white"
                          }`}
                        >
                          {displayOptions[item.key] && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>
                        <span className="text-xs truncate">{item.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* ========================================= */}
            {/* CATEGORY 4: ✨ GREETING COPY & SERVICES */}
            {/* ========================================= */}
            <Card className="border-gray-200 shadow-sm bg-white rounded-2xl">
              <CardHeader className="pb-3 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-amber-500" />
                    <div>
                      <CardTitle className="text-base font-bold text-gray-900">
                        Greeting Wishes & Dental Services
                      </CardTitle>
                      <CardDescription className="text-xs">
                        Default greeting headline and dental specialty services applied across all festival posters.
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        selectCategoryFields(["showGreeting", "showDate", "showServices"], true)
                      }
                      className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 hover:underline px-1.5 py-0.5"
                    >
                      Select All
                    </button>
                    <span className="text-gray-300">|</span>
                    <button
                      type="button"
                      onClick={() =>
                        selectCategoryFields(["showGreeting", "showDate", "showServices"], false)
                      }
                      className="text-[11px] font-semibold text-gray-400 hover:text-gray-600 hover:underline px-1.5 py-0.5"
                    >
                      Clear
                    </button>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-4 pt-4">
                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-gray-700">Default Greeting Headline</Label>
                  <Input
                    value={customGreeting}
                    onChange={(e) => setCustomGreeting(e.target.value)}
                    placeholder="e.g. Wishing You a Joyous & Bright Festive Season (or leave blank to auto-use festival name)"
                    className="text-xs rounded-xl"
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-gray-700">
                    Dental Service Highlights (Optional)
                  </Label>
                  <Input
                    value={systemOverrides.customServices}
                    onChange={(e) =>
                      setSystemOverrides((prev) => ({ ...prev, customServices: e.target.value }))
                    }
                    placeholder="e.g. Root Canal, Implants, Braces, Whitening"
                    className="text-xs rounded-xl"
                  />
                </div>

                {/* Multi-select Checkboxes */}
                <div className="space-y-1.5 pt-2">
                  <span className="text-xs font-bold text-gray-600 block uppercase tracking-wider">
                    Greeting options:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                    {[
                      { key: "showGreeting", label: "Greeting Wish Text" },
                      { key: "showDate", label: "Auspicious Date" },
                      { key: "showServices", label: "Dental Services" },
                    ].map((item) => (
                      <div
                        key={item.key}
                        onClick={() => handleToggle(item.key)}
                        className={`p-2.5 rounded-xl border text-left flex items-center gap-2.5 font-medium transition-all cursor-pointer ${
                          displayOptions[item.key]
                            ? "border-indigo-400 bg-indigo-50/70 text-indigo-950 font-semibold shadow-2xs"
                            : "border-gray-200 bg-white hover:bg-gray-50 text-gray-600"
                        }`}
                      >
                        <div
                          className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                            displayOptions[item.key]
                              ? "bg-indigo-600 border-indigo-600 text-white"
                              : "border-gray-300 bg-white"
                          }`}
                        >
                          {displayOptions[item.key] && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>
                        <span className="text-xs truncate">{item.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Action Generate Bar */}
          <Card className="border-gray-200 shadow-md bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-2xl p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-400" /> Ready to Generate Festival Poster
                </h3>
                <p className="text-xs text-slate-300">
                  The footer will be automatically composed with your uploaded doctor photo, credentials, clinic logo, and contact channels.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleSaveSettings}
                  disabled={savingSettings}
                  className="bg-white/10 hover:bg-white/20 text-white border-white/20 font-semibold text-xs px-5 py-5 rounded-xl flex items-center gap-2 transition-all cursor-pointer shadow-xs disabled:opacity-50"
                >
                  {savingSettings ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin text-emerald-300" />
                      Saving to DB...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 text-emerald-400" />
                      Save Poster Settings
                    </>
                  )}
                </Button>

                <Button
                  onClick={handleGeneratePoster}
                  disabled={generatingArt}
                  className="bg-amber-500 hover:bg-amber-600 text-white font-semibold text-xs px-6 py-5 rounded-xl shadow-md flex items-center gap-2 cursor-pointer"
                >
                  {generatingArt ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin text-white" />
                      Generating Poster...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-white" />
                      Generate Festival Poster
                    </>
                  )}
                </Button>
              </div>
            </div>
          </Card>
        </TabsContent>

        {/* ========================================================================= */}
        {/* TAB 4: 💳 QUOTA & HISTORY */}
        {/* ========================================================================= */}
        <TabsContent value="credits" className="space-y-6 max-w-5xl outline-none w-full">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card className="border-gray-200 shadow-sm bg-gradient-to-br from-amber-500/10 to-orange-500/5 rounded-2xl">
              <CardContent className="p-5 space-y-1">
                <span className="text-xs font-semibold text-amber-700">Remaining Poster Generations</span>
                <p className="text-3xl font-bold text-gray-900">{remainingQuota} Posters</p>
                <p className="text-xs text-gray-500">Available in your current clinic billing cycle</p>
              </CardContent>
            </Card>

            <Card className="border-gray-200 shadow-sm bg-white rounded-2xl">
              <CardContent className="p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-blue-700">Used Generations</span>
                  <span className="text-xs font-bold text-gray-900">
                    {credits.usedThisMonth} / {credits.totalMonthly}
                  </span>
                </div>
                <Progress
                  value={(credits.usedThisMonth / credits.totalMonthly) * 100}
                  className="w-full h-2 rounded-full"
                />
                <p className="text-xs text-gray-400">
                  Resets automatically on the 1st of every month
                </p>
              </CardContent>
            </Card>

            <Card className="border-gray-200 shadow-sm bg-white rounded-2xl">
              <CardContent className="p-5 space-y-1">
                <span className="text-xs font-semibold text-emerald-700">Poster Studio Engine</span>
                <div className="flex items-center gap-1.5 pt-1">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  <span className="font-bold text-sm text-gray-900">Active & Connected</span>
                </div>
                <p className="text-[11px] text-gray-400">Automated cultural visual synthesis</p>
              </CardContent>
            </Card>
          </div>

          {/* AI Generation Audit Log Table */}
          <Card className="border-gray-200 shadow-sm bg-white rounded-2xl overflow-hidden">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <History className="w-5 h-5 text-gray-700" />
                  <CardTitle className="text-base font-bold text-gray-900">
                    Poster Generation History
                  </CardTitle>
                </div>
                <Badge variant="outline" className="text-xs">
                  {auditLog.length} Records
                </Badge>
              </div>
              <CardDescription className="text-xs">
                Log of all festival poster generation jobs executed by this clinic.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-gray-50/80">
                  <TableRow>
                    <TableHead className="font-semibold text-gray-700">Festival Event</TableHead>
                    <TableHead className="font-semibold text-gray-700">Date</TableHead>
                    <TableHead className="font-semibold text-gray-700">Generated At</TableHead>
                    <TableHead className="font-semibold text-gray-700">Doctor</TableHead>
                    <TableHead className="font-semibold text-gray-700 text-right">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {auditLog.map((log) => (
                    <TableRow key={log.id} className="hover:bg-gray-50/60">
                      <TableCell className="font-semibold text-gray-900 flex items-center gap-1.5">
                        <span>{log.icon}</span> {log.festival}
                      </TableCell>
                      <TableCell className="text-gray-600">{log.date}</TableCell>
                      <TableCell className="text-gray-400">{log.timestamp}</TableCell>
                      <TableCell className="text-gray-600">{log.doctor}</TableCell>
                      <TableCell className="text-right">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <Check className="w-3 h-3" /> {log.status}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* ========================================================================= */}
      {/* SHADCN DIALOG: FULL SCREEN POSTER PREVIEW MODAL */}
      {/* ========================================================================= */}
      <Dialog open={!!previewPoster} onOpenChange={(open) => !open && setPreviewPoster(null)}>
        <DialogContent className="max-w-md bg-slate-950 text-white border-slate-800 p-6 rounded-3xl">
          <DialogHeader>
            <div className="flex items-center gap-2">
              <span className="text-2xl">{previewPoster?.icon}</span>
              <div>
                <DialogTitle className="text-lg font-bold text-white">
                  {previewPoster?.name}
                </DialogTitle>
                <DialogDescription className="text-xs text-slate-400">
                  {previewPoster?.date} • {previewPoster?.doctorName}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="aspect-[4/5] w-full rounded-2xl overflow-hidden border border-slate-800 my-3 bg-slate-900">
            {previewPoster && (
              <img
                src={previewPoster.artworkUrl}
                alt={previewPoster.name}
                className="w-full h-full object-cover"
              />
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <Button
              onClick={() => {
                if (!previewPoster) return;
                const link = document.createElement("a");
                link.download = `festival-${previewPoster.name.toLowerCase().replace(/[^a-z0-9]/g, "-")}.png`;
                link.href = previewPoster.artworkUrl;
                link.target = "_blank";
                link.click();
                toast.success(`Downloaded ${previewPoster.name} poster!`);
              }}
              className="w-full bg-amber-500 hover:bg-amber-600 text-white font-semibold text-xs py-4 flex items-center justify-center gap-1.5 rounded-xl shadow-xs"
            >
              <Download className="w-3.5 h-3.5" /> Download Poster
            </Button>

            <Button
              variant="outline"
              onClick={() => {
                if (!previewPoster) return;
                const text = encodeURIComponent(
                  `*Happy ${previewPoster.name}!* 🌟\n\nWishing you joy, prosperity and radiant smiles!\n\nWarm regards,\n*DentCare Dental Clinic*\n✨ Book your check-up today!`
                );
                window.open(`https://api.whatsapp.com/send?text=${text}`, "_blank");
              }}
              className="w-full border-slate-700 bg-slate-900 hover:bg-slate-800 text-emerald-400 font-semibold text-xs py-4 flex items-center justify-center gap-1.5 rounded-xl"
            >
              <Share2 className="w-3.5 h-3.5" /> Share WhatsApp
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
