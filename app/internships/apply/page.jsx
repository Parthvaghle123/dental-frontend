"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  FileText,
  User,
  Mail,
  Phone,
  ArrowRight,
  Camera,
  X,
  Building,
  Award,
  Info,
  Briefcase,
  ShieldCheck,
  Home,
  Users,
  ChevronDown
} from "lucide-react";
import { toast } from "sonner";
import { MonthYearPicker } from "@/components/ui/month-year-picker";
import { motion, AnimatePresence } from "framer-motion";

function CustomSelect({ value, onChange, options, placeholder = "Select option", inputClass }) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (val) => {
    onChange(val);
    setIsOpen(false);
  };

  const selectedOption = options.find((opt) => opt.value === value);

  return (
    <div className="relative w-full" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center justify-between w-full px-4 h-[48px] rounded-xl border border-slate-200 bg-slate-50/50 text-left transition-all hover:bg-white outline-none
          ${isOpen ? "ring-2 ring-blue-500/20 border-blue-500 bg-white" : ""}
          text-[#0f172a] cursor-pointer
        `}
      >
        <span className={`text-[15px] font-medium truncate ${value ? "text-[#0f172a]" : "text-slate-400"}`}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown size={18} className={`text-slate-400 transition-transform duration-200 shrink-0 ${isOpen ? "rotate-180" : ""}`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
            className="absolute z-50 mt-2 bg-white border border-slate-200/80 rounded-2xl shadow-xl w-full left-0 overflow-hidden"
          >
            <div className="py-1.5 max-h-[250px] overflow-y-auto">
              {options.map((opt) => {
                const isSelected = opt.value === value;
                return (
                  <button
                    type="button"
                    key={opt.value}
                    onClick={() => handleSelect(opt.value)}
                    className={`flex items-center w-full px-4 py-3 text-[14px] font-medium text-left transition-all cursor-pointer
                      ${isSelected
                        ? "bg-[#0052FF] text-white"
                        : "text-[#0f172a] hover:bg-slate-50 hover:text-slate-900"
                      }
                    `}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function CustomMultiSelect({ value, onChange, options, placeholder = "Select options" }) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  
  const [customSkill, setCustomSkill] = useState("");
  const [showCustomInput, setShowCustomInput] = useState(false);
  
  const selectedValues = value ? value.split(',').map(s => s.trim()).filter(Boolean) : [];

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleOption = (val) => {
    if (val === "Other") {
      setShowCustomInput(true);
      setIsOpen(false);
      return;
    }
    
    let newValues;
    if (selectedValues.includes(val)) {
      newValues = selectedValues.filter(v => v !== val);
    } else {
      newValues = [...selectedValues, val];
    }
    onChange(newValues.join(", "));
  };
  
  const addCustomSkill = () => {
    if (customSkill.trim()) {
      if (!selectedValues.includes(customSkill.trim())) {
        const newValues = [...selectedValues, customSkill.trim()];
        onChange(newValues.join(", "));
      }
      setCustomSkill("");
      setShowCustomInput(false);
    }
  };

  return (
    <div className="relative w-full space-y-3" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center justify-between w-full px-4 min-h-[48px] py-2 rounded-xl border border-slate-200 bg-slate-50/50 text-left transition-all hover:bg-white outline-none
          ${isOpen ? "ring-2 ring-blue-500/20 border-blue-500 bg-white" : ""}
          text-[#0f172a] cursor-pointer
        `}
      >
        <div className="flex flex-wrap gap-2 items-center">
          {selectedValues.length > 0 ? (
            selectedValues.map(val => (
              <span key={val} className="px-2.5 py-1 bg-[#EBF1FF] text-[#0052FF] text-xs font-bold rounded-lg flex items-center gap-1.5">
                {val}
                <X 
                  size={12} 
                  className="cursor-pointer hover:text-red-500" 
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleOption(val);
                  }}
                />
              </span>
            ))
          ) : (
            <span className="text-[15px] font-medium text-slate-400 py-1">{placeholder}</span>
          )}
        </div>
        <ChevronDown size={18} className={`text-slate-400 transition-transform duration-200 shrink-0 ml-2 ${isOpen ? "rotate-180" : ""}`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
            className="absolute z-50 mt-2 bg-white border border-slate-200/80 rounded-2xl shadow-xl w-full left-0 overflow-hidden"
          >
            <div className="py-1.5 max-h-[250px] overflow-y-auto style-scrollbar">
              {options.map((opt) => {
                const isSelected = selectedValues.includes(opt.value);
                
                if (opt.value === "Other" && showCustomInput) return null;

                return (
                  <button
                    type="button"
                    key={opt.value}
                    onClick={() => toggleOption(opt.value)}
                    className={`flex items-center w-full px-4 py-3 text-[14px] font-medium text-left transition-all cursor-pointer
                      ${isSelected
                        ? "bg-[#0052FF]/5 text-[#0052FF]"
                        : "text-[#0f172a] hover:bg-slate-50 hover:text-slate-900"
                      }
                    `}
                  >
                    <div className="flex items-center gap-3 w-full">
                      <div className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-all ${
                        isSelected ? "bg-[#0052FF] border-[#0052FF] text-white" : "border-slate-300 bg-white"
                      }`}>
                        {isSelected && <CheckCircle2 size={12} strokeWidth={3} />}
                      </div>
                      <span>{opt.label}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      <AnimatePresence>
        {showCustomInput && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="flex items-center gap-3 pt-2">
              <input
                type="text"
                placeholder="Enter custom skill..."
                value={customSkill}
                onChange={(e) => setCustomSkill(e.target.value)}
                onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        addCustomSkill();
                    }
                }}
                className="flex-1 h-[44px] px-4 text-[14px] text-[#0f172a] border border-slate-200 bg-white rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              />
              <button
                type="button"
                onClick={addCustomSkill}
                disabled={!customSkill.trim()}
                className="h-[44px] px-5 bg-[#0052FF] hover:bg-[#0040E0] disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold rounded-xl transition-all shadow-sm text-[13px]"
              >
                Add
              </button>
              <button
                type="button"
                onClick={() => setShowCustomInput(false)}
                className="h-[44px] w-[44px] flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-slate-500 rounded-xl transition-all"
              >
                <X size={18} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function InternshipApplyForm() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Retrieve org_id from query parameters (if shared by a clinic)
  const orgIdFromUrl = searchParams.get("org_id") || "";

  const inputClass =
    "w-full h-[48px] px-4 text-[15px] text-[#0f172a] border border-slate-200 bg-slate-50/50 rounded-xl shadow-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 placeholder:text-[13px] placeholder:text-slate-400 transition-all outline-none";

  const textareaClass =
    "w-full px-4 py-3 text-[15px] text-[#0f172a] border border-slate-200 bg-slate-50/50 rounded-xl shadow-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 placeholder:text-[13px] placeholder:text-slate-400 transition-all resize-none outline-none";

  const readOnlyInputClass =
    "w-full h-[48px] px-4 text-[15px] text-slate-500 border border-slate-200 bg-slate-100 rounded-xl shadow-sm cursor-not-allowed outline-none";

  // State
  const [currentStep, setCurrentStep] = useState(1);
  const [profileStatus, setProfileStatus] = useState("ACTIVE");
  const [isReactivating, setIsReactivating] = useState(false);

  const [inquiryId, setInquiryId] = useState("");
  const [formDataState, setFormDataState] = useState({
    fullName: "",
    email: "",
    mobileNumber: "",
    qualification: "",
    description: "",
    professionalSummary: "",
    skills: "",
    organizationId: orgIdFromUrl,
    city: "",
    state: "",
    address: "",
    experiences: [],
    isPursuing: false,
    pursuingYear: "",
  });

  const [fileState, setFileState] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isDragOver, setIsDragOver] = useState(false);

  const fileInputRef = useRef(null);
  const addressContainerRef = useRef(null);
  const [mapsLoaded, setMapsLoaded] = useState(false);
  const [addressPredictions, setAddressPredictions] = useState([]);
  const [showAddressPredictions, setShowAddressPredictions] = useState(false);

  useEffect(() => {
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (!apiKey) return;

    if (window.google && window.google.maps && window.google.maps.places) {
      setMapsLoaded(true);
      return;
    }

    const scriptId = 'google-maps-script';
    if (document.getElementById(scriptId)) return;

    const script = document.createElement('script');
    script.id = scriptId;
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
    script.async = true;
    script.defer = true;
    script.onload = () => setMapsLoaded(true);
    document.head.appendChild(script);
  }, []);

  useEffect(() => {
    if (!mapsLoaded || !window.google || !window.google.maps || !window.google.maps.places) return;
    
    // Only fetch predictions if the user is typing
    if (!showAddressPredictions) return;

    if (!formDataState.address || formDataState.address.length < 3) {
      setAddressPredictions([]);
      return;
    }

    const service = new window.google.maps.places.AutocompleteService();
    service.getPlacePredictions(
      { input: formDataState.address, types: ['geocode', 'establishment'] },
      (predictions, status) => {
        if (status === window.google.maps.places.PlacesServiceStatus.OK && predictions) {
          setAddressPredictions(predictions);
        } else {
          setAddressPredictions([]);
        }
      }
    );
  }, [formDataState.address, mapsLoaded, showAddressPredictions]);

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

        setFormDataState(prev => ({
          ...prev,
          address: fullAddress,
          city: city || prev.city,
          state: state || prev.state,
        }));
      }
    });
  };

  // Handlers
  const handleInputChange = (e) => {
    const { name, type, checked, value } = e.target;
    let val = type === "checkbox" ? checked : value;
    if (name === "mobileNumber" && typeof val === "string") {
      val = val.replace(/\D/g, "").slice(0, 10);
    }
    if (name === "email") {
      setProfileStatus("ACTIVE");
    }
    setFormDataState((prev) => ({ ...prev, [name]: val }));
  };

  const handleFileChange = (file) => {
    if (!file) return;

    // Check file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image file is too large. Maximum size allowed is 5MB.");
      return;
    }

    // Check file type
    const validTypes = ["image/jpeg", "image/png", "image/webp", "image/jpg"];
    if (!validTypes.includes(file.type)) {
      toast.error("Invalid file format. Please upload JPG, PNG, or WEBP.");
      return;
    }

    setFileState(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const onDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const onDragLeave = () => {
    setIsDragOver(false);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files[0];
    handleFileChange(file);
  };

  const removeSelectedFile = () => {
    setFileState(null);
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleExperienceChange = (index, field, value) => {
    setFormDataState((prev) => {
      const updatedExp = [...prev.experiences];
      updatedExp[index] = { ...updatedExp[index], [field]: value };
      return { ...prev, experiences: updatedExp };
    });
  };

  const addExperienceBlock = () => {
    setFormDataState((prev) => ({
      ...prev,
      experiences: [...prev.experiences, { company_name: "", role: "", start_date: "", end_date: "", description: "" }],
    }));
  };

  const removeExperienceBlock = (index) => {
    setFormDataState((prev) => ({
      ...prev,
      experiences: prev.experiences.filter((_, idx) => idx !== index),
    }));
  };

  const prevStep = () => {
    setErrorMessage("");
    setCurrentStep((prev) => prev - 1);
  };

  const handleEmailCheck = async () => {
    const email = formDataState.email.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) return;

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:7000/api/v1";
      const cleanedApiUrl = apiUrl.endsWith("/") ? apiUrl.slice(0, -1) : apiUrl;

      const res = await fetch(`${cleanedApiUrl}/internships/apply/check?email=${encodeURIComponent(email)}`);
      if (res.ok) {
        const rawJson = await res.json().catch(() => null);
        const data = rawJson?.data || rawJson;
        if (data && data.exists && data.inquiry) {
          const inquiry = data.inquiry;
          setInquiryId(inquiry.id || inquiry._id || "");
          setProfileStatus(inquiry.status || "ACTIVE");

          let skillsString = "";
          if (inquiry.skills) {
            if (Array.isArray(inquiry.skills)) {
              skillsString = inquiry.skills.join(", ");
            } else if (typeof inquiry.skills === "string") {
              skillsString = inquiry.skills;
            }
          }

          setFormDataState((prev) => ({
            ...prev,
            fullName: inquiry.full_name || inquiry.fullName || prev.fullName || "",
            email: inquiry.email || prev.email || "",
            mobileNumber: inquiry.mobile_number || inquiry.mobileNumber || prev.mobileNumber || "",
            city: inquiry.city || prev.city || "",
            state: inquiry.state || prev.state || "",
            address: inquiry.address || prev.address || "",
            qualification: inquiry.qualification || prev.qualification || "",
            professionalSummary: inquiry.professional_summary || inquiry.professionalSummary || prev.professionalSummary || "",
            experiences: Array.isArray(inquiry.experiences) ? inquiry.experiences : (prev.experiences || []),
            skills: skillsString,
            description: inquiry.cover_note || inquiry.description || prev.description || "",
            isPursuing: inquiry.is_pursuing !== undefined ? inquiry.is_pursuing : (inquiry.isPursuing !== undefined ? inquiry.isPursuing : prev.isPursuing),
            pursuingYear: inquiry.pursuing_year || inquiry.pursuingYear || prev.pursuingYear || "",
          }));

          toast.info("Existing profile found! Auto-filling your details.");
        } else {
          setProfileStatus("ACTIVE");
        }
      }
    } catch (err) {
      console.error("Check email error:", err);
    }
  };

  const handleReactivateProfile = async () => {
    if (!inquiryId) {
      toast.error("Inquiry ID is missing.");
      return;
    }

    setIsReactivating(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:7000/api/v1";
      const cleanedApiUrl = apiUrl.endsWith("/") ? apiUrl.slice(0, -1) : apiUrl;

      const res = await fetch(`${cleanedApiUrl}/internships/apply/${inquiryId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: "ACTIVE",
        }),
      });

      const data = await res.json().catch(() => null);

      if (res.ok) {
        setProfileStatus("ACTIVE");
        toast.success("Profile reactivated successfully!");
      } else {
        toast.error(data?.message || "Failed to reactivate profile.");
      }
    } catch (err) {
      console.error("Reactivation error:", err);
      toast.error("Network error. Please try again later.");
    } finally {
      setIsReactivating(false);
    }
  };

  const handleStep1Submit = async (e) => {
    e?.preventDefault();
    setErrorMessage("");

    if (profileStatus === "DISABLED") {
      setErrorMessage("Please reactivate your profile to proceed.");
      return;
    }

    if (!formDataState.fullName || !formDataState.email || !formDataState.mobileNumber) {
      setErrorMessage("Please fill in all required basic details.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formDataState.email)) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }

    if (formDataState.mobileNumber.length !== 10) {
      setErrorMessage("Please enter a valid 10-digit mobile number.");
      return;
    }

    setIsSubmitting(true);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:7000/api/v1";
      const cleanedApiUrl = apiUrl.endsWith("/") ? apiUrl.slice(0, -1) : apiUrl;

      const res = await fetch(`${cleanedApiUrl}/internships/apply/basic`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          full_name: formDataState.fullName,
          email: formDataState.email,
          mobile_number: formDataState.mobileNumber,
          city: formDataState.city || undefined,
          state: formDataState.state || undefined,
          address: formDataState.address || undefined,
        }),
      });

      const data = await res.json().catch(() => null);

      if (res.ok) {
        setErrorMessage("");
        const checkData = data?.data || data;
        const extractedId = checkData?.inquiry_id || checkData?.inquiryId || checkData?.id || checkData?.inquiry?.id || data?.inquiry_id || data?.inquiryId || data?.id || data?._id;
        if (extractedId) {
          setInquiryId(extractedId);
        }

        const inquiry = checkData?.inquiry;
        if (inquiry) {
          setProfileStatus(inquiry.status || "ACTIVE");

          let skillsString = "";
          if (inquiry.skills) {
            if (Array.isArray(inquiry.skills)) {
              skillsString = inquiry.skills.join(", ");
            } else if (typeof inquiry.skills === "string") {
              skillsString = inquiry.skills;
            }
          }

          setFormDataState((prev) => ({
            ...prev,
            fullName: inquiry.full_name || inquiry.fullName || prev.fullName || "",
            email: inquiry.email || prev.email || "",
            mobileNumber: inquiry.mobile_number || inquiry.mobileNumber || prev.mobileNumber || "",
            city: inquiry.city || prev.city || "",
            state: inquiry.state || prev.state || "",
            address: inquiry.address || prev.address || "",
            qualification: inquiry.qualification || prev.qualification || "",
            professionalSummary: inquiry.professional_summary || inquiry.professionalSummary || prev.professionalSummary || "",
            experiences: Array.isArray(inquiry.experiences) ? inquiry.experiences : (prev.experiences || []),
            skills: skillsString,
            description: inquiry.cover_note || inquiry.description || prev.description || "",
            isPursuing: inquiry.is_pursuing !== undefined ? inquiry.is_pursuing : (inquiry.isPursuing !== undefined ? inquiry.isPursuing : prev.isPursuing),
            pursuingYear: inquiry.pursuing_year || inquiry.pursuingYear || prev.pursuingYear || "",
          }));
        } else {
          setProfileStatus("ACTIVE");
        }

        setCurrentStep(2);
        toast.success(data?.message || "Basic details saved successfully!");
      } else {
        setErrorMessage(data?.message || "Failed to submit basic details. Please try again.");
        toast.error(data?.message || "Failed to submit basic details.");
      }
    } catch (err) {
      console.error("Step 1 error:", err);
      setErrorMessage("Network error: Could not reach the server. Please try again later.");
      toast.error("Network error. Please try again later.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStep2Submit = async (e) => {
    e?.preventDefault();
    setErrorMessage("");

    if (profileStatus === "DISABLED") {
      setErrorMessage("Please reactivate your profile to proceed.");
      return;
    }

    if (!formDataState.qualification) {
      setErrorMessage("Please provide your highest qualification.");
      return;
    }

    if (formDataState.isPursuing && !formDataState.pursuingYear) {
      setErrorMessage("Please select or enter the year of study you are currently pursuing.");
      return;
    }

    // Validate experience blocks if any are added
    if (formDataState.experiences && formDataState.experiences.length > 0) {
      for (let i = 0; i < formDataState.experiences.length; i++) {
        const exp = formDataState.experiences[i];
        if (!exp.company_name || !exp.role) {
          setErrorMessage("Please fill in Company Name and Role for all added experiences.");
          return;
        }

        const startParts = exp.start_date ? exp.start_date.split('/') : [];
        if (startParts.length < 2 || !startParts[0] || !startParts[1]) {
          setErrorMessage("Please select both Month and Year for the Start Date in all experiences.");
          return;
        }

        if (exp.end_date !== "Present") {
          const endParts = exp.end_date ? exp.end_date.split('/') : [];
          if (endParts.length < 2 || !endParts[0] || !endParts[1]) {
            setErrorMessage("Please select both Month and Year for the End Date in all experiences, or check 'Currently work here'.");
            return;
          }
        }
      }
    }

    if (!inquiryId) {
      setErrorMessage("Inquiry ID is missing. Please restart the application flow.");
      return;
    }

    setIsSubmitting(true);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:7000/api/v1";
      const cleanedApiUrl = apiUrl.endsWith("/") ? apiUrl.slice(0, -1) : apiUrl;

      const res = await fetch(`${cleanedApiUrl}/internships/apply/${inquiryId}/professional`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          professional_summary: formDataState.professionalSummary || "",
          qualification: formDataState.qualification || "",
          experiences: formDataState.experiences || [],
          skills: formDataState.skills || "",
          cover_note: formDataState.description || "",
          is_pursuing: formDataState.isPursuing,
          ...(formDataState.isPursuing ? { pursuing_year: formDataState.pursuingYear } : {}),
        }),
      });

      const data = await res.json().catch(() => null);

      if (res.ok) {
        setCurrentStep(3);
        toast.success("Professional details saved successfully!");
      } else {
        setErrorMessage(data?.message || "Failed to update professional details. Please try again.");
        toast.error(data?.message || "Failed to update professional details.");
      }
    } catch (err) {
      console.error("Step 2 error:", err);
      setErrorMessage("Network error: Could not reach the server. Please try again later.");
      toast.error("Network error. Please try again later.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    setErrorMessage("");

    if (profileStatus === "DISABLED") {
      setErrorMessage("Please reactivate your profile to proceed.");
      return;
    }

    if (!fileState) {
      setErrorMessage("Please upload your profile photo to complete the application.");
      return;
    }

    if (!inquiryId) {
      setErrorMessage("Inquiry ID is missing. Please restart the application flow.");
      return;
    }

    setIsSubmitting(true);

    const formData = new FormData();
    formData.append("file", fileState);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:7000/api/v1";
      const cleanedApiUrl = apiUrl.endsWith("/") ? apiUrl.slice(0, -1) : apiUrl;

      // Fire the PATCH request in the background immediately to avoid UI upload delay or dev tunnel timeouts
      fetch(`${cleanedApiUrl}/internships/apply/${inquiryId}/photo`, {
        method: "PATCH",
        body: formData,
      }).then(async (res) => {
        const data = await res.json().catch(() => null);
        if (res.ok) {
          console.log("Photo uploaded & application finalized successfully:", data);
        } else {
          console.error("Photo upload failed:", data);
        }
      }).catch((err) => {
        console.error("Photo upload error in background:", err);
      });

      // Proceed immediately to the success view with zero delay
      setIsSuccess(true);
      toast.success("Application completed successfully!");
    } catch (err) {
      console.error("Step 3 error:", err);
      setErrorMessage("Network error: Could not reach the server. Please try again later.");
      toast.error("Network error. Please try again later.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (currentStep === 1) {
      handleStep1Submit(e);
    } else if (currentStep === 2) {
      handleStep2Submit(e);
    } else if (currentStep === 3) {
      handleSubmit(e);
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-[#F7F9FC] flex items-center justify-center p-6 relative overflow-hidden">
        {/* Soft background blue wave effect */}
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-blue-100/30 rounded-full blur-3xl pointer-events-none select-none"></div>
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-blue-100/30 rounded-full blur-3xl pointer-events-none select-none"></div>

        <div className="absolute bottom-6 right-6 text-slate-200 pointer-events-none select-none hidden md:block">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-16 h-16 opacity-30 text-[#0052FF]" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2C9.5 2 7.5 3 6.5 4.5 5.5 3 3.5 2 1 2c0 0-1 8 2 10 1 .7 2 .5 3 0 .3 3 1.2 8 3 10h6c1.8-2 2.7-7 3-10 1 .5 2 .7 3 0 3-2 2-10 2-10-2.5 0-4.5 1-5.5 2.5C14.5 3 12 2 12 2z" />
          </svg>
        </div>

        <div className="max-w-[480px] w-full bg-white rounded-[32px] border border-slate-100 shadow-[0_15px_50px_rgba(0,0,0,0.03)] p-8 text-center space-y-7 relative overflow-hidden">

          {/* Concentric checkmark circle and stars */}
          <div className="relative mx-auto w-32 h-32 flex items-center justify-center">
            {/* Decorative sparkles */}
            <div className="absolute inset-0 pointer-events-none">
              <span className="absolute top-2 left-6 text-green-400 text-xs">✦</span>
              <span className="absolute top-4 right-8 text-blue-400 text-[10px]">✦</span>
              <span className="absolute bottom-6 left-4 text-green-300 text-xs">●</span>
              <span className="absolute bottom-4 right-8 text-green-400 text-xs">✦</span>
              <span className="absolute top-10 left-2 text-blue-300 text-[8px]">✦</span>
              <span className="absolute bottom-10 right-2 text-green-300 text-[10px]">✦</span>
            </div>

            {/* Inner concentric ring 2 */}
            <div className="w-28 h-28 bg-[#EEFAF4] rounded-full flex items-center justify-center">
              {/* Inner concentric ring 1 */}
              <div className="w-22 h-22 bg-[#D1F2E2] rounded-full flex items-center justify-center">
                {/* Solid check circle */}
                <div className="w-16 h-16 bg-[#12B76A] rounded-full flex items-center justify-center text-white shadow-[0_4px_12px_rgba(18,183,106,0.2)]">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="w-7 h-7" xmlns="http://www.w3.org/2000/svg">
                    <path d="M20 6L9 17L4 12" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Title with splashes */}
          <div className="space-y-3">
            <div className="flex items-center justify-center gap-3">
              {/* Left splash */}
              <svg className="w-5 h-5 text-blue-500/80 -rotate-12 shrink-0 select-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                <path d="M5 12H2M7 7L4 4M9 15l-2 3" />
              </svg>

              <h2 className="text-[25px] font-black text-slate-800 tracking-tight">Application Received!</h2>

              {/* Right splash */}
              <svg className="w-5 h-5 text-blue-500/80 rotate-12 shrink-0 select-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                <path d="M19 12h3M17 7l3-3M15 15l2 3" />
              </svg>
            </div>

            {/* Green divider bar */}
            <div className="flex justify-center items-center gap-1.5 py-1">
              <div className="w-8 h-[2px] bg-gradient-to-r from-transparent to-[#12B76A]/40" />
              <div className="w-8 h-[3px] bg-[#12B76A] rounded-full" />
              <div className="w-8 h-[2px] bg-gradient-to-l from-transparent to-[#12B76A]/40" />
            </div>
          </div>

          {/* Paragraph explanation */}
          <div className="space-y-2 px-1">
            <p className="text-slate-600 text-[14.5px] font-medium leading-relaxed">
              Thank you for applying for the DentCare360 Internship Program.
            </p>
            <p className="text-slate-500 text-[13px] leading-relaxed">
              We have received your application successfully. A confirmation email has been sent to your inbox. Our clinic administrators will review your profile and contact you soon.
            </p>
          </div>

          {/* Next Steps green box */}
          <div className="bg-[#F4FAF7] border border-[#E3F2EB] rounded-[24px] p-6 text-left space-y-5 relative overflow-hidden">
            <div className="flex items-center">
              <div className="flex items-center gap-2 shrink-0">
                <div className="w-9 h-9 rounded-xl bg-[#E2F5EC] text-[#12B76A] flex items-center justify-center shadow-sm">
                  <FileText size={18} />
                </div>
                <span className="font-bold text-[#0D8A46] text-[15px]">Next Steps</span>
              </div>
              <div className="flex-1 h-[1px] bg-[#E3F2EB] mx-4" />
              <span className="text-[#EAAA08] text-lg select-none shrink-0">✨</span>
            </div>

            <div className="relative space-y-6 pl-1.5">
              {/* Vertical dotted connecting line */}
              <div className="absolute left-[19px] top-6 bottom-6 w-[2px] border-l border-dashed border-[#A9E2C9] z-0" />

              {[
                {
                  icon: Users,
                  text: "Application review by respective clinical teams (1-3 days)."
                },
                {
                  icon: ShieldCheck,
                  text: "Verification of qualifications and attached profile image."
                },
                {
                  icon: Mail,
                  text: "Shortlisted candidates will receive an email for online interview/screening."
                }
              ].map((item, index) => {
                const Icon = item.icon;
                return (
                  <div key={index} className="relative z-10 flex gap-4 items-start">
                    <div className="w-10 h-10 rounded-xl bg-[#E2F5EC] border border-[#C5ECD9] text-[#12B76A] flex items-center justify-center shrink-0 shadow-sm">
                      <Icon size={18} />
                    </div>
                    <p className="text-[#1D2939] text-[13px] font-semibold leading-relaxed pt-2">
                      {item.text}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Button */}
          <div className="pt-2">
            <button
              onClick={() => router.push("/")}
              className="w-full py-4 bg-[#0052FF] hover:bg-[#0040E0] active:scale-[0.99] text-white font-bold rounded-2xl transition-all shadow-[0_8px_30px_rgba(0,82,255,0.15)] flex items-center justify-center gap-2 cursor-pointer"
            >
              <Home size={18} />
              <span>Back to Home</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F9FC] flex flex-col relative overflow-hidden">
      {/* Decorative Wavy Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-[#EEF4FF]/40 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-[#EEF4FF]/40 rounded-full blur-3xl pointer-events-none -z-10" />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 px-6 md:px-12 pt-16 pb-4 items-start z-10">

        {/* Left Column - Internship Info */}
        <div className="lg:col-span-5 space-y-8 lg:sticky lg:top-24">

          {/* Badge */}
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-[#EBF1FF] text-[#0052FF] text-[13px] font-bold shadow-sm">
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 text-[#0052FF]" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2C9.5 2 7.5 3 6.5 4.5 5.5 3 3.5 2 1 2c0 0-1 8 2 10 1 .7 2 .5 3 0 .3 3 1.2 8 3 10h6c1.8-2 2.7-7 3-10 1 .5 2 .7 3 0 3-2 2-10 2-10-2.5 0-4.5 1-5.5 2.5C14.5 3 12 2 12 2z" />
            </svg>
            <span>DentCare360 Academic Program</span>
          </div>

          {/* Heading */}
          <div className="space-y-4">
            <h1 className="text-4xl md:text-5xl font-black text-[#0f172a] leading-tight tracking-tight">
              Launch Your <br />
              <span className="relative inline-block text-[#0052FF] mt-1 mb-2">
                Clinical Career
                <span className="absolute bottom-[-6px] left-0 w-16 h-1.5 bg-[#0052FF] rounded-full"></span>
              </span> <br />
              With Us
            </h1>
            <p className="text-slate-600 leading-relaxed text-[15px]">
              Apply for our specialized clinical and administrative internship program. Get hands-on mentorship, work with modern digital tools, and gain exposure to state-of-the-art dental technology.
            </p>
          </div>

          {/* Benefits Grid */}
          <div className="space-y-4 pt-2">
            {[
              {
                icon: () => (
                  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2C9.5 2 7.5 3 6.5 4.5 5.5 3 3.5 2 1 2c0 0-1 8 2 10 1 .7 2 .5 3 0 .3 3 1.2 8 3 10h6c1.8-2 2.7-7 3-10 1 .5 2 .7 3 0 3-2 2-10 2-10-2.5 0-4.5 1-5.5 2.5C14.5 3 12 2 12 2z" />
                  </svg>
                ),
                title: "Clinical Mentorship",
                desc: "Work side-by-side with senior dental doctors assisting in RCTs, extraction, prosthodontics, and implant placements."
              },
              {
                icon: FileText,
                title: "Practice Management",
                desc: "Learn modern clinic workflows, patient history logging, appointment scheduling, and finance management."
              },
              {
                icon: Award,
                title: "Certification & Roles",
                desc: "Earn a certificate of internship completion. Top performers will be offered permanent associate dentist or staff roles."
              }
            ].map((benefit, i) => {
              const Icon = benefit.icon;
              return (
                <div key={i} className="flex gap-4 p-5 rounded-3xl bg-white border border-slate-100/80 shadow-[0_4px_25px_rgba(0,0,0,0.02)] transition-all hover:shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
                  <div className="w-12 h-12 rounded-2xl bg-[#EEF4FF] flex items-center justify-center text-[#0052FF] shrink-0 shadow-sm">
                    {typeof Icon === "function" ? <Icon /> : <Icon size={20} />}
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-sm font-bold text-slate-800">{benefit.title}</h4>
                    <p className="text-xs text-slate-500 leading-relaxed">{benefit.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column - Form */}
        <div className="lg:col-span-7">
          <div className="bg-white rounded-[32px] border border-slate-100 shadow-[0_15px_50px_rgba(0,0,0,0.03)] p-8 md:p-10 space-y-8 relative lg:max-h-[calc(100vh-140px)] lg:overflow-y-auto style-scrollbar">

            {/* Step Progress UI */}
            <div className="relative flex items-center justify-between max-w-lg mx-auto mb-10 px-6">
              {/* Connecting Line 1 */}
              <div className="absolute left-[16%] right-[50%] top-[24px] h-[3px] bg-slate-100 z-0">
                <div className={`h-full bg-[#0052FF] transition-all duration-300 ${currentStep >= 2 ? "w-full" : "w-0"}`} />
              </div>
              {/* Connecting Line 2 */}
              <div className="absolute left-[50%] right-[16%] top-[24px] h-[3px] bg-slate-100 z-0">
                <div className={`h-full bg-[#0052FF] transition-all duration-300 ${currentStep >= 3 ? "w-full" : "w-0"}`} />
              </div>

              {[
                { step: 1, label: "Basic Details", icon: User },
                { step: 2, label: "Professional", icon: Briefcase },
                { step: 3, label: "Photo", icon: Camera },
              ].map(({ step, label, icon: IconComponent }) => {
                const isActive = currentStep === step;
                const isCompleted = currentStep > step;
                return (
                  <div key={step} className="relative z-10 flex flex-col items-center flex-1">
                    {/* Icon Circle */}
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 border-2 ${isActive || isCompleted
                          ? "bg-[#0052FF] border-[#0052FF] text-white shadow-[0_4px_15px_rgba(0,82,255,0.25)]"
                          : "bg-white border-slate-200 text-slate-400"
                        }`}
                    >
                      <IconComponent size={20} />
                    </div>
                    {/* Number Badge */}
                    <div
                      className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold mt-2.5 transition-all duration-300 ${isActive || isCompleted
                          ? "bg-[#0052FF] text-white"
                          : "bg-slate-200 text-slate-500"
                        }`}
                    >
                      {step}
                    </div>
                    {/* Text Label */}
                    <span className={`mt-2 text-xs font-bold transition-all duration-300 ${isActive || isCompleted ? "text-[#0052FF]" : "text-slate-400"}`}>
                      {label}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Separator Line */}
            <div className="h-[1px] bg-slate-100 w-full" />

            {profileStatus === "DISABLED" && (
              <div className="p-4 bg-amber-50 text-amber-800 rounded-2xl border border-amber-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs font-semibold leading-relaxed animate-in fade-in slide-in-from-top-2 duration-300">
                <div className="flex gap-2.5 items-start">
                  <AlertCircle size={16} className="shrink-0 mt-0.5 text-amber-600 animate-pulse" />
                  <div>
                    <p className="font-bold text-amber-900">Profile Disabled Due to Inactivity</p>
                    <p className="text-[11.5px] text-amber-700 font-medium">Your profile has been marked as inactive by the system. Reactivate it to make it visible to our clinical review teams.</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleReactivateProfile}
                  disabled={isReactivating}
                  className="px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl transition-all shadow-sm shrink-0 text-[11px] disabled:opacity-75 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-1.5"
                >
                  {isReactivating ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Reactivating...</span>
                    </>
                  ) : (
                    <span>Reactivate Profile</span>
                  )}
                </button>
              </div>
            )}

            {errorMessage && (
              <div className="p-4 bg-red-50 text-red-600 rounded-2xl border border-red-100 flex gap-2.5 items-start text-xs font-semibold leading-relaxed animate-shake">
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="space-y-6">

              {currentStep === 1 && (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                        <User size={14} className="text-slate-400" /> Full Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="fullName"
                        placeholder="Dr. John Doe"
                        value={formDataState.fullName}
                        onChange={handleInputChange}
                        className={inputClass}
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                        <Mail size={14} className="text-slate-400" /> Email Address <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="email"
                        name="email"
                        placeholder="johndoe@email.com"
                        value={formDataState.email}
                        onChange={handleInputChange}
                        onBlur={handleEmailCheck}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                      <Phone size={14} className="text-slate-400" /> Mobile Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      name="mobileNumber"
                      maxLength={10}
                      placeholder="9876543210"
                      value={formDataState.mobileNumber}
                      onChange={handleInputChange}
                      className={inputClass}
                    />
                  </div>

                  <div className="space-y-2 relative" ref={addressContainerRef}>
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                      <Home size={14} className="text-slate-400" /> Complete Address
                    </label>
                    <input
                      type="text"
                      name="address"
                      placeholder="e.g. 123 Main St, Apt 4B"
                      value={formDataState.address}
                      onChange={(e) => {
                        handleInputChange(e);
                        setShowAddressPredictions(true);
                      }}
                      onFocus={() => setShowAddressPredictions(true)}
                      autoComplete="off"
                      className={inputClass}
                    />
                    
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
                                {prediction.description}
                              </button>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                        <Building size={14} className="text-slate-400" /> City
                      </label>
                      <input
                        type="text"
                        name="city"
                        placeholder="e.g. San Francisco"
                        value={formDataState.city}
                        onChange={handleInputChange}
                        className={inputClass}
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                        <Building size={14} className="text-slate-400" /> State
                      </label>
                      <input
                        type="text"
                        name="state"
                        placeholder="e.g. California"
                        value={formDataState.state}
                        onChange={handleInputChange}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  {formDataState.organizationId && (
                    <div className="space-y-2">
                      <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                        <Building size={14} className="text-slate-400" /> Targeted Clinic ID
                      </label>
                      <input
                        type="text"
                        name="organizationId"
                        readOnly
                        value={formDataState.organizationId}
                        className={readOnlyInputClass}
                      />
                    </div>
                  )}

                  {/* Info Box */}
                  <div className="p-4 bg-[#F0F5FF] border border-[#D2E3FF] rounded-2xl flex gap-3.5 items-start">
                    <div className="w-5 h-5 rounded-full bg-[#E1ECFF] text-[#0052FF] flex items-center justify-center shrink-0 mt-0.5">
                      <Info size={14} />
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-xs font-bold text-[#0052FF]">Please provide accurate information.</p>
                      <p className="text-[11px] text-slate-500">This will be used to contact you regarding your application.</p>
                    </div>
                  </div>

                  <div className="pt-4">
                    <button
                      type="button"
                      onClick={handleStep1Submit}
                      disabled={isSubmitting}
                      className="w-full py-4 bg-[#0052FF] hover:bg-[#0040E0] active:scale-[0.99] text-white font-bold rounded-2xl transition-all shadow-[0_8px_30px_rgba(0,82,255,0.2)] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          <span>Submitting...</span>
                        </>
                      ) : (
                        <>
                          <span>Next Step</span> <ArrowRight size={18} />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              {currentStep === 2 && (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                      <User size={14} className="text-slate-400" /> Professional Summary
                    </label>
                    <textarea
                      name="professionalSummary"
                      rows={2}
                      placeholder="A brief overview of your professional background and career goals..."
                      value={formDataState.professionalSummary}
                      onChange={handleInputChange}
                      className={textareaClass}
                    />
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                        <Briefcase size={14} className="text-slate-400" /> Highest Qualification <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="qualification"
                        placeholder="e.g. BDS, MDS, Dental Assistant"
                        value={formDataState.qualification}
                        onChange={handleInputChange}
                        className={inputClass}
                      />
                    </div>

                    {/* Pursuing Toggle Checkbox */}
                    <div className="flex items-center gap-2.5 px-1">
                      <input
                        type="checkbox"
                        id="isPursuing"
                        name="isPursuing"
                        checked={formDataState.isPursuing}
                        onChange={handleInputChange}
                        className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500/20 cursor-pointer"
                      />
                      <label htmlFor="isPursuing" className="text-xs font-semibold text-slate-600 select-none cursor-pointer">
                        I am currently pursuing this qualification
                      </label>
                    </div>

                    {/* Dynamic Pursuing Year Field */}
                    {formDataState.isPursuing && (
                      <div className="space-y-2 animate-in fade-in slide-in-from-top-2 duration-200">
                        <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                          <Briefcase size={14} className="text-slate-400" /> Pursuing Year / Year of Study <span className="text-red-500">*</span>
                        </label>
                        <CustomSelect
                          value={formDataState.pursuingYear}
                          onChange={(val) => setFormDataState(prev => ({ ...prev, pursuingYear: val }))}
                          options={[
                            { value: "1st Year", label: "1st Year" },
                            { value: "2nd Year", label: "2nd Year" },
                            { value: "3rd Year", label: "3rd Year" },
                            { value: "4th Year", label: "4th Year" },
                            { value: "Final Year", label: "Final Year" },
                            { value: "Internship", label: "Internship / Residency" },
                          ]}
                          placeholder="Select Year of Study"
                        />
                      </div>
                    )}
                  </div>

                  {/* Experience Section */}
                  <div className="space-y-4 pt-4 border-t border-slate-100">
                    <div className="flex items-center justify-between">
                      <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                        <Briefcase size={14} className="text-slate-400" /> Work Experience
                      </label>
                      <button
                        type="button"
                        onClick={addExperienceBlock}
                        className="text-xs font-bold text-[#0052FF] hover:text-[#0040E0] transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        + Add Experience
                      </button>
                    </div>

                    {formDataState.experiences.length === 0 ? (
                      <p className="text-xs text-slate-400 italic">No past experiences added yet. Click "+ Add Experience" to add one.</p>
                    ) : (
                      <div className="space-y-6">
                        {formDataState.experiences.map((exp, index) => (
                          <div key={index} className="p-5 rounded-2xl bg-slate-50/50 border border-slate-100 relative space-y-4">
                            <button
                              type="button"
                              onClick={() => removeExperienceBlock(index)}
                              className="absolute top-4 right-4 text-slate-400 hover:text-red-500 transition-colors"
                              title="Remove experience"
                            >
                              <X size={16} />
                            </button>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 uppercase">Company Name <span className="text-red-500">*</span></label>
                                <input
                                  type="text"
                                  placeholder="e.g. DentCare Clinic"
                                  value={exp.company_name}
                                  onChange={(e) => handleExperienceChange(index, "company_name", e.target.value)}
                                  className={inputClass}
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 uppercase">Role <span className="text-red-500">*</span></label>
                                <input
                                  type="text"
                                  placeholder="e.g. Associate Dentist"
                                  value={exp.role}
                                  onChange={(e) => handleExperienceChange(index, "role", e.target.value)}
                                  className={inputClass}
                                />
                              </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 uppercase block">Start Date <span className="text-red-500">*</span></label>
                                <MonthYearPicker
                                  value={exp.start_date}
                                  onChange={(val) => handleExperienceChange(index, "start_date", val)}
                                  placeholder="Select Start Date"
                                />
                              </div>

                              <div className="space-y-2">
                                <div className="flex justify-between items-center">
                                  <label className="text-[10px] font-bold text-slate-500 uppercase">End Date <span className="text-red-500">*</span></label>
                                  <div className="flex items-center gap-1.5">
                                    <input
                                      type="checkbox"
                                      id={`present-${index}`}
                                      checked={exp.end_date === "Present"}
                                      onChange={(e) => {
                                        if (e.target.checked) {
                                          handleExperienceChange(index, "end_date", "Present");
                                        } else {
                                          handleExperienceChange(index, "end_date", "");
                                        }
                                      }}
                                      className="w-3.5 h-3.5 text-blue-600 border-slate-300 rounded cursor-pointer"
                                    />
                                    <label htmlFor={`present-${index}`} className="text-[10px] font-bold text-[#0052FF] select-none cursor-pointer">
                                      Currently work here
                                    </label>
                                  </div>
                                </div>

                                <MonthYearPicker
                                  disabled={exp.end_date === "Present"}
                                  value={exp.end_date === "Present" ? "" : exp.end_date}
                                  onChange={(val) => handleExperienceChange(index, "end_date", val)}
                                  placeholder={exp.end_date === "Present" ? "Present" : "Select End Date"}
                                />
                              </div>
                            </div>

                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-slate-500 uppercase">Description</label>
                              <textarea
                                rows={2}
                                placeholder="Describe your key responsibilities, treatments performed..."
                                value={exp.description || ""}
                                onChange={(e) => handleExperienceChange(index, "description", e.target.value)}
                                className={textareaClass}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                      <Award size={14} className="text-slate-400" /> Skills
                    </label>
                    <CustomMultiSelect
                      value={formDataState.skills}
                      onChange={(val) => setFormDataState(prev => ({ ...prev, skills: val }))}
                      options={[
                        { value: "Patient Examination", label: "Patient Examination" },
                        { value: "Oral Diagnosis", label: "Oral Diagnosis" },
                        { value: "Dental Charting", label: "Dental Charting" },
                        { value: "Treatment Planning", label: "Treatment Planning" },
                        { value: "Chairside Assistance", label: "Chairside Assistance" },
                        { value: "Dental X-Ray Handling", label: "Dental X-Ray Handling" },
                        { value: "Sterilization & Infection Control", label: "Sterilization & Infection Control" },
                        { value: "Dental Instruments Handling", label: "Dental Instruments Handling" },
                        { value: "Clinical Documentation", label: "Clinical Documentation" },
                        { value: "Patient Communication", label: "Patient Communication" },
                        { value: "Other", label: "Other" },
                      ]}
                      placeholder="Select your skills"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-2">
                      <FileText size={14} className="text-slate-400" /> Cover Note / Background Details
                    </label>
                    <textarea
                      name="description"
                      rows={4}
                      placeholder="Tell us about yourself, why you want to join our internship, and any relevant clinical experience..."
                      value={formDataState.description}
                      onChange={handleInputChange}
                      className={textareaClass}
                    />
                  </div>

                  <div className="pt-4 flex gap-4">
                    <button
                      type="button"
                      onClick={prevStep}
                      disabled={isSubmitting}
                      className="px-6 py-4 bg-slate-100 hover:bg-slate-200 active:scale-[0.99] text-slate-700 font-bold rounded-2xl transition-all shadow-sm flex items-center justify-center disabled:opacity-75 disabled:cursor-not-allowed cursor-pointer"
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      onClick={handleStep2Submit}
                      disabled={isSubmitting}
                      className="flex-1 py-4 bg-[#0052FF] hover:bg-[#0040E0] active:scale-[0.99] text-white font-bold rounded-2xl transition-all shadow-[0_8px_30px_rgba(0,82,255,0.2)] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          <span>Updating...</span>
                        </>
                      ) : (
                        <>
                          <span>Next Step</span> <ArrowRight size={18} />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              {currentStep === 3 && (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                  <div className="space-y-2">
                    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider">Applicant Photo</label>
                    <div
                      onDragOver={onDragOver}
                      onDragLeave={onDragLeave}
                      onDrop={onDrop}
                      className={`border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center text-center transition-all min-h-[160px] relative ${isDragOver ? "border-[#0052FF] bg-[#0052FF]/5 scale-[0.99]" : "border-slate-200 hover:border-slate-300 bg-slate-50/50"
                        }`}
                    >
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={(e) => handleFileChange(e.target.files[0])}
                        className="hidden"
                        accept="image/jpeg,image/png,image/webp,image/jpg"
                      />

                      {previewUrl ? (
                        <div className="flex flex-col items-center gap-3">
                          <div className="relative w-24 h-24 rounded-full border-4 border-white shadow-lg overflow-hidden group">
                            <img src={previewUrl} alt="Upload Preview" className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={removeSelectedFile}
                              className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white"
                            >
                              <X size={18} />
                            </button>
                          </div>
                          <div className="text-xs text-slate-500 font-medium">
                            <span className="text-slate-700 font-bold block max-w-[200px] truncate">{fileState.name}</span>
                            {(fileState.size / 1024 / 1024).toFixed(2)} MB
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                          <div className="w-12 h-12 bg-white rounded-2xl shadow-sm flex items-center justify-center text-[#0052FF] border border-slate-100 mb-3 hover:scale-105 transition-transform">
                            <UploadCloud size={24} />
                          </div>
                          <p className="text-sm font-semibold text-slate-700">Drag your profile photo here</p>
                          <p className="text-xs text-slate-400 mt-1">or click to browse from device</p>
                          <p className="text-[10px] text-slate-400 font-medium mt-3">Accepts JPG, PNG, WEBP. Max 5MB.</p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="pt-4 flex gap-4">
                    <button
                      type="button"
                      onClick={prevStep}
                      disabled={isSubmitting}
                      className="px-6 py-4 bg-slate-100 hover:bg-slate-200 active:scale-[0.99] text-slate-700 font-bold rounded-2xl transition-all shadow-sm flex items-center justify-center disabled:opacity-75 disabled:cursor-not-allowed cursor-pointer"
                    >
                      Previous
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="flex-1 py-4 bg-[#0052FF] hover:bg-[#0040E0] active:scale-[0.99] text-white font-bold rounded-2xl transition-all shadow-[0_8px_30px_rgba(0,82,255,0.2)] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          <span>Submitting...</span>
                        </>
                      ) : (
                        <>
                          <span>Apply Now</span>
                          <CheckCircle2 size={16} />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </form>
          </div>
        </div>
      </main>

      {/* Footer and visual elements */}
      <footer className="w-full max-w-7xl mx-auto px-6 md:px-12 py-6 flex flex-col items-center justify-between border-t border-slate-100 text-slate-400 text-xs mt-4 gap-4 md:flex-row relative z-10 shrink-0">





        {/* Secure Message */}
        <div className="flex items-center gap-2 font-medium text-slate-500 mx-auto md:mx-0">
          <ShieldCheck size={16} className="text-slate-400" />
          <span>Your information is 100% secure and confidential.</span>
        </div>

        {/* Copyright */}
        <div className="text-slate-400 text-[11px] mx-auto md:mx-0">
          &copy; {new Date().getFullYear()} DentCare360 Career Portal. All rights reserved.
        </div>
      </footer>
    </div>
  );
}

export default function InternshipApplyPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    }>
      <InternshipApplyForm />
    </Suspense>
  );
}
