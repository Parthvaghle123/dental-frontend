"use client";
import React, { useState, useEffect, useRef } from 'react';
import { motion, useInView, animate } from 'framer-motion';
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

const AnimatedCounter = ({ from = 0, to, duration = 2 }) => {
  const nodeRef = useRef(null);
  const inView = useInView(nodeRef, { once: false, amount: 0.2, margin: "-50px" });
  useEffect(() => {
    if (inView) {
      const controls = animate(from, to, {
        duration,
        onUpdate(value) {
          if (nodeRef.current) {
            nodeRef.current.textContent = Math.round(value) + (to > 15 ? "+" : "");
          }
        },
      });
      return () => controls.stop();
    }
  }, [from, to, duration, inView]);
  return <span ref={nodeRef}>{from}</span>;
};

const TypewriterHeading = ({ text, className }) => {
  const [displayedText, setDisplayedText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  
  useEffect(() => {
    let timer;
    if (!isDeleting && displayedText === text) {
      timer = setTimeout(() => setIsDeleting(true), 2000);
    } else if (isDeleting && displayedText === "") {
      timer = setTimeout(() => setIsDeleting(false), 500);
    } else {
      const timeoutTime = isDeleting ? 30 : 80;
      timer = setTimeout(() => {
        setDisplayedText(prev => {
          if (isDeleting) return prev.slice(0, -1);
          return text.slice(0, prev.length + 1);
        });
      }, timeoutTime);
    }
    return () => clearTimeout(timer);
  }, [displayedText, isDeleting, text]);

  return (
    <h1 className={className}>
      {displayedText}
      <motion.span
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 1, 0] }}
        transition={{ repeat: Infinity, duration: 0.8 }}
        className="inline-block ml-1 w-[4px] h-[0.8em] bg-emerald-600 align-middle"
      />
    </h1>
  );
};

const fadeUpVariant = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
};
const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.15 } }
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

              </div>
            </div>

            {/* Desktop Nav Links */}
            {isDesktopFrame && (
              <nav className="hidden xl:flex items-center justify-center flex-1 gap-8 text-sm font-semibold text-slate-600">
                {['home', 'services', 'doctors', 'gallery', 'branches'].map((id) => (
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
              {['home', 'services', 'doctors', 'gallery', 'branches'].map((id) => (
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
            <motion.div 
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: false, amount: 0.2 }}
              className="space-y-6"
            >
              {data.heroEyebrow && (
                <motion.div variants={fadeUpVariant} className="inline-block px-3 py-1 bg-emerald-50 text-emerald-600 font-bold text-xs tracking-wider uppercase rounded-full">
                  {data.heroEyebrow}
                </motion.div>
              )}
              <TypewriterHeading 
                text={data.heroTitle}
                className={`font-black text-slate-800 leading-[1.15] ${isMobileFrame ? "text-xl sm:text-2xl" : "text-2xl sm:text-4xl xl:text-5xl"} whitespace-pre-line`}
              />

              <motion.p variants={fadeUpVariant} className="text-slate-600 text-sm sm:text-base leading-relaxed max-w-sm">
                {data.heroSubtitle}
              </motion.p>

              <motion.div variants={fadeUpVariant} className="flex flex-wrap items-center gap-4 pt-4">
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
              </motion.div>
            </motion.div>

            {/* Right Column Image */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, x: 50 }}
              whileInView={{ opacity: 1, scale: 1, x: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              viewport={{ once: false, amount: 0.2 }}
              className={`relative ${isMobileFrame ? "mt-8" : "mt-0"}`}
            >
              {/* Background accent shape removed */}
              <div className="relative rounded-[40px] rounded-br-none overflow-hidden aspect-[4/3] w-full bg-slate-200">
                <motion.img
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
                  src="/templates/minimal_dental_treatment.png"
                  alt="Hero Patient"
                  className="w-full h-full object-cover object-center"
                />
              </div>
            </motion.div>
          </div>
        </section>

        {/* FEATURES BANNER */}
        <section className="bg-white py-12 px-4 sm:px-8 relative z-20">
          <div className="max-w-7xl mx-auto">
            <motion.div 
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: false, amount: 0.2 }}
              className={`grid grid-cols-1 ${isMobileFrame ? "grid-cols-2 gap-y-6 gap-x-2" : isTabletFrame ? "grid-cols-2 gap-6" : "md:grid-cols-4 gap-4"} bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 p-4 sm:p-6`}
            >
              {(data.heroBadges || []).map((b, i) => {
                const Icon = ICON_MAP[b.icon] || CheckCircle2;
                return (
                  <motion.div variants={fadeUpVariant} key={i} className={`flex ${isMobileFrame ? "flex-col items-center text-center gap-2" : "items-start gap-4"} p-2`}>
                    <div className="w-10 h-10 flex items-center justify-center shrink-0">
                      <Icon size={28} className="text-emerald-600 stroke-[1.5]" />
                    </div>
                    <div className="space-y-1">
                      <div className="text-[11px] sm:text-sm font-bold text-slate-800 leading-tight">{b.title}</div>
                      <div className="text-[10px] sm:text-xs text-slate-500 leading-snug">{b.desc}</div>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>
        </section>

        {/* OUR SERVICES */}
        <section id="preview-sec-services" className="px-4 sm:px-8 py-16 bg-white overflow-hidden">
          <div className="max-w-7xl mx-auto space-y-10">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.2 }}
              className="flex items-center justify-center gap-4"
            >
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-800">{data.servicesTitle || "Our Services"}</h2>
              <div className="w-12 h-0.5 bg-emerald-600"></div>
            </motion.div>

            <motion.div 
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
              viewport={{ once: false, amount: 0.2 }}
              className={`grid grid-cols-1 ${isMobileFrame ? "grid-cols-1" : isTabletFrame ? "grid-cols-2" : "md:grid-cols-3"} gap-6`}
            >
              {(data.services || []).map((srv, idx) => (
                <motion.div
                  variants={{
                    hidden: { opacity: 0, scale: 0.85 },
                    visible: { opacity: 1, scale: 1, transition: { duration: 0.5, type: "spring", bounce: 0.4 } }
                  }}
                  whileHover={{ scale: 1.03, boxShadow: "0px 10px 30px rgba(0,0,0,0.08)" }}
                  key={srv.id || idx}
                  className="p-6 rounded-2xl bg-white border border-emerald-500/20 hover:border-emerald-500/60 transition-colors duration-300 group shadow-sm space-y-4 text-left"
                >
                  <div>
                    <h3 className="text-lg font-bold text-slate-800 group-hover:text-emerald-600 transition-colors">
                      {srv.title}
                    </h3>
                    <p className="text-slate-500 text-xs mt-2 leading-relaxed">
                      {srv.desc}
                    </p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* DOCTORS SECTION */}
        <section id="preview-sec-doctors" className="px-4 sm:px-8 py-16 bg-slate-50/50 overflow-hidden">
          <div className="max-w-7xl mx-auto space-y-10">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.2 }}
              className="flex items-center justify-center gap-4"
            >
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 text-center">{data.doctorsTitle || "Our Doctors"}</h2>
              <div className="w-12 h-0.5 bg-emerald-600"></div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ duration: 1 }}
              viewport={{ once: false, amount: 0.2 }}
              className="relative overflow-hidden w-full group py-4"
            >
              <div className="flex w-max animate-marquee space-x-4 sm:space-x-6 hover:[animation-play-state:paused]">
                {[...(data.doctors || []), ...(data.doctors || [])].map((doc, idx) => (
                  <motion.div 
                    whileHover={{ y: -8, scale: 1.02, boxShadow: "0px 15px 40px rgba(0,0,0,0.12)" }}
                    transition={{ type: "spring", stiffness: 300 }}
                    key={`${doc.name}-${idx}`} 
                    className="w-56 sm:w-64 shrink-0 bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm p-4 space-y-4 transition-colors duration-300 hover:border-emerald-200"
                  >
                    <div className="aspect-square bg-slate-100 rounded-xl overflow-hidden relative">
                      <div className="absolute inset-0 bg-emerald-500/0 group-hover:bg-emerald-500/5 transition-colors duration-300 z-10" />
                      <img
                        src={getImageUrl(doc.image)}
                        alt={doc.name}
                        className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-700 relative z-0"
                      />
                    </div>
                    <div className="text-center relative z-20 bg-white">
                      <h3 className="font-bold text-slate-800 text-sm">{doc.name}</h3>
                      <p className="text-[10px] text-slate-500 mt-1 font-semibold">{doc.degree}</p>
                      <p className="text-[11px] text-slate-600 mt-1">{doc.spec}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* CLINIC GALLERY */}
        <section id="preview-sec-gallery" className="px-4 sm:px-8 py-16 bg-white overflow-hidden">
          <div className="max-w-7xl mx-auto space-y-10">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: false, amount: 0.2 }}
              className="flex items-center justify-center gap-4"
            >
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 text-center">{data.galleryTitle || "Clinic Gallery"}</h2>
              <div className="w-12 h-0.5 bg-emerald-600"></div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ duration: 1.2 }}
              viewport={{ once: false, amount: 0.2 }}
              className="relative overflow-hidden w-full group py-4"
            >
              <div className="flex w-max animate-marquee space-x-4 hover:[animation-play-state:paused]">
                {[...(data.galleryImages || []), ...(data.galleryImages || [])].map((img, idx) => (
                  <div key={`${img.id || idx}-${idx}`} className="group/item relative h-48 sm:h-56 w-64 sm:w-80 rounded-2xl overflow-hidden border border-slate-100 shadow-sm shrink-0 cursor-pointer">
                    <img src={getImageUrl(img.url)} alt={img.title} className="w-full h-full object-cover group-hover/item:scale-110 transition-transform duration-700 relative z-0" />
                    <div className="absolute inset-0 bg-slate-900/0 group-hover/item:bg-slate-900/20 transition-colors duration-500 z-10"></div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* BRANCHES SECTION */}
        <section id="preview-sec-branches" className="px-4 sm:px-8 py-16 bg-slate-50/50 overflow-hidden">
          <div className="max-w-7xl mx-auto space-y-10">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: false, amount: 0.2 }}
              className="flex items-center justify-center gap-4"
            >
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 text-center">{data.branchesTitle || "Our Branches"}</h2>
              <div className="w-12 h-0.5 bg-emerald-600"></div>
            </motion.div>

            <motion.div 
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
              viewport={{ once: false, amount: 0.2, margin: "-50px" }}
              className={`grid ${isDesktopFrame ? "grid-cols-2" : "grid-cols-1"} gap-8`}
            >
              {(data.branches || []).map((branch, idx) => (
                <motion.div 
                  variants={{
                    hidden: { opacity: 0, scale: 0.8 },
                    visible: { opacity: 1, scale: 1, transition: { duration: 0.5, type: "spring", bounce: 0.3 } }
                  }}
                  key={branch.id || idx} 
                  className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-all duration-300 relative overflow-hidden flex flex-col sm:flex-row gap-5"
                >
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
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* FOOTER / CONTACT INFO */}
        <footer id="preview-sec-contact" className="bg-[#f2fcf8] border-t border-emerald-100 px-4 sm:px-8 py-10 mt-8 overflow-hidden">
          <motion.div 
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: false, amount: 0.2 }}
            className={`max-w-7xl mx-auto flex ${isMobileFrame ? "flex-col gap-6 divide-y divide-emerald-200" : "flex-col md:flex-row gap-8 md:gap-4 divide-y md:divide-y-0 md:divide-x divide-emerald-200"} items-start justify-between`}
          >
            
            <motion.div variants={fadeUpVariant} className={`flex-1 w-full text-left flex flex-col items-start ${isMobileFrame ? "pt-6 first:pt-0" : "pt-6 md:pt-0"} cursor-pointer group`} onClick={handleBookAppointment}>
              <div className="flex items-center gap-4">
                <div className="flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-300">
                  <Calendar size={28} className="text-emerald-600 stroke-[1.5]" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-bold text-slate-800 group-hover:text-emerald-600 transition-colors">Book Appointment</p>
                  <p className="text-xs font-semibold text-slate-500 mt-0.5">It's quick, easy & convenient.</p>
                </div>
              </div>
            </motion.div>

            <motion.div variants={fadeUpVariant} className={`flex-1 w-full text-left flex flex-col items-start ${isMobileFrame ? "pt-6" : "pt-6 md:pt-0 md:pl-12"}`}>
              <div className="flex items-center gap-4">
                <div className="flex items-center justify-center shrink-0">
                  <Phone size={28} className="text-emerald-600 stroke-[1.5]" />
                </div>
                <div className="text-left">
                  <p className="text-xs font-semibold text-slate-500">Call Us</p>
                  <p className="text-sm font-bold text-slate-800 mt-0.5">{data.phone || "+91 98765 43210"}</p>
                </div>
              </div>
            </motion.div>

            <motion.div variants={fadeUpVariant} className={`flex-1 w-full text-left flex flex-col items-start ${isMobileFrame ? "pt-6" : "pt-6 md:pt-0 md:pl-12"}`}>
              <div className="flex items-center gap-4">
                <div className="flex items-center justify-center shrink-0">
                  <MapPin size={28} className="text-emerald-600 stroke-[1.5]" />
                </div>
                <div className="text-left">
                  <p className="text-xs font-semibold text-slate-500">Visit Us</p>
                  <p className="text-sm font-bold text-slate-800 mt-0.5">{data.address || "123, Smile Street, Surat"}</p>
                </div>
              </div>
            </motion.div>

          </motion.div>
        </footer>

      </div>
    </>
  );
}
