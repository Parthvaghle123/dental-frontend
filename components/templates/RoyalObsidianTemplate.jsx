"use client";
import React, { useState, useEffect } from 'react';
import {
  Smile, Calendar, Menu, X, Play, Sparkles, MapPin, Phone,
  ArrowRight, CheckCircle2, Shield, HeartPulse, Clock, Star,
  Instagram, Facebook, Twitter, ShieldCheck, ChevronRight, Send
} from "lucide-react";

const ICON_MAP = {
  Shield: Shield,
  HeartPulse: HeartPulse,
  Clock: Clock,
  ShieldCheck: ShieldCheck
};

export default function RoyalObsidianTemplate({ data, deviceMode, activeTab }) {
  const [activeNav, setActiveNav] = useState("home");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isBookingOpen, setIsBookingOpen] = useState(false);

  const handleBookAppointment = () => {
    const contactNum = data.whatsappNumber || data.phone;
    if (contactNum) {
      const num = contactNum.replace(/[^0-9]/g, "");
      window.open(`https://wa.me/${num}?text=Hello%2C%20I%20would%20like%20to%20book%20an%20appointment.`, "_blank");
    } else {
      alert("Booking contact number not available.");
    }
  };  const [showMessageSent, setShowMessageSent] = useState(false);
  const [formData, setFormData] = useState({ name: "", phone: "", email: "", message: "" });

  const isMobileFrame = deviceMode === "mobile";
  const isTabletFrame = deviceMode === "tablet";
  const isDesktopFrame = deviceMode === "desktop";

  const scrollToSection = (sectionId) => {
    setActiveNav(sectionId);
    const element = document.getElementById(`preview-sec-${sectionId}`);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  useEffect(() => {
    if (activeTab) {
      let section = activeTab;
      if (activeTab === "branding" || activeTab === "hero") section = "home";
      scrollToSection(section);
    }
  }, [activeTab]);

  return (
    <>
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
        <header className="relative z-40 bg-white/95 backdrop-blur-md border-b border-teal-500/20 px-3 sm:px-6 py-1.5 overflow-hidden">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 w-full">
            {/* Logo */}
            <div className="flex items-center gap-2 cursor-pointer shrink min-w-0" onClick={() => scrollToSection("home")}>
              {data.logoUrl ? (
                <img src={data.logoUrl} alt="Logo" className="h-16 sm:h-20 w-auto object-contain shrink-0" />
              ) : (
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-600 shrink-0">
                  <Smile size={18} className="text-teal-600" />
                </div>
              )}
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
                onClick={handleBookAppointment}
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
                handleBookAppointment();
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
                    onClick={handleBookAppointment}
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
                  src={data.heroBannerImage || "/templates/mod_hero.png"}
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
                  src={data.aboutImage || "/templates/about_chair.png"}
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
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* GALLERY SECTION */}
        <section id="preview-sec-gallery" className="px-4 sm:px-8 py-16 border-b border-slate-200 bg-white">
          <div className="max-w-7xl mx-auto space-y-8">
            <div className="text-center space-y-2 max-w-2xl mx-auto">
              <div className="text-xs font-bold text-teal-600 uppercase tracking-widest">— {data.galleryEyebrow}</div>
              <h2 className="text-2xl sm:text-4xl font-bold text-slate-900 font-sans">{data.galleryTitle}</h2>
            </div>

            <div className="relative overflow-hidden w-full group py-4">
              <div className="flex w-max animate-marquee space-x-4">
                {[...data.galleryImages, ...data.galleryImages].map((img, idx) => (
                  <div key={`${img.id}-${idx}`} className="group/item relative h-48 w-64 sm:w-72 rounded-xl overflow-hidden border border-slate-200 shadow-md shrink-0">
                    <img src={img.url || null} alt={img.title} className="w-full h-full object-cover group-hover/item:scale-110 transition-transform duration-500" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* DOCTORS SECTION */}
        <section id="preview-sec-doctors" className="px-4 sm:px-8 py-16 border-b border-slate-200 bg-slate-50">
          <div className="max-w-7xl mx-auto space-y-10">
            <div className="text-center space-y-2 max-w-2xl mx-auto">
              <div className="text-xs font-bold text-teal-600 uppercase tracking-widest">— EXPERTS</div>
              <h2 className="text-2xl sm:text-4xl font-bold text-slate-900 font-sans">{data.doctorsTitle || "Meet Our Experts"}</h2>
            </div>

            <div className="relative overflow-hidden w-full group py-4">
              <div className="flex w-max animate-marquee space-x-6">
                {[...(data.doctors || []), ...(data.doctors || [])].map((doc, idx) => (
                  <div key={`${doc.name}-${idx}`} className="w-64 sm:w-72 shrink-0 bg-white rounded-2xl border border-slate-200 overflow-hidden text-center group shadow-lg hover:-translate-y-1 transition-transform duration-300">
                    <div className="h-48 sm:h-56 bg-slate-100 overflow-hidden pt-4 px-4">
                      <img src={doc.image} alt={doc.name} className="w-full h-full object-contain rounded-t-xl group-hover:scale-105 transition-transform duration-500" />
                    </div>
                    <div className="p-5 space-y-1">
                      <h3 className="text-base font-bold text-slate-900">{doc.name}</h3>
                      <div className="text-[11px] font-semibold text-teal-600">{doc.degree}</div>
                      <div className="text-[11px] text-slate-500">{doc.spec}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* BRANCHES SECTION */}
        <section id="preview-sec-branches" className="px-4 sm:px-8 py-16 bg-slate-50 border-t border-slate-200">
          <div className="max-w-7xl mx-auto space-y-10">
            <div className="text-center space-y-2 max-w-2xl mx-auto">
              <div className="text-xs font-bold text-teal-600 uppercase tracking-widest">— BRANCH</div>
              <h2 className="text-2xl sm:text-4xl font-bold text-slate-900 font-sans">{data.branchesTitle || "Our Branches"}</h2>
            </div>

            <div className={`grid ${isDesktopFrame ? "grid-cols-2" : "grid-cols-1"} gap-8`}>
              {(data.branches || []).map((branch, idx) => (
                <div key={idx} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-lg transition-all duration-300 relative overflow-hidden flex flex-col sm:flex-row gap-5">
                  {/* Left Icon Block */}
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-teal-50 flex items-center justify-center shrink-0 border border-teal-100 relative">
                    <div className="absolute inset-0 bg-teal-500/5 rounded-2xl animate-pulse"></div>
                    <MapPin size={32} className="text-teal-600 relative z-10" fill="currentColor" fillOpacity={0.2} />
                  </div>
                  
                  {/* Content Block */}
                  <div className="flex-1 space-y-4 z-10">
                    <div>
                      <h3 className="font-bold text-slate-900 text-xl font-sans">{branch.name}</h3>
                      <div className="w-12 h-0.5 bg-teal-500 mt-2 rounded-full"></div>
                    </div>
                    
                    <div className="space-y-3 pt-1">
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center shrink-0">
                          <Phone size={16} className="text-teal-600" />
                        </div>
                        <div className="flex flex-col justify-center">
                          <div className="text-[11px] text-slate-500 mb-0.5">Phone</div>
                          <div className="text-sm text-slate-800 font-medium leading-none">{branch.phone}</div>
                        </div>
                      </div>
                      
                      <div className="w-full h-px bg-slate-100"></div>
                      
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center shrink-0">
                          <MapPin size={16} className="text-teal-600" />
                        </div>
                        <div className="flex flex-col justify-center">
                          <div className="text-[11px] text-slate-500 mb-0.5">Address</div>
                          <div className="text-sm text-slate-800 font-medium leading-snug">{branch.address}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Watermark Icon */}
                  <MapPin size={160} className="absolute -bottom-10 -right-10 text-teal-50 opacity-[0.2] rotate-12 pointer-events-none" />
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
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs text-slate-900 placeholder:text-slate-500 focus:outline-none focus:border-teal-500"
                  />
                  <input
                    type="text"
                    placeholder="Phone Number"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs text-slate-900 placeholder:text-slate-500 focus:outline-none focus:border-teal-500"
                  />
                </div>
                <input
                  type="email"
                  placeholder="Email Address"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs text-slate-900 placeholder:text-slate-500 focus:outline-none focus:border-teal-500"
                />
                <textarea
                  rows={3}
                  placeholder="Message or requested consultation..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs text-slate-900 placeholder:text-slate-500 focus:outline-none focus:border-teal-500"
                />
                <button
                  onClick={() => setShowMessageSent(true)}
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
          <div className="max-w-7xl mx-auto flex flex-col items-center justify-center">
            <div>© 2026 {data.clinicName}. All rights reserved. Powered by DentCare360 Website Engine.</div>
          </div>
        </footer>

        {/* Custom Message Sent Modal */}
        {showMessageSent && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl p-6 sm:p-8 max-w-sm w-full text-center shadow-2xl relative animate-in fade-in zoom-in duration-200">
              <div className="mx-auto w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center mb-4">
                <CheckCircle2 size={24} className="text-teal-600" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Message Sent!</h3>
              <p className="text-sm text-slate-600 mb-6">Thank you for contacting us. We will get back to you shortly.</p>
              <button
                onClick={() => {
                  setShowMessageSent(false);
                  setFormData({ name: "", phone: "", email: "", message: "" });
                }}
                className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-2.5 rounded-lg transition-colors"
              >
                Okay
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
