"use client";
import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Caveat } from 'next/font/google';

const caveat = Caveat({ subsets: ['latin'], weight: '700' });
import {
  Menu, X, Play, Shield, Users, Clock, Monitor, Building2,
  Settings, CreditCard, PieChart, CheckCircle2, ChevronRight,
  ChevronLeft, Star, Phone, Mail, MapPin, Smile, ArrowRight,
  MessageSquare, GraduationCap, Award, Calendar, Briefcase, Camera
} from 'lucide-react';
import { toast } from "sonner";
import { motion, useInView, animate, AnimatePresence } from 'framer-motion';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

import FeatureTooltip from '@/components/FeatureTooltip';

const AnimatedCounter = ({ from = 0, to, duration = 2, suffix = "", prefix = "", decimals = 0 }) => {
  const nodeRef = useRef(null);
  const inView = useInView(nodeRef, { once: false, amount: 0.2, margin: "-50px" });
  useEffect(() => {
    if (inView) {
      const controls = animate(from, to, {
        duration,
        onUpdate(value) {
          if (nodeRef.current) {
            nodeRef.current.textContent = prefix + (decimals > 0 ? value.toFixed(decimals) : Math.round(value).toLocaleString()) + suffix;
          }
        },
      });
      return () => controls.stop();
    }
  }, [from, to, duration, inView, suffix, prefix, decimals]);
  return <span ref={nodeRef}>{prefix}{from}{suffix}</span>;
};

const iconBounceVariants = {
  hidden: { y: 0 },
  visible: {
    y: [0, -8, 0, -4, 0],
    transition: { duration: 0.8, ease: "easeInOut", delay: 0.2 }
  }
};

const cardStaggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const cardItemVariant = {
  hidden: { opacity: 0, y: 40, scale: 0.9 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.6,
      ease: "easeOut"
    }
  }
};

const fadeUpVariant = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.15 } }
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
        className="inline-block ml-1 w-[4px] h-[0.8em] bg-blue-600 align-middle"
      />
    </h1>
  );
};
const Navbar = ({ onPricingClick }) => (
  <nav className="py-4 px-6 md:px-12 bg-blue-50/70 backdrop-blur-md w-full sticky top-0 z-50 border-b border-white/20 transition-all">
    <div className="max-w-7xl mx-auto flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className="w-12 h-12 flex items-center justify-center shrink-0">
          <img src="/main-page/logo.png" alt="DentCare360 Logo" className="w-full h-full object-contain scale-[1.5]" />
        </div>
        <span className="text-xl font-bold text-gray-900">DentCare360</span>
      </div>

      <div className="hidden md:flex items-center gap-8 font-bold text-gray-600">
        <button onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })} className="hover:text-blue-600 transition-colors">Features</button>
        <button onClick={() => document.getElementById('productivity')?.scrollIntoView({ behavior: 'smooth' })} className="hover:text-blue-600 transition-colors">Productivity</button>
        <button onClick={() => document.getElementById('internships')?.scrollIntoView({ behavior: 'smooth' })} className="hover:text-blue-600 transition-colors">Internships</button>
        <button onClick={() => document.getElementById('reels')?.scrollIntoView({ behavior: 'smooth' })} className="hover:text-blue-600 transition-colors">Reels</button>
        <button onClick={() => document.getElementById('testimonials')?.scrollIntoView({ behavior: 'smooth' })} className="hover:text-blue-600 transition-colors">Testimonials</button>
        <button onClick={onPricingClick} className="hover:text-blue-600 transition-colors">Pricing</button>
      </div>

      <div className="hidden md:flex items-center gap-4">
        <Link href="/login" className="px-7 py-2.5 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-all duration-300 shadow-md shadow-blue-600/20 hover:shadow-lg hover:shadow-blue-600/30 hover:-translate-y-0.5">
          Login
        </Link>
      </div>

      <button className="md:hidden text-gray-600">
        <Menu size={24} />
      </button>
    </div>
  </nav>
);

const Hero = () => (
  <section id="hero" className="relative px-6 md:px-12 pt-16 pb-24 overflow-hidden bg-transparent">
    <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
      {/* Left Content */}
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: false, amount: 0.2 }}
        className="space-y-8 z-10"
      >
        <motion.div variants={fadeUpVariant} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-100/50 text-blue-700 text-sm font-medium border border-blue-200">
          <Star size={14} className="fill-blue-700" />
          <span>All-in-One Dental Clinic Management Software</span>
        </motion.div>

        <TypewriterHeading
          text="Smarter Dental Management All in One Place"
          className="text-5xl md:text-6xl font-bold text-gray-900 leading-tight"
        />

        <motion.p variants={fadeUpVariant} className="text-lg text-gray-600 max-w-lg leading-relaxed">
          Manage appointments, patients, treatments, billing, and multi-branch operations effortlessly.
        </motion.p>

        <motion.div variants={fadeUpVariant} className="flex flex-wrap items-center gap-4 pt-4 relative">
          <Link href="/register" className="flex items-center gap-2 px-8 py-3.5 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20">
            Get Started <ArrowRight size={18} />
          </Link>
          <FeatureTooltip text="Start your clinic setup!" direction="left" position="bottom" className="left-4 top-[100%] mt-2 hidden sm:flex" />
          <button className="flex items-center gap-2 px-8 py-3.5 bg-white text-gray-700 font-bold rounded-xl border border-gray-200 hover:bg-gray-50 transition-all">
            <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center">
              <Play size={12} className="text-blue-600 ml-0.5 fill-blue-600" />
            </div>
            Explore Features
          </button>
        </motion.div>

        <motion.div variants={fadeUpVariant} className="flex flex-wrap items-center gap-6 pt-8 text-sm font-medium text-gray-600">
          <div className="flex items-center gap-2"><div className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center text-blue-600"><CheckCircle2 size={12} /></div> Easy to Use</div>
          <div className="flex items-center gap-2"><div className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center text-blue-600"><Shield size={12} /></div> Secure & Reliable</div>
          <div className="flex items-center gap-2"><div className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center text-blue-600"><Building2 size={12} /></div> Multi-Branch</div>
          <div className="flex items-center gap-2"><div className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center text-blue-600"><Clock size={12} /></div> 24/7 Support</div>
        </motion.div>
      </motion.div>

      {/* Right Graphic Mockup */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, x: 50 }}
        whileInView={{ opacity: 1, scale: 1, x: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        viewport={{ once: false, amount: 0.2 }}
        className="relative h-[500px] lg:h-[650px] hidden lg:block w-full"
      >
        {/* Glow behind image */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-blue-100/50 rounded-full w-[110%] max-w-[700px] aspect-square blur-[100px] z-0"></div>

        {/* Image Container with floating effect */}
        <motion.div
          animate={{ y: [0, -15, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gradient-to-tr from-blue-100 to-blue-50 rounded-[3rem] lg:rounded-[4rem] w-[90%] max-w-[600px] aspect-square shadow-[0_30px_60px_-15px_rgba(0,0,0,0.15)] overflow-hidden z-10 border-[6px] border-white"
        >
          {/* Cartoon Doctor Image */}
          <motion.img
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
            src="/main-page/mixed_realism_dentist.png"
            alt="Doctor and Patient Mixed Realism"
            className="w-full h-full object-cover"
          />
        </motion.div>


      </motion.div>
    </div>
  </section>
);

const Stats = () => (
  <section id="stats" className="px-6 md:px-12 -mt-12 relative z-20">
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: false, amount: 0.2 }}
      variants={{
        hidden: { opacity: 0, y: 30 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.8, type: "spring", stiffness: 80, damping: 15 } }
      }}
      className="max-w-6xl mx-auto relative"
    >
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 divide-y md:divide-y-0 md:divide-x divide-gray-100">

        <div className="flex items-center gap-4 px-4">
          <motion.div 
            variants={iconBounceVariants}
            className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0"
          >
            <Users size={24} />
          </motion.div>
          <div>
            <div className="text-2xl font-bold text-gray-900"><AnimatedCounter from={0} to={500} suffix="+" /></div>
            <div className="text-sm text-gray-500">Dental Clinics<br />Trust Us</div>
          </div>
        </div>

        <div className="flex items-center gap-4 px-4 pt-4 md:pt-0">
          <motion.div 
            variants={iconBounceVariants}
            className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center text-green-600 shrink-0"
          >
            <Smile size={24} />
          </motion.div>
          <div>
            <div className="text-2xl font-bold text-gray-900"><AnimatedCounter from={0} to={50000} suffix="+" /></div>
            <div className="text-sm text-gray-500">Patients Managed<br />Every Day</div>
          </div>
        </div>

        <div className="flex items-center gap-4 px-4 pt-4 md:pt-0">
          <motion.div 
            variants={iconBounceVariants}
            className="w-12 h-12 rounded-xl bg-orange-50 flex items-center justify-center text-orange-600 shrink-0"
          >
            <Settings size={24} />
          </motion.div>
          <div>
            <div className="text-2xl font-bold text-gray-900"><AnimatedCounter from={0} to={100} suffix="+" /></div>
            <div className="text-sm text-gray-500">Powerful<br />Features</div>
          </div>
        </div>

        <div className="flex items-center gap-4 px-4 pt-4 md:pt-0 justify-between">
          <div className="flex items-center gap-4">
            <motion.div 
              variants={iconBounceVariants}
              className="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600 shrink-0"
            >
              <Shield size={24} />
            </motion.div>
            <div>
              <div className="text-2xl font-bold text-gray-900"><AnimatedCounter from={0} to={99.9} decimals={1} suffix="%" /></div>
              <div className="text-sm text-gray-500">Uptime & Data<br />Security</div>
            </div>
          </div>
          <button className="w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-600/30 shrink-0 hover:bg-blue-700 transition-colors">
            <MessageSquare size={20} />
          </button>
        </div>

      </div>
      </div>
      <FeatureTooltip text="100+ Powerful Features!" direction="left" className="-right-12 -top-6 hidden lg:flex z-50" />
    </motion.div>
  </section>
);

const Features = () => (
  <section id="features" className="px-6 md:px-12 py-24 bg-transparent overflow-hidden">
    <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-16">
      <motion.div
        initial={{ opacity: 0, x: -50 }}
        whileInView={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        viewport={{ once: false, amount: 0.2 }}
        className="lg:col-span-1 space-y-6"
      >
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-100/50 text-blue-700 text-sm font-medium border border-blue-200">
          <Settings size={14} className="text-blue-600" />
          <span>Everything You Need</span>
        </div>
        <h2 className="text-4xl font-bold text-gray-900 leading-tight">
          Powerful Features to <span className="text-blue-600">Simplify Your Workflow</span>
        </h2>
        <p className="text-gray-600 leading-relaxed">
          DentCare helps dental clinics of all sizes streamline their daily operations, improve patient experience, and grow their practice.
        </p>
        <button className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition-all shadow-md shadow-blue-600/20">
          View All Features <ArrowRight size={16} />
        </button>
      </motion.div>

      <motion.div
        variants={cardStaggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: false, amount: 0.15 }}
        style={{ perspective: "1200px" }}
        className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 relative"
      >
        {[
          { icon: <CheckCircle2 size={20} />, title: "Online Booking", desc: "Allow patients to book appointments 24/7.", color: "blue" },
          { icon: <CreditCard size={20} />, title: "Integrated Billing", desc: "Generate invoices and accept payments easily.", color: "green" },
          { icon: <Users size={20} />, title: "Patient Records", desc: "Secure and detailed electronic health records.", color: "orange" },
          { icon: <Monitor size={20} />, title: "Multi-Branch", desc: "Manage multiple clinics from a single dashboard.", color: "purple" },
          { icon: <PieChart size={20} />, title: "Analytics", desc: "Detailed reports on revenue and patient visits.", color: "pink" },
          { icon: <Shield size={20} />, title: "Data Security", desc: "HIPAA compliant encrypted cloud storage.", color: "blue" }
        ].map((feature, i) => (
          <motion.div
            key={i}
            variants={cardItemVariant}
            whileHover={{
              rotateY: 8,
              rotateX: -8,
              y: -5,
              scale: 1.02,
              boxShadow: "0px 20px 40px rgba(59, 130, 246, 0.15)"
            }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            style={{ transformStyle: "preserve-3d" }}
            className="bg-white p-6 rounded-2xl border border-gray-150 transition-all duration-300 group cursor-pointer"
          >
            <div className={`w-10 h-10 rounded-xl mb-4 flex items-center justify-center 
              ${feature.color === 'blue' ? 'bg-blue-50 text-blue-600' :
                feature.color === 'orange' ? 'bg-orange-50 text-orange-600' :
                  feature.color === 'purple' ? 'bg-purple-50 text-purple-600' :
                    feature.color === 'pink' ? 'bg-pink-50 text-pink-600' :
                      'bg-green-50 text-green-600'}`}>
              {feature.icon}
            </div>
            <h3 className="font-bold text-gray-900 mb-2 text-sm">{feature.title}</h3>
            <p className="text-gray-500 text-xs leading-relaxed">{feature.desc}</p>
          </motion.div>
        ))}
        <FeatureTooltip text="Patients can book appointments 24/7  interaction" direction="left" className="-right-16 -top-16 hidden lg:flex" />
      </motion.div>
    </div>
  </section>
);

const Productivity = () => {
  const [activeView, setActiveView] = useState('Day');

  return (
    <section id="productivity" className="px-6 md:px-12 pt-12 pb-24 overflow-hidden">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] gap-12 lg:gap-16 items-center">
        {/* Premium Calendar UI Mockup */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          viewport={{ once: false, amount: 0.2 }}
          className="w-full relative"
        >
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="bg-white rounded-[2rem] shadow-[0_24px_60px_-15px_rgba(0,0,0,0.08)] border border-gray-100 p-8 w-full"
          >
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-xl font-extrabold text-gray-900 tracking-tight">Appointments</h3>
              <div className="flex gap-4">
                <div className="flex bg-[#f8fafc] rounded-xl p-1.5 text-xs font-semibold border border-gray-100 shadow-sm">
                  <button
                    onClick={() => setActiveView('Day')}
                    className={`px-4 py-1.5 rounded-lg transition-all ${activeView === 'Day' ? 'bg-white shadow-sm text-gray-900 ring-1 ring-gray-900/5' : 'text-gray-400 hover:text-gray-600'}`}
                  >
                    Day
                  </button>
                  <button
                    onClick={() => setActiveView('Week')}
                    className={`px-4 py-1.5 rounded-lg transition-all ${activeView === 'Week' ? 'bg-white shadow-sm text-gray-900 ring-1 ring-gray-900/5' : 'text-gray-400 hover:text-gray-600'}`}
                  >
                    Week
                  </button>
                  <button
                    onClick={() => setActiveView('Month')}
                    className={`px-4 py-1.5 rounded-lg transition-all ${activeView === 'Month' ? 'bg-white shadow-sm text-gray-900 ring-1 ring-gray-900/5' : 'text-gray-400 hover:text-gray-650'}`}
                  >
                    Month
                  </button>
                </div>
              </div>
            </div>

            {/* Calendar Container */}
            <div className="border border-gray-100 rounded-2xl overflow-hidden flex bg-white relative min-h-[420px]">

              {/* Time Sidebar */}
              <div className="w-20 bg-gray-50/50 border-r border-gray-100 flex flex-col py-6 gap-10 text-[11px] text-gray-400 text-right pr-4 font-semibold tracking-wider uppercase shrink-0">
                <span>09:00 AM</span>
                <span>10:00 AM</span>
                <span>11:00 AM</span>
                <span>12:00 PM</span>
                <span>01:00 PM</span>
                <span>02:00 PM</span>
                <span>03:00 PM</span>
              </div>

              {/* Calendar Body with Grid lines */}
              <div className="flex-1 relative bg-white bg-[linear-gradient(to_bottom,#f8fafc_1px,transparent_1px)] bg-[size:100%_3.4rem] overflow-hidden">
                {/* Current Time Indicator line */}
                <div className="absolute top-[8rem] left-0 w-full flex items-center z-0">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500 -ml-[5px] shadow-sm shadow-red-500/50"></div>
                  <div className="h-[2px] w-full bg-red-500/30"></div>
                </div>

                <AnimatePresence mode="wait">
                  {activeView === 'Day' && (
                    <motion.div
                      key="day"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -15 }}
                      transition={{ duration: 0.3 }}
                      className="absolute inset-0"
                    >
                      {/* Mock Event 1 */}
                      <div className="absolute top-6 left-6 w-[40%] max-w-[280px] bg-blue-50/90 border-l-[6px] border-blue-500 p-3.5 rounded-xl text-sm shadow-sm hover:-translate-y-1 transition-transform cursor-pointer">
                        <div className="font-bold text-gray-900">Rahul Patel</div>
                        <div className="text-gray-500 text-xs mt-0.5">Root Canal</div>
                        <div className="inline-flex mt-3 px-2.5 py-0.5 bg-white text-blue-600 text-[10px] font-bold rounded shadow-sm">Branch A</div>
                      </div>

                      {/* Mock Event 2 */}
                      <div className="absolute top-[6.8rem] right-6 w-[45%] max-w-[320px] bg-rose-50/90 border-l-[6px] border-rose-500 p-3.5 rounded-xl text-sm shadow-sm hover:-translate-y-1 transition-transform cursor-pointer z-10">
                        <div className="font-bold text-gray-900">Neha Shah</div>
                        <div className="text-gray-500 text-xs mt-0.5">Tooth Filling</div>
                        <div className="inline-flex mt-3 px-2.5 py-0.5 bg-white text-rose-600 text-[10px] font-bold rounded shadow-sm">Branch B</div>
                      </div>

                      {/* Mock Event 3 */}
                      <div className="absolute top-[13.5rem] left-6 w-[35%] max-w-[240px] bg-blue-50/90 border-l-[6px] border-blue-500 p-3.5 rounded-xl text-sm shadow-sm hover:-translate-y-1 transition-transform cursor-pointer">
                        <div className="font-bold text-gray-900">Vikram Joshi</div>
                        <div className="text-gray-500 text-xs mt-0.5">Implant</div>
                        <div className="inline-flex mt-3 px-2.5 py-0.5 bg-white text-blue-600 text-[10px] font-bold rounded shadow-sm">Branch A</div>
                      </div>

                      {/* Mock Event 4 */}
                      <div className="absolute top-[15rem] right-12 w-[38%] max-w-[260px] bg-emerald-50/90 border-l-[6px] border-emerald-500 p-3.5 rounded-xl text-sm shadow-sm hover:-translate-y-1 transition-transform cursor-pointer z-10">
                        <div className="font-bold text-gray-900">Priya Desai</div>
                        <div className="text-gray-500 text-xs mt-0.5">Routine Checkup</div>
                        <div className="inline-flex mt-3 px-2.5 py-0.5 bg-white text-emerald-600 text-[10px] font-bold rounded shadow-sm">Branch C</div>
                      </div>
                    </motion.div>
                  )}

                  {activeView === 'Week' && (
                    <motion.div
                      key="week"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -15 }}
                      transition={{ duration: 0.3 }}
                      className="absolute inset-0"
                    >
                      <div className="absolute top-6 left-6 w-[40%] max-w-[280px] bg-purple-50/90 border-l-[6px] border-purple-500 p-3.5 rounded-xl text-sm shadow-sm hover:-translate-y-1 transition-transform cursor-pointer">
                        <div className="font-bold text-gray-900">Amit Verma</div>
                        <div className="text-gray-505 text-xs mt-0.5">Braces Consultation</div>
                        <div className="inline-flex mt-3 px-2.5 py-0.5 bg-white text-purple-600 text-[10px] font-bold rounded shadow-sm">Branch A</div>
                      </div>
                      <div className="absolute top-[6.8rem] right-6 w-[45%] max-w-[320px] bg-orange-50/90 border-l-[6px] border-orange-500 p-3.5 rounded-xl text-sm shadow-sm hover:-translate-y-1 transition-transform cursor-pointer z-10">
                        <div className="font-bold text-gray-900">Sneha Patel</div>
                        <div className="text-gray-500 text-xs mt-0.5">Teeth Cleaning</div>
                        <div className="inline-flex mt-3 px-2.5 py-0.5 bg-white text-orange-600 text-[10px] font-bold rounded shadow-sm">Branch B</div>
                      </div>
                      <div className="absolute top-[13.6rem] left-6 w-[35%] max-w-[240px] bg-sky-50/90 border-l-[6px] border-sky-500 p-3.5 rounded-xl text-sm shadow-sm hover:-translate-y-1 transition-transform cursor-pointer">
                        <div className="font-bold text-gray-900">Karan Mehta</div>
                        <div className="text-gray-500 text-xs mt-0.5">Root Canal</div>
                        <div className="inline-flex mt-3 px-2.5 py-0.5 bg-white text-sky-600 text-[10px] font-bold rounded shadow-sm">Branch C</div>
                      </div>
                      <div className="absolute top-[18rem] right-12 w-[38%] max-w-[260px] bg-teal-50/90 border-l-[6px] border-teal-500 p-3.5 rounded-xl text-sm shadow-sm hover:-translate-y-1 transition-transform cursor-pointer z-10">
                        <div className="font-bold text-gray-900">Pooja Shah</div>
                        <div className="text-gray-500 text-xs mt-0.5">Follow-up</div>
                        <div className="inline-flex mt-3 px-2.5 py-0.5 bg-white text-teal-600 text-[10px] font-bold rounded shadow-sm">Branch A</div>
                      </div>
                    </motion.div>
                  )}

                  {activeView === 'Month' && (
                    <motion.div
                      key="month"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -15 }}
                      transition={{ duration: 0.3 }}
                      className="absolute inset-0"
                    >
                      <div className="absolute top-4 left-6 w-[40%] max-w-[280px] bg-indigo-50/90 border-l-[6px] border-indigo-500 p-3.5 rounded-xl text-sm shadow-sm hover:-translate-y-1 transition-transform cursor-pointer">
                        <div className="font-bold text-gray-900">Rajesh Kumar</div>
                        <div className="text-gray-500 text-xs mt-0.5">General Checkup</div>
                        <div className="inline-flex mt-3 px-2.5 py-0.5 bg-white text-indigo-600 text-[10px] font-bold rounded shadow-sm">Branch B</div>
                      </div>
                      <div className="absolute top-[6rem] right-6 w-[45%] max-w-[320px] bg-pink-50/90 border-l-[6px] border-pink-500 p-3.5 rounded-xl text-sm shadow-sm hover:-translate-y-1 transition-transform cursor-pointer z-10">
                        <div className="font-bold text-gray-900">Nisha Desai</div>
                        <div className="text-gray-500 text-xs mt-0.5">Implant Consultation</div>
                        <div className="inline-flex mt-3 px-2.5 py-0.5 bg-white text-pink-600 text-[10px] font-bold rounded shadow-sm">Branch A</div>
                      </div>
                      <div className="absolute top-[11.5rem] left-8 w-[40%] max-w-[280px] bg-lime-50/90 border-l-[6px] border-lime-500 p-3.5 rounded-xl text-sm shadow-sm hover:-translate-y-1 transition-transform cursor-pointer">
                        <div className="font-bold text-gray-900">Aarav Joshi</div>
                        <div className="text-gray-500 text-xs mt-0.5">Orthodontics</div>
                        <div className="inline-flex mt-3 px-2.5 py-0.5 bg-white text-lime-600 text-[10px] font-bold rounded shadow-sm">Branch C</div>
                      </div>
                      <div className="absolute top-[15rem] right-12 w-[38%] max-w-[260px] bg-cyan-50/90 border-l-[6px] border-cyan-500 p-3.5 rounded-xl text-sm shadow-sm hover:-translate-y-1 transition-transform cursor-pointer z-10">
                        <div className="font-bold text-gray-900">Meera Patel</div>
                        <div className="text-gray-500 text-xs mt-0.5">Teeth Whitening</div>
                        <div className="inline-flex mt-3 px-2.5 py-0.5 bg-white text-cyan-600 text-[10px] font-bold rounded shadow-sm">Branch A</div>
                      </div>
                      <div className="absolute top-[19.5rem] left-6 w-[35%] max-w-[240px] bg-fuchsia-50/90 border-l-[6px] border-fuchsia-500 p-3.5 rounded-xl text-sm shadow-sm hover:-translate-y-1 transition-transform cursor-pointer z-20">
                        <div className="font-bold text-gray-900">Harsh Patel</div>
                        <div className="text-gray-500 text-xs mt-0.5">Tooth Extraction</div>
                        <div className="inline-flex mt-3 px-2.5 py-0.5 bg-white text-fuchsia-600 text-[10px] font-bold rounded shadow-sm">Branch B</div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
          <FeatureTooltip text="Schedule, Organize & Manage Appointments" direction="right" className="-left-20 -top-12 hidden xl:flex" />
        </motion.div>

        {/* Content */}
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          viewport={{ once: false, amount: 0.2 }}
          className="space-y-8"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-100/50 text-blue-700 text-sm font-medium border border-blue-200">
            <Star size={14} className="fill-blue-700" />
            <span>Smart & Organized</span>
          </div>

          <h2 className="text-4xl font-bold text-gray-900 leading-tight">
            Organize Your Day,<br />Maximize <span className="text-blue-600">Productivity</span>
          </h2>

          <ul className="space-y-4">
            {[
              "Color-coded appointments by branch",
              "Doctor-wise schedule & availability",
              "Easy reschedule & drag-drop",
              "Reduce no-shows with reminders"
            ].map((item, i) => (
              <li key={i} className="flex items-center gap-3 text-gray-700 font-medium">
                <div className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
                  <CheckCircle2 size={12} />
                </div>
                {item}
              </li>
            ))}
          </ul>

          <Link href="/register" className="flex items-center gap-2 px-8 py-3.5 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 inline-flex w-fit">
            Get Started <ArrowRight size={18} />
          </Link>
        </motion.div>
      </div>
    </section>
  );
};

const Testimonials = () => (
  <section id="testimonials" className="px-6 md:px-12 pt-0 pb-24 bg-transparent relative z-20">
    <div className="max-w-7xl mx-auto">
      <h2 className="text-3xl md:text-4xl font-extrabold text-[#0f172a] text-center mb-16 tracking-tight">Loved by Dental Professionals</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8" style={{ perspective: "1200px" }}>
        {[
          {
            text: "DentCare has completely transformed the way we manage our clinic. Everything is so well organized now!",
            name: "Dr. Milan Shah",
            clinic: "Smile Care Dental Clinic",
            stars: 5,
            image: "https://randomuser.me/api/portraits/men/32.jpg"
          },
          {
            text: "The multi-branch management and WhatsApp reminders are game-changers for our practice.",
            name: "Dr. Priya Desai",
            clinic: "Bright Dental Care",
            stars: 4,
            image: "https://randomuser.me/api/portraits/women/44.jpg"
          },
          {
            text: "Excellent software with an amazing support team. Highly recommended for every dental clinic.",
            name: "Dr. Kunal Mehta",
            clinic: "Mehta Dental Hub",
            stars: 5,
            image: "https://randomuser.me/api/portraits/men/45.jpg"
          }
        ].map((testimonial, i) => (
          <motion.div
            key={i}
            initial="hidden"
            whileInView="visible"
            variants={{
              hidden: { opacity: 0, y: 30, scale: 0.95 },
              visible: {
                opacity: 1,
                y: 0,
                scale: 1,
                transition: { duration: 0.6, delay: i * 0.1, type: "spring", stiffness: 80, damping: 15 }
              }
            }}
            viewport={{ once: false, amount: 0.15 }}
            whileHover={{
              rotateY: 6,
              rotateX: -6,
              y: -5,
              scale: 1.02,
              boxShadow: "0px 20px 45px rgba(59, 130, 246, 0.12)"
            }}
            style={{ transformStyle: "preserve-3d" }}
            className="bg-white p-8 md:p-10 rounded-[1.5rem] border border-gray-100 relative mt-4 transition-all duration-300 cursor-pointer"
          >
            <motion.div 
              variants={{
                hidden: {},
                visible: {
                  transition: {
                    staggerChildren: 0.1
                  }
                }
              }}
              className="flex gap-1 mb-6 text-[#FFC107]"
            >
              {[...Array(testimonial.stars)].map((_, j) => (
                <motion.div
                  key={j}
                  variants={{
                    hidden: { opacity: 0, scale: 0.5 },
                    visible: { opacity: 1, scale: 1, transition: { duration: 0.3 } }
                  }}
                >
                  <Star key={j} size={20} className="fill-current" />
                </motion.div>
              ))}
            </motion.div>
            <p className="text-[#4b5563] mb-8 text-[15px] leading-relaxed min-h-[80px]">{testimonial.text}</p>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-[#e0f2fe] flex-shrink-0 flex items-center justify-center text-[#0284c7] font-bold text-lg overflow-hidden border-2 border-gray-100 shadow-sm">
                {testimonial.image ? (
                  <img src={testimonial.image} alt={testimonial.name} className="w-full h-full object-cover" />
                ) : (
                  testimonial.name.split(' ')[1][0]
                )}
              </div>
              <div>
                <div className="font-bold text-[#0f172a]">{testimonial.name}</div>
                <div className="text-sm text-[#64748b]">{testimonial.clinic}</div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>


    </div>
  </section>
);

const Footer = ({ onPricingClick }) => (
  <footer className="bg-[#0f172a] text-gray-400 pt-32 pb-8 px-6 md:px-12">
    <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 mb-12 border-b border-gray-800 pb-12">
      <div className="lg:col-span-2 space-y-6">
        <div className="flex items-center gap-2 text-white">
          <div className="w-12 h-12 flex items-center justify-center shrink-0">
            <img src="/main-page/logo.png" alt="DentCare360 Logo" className="w-full h-full object-contain scale-[1.5]" />
          </div>
          <span className="text-xl font-bold">DentCare360</span>
        </div>
        <p className="text-sm text-gray-400 max-w-sm leading-relaxed">
          All-in-one dental clinic management software to simplify your operations, improve patient care, and grow your practice.
        </p>
        <div className="flex gap-4">
          <a href="#" className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center hover:bg-blue-600 hover:text-white transition-colors">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>
          </a>
          <a href="#" className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center hover:bg-blue-600 hover:text-white transition-colors">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
          </a>
          <a href="#" className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center hover:bg-blue-600 hover:text-white transition-colors">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg>
          </a>
          <a href="#" className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center hover:bg-blue-600 hover:text-white transition-colors">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33 2.78 2.78 0 0 0 1.94 2C5.12 19.5 12 19.5 12 19.5s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.33 29 29 0 0 0-.46-5.33z"></path><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"></polygon></svg>
          </a>
        </div>
      </div>

      <div>
        <h4 className="text-white font-bold mb-6">Product</h4>
        <ul className="space-y-4 text-sm">
          <li><a href="#" className="hover:text-blue-400 transition-colors">Features</a></li>
          <li><a href="#" className="hover:text-blue-400 transition-colors">Appointments</a></li>
          <li><a href="#" className="hover:text-blue-400 transition-colors">Patient Management</a></li>
          <li><a href="#" className="hover:text-blue-400 transition-colors">Billing & Finance</a></li>
          <li><a href="#" className="hover:text-blue-400 transition-colors">Reports</a></li>
          <li><a href="#" className="hover:text-blue-400 transition-colors">WhatsApp Reminders</a></li>
          <li>
            <button
              onClick={(e) => {
                e.preventDefault();
                onPricingClick();
              }}
              className="hover:text-blue-400 transition-colors bg-transparent border-none p-0 cursor-pointer text-left"
            >
              Pricing
            </button>
          </li>
        </ul>
      </div>

      <div>
        <h4 className="text-white font-bold mb-6">Solutions</h4>
        <ul className="space-y-4 text-sm">
          <li><a href="#" className="hover:text-blue-400 transition-colors">For Single Clinic</a></li>
          <li><a href="#" className="hover:text-blue-400 transition-colors">For Multi-Branch</a></li>
          <li><a href="#" className="hover:text-blue-400 transition-colors">For Dental Chains</a></li>
          <li><a href="#" className="hover:text-blue-400 transition-colors">For Doctors</a></li>
          <li><a href="#" className="hover:text-blue-400 transition-colors">For Receptionists</a></li>
        </ul>
      </div>

      <div>
        <h4 className="text-white font-bold mb-6">Company</h4>
        <ul className="space-y-4 text-sm mb-8">
          <li><a href="#" className="hover:text-blue-400 transition-colors">About Us</a></li>
          <li><a href="#" className="hover:text-blue-400 transition-colors">Blog</a></li>
          <li><a href="#" className="hover:text-blue-400 transition-colors">Careers</a></li>
          <li><a href="#" className="hover:text-blue-400 transition-colors">Privacy Policy</a></li>
          <li><a href="#" className="hover:text-blue-400 transition-colors">Terms & Conditions</a></li>
        </ul>
      </div>
    </div>

    <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-sm">
      <div>© 2026 DentCare360. All rights reserved.</div>
      <div className="flex items-center gap-1">Made with <Heart size={14} className="text-red-500 fill-red-500 mx-1" /> for Dental Professionals</div>
    </div>
  </footer>
);

const InternSection = ({ onOpenModal }) => {
  return (
    <section id="internships" className="px-6 md:px-12 pt-0 pb-24 bg-transparent relative z-20">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          viewport={{ once: false, amount: 0.2 }}
          className="relative overflow-hidden bg-white border border-slate-200 shadow-xl shadow-slate-200/40 rounded-[2.5rem] p-8 md:p-16"
        >
          {/* Ambient light inside card */}
          <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[300px] bg-blue-50/50 rounded-full blur-[100px] pointer-events-none"></div>
          <div className="absolute bottom-[-20%] left-[-10%] w-[50%] h-[250px] bg-indigo-50/30 rounded-full blur-[100px] pointer-events-none"></div>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 text-blue-700 text-sm font-medium border border-blue-200/80 backdrop-blur-sm">
                <GraduationCap size={16} />
                <span>Internship Program 2026</span>
              </div>

              <h2 className="text-4xl md:text-5xl font-bold tracking-tight leading-tight text-slate-900">
                Empowering the Next Generation of <span className="text-blue-600">Dental Leaders</span>
              </h2>

              <p className="text-slate-600 text-base md:text-lg leading-relaxed max-w-xl">
                Start your journey with DentCare360. Gain real-world dental clinic management insights, collaborate with seasoned professionals, and work on products powering thousands of practices.
              </p>

              <div className="pt-4 relative w-fit">
                <Link
                  href="/internships/apply"
                  className="group relative z-0 inline-flex items-center justify-center gap-2 px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-2xl shadow-lg shadow-blue-600/20 hover:shadow-xl hover:shadow-blue-600/30 hover:-translate-y-0.5 transition-all duration-300 cursor-pointer overflow-hidden"
                >
                  <span className="relative z-10">Join Now</span>
                  <ArrowRight size={18} className="relative z-10 group-hover:translate-x-1 transition-transform" />
                  <div className="absolute inset-0 bg-white/10 translate-y-[100%] group-hover:translate-y-0 transition-transform duration-300"></div>
                </Link>
                <FeatureTooltip text="Keepstart your career!" direction="left" className="-right-16 -top-10 hidden md:flex" />
              </div>
            </div>

            {/* Right Features Grid */}
            <motion.div 
              variants={cardStaggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: false, amount: 0.15 }}
              className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              {[
                {
                  icon: <Smile size={20} className="text-blue-600" />,
                  title: "Clinical Workflow",
                  desc: "Shadow senior dentists, observing patient intakes and diagnosis procedures."
                },
                {
                  icon: <Monitor size={20} className="text-emerald-600" />,
                  title: "Dental Technology",
                  desc: "Experience digital dental software, smart scheduling systems, and imaging modules."
                },
                {
                  icon: <Users size={20} className="text-purple-600" />,
                  title: "Expert Mentorship",
                  desc: "Get direct training from clinical directors and senior software creators."
                },
                {
                  icon: <Clock size={20} className="text-amber-600" />,
                  title: "Clinic Operations",
                  desc: "Understand multi-branch clinic management, dental billing, and daily operations."
                }
              ].map((perk, i) => (
                <motion.div 
                  key={i} 
                  variants={{
                    hidden: { opacity: 0, y: 30, scale: 0.95 },
                    visible: { 
                      opacity: 1, 
                      y: 0, 
                      scale: 1,
                      transition: { duration: 0.5, ease: "easeOut" }
                    }
                  }}
                  whileHover={{
                    scale: 1.03,
                    boxShadow: "0px 15px 30px rgba(59, 130, 246, 0.08)",
                    borderColor: "rgba(59, 130, 246, 0.4)",
                    backgroundColor: "#ffffff"
                  }}
                  className="bg-slate-50/80 border border-slate-100 duration-300 transition-all rounded-2xl p-5 backdrop-blur-sm cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-xl bg-white border border-slate-150 flex items-center justify-center shrink-0 shadow-sm mb-3">
                    {perk.icon}
                  </div>
                  <h3 className="font-semibold text-slate-800 text-sm mb-1">{perk.title}</h3>
                  <p className="text-slate-500 text-xs leading-relaxed">{perk.desc}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

const ApplicationModal = ({ isOpen, onClose }) => {
  const [formData, setFormData] = useState({
    fullName: '',
    emailId: '',
    mobileNumber: '',
    qualification: '',
    description: ''
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(null);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Mock API delay for high fidelity experience
    setTimeout(() => {
      toast.success("Application submitted successfully!");
      setIsSubmitting(false);
      // Reset form
      setFormData({
        fullName: '',
        emailId: '',
        mobileNumber: '',
        qualification: '',
        description: ''
      });
      setImageFile(null);
      setImagePreview(null);
      onClose();
    }, 800);
  };

  const handleCancel = () => {
    setFormData({
      fullName: '',
      emailId: '',
      mobileNumber: '',
      qualification: '',
      description: ''
    });
    setImageFile(null);
    setImagePreview(null);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleCancel}>
      <DialogContent className="sm:max-w-[580px] max-w-[calc(100%-2rem)] p-6 sm:p-8 rounded-[1.8rem] bg-white text-slate-900 border border-slate-200/60 shadow-2xl gap-0 max-h-[90vh] overflow-y-auto">
        <DialogHeader className="mb-6 pb-4 border-b border-slate-100 flex flex-col gap-2">
          <DialogTitle className="text-2xl font-bold text-slate-900 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shrink-0 shadow-sm">
              <GraduationCap className="size-5" />
            </div>
            Apply for Internship
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleFormSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="fullName" className="text-sm font-semibold text-slate-700">Full Name</Label>
            <input
              id="fullName"
              name="fullName"
              placeholder="e.g. John Doe"
              value={formData.fullName}
              onChange={handleChange}
              required
              className="h-11 w-full px-4 rounded-xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 hover:border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:ring-offset-0 transition-all duration-200 text-sm outline-none shadow-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="emailId" className="text-sm font-semibold text-slate-700">Email ID</Label>
              <input
                id="emailId"
                name="emailId"
                type="email"
                placeholder="e.g. john@example.com"
                value={formData.emailId}
                onChange={handleChange}
                required
                className="h-11 w-full px-4 rounded-xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 hover:border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:ring-offset-0 transition-all duration-200 text-sm outline-none shadow-sm"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="mobileNumber" className="text-sm font-semibold text-slate-700">Mobile Number</Label>
              <input
                id="mobileNumber"
                name="mobileNumber"
                type="tel"
                placeholder="e.g. +91 9876543210"
                value={formData.mobileNumber}
                onChange={handleChange}
                required
                className="h-11 w-full px-4 rounded-xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 hover:border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:ring-offset-0 transition-all duration-200 text-sm outline-none shadow-sm"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="qualification" className="text-sm font-semibold text-slate-700">Qualification</Label>
            <input
              id="qualification"
              name="qualification"
              placeholder="e.g. B.Tech in CS / BDS Dental Surgery"
              value={formData.qualification}
              onChange={handleChange}
              required
              className="h-11 w-full px-4 rounded-xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 hover:border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:ring-offset-0 transition-all duration-200 text-sm outline-none shadow-sm"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description" className="text-sm font-semibold text-slate-700">Description</Label>
            <textarea
              id="description"
              name="description"
              rows={4}
              placeholder="Briefly tell us why you want to join this program..."
              value={formData.description}
              onChange={handleChange}
              required
              className="w-full min-h-[110px] p-4 rounded-xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 hover:border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:ring-offset-0 transition-all duration-200 text-sm outline-none resize-none shadow-sm"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-semibold text-slate-700">Upload Your Image</Label>
            {!imagePreview ? (
              <div className="relative border-2 border-dashed border-slate-200 hover:border-blue-400 bg-slate-50/30 hover:bg-slate-50/80 rounded-xl transition-all duration-200 cursor-pointer group flex flex-col items-center justify-center py-5 px-4">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  required
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                />
                <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                  <Camera className="size-5" />
                </div>
                <p className="text-sm font-semibold text-slate-700">Upload profile image</p>
                <p className="text-xs text-slate-400 mt-1">PNG, JPG or WEBP up to 5MB</p>
              </div>
            ) : (
              <div className="relative border border-slate-200 bg-slate-50/30 rounded-xl p-4 flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg overflow-hidden border border-slate-200 shrink-0 bg-white">
                  <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-700 truncate">{imageFile.name}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{(imageFile.size / (1024 * 1024)).toFixed(2)} MB</p>
                </div>
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="h-8 px-3 rounded-lg border border-red-200 hover:border-red-300 text-red-650 hover:bg-red-50 text-xs font-bold transition-all cursor-pointer"
                >
                  Remove
                </button>
              </div>
            )}
          </div>

          <DialogFooter className="mt-6 flex flex-row justify-end gap-3 border-t border-slate-100 pt-5 bg-transparent">
            <button
              type="button"
              onClick={handleCancel}
              disabled={isSubmitting}
              className="h-11 px-6 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 active:bg-slate-100 text-sm font-semibold transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="h-11 px-8 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-md shadow-blue-600/10 hover:shadow-lg hover:shadow-blue-600/20 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer"
            >
              {isSubmitting ? "Sending..." : "Send"}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

const PricingLeadModal = ({ isOpen, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'phone') {
      const numericValue = value.replace(/\D/g, '').slice(0, 10);
      setFormData(prev => ({ ...prev, [name]: numericValue }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();

    if (formData.phone.length !== 10) {
      toast.error("Please provide a valid 10-digit phone number.");
      return;
    }

    setIsSubmitting(true);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:7001/api/v1";
      const response = await fetch(`${apiUrl}/pricing-inquiry`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to submit pricing inquiry.");
      }

      toast.success("Thank you! Your pricing inquiry has been submitted successfully.");
      setFormData({ firstName: '', lastName: '', email: '', phone: '' });
      onSubmit(formData);
    } catch (err) {
      toast.error(err.message || "Failed to submit pricing inquiry. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[480px] max-w-[calc(100%-2rem)] p-6 sm:p-8 rounded-[1.8rem] bg-white text-slate-900 border border-slate-200/60 shadow-2xl gap-0">
        <DialogHeader className="mb-6 pb-4 border-b border-slate-100 flex flex-col gap-2">
          <DialogTitle className="text-2xl font-bold text-slate-900 flex items-center gap-3">
            Pricing Inquiry
          </DialogTitle>
          <DialogDescription className="text-slate-500 text-sm">
            Please enter your details to view our subscription plans and pricing options.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleFormSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="firstName" className="text-sm font-semibold text-slate-700">First Name <span className="text-red-500">*</span></Label>
              <input
                id="firstName"
                name="firstName"
                placeholder="John"
                value={formData.firstName}
                onChange={handleChange}
                required
                className="h-11 w-full px-4 rounded-xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 hover:border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:ring-offset-0 transition-all duration-200 text-sm outline-none shadow-sm"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName" className="text-sm font-semibold text-slate-700">Last Name <span className="text-red-500">*</span></Label>
              <input
                id="lastName"
                name="lastName"
                placeholder="Doe"
                value={formData.lastName}
                onChange={handleChange}
                required
                className="h-11 w-full px-4 rounded-xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 hover:border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:ring-offset-0 transition-all duration-200 text-sm outline-none shadow-sm"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="email" className="text-sm font-semibold text-slate-700">Email Address <span className="text-red-500">*</span></Label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="john.doe@example.com"
              value={formData.email}
              onChange={handleChange}
              required
              className="h-11 w-full px-4 rounded-xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 hover:border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:ring-offset-0 transition-all duration-200 text-sm outline-none shadow-sm"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone" className="text-sm font-semibold text-slate-700">Phone Number <span className="text-red-500">*</span></Label>
            <input
              id="phone"
              name="phone"
              type="tel"
              placeholder="9876543210"
              value={formData.phone}
              onChange={handleChange}
              required
              className="h-11 w-full px-4 rounded-xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 hover:border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:ring-offset-0 transition-all duration-200 text-sm outline-none shadow-sm"
            />
          </div>

          <DialogFooter className="mt-6 flex flex-row justify-end gap-3 border-t border-slate-100 pt-5 bg-transparent">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="h-11 px-6 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 active:bg-slate-100 text-sm font-semibold transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="h-11 px-8 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-md shadow-blue-600/10 hover:shadow-lg hover:shadow-blue-600/20 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer"
            >
              {isSubmitting ? "Submitting..." : "Submit"}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

const VideoShowcase = () => {
  const videos = [
    {
      src: "AQOGF4et3ZP8GASGZS2-SUd0yG7a0ezv_dzMphear9Thw7kjtopoMfV6fzz5_7Sk5JiaccPXXQ42DVbrgWnNDPwu_8OgRL1IkbgUeRY.mp4",
      subtitle: "CRAFTED FOR PRECISION",
      title: "Advanced Root Canal"
    },
    {
      src: "AQOhRQ_1GO3Vn1sw3Xi6Vtgi9Kxj_hqCGyObxV2krMs0kfkefzkaBkbDcBc6JZmA29uv5Tqu2yhQKAnfpeoEIfNGAM5NmqlC8G5gYDE.mp4",
      subtitle: "QUICK AND EASY",
      title: "Painless Extraction"
    },
    {
      src: "AQOijFoTbMGc5HQ0p0uLlCGG9DCmHb1GaFfxRkaaNeb-MwDFOh3W8GUYfFzz9s0CLV99sxEDEpHPPV4Nt8HdmXusgqd02sNZkSKT4gU.mp4",
      subtitle: "ROBUST DESIGN",
      title: "Dental Implants"
    },
    {
      src: "AQPddnF4Oth9efHQ9nuJiFgL8cbNqJpqnm_8DPiZIeEmZbD9H8SefqHJN9-M1eLxa6qUt7t1-NlYYwC_Zfc6KGzrjboUqjLVUarZuvM.mp4",
      subtitle: "SLEEK FINISH",
      title: "Teeth Whitening"
    }
  ];

  return (
    <section id="reels" className="px-6 md:px-12 pt-4 pb-24 bg-transparent relative z-20 overflow-hidden">
      <div className="max-w-7xl mx-auto relative">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-extrabold text-[#0f172a] tracking-tight mb-4">See It In Action</h2>
          <p className="text-slate-500 text-lg md:text-xl max-w-2xl mx-auto">Discover how DentCare360 transforms dental practices through our advanced procedures and technology.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {videos.map((vid, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 40, scale: 0.95 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.6, delay: idx * 0.1, type: 'spring', stiffness: 80, damping: 15 }}
              viewport={{ once: false, amount: 0.1 }}
              className="relative aspect-[9/16] rounded-[2rem] overflow-hidden shadow-[0_20px_50px_-12px_rgba(0,0,0,0.3)] bg-black group hover:-translate-y-2.5 hover:shadow-[0_20px_50px_rgba(59,130,246,0.25)] transition-all duration-550 border-[3px] border-white/50 hover:border-white cursor-pointer"
            >
              <video
                src={`/landing_page_video/${vid.src}`}
                className="w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700"
                autoPlay
                loop
                muted
                playsInline
              />
              {/* Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent"></div>

              {/* Bottom Content */}
              <div className="absolute bottom-0 left-0 w-full p-8 text-center transform translate-y-3 group-hover:translate-y-0 transition-transform duration-500">
                <p className="text-orange-500 text-[11px] font-extrabold tracking-[0.2em] uppercase mb-3 drop-shadow-md">{vid.subtitle}</p>
                <h3 className="text-white text-2xl md:text-2xl font-black drop-shadow-lg leading-tight">{vid.title}</h3>
              </div>
            </motion.div>
          ))}
        </div>
        <FeatureTooltip text="See real clinical workflows" direction="left" className="right-[12rem] top-[6rem] hidden lg:flex" />
      </div>
    </section>
  );
};

export default function Page() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPricingModalOpen, setIsPricingModalOpen] = useState(false);
  const router = useRouter();

  const handlePricingSubmit = (formData) => {
    setIsPricingModalOpen(false);
    router.push('/pricing');
  };

  return (
    <div className="min-h-screen bg-[#f6f9fc] font-sans selection:bg-blue-200 selection:text-blue-900 relative">
      {/* Global Ambient Blue Glows */}
      <div className="fixed top-[-10%] left-[-10%] w-[50%] h-[600px] bg-blue-400/20 rounded-full blur-[150px] pointer-events-none z-0"></div>
      <div className="fixed top-[30%] right-[-10%] w-[40%] h-[500px] bg-blue-300/20 rounded-full blur-[120px] pointer-events-none z-0"></div>
      <div className="fixed bottom-[-10%] left-[10%] w-[50%] h-[600px] bg-blue-200/30 rounded-full blur-[150px] pointer-events-none z-0"></div>

      <div className="relative z-10">
        <Navbar onPricingClick={() => setIsPricingModalOpen(true)} />
        <main>
          <Hero />
          <Stats />
          <Features />
          <Productivity />
          <InternSection onOpenModal={() => setIsModalOpen(true)} />
          <VideoShowcase />
          <Testimonials />
        </main>
        <Footer onPricingClick={() => setIsPricingModalOpen(true)} />
        <ApplicationModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
        <PricingLeadModal
          isOpen={isPricingModalOpen}
          onClose={() => setIsPricingModalOpen(false)}
          onSubmit={handlePricingSubmit}
        />
      </div>
    </div>
  );
}


const Heart = ({ size, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
    <path d="M12 21.35L10.55 20.03C5.4 15.36 2 12.28 2 8.5C2 5.42 4.42 3 7.5 3C9.24 3 10.91 3.81 12 5.09C13.09 3.81 14.76 3 16.5 3C19.58 3 22 5.42 22 8.5C22 12.28 18.6 15.36 13.45 20.04L12 21.35Z" />
  </svg>
);