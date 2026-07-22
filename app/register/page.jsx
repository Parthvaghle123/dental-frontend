"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { CheckCircle2, Building2, User, Mail, Phone, MapPin, Clock } from "lucide-react";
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
    id: 'google-map-script',
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY,
    libraries: libraries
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
      { input: formData.branch_address, types: ['geocode', 'establishment'] },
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
        let city = '';
        let state = '';
        let fullAddress = prediction.description;

        place.address_components.forEach(component => {
          const types = component.types;
          if (types.includes('locality')) {
            city = component.long_name;
          }
          if (types.includes('administrative_area_level_2') && !city) {
            city = component.long_name;
          }
          if (types.includes('administrative_area_level_1')) {
            state = component.long_name;
          }
        });

        setFormData(prev => ({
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
    <div className="flex min-h-screen items-center justify-center bg-[#f6f9fc] p-4 sm:p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="flex w-full max-w-[1380px] rounded-3xl bg-white shadow-[0_8px_40px_rgba(0,0,0,0.10)] flex-col lg:flex-row"
      >

        {/* ── Left Column – Image with text overlay ── */}
        <div className="relative hidden lg:block lg:w-[42%] shrink-0 overflow-hidden rounded-l-3xl" style={{ minHeight: '640px' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/new_dental_hero.jpg"
            alt="Dental clinic"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          {/* gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#0f172a]/20 to-[#0b1628]/95" />

          {/* Bottom text */}
          <div className="absolute bottom-0 left-0 right-0 p-8 pb-10 text-white z-10">
            {/* DentalFlow brand */}
            <div className="mb-5 flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
                {/* Tooth SVG */}
                <svg viewBox="0 0 24 24" fill="white" className="h-5 w-5" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2C9.5 2 7.5 3 6.5 4.5 5.5 3 3.5 2 1 2c0 0-1 8 2 10 1 .7 2 .5 3 0 .3 3 1.2 8 3 10h6c1.8-2 2.7-7 3-10 1 .5 2 .7 3 0 3-2 2-10 2-10-2.5 0-4.5 1-5.5 2.5C14.5 3 12 2 12 2z" />
                </svg>
              </div>
              <span className="text-lg font-bold tracking-wide">DentalFlow</span>
            </div>

            <h2 className="mb-3 text-[1.75rem] font-extrabold leading-snug">
              Modernize your clinic<br />management today.
            </h2>
            <p className="text-[13.5px] text-white/75 leading-relaxed max-w-xs">
              Join thousands of dental professionals who use our platform to streamline their operations and deliver better patient care.
            </p>
          </div>
        </div>

        {/* ── Right Column – Form ── */}
        <div className="flex w-full flex-col justify-center px-8 py-10 sm:px-12 lg:px-16 lg:py-14 bg-[#f6f9fc] rounded-3xl lg:rounded-l-none lg:rounded-r-3xl">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mx-auto w-full max-w-[650px]"
          >

            {/* Header */}
            <div className="mb-8 flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#eff6ff] border border-[#dbeafe]">
                <svg viewBox="0 0 24 24" fill="#2563eb" className="h-6 w-6" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2C9.5 2 7.5 3 6.5 4.5 5.5 3 3.5 2 1 2c0 0-1 8 2 10 1 .7 2 .5 3 0 .3 3 1.2 8 3 10h6c1.8-2 2.7-7 3-10 1 .5 2 .7 3 0 3-2 2-10 2-10-2.5 0-4.5 1-5.5 2.5C14.5 3 12 2 12 2z" />
                </svg>
              </div>
              <div>
                <h1 className="text-[1.65rem] font-extrabold text-[#0f172a] leading-tight">Create an account</h1>
                <p className="text-[13.5px] text-[#64748b] mt-0.5">Register your clinic to get started with DentalFlow.</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">

              {/* User Details */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="first_name" className="text-[13px] font-semibold text-[#334155]">First Name</Label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-[#b0bac8]">
                      <User size={17} strokeWidth={2} />
                    </div>
                    <Input id="first_name" placeholder="John" required value={formData.first_name} onChange={handleChange} className={inputClass} />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="last_name" className="text-[13px] font-semibold text-[#334155]">Last Name</Label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-[#b0bac8]">
                      <User size={17} strokeWidth={2} />
                    </div>
                    <Input id="last_name" placeholder="Doe" required value={formData.last_name} onChange={handleChange} className={inputClass} />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="email" className="text-[13px] font-semibold text-[#334155]">Email</Label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-[#b0bac8]">
                      <Mail size={17} strokeWidth={2} />
                    </div>
                    <Input id="email" type="email" placeholder="owner@smiledental.com" required value={formData.email} onChange={handleChange} className={inputClass} />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="phone" className="text-[13px] font-semibold text-[#334155]">Phone</Label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-[#b0bac8]">
                      <Phone size={17} strokeWidth={2} />
                    </div>
                    <Input id="phone" type="tel" placeholder="9876543210" required value={formData.phone} onChange={(e) => { e.target.value = e.target.value.replace(/\D/g, ''); handleChange(e); }} maxLength={10} className={inputClass} />
                  </div>
                </div>
              </div>

              {/* Branch Details Card */}
              <div className="bg-slate-50/50 p-4 sm:p-5 rounded-2xl border border-slate-200/60 shadow-sm space-y-4">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                    <Building2 size={16} strokeWidth={2.5} />
                  </div>
                  <div>
                    <h3 className="text-[15px] font-bold text-slate-800">Branch Details</h3>
                    <p className="text-[12px] text-slate-500">Information about your primary clinic</p>
                  </div>
                </div>

                {/* Organization Name */}
                <div className="space-y-1.5">
                  <Label htmlFor="org_name" className="text-[13px] font-semibold text-[#334155]">Branch Name</Label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-[#b0bac8]">
                      <Building2 size={17} strokeWidth={2} />
                    </div>
                    <Input id="org_name" placeholder="Smile Dental Clinic" required value={formData.org_name} onChange={handleChange} className={inputClass} />
                  </div>
                </div>

                {/* Address */}
                <div className="space-y-1.5 relative" ref={addressContainerRef}>
                  <Label htmlFor="branch_address" className="text-[13px] font-semibold text-[#334155]">Branch Address</Label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-[#b0bac8]">
                      <MapPin size={17} strokeWidth={2} />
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
                        <div className="py-1.5 max-h-[250px] overflow-y-auto style-scrollbar">
                          {addressPredictions.map((prediction) => (
                            <button
                              type="button"
                              key={prediction.place_id}
                              onClick={() => handleAddressSelect(prediction)}
                              className={`flex items-center w-full px-4 py-3 text-[14px] font-medium text-left transition-all cursor-pointer text-[#0f172a] hover:bg-slate-50 hover:text-slate-900`}
                            >
                              <div className="flex items-center gap-3">
                                <MapPin size={16} className="text-slate-400 shrink-0" />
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
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="branch_city" className="text-[13px] font-semibold text-[#334155]">City</Label>
                    <Input id="branch_city" placeholder="Surat" required value={formData.branch_city} onChange={handleChange} className={inputClass.replace('pl-11 ', 'px-3.5 ')} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="branch_state" className="text-[13px] font-semibold text-[#334155]">State</Label>
                    <Input id="branch_state" placeholder="Gujarat" value={formData.branch_state} onChange={handleChange} className={inputClass.replace('pl-11 ', 'px-3.5 ')} />
                  </div>
                </div>

                {/* Working Hours */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="branch_start_time" className="text-[13px] font-semibold text-[#334155]">Start Time</Label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-[#b0bac8] z-10">
                        <Clock size={17} strokeWidth={2} />
                      </div>
                      <ClockTimePicker
                        id="branch_start_time"
                        value={formData.branch_start_time}
                        onChange={(val) => setFormData(prev => ({ ...prev, branch_start_time: val }))}
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="branch_end_time" className="text-[13px] font-semibold text-[#334155]">End Time</Label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-[#b0bac8] z-10">
                        <Clock size={17} strokeWidth={2} />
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
                  className="w-full h-[50px] rounded-[14px] bg-[#2563eb] hover:bg-[#1d4ed8] active:bg-[#1e40af] active:scale-[0.99] text-white font-bold text-[15.5px] shadow-[0_4px_14px_rgba(37,99,235,0.4)] transition-all duration-150"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Creating account…" : "Create account"}
                </Button>
              </div>

              {/* OR divider */}
              <div className="flex items-center gap-3 pt-1">
                <div className="h-px flex-1 bg-[#e8edf3]" />
                <span className="text-[12.5px] font-semibold text-[#94a3b8] tracking-widest">OR</span>
                <div className="h-px flex-1 bg-[#e8edf3]" />
              </div>

              {/* Sign in link */}
              <p className="text-center text-[14px] text-[#64748b] pb-1">
                Already have an account?{" "}
                <a href="/login" className="font-extrabold text-[#2563eb] hover:underline underline-offset-2">
                  Sign in
                </a>
              </p>
            </form>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
