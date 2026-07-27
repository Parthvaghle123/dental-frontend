"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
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
import { Button } from "@/components/ui/button";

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

  const isDesktopFrame = deviceMode === "desktop";
  const isTabletFrame = deviceMode === "tablet";
  const isMobileFrame = deviceMode === "mobile";

  // Template State
  const initialConfig = INITIAL_TEMPLATE_DATA[templateId] || INITIAL_TEMPLATE_DATA.royal_obsidian;
  const [data, setData] = useState(initialConfig);

  // Sync template if template query param changes
  useEffect(() => {
    if (INITIAL_TEMPLATE_DATA[templateId]) {
      setData(INITIAL_TEMPLATE_DATA[templateId]);
    }
  }, [templateId]);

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
            <span className="text-xs font-bold text-teal-600 bg-teal-500/10 px-2.5 py-1 rounded-md border border-teal-500/20">
              Pearl White (Luxury Light)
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
            className="bg-teal-500/10 hover:bg-teal-500/20 text-teal-600 border border-teal-500/30 font-bold gap-1.5 px-4 shadow-sm"
          >
            {copiedConfig ? <Check size={15} /> : <Copy size={15} />}
            <span>{copiedConfig ? "Config Copied!" : "Export Config"}</span>
          </Button>
        </div>
      </header>

      {/* Main Workspace Area */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Customizer Sidebar */}
        <aside
          className={`bg-white border-r border-slate-200 flex flex-col transition-all duration-300 z-20 shrink-0 ${isSidebarOpen ? "w-full md:w-96 translate-x-0" : "w-0 overflow-hidden border-none -translate-x-full"
            }`}
        >
          {/* Sidebar Navigation Tabs */}
          <div className="p-3 border-b border-slate-200 flex gap-1 overflow-x-auto scrollbar-none">
            {[
              { id: "branding", label: "Branding" },
              { id: "hero", label: "Hero" },
              { id: "stats", label: "Stats" },
              { id: "about", label: "About" },
              { id: "services", label: "Services" },
              { id: "gallery", label: "Gallery" },
              { id: "testimonials", label: "Testimonials" },
              { id: "contact", label: "Contact" }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap border ${activeTab === tab.id
                    ? "bg-teal-600 text-white border-teal-700 shadow-md"
                    : "border-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-800"
                  }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Form Fields Body */}
          <div className="flex-1 overflow-y-auto p-5 space-y-6 text-slate-800 text-xs scrollbar-thin scrollbar-thumb-slate-800">
            {/* BRANDING TAB */}
            {activeTab === "branding" && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-teal-600 uppercase tracking-wider border-b border-slate-200 pb-2">
                  Clinic Branding & Aesthetics
                </h3>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Clinic Name (Line 1)</label>
                  <input
                    type="text"
                    value={data.clinicName}
                    onChange={(e) => updateField("clinicName", e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 focus:border-teal-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Clinic Subtitle (Line 2)</label>
                  <input
                    type="text"
                    value={data.clinicSub}
                    onChange={(e) => updateField("clinicSub", e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 focus:border-teal-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Primary Metallic Color</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={data.primaryColor}
                      onChange={(e) => updateField("primaryColor", e.target.value)}
                      className="w-10 h-10 rounded-lg cursor-pointer bg-slate-50 border border-slate-200 p-1"
                    />
                    <input
                      type="text"
                      value={data.primaryColor}
                      onChange={(e) => updateField("primaryColor", e.target.value)}
                      className="flex-1 bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={data.phone}
                    onChange={(e) => updateField("phone", e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 focus:border-teal-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Email Address</label>
                  <input
                    type="text"
                    value={data.email}
                    onChange={(e) => updateField("email", e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 focus:border-teal-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Clinic Address</label>
                  <input
                    type="text"
                    value={data.address}
                    onChange={(e) => updateField("address", e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 focus:border-teal-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Working Hours</label>
                  <input
                    type="text"
                    value={data.workingHours}
                    onChange={(e) => updateField("workingHours", e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 focus:border-teal-500 focus:outline-none"
                  />
                </div>
              </div>
            )}

            {/* HERO TAB */}
            {activeTab === "hero" && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-teal-600 uppercase tracking-wider border-b border-slate-200 pb-2">
                  Hero Section Content
                </h3>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Eyebrow Tag</label>
                  <input
                    type="text"
                    value={data.heroEyebrow}
                    onChange={(e) => updateField("heroEyebrow", e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 focus:border-teal-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Hero Main Title</label>
                  <textarea
                    rows={2}
                    value={data.heroTitle}
                    onChange={(e) => updateField("heroTitle", e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 focus:border-teal-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Hero Description</label>
                  <textarea
                    rows={3}
                    value={data.heroSubtitle}
                    onChange={(e) => updateField("heroSubtitle", e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 focus:border-teal-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Hero Image URL</label>
                  <input
                    type="text"
                    value={data.heroBannerImage || ""}
                    onChange={(e) => updateField("heroBannerImage", e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 focus:border-teal-500 focus:outline-none"
                    placeholder="/template/Luxry_1.png"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Primary CTA Button</label>
                  <input
                    type="text"
                    value={data.heroPrimaryCta}
                    onChange={(e) => updateField("heroPrimaryCta", e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 focus:border-teal-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Secondary CTA Button</label>
                  <input
                    type="text"
                    value={data.heroSecondaryCta}
                    onChange={(e) => updateField("heroSecondaryCta", e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 focus:border-teal-500 focus:outline-none"
                  />
                </div>

                {/* Hero Badges Editor */}
                <div className="pt-2">
                  <label className="block text-teal-600 font-bold mb-2">Hero Feature Badges</label>
                  <div className="space-y-3">
                    {data.heroBadges.map((badge, idx) => (
                      <div key={badge.id} className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                        <input
                          type="text"
                          value={badge.title}
                          onChange={(e) => updateNestedField("heroBadges", idx, "title", e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded p-1.5 text-teal-600 font-bold"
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
                <h3 className="text-sm font-bold text-teal-600 uppercase tracking-wider border-b border-slate-200 pb-2">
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
                        className="bg-white border border-slate-200 rounded p-2 text-teal-600 font-bold text-sm"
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
                <h3 className="text-sm font-bold text-teal-600 uppercase tracking-wider border-b border-slate-200 pb-2">
                  About Section
                </h3>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Section Title</label>
                  <input
                    type="text"
                    value={data.aboutTitle}
                    onChange={(e) => updateField("aboutTitle", e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 focus:border-teal-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">About Image URL</label>
                  <input
                    type="text"
                    value={data.aboutImage || ""}
                    onChange={(e) => updateField("aboutImage", e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 focus:border-teal-500 focus:outline-none"
                    placeholder="/template/Luxry_2.png"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Description Paragraph</label>
                  <textarea
                    rows={4}
                    value={data.aboutDescription}
                    onChange={(e) => updateField("aboutDescription", e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 focus:border-teal-500 focus:outline-none"
                  />
                </div>

                {/* About Features */}
                <div className="pt-2">
                  <label className="block text-teal-600 font-bold mb-2">Key Highlights</label>
                  <div className="space-y-3">
                    {data.aboutFeatures.map((feat, idx) => (
                      <div key={feat.id} className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                        <input
                          type="text"
                          value={feat.title}
                          onChange={(e) => updateNestedField("aboutFeatures", idx, "title", e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded p-1.5 text-teal-600 font-bold"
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
                <h3 className="text-sm font-bold text-teal-600 uppercase tracking-wider border-b border-slate-200 pb-2">
                  Services Offered
                </h3>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Services Title</label>
                  <input
                    type="text"
                    value={data.servicesTitle}
                    onChange={(e) => updateField("servicesTitle", e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 focus:border-teal-500 focus:outline-none"
                  />
                </div>

                <div className="space-y-3 pt-2">
                  {data.services.map((srv, idx) => (
                    <div key={srv.id} className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-teal-600">Service #{idx + 1}</span>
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
              </div>
            )}

            {/* GALLERY TAB */}
            {activeTab === "gallery" && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-teal-600 uppercase tracking-wider border-b border-slate-200 pb-2">
                  Gallery Section
                </h3>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Gallery Title</label>
                  <input
                    type="text"
                    value={data.galleryTitle}
                    onChange={(e) => updateField("galleryTitle", e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 focus:border-teal-500 focus:outline-none"
                  />
                </div>

                <div className="space-y-3 pt-2">
                  <label className="block text-slate-600 font-semibold mb-1">Gallery Images</label>
                  {data.galleryImages.map((img, idx) => (
                    <div key={img.id} className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                      <input
                        type="text"
                        placeholder="Image URL"
                        value={img.url}
                        onChange={(e) => updateNestedField("galleryImages", idx, "url", e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded p-2 text-xs text-slate-700"
                      />
                      <input
                        type="text"
                        placeholder="Image Title"
                        value={img.title}
                        onChange={(e) => updateNestedField("galleryImages", idx, "title", e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded p-2 text-xs text-slate-700"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* REVIEWS TAB */}
            {activeTab === "testimonials" && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-teal-600 uppercase tracking-wider border-b border-slate-200 pb-2">
                  Patient Reviews
                </h3>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Testimonials Header</label>
                  <input
                    type="text"
                    value={data.testimonialsTitle}
                    onChange={(e) => updateField("testimonialsTitle", e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 focus:border-teal-500 focus:outline-none"
                  />
                </div>

                <div className="space-y-3">
                  {data.testimonials.map((t, idx) => (
                    <div key={t.id} className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                      <input
                        type="text"
                        placeholder="Patient Name"
                        value={t.name}
                        onChange={(e) => updateNestedField("testimonials", idx, "name", e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded p-2 text-teal-600 font-bold"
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

            {/* CONTACT TAB */}
            {activeTab === "contact" && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-teal-600 uppercase tracking-wider border-b border-slate-200 pb-2">
                  Contact & Booking
                </h3>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Section Title</label>
                  <input
                    type="text"
                    value={data.contactTitle}
                    onChange={(e) => updateField("contactTitle", e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 focus:border-teal-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Submit Button Label</label>
                  <input
                    type="text"
                    value={data.contactSubmitText}
                    onChange={(e) => updateField("contactSubmitText", e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 focus:border-teal-500 focus:outline-none"
                  />
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Live Website Canvas Area */}
        <main className="flex-1 bg-slate-50 overflow-y-auto p-2 sm:p-6 flex justify-center items-start scrollbar-thin">
          <div
            className={`transition-all duration-300 bg-slate-50 border border-teal-500/20 rounded-2xl overflow-hidden flex flex-col text-slate-900 min-h-[90vh] ${deviceMode === "mobile"
                ? "w-[375px] my-4 mx-auto"
                : deviceMode === "tablet"
                  ? "w-[768px] my-4 mx-auto"
                  : "w-full flex-1"
              }`}
            // Removed inline font style to inherit from globals.css
          >
            {/* LUXURY TEMPLATE HEADER BAR */}
            <header className="relative z-40 bg-white/95 backdrop-blur-md border-b border-teal-500/20 px-3 sm:px-6 py-2.5 overflow-hidden">
              <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 w-full">
              {/* Logo */}
              <div className="flex items-center gap-2 cursor-pointer shrink min-w-0" onClick={() => scrollToSection("home")}>
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-600 shrink-0">
                  <Smile size={18} className="text-teal-600" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-extrabold tracking-wider text-teal-600 uppercase leading-none truncate">
                    {data.clinicName}
                  </div>
                  {!isMobileFrame && (
                    <div className="text-[9px] sm:text-[10px] tracking-widest text-slate-600 font-semibold uppercase mt-0.5 truncate">
                      {data.clinicSub}
                    </div>
                  )}
                </div>
              </div>

              {/* Desktop Nav Links (Only visible in Desktop Frame mode) */}
              {isDesktopFrame && (
                <nav className="hidden xl:flex items-center gap-5 text-xs font-bold tracking-widest text-slate-700">
                  {data.navLinks.map((link) => (
                    <button
                      key={link.id}
                      onClick={() => scrollToSection(link.id)}
                      className={`hover:text-teal-400 transition-colors uppercase py-1 whitespace-nowrap ${activeNav === link.id ? "text-teal-600 border-b-2 border-teal-400" : ""
                        }`}
                    >
                      {link.label}
                    </button>
                  ))}
                </nav>
              )}

              {/* Action Button & Hamburger Toggle */}
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <button
                  onClick={() => setIsBookingOpen(true)}
                  className="bg-teal-600 hover:bg-teal-700 text-white border border-teal-700 font-bold text-[11px] sm:text-xs px-2.5 sm:px-4 py-1.5 sm:py-2.5 rounded-lg shadow-md transition-all flex items-center gap-1 uppercase tracking-wider whitespace-nowrap"
                  title="Book Appointment"
                >
                  <Calendar size={13} />
                  <span className={isMobileFrame ? "hidden" : "inline"}>{data.ctaButtonText}</span>
                  {isMobileFrame && <span className="inline text-[10px] font-extrabold">BOOK</span>}
                </button>

                {/* Mobile & Tablet Hamburger Toggle */}
                {(!isDesktopFrame || true) && (
                  <button
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    className={`${isDesktopFrame ? "xl:hidden" : "block"} p-1.5 sm:p-2 rounded-lg bg-white border border-teal-500/30 text-teal-600 hover:bg-teal-500/10 transition-colors`}
                    aria-label="Toggle Menu"
                  >
                    {isMobileMenuOpen ? <X size={16} /> : <Menu size={16} />}
                  </button>
                )}
              </div>
              </div>
            </header>

            {/* Mobile / Tablet Dropdown Navigation */}
            {isMobileMenuOpen && (
              <div className="bg-white border-b border-teal-500/20 p-3 sm:p-4 space-y-3 shadow-2xl z-30 animate-fadeIn">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {data.navLinks.map((link) => (
                    <button
                      key={link.id}
                      onClick={() => {
                        scrollToSection(link.id);
                        setIsMobileMenuOpen(false);
                      }}
                      className={`p-2 sm:p-2.5 rounded-lg text-xs font-bold uppercase tracking-wider text-left transition-all ${activeNav === link.id
                          ? "bg-teal-500/20 text-teal-600 border border-teal-500/40"
                          : "bg-white/80 text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                        }`}
                    >
                      {link.label}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => {
                    setIsBookingOpen(true);
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full bg-teal-600 hover:bg-teal-700 text-white border border-teal-700 font-bold text-xs py-2.5 rounded-lg shadow-md flex items-center justify-center gap-2 uppercase tracking-wider"
                >
                  <Calendar size={14} />
                  <span>{data.ctaButtonText}</span>
                </button>
              </div>
            )}

            {/* HERO SECTION */}
            <section id="preview-sec-home" className="relative px-3 sm:px-8 pt-8 sm:pt-10 pb-12 sm:pb-14 border-b border-slate-200 overflow-hidden bg-gradient-to-b from-slate-50 via-white to-slate-100">
              <div className="absolute top-0 right-0 w-96 h-96 bg-teal-500/5 blur-3xl rounded-full pointer-events-none"></div>

              <div className={`grid grid-cols-1 ${isDesktopFrame ? "xl:grid-cols-12" : "grid-cols-1"} gap-6 sm:gap-8 items-stretch max-w-7xl mx-auto`}>
                {/* Left Hero Column */}
                <div className={`${isDesktopFrame ? "xl:col-span-7" : "col-span-1"} space-y-5 flex flex-col justify-between`}>
                  <div className="space-y-4">
                    <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-teal-500/10 text-teal-600 text-[10px] sm:text-xs font-bold tracking-widest uppercase border border-teal-500/30">
                      <Sparkles size={12} />
                      {data.heroEyebrow}
                    </div>

                    <h1 className={`font-extrabold tracking-tight text-slate-900 leading-tight font-sans ${isMobileFrame ? "text-xl sm:text-2xl" : "text-2xl sm:text-4xl xl:text-5xl"
                      }`}>
                      {data.heroTitle}
                    </h1>

                    <p className="text-slate-600 text-xs sm:text-sm leading-relaxed max-w-xl">
                      {data.heroSubtitle}
                    </p>

                    {/* Buttons */}
                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      <button
                        onClick={() => setIsBookingOpen(true)}
                        className="bg-teal-600 hover:bg-teal-700 text-white border border-teal-700 font-bold text-xs px-4 sm:px-5 py-2.5 sm:py-3 rounded-lg shadow-md transition-all flex items-center gap-1.5 uppercase tracking-wider"
                      >
                        <Calendar size={14} />
                        <span>{data.heroPrimaryCta}</span>
                      </button>

                      <button
                        onClick={() => alert("Simulating Video Player Modal")}
                        className="border border-teal-500/40 hover:bg-teal-500/10 text-teal-600 font-bold text-xs px-4 sm:px-5 py-2.5 sm:py-3 rounded-lg transition-all flex items-center gap-1.5 uppercase tracking-wider"
                      >
                        <Play size={14} className="fill-teal-400 text-teal-600" />
                        <span>{data.heroSecondaryCta}</span>
                      </button>
                    </div>
                  </div>

                  {/* Badges Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-3">
                    {data.heroBadges.map((b) => {
                      const IconComp = ICON_MAP[b.icon] || Sparkles;
                      return (
                        <div key={b.id} className="p-2.5 sm:p-3 bg-white/60 border border-slate-200/80 rounded-xl flex items-start gap-2.5">
                          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-600 shrink-0">
                            <IconComp size={15} />
                          </div>
                          <div>
                            <div className="text-xs font-bold text-slate-900">{b.title}</div>
                            <div className="text-[10px] text-slate-600 leading-tight mt-0.5">{b.desc}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Right Hero Column Image */}
                <div className={`${isDesktopFrame ? "xl:col-span-5" : "col-span-1"} relative flex flex-col h-full min-h-[260px] sm:min-h-[420px]`}>
                  <div className="relative rounded-2xl overflow-hidden border border-teal-500/30 shadow-2xl shadow-black/80 bg-white group flex-1 h-full min-h-[260px] sm:min-h-[420px]">
                    <img
                      src={data.heroBannerImage || "/template/Luxry_1.png"}
                      alt="Luxury Clinic Front"
                      className="w-full h-full min-h-[260px] sm:min-h-[420px] object-cover object-center group-hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                </div>
              </div>

              {/* STATS COUNTER BAR */}
              <div className={`mt-8 sm:mt-12 max-w-7xl mx-auto bg-white/90 border border-teal-500/20 rounded-2xl ${isMobileFrame ? "p-3 grid grid-cols-2 gap-2" : isTabletFrame ? "p-4 grid grid-cols-2 gap-4" : "p-6 grid grid-cols-2 md:grid-cols-4 gap-6"
                } text-center shadow-xl`}>
                {data.stats.map((st) => (
                  <div key={st.id} className="space-y-0.5 p-1 min-w-0">
                    <div className={`${isMobileFrame ? "text-base font-extrabold" : "text-xl sm:text-3xl font-black"} text-teal-600 font-sans leading-none`}>
                      {st.number}
                    </div>
                    <div className={`${isMobileFrame ? "text-[9px] tracking-tight" : "text-xs tracking-wider"} font-semibold text-slate-600 uppercase leading-tight truncate`}>
                      {st.label}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* ABOUT US SECTION */}
            <section id="preview-sec-about" className="px-4 sm:px-8 py-16 border-b border-slate-200 bg-white">
              <div className={`grid grid-cols-1 ${isDesktopFrame ? "xl:grid-cols-12" : "grid-cols-1"} gap-10 items-center max-w-7xl mx-auto`}>
                {/* Left Image */}
                <div className={`${isDesktopFrame ? "xl:col-span-5" : "col-span-1"} relative`}>
                  <div className="relative rounded-2xl overflow-hidden border border-teal-500/20 shadow-2xl">
                    <img
                      src={data.aboutImage || "/template/Luxry_2.png"}
                      alt="About Clinic"
                      className="w-full h-[320px] sm:h-[380px] object-cover"
                    />
                  </div>
                </div>

                {/* Right Text */}
                <div className={`${isDesktopFrame ? "xl:col-span-7" : "col-span-1"} space-y-5`}>
                  <div className="text-xs font-bold text-teal-600 uppercase tracking-widest">
                    — {data.aboutEyebrow}
                  </div>
                  <h2 className="text-2xl sm:text-4xl font-bold text-slate-900 font-sans">
                    {data.aboutTitle}
                  </h2>
                  <p className="text-slate-700 text-xs sm:text-sm leading-relaxed">
                    {data.aboutDescription}
                  </p>

                  {/* Highlights */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3">
                    {data.aboutFeatures.map((f) => (
                      <div key={f.id} className="p-3 bg-white/60 border border-slate-200 rounded-xl space-y-1">
                        <div className="text-xs font-bold text-teal-600">{f.title}</div>
                        <div className="text-[11px] text-slate-600">{f.desc}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* OUR SERVICES SECTION */}
            <section id="preview-sec-services" className="px-4 sm:px-8 py-16 border-b border-slate-200 bg-slate-50">
              <div className="max-w-7xl mx-auto space-y-10">
                <div className="text-center space-y-2 max-w-2xl mx-auto">
                  <div className="text-xs font-bold text-teal-600 uppercase tracking-widest">
                    — {data.servicesEyebrow}
                  </div>
                  <h2 className="text-2xl sm:text-4xl font-bold text-slate-900 font-sans">
                    {data.servicesTitle}
                  </h2>
                </div>

                {/* Services Grid */}
                <div className={`grid grid-cols-1 ${isMobileFrame ? "grid-cols-1" : isTabletFrame ? "grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3"} gap-6`}>
                  {data.services.map((srv) => {
                    const IconComponent = ICON_MAP[srv.icon] || Sparkles;
                    return (
                      <div
                        key={srv.id}
                        className="p-6 rounded-2xl bg-white/80 border border-teal-500/20 hover:border-teal-500/60 transition-all duration-300 group hover:-translate-y-1 shadow-lg space-y-4"
                      >
                        <div>
                          <h3 className="text-lg font-bold text-slate-900 group-hover:text-teal-400 transition-colors">
                            {srv.title}
                          </h3>
                          <p className="text-slate-600 text-xs mt-2 leading-relaxed">
                            {srv.desc}
                          </p>
                        </div>
                        <div className="pt-2 flex items-center gap-1 text-xs font-bold text-teal-600 group-hover:translate-x-1 transition-transform">
                          <span>Learn More</span>
                          <ChevronRight size={14} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* GALLERY SECTION */}
            <section id="preview-sec-gallery" className="px-4 sm:px-8 py-16 border-b border-slate-200 bg-white">
              <div className="max-w-7xl mx-auto space-y-8">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-xs font-bold text-teal-600 uppercase tracking-widest">— {data.galleryEyebrow}</div>
                    <h2 className="text-2xl sm:text-4xl font-bold text-slate-900 font-sans">{data.galleryTitle}</h2>
                  </div>
                </div>

                <div className="relative overflow-hidden w-full group py-4">
                  <div className="flex w-max animate-marquee space-x-4">
                    {[...data.galleryImages, ...data.galleryImages].map((img, idx) => (
                      <div key={`${img.id}-${idx}`} className="group/item relative h-48 w-64 sm:w-72 rounded-xl overflow-hidden border border-slate-200 shadow-md shrink-0">
                        <img src={img.url || null} alt={img.title} className="w-full h-full object-cover group-hover/item:scale-110 transition-transform duration-500" />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent opacity-0 group-hover/item:opacity-100 transition-opacity duration-300 p-3 flex items-end">
                          <span className="text-xs font-bold text-teal-600">{img.title}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* TESTIMONIALS SECTION */}
            <section id="preview-sec-testimonials" className="px-4 sm:px-8 py-16 border-b border-slate-200 bg-slate-50">
              <div className="max-w-7xl mx-auto space-y-10">
                <div className="text-center space-y-2 max-w-2xl mx-auto">
                  <div className="text-xs font-bold text-teal-600 uppercase tracking-widest">— {data.testimonialsEyebrow}</div>
                  <h2 className="text-2xl sm:text-4xl font-bold text-slate-900 font-sans">{data.testimonialsTitle}</h2>
                </div>

                <div className={`grid grid-cols-1 ${isMobileFrame ? "grid-cols-1" : isTabletFrame ? "grid-cols-2" : "md:grid-cols-3"} gap-6`}>
                  {data.testimonials.slice(0, 3).map((item) => (
                    <div key={item.id} className="p-6 rounded-2xl bg-white/70 border border-slate-200 space-y-4 shadow-lg">
                      <div className="flex items-center gap-1 text-yellow-500">
                        {[...Array(item.rating)].map((_, i) => (
                          <Star key={i} size={14} className="fill-yellow-400" />
                        ))}
                      </div>
                      <p className="text-slate-700 text-xs italic leading-relaxed">
                        "{item.text}"
                      </p>
                      <div className="flex items-center gap-3 pt-2 border-t border-slate-200">
                        <div className="w-9 h-9 rounded-full bg-teal-500/20 text-teal-600 font-bold flex items-center justify-center text-xs border border-teal-500/30">
                          {item.name.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-900">{item.name}</div>
                          <div className="text-[10px] text-slate-600">{item.role}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* CONTACT US SECTION */}
            <section id="preview-sec-contact" className="px-4 sm:px-8 py-16 bg-white">
              <div className="max-w-7xl mx-auto space-y-10">
                <div className="space-y-2">
                  <div className="text-xs font-bold text-teal-600 uppercase tracking-widest">— {data.contactEyebrow}</div>
                  <h2 className="text-2xl sm:text-4xl font-bold text-slate-900 font-sans">{data.contactTitle}</h2>
                </div>

                <div className={`grid grid-cols-1 ${isDesktopFrame ? "xl:grid-cols-12" : "grid-cols-1"} gap-8 items-start`}>
                  {/* Info Cards */}
                  <div className={`${isDesktopFrame ? "xl:col-span-4" : "col-span-1"} space-y-4 text-xs`}>
                    <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-2">
                      <div className="flex items-center gap-2 text-teal-600 font-bold">
                        <Phone size={16} /> Phone & Email
                      </div>
                      <div className="text-slate-700 font-mono">{data.phone}</div>
                      <div className="text-slate-600">{data.email}</div>
                    </div>

                    <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-2">
                      <div className="flex items-center gap-2 text-teal-600 font-bold">
                        <MapPin size={16} /> Address
                      </div>
                      <div className="text-slate-700 leading-relaxed">{data.address}</div>
                    </div>

                    <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-2">
                      <div className="flex items-center gap-2 text-teal-600 font-bold">
                        <Clock size={16} /> Working Hours
                      </div>
                      <div className="text-slate-700 leading-relaxed">{data.workingHours}</div>
                    </div>
                  </div>

                  {/* Form */}
                  <div className={`${isDesktopFrame ? "xl:col-span-8" : "col-span-1"} p-6 rounded-2xl bg-white border border-teal-500/20 shadow-xl space-y-4`}>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <input
                        type="text"
                        placeholder="Your Name"
                        className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs text-slate-900 placeholder:text-slate-500 focus:outline-none focus:border-teal-500"
                      />
                      <input
                        type="text"
                        placeholder="Phone Number"
                        className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs text-slate-900 placeholder:text-slate-500 focus:outline-none focus:border-teal-500"
                      />
                    </div>
                    <input
                      type="email"
                      placeholder="Email Address"
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs text-slate-900 placeholder:text-slate-500 focus:outline-none focus:border-teal-500"
                    />
                    <textarea
                      rows={3}
                      placeholder="Message or requested consultation..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs text-slate-900 placeholder:text-slate-500 focus:outline-none focus:border-teal-500"
                    />
                    <button
                      onClick={() => alert("Message sent! (Frontend Preview Mode)")}
                      className="w-full bg-teal-600 hover:bg-teal-700 text-white border border-teal-700 font-bold text-xs py-3 rounded-lg shadow-md flex items-center justify-center gap-2 uppercase tracking-wider transition-all"
                    >
                      <Send size={14} />
                      <span>{data.contactSubmitText}</span>
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* FOOTER */}
            <footer className="px-4 sm:px-8 py-8 border-t border-slate-200 bg-slate-50 text-center text-xs text-slate-500">
              <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-teal-600 font-bold">
                  <Smile size={16} />
                  <span>{data.clinicName} {data.clinicSub}</span>
                </div>
                <div>© 2026 {data.clinicName}. All rights reserved. Powered by DentCare360 Website Engine.</div>
              </div>
            </footer>
          </div>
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
              <div className="text-xs font-bold text-teal-600 uppercase tracking-widest">Book Appointment</div>
              <h3 className="text-xl font-bold text-slate-900 font-sans">Schedule Your Visit</h3>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-600 mb-1 font-semibold">Patient Full Name</label>
                <input
                  type="text"
                  placeholder="e.g. John Doe"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 focus:outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1 font-semibold">Phone Number</label>
                <input
                  type="text"
                  placeholder="+91 98765 43210"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 focus:outline-none focus:border-teal-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1 font-semibold">Preferred Date</label>
                  <input
                    type="date"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 focus:outline-none focus:border-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 mb-1 font-semibold">Preferred Time</label>
                  <input
                    type="time"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 focus:outline-none focus:border-teal-500"
                  />
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                alert("Appointment Booked Successfully! (Frontend Simulation)");
                setIsBookingOpen(false);
              }}
              className="w-full bg-teal-500/10 hover:bg-teal-500/20 text-teal-600 border border-teal-500/30 font-bold text-xs py-3 rounded-lg shadow-sm flex items-center justify-center gap-2 uppercase tracking-wider transition-all"
            >
              <CheckCircle2 size={16} />
              <span>Confirm Appointment</span>
            </button>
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
