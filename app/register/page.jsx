"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { 
  Building2, 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Clock, 
  Users, 
  UserPlus, 
  Globe, 
  ChevronDown, 
  Sun, 
  Moon,
  X
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useJsApiLoader } from "@react-google-maps/api";
import { ClockTimePicker } from "@/components/ui/clock-time-picker";

const libraries = ["places"];

export default function RegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    org_name: "",
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    branch_city: "",
    branch_state: "",
    branch_address: "",
    branch_start_time: "",
    branch_end_time: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const { isLoaded } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY,
    libraries: libraries,
  });

  const [addressPredictions, setAddressPredictions] = useState([]);
  const [showAddressPredictions, setShowAddressPredictions] = useState(false);
  const addressContainerRef = useRef(null);

  useEffect(() => {
    if (!isLoaded || !window.google || !window.google.maps || !window.google.maps.places) return;

    if (!showAddressPredictions) return;

    if (!formData.branch_address || formData.branch_address.length < 3) {
      setAddressPredictions([]);
      return;
    }

    const service = new window.google.maps.places.AutocompleteService();
    service.getPlacePredictions(
      { input: formData.branch_address, types: ["geocode", "establishment"] },
      (predictions, status) => {
        if (status === window.google.maps.places.PlacesServiceStatus.OK && predictions) {
          setAddressPredictions(predictions);
        } else {
          setAddressPredictions([]);
        }
      }
    );
  }, [formData.branch_address, isLoaded, showAddressPredictions]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (addressContainerRef.current && !addressContainerRef.current.contains(e.target)) {
        setShowAddressPredictions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleAddressSelect = (prediction) => {
    setShowAddressPredictions(false);

    if (!window.google || !window.google.maps || !window.google.maps.Geocoder) return;

    const geocoder = new window.google.maps.Geocoder();
    geocoder.geocode({ placeId: prediction.place_id }, (results, status) => {
      if (status === "OK" && results[0]) {
        const place = results[0];
        let city = "";
        let state = "";
        let fullAddress = prediction.description;

        place.address_components.forEach((component) => {
          const types = component.types;
          if (types.includes("locality")) {
            city = component.long_name;
          }
          if (types.includes("administrative_area_level_2") && !city) {
            city = component.long_name;
          }
          if (types.includes("administrative_area_level_1")) {
            state = component.long_name;
          }
        });

        setFormData((prev) => ({
          ...prev,
          branch_address: fullAddress,
          branch_city: city || prev.branch_city,
          branch_state: state || prev.branch_state,
        }));
      }
    });
  };

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.first_name || !formData.first_name.trim()) {
      return toast.error("First name is required");
    } else if (!/^[a-zA-Z\s]+$/.test(formData.first_name)) {
      return toast.error("First name must contain only alphabets");
    }

    if (!formData.last_name || !formData.last_name.trim()) {
      return toast.error("Last name is required");
    } else if (!/^[a-zA-Z\s]+$/.test(formData.last_name)) {
      return toast.error("Last name must contain only alphabets");
    }
    if (formData.phone && !/^[0-9]{10}$/.test(formData.phone)) {
      return toast.error("Phone number must be exactly 10 digits");
    }
    if (formData.branch_start_time && !/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/.test(formData.branch_start_time)) {
      return toast.error("Branch start time must be in HH:MM format");
    }
    if (formData.branch_end_time && !/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/.test(formData.branch_end_time)) {
      return toast.error("Branch end time must be in HH:MM format");
    }

    setIsSubmitting(true);

    const payload = {
      org_name: formData.org_name,
      first_name: formData.first_name,
      last_name: formData.last_name,
      email: formData.email,
    };
    if (formData.phone) {
      payload.phone = formData.phone;
      payload.branch_phone = formData.phone;
    }
    if (formData.branch_city) payload.branch_city = formData.branch_city;
    if (formData.branch_state) payload.branch_state = formData.branch_state;
    if (formData.branch_address) payload.branch_address = formData.branch_address;
    if (formData.branch_start_time) payload.branch_start_time = formData.branch_start_time;
    if (formData.branch_end_time) payload.branch_end_time = formData.branch_end_time;

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL;
      const res = await fetch(`${apiUrl}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "An error occurred during registration.");
      }

      toast.success(data.message || "OTP sent to your email. Please verify to activate your account.");
      router.push(`/login?email=${encodeURIComponent(formData.email)}&verify=true`);
    } catch (err) {
      toast.error(err.message || "An error occurred during registration. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    "pl-11 h-[46px] text-[15px] text-[#0f172a] border border-[#e2e8f0] bg-white rounded-xl shadow-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/20 focus-visible:border-blue-500 focus-visible:ring-offset-0 placeholder:text-[#b0bac8] transition-all";

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f0f4f8] p-4 sm:p-6 md:p-8 font-sans">
      <motion.div
        initial={{ opacity: 0, scale: 0.98, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="flex w-full max-w-[1320px] rounded-3xl bg-white shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] border border-slate-100 overflow-hidden flex-col lg:flex-row min-h-[700px] relative z-10"
      >
        {/* Close Button */}
        <button
          onClick={() => router.push("/")}
          className="absolute top-6 right-6 z-50 flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-400 shadow-sm transition-all hover:bg-slate-50 hover:text-slate-600 hover:shadow-md active:scale-95 cursor-pointer"
          aria-label="Close"
        >
          <X size={18} strokeWidth={2.5} />
        </button>
        
        {/* ── Left Column: Brand Hero ── */}
        <div className="hidden lg:flex lg:w-[42%] relative flex-col justify-between p-12 bg-gradient-to-br from-[#ebf3fc] via-[#f4f8fe] to-[#e4effc] overflow-hidden shrink-0 border-r border-slate-100 select-none min-h-[700px]">
          
          {/* Concentric waves and decorative shapes */}
          <div className="absolute inset-0 pointer-events-none z-0">
            <div className="absolute inset-0 opacity-[0.03] bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:20px_20px]" />
            <div className="absolute -top-[10%] -left-[10%] w-[50%] h-[50%] rounded-full bg-blue-400/15 blur-[100px]" />
            <div className="absolute top-[20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-300/10 blur-[80px]" />
            
            {/* Waves */}
            <svg className="absolute bottom-0 left-0 w-full h-[60%] text-blue-400/10" viewBox="0 0 1440 600" fill="currentColor" preserveAspectRatio="none">
              <path d="M0,160 C320,300 640,100 960,260 C1280,420 1440,300 1440,300 L1440,600 L0,600 Z" opacity="0.4" />
              <path d="M0,280 C360,200 720,400 1080,300 C1260,250 1350,380 1440,350 L1440,600 L0,600 Z" opacity="0.6" className="text-blue-500/10" />
            </svg>
            <div className="absolute bottom-[10%] right-[-50px] w-[320px] h-[320px] rounded-full bg-blue-400/20 blur-[100px] z-0" />
          </div>


          {/* Core content */}
          <div className="relative z-10 my-auto py-8 space-y-8 max-w-md">
            
            {/* Trusted badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50/80 border border-blue-100/50 shadow-sm text-blue-600 text-xs font-bold w-fit">
              <Users size={14} strokeWidth={2.5} />
              <span>Trusted by 10,000+ Clinics</span>
            </div>

            <div className="space-y-4">
              <h1 className="text-[34px] xl:text-[40px] font-extrabold text-slate-900 leading-[1.2] tracking-tight">
                Modernize your<br />
                clinic management<br />
                <span className="text-blue-600 inline-block">today.</span>
              </h1>
              <p className="text-[14px] text-slate-500 font-medium leading-relaxed">
                Join thousands of dental professionals who use our platform to streamline operations and deliver better patient care.
              </p>
            </div>

            {/* List items */}
            <div className="space-y-6">
              {/* Item 1 */}
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-50 border border-blue-100 shadow-sm text-blue-600">
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                    <line x1="16" y1="2" x2="16" y2="6" />
                    <line x1="8" y1="2" x2="8" y2="6" />
                    <line x1="3" y1="10" x2="21" y2="10" />
                  </svg>
                </div>
                <div>
                  <h4 className="text-[14px] font-bold text-slate-900 leading-tight">Smart Appointments</h4>
                  <p className="text-[12px] text-slate-400 font-medium mt-0.5">Schedule and manage appointments efficiently</p>
                </div>
              </div>

              {/* Item 2 */}
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-50 border border-blue-100 shadow-sm text-blue-600">
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                  </svg>
                </div>
                <div>
                  <h4 className="text-[14px] font-bold text-slate-900 leading-tight">Patient Management</h4>
                  <p className="text-[12px] text-slate-400 font-medium mt-0.5">Keep patient records organized and accessible</p>
                </div>
              </div>

              {/* Item 3 */}
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-50 border border-blue-100 shadow-sm text-blue-600">
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  </svg>
                </div>
                <div>
                  <h4 className="text-[14px] font-bold text-slate-900 leading-tight">Secure & Reliable</h4>
                  <p className="text-[12px] text-slate-400 font-medium mt-0.5">Your data is encrypted and always protected</p>
                </div>
              </div>
            </div>
          </div>

          {/* 3D tooth model at the bottom */}
          <div className="absolute bottom-[90px] right-[20px] w-[65%] max-w-[220px] z-10 pointer-events-none select-none">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/tooth_shield.png"
              alt="Tooth hero graphic"
              className="w-full h-auto object-contain drop-shadow-[0_12px_24px_rgba(0,0,0,0.05)]"
            />
          </div>

          <div className="relative z-10 text-[11px] text-slate-400 font-semibold mt-auto pt-6">
            © {new Date().getFullYear()} DentalFlow. All rights reserved.
          </div>
        </div>

        {/* ── Right Column: Form Container ── */}
        <div className="flex-1 flex flex-col bg-slate-50/30 relative p-6 sm:p-12 lg:p-16 lg:pt-14">
          

          {/* Form Core */}
          <div className="w-full flex flex-col items-center justify-center z-10">
            <div className="w-full max-w-[680px] space-y-6">
              
              {/* Header */}
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 border border-blue-100 text-blue-600 shadow-sm">
                  <UserPlus size={22} strokeWidth={2.5} />
                </div>
                <div>
                  <h1 className="text-[22px] font-extrabold text-[#0f172a] leading-tight">Create an account</h1>
                  <p className="text-[13px] text-slate-400 font-semibold mt-0.5">Register your clinic to get started with DentalFlow.</p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                
                {/* User Details Name fields */}
                <div className="grid grid-cols-2 gap-3.5">
                  <div className="space-y-1.5">
                    <Label htmlFor="first_name" className="text-[12px] font-bold text-slate-600 uppercase tracking-wider">First Name</Label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
                        <User size={16} strokeWidth={2} />
                      </div>
                      <Input id="first_name" placeholder="John" required value={formData.first_name} onChange={handleChange} className={inputClass} />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="last_name" className="text-[12px] font-bold text-slate-600 uppercase tracking-wider">Last Name</Label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
                        <User size={16} strokeWidth={2} />
                      </div>
                      <Input id="last_name" placeholder="Doe" required value={formData.last_name} onChange={handleChange} className={inputClass} />
                    </div>
                  </div>
                </div>

                {/* Email / Phone fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1.5">
                    <Label htmlFor="email" className="text-[12px] font-bold text-slate-600 uppercase tracking-wider">Email Address</Label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
                        <Mail size={16} strokeWidth={2} />
                      </div>
                      <Input id="email" type="email" placeholder="owner@smiledental.com" required value={formData.email} onChange={handleChange} className={inputClass} />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="phone" className="text-[12px] font-bold text-slate-600 uppercase tracking-wider">Phone Number</Label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
                        <Phone size={16} strokeWidth={2} />
                      </div>
                      <Input id="phone" type="tel" placeholder="9876543210" required value={formData.phone} onChange={(e) => { e.target.value = e.target.value.replace(/\D/g, ''); handleChange(e); }} maxLength={10} className={inputClass} />
                    </div>
                  </div>
                </div>

                {/* Branch Details Section Card */}
                <div className="bg-slate-50/60 p-5 rounded-2xl border border-slate-200/50 shadow-sm space-y-4">
                  
                  {/* Card Section Header */}
                  <div className="flex items-center gap-2.5 pb-1">
                    <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shadow-sm shrink-0">
                      <Building2 size={15} strokeWidth={2.5} />
                    </div>
                    <div>
                      <h3 className="text-[14px] font-bold text-slate-800 leading-none">Branch Details</h3>
                      <p className="text-[11px] text-slate-400 font-semibold mt-1">Information about your primary clinic</p>
                    </div>
                  </div>

                  {/* Branch Name */}
                  <div className="space-y-1.5">
                    <Label htmlFor="org_name" className="text-[12px] font-bold text-slate-600 uppercase tracking-wider">Branch Name</Label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
                        <Building2 size={16} strokeWidth={2} />
                      </div>
                      <Input id="org_name" placeholder="Smile Dental Clinic" required value={formData.org_name} onChange={handleChange} className={inputClass} />
                    </div>
                  </div>

                  {/* Address with autocomplete */}
                  <div className="space-y-1.5 relative" ref={addressContainerRef}>
                    <Label htmlFor="branch_address" className="text-[12px] font-bold text-slate-600 uppercase tracking-wider">Branch Address</Label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
                        <MapPin size={16} strokeWidth={2} />
                      </div>
                      <Input
                        id="branch_address"
                        placeholder="123 Main St"
                        value={formData.branch_address}
                        onChange={(e) => {
                          handleChange(e);
                          setShowAddressPredictions(true);
                        }}
                        onFocus={() => {
                          if (formData.branch_address?.length >= 3) {
                            setShowAddressPredictions(true);
                          }
                        }}
                        className={inputClass}
                      />
                    </div>

                    <AnimatePresence>
                      {showAddressPredictions && addressPredictions.length > 0 && (
                        <motion.div
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          transition={{ duration: 0.15 }}
                          className="absolute z-50 mt-1 bg-white border border-slate-200/80 rounded-2xl shadow-xl w-full left-0 overflow-hidden top-full"
                        >
                          <div className="py-1.5 max-h-[200px] overflow-y-auto style-scrollbar">
                            {addressPredictions.map((prediction) => (
                              <button
                                type="button"
                                key={prediction.place_id}
                                onClick={() => handleAddressSelect(prediction)}
                                className="flex items-center w-full px-4 py-3 text-[14px] font-medium text-left transition-all cursor-pointer text-[#0f172a] hover:bg-slate-50 hover:text-slate-900 w-full"
                              >
                                <div className="flex items-center gap-3">
                                  <MapPin size={15} className="text-slate-400 shrink-0" />
                                  <span className="truncate">{prediction.description}</span>
                                </div>
                              </button>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* City + State */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1.5">
                      <Label htmlFor="branch_city" className="text-[12px] font-bold text-slate-600 uppercase tracking-wider">City</Label>
                      <Input id="branch_city" placeholder="Surat" required value={formData.branch_city} onChange={handleChange} className={inputClass.replace("pl-11 ", "px-3.5 ")} />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="branch_state" className="text-[12px] font-bold text-slate-600 uppercase tracking-wider">State</Label>
                      <Input id="branch_state" placeholder="Gujarat" value={formData.branch_state} onChange={handleChange} className={inputClass.replace("pl-11 ", "px-3.5 ")} />
                    </div>
                  </div>

                  {/* Working Hours */}
                  <div className="grid grid-cols-2 gap-3.5">
                    <div className="space-y-1.5">
                      <Label htmlFor="branch_start_time" className="text-[12px] font-bold text-slate-600 uppercase tracking-wider">Start Time</Label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400 z-10">
                          <Clock size={16} strokeWidth={2} />
                        </div>
                        <ClockTimePicker
                          id="branch_start_time"
                          value={formData.branch_start_time}
                          onChange={(val) => setFormData(prev => ({ ...prev, branch_start_time: val }))}
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="branch_end_time" className="text-[12px] font-bold text-slate-600 uppercase tracking-wider">End Time</Label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400 z-10">
                          <Clock size={16} strokeWidth={2} />
                        </div>
                        <ClockTimePicker
                          id="branch_end_time"
                          value={formData.branch_end_time}
                          onChange={(val) => setFormData(prev => ({ ...prev, branch_end_time: val }))}
                          align="right"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Submit button */}
                <div className="pt-2">
                  <Button
                    type="submit"
                    className="w-full h-12 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 active:scale-[0.99] text-white font-bold text-[15px] flex items-center justify-center gap-2 shadow-md shadow-blue-500/20 transition-all duration-150"
                    disabled={isSubmitting}
                  >
                    <UserPlus size={16} strokeWidth={2.5} />
                    {isSubmitting ? "Creating account…" : "Create account"}
                  </Button>
                </div>

                {/* OR divider */}
                <div className="flex items-center gap-4 py-1.5">
                  <div className="h-px flex-1 bg-slate-100" />
                  <span className="text-[10px] font-extrabold text-slate-400 tracking-widest">OR</span>
                  <div className="h-px flex-1 bg-slate-100" />
                </div>

                {/* Sign in link */}
                <p className="text-center text-sm text-slate-500 font-semibold">
                  Already have an account?{" "}
                  <a href="/login" className="font-bold text-blue-600 hover:text-blue-700 hover:underline underline-offset-2 transition-colors">
                    Sign in
                  </a>
                </p>
              </form>
            </div>
          </div>


        </div>
      </motion.div>
    </div>
  );
}
