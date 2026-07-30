"use client";
import React, { useState, useEffect } from 'react';
import { 
  Smile, Calendar, Menu, X, Play, Sparkles, MapPin, Phone, 
  ArrowRight, CheckCircle2, Shield, HeartPulse, Clock, Star, 
  ShieldCheck, ChevronRight, Send,
  Users, Activity, Heart, ShieldAlert, BadgeCheck, Stethoscope, Mail, DollarSign, UserCheck, Globe
} from "lucide-react";
import { getImageUrl } from '@/lib/utils';

const ICON_MAP = {
  Shield: Shield,
  HeartPulse: HeartPulse,
  Clock: Clock,
  ShieldCheck: ShieldCheck
};

export default function ApexModernTemplate({ data, deviceMode, activeTab }) {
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
  };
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

  // Mock Doctors Data if not provided
  const doctors = data.doctors || [
    { id: 1, name: "Dr. Aarav Mehta", degree: "BDS, MDS", spec: "Implantologist", image: "/template/Luxry_2.png" },
    { id: 2, name: "Dr. Neha Sharma", degree: "BDS, MDS", spec: "Orthodontist", image: "/template/Luxry_1.png" },
    { id: 3, name: "Dr. Rohan Verma", degree: "BDS, MDS", spec: "Cosmetic Dentist", image: "/template/Luxry_3.png" },
    { id: 4, name: "Dr. Pooja Patel", degree: "BDS, MDS", spec: "Pediatric Dentist", image: "/templates/clinical_template.png" }
  ];

  return (
    <>
      <div
        className={`transition-all duration-300 bg-slate-50 border border-blue-500/20 rounded-2xl overflow-hidden flex flex-col text-slate-900 min-h-[90vh] font-sans ${deviceMode === "mobile"
            ? "w-[375px] my-4 mx-auto"
            : deviceMode === "tablet"
              ? "w-[768px] my-4 mx-auto"
              : "w-full flex-1"
          }`}
      >
        {/* HEADER BAR */}
        <header className="relative z-40 bg-white border-b border-slate-100 px-4 sm:px-8 py-2 overflow-hidden">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 w-full">
            {/* Logo */}
            <div className="flex items-center gap-3 cursor-pointer shrink min-w-0" onClick={() => scrollToSection("home")}>
              {data.logoUrl ? (
                <img src={getImageUrl(data.logoUrl)} alt="Logo" className="h-16 sm:h-20 w-auto object-contain shrink-0" />
              ) : (
                <Smile size={32} className="text-blue-700 shrink-0 stroke-[1.5]" />
              )}
              <div className="min-w-0">
                <div className="text-sm sm:text-lg font-black tracking-tight text-blue-900 uppercase leading-none truncate">
                  {data.clinicName}
                </div>
                {!isMobileFrame && (
                  <div className="text-[9px] sm:text-[10px] tracking-widest text-slate-500 font-bold uppercase mt-1 truncate">
                    {data.clinicSub}
                  </div>
                )}
              </div>
            </div>

            {/* Desktop Nav Links */}
            {isDesktopFrame && (
              <nav className="hidden xl:flex items-center justify-center flex-1 gap-8 text-sm font-semibold text-slate-600">
                {['home', 'services', 'doctors', 'gallery', 'contact'].map((id) => (
                  <button
                    key={id}
                    onClick={() => scrollToSection(id)}
                    className={`hover:text-blue-700 transition-colors capitalize py-1 whitespace-nowrap relative ${activeNav === id ? "text-blue-700 font-bold" : ""}`}
                  >
                    {id}
                    {activeNav === id && (
                      <span className="absolute -bottom-1 left-0 w-full h-0.5 bg-blue-700 rounded-full"></span>
                    )}
                  </button>
                ))}
              </nav>
            )}

            {/* Action Button & Hamburger Toggle */}
            <div className="flex items-center gap-2 sm:gap-4 shrink-0">
              <button
                onClick={handleBookAppointment}
                className="bg-blue-700 hover:bg-blue-800 text-white font-semibold text-[11px] sm:text-sm px-4 sm:px-6 py-2 sm:py-2.5 rounded-lg shadow-sm transition-all flex items-center gap-2 whitespace-nowrap"
              >
                <Calendar size={16} />
                <span className={isMobileFrame ? "hidden" : "inline"}>{data.ctaButtonText || "Book Appointment"}</span>
                {isMobileFrame && <span className="inline font-bold">Book</span>}
              </button>

              {(!isDesktopFrame || true) && (
                <button
                  onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                  className={`${isDesktopFrame ? "xl:hidden" : "block"} p-2 rounded-lg bg-slate-50 text-slate-700 hover:bg-slate-100 transition-colors`}
                >
                  {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Mobile / Tablet Dropdown Navigation */}
        {isMobileMenuOpen && (
          <div className="bg-white border-b border-slate-100 p-4 space-y-3 shadow-lg z-30 animate-fadeIn">
            <div className="grid grid-cols-2 gap-2">
              {['home', 'services', 'doctors', 'gallery', 'contact'].map((id) => (
                <button
                  key={id}
                  onClick={() => {
                    scrollToSection(id);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`p-2.5 rounded-lg text-sm font-semibold capitalize text-left transition-all ${activeNav === id
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-600 hover:bg-slate-50"
                    }`}
                >
                  {id}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* HERO SECTION */}
        <section id="preview-sec-home" className="relative bg-[#F4F9FF] px-4 sm:px-8 py-10 sm:py-16 overflow-hidden">
          <div className={`grid grid-cols-1 ${isDesktopFrame ? "xl:grid-cols-2" : "grid-cols-1"} gap-10 max-w-7xl mx-auto items-center relative z-10`}>
            {/* Left Column */}
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white text-slate-600 text-xs sm:text-sm font-semibold border border-slate-200 shadow-sm">
                <Users size={14} className="text-blue-600" />
                {data.heroEyebrow || "Trusted by 5000+ Happy Patients"}
              </div>

              <h1 className={`font-black text-blue-900 leading-[1.1] ${isMobileFrame ? "text-4xl" : "text-5xl sm:text-6xl"} whitespace-pre-line`}>
                {data.heroTitle || "Your Smile,\nOur Passion"}
              </h1>

              <p className="text-slate-600 text-base sm:text-lg leading-relaxed max-w-lg">
                {data.heroSubtitle || "Advanced dental care with compassion. Creating healthy, confident smiles for life."}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  onClick={handleBookAppointment}
                  className="bg-blue-700 hover:bg-blue-800 text-white font-semibold text-sm sm:text-base px-6 py-3 rounded-lg shadow-md transition-all flex items-center gap-2"
                >
                  <Calendar size={18} />
                  {data.heroPrimaryCta || "Book Appointment"}
                </button>

                <button
                  onClick={() => scrollToSection("services")}
                  className="bg-white border border-slate-300 hover:border-blue-700 hover:text-blue-700 text-slate-700 font-semibold text-sm sm:text-base px-6 py-3 rounded-lg transition-all flex items-center gap-2"
                >
                  {data.heroSecondaryCta || "Learn More"} <ArrowRight size={18} />
                </button>
              </div>

              {/* Bottom horizontal features */}
              <div className="flex items-center flex-wrap gap-4 sm:gap-6 pt-6">
                {(data.heroBadges || []).map((b, i) => {
                  const Icon = ICON_MAP[b.icon] || CheckCircle2;
                  return (
                    <div key={i} className="flex items-center gap-2">
                      <Icon size={18} className="text-blue-600 stroke-[1.5]" />
                      <span className="text-xs font-semibold text-slate-700">{b.title}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Column Image */}
            <div className={`relative ${isMobileFrame ? "mt-8" : "mt-0"}`}>
              <div className="relative rounded-2xl overflow-hidden shadow-2xl bg-white group h-[280px] sm:h-[480px]">
                <img
                  src={getImageUrl(data.heroBannerImage) || "/templates/mod_hero.png"}
                  alt="Modern Clinic"
                  className="w-full h-full object-cover object-center"
                />
              </div>

            </div>
          </div>
        </section>

        {/* BLUE FEATURES BANNER */}
        <section className="bg-[#1A56DB] text-white py-8 px-4 sm:px-8">
          <div className="max-w-7xl mx-auto">
            <div className={`grid grid-cols-1 ${isMobileFrame ? "grid-cols-2 gap-6" : isTabletFrame ? "grid-cols-2 gap-8" : "md:grid-cols-4 gap-8"}`}>
              {[
                { icon: Sparkles, title: "Advanced Technology", desc: "State-of-the-art equipment for precise treatment" },
                { icon: Stethoscope, title: "Expert Dentists", desc: "Experienced & caring dental professionals" },
                { icon: Shield, title: "Painless Treatment", desc: "Comfortable & virtually pain-free care" },
                { icon: Heart, title: "Patient First", desc: "Your comfort is our top priority" }
              ].map((b, i) => (
                <div key={i} className="flex items-start gap-4">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full border border-white/30 flex items-center justify-center shrink-0">
                    <b.icon size={20} className="text-white" />
                  </div>
                  <div className="space-y-1">
                    <div className="text-sm sm:text-base font-bold">{b.title}</div>
                    <div className="text-[10px] sm:text-xs text-blue-100 leading-snug">{b.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* OUR SERVICES */}
        <section id="preview-sec-services" className="px-4 sm:px-8 py-16 bg-white">
          <div className="max-w-7xl mx-auto space-y-10">
            <div className="text-center space-y-3">
              <h2 className="text-3xl sm:text-4xl font-bold text-blue-900">{data.servicesTitle || "Our Services"}</h2>
              <div className="w-12 h-1 bg-blue-600 mx-auto rounded-full"></div>
            </div>

            <div className={`grid grid-cols-1 ${isMobileFrame ? "grid-cols-1" : isTabletFrame ? "grid-cols-2" : "md:grid-cols-3"} gap-6`}>
              {(data.services || []).map((srv, idx) => (
                <div
                  key={idx}
                  className="p-6 rounded-2xl bg-white/80 border border-blue-500/20 hover:border-blue-500/60 transition-all duration-300 group hover:-translate-y-1 shadow-lg space-y-4 text-left"
                >
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                      {srv.title}
                    </h3>
                    <p className="text-slate-600 text-xs mt-2 leading-relaxed">
                      {srv.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* MEET OUR DOCTORS */}
        <section id="preview-sec-doctors" className="px-4 sm:px-8 py-16 bg-slate-50 border-y border-slate-100">
          <div className="max-w-7xl mx-auto space-y-10">
            <div className="flex flex-col items-center justify-center text-center">
              <div className="space-y-3">
                <h2 className="text-3xl sm:text-4xl font-bold text-blue-900">{data.doctorsTitle || "Meet Our Doctors"}</h2>
                <div className="w-12 h-1 bg-blue-600 mx-auto rounded-full"></div>
              </div>
            </div>

            <div className="relative overflow-hidden w-full group py-4">
              <div className="flex w-max animate-marquee space-x-6">
                {[...(doctors || []), ...(doctors || [])].map((doc, idx) => (
                  <div key={`${doc.name}-${idx}`} className="w-64 sm:w-72 shrink-0 bg-white rounded-2xl border border-slate-100 overflow-hidden text-center group shadow-md hover:-translate-y-1 transition-transform duration-300">
                    <div className="h-48 sm:h-56 bg-slate-50 overflow-hidden relative">
                      <img src={getImageUrl(doc.image)} alt={doc.name} className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500" />
                    </div>
                    <div className="p-5 space-y-1">
                      <h3 className="text-base font-bold text-slate-900">{doc.name}</h3>
                      <div className="text-[11px] font-semibold text-blue-600">{doc.degree}</div>
                      <div className="text-[11px] text-slate-500">{doc.spec}</div>

                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CLINIC GALLERY */}
        <section id="preview-sec-gallery" className="px-4 sm:px-8 py-16 bg-white">
          <div className="max-w-7xl mx-auto space-y-10">
            <div className="text-center space-y-3">
              <h2 className="text-3xl sm:text-4xl font-bold text-blue-900">{data.galleryTitle || "Clinic Gallery"}</h2>
              <div className="w-12 h-1 bg-blue-600 mx-auto rounded-full"></div>
            </div>

            <div className="relative overflow-hidden w-full group py-4">
              <div className="flex w-max animate-marquee space-x-4">
                {[...(data.galleryImages || []), ...(data.galleryImages || [])].map((img, idx) => (
                  <div key={`${img.id}-${idx}`} className="group/item relative h-48 w-64 sm:w-72 rounded-xl overflow-hidden shadow-md shrink-0 bg-slate-100">
                    <img src={getImageUrl(img.url) || null} alt={img.title} className="w-full h-full object-cover group-hover/item:scale-110 transition-transform duration-500" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* BRANCHES SECTION */}
        <section id="preview-sec-branches" className="px-4 sm:px-8 py-16 bg-slate-50">
          <div className="max-w-7xl mx-auto space-y-10">
            <div className="text-center space-y-3">
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                {data.branchesTitle || "Our Branches"}
              </h2>
              <div className="w-16 h-1 bg-blue-600 mx-auto rounded-full"></div>
            </div>

            <div className={`grid ${isDesktopFrame ? "grid-cols-2" : "grid-cols-1"} gap-8`}>
              {(data.branches || []).map((branch, idx) => (
                <div key={idx} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-lg transition-all duration-300 relative overflow-hidden flex flex-col sm:flex-row gap-5">
                  {/* Left Icon Block */}
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-blue-50 flex items-center justify-center shrink-0 border border-blue-100 relative">
                    <div className="absolute inset-0 bg-blue-500/5 rounded-2xl animate-pulse"></div>
                    <MapPin size={32} className="text-blue-600 relative z-10" fill="currentColor" fillOpacity={0.2} />
                  </div>
                  
                  {/* Content Block */}
                  <div className="flex-1 space-y-4 z-10">
                    <div>
                      <h3 className="font-bold text-slate-900 text-xl font-sans">{branch.name}</h3>
                      <div className="w-12 h-0.5 bg-blue-500 mt-2 rounded-full"></div>
                    </div>
                    
                    <div className="space-y-3 pt-1">
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center shrink-0">
                          <Phone size={16} className="text-blue-600" />
                        </div>
                        <div className="flex flex-col justify-center">
                          <div className="text-[11px] text-slate-500 mb-0.5">Phone</div>
                          <div className="text-sm text-slate-800 font-medium leading-none">{branch.phone}</div>
                        </div>
                      </div>
                      
                      <div className="w-full h-px bg-slate-100"></div>
                      
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center shrink-0">
                          <MapPin size={16} className="text-blue-600" />
                        </div>
                        <div className="flex flex-col justify-center">
                          <div className="text-[11px] text-slate-500 mb-0.5">Address</div>
                          <div className="text-sm text-slate-800 font-medium leading-snug">{branch.address}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Watermark Icon */}
                  <MapPin size={160} className="absolute -bottom-10 -right-10 text-blue-50 opacity-[0.2] rotate-12 pointer-events-none" />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* BOTTOM BLUE CALL TO ACTION */}
        <section id="preview-sec-contact" className="relative bg-[#1350D9] overflow-hidden text-white">
          {/* Subtle Background Pattern/Gradient */}
          <div className="absolute inset-0 bg-gradient-to-br from-blue-600/30 via-transparent to-blue-900/40 pointer-events-none" />
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-blue-800/40 rounded-full blur-3xl pointer-events-none" />
          
          <div className="relative max-w-7xl mx-auto px-4 sm:px-8 py-14 sm:py-16">
            <div className={`flex ${isDesktopFrame ? "flex-row items-center justify-between gap-12" : "flex-col items-start gap-12"}`}>
              
              {/* LEFT COLUMN: TEXT + BUTTON */}
              <div className={`flex flex-col space-y-8 ${isDesktopFrame ? "w-full max-w-lg" : "w-full"}`}>
                <div className="space-y-5">
                  <h2 className={`font-bold ${isDesktopFrame ? "text-[2.75rem] leading-[1.1]" : "text-4xl leading-tight"}`}>
                    Ready to Transform<br />
                    <span className="text-[#93C5FD]">Your Smile?</span>
                  </h2>
                  <div className="w-16 h-[2px] bg-[#93C5FD] rounded-full" />
                  <p className="text-base text-blue-100 max-w-sm leading-relaxed">
                    Book your appointment today and experience the best dental care.
                  </p>
                </div>
                
                <button
                  onClick={handleBookAppointment}
                  className="bg-white hover:bg-slate-50 text-blue-700 font-bold text-[15px] px-6 py-3.5 rounded-lg shadow-lg transition-all flex items-center justify-between gap-6 self-start w-auto min-w-[240px]"
                >
                  <div className="flex items-center gap-3">
                    <Calendar size={20} className="text-blue-700" />
                    <span>Book Appointment</span>
                  </div>
                  <ArrowRight size={18} className="text-blue-700" />
                </button>
              </div>

              {/* RIGHT COLUMN: CONTACT INFO */}
              <div className={`flex flex-col items-start gap-8 ${isDesktopFrame ? "border-l border-white/20 pl-10" : "border-t border-white/20 pt-10 w-full"}`}>
                
                {/* LOCATION */}
                <div className="flex items-center gap-5">
                  <div className="w-[60px] h-[60px] rounded-full bg-[#1E5FDE] border border-[#608BF0] shadow-inner flex items-center justify-center shrink-0 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent" />
                    <MapPin size={24} className="relative z-10 text-white" />
                  </div>
                  <div className="text-left space-y-1">
                    <div className="text-sm text-blue-200">Our Location</div>
                    <div className="text-[15px] font-medium leading-relaxed">{data.address}</div>
                  </div>
                </div>

                {/* PHONE */}
                <div className="flex items-center gap-5">
                  <div className="w-[60px] h-[60px] rounded-full bg-[#1E5FDE] border border-[#608BF0] shadow-inner flex items-center justify-center shrink-0 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent" />
                    <Phone size={24} className="relative z-10 text-white" />
                  </div>
                  <div className="text-left space-y-1">
                    <div className="text-sm text-blue-200">Call Us Now</div>
                    <div className="text-[1.15rem] font-bold tracking-wide">{data.phone}</div>
                  </div>
                </div>

              </div>

            </div>
          </div>
          
          {/* Bottom Features White Bar */}
          <div className="bg-white border-t border-slate-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-8 py-4 sm:py-6">
              <div className={`grid grid-cols-2 ${isMobileFrame ? "grid-cols-2 gap-4" : "md:grid-cols-4 gap-6"}`}>
                {[
                  { icon: Calendar, title: "Easy", sub: "Appointments" },
                  { icon: UserCheck, title: "Flexible", sub: "Timings" },
                  { icon: ShieldCheck, title: "Insurance", sub: "Accepted" },
                  { icon: DollarSign, title: "Affordable", sub: "Prices" }
                ].map((f, i) => (
                  <div key={i} className="flex items-center justify-center sm:justify-start gap-3">
                    <f.icon size={24} className="text-blue-600 shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-slate-900">{f.title}</div>
                      <div className="text-[10px] sm:text-xs text-slate-500">{f.sub}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

      </div>
    </>
  );
}
