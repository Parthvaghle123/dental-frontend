"use client";
import React, { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  User,
  Users,
  Phone,
  MapPin,
  Building2,
  Home,
  FileText,
  Loader2,
  ChevronDown,
  Check,
  Info,
  UserPlus,
  Plus,
  ShieldAlert,
  Search,
  UserCheck,
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch, globalApiCache } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { CustomDatePicker } from "@/components/ui/custom-date-picker";
import DuplicateMobileDialog from "@/components/patients/duplicate-mobile-dialog";
import { WheelDatePicker } from "@/components/ui/wheel-date-picker";

const emptyFormData = (defaultBranchId = "") => ({
  first_name: "",
  last_name: "",
  mobile: "",
  gender: "",
  registration_branch_id: defaultBranchId,
  date_of_birth: "",
  age: "",
  address: "",
  city: "",
  referred_by: "",
  referred_by_id: "",
  notes: "",
});

export default function RegisterPatientDialog({ isOpen, onClose, onSuccess, branches = [], redirectOnSuccess = true, onSelectExisting }) {
  const router = useRouter();
  const [isFormSubmitting, setIsFormSubmitting] = useState(false);
  const [duplicatePatients, setDuplicatePatients] = useState([]);
  const [isGenderDropdownOpen, setIsGenderDropdownOpen] = useState(false);
  const [isFormBranchDropdownOpen, setIsFormBranchDropdownOpen] = useState(false);
  const [formData, setFormData] = useState(emptyFormData());
  const [medicalConditions, setMedicalConditions] = useState([]);
  const [selectedConditions, setSelectedConditions] = useState([]);
  const [isConditionsDropdownOpen, setIsConditionsDropdownOpen] = useState(false);
  const [showNewConditionModal, setShowNewConditionModal] = useState(false);
  const [newConditionName, setNewConditionName] = useState("");
  const [isSavingCondition, setIsSavingCondition] = useState(false);

  // Referral combobox state
  const [referralQuery, setReferralQuery] = useState("");
  const [referralSuggestions, setReferralSuggestions] = useState([]);
  const [isReferralLoading, setIsReferralLoading] = useState(false);
  const [isReferralOpen, setIsReferralOpen] = useState(false);
  const [referralError, setReferralError] = useState(false);
  const referralContainerRef = useRef(null);
  const referralDebounceRef = useRef(null);

  const addressContainerRef = useRef(null);
  const [mapsLoaded, setMapsLoaded] = useState(false);
  const [addressPredictions, setAddressPredictions] = useState([]);
  const [showAddressPredictions, setShowAddressPredictions] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setShowAddressPredictions(false);
      return;
    }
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
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      const fetchConditions = async () => {
        try {
          const res = await apiFetch("/medical-conditions", { skipCache: true });
          if (res.ok) {
            const data = await res.json();
            setMedicalConditions(data.data || []);
          }
        } catch (err) {
          console.error("Failed to load medical conditions:", err);
        }
      };
      fetchConditions();
    } else {
      setSelectedConditions([]);
      setIsConditionsDropdownOpen(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!mapsLoaded || !window.google || !window.google.maps || !window.google.maps.places) return;
    if (!showAddressPredictions) return;

    if (!formData.address || formData.address.length < 3) {
      setAddressPredictions([]);
      return;
    }

    const service = new window.google.maps.places.AutocompleteService();
    service.getPlacePredictions(
      { input: formData.address, types: ['geocode', 'establishment'] },
      (predictions, status) => {
        if (status === window.google.maps.places.PlacesServiceStatus.OK && predictions) {
          setAddressPredictions(predictions);
        } else {
          setAddressPredictions([]);
        }
      }
    );
  }, [formData.address, mapsLoaded, showAddressPredictions]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (addressContainerRef.current && !addressContainerRef.current.contains(e.target)) {
        setShowAddressPredictions(false);
      }
      if (referralContainerRef.current && !referralContainerRef.current.contains(e.target)) {
        setIsReferralOpen(false);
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
        let fullAddress = prediction.description;

        place.address_components.forEach(component => {
          const types = component.types;
          if (types.includes('locality')) {
            city = component.long_name;
          }
          if (types.includes('administrative_area_level_2') && !city) {
            city = component.long_name;
          }
        });

        setFormData(prev => ({
          ...prev,
          address: fullAddress,
          city: city || prev.city,
        }));
      }
    });
  };

  useEffect(() => {
    if (isOpen) {
      let defaultBranchId = branches.length > 0 ? branches[0].id : "";
      if (typeof window !== 'undefined') {
        const storedBranchId = localStorage.getItem('active_branch_id');
        if (storedBranchId && branches.find(b => b.id === storedBranchId)) {
          defaultBranchId = storedBranchId;
        }
      }
      setFormData(emptyFormData(defaultBranchId));
      setIsGenderDropdownOpen(false);
      setIsFormBranchDropdownOpen(false);
      setReferralQuery("");
      setReferralSuggestions([]);
      setIsReferralOpen(false);
      setReferralError(false);
    }
  }, [isOpen, branches]);

  // Debounced referral search
  const fetchReferrals = useCallback(async (query) => {
    setIsReferralLoading(true);
    setReferralError(false);
    try {
      const res = await apiFetch(`/staff/referral-search?search=${encodeURIComponent(query)}`, { skipCache: true });
      if (res.ok) {
        const data = await res.json();
        setReferralSuggestions(data.data || []);
      } else {
        setReferralError(true);
        setReferralSuggestions([]);
      }
    } catch (err) {
      console.error("Referral search error:", err);
      setReferralError(true);
      setReferralSuggestions([]);
    } finally {
      setIsReferralLoading(false);
    }
  }, []);

  const handleReferralInputChange = (e) => {
    const val = e.target.value;
    setReferralQuery(val);
    setFormData(prev => ({ ...prev, referred_by: val, referred_by_id: "" }));

    if (!val.trim()) {
      // User cleared the input — close dropdown, reset suggestions
      setIsReferralOpen(false);
      setReferralSuggestions([]);
      if (referralDebounceRef.current) clearTimeout(referralDebounceRef.current);
      return;
    }

    // Only open and search when user is actively typing
    setIsReferralOpen(true);
    if (referralDebounceRef.current) clearTimeout(referralDebounceRef.current);
    referralDebounceRef.current = setTimeout(() => {
      fetchReferrals(val);
    }, 300);
  };

  const handleReferralSelect = (person) => {
    setReferralQuery(person.name);
    setFormData(prev => ({ ...prev, referred_by: person.name, referred_by_id: person.id }));
    setIsReferralOpen(false);
  };

  const handleReferralClear = () => {
    setReferralQuery("");
    setFormData(prev => ({ ...prev, referred_by: "", referred_by_id: "" }));
    setReferralSuggestions([]);
    setIsReferralOpen(false);
  };

  const handleDobChange = (dob) => {
    let calculatedAge = "";

    if (dob) {
      const birthDate = new Date(dob);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      calculatedAge = age >= 0 ? age.toString() : "0";
    }

    setFormData(prev => ({
      ...prev,
      date_of_birth: dob,
      age: calculatedAge,
    }));
  };

  const handleAgeChange = (e) => {
    const ageStr = e.target.value;
    let newDob = formData.date_of_birth;

    if (ageStr && !isNaN(ageStr)) {
      const ageNum = parseInt(ageStr, 10);
      if (ageNum >= 0) {
        const today = new Date();
        const dobYear = today.getFullYear() - ageNum;
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        newDob = `${dobYear}-${month}-${day}`;
      }
    } else if (ageStr === "") {
      newDob = "";
    }

    setFormData(prev => ({
      ...prev,
      age: ageStr,
      date_of_birth: newDob,
    }));
  };

  const handleCreateNewConditionMaster = async (e) => {
    e.preventDefault();
    if (!newConditionName.trim()) {
      toast.error("Condition name is required");
      return;
    }
    setIsSavingCondition(true);
    try {
      const res = await apiFetch("/medical-conditions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newConditionName.trim() }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Medical condition added successfully!");
        setNewConditionName("");
        setShowNewConditionModal(false);
        const refreshRes = await apiFetch("/medical-conditions", { skipCache: true });
        if (refreshRes.ok) {
          const refreshData = await refreshRes.json();
          setMedicalConditions(refreshData.data || []);
          if (data.data && data.data.id) {
            setSelectedConditions(prev => [...prev, data.data.id]);
          }
        }
      } else {
        toast.error(data.message || "Failed to add medical condition");
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to add medical condition");
    } finally {
      setIsSavingCondition(false);
    }
  };

  const resetForm = () => {
    let defaultBranchId = branches.length > 0 ? branches[0].id : "";
    if (typeof window !== 'undefined') {
      const storedBranchId = localStorage.getItem('active_branch_id');
      if (storedBranchId && branches.find(b => b.id === storedBranchId)) {
        defaultBranchId = storedBranchId;
      }
    }
    setFormData(emptyFormData(defaultBranchId));
    setSelectedConditions([]);
    setReferralQuery("");
    setReferralSuggestions([]);
    setIsReferralOpen(false);
    setReferralError(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    submitPatient();
  };

  const submitPatient = async (allowDuplicateMobile = false) => {
    const first_name = formData.first_name.trim();
    const last_name = formData.last_name.trim();
    const mobile = formData.mobile.replace(/\D/g, "");
    const gender = formData.gender;
    const registration_branch_id = formData.registration_branch_id;

    if (!first_name || !last_name) {
      toast.error("First name and Last name are required.");
      return;
    }

    if (mobile.length !== 10) {
      toast.error("Mobile number must be exactly 10 digits.");
      return;
    }

    if (!gender) {
      toast.error("Please select a gender.");
      return;
    }

    if (!registration_branch_id) {
      toast.error("Please select a registration branch.");
      return;
    }

    setIsFormSubmitting(true);
    try {
      const payload = {
        first_name,
        last_name,
        mobile,
        gender,
        registration_branch_id,
        date_of_birth: formData.date_of_birth || (formData.age ? `${new Date().getFullYear() - parseInt(formData.age)}-01-01` : undefined),
        age: formData.age ? parseInt(formData.age) : undefined,
        address: formData.address.trim() || undefined,
        city: formData.city.trim() || undefined,
        referred_by: formData.referred_by.trim() || undefined,
        referred_by_id: formData.referred_by_id || undefined,
        notes: formData.notes.trim() || undefined,
        medical_conditions: selectedConditions.length > 0 ? selectedConditions : undefined,
        allow_duplicate_mobile: allowDuplicateMobile || undefined,
      };

      const res = await apiFetch("/patients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await res.json();
      if (res.ok) {
        toast.success(result.message || "Patient registered successfully!");
        setDuplicatePatients([]);
        resetForm();
        onSuccess && onSuccess(result.data || result);
        onClose();
        if (result.data && result.data.id) {
          if (typeof window !== "undefined") {
            try {
              const patientData = result.data;
              const cacheData = {
                body: JSON.stringify({ message: "Patient fetched successfully.", data: patientData }),
                status: 200,
                statusText: "OK",
                headers: { "content-type": "application/json" }
              };
              globalApiCache.set(`/patients/${result.data.id}`, cacheData);
              sessionStorage.setItem(`just_created_patient_${result.data.id}`, "true");

              // Sync breadcrumb instantly
              const patientName = `${patientData.first_name} ${patientData.last_name}`;
              sessionStorage.setItem(`breadcrumb_${patientData.id}`, patientName);
              window.dispatchEvent(new CustomEvent('breadcrumb-update', {
                detail: { segment: patientData.id, label: patientName }
              }));
            } catch (e) {
              console.error("Error setting patient cache/breadcrumb:", e);
            }
          }
          if (redirectOnSuccess) {
            router.push(`/dashboard/patients/${result.data.id}`);
          }
        }
      } else {
        if (result.error === "DUPLICATE_MOBILE" && result.data?.existing_patients?.length) {
          setDuplicatePatients(result.data.existing_patients);
        } else if (res.status === 409) {
          toast.error("A patient with this mobile number already exists.");
        } else if (res.status === 400) {
          toast.error(result.message || "Invalid branch selected.");
        } else {
          toast.error(result.message || "Failed to register patient.");
        }
      }
    } catch (err) {
      console.error("Error registering patient:", err);
      toast.error("An error occurred during registration.");
    } finally {
      setIsFormSubmitting(false);
    }
  };

  const handleSelectExisting = (patient) => {
    setDuplicatePatients([]);
    resetForm();
    onClose();
    if (redirectOnSuccess) {
      router.push(`/dashboard/patients/${patient.id}`);
    } else {
      onSelectExisting(patient);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-slate-900/40"
        onClick={onClose}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50 shrink-0">
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0 border border-blue-200/50">
              <UserPlus size={20} />
            </div>
            Register New Patient
          </h3>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-200 hover:text-slate-700 transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto">
          <form id="register-patient-form" onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">
                    First Name <span className="text-red-500">*</span>
                  </label>
                  <div className="relative flex rounded-xl border border-slate-200 overflow-hidden focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500 transition-all bg-slate-50 focus-within:bg-white">
                    <div className="bg-slate-100 border-r border-slate-200 px-3 flex items-center justify-center text-slate-400 shrink-0">
                      <User size={16} />
                    </div>
                    <input
                      type="text"
                      required
                      placeholder="John"
                      value={formData.first_name}
                      onChange={(e) => setFormData(prev => ({ ...prev, first_name: e.target.value }))}
                      className="w-full px-3 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none bg-transparent"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">
                    Last Name <span className="text-red-500">*</span>
                  </label>
                  <div className="relative flex rounded-xl border border-slate-200 overflow-hidden focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500 transition-all bg-slate-50 focus-within:bg-white">
                    <div className="bg-slate-100 border-r border-slate-200 px-3 flex items-center justify-center text-slate-400 shrink-0">
                      <User size={16} />
                    </div>
                    <input
                      type="text"
                      required
                      placeholder="Doe"
                      value={formData.last_name}
                      onChange={(e) => setFormData(prev => ({ ...prev, last_name: e.target.value }))}
                      className="w-full px-3 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none bg-transparent"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">
                    Mobile <span className="text-red-500">*</span>
                  </label>
                  <div className="relative flex rounded-xl border border-slate-200 overflow-hidden focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500 transition-all bg-slate-50 focus-within:bg-white">
                    <div className="bg-slate-100 border-r border-slate-200 px-3 flex items-center justify-center text-slate-400 shrink-0">
                      <Phone size={16} />
                    </div>
                    <input
                      type="text"
                      required
                      placeholder="9876543210"
                      value={formData.mobile}
                      onChange={(e) => setFormData(prev => ({ ...prev, mobile: e.target.value.replace(/\D/g, "").substring(0, 10) }))}
                      className="w-full px-3 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none bg-transparent"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">
                    Gender <span className="text-red-500">*</span>
                  </label>
                  <div className="relative z-10">
                    <div
                      onClick={() => setIsGenderDropdownOpen(!isGenderDropdownOpen)}
                      className={`relative flex rounded-xl border overflow-hidden transition-all bg-slate-50 cursor-pointer min-h-[46px]
                        ${isGenderDropdownOpen ? "border-blue-500 ring-2 ring-blue-500/20 bg-white" : "border-slate-200 hover:bg-slate-100/50"}
                      `}
                    >
                      <div className="bg-slate-100 border-r border-slate-200 px-3 flex items-center justify-center text-slate-400 shrink-0">
                        <Users size={16} />
                      </div>
                      <div className="w-full pl-3 pr-10 py-3 text-sm text-slate-900">
                        {formData.gender === "MALE" ? "Male" : formData.gender === "FEMALE" ? "Female" : formData.gender === "OTHER" ? "Other" : "Select Gender"}
                      </div>
                      <ChevronDown size={14} className={`absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition-transform duration-200 ${isGenderDropdownOpen ? "rotate-180" : ""}`} />
                    </div>

                    <AnimatePresence>
                      {isGenderDropdownOpen && (
                        <>
                          <div className="fixed inset-0 z-0" onClick={() => setIsGenderDropdownOpen(false)} />
                          <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 5 }}
                            transition={{ duration: 0.15 }}
                            className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-lg z-20 overflow-hidden max-h-48 overflow-y-auto p-1 space-y-0.5"
                          >
                            {[
                              { val: "MALE", label: "Male" },
                              { val: "FEMALE", label: "Female" },
                              { val: "OTHER", label: "Other" },
                            ].map(({ val, label }) => {
                              const isActive = formData.gender === val;
                              return (
                                <div
                                  key={val}
                                  onClick={() => {
                                    setFormData(prev => ({ ...prev, gender: val }));
                                    setIsGenderDropdownOpen(false);
                                  }}
                                  className={`flex items-center justify-between px-3 py-2.5 rounded-lg cursor-pointer transition-colors text-sm font-medium
                                    ${isActive ? "bg-blue-50 text-blue-700" : "hover:bg-slate-50 text-slate-700"}
                                  `}
                                >
                                  <span>{label}</span>
                                  {isActive && <Check size={14} className="text-blue-500 shrink-0" />}
                                </div>
                              );
                            })}
                          </motion.div>
                        </>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">Date of Birth</label>
                  <WheelDatePicker
                    date={formData.date_of_birth}
                    setDate={(val) => handleDobChange(val)}
                    maxDate={new Date().toISOString().split("T")[0]}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700 flex items-center gap-1">
                    <span>Age (Years)</span>
                    <span className="text-slate-400" title="Auto-calculates if DOB is filled. Can also be edited manually.">
                      <Info size={12} />
                    </span>
                  </label>
                  <div className="relative flex rounded-xl border border-slate-200 overflow-hidden focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500 transition-all bg-slate-50 focus-within:bg-white">
                    <input
                      type="number"
                      min="0"
                      placeholder="Calculated or custom"
                      value={formData.age}
                      onChange={handleAgeChange}
                      className="w-full px-3 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none bg-transparent"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">
                    Registration Branch <span className="text-red-500">*</span>
                  </label>
                  <div className="relative z-30">
                    <div
                      onClick={() => setIsFormBranchDropdownOpen(!isFormBranchDropdownOpen)}
                      className={`relative flex items-center rounded-xl border overflow-hidden transition-all bg-slate-50 cursor-pointer min-h-[46px]
                        ${isFormBranchDropdownOpen ? "border-blue-500 ring-2 ring-blue-500/20 bg-white" : "border-slate-200 hover:bg-slate-100/50"}
                      `}
                    >
                      <div className="bg-slate-100 border-r border-slate-200 h-full px-3 flex items-center justify-center text-slate-400 shrink-0">
                        <MapPin size={16} />
                      </div>
                      <div className="w-full pl-3 pr-10 py-3 text-sm text-slate-900 truncate">
                        {(() => {
                          const selectedBranch = branches.find(b => b.id === formData.registration_branch_id);
                          return selectedBranch ? `${selectedBranch.name} (${selectedBranch.city})` : "Select Branch";
                        })()}
                      </div>
                      <ChevronDown size={14} className={`absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition-transform duration-200 ${isFormBranchDropdownOpen ? "rotate-180" : ""}`} />
                    </div>

                    <AnimatePresence>
                      {isFormBranchDropdownOpen && (
                        <>
                          <div className="fixed inset-0 z-0" onClick={() => setIsFormBranchDropdownOpen(false)} />
                          <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 5 }}
                            transition={{ duration: 0.15 }}
                            className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-lg z-20 overflow-hidden max-h-48 overflow-y-auto p-1 space-y-0.5"
                          >
                            {branches.map((b) => {
                              const isActive = formData.registration_branch_id === b.id;
                              return (
                                <div
                                  key={b.id}
                                  onClick={() => {
                                    setFormData(prev => ({ ...prev, registration_branch_id: b.id }));
                                    setIsFormBranchDropdownOpen(false);
                                  }}
                                  className={`flex items-center justify-between px-3 py-2.5 rounded-lg cursor-pointer transition-colors text-sm font-medium
                                    ${isActive ? "bg-blue-50 text-blue-700" : "hover:bg-slate-50 text-slate-700"}
                                  `}
                                >
                                  <span className="truncate mr-2">{b.name} ({b.city})</span>
                                  {isActive && <Check size={14} className="text-blue-500 shrink-0" />}
                                </div>
                              );
                            })}
                          </motion.div>
                        </>
                      )}
                    </AnimatePresence>
                  </div>
                </div> */}

                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-sm font-semibold text-slate-700">
                    Medical Conditions
                  </label>
                  <div className="relative z-30">
                    <div
                      onClick={() => setIsConditionsDropdownOpen(!isConditionsDropdownOpen)}
                      className={`relative flex rounded-xl border overflow-hidden transition-all bg-slate-50 cursor-pointer min-h-[46px]
                        ${isConditionsDropdownOpen ? "border-blue-500 ring-2 ring-blue-500/20 bg-white" : "border-slate-200 hover:bg-slate-100/50"}
                      `}
                    >
                      <div className="bg-slate-100 border-r border-slate-200 px-3 flex items-center justify-center text-slate-400 shrink-0">
                        <FileText size={16} />
                      </div>
                      <div className="w-full pl-3 pr-10 py-3 text-sm text-slate-900 truncate">
                        {selectedConditions.length > 0
                          ? selectedConditions.map(id => medicalConditions.find(c => c.id === id)?.name).filter(Boolean).join(", ")
                          : "Select Conditions"
                        }
                      </div>
                      <ChevronDown size={14} className={`absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition-transform duration-200 ${isConditionsDropdownOpen ? "rotate-180" : ""}`} />
                    </div>

                    <AnimatePresence>
                      {isConditionsDropdownOpen && (
                        <>
                          <div className="fixed inset-0 z-0" onClick={() => setIsConditionsDropdownOpen(false)} />
                          <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 5 }}
                            transition={{ duration: 0.15 }}
                            className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-lg z-20 overflow-hidden max-h-56 flex flex-col p-1"
                          >
                            <div className="overflow-y-auto max-h-40 space-y-0.5 p-0.5">
                              {medicalConditions.map((cond) => {
                                const isChecked = selectedConditions.includes(cond.id);
                                return (
                                  <div
                                    key={cond.id}
                                    onClick={() => {
                                      if (isChecked) {
                                        setSelectedConditions(prev => prev.filter(id => id !== cond.id));
                                      } else {
                                        setSelectedConditions(prev => [...prev, cond.id]);
                                      }
                                    }}
                                    className={`flex items-center justify-between px-3 py-2 rounded-lg cursor-pointer transition-colors text-sm font-medium
                                      ${isChecked ? "bg-blue-50 text-blue-700" : "hover:bg-slate-50 text-slate-700"}
                                    `}
                                  >
                                    <span className="truncate mr-2">{cond.name}</span>
                                    {isChecked && <Check size={14} className="text-blue-600 shrink-0" />}
                                  </div>
                                );
                              })}
                              {medicalConditions.length === 0 && (
                                <div className="px-3 py-3 text-xs text-slate-400 text-center font-medium">No conditions found</div>
                              )}
                            </div>
                            <div
                              onClick={(e) => {
                                e.stopPropagation();
                                setIsConditionsDropdownOpen(false);
                                setShowNewConditionModal(true);
                              }}
                              className="px-3 py-2 text-xs text-blue-600 hover:bg-blue-50 font-bold cursor-pointer rounded-lg border-t border-slate-100 flex items-center gap-1.5 shrink-0 mt-1"
                            >
                              <Plus size={12} /> Add Medical Condition
                            </div>
                          </motion.div>
                        </>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5 relative" ref={addressContainerRef}>
                <label className="text-sm font-semibold text-slate-700">Address</label>
                <div className="relative flex rounded-xl border border-slate-200 overflow-hidden focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500 transition-all bg-slate-50 focus-within:bg-white">
                  <div className="bg-slate-100 border-r border-slate-200 px-3 flex items-center justify-center text-slate-400 shrink-0">
                    <Home size={16} />
                  </div>
                  <input
                    type="text"
                    placeholder="123 Satellite Road (Start typing to search)"
                    value={formData.address}
                    onChange={(e) => {
                      setFormData(prev => ({ ...prev, address: e.target.value }));
                      setShowAddressPredictions(true);
                    }}
                    onFocus={() => setShowAddressPredictions(true)}
                    autoComplete="off"
                    className="w-full px-3 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none bg-transparent"
                  />
                </div>
                {showAddressPredictions && addressPredictions.length > 0 && (
                  <div className="absolute z-50 mt-1 bg-white border border-slate-200/80 rounded-2xl shadow-xl w-full left-0 overflow-hidden top-full">
                    <div className="py-1.5 max-h-[200px] overflow-y-auto style-scrollbar">
                      {addressPredictions.map((prediction) => (
                        <button
                          type="button"
                          key={prediction.place_id}
                          onClick={() => handleAddressSelect(prediction)}
                          className="flex items-center w-full px-4 py-3 text-[14px] font-medium text-left transition-all cursor-pointer text-[#0f172a] hover:bg-slate-50 hover:text-slate-900"
                        >
                          {prediction.description}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">Referred By</label>
                  <div className="relative" ref={referralContainerRef}>
                    <div className={`relative flex rounded-xl border overflow-hidden transition-all bg-slate-50 ${isReferralOpen ? "border-blue-500 ring-2 ring-blue-500/20 bg-white" : "border-slate-200"
                      } ${formData.referred_by_id ? "border-emerald-400 bg-emerald-50/30" : ""}`}>
                      <div className={`border-r border-slate-200 px-3 flex items-center justify-center shrink-0 ${formData.referred_by_id ? "bg-emerald-100 text-emerald-600" : "bg-slate-100 text-slate-400"
                        }`}>
                        {formData.referred_by_id ? <UserCheck size={16} /> : <User size={16} />}
                      </div>
                      <input
                        type="text"
                        placeholder="Search doctor or owner..."
                        value={referralQuery}
                        onChange={handleReferralInputChange}
                        autoComplete="off"
                        className="w-full px-3 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none bg-transparent"
                      />
                      {referralQuery && (
                        <button
                          type="button"
                          onClick={handleReferralClear}
                          className="pr-3 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                        >
                          <X size={14} />
                        </button>
                      )}
                      {isReferralLoading && (
                        <div className="pr-3 flex items-center text-blue-500">
                          <Loader2 size={14} className="animate-spin" />
                        </div>
                      )}
                    </div>

                    <AnimatePresence>
                      {isReferralOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 4 }}
                          transition={{ duration: 0.13 }}
                          className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden"
                        >
                          {isReferralLoading ? (
                            <div className="flex items-center justify-center gap-2 px-4 py-5 text-sm text-slate-500">
                              <Loader2 size={15} className="animate-spin text-blue-500" />
                              <span>Searching...</span>
                            </div>
                          ) : referralError ? (
                            <div className="px-4 py-4 text-sm text-red-500 text-center font-medium">
                              Failed to load suggestions. Try again.
                            </div>
                          ) : referralSuggestions.length === 0 ? (
                            <div className="px-4 py-4 text-sm text-slate-400 text-center font-medium">
                              {referralQuery ? "No matching doctors or owners found." : "Type to search doctors & owners..."}
                            </div>
                          ) : (
                            <div className="max-h-52 overflow-y-auto py-1">
                              {referralSuggestions.map((person) => (
                                <button
                                  key={person.id}
                                  type="button"
                                  onClick={() => handleReferralSelect(person)}
                                  className={`w-full text-left px-4 py-3 transition-colors hover:bg-blue-50 flex flex-col gap-0.5 border-b border-slate-50 last:border-none ${formData.referred_by_id === person.id ? "bg-blue-50" : ""
                                    }`}
                                >
                                  <div className="flex items-center justify-between">
                                    <span className="text-sm font-semibold text-slate-800">Dr. {person.name}</span>
                                    {formData.referred_by_id === person.id && (
                                      <Check size={14} className="text-blue-500 shrink-0" />
                                    )}
                                  </div>
                                  <span className="text-xs text-slate-500 font-medium">
                                    {person.phone ? person.phone : <span className="italic text-slate-300">No phone on record</span>}
                                  </span>
                                </button>
                              ))}
                            </div>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>


                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-slate-700">City</label>
                  <div className="relative flex rounded-xl border border-slate-200 overflow-hidden focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500 transition-all bg-slate-50 focus-within:bg-white">
                    <div className="bg-slate-100 border-r border-slate-200 px-3 flex items-center justify-center text-slate-400 shrink-0">
                      <Building2 size={16} />
                    </div>
                    <input
                      type="text"
                      placeholder="Ahmedabad"
                      value={formData.city}
                      onChange={(e) => setFormData(prev => ({ ...prev, city: e.target.value }))}
                      className="w-full px-3 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none bg-transparent"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">Clinical Notes</label>
                <textarea
                  placeholder="e.g. Heart patient, allergic to penicillin..."
                  value={formData.notes}
                  onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                  rows={2}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white transition-all resize-none font-medium text-slate-700 placeholder:font-normal"
                />
              </div>
            </div>
          </form>
        </div>

        <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-end gap-3 bg-slate-50/50 shrink-0">
          <Button
            type="button"
            onClick={onClose}
            className="px-6 bg-white hover:bg-slate-100 text-slate-700 rounded-xl h-12 font-bold transition-colors cursor-pointer border border-slate-200"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="register-patient-form"
            disabled={isFormSubmitting}
            className="px-8 bg-blue-600 hover:bg-blue-700 text-white rounded-xl h-12 font-bold transition-colors cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed shadow-md shadow-blue-500/20 flex items-center justify-center gap-2"
          >
            {isFormSubmitting ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                <span>Registering...</span>
              </>
            ) : (
              <>
                <FileText size={18} />
                <span>Register Patient</span>
              </>
            )}
          </Button>
        </div>
      </motion.div>

      {duplicatePatients.length > 0 && (
        <DuplicateMobileDialog
          mobile={formData.mobile}
          existingPatients={duplicatePatients}
          confirmLabel="Register Anyway"
          isSubmitting={isFormSubmitting}
          onConfirm={() => submitPatient(true)}
          onClose={() => setDuplicatePatients([])}
          selectLabel={redirectOnSuccess ? "Open Patient" : "Select Patient"}
          onSelect={redirectOnSuccess || onSelectExisting ? handleSelectExisting : undefined}
          canSelect={(p) => redirectOnSuccess || p.is_active !== false}
        />
      )}

      {/* Add New Medical Condition Modal */}
      <AnimatePresence>
        {showNewConditionModal && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/40"
              onClick={() => setShowNewConditionModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden z-10"
            >
              <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <h4 className="text-md font-bold text-slate-900 flex items-center gap-2">
                  <ShieldAlert size={18} className="text-blue-500" />
                  Add Master Condition
                </h4>
                <button
                  type="button"
                  onClick={() => setShowNewConditionModal(false)}
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-200 hover:text-slate-700 transition-colors"
                >
                  <X size={16} />
                </button>
              </div>
              <form onSubmit={handleCreateNewConditionMaster} className="p-6 space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">Condition Name <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    value={newConditionName}
                    onChange={(e) => setNewConditionName(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all placeholder:text-slate-400"
                    placeholder="e.g. Thyroid, Asthma..."
                    autoFocus
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowNewConditionModal(false)}
                    className="rounded-xl px-4 h-9 text-xs font-semibold"
                    disabled={isSavingCondition}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={isSavingCondition || !newConditionName.trim()}
                    className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-5 h-9 text-xs font-semibold shadow-md shadow-blue-500/20"
                  >
                    {isSavingCondition ? "Adding..." : "Add Condition"}
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
