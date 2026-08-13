"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowLeft,
  Smartphone,
  Tablet,
  Monitor,
  RotateCcw,
  Check,
  Copy,
  Sliders,
  X,
  ChevronRight,
  ChevronDown,
  Sparkles,
  Phone,
  Mail,
  MapPin,
  Clock,
  Play,
  Star,
  CheckCircle2,
  Activity,
  Smile,
  Heart,
  Layers,
  Compass,
  Shield,
  Cpu,
  Stethoscope,
  Calendar,
  Send,
  User,
  Plus,
  Trash2,
  RefreshCw,
  Globe,
  Menu
} from "lucide-react";
import { INITIAL_TEMPLATE_DATA, TEMPLATES_LIST } from "@/lib/templateData";
import { uploadFile } from "@/lib/upload";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";
import ApexModernTemplate from "@/components/templates/ApexModernTemplate";
import RoyalObsidianTemplate from "@/components/templates/RoyalObsidianTemplate";
import NordicPureTemplate from "@/components/templates/NordicPureTemplate";

import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  TouchSensor
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
  useSortable
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

const mapToApiPayload = (data, templateId) => {
  return {
    template_id: templateId,
    branding: {
      clinicName: data.clinicName,
      clinicSub: data.clinicSub,
      logoUrl: data.logoUrl,
      primaryColor: data.primaryColor,
      secondaryColor: data.secondaryColor,
      cardBg: data.cardBg,
      fontFamily: data.fontFamily,
      phone: data.phone,
      whatsappNumber: data.whatsappNumber,
      email: data.email,
      address: data.address,
      workingHours: data.workingHours,
      navLinks: data.navLinks,
      ctaButtonText: data.ctaButtonText,
    },
    hero_section: {
      heroEyebrow: data.heroEyebrow,
      heroTitle: data.heroTitle,
      heroSubtitle: data.heroSubtitle,
      heroPrimaryCta: data.heroPrimaryCta,
      heroSecondaryCta: data.heroSecondaryCta,
      heroBannerImage: data.heroBannerImage,
      heroBadges: data.heroBadges,
    },
    stats_section: {
      stats: data.stats,
    },
    about_section: {
      aboutEyebrow: data.aboutEyebrow,
      aboutTitle: data.aboutTitle,
      aboutDescription: data.aboutDescription,
      aboutImage: data.aboutImage,
      aboutBadgeText: data.aboutBadgeText,
      aboutFeatures: data.aboutFeatures,
    },
    services_section: {
      servicesEyebrow: data.servicesEyebrow,
      servicesTitle: data.servicesTitle,
      services: data.services,
    },
    gallery_section: {
      galleryEyebrow: data.galleryEyebrow,
      galleryTitle: data.galleryTitle,
      galleryImages: (data.galleryImages || []).map(({ file, ...rest }) => rest),
    },
    branches_section: {
      branchesTitle: data.branchesTitle,
      branches: data.branches,
    },
    doctors_section: {
      doctorsTitle: data.doctorsTitle,
      doctors: (data.doctors || []).map(({ file, ...rest }) => rest),
    },
    contact_section: {
      contactEyebrow: data.contactEyebrow,
      contactTitle: data.contactTitle,
      contactSubmitText: data.contactSubmitText,
    }
  };
};

const mapFromApiPayload = (apiData) => {
  if (!apiData) return {};
  return {
    ...apiData.branding,
    ...apiData.hero_section,
    ...apiData.stats_section,
    ...apiData.about_section,
    ...apiData.services_section,
    ...apiData.gallery_section,
    ...apiData.branches_section,
    ...apiData.doctors_section,
    ...apiData.contact_section,
  };
};

function SortableDoctorItem({ doc, index, theme, onRemove }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: doc.id || doc.name });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
    opacity: isDragging ? 0.8 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`relative bg-slate-50 border ${theme.cardBorder} rounded-lg overflow-hidden group ${isDragging ? 'ring-2 ring-blue-500 shadow-xl scale-105' : ''}`}
    >
      <div {...attributes} {...listeners} className="cursor-move outline-none flex flex-col">
        <div className="w-full h-32 bg-slate-100 flex items-center justify-center">
          <img src={doc.image} alt={doc.name} className="max-w-full max-h-full object-contain pointer-events-none" />
        </div>
        <div className="p-2 bg-white border-t border-slate-200">
          <p className="text-[10px] text-slate-900 font-bold truncate" title={doc.name}>{doc.name}</p>
          <p className="text-[9px] text-slate-500 truncate" title={doc.spec}>{doc.spec}</p>
        </div>
      </div>
      <button
        onClick={(e) => { e.stopPropagation(); onRemove(index); }}
        className="absolute top-1 right-1 p-1 bg-white/80 rounded shadow-sm text-slate-600 hover:text-red-500 transition-all opacity-0 group-hover:opacity-100"
        title="Remove Doctor"
      >
        <X size={14} />
      </button>
    </div>
  );
}

function SortableGalleryItem({ img, index, theme, onRemove }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: img.id || img.url });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
    opacity: isDragging ? 0.8 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`relative bg-slate-50 border ${theme.cardBorder} rounded-lg overflow-hidden group ${isDragging ? 'ring-2 ring-blue-500 shadow-xl scale-105' : ''}`}
    >
      <div {...attributes} {...listeners} className="cursor-move outline-none flex flex-col">
        <div className="w-full h-24 bg-slate-100 flex items-center justify-center">
          <img src={img.url} alt={img.title} className="max-w-full max-h-full object-contain pointer-events-none" />
        </div>
        <div className="p-2 bg-white border-t border-slate-200">
          <p className="text-[10px] text-slate-700 font-bold truncate" title={img.title}>{img.title}</p>
        </div>
      </div>
      <button
        onClick={(e) => { e.stopPropagation(); onRemove(index); }}
        className="absolute top-1 right-1 p-1 bg-white/80 rounded shadow-sm text-slate-600 hover:text-red-500 transition-all opacity-0 group-hover:opacity-100"
        title="Remove Image"
      >
        <X size={14} />
      </button>
    </div>
  );
}

const ICON_MAP = {
  Activity: Activity,
  Smile: Smile,
  Sparkles: Sparkles,
  Heart: Heart,
  Layers: Layers,
  Compass: Compass,
  Shield: Shield,
  Cpu: Cpu,
  Stethoscope: Stethoscope,
  Clock: Clock,
  CheckCircle: CheckCircle2,
  Star: Star
};

const TEMPLATE_SECTIONS = {
  royal_obsidian: ["branding", "hero", "stats", "about", "services", "gallery", "doctors", "branches", "contact"],
  apex_modern: ["branding", "hero", "services", "doctors", "gallery", "branches"],
  nordic_pure: ["branding", "hero", "services", "doctors", "gallery", "branches"]
};

const TEMPLATE_NAMES = {
  royal_obsidian: "Mint & Marble",
  apex_modern: "Apex Modern",
  nordic_pure: "Nordic Pure"
};

const ALL_TABS = [
  { id: "branding", label: "Branding" },
  { id: "hero", label: "Hero" },
  { id: "stats", label: "Stats" },
  { id: "about", label: "About" },
  { id: "services", label: "Services" },
  { id: "doctors", label: "Doctors" },
  { id: "gallery", label: "Gallery" },
  { id: "branches", label: "Branches" },
  { id: "testimonials", label: "Testimonials" },
  { id: "contact", label: "Contact" }
];

function CustomizerContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const templateId = searchParams.get("template") || "royal_obsidian";

  // Device view mode: 'desktop' (100%), 'tablet' (768px), 'mobile' (375px)
  const [deviceMode, setDeviceMode] = useState("desktop");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState("branding");
  const [copiedConfig, setCopiedConfig] = useState(false);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState("home");
  const [isGalleryModalOpen, setIsGalleryModalOpen] = useState(false);
  const [newGalleryImage, setNewGalleryImage] = useState({ url: "", title: "" });
  const [isDoctorModalOpen, setIsDoctorModalOpen] = useState(false);
  const [newDoctor, setNewDoctor] = useState({ name: "", degree: "", spec: "", image: "" });

  const isDesktopFrame = deviceMode === "desktop";
  const isTabletFrame = deviceMode === "tablet";
  const isMobileFrame = deviceMode === "mobile";

  // Template State
  const initialConfig = INITIAL_TEMPLATE_DATA[templateId] || INITIAL_TEMPLATE_DATA.royal_obsidian;
  const [data, setData] = useState(initialConfig);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishedUrl, setPublishedUrl] = useState("");

  const [slug, setSlug] = useState("");
  const [initialSlug, setInitialSlug] = useState("");
  const [slugAvailable, setSlugAvailable] = useState(null);
  const [isValidatingSlug, setIsValidatingSlug] = useState(false);

  const [logoFile, setLogoFile] = useState(null);
  const [heroImageFile, setHeroImageFile] = useState(null);
  const [aboutImageFile, setAboutImageFile] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 250,
        tolerance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEndDoctors = (event) => {
    const { active, over } = event;
    if (!over) return;
    if (active.id !== over.id) {
      setData((prev) => {
        const oldIndex = prev.doctors.findIndex(d => (d.id || d.name) === active.id);
        const newIndex = prev.doctors.findIndex(d => (d.id || d.name) === over.id);
        return {
          ...prev,
          doctors: arrayMove(prev.doctors, oldIndex, newIndex),
        };
      });
    }
  };

  const handleDragEndGallery = (event) => {
    const { active, over } = event;
    if (!over) return;
    if (active.id !== over.id) {
      setData((prev) => {
        const oldIndex = prev.galleryImages.findIndex(img => (img.id || img.url) === active.id);
        const newIndex = prev.galleryImages.findIndex(img => (img.id || img.url) === over.id);
        return {
          ...prev,
          galleryImages: arrayMove(prev.galleryImages, oldIndex, newIndex),
        };
      });
    }
  };

  const getThemeClasses = (id) => {
    switch (id) {
      case "apex_modern":
        return {
          text: "text-blue-600",
          buttonSecondary: "bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 border-blue-500/30",
          activeTabClass: "bg-blue-600 text-white border-blue-700 shadow-md",
          inputFocus: "focus:border-blue-500",
          cardBorder: "border-blue-200",
          badgeClass: "bg-blue-500/10 border-blue-500/20"
        };
      case "nordic_pure":
        return {
          text: "text-emerald-600",
          buttonSecondary: "bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 border-emerald-500/30",
          activeTabClass: "bg-emerald-600 text-white border-emerald-700 shadow-md",
          inputFocus: "focus:border-emerald-500",
          cardBorder: "border-emerald-200",
          badgeClass: "bg-emerald-500/10 border-emerald-500/20"
        };
      default:
        return {
          text: "text-teal-600",
          buttonSecondary: "bg-teal-500/10 hover:bg-teal-500/20 text-teal-600 border-teal-500/30",
          activeTabClass: "bg-teal-600 text-white border-teal-700 shadow-md",
          inputFocus: "focus:border-teal-500",
          cardBorder: "border-teal-200",
          badgeClass: "bg-teal-500/10 border-teal-500/20"
        };
    }
  };
  const theme = getThemeClasses(templateId);

  const activeTabs = ALL_TABS.filter(tab => (TEMPLATE_SECTIONS[templateId] || TEMPLATE_SECTIONS.royal_obsidian).includes(tab.id));

  // Sync template if template query param changes & load config
  useEffect(() => {
    const loadConfig = async () => {
      try {
        setIsLoading(true);
        
        // 1. Fetch website config
        const res = await apiFetch("/admin/website", { method: "GET", skipCache: true });
        const result = await res.json();
        const hasSavedConfig = res.ok && result.success && result.data && Object.keys(result.data).length > 0;
        const mappedData = hasSavedConfig ? mapFromApiPayload(result.data) : {};

        // 2. Fetch fallback/prefill data from DB
        let prefill = {};
        try {
          const promises = [
            apiFetch("/organization/me", { skipCache: true }),
            apiFetch("/auth/me", { skipCache: true }),
            apiFetch("/branches", { skipCache: true })
          ];
          const [orgRes, authRes, branchesRes] = await Promise.all(promises);

          if (orgRes.ok) {
            const orgResult = await orgRes.json();
            if (orgResult.success && orgResult.data) {
              prefill.clinicName = orgResult.data.name || "";
              prefill.phone = orgResult.data.phone || "";
              prefill.whatsappNumber = orgResult.data.phone || "";
            }
          }
          if (authRes.ok) {
            const authResult = await authRes.json();
            if (authResult.success && authResult.data) {
              prefill.email = authResult.data.email || "";
            }
          }
          if (branchesRes.ok) {
            const branchesResult = await branchesRes.json();
            if (branchesResult.success && branchesResult.data && branchesResult.data.length > 0) {
              const branch = branchesResult.data[0];
              prefill.address = branch.address || "";
              
              const formatTime = (timeStr) => {
                if (!timeStr) return '';
                const [hours, minutes] = timeStr.split(':');
                const d = new Date();
                d.setHours(parseInt(hours, 10));
                d.setMinutes(parseInt(minutes, 10));
                return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
              };
              const start = formatTime(branch.start_time || branch.startTime);
              const end = formatTime(branch.end_time || branch.endTime);
              if (start && end) {
                prefill.workingHours = `Mon - Sat: ${start} - ${end} | Sunday: By Appointment`;
              }

              // Populate database branches to prefill
              prefill.branches = branchesResult.data.map(b => ({
                id: b.id,
                name: b.name,
                phone: b.phone || "",
                address: b.address || ""
              }));
            }
          }
        } catch (err) {
          console.error("Failed to fetch prefill data", err);
        }

        // 3. Set the data
        setData({ 
          ...initialConfig, 
          ...mappedData,
          branches: mappedData.branches && mappedData.branches.length > 0 ? mappedData.branches : (prefill.branches || initialConfig.branches),
          clinicName: mappedData.clinicName || prefill.clinicName || initialConfig.clinicName,
          phone: mappedData.phone || prefill.phone || initialConfig.phone,
          whatsappNumber: mappedData.whatsappNumber || prefill.whatsappNumber || initialConfig.whatsappNumber,
          email: mappedData.email || prefill.email || initialConfig.email,
          address: mappedData.address || prefill.address || initialConfig.address,
          workingHours: mappedData.workingHours || prefill.workingHours || initialConfig.workingHours
        });

        if (hasSavedConfig) {
          setSlug(result.data.slug || "");
          setInitialSlug(result.data.slug || "");
        } else {
          setSlug("");
          setInitialSlug("");
        }

      } catch (err) {
        console.error("Failed to load website config", err);
        setData(initialConfig);
      } finally {
        setIsLoading(false);
      }
    };

    loadConfig();

    const currentSections = TEMPLATE_SECTIONS[templateId] || TEMPLATE_SECTIONS.royal_obsidian;
    if (!currentSections.includes(activeTab)) {
      setActiveTab("branding");
    }
  }, [templateId]);

  // Debounced Slug Validation
  useEffect(() => {
    if (!slug) {
      setSlugAvailable(null);
      return;
    }

    if (slug === initialSlug) {
      setSlugAvailable(true);
      return;
    }

    setIsValidatingSlug(true);
    const delayDebounceFn = setTimeout(async () => {
      try {
        const res = await apiFetch(`/admin/website/check-slug?slug=${slug}`, { skipCache: true });
        if (res.ok) {
          const result = await res.json();
          setSlugAvailable(result.available);
        } else {
          setSlugAvailable(false);
        }
      } catch (err) {
        setSlugAvailable(false);
      } finally {
        setIsValidatingSlug(false);
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [slug, initialSlug]);

  const handleSave = async () => {
    if (slugAvailable === false) {
      toast.error("Please choose an available subdomain before saving.");
      return;
    }
    try {
      setIsSaving(true);
      const payload = mapToApiPayload(data, templateId);

      const formData = new FormData();
      formData.append("slug", slug);
      formData.append("template_id", templateId);

      // Append JSON stringified sections
      Object.keys(payload).forEach(key => {
        if (key !== "template_id") {
          formData.append(key, JSON.stringify(payload[key]));
        }
      });

      // Append files with dynamic dot-notation paths
      if (logoFile && (logoFile instanceof Blob || logoFile instanceof File)) {
        formData.append("branding.logoUrl", logoFile);
      }
      if (heroImageFile && (heroImageFile instanceof Blob || heroImageFile instanceof File)) {
        formData.append("hero_section.heroBannerImage", heroImageFile);
      }
      if (aboutImageFile && (aboutImageFile instanceof Blob || aboutImageFile instanceof File)) {
        formData.append("about_section.aboutImage", aboutImageFile);
      }

      if (data.galleryImages && data.galleryImages.length > 0) {
        data.galleryImages.forEach((img, idx) => {
          if (img.file && (img.file instanceof Blob || img.file instanceof File)) {
            formData.append(`gallery_section.galleryImages.${idx}.url`, img.file, img.file.name);
          }
        });
      }

      if (data.doctors && data.doctors.length > 0) {
        data.doctors.forEach((doc, idx) => {
          if (doc.file && (doc.file instanceof Blob || doc.file instanceof File)) {
            formData.append(`doctors_section.doctors.${idx}.image`, doc.file, doc.file.name);
          }
        });
      }

      const res = await apiFetch("/admin/website", {
        method: "PUT",
        body: formData
      });
      const result = await res.json();
      if (res.ok && result.success) {
        toast.success("Changes saved successfully!");
        setInitialSlug(slug);
        setLogoFile(null);
        setHeroImageFile(null);
        setAboutImageFile(null);

        if (result.data) {
          const mappedData = mapFromApiPayload(result.data);
          setData({ ...initialConfig, ...mappedData });
        }
      } else {
        throw new Error(result.message || "Failed to save");
      }
    } catch (err) {
      toast.error("Error saving: " + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handlePublish = async () => {
    try {
      setIsPublishing(true);
      const res = await apiFetch("/admin/website/publish", { method: "POST" });
      const result = await res.json();
      if (res.ok && result.success) {
        const hostname = window.location.hostname;
        const currentSlug = slug || (data.clinicName || "clinic").toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

        let liveUrl = "";
        if (hostname === "localhost" || hostname === "127.0.0.1") {
          liveUrl = `http://${hostname}:3000/website/preview/${currentSlug}`;
        } else {
          liveUrl = `https://${currentSlug}.dentcare360.in`;
        }

        setPublishedUrl(liveUrl);
        toast.success("Website published successfully!");
      } else {
        throw new Error(result.message || "Failed to publish");
      }
    } catch (err) {
      toast.error("Error publishing: " + err.message);
    } finally {
      setIsPublishing(false);
    }
  };

  // Handler for nested field changes
  const updateField = (field, value) => {
    setData((prev) => ({ ...prev, [field]: value }));
  };

  const updateNestedField = (section, index, field, value) => {
    setData((prev) => {
      const list = [...prev[section]];
      list[index] = { ...list[index], [field]: value };
      return { ...prev, [section]: list };
    });
  };

  const resetToDefault = () => {
    setData(INITIAL_TEMPLATE_DATA[templateId] || INITIAL_TEMPLATE_DATA.royal_obsidian);
  };

  const copyConfiguration = () => {
    navigator.clipboard.writeText(JSON.stringify(data, null, 2));
    setCopiedConfig(true);
    setTimeout(() => setCopiedConfig(false), 2000);
  };

  // Scroll into view helper inside preview
  const scrollToSection = (sectionId) => {
    setActiveNav(sectionId);
    const element = document.getElementById(`preview-sec-${sectionId}`);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="h-screen flex flex-col bg-slate-50 text-slate-900 overflow-hidden font-sans">
      {/* Top Navigation Toolbar */}
      <header className="h-16 bg-white border-b border-slate-200 px-4 flex items-center justify-between shrink-0 z-30 shadow-md">
        <div className="flex items-center gap-3">
          <Link href="/dashboard/website">
            <Button variant="ghost" size="sm" className="text-slate-700 hover:text-slate-900 hover:bg-slate-100 gap-1.5">
              <ArrowLeft size={16} />
              <span className="hidden sm:inline font-semibold">Back to Templates</span>
            </Button>
          </Link>
          <div className="h-4 w-px bg-slate-200 hidden sm:block"></div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-600 font-medium">Template:</span>
            <span className="text-xs font-bold text-slate-700 bg-slate-200 px-2.5 py-1 rounded-md border border-slate-300 shadow-sm">
              {TEMPLATE_NAMES[templateId] || "Custom Template"}
            </span>
          </div>
        </div>

        {/* Device Switcher */}
        <div className="hidden md:flex items-center gap-1 bg-slate-50 p-1 rounded-xl border border-slate-200">
          <button
            onClick={() => setDeviceMode("desktop")}
            className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${deviceMode === "desktop" ? "bg-slate-200 text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-800"
              }`}
            title="Desktop View"
          >
            <Monitor size={16} />
            <span>Desktop</span>
          </button>
          <button
            onClick={() => setDeviceMode("tablet")}
            className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${deviceMode === "tablet" ? "bg-slate-200 text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-800"
              }`}
            title="Tablet View (768px)"
          >
            <Tablet size={16} />
            <span>Tablet</span>
          </button>
          <button
            onClick={() => setDeviceMode("mobile")}
            className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${deviceMode === "mobile" ? "bg-slate-200 text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-800"
              }`}
            title="Mobile View (375px)"
          >
            <Smartphone size={16} />
            <span>Mobile</span>
          </button>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <Button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            variant="outline"
            size="sm"
            className={`border-slate-300 text-slate-800 hover:bg-slate-100 gap-1.5 ${isSidebarOpen ? "bg-slate-200" : ""}`}
          >
            <Sliders size={15} />
            <span className="hidden sm:inline">{isSidebarOpen ? "Hide Editor" : "Show Editor"}</span>
          </Button>

          <Button
            onClick={resetToDefault}
            variant="ghost"
            size="sm"
            className="text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            title="Reset All Changes"
          >
            <RotateCcw size={15} />
          </Button>

          <Button
            onClick={copyConfiguration}
            size="sm"
            className="bg-slate-200 hover:bg-slate-300 text-slate-900 border-slate-300 border font-bold gap-1.5 px-4 shadow-sm"
          >
            {copiedConfig ? <Check size={15} /> : <Copy size={15} />}
            <span>{copiedConfig ? "Config Copied!" : "Export Config"}</span>
          </Button>
        </div>
      </header>

      {/* Main Workspace Area */}
      <div className="flex-1 flex overflow-hidden relative bg-slate-50">
        {/* Customizer Sidebar */}
        <aside
          className={`flex flex-col gap-3 p-4 transition-all duration-300 z-20 shrink-0 border-r border-slate-200 ${isSidebarOpen ? "w-full md:w-96 translate-x-0" : "w-0 overflow-hidden px-0 -translate-x-full"
            }`}
        >
          {/* Sidebar Navigation Tabs */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-2 flex flex-wrap gap-1 shrink-0">
            {activeTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 min-w-[70px] text-center px-2 py-1.5 rounded-lg text-xs font-bold transition-all border ${activeTab === tab.id
                  ? theme.activeTabClass
                  : "border-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-800"
                  }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Form Fields Body */}
          <div key={activeTab} className="bg-white rounded-xl shadow-sm border border-slate-200 flex-1 overflow-y-auto p-5 space-y-6 text-slate-800 text-xs scrollbar-thin scrollbar-thumb-slate-200 animate-fade-in-up">
            {/* BRANDING TAB */}
            {activeTab === "branding" && (
              <div className="space-y-4">
                <h3 className={`text-sm font-bold ${theme.text} uppercase tracking-wider border-b border-slate-200 pb-2`}>
                  Clinic Branding & Aesthetics
                </h3>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Clinic Name (Line 1)</label>
                  <input
                    type="text"
                    value={data.clinicName || ""}
                    onChange={(e) => updateField("clinicName", e.target.value)}
                    className={`w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 ${theme.inputFocus} focus:outline-none`}
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Website Subdomain / Slug</label>
                  <div className="flex items-center">
                    <div className="relative flex-1">
                      <input
                        type="text"
                        value={slug}
                        onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                        className={`w-full bg-slate-50 border border-slate-200 rounded-l-lg p-2.5 pr-10 text-slate-900 ${theme.inputFocus} focus:outline-none`}
                        placeholder="e.g. my-clinic-name"
                      />
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center">
                        {isValidatingSlug && <RefreshCw size={16} className="animate-spin text-slate-400" />}
                        {!isValidatingSlug && slugAvailable === true && <Check size={16} className="text-emerald-500 font-bold" />}
                        {!isValidatingSlug && slugAvailable === false && <X size={16} className="text-red-500 font-bold" />}
                      </div>
                    </div>
                    <span className="bg-slate-100 border border-l-0 border-slate-200 rounded-r-lg p-2.5 text-slate-500 text-xs font-medium select-none whitespace-nowrap">
                      .dentcare360.in
                    </span>
                  </div>
                  {slugAvailable === false && (
                    <p className="text-red-500 text-[10px] mt-1 font-semibold">This subdomain is already taken</p>
                  )}
                  {slugAvailable === true && slug !== initialSlug && (
                    <p className="text-emerald-500 text-[10px] mt-1 font-semibold">This subdomain is available!</p>
                  )}
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Clinic Logo</label>
                  <input
                    key="logo-upload"
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) {
                        const localUrl = URL.createObjectURL(file);
                        updateField("logoUrl", localUrl);
                        setLogoFile(file);
                      }
                    }}
                    className={`w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-900 ${theme.inputFocus} focus:outline-none`}
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={data.phone || ""}
                    onChange={(e) => updateField("phone", e.target.value)}
                    className={`w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 ${theme.inputFocus} focus:outline-none`}
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">WhatsApp Number</label>
                  <input
                    type="text"
                    placeholder="e.g. +919876543210"
                    value={data.whatsappNumber || ""}
                    onChange={(e) => updateField("whatsappNumber", e.target.value)}
                    className={`w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 ${theme.inputFocus} focus:outline-none`}
                  />
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Email Address</label>
                  <input
                    type="text"
                    value={data.email || ""}
                    onChange={(e) => updateField("email", e.target.value)}
                    className={`w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 ${theme.inputFocus} focus:outline-none`}
                  />
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Clinic Address</label>
                  <input
                    type="text"
                    value={data.address || ""}
                    onChange={(e) => updateField("address", e.target.value)}
                    className={`w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 ${theme.inputFocus} focus:outline-none`}
                  />
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Working Hours</label>
                  <input
                    type="text"
                    value={data.workingHours}
                    onChange={(e) => updateField("workingHours", e.target.value)}
                    className={`w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 ${theme.inputFocus} focus:outline-none`}
                  />
                </div>
              </div>
            )}

            {/* HERO TAB */}
            {activeTab === "hero" && (
              <div className="space-y-4">
                <h3 className={`text-sm font-bold ${theme.text} uppercase tracking-wider border-b border-slate-200 pb-2`}>
                  Hero Section Content
                </h3>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Eyebrow Tag</label>
                  <input
                    type="text"
                    value={data.heroEyebrow || ""}
                    onChange={(e) => updateField("heroEyebrow", e.target.value)}
                    className={`w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 ${theme.inputFocus} focus:outline-none`}
                  />
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Hero Main Title</label>
                  <textarea
                    rows={2}
                    value={data.heroTitle || ""}
                    onChange={(e) => updateField("heroTitle", e.target.value)}
                    className={`w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 ${theme.inputFocus} focus:outline-none`}
                  />
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Hero Description</label>
                  <textarea
                    rows={3}
                    value={data.heroSubtitle || ""}
                    onChange={(e) => updateField("heroSubtitle", e.target.value)}
                    className={`w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 ${theme.inputFocus} focus:outline-none`}
                  />
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Hero Image</label>
                  <input
                    key="hero-image-upload"
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) {
                        const localUrl = URL.createObjectURL(file);
                        updateField("heroBannerImage", localUrl);
                        setHeroImageFile(file);
                      }
                    }}
                    className={`w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-900 ${theme.inputFocus} focus:outline-none`}
                  />
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Primary CTA Button</label>
                  <input
                    type="text"
                    value={data.heroPrimaryCta || ""}
                    onChange={(e) => updateField("heroPrimaryCta", e.target.value)}
                    className={`w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 ${theme.inputFocus} focus:outline-none`}
                  />
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Secondary CTA Button</label>
                  <input
                    type="text"
                    value={data.heroSecondaryCta || ""}
                    onChange={(e) => updateField("heroSecondaryCta", e.target.value)}
                    className={`w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 ${theme.inputFocus} focus:outline-none`}
                  />
                </div>

                {/* Hero Badges Editor */}
                <div className="pt-2">
                  <label className={`block ${theme.text} font-bold mb-2`}>Hero Feature Badges</label>
                  <div className="space-y-3">
                    {data.heroBadges.map((badge, idx) => (
                      <div key={badge.id} className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                        <input
                          type="text"
                          value={badge.title}
                          onChange={(e) => updateNestedField("heroBadges", idx, "title", e.target.value)}
                          className={`w-full bg-white border border-slate-200 rounded p-1.5 ${theme.text} font-bold`}
                        />
                        <input
                          type="text"
                          value={badge.desc}
                          onChange={(e) => updateNestedField("heroBadges", idx, "desc", e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-700 text-[11px]"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* STATS TAB */}
            {activeTab === "stats" && (
              <div className="space-y-4">
                <h3 className={`text-sm font-bold ${theme.text} uppercase tracking-wider border-b border-slate-200 pb-2`}>
                  Stats Counter Bar
                </h3>
                {data.stats.map((stat, idx) => (
                  <div key={stat.id} className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                    <label className="block text-slate-600 font-semibold">Stat #{idx + 1}</label>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Number (e.g. 15+)"
                        value={stat.number}
                        onChange={(e) => updateNestedField("stats", idx, "number", e.target.value)}
                        className={`bg-white border border-slate-200 rounded p-2 ${theme.text} font-bold text-sm`}
                      />
                      <input
                        type="text"
                        placeholder="Label"
                        value={stat.label}
                        onChange={(e) => updateNestedField("stats", idx, "label", e.target.value)}
                        className="bg-white border border-slate-200 rounded p-2 text-slate-700 text-xs"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* ABOUT TAB */}
            {activeTab === "about" && (
              <div className="space-y-4">
                <h3 className={`text-sm font-bold ${theme.text} uppercase tracking-wider border-b border-slate-200 pb-2`}>
                  About Section
                </h3>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Section Title</label>
                  <input
                    type="text"
                    value={data.aboutTitle}
                    onChange={(e) => updateField("aboutTitle", e.target.value)}
                    className={`w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 ${theme.inputFocus} focus:outline-none`}
                  />
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">About Image</label>
                  <input
                    key="about-image-upload"
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) {
                        const localUrl = URL.createObjectURL(file);
                        updateField("aboutImage", localUrl);
                        setAboutImageFile(file);
                      }
                    }}
                    className={`w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-900 ${theme.inputFocus} focus:outline-none`}
                  />
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Description Paragraph</label>
                  <textarea
                    rows={4}
                    value={data.aboutDescription}
                    onChange={(e) => updateField("aboutDescription", e.target.value)}
                    className={`w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 ${theme.inputFocus} focus:outline-none`}
                  />
                </div>

                {/* About Features */}
                <div className="pt-2">
                  <label className={`block ${theme.text} font-bold mb-2`}>Key Highlights</label>
                  <div className="space-y-3">
                    {data.aboutFeatures.map((feat, idx) => (
                      <div key={feat.id} className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                        <input
                          type="text"
                          value={feat.title}
                          onChange={(e) => updateNestedField("aboutFeatures", idx, "title", e.target.value)}
                          className={`w-full bg-white border border-slate-200 rounded p-1.5 ${theme.text} font-bold`}
                        />
                        <input
                          type="text"
                          value={feat.desc}
                          onChange={(e) => updateNestedField("aboutFeatures", idx, "desc", e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded p-1.5 text-slate-700 text-[11px]"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* SERVICES TAB */}
            {activeTab === "services" && (
              <div className="space-y-4">
                <h3 className={`text-sm font-bold ${theme.text} uppercase tracking-wider border-b border-slate-200 pb-2`}>
                  Services Offered
                </h3>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Services Title</label>
                  <input
                    type="text"
                    value={data.servicesTitle}
                    onChange={(e) => updateField("servicesTitle", e.target.value)}
                    className={`w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 ${theme.inputFocus} focus:outline-none`}
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 pt-2">
                  {data.services.map((srv, idx) => (
                    <div key={srv.id} className={`p-3 bg-slate-50 border ${theme.cardBorder} rounded-lg flex flex-col gap-2 group`}>
                      <div className="flex items-center justify-between">
                        <span className={`font-bold ${theme.text}`}>Service #{idx + 1}</span>
                        <button
                          onClick={() => setData(prev => ({
                            ...prev,
                            services: prev.services.filter((_, i) => i !== idx)
                          }))}
                          className="p-1 text-slate-400 hover:text-red-500 transition-all opacity-0 group-hover:opacity-100"
                          title="Remove Service"
                        >
                          <X size={16} />
                        </button>
                      </div>
                      <input
                        type="text"
                        value={srv.title}
                        onChange={(e) => updateNestedField("services", idx, "title", e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded p-2 text-slate-900 font-bold"
                      />
                      <textarea
                        rows={2}
                        value={srv.desc}
                        onChange={(e) => updateNestedField("services", idx, "desc", e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded p-2 text-slate-700 text-xs"
                      />
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => setData(prev => ({
                    ...prev,
                    services: [...prev.services, { id: Date.now(), title: "New Service", desc: "Service description", icon: "Star" }]
                  }))}
                  className={`w-full mt-3 py-3 border-2 border-dashed border-slate-300 rounded-lg text-slate-500 font-bold flex items-center justify-center gap-2 hover:bg-slate-50 ${theme.text} transition-colors`}
                >
                  <Plus size={16} /> Add New Service
                </button>
              </div>
            )}

            {/* DOCTORS TAB */}
            {activeTab === "doctors" && (
              <div className="space-y-4">
                <h3 className={`text-sm font-bold ${theme.text} uppercase tracking-wider border-b border-slate-200 pb-2`}>
                  Meet Our Doctors
                </h3>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Doctors Title</label>
                  <input
                    type="text"
                    value={data.doctorsTitle}
                    onChange={(e) => updateField("doctorsTitle", e.target.value)}
                    className={`w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 ${theme.inputFocus} focus:outline-none`}
                  />
                </div>

                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEndDoctors}>
                  <div className="pt-2">
                    <label className="block text-slate-600 font-semibold mb-1 col-span-2">Doctors List</label>
                    <SortableContext items={(data.doctors || []).map(doc => doc.id || doc.name)} strategy={rectSortingStrategy}>
                      <div className="grid grid-cols-2 gap-3">
                        {(data.doctors || []).map((doc, idx) => (
                          <SortableDoctorItem
                            key={doc.id || doc.name}
                            doc={doc}
                            index={idx}
                            theme={theme}
                            onRemove={(i) => {
                              setData(prev => ({
                                ...prev,
                                doctors: prev.doctors.filter((_, idx2) => idx2 !== i)
                              }));
                            }}
                          />
                        ))}
                      </div>
                    </SortableContext>
                  </div>
                </DndContext>

                <button
                  onClick={() => setIsDoctorModalOpen(true)}
                  className={`w-full mt-3 py-3 border-2 border-dashed border-slate-300 rounded-lg text-slate-500 font-bold flex items-center justify-center gap-2 hover:bg-slate-50 ${theme.text} transition-colors`}
                >
                  <Plus size={16} /> Add New Doctor
                </button>
              </div>
            )}

            {/* GALLERY TAB */}
            {activeTab === "gallery" && (
              <div className="space-y-4">
                <h3 className={`text-sm font-bold ${theme.text} uppercase tracking-wider border-b border-slate-200 pb-2`}>
                  Gallery Section
                </h3>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Gallery Title</label>
                  <input
                    type="text"
                    value={data.galleryTitle}
                    onChange={(e) => updateField("galleryTitle", e.target.value)}
                    className={`w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 ${theme.inputFocus} focus:outline-none`}
                  />
                </div>

                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEndGallery}>
                  <div className="pt-2">
                    <label className="block text-slate-600 font-semibold mb-1 col-span-2">Gallery Images</label>
                    <SortableContext items={(data.galleryImages || []).map(img => img.id || img.url)} strategy={rectSortingStrategy}>
                      <div className="grid grid-cols-2 gap-3">
                        {(data.galleryImages || []).map((img, idx) => (
                          <SortableGalleryItem
                            key={img.id || img.url}
                            img={img}
                            index={idx}
                            theme={theme}
                            onRemove={(i) => {
                              setData(prev => ({
                                ...prev,
                                galleryImages: prev.galleryImages.filter((_, idx2) => idx2 !== i)
                              }));
                            }}
                          />
                        ))}
                      </div>
                    </SortableContext>
                  </div>
                </DndContext>

                <button
                  onClick={() => setIsGalleryModalOpen(true)}
                  className={`w-full mt-3 py-3 border-2 border-dashed border-slate-300 rounded-lg text-slate-500 font-bold flex items-center justify-center gap-2 hover:bg-slate-50 ${theme.text} transition-colors`}
                >
                  <Plus size={16} /> Add New Image
                </button>
              </div>
            )}

            {/* REVIEWS TAB */}
            {activeTab === "testimonials" && (
              <div className="space-y-4">
                <h3 className={`text-sm font-bold ${theme.text} uppercase tracking-wider border-b border-slate-200 pb-2`}>
                  Patient Reviews
                </h3>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Testimonials Header</label>
                  <input
                    type="text"
                    value={data.testimonialsTitle}
                    onChange={(e) => updateField("testimonialsTitle", e.target.value)}
                    className={`w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 ${theme.inputFocus} focus:outline-none`}
                  />
                </div>

                <div className="space-y-3">
                  {data.testimonials.map((t, idx) => (
                    <div key={t.id} className={`p-3 bg-slate-50 border ${theme.cardBorder} rounded-lg space-y-2`}>
                      <input
                        type="text"
                        placeholder="Patient Name"
                        value={t.name}
                        onChange={(e) => updateNestedField("testimonials", idx, "name", e.target.value)}
                        className={`w-full bg-white border border-slate-200 rounded p-2 ${theme.text} font-bold`}
                      />
                      <textarea
                        rows={2}
                        placeholder="Review Text"
                        value={t.text}
                        onChange={(e) => updateNestedField("testimonials", idx, "text", e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded p-2 text-slate-700 text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* BRANCHES TAB */}
            {activeTab === "branches" && (
              <div className="space-y-4">
                <h3 className={`text-sm font-bold ${theme.text} uppercase tracking-wider border-b border-slate-200 pb-2`}>
                  Branches Information
                </h3>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Section Title</label>
                  <input
                    type="text"
                    value={data.branchesTitle || "Our Branches"}
                    onChange={(e) => updateField("branchesTitle", e.target.value)}
                    className={`w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 ${theme.inputFocus} focus:outline-none`}
                  />
                </div>

                <div className="pt-2">
                  <label className="block text-slate-600 font-semibold mb-2">Branches List</label>
                  <div className="space-y-4">
                    {(data.branches || []).map((branch, idx) => (
                      <div key={branch.id || idx} className="bg-slate-50 border border-slate-200 rounded-lg p-4 relative group">
                        <div className="grid grid-cols-1 gap-3">
                          <div>
                            <label className="block text-slate-500 text-xs font-semibold mb-1">Branch Name</label>
                            <input
                              type="text"
                              value={branch.name}
                              onChange={(e) => {
                                const newBranches = [...(data.branches || [])];
                                newBranches[idx].name = e.target.value;
                                updateField("branches", newBranches);
                              }}
                              className={`w-full bg-white border border-slate-200 rounded p-2 text-slate-700 text-sm ${theme.inputFocus} focus:outline-none`}
                            />
                          </div>
                          <div>
                            <label className="block text-slate-500 text-xs font-semibold mb-1">Mobile Number</label>
                            <input
                              type="text"
                              value={branch.phone}
                              onChange={(e) => {
                                const newBranches = [...(data.branches || [])];
                                newBranches[idx].phone = e.target.value;
                                updateField("branches", newBranches);
                              }}
                              className={`w-full bg-white border border-slate-200 rounded p-2 text-slate-700 text-sm ${theme.inputFocus} focus:outline-none`}
                            />
                          </div>
                          <div>
                            <label className="block text-slate-500 text-xs font-semibold mb-1">Address</label>
                            <textarea
                              rows={2}
                              value={branch.address}
                              onChange={(e) => {
                                const newBranches = [...(data.branches || [])];
                                newBranches[idx].address = e.target.value;
                                updateField("branches", newBranches);
                              }}
                              className={`w-full bg-white border border-slate-200 rounded p-2 text-slate-700 text-sm ${theme.inputFocus} focus:outline-none`}
                            />
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            const newBranches = [...(data.branches || [])];
                            newBranches.splice(idx, 1);
                            updateField("branches", newBranches);
                          }}
                          className="absolute top-2 right-2 p-1.5 bg-white rounded-md shadow-sm text-slate-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                          title="Remove Branch"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={() => {
                      const newBranches = [...(data.branches || [])];
                      newBranches.push({ id: Date.now(), name: "New Branch", phone: "", address: "" });
                      updateField("branches", newBranches);
                    }}
                    className={`mt-4 w-full py-3 rounded-lg border-2 border-dashed border-slate-300 text-slate-500 font-semibold hover:border-slate-400 hover:bg-slate-50 transition-colors flex items-center justify-center gap-2`}
                  >
                    + Add New Branch
                  </button>
                </div>
              </div>
            )}

            {/* CONTACT TAB */}
            {activeTab === "contact" && (
              <div className="space-y-4">
                <h3 className={`text-sm font-bold ${theme.text} uppercase tracking-wider border-b border-slate-200 pb-2`}>
                  Contact & Booking
                </h3>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Section Title</label>
                  <input
                    type="text"
                    value={data.contactTitle}
                    onChange={(e) => updateField("contactTitle", e.target.value)}
                    className={`w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 ${theme.inputFocus} focus:outline-none`}
                  />
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Submit Button Label</label>
                  <input
                    type="text"
                    value={data.contactSubmitText}
                    onChange={(e) => updateField("contactSubmitText", e.target.value)}
                    className={`w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 ${theme.inputFocus} focus:outline-none`}
                  />
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="pt-6 mt-6 border-t border-slate-200 flex flex-col gap-3">
              <button
                onClick={handleSave}
                disabled={isSaving}
                className={`w-full flex items-center justify-center bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-300 font-bold py-3 gap-2 rounded-xl transition-all`}
              >
                {isSaving ? <RefreshCw className="animate-spin" size={18} /> : <CheckCircle2 size={18} />}
                {isSaving ? "Saving..." : "Save Draft"}
              </button>
              <button
                onClick={handlePublish}
                disabled={isPublishing}
                className={`w-full flex items-center justify-center ${theme.activeTabClass} hover:opacity-90 font-bold py-3 gap-2 rounded-xl transition-all`}
              >
                {isPublishing ? <RefreshCw className="animate-spin" size={18} /> : <Globe size={18} />}
                {isPublishing ? "Publishing..." : "Publish Website"}
              </button>

              {publishedUrl && (
                <div className="mt-4 p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
                  <p className="text-emerald-800 text-sm font-semibold mb-2">Live Website URL</p>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value={publishedUrl}
                      className="flex-1 bg-white border border-emerald-100 rounded-lg p-2 text-sm text-slate-700 outline-none"
                    />
                    <Button
                      size="icon"
                      variant="outline"
                      className="bg-white border-emerald-200 hover:bg-emerald-50 text-emerald-600"
                      onClick={() => {
                        navigator.clipboard.writeText(publishedUrl);
                        toast.success("URL copied to clipboard!");
                      }}
                    >
                      <Copy size={16} />
                    </Button>
                  </div>
                  <a
                    href={publishedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 block text-center w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg transition-colors"
                  >
                    Visit Website
                  </a>
                </div>
              )}
            </div>
          </div>
        </aside>

        {/* Live Website Canvas Area */}
        <main key={templateId} className="flex-1 bg-slate-50 overflow-y-auto p-2 sm:p-6 flex justify-center items-start scrollbar-thin animate-fade-in-up">
          {templateId === "apex_modern" ? (
            <ApexModernTemplate data={data} deviceMode={deviceMode} activeTab={activeTab} />
          ) : templateId === "nordic_pure" ? (
            <NordicPureTemplate data={data} deviceMode={deviceMode} activeTab={activeTab} />
          ) : (
            <RoyalObsidianTemplate data={data} deviceMode={deviceMode} activeTab={activeTab} />
          )}
        </main>
      </div>

      {/* APPOINTMENT MODAL SIMULATION */}
      {isBookingOpen && (
        <div className="fixed inset-0 z-50 bg-slate-50/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-teal-500/30 w-full max-w-md rounded-2xl p-6 space-y-5 shadow-2xl relative">
            <button
              onClick={() => setIsBookingOpen(false)}
              className="absolute top-4 right-4 text-slate-600 hover:text-slate-900"
            >
              <X size={18} />
            </button>

            <div className="space-y-1">
              <div className={`text-xs font-bold ${theme.text} uppercase tracking-widest`}>Book Appointment</div>
              <h3 className="text-xl font-bold text-slate-900 font-sans">Schedule Your Visit</h3>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-600 mb-1 font-semibold">Patient Full Name</label>
                <input
                  type="text"
                  placeholder="e.g. John Doe"
                  className={`w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 focus:outline-none ${theme.inputFocus}`}
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1 font-semibold">Phone Number</label>
                <input
                  type="text"
                  placeholder="+91 98765 43210"
                  className={`w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 focus:outline-none ${theme.inputFocus}`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1 font-semibold">Preferred Date</label>
                  <input
                    type="date"
                    className={`w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 focus:outline-none ${theme.inputFocus}`}
                  />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1 font-semibold">Preferred Time</label>
                  <input
                    type="time"
                    className={`w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 focus:outline-none ${theme.inputFocus}`}
                  />
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                alert("Appointment Booked Successfully! (Frontend Simulation)");
                setIsBookingOpen(false);
              }}
              className={`w-full bg-teal-500/10 hover:bg-teal-500/20 ${theme.text} border border-teal-500/30 font-bold text-xs py-3 rounded-lg shadow-sm flex items-center justify-center gap-2 uppercase tracking-wider transition-all`}
            >
              <CheckCircle2 size={16} />
              <span>Confirm Appointment</span>
            </button>
          </div>
        </div>
      )}

      {/* Gallery Add Image Modal */}
      {isGalleryModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 z-[100] flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col animate-slideUp">
            <div className="p-4 sm:p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h2 className={`text-xl font-bold ${theme.text}`}>Add New Image</h2>
              <button
                onClick={() => setIsGalleryModalOpen(false)}
                className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-500 hover:text-slate-900"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-4 sm:p-6 space-y-4">
              <div>
                <label className="block text-slate-600 mb-1 font-semibold">Upload Image</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                      const localUrl = URL.createObjectURL(file);
                      setNewGalleryImage(prev => ({ ...prev, url: localUrl, file }));
                    }
                  }}
                  className={`w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-900 focus:outline-none ${theme.inputFocus}`}
                />
              </div>
              {newGalleryImage.url && (
                <div className="mt-3 relative w-full h-48 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 flex items-center justify-center p-2">
                  <img src={newGalleryImage.url} alt="Preview" className="max-h-full max-w-full object-contain drop-shadow-sm rounded" />
                </div>
              )}

              <div>
                <label className="block text-slate-600 mb-1 font-semibold">Image Name / Title</label>
                <input
                  type="text"
                  placeholder="e.g. Modern Operatory"
                  value={newGalleryImage.title}
                  onChange={(e) => setNewGalleryImage(prev => ({ ...prev, title: e.target.value }))}
                  className={`w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 focus:outline-none ${theme.inputFocus}`}
                />
              </div>
            </div>

            <div className="p-4 border-t border-slate-100 flex gap-3 justify-end bg-slate-50">
              <button
                onClick={() => setIsGalleryModalOpen(false)}
                className="px-4 py-2 font-bold text-slate-500 hover:text-slate-700 hover:bg-slate-200/50 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setData(prev => ({
                    ...prev,
                    galleryImages: [...prev.galleryImages, {
                      id: Date.now(),
                      url: newGalleryImage.url || "/templates/mod_gallery1.png",
                      title: newGalleryImage.title || "New Image",
                      file: newGalleryImage.file
                    }]
                  }));
                  setNewGalleryImage({ url: "", title: "" });
                  setIsGalleryModalOpen(false);
                }}
                className={`px-6 py-2 ${theme.activeTabClass} hover:opacity-90 font-bold rounded-lg transition-all`}
              >
                Add Image
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Doctor Add Modal */}
      {isDoctorModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 z-[100] flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col animate-slideUp">
            <div className="p-4 sm:p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h2 className={`text-xl font-bold ${theme.text}`}>Add New Doctor</h2>
              <button
                onClick={() => setIsDoctorModalOpen(false)}
                className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-500 hover:text-slate-900"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-4 sm:p-6 space-y-4 max-h-[60vh] overflow-y-auto">
              <div>
                <label className="block text-slate-600 mb-1 font-semibold">Doctor Image</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                      const localUrl = URL.createObjectURL(file);
                      setNewDoctor(prev => ({ ...prev, image: localUrl, file }));
                    }
                  }}
                  className={`w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-900 focus:outline-none ${theme.inputFocus}`}
                />
              </div>
              {newDoctor.image && (
                <div className="mt-3 relative w-full h-48 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 flex items-center justify-center p-2">
                  <img src={newDoctor.image} alt="Preview" className="max-h-full max-w-full object-contain drop-shadow-sm rounded" />
                </div>
              )}

              <div>
                <label className="block text-slate-600 mb-1 font-semibold">Name</label>
                <input
                  type="text"
                  placeholder="e.g. Dr. Sarah Johnson"
                  value={newDoctor.name}
                  onChange={(e) => setNewDoctor(prev => ({ ...prev, name: e.target.value }))}
                  className={`w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 focus:outline-none ${theme.inputFocus}`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1 font-semibold">Degree</label>
                  <input
                    type="text"
                    placeholder="e.g. MDS"
                    value={newDoctor.degree}
                    onChange={(e) => setNewDoctor(prev => ({ ...prev, degree: e.target.value }))}
                    className={`w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 focus:outline-none ${theme.inputFocus}`}
                  />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1 font-semibold">Specialty</label>
                  <input
                    type="text"
                    placeholder="e.g. Orthodontist"
                    value={newDoctor.spec}
                    onChange={(e) => setNewDoctor(prev => ({ ...prev, spec: e.target.value }))}
                    className={`w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 focus:outline-none ${theme.inputFocus}`}
                  />
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-slate-100 flex gap-3 justify-end bg-slate-50">
              <button
                onClick={() => setIsDoctorModalOpen(false)}
                className="px-4 py-2 font-bold text-slate-500 hover:text-slate-700 hover:bg-slate-200/50 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setData(prev => ({
                    ...prev,
                    doctors: [...(prev.doctors || []), {
                      id: Date.now(),
                      name: newDoctor.name || "New Doctor",
                      degree: newDoctor.degree || "BDS",
                      spec: newDoctor.spec || "Dentist",
                      image: newDoctor.image || "/templates/mod_doc1.png",
                      file: newDoctor.file
                    }]
                  }));
                  setNewDoctor({ name: "", degree: "", spec: "", image: "" });
                  setIsDoctorModalOpen(false);
                }}
                className={`px-6 py-2 ${theme.activeTabClass} hover:opacity-90 font-bold rounded-lg transition-all`}
              >
                Add Doctor
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function WebsiteCustomizerPage() {
  return (
    <Suspense fallback={
      <div className="h-[70vh] flex items-center justify-center flex-col gap-3">
        <RefreshCw className="animate-spin text-teal-500" size={32} />
        <span className="text-sm text-slate-600 font-semibold">Loading Customizer...</span>
      </div>
    }>
      <CustomizerContent />
    </Suspense>
  );
}
