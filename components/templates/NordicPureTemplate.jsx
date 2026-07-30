"use client";
import React, { useState, useEffect } from 'react';
import { 
  Smile, Calendar, Menu, X, ArrowRight, CheckCircle2, Shield, 
  Users, Activity, Heart, Stethoscope, Sparkles, Layers, Phone, MapPin, ShieldCheck, ChevronRight, Send
} from "lucide-react";
import { getImageUrl } from '@/lib/utils';

const ICON_MAP = {
  Activity: Activity,
  Smile: Smile,
  Sparkles: Sparkles,
  Heart: Heart,
  Layers: Layers,
  Shield: Shield,
  Cpu: Shield, // Fallback
  Stethoscope: Stethoscope,
  Users: Users
};

export default function NordicPureTemplate({ data, deviceMode, activeTab }) {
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

  return (
    <>
      <div
        className={`transition-all duration-300 bg-white rounded-2xl overflow-hidden flex flex-col text-slate-900 min-h-[90vh] font-sans shadow-lg shadow-emerald-900/5 ${deviceMode === "mobile"
            ? "w-[375px] my-4 mx-auto"
            : deviceMode === "tablet"
              ? "w-[768px] my-4 mx-auto"
              : "w-full flex-1"
          }`}
      >
        {/* HEADER BAR */}
        <header className="relative z-40 bg-white px-4 sm:px-8 py-2">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 w-full">
            {/* Logo */}
            <div className="flex items-center gap-2 cursor-pointer shrink min-w-0" onClick={() => scrollToSection("home")}>
              {data.logoUrl ? (
                <img src={getImageUrl(data.logoUrl)} alt="Logo" className="h-16 sm:h-20 w-auto object-contain shrink-0" />
              ) : (
                <Smile size={28} className="text-emerald-600 shrink-0 stroke-[1.5]" />
              )}
              <div className="min-w-0">
                <div className="text-sm sm:text-base font-black tracking-tight text-slate-800 uppercase leading-none truncate">
                  {data.clinicName}
                </div>
                {!isMobileFrame && (
                  <div className="text-[10px] sm:text-[11px] tracking-widest text-slate-500 font-bold uppercase mt-1 truncate">
                    {data.clinicSub}
                  </div>
                )}
              </div>
            </div>

            {/* Desktop Nav Links */}
            {isDesktopFrame && (
              <nav className="hidden xl:flex items-center justify-center flex-1 gap-8 text-sm font-semibold text-slate-600">
                {['home', 'about', 'services', 'doctors', 'gallery', 'contact'].map((id) => (
                  <button
                    key={id}
                    onClick={() => scrollToSection(id)}
                    className={`hover:text-emerald-600 transition-colors capitalize py-1 whitespace-nowrap relative ${activeNav === id ? "text-emerald-600 font-bold" : ""}`}
                  >
                    {id}
                  </button>
                ))}
              </nav>
            )}

            {/* Action Button & Hamburger Toggle */}
            <div className="flex items-center gap-2 sm:gap-4 shrink-0">
              <button
                onClick={handleBookAppointment}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-[11px] sm:text-sm px-4 sm:px-6 py-2 sm:py-2.5 rounded-md shadow-sm transition-all flex items-center gap-2 whitespace-nowrap"
              >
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
              {['home', 'about', 'services', 'doctors', 'gallery', 'contact'].map((id) => (
                <button
                  key={id}
                  onClick={() => {
                    scrollToSection(id);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`p-2.5 rounded-lg text-sm font-semibold capitalize text-left transition-all ${activeNav === id
                      ? "bg-emerald-50 text-emerald-600"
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
        <section id="preview-sec-home" className="relative bg-white px-4 sm:px-8 py-12 sm:py-16 overflow-hidden">
          <div className={`grid grid-cols-1 ${isDesktopFrame ? "xl:grid-cols-2" : "grid-cols-1"} gap-10 max-w-7xl mx-auto items-center relative z-10`}>
            {/* Left Column */}
            <div className="space-y-6">
              {data.heroEyebrow && (
                <div className="inline-block px-3 py-1 bg-emerald-50 text-emerald-600 font-bold text-xs tracking-wider uppercase rounded-full">
                  {data.heroEyebrow}
                </div>
              )}
              <h1 className={`font-black text-slate-800 leading-[1.15] ${isMobileFrame ? "text-4xl" : "text-5xl sm:text-6xl"} whitespace-pre-line`}>
                {data.heroTitle}
              </h1>

              <p className="text-slate-600 text-sm sm:text-base leading-relaxed max-w-sm">
                {data.heroSubtitle}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-4">
                <button
                  onClick={handleBookAppointment}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm sm:text-base px-6 py-3 rounded-md shadow-md transition-all flex items-center gap-2"
                >
                  {data.heroPrimaryCta || "Book Appointment"}
                </button>

                <button
                  onClick={() => scrollToSection("services")}
                  className="bg-transparent text-slate-800 font-bold text-sm sm:text-base px-4 py-3 rounded-md transition-all flex items-center gap-2 hover:text-emerald-600"
                >
                  {data.heroSecondaryCta || "Learn More"} <ArrowRight size={16} />
                </button>
              </div>
            </div>

            {/* Right Column Image */}
            <div className={`relative ${isMobileFrame ? "mt-8" : "mt-0"}`}>
              {/* Background accent shape removed */}
              <div className="relative rounded-[40px] rounded-br-none overflow-hidden aspect-[4/3] w-full bg-slate-200">
                <img
                  src="/templates/minimal_dental_treatment.png"
                  alt="Hero Patient"
                  className="w-full h-full object-cover object-center"
                />
              </div>
            </div>
          </div>
        </section>

        {/* FEATURES BANNER */}
        <section className="bg-white py-12 px-4 sm:px-8 relative z-20">
          <div className="max-w-7xl mx-auto">
            <div className={`grid grid-cols-1 ${isMobileFrame ? "grid-cols-2 gap-y-6 gap-x-2" : isTabletFrame ? "grid-cols-2 gap-6" : "md:grid-cols-4 gap-4"} bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 p-4 sm:p-6`}>
              {(data.heroBadges || []).map((b, i) => {
                const Icon = ICON_MAP[b.icon] || CheckCircle2;
                return (
                  <div key={i} className={`flex ${isMobileFrame ? "flex-col items-center text-center gap-2" : "items-start gap-4"} p-2`}>
                    <div className="w-10 h-10 flex items-center justify-center shrink-0">
                      <Icon size={28} className="text-emerald-600 stroke-[1.5]" />
                    </div>
                    <div className="space-y-1">
                      <div className="text-[11px] sm:text-sm font-bold text-slate-800 leading-tight">{b.title}</div>
                      <div className="text-[10px] sm:text-xs text-slate-500 leading-snug">{b.desc}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* OUR SERVICES */}
        <section id="preview-sec-services" className="px-4 sm:px-8 py-16 bg-white">
          <div className="max-w-7xl mx-auto space-y-10">
            <div className="flex items-center justify-center gap-4">
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-800">{data.servicesTitle || "Our Services"}</h2>
              <div className="w-12 h-0.5 bg-emerald-600"></div>
            </div>

            <div className={`grid grid-cols-1 ${isMobileFrame ? "grid-cols-1" : isTabletFrame ? "grid-cols-2" : "md:grid-cols-3"} gap-6`}>
              {(data.services || []).map((srv, idx) => (
                <div
                  key={idx}
                  className="p-6 rounded-2xl bg-white/80 border border-emerald-500/20 hover:border-emerald-500/60 transition-all duration-300 group hover:-translate-y-1 shadow-sm hover:shadow-md space-y-4 text-left"
                >
                  <div>
                    <h3 className="text-lg font-bold text-slate-800 group-hover:text-emerald-600 transition-colors">
                      {srv.title}
                    </h3>
                    <p className="text-slate-500 text-xs mt-2 leading-relaxed">
                      {srv.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* DOCTORS SECTION */}
        <section id="preview-sec-doctors" className="px-4 sm:px-8 py-16 bg-slate-50/50">
          <div className="max-w-7xl mx-auto space-y-10">
            <div className="flex items-center justify-center gap-4">
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 text-center">{data.doctorsTitle || "Our Doctors"}</h2>
              <div className="w-12 h-0.5 bg-emerald-600"></div>
            </div>

            <div className="relative overflow-hidden w-full group py-4">
              <div className="flex w-max animate-marquee space-x-4 sm:space-x-6">
                {[...(data.doctors || []), ...(data.doctors || [])].map((doc, idx) => (
                  <div key={`${doc.name}-${idx}`} className="w-56 sm:w-64 shrink-0 bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm hover:shadow-md hover:-translate-y-1 transition-all p-4 space-y-4">
                    <div className="aspect-square bg-slate-100 rounded-xl overflow-hidden relative">
                      <img
                        src={getImageUrl(doc.image)}
                        alt={doc.name}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="text-center">
                      <h3 className="font-bold text-slate-800 text-sm">{doc.name}</h3>
                      <p className="text-[10px] text-slate-500 mt-1 font-semibold">{doc.degree}</p>
                      <p className="text-[11px] text-slate-600 mt-1">{doc.spec}</p>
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
            <div className="flex items-center justify-center gap-4">
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 text-center">{data.galleryTitle || "Clinic Gallery"}</h2>
              <div className="w-12 h-0.5 bg-emerald-600"></div>
            </div>

            <div className="relative overflow-hidden w-full group py-4">
              <div className="flex w-max animate-marquee space-x-4">
                {[...(data.galleryImages || []), ...(data.galleryImages || [])].map((img, idx) => (
                  <div key={`${img.id || idx}-${idx}`} className="group/item relative h-48 sm:h-56 w-64 sm:w-80 rounded-2xl overflow-hidden border border-slate-100 shadow-sm shrink-0">
                    <img src={getImageUrl(img.url)} alt={img.title} className="w-full h-full object-cover group-hover/item:scale-110 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-slate-900/0 group-hover/item:bg-slate-900/10 transition-colors"></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* BRANCHES SECTION */}
        <section id="preview-sec-branches" className="px-4 sm:px-8 py-16 bg-slate-50/50">
          <div className="max-w-7xl mx-auto space-y-10">
            <div className="flex items-center justify-center gap-4">
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 text-center">{data.branchesTitle || "Our Branches"}</h2>
              <div className="w-12 h-0.5 bg-emerald-600"></div>
            </div>

            <div className={`grid ${isDesktopFrame ? "grid-cols-2" : "grid-cols-1"} gap-8`}>
              {(data.branches || []).map((branch, idx) => (
                <div key={idx} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-lg transition-all duration-300 relative overflow-hidden flex flex-col sm:flex-row gap-5">
                  {/* Left Icon Block */}
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-emerald-50 flex items-center justify-center shrink-0 border border-emerald-100 relative">
                    <div className="absolute inset-0 bg-emerald-500/5 rounded-2xl animate-pulse"></div>
                    <MapPin size={32} className="text-emerald-600 relative z-10" fill="currentColor" fillOpacity={0.2} />
                  </div>
                  
                  {/* Content Block */}
                  <div className="flex-1 space-y-4 z-10">
                    <div>
                      <h3 className="font-bold text-slate-900 text-xl font-sans">{branch.name}</h3>
                      <div className="w-12 h-0.5 bg-emerald-500 mt-2 rounded-full"></div>
                    </div>
                    
                    <div className="space-y-3 pt-1">
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center shrink-0">
                          <Phone size={16} className="text-emerald-600" />
                        </div>
                        <div className="flex flex-col justify-center">
                          <div className="text-[11px] text-slate-500 mb-0.5">Phone</div>
                          <div className="text-sm text-slate-800 font-medium leading-none">{branch.phone}</div>
                        </div>
                      </div>
                      
                      <div className="w-full h-px bg-slate-100"></div>
                      
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center shrink-0">
                          <MapPin size={16} className="text-emerald-600" />
                        </div>
                        <div className="flex flex-col justify-center">
                          <div className="text-[11px] text-slate-500 mb-0.5">Address</div>
                          <div className="text-sm text-slate-800 font-medium leading-snug">{branch.address}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Watermark Icon */}
                  <MapPin size={160} className="absolute -bottom-10 -right-10 text-emerald-50 opacity-[0.2] rotate-12 pointer-events-none" />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FOOTER / CONTACT INFO */}
        <footer id="preview-sec-contact" className="bg-[#f2fcf8] border-t border-emerald-100 px-4 sm:px-8 py-10 mt-8">
          <div className={`max-w-7xl mx-auto flex ${isMobileFrame ? "flex-col gap-6 divide-y divide-emerald-200" : "flex-col md:flex-row gap-8 md:gap-4 divide-y md:divide-y-0 md:divide-x divide-emerald-200"} items-start justify-between`}>
            
            <div className={`flex-1 w-full text-left flex flex-col items-start ${isMobileFrame ? "pt-6 first:pt-0" : "pt-6 md:pt-0"} cursor-pointer group`} onClick={handleBookAppointment}>
              <div className="flex items-center gap-4">
                <div className="flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                  <Calendar size={28} className="text-emerald-600 stroke-[1.5]" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-bold text-slate-800">Book Appointment</p>
                  <p className="text-xs font-semibold text-slate-500 mt-0.5">It's quick, easy & convenient.</p>
                </div>
              </div>
            </div>

            <div className={`flex-1 w-full text-left flex flex-col items-start ${isMobileFrame ? "pt-6" : "pt-6 md:pt-0 md:pl-12"}`}>
              <div className="flex items-center gap-4">
                <div className="flex items-center justify-center shrink-0">
                  <Phone size={28} className="text-emerald-600 stroke-[1.5]" />
                </div>
                <div className="text-left">
                  <p className="text-xs font-semibold text-slate-500">Call Us</p>
                  <p className="text-sm font-bold text-slate-800 mt-0.5">+91 98765 43210</p>
                </div>
              </div>
            </div>

            <div className={`flex-1 w-full text-left flex flex-col items-start ${isMobileFrame ? "pt-6" : "pt-6 md:pt-0 md:pl-12"}`}>
              <div className="flex items-center gap-4">
                <div className="flex items-center justify-center shrink-0">
                  <MapPin size={28} className="text-emerald-600 stroke-[1.5]" />
                </div>
                <div className="text-left">
                  <p className="text-xs font-semibold text-slate-500">Visit Us</p>
                  <p className="text-sm font-bold text-slate-800 mt-0.5">123, Smile Street,<br/>Surat, Gujarat 395001</p>
                </div>
              </div>
            </div>

          </div>
        </footer>

      </div>
    </>
  );
}
