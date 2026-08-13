"use client";

import React, { useState, useEffect, useRef } from "react";
import { apiFetch } from "@/lib/api";
import { CustomDatePicker } from "@/components/ui/custom-date-picker";
import { WheelDatePicker } from "@/components/ui/wheel-date-picker";
import {
  Stethoscope, Calendar, Save, Plus, Trash2, UploadCloud, Umbrella, AlertCircle,
  Check, X, ChevronsUpDown, User, Shield, FileText, Clock, MapPin
} from "lucide-react";
import { ClockTimePicker } from "@/components/ui/clock-time-picker";

const CustomSelect = ({ value, onChange, options, icon: Icon, className = "", placeholder = "Select..." }) => {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setIsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedOption = options.find(o => o.value === value);

  return (
    <div className={`relative ${className}`} ref={ref}>
      <div
        className={`flex items-center justify-between w-full min-h-[42px] px-3 py-2 border rounded-lg text-sm bg-white cursor-pointer transition-all hover:bg-slate-50 ${isOpen ? 'border-blue-500 ring-2 ring-blue-500/20' : 'border-slate-200'
          }`}
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-2 truncate pr-4">
          {Icon && <Icon className="h-4 w-4 text-slate-400 shrink-0" />}
          <span className={`font-medium truncate ${selectedOption ? 'text-slate-700' : 'text-slate-400'}`}>
            {selectedOption?.label || placeholder}
          </span>
        </div>
        <ChevronsUpDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 shrink-0" />
      </div>

      {isOpen && (
        <div className="absolute z-50 mt-1 w-full min-w-[150px] right-0 bg-white border border-slate-200 rounded-lg shadow-lg overflow-hidden animate-fade-in-up">
          <div className="max-h-60 overflow-y-auto p-1">
            {options.map((opt) => (
              <div
                key={opt.value}
                className={`flex items-center px-3 py-2.5 text-sm rounded-md cursor-pointer transition-colors ${value === opt.value
                  ? 'bg-blue-50 text-blue-700 font-medium'
                  : 'text-slate-700 hover:bg-slate-50'
                  }`}
                onClick={() => {
                  onChange(opt.value);
                  setIsOpen(false);
                }}
              >
                {opt.label}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};


export default function DoctorsSettingsPage() {
  const [doctors, setDoctors] = useState([]);
  const [branches, setBranches] = useState([]);
  const [doctorsLoading, setDoctorsLoading] = useState(true);
  const [selectedDoctorId, setSelectedDoctorId] = useState("");
  const [activeTab, setActiveTab] = useState("profile"); // 'profile' or 'schedules'

  const dayOrder = { MONDAY: 1, TUESDAY: 2, WEDNESDAY: 3, THURSDAY: 4, FRIDAY: 5, SATURDAY: 6, SUNDAY: 7 };

  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileForm, setProfileForm] = useState({
    registration_number: "", specialization: "", qualification: "", default_consultation_fee: "", signature_url: ""
  });
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [profileSuccess, setProfileSuccess] = useState("");

  const [schedules, setSchedules] = useState([]);
  const [schedulesLoading, setSchedulesLoading] = useState(false);
  const [isAddingSlot, setIsAddingSlot] = useState(false);

  const [scheduleForm, setScheduleForm] = useState({
    branch_id: "",
    day_of_week: ["MONDAY"],
    morning_start_time: "09:00",
    morning_end_time: "12:00",
    evening_start_time: "16:00",
    evening_end_time: "20:00",
    is_available: true,
  });
  const [isSavingSchedule, setIsSavingSchedule] = useState(false);
  const [scheduleError, setScheduleError] = useState("");
  const [deleteScheduleId, setDeleteScheduleId] = useState(null);
  const [showBulkDeleteModal, setShowBulkDeleteModal] = useState(false);
  const [isDeletingSchedule, setIsDeletingSchedule] = useState(false);
  const [selectedSchedules, setSelectedSchedules] = useState([]);

  const [leaves, setLeaves] = useState([]);
  const [leavesLoading, setLeavesLoading] = useState(false);
  const [isAddingLeave, setIsAddingLeave] = useState(false);
  const [leaveForm, setLeaveForm] = useState({
    branch_id: "", start_date: "", end_date: "", reason: "", notify_patients: true, is_half_day: false
  });
  const [isSavingLeave, setIsSavingLeave] = useState(false);
  const [leaveError, setLeaveError] = useState("");
  const [deleteLeaveId, setDeleteLeaveId] = useState(null);
  const [isDeletingLeave, setIsDeletingLeave] = useState(false);

  const fileInputRef = useRef(null);

  useEffect(() => {
    let isMounted = true;
    fetchDoctors(false).then(c => { if (c && isMounted) fetchDoctors(true); });
    fetchBranches(false).then(c => { if (c && isMounted) fetchBranches(true); });
    return () => { isMounted = false; };
  }, []);

  // Handle keyboard shortcuts for delete modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setDeleteScheduleId(null);
        setDeleteLeaveId(null);
      } else if (e.key === "Enter") {
        if (deleteScheduleId && !isDeletingSchedule) {
          e.preventDefault();
          handleDeleteSchedule(deleteScheduleId);
        } else if (deleteLeaveId && !isDeletingLeave) {
          e.preventDefault();
          handleDeleteLeave(deleteLeaveId);
        }
      }
    };

    if (deleteScheduleId || deleteLeaveId) {
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [deleteScheduleId, isDeletingSchedule, deleteLeaveId, isDeletingLeave, selectedDoctorId]);

  useEffect(() => {
    let isMounted = true;
    if (selectedDoctorId) {
      fetchDoctorData(selectedDoctorId, false).then(allFromCache => {
        if (allFromCache && isMounted) fetchDoctorData(selectedDoctorId, true);
      });
      setIsAddingSlot(false);
    } else {
      setProfile(null);
      setSchedules([]);
    }
    return () => { isMounted = false; };
  }, [selectedDoctorId]);

  useEffect(() => {
    if (profile) {
      setProfileForm({
        registration_number: profile.registration_number || "",
        specialization: profile.specialization || "",
        qualification: profile.qualification || "",
        default_consultation_fee: profile.default_consultation_fee || "",
        signature_url: profile.signature_url || ""
      });
    } else {
      setProfileForm({ registration_number: "", specialization: "", qualification: "", default_consultation_fee: "", signature_url: "" });
    }
  }, [profile]);

  const fetchDoctors = async (skipCache = false) => {
    if (!skipCache) setDoctorsLoading(true);
    try {
      const res = await apiFetch("/staff?role=DOCTOR&is_active=true", { skipCache });
      const data = await res.json();
      if (data.success) {
        setDoctors(data.data || []);
        if (data.data?.length > 0 && !selectedDoctorId) {
          setSelectedDoctorId(data.data[0].id);
        }
      }
      if (!skipCache && res.fromCache) {
        setDoctorsLoading(false);
      }
      return res.fromCache;
    } catch (err) {
      console.error("Failed to fetch doctors:", err);
      return false;
    } finally {
      setDoctorsLoading(false);
    }
  };

  const fetchBranches = async (skipCache = false) => {
    try {
      const res = await apiFetch("/branches", { skipCache });
      const data = await res.json();
      if (data.success) {
        setBranches(data.data || []);
        if (data.data?.length > 0) {
          setScheduleForm(prev => ({ ...prev, branch_id: data.data[0].id }));
          setLeaveForm(prev => ({ ...prev, branch_id: data.data[0].id }));
        }
      }
      return res.fromCache;
    } catch (err) {
      console.error("Failed to fetch branches:", err);
      return false;
    }
  };

  const fetchDoctorData = async (doctorId, skipCache = false) => {
    if (!skipCache) {
      setProfileLoading(true);
      setSchedulesLoading(true);
      setLeavesLoading(true);
    }
    setProfileError("");
    setProfileSuccess("");

    const loadProfile = async () => {
      try {
        const pRes = await apiFetch(`/doctors/${doctorId}/profile`, { skipCache });
        const pData = await pRes.json();
        setProfile(pData.success ? pData.data : null);
        return pRes.fromCache;
      } catch (err) {
        setProfile(null);
        return false;
      } finally {
        if (!skipCache) setProfileLoading(false);
      }
    };

    const loadSchedules = async () => {
      try {
        const sRes = await apiFetch(`/doctors/${doctorId}/schedules`, { skipCache });
        const sData = await sRes.json();
        if (sData.success) setSchedules(sData.data || []);
        return sRes.fromCache;
      } catch (err) {
        console.error("Failed to fetch schedules", err);
        return false;
      } finally {
        if (!skipCache) setSchedulesLoading(false);
      }
    };

    const loadLeaves = async () => {
      try {
        const lRes = await apiFetch(`/doctors/${doctorId}/leaves`, { skipCache });
        const lData = await lRes.json();
        if (lData.success) setLeaves(lData.data || []);
        return lRes.fromCache;
      } catch (err) {
        console.error("Failed to fetch leaves", err);
        return false;
      } finally {
        if (!skipCache) setLeavesLoading(false);
      }
    };

    const results = await Promise.all([loadProfile(), loadSchedules(), loadLeaves()]);
    return results.every(res => res);
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setIsSavingProfile(true);
    setProfileError("");
    setProfileSuccess("");
    try {
      const method = profile ? "PUT" : "POST";
      const payload = { ...profileForm, default_consultation_fee: Number(profileForm.default_consultation_fee) };
      const res = await apiFetch(`/doctors/${selectedDoctorId}/profile`, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        setProfile(data.data || payload);
        setProfileSuccess("Profile updated successfully!");
        setTimeout(() => setProfileSuccess(""), 3000);
      } else {
        setProfileError(data.message || "Failed to save profile.");
      }
    } catch (err) {
      setProfileError("An error occurred while saving.");
    }
    setIsSavingProfile(false);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setProfileError("Signature image size must be less than 4MB (due to server limits).");
      return;
    }
    const formData = new FormData();
    formData.append("file", file);
    try {
      const res = await apiFetch(`/upload/file`, {
        method: "POST",
        body: formData
      });
      const data = await res.json();
      if (data.success && data.data?.url) {
        setProfileForm(prev => ({ ...prev, signature_url: data.data.url }));
      } else {
        setProfileError(data.message || "File upload failed.");
      }
    } catch (err) {
      setProfileError("An error occurred during file upload.");
    }
  };

  const getAdjustedTime = (start, end) => {
    let [sh, sm] = start.split(":").map(Number);
    let [eh, em] = end.split(":").map(Number);

    if (eh < sh && eh <= 12) {
      eh += 12;
    }

    return {
      start_time: `${sh.toString().padStart(2, '0')}:${sm.toString().padStart(2, '0')}`,
      end_time: `${eh.toString().padStart(2, '0')}:${em.toString().padStart(2, '0')}`,
      isValid: sh * 60 + sm < eh * 60 + em
    };
  };

  const formatTo12HourNoSuffix = (timeStr) => {
    if (!timeStr) return "";
    let [h, m] = timeStr.split(":");
    let hInt = parseInt(h, 10);
    if (hInt === 0) hInt = 12;
    else if (hInt > 12) hInt -= 12;
    return `${hInt.toString().padStart(2, '0')}:${m}`;
  };

  const handleAddSchedule = async (e) => {
    e.preventDefault();
    if (scheduleForm.day_of_week.length === 0) {
      setScheduleError("Please select at least one day.");
      return;
    }

    const morning = getAdjustedTime(scheduleForm.morning_start_time, scheduleForm.morning_end_time);
    const evening = getAdjustedTime(scheduleForm.evening_start_time, scheduleForm.evening_end_time);

    if (!morning.isValid && !evening.isValid) {
      setScheduleError("Please set valid morning and/or evening hours (start must be before end).");
      return;
    }

    setIsSavingSchedule(true);
    setScheduleError("");
    try {
      const basePayload = {
        branch_id: scheduleForm.branch_id,
        day_of_week: scheduleForm.day_of_week,
        is_available: scheduleForm.is_available,
      };

      const requests = [];
      if (morning.isValid) {
        requests.push(
          apiFetch(`/doctors/${selectedDoctorId}/schedules`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ...basePayload,
              start_time: morning.start_time,
              end_time: morning.end_time,
              shift: "MORNING",
            }),
          })
        );
      }
      if (evening.isValid) {
        requests.push(
          apiFetch(`/doctors/${selectedDoctorId}/schedules`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ...basePayload,
              start_time: evening.start_time,
              end_time: evening.end_time,
              shift: "EVENING",
            }),
          })
        );
      }

      const results = await Promise.all(requests);
      const failed = [];
      for (const res of results) {
        const data = await res.json();
        if (!res.ok || !data.success) {
          failed.push(data.message || "Failed to add schedule.");
        }
      }

      if (failed.length === 0) {
        setIsAddingSlot(false);
        await fetchDoctorData(selectedDoctorId, true);
      } else {
        setScheduleError(failed.join(" "));
      }
    } catch (err) {
      setScheduleError("An error occurred while saving schedule.");
    }
    setIsSavingSchedule(false);
  };

  const handleDeleteSchedule = async (scheduleId) => {
    setIsDeletingSchedule(true);
    try {
      const res = await apiFetch(`/doctors/${selectedDoctorId}/schedules/${scheduleId}`, {
        method: "DELETE"
      });
      const data = await res.json();
      if (data.success || res.ok) {
        setSchedules(prev => prev.filter(s => s.id !== scheduleId));
        setDeleteScheduleId(null);
      } else {
        alert(data.message || "Failed to delete schedule.");
      }
    } catch (err) {
      console.error("Failed to delete schedule", err);
      alert("An error occurred while deleting schedule.");
    }
    setIsDeletingSchedule(false);
  };

  const handleBulkDeleteSchedules = async () => {
    if (selectedSchedules.length === 0) return;
    setIsDeletingSchedule(true);
    try {
      const deletePromises = selectedSchedules.map(scheduleId =>
        apiFetch(`/doctors/${selectedDoctorId}/schedules/${scheduleId}`, { method: "DELETE" })
      );
      await Promise.all(deletePromises);
      setSchedules(prev => prev.filter(s => !selectedSchedules.includes(s.id)));
      setSelectedSchedules([]);
    } catch (err) {
      console.error("Failed to delete some schedules", err);
      alert("Failed to delete some schedules.");
    }
    setShowBulkDeleteModal(false);
    setIsDeletingSchedule(false);
  };

  const toggleSelectSchedule = (id) => {
    setSelectedSchedules(prev =>
      prev.includes(id) ? prev.filter(sId => sId !== id) : [...prev, id]
    );
  };

  const toggleSelectAllShift = (shiftSchedules) => {
    const shiftIds = shiftSchedules.map(s => s.id);
    const allSelected = shiftIds.length > 0 && shiftIds.every(id => selectedSchedules.includes(id));
    if (allSelected) {
      setSelectedSchedules(prev => prev.filter(id => !shiftIds.includes(id)));
    } else {
      setSelectedSchedules(prev => Array.from(new Set([...prev, ...shiftIds])));
    }
  };

  const handleAddLeave = async (e) => {
    e.preventDefault();
    if (!leaveForm.start_date || !leaveForm.end_date || !leaveForm.branch_id) {
      setLeaveError("Start Date, End Date, and Branch are required.");
      return;
    }
    const start = new Date(leaveForm.start_date);
    const end = new Date(leaveForm.end_date);
    if (end < start) {
      setLeaveError("End date must be after or same as start date.");
      return;
    }
    setIsSavingLeave(true);
    setLeaveError("");
    try {
      const payload = {
        branch_id: leaveForm.branch_id,
        start_date: leaveForm.start_date,
        end_date: leaveForm.end_date,
        is_half_day: leaveForm.is_half_day,
        total_days: calculateTotalDays(),
        reason: leaveForm.reason || "",
        notify_patients: leaveForm.notify_patients
      };

      const res = await apiFetch(`/doctors/${selectedDoctorId}/leaves`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setIsAddingLeave(false);
        setLeaveForm({ branch_id: leaveForm.branch_id || branches[0]?.id || "", start_date: "", end_date: "", reason: "", notify_patients: true, is_half_day: false });
        await fetchDoctorData(selectedDoctorId, true);
      } else {
        setLeaveError(data.message || "Failed to add leave.");
      }
    } catch (err) {
      setLeaveError("An error occurred while saving leave.");
    }
    setIsSavingLeave(false);
  };

  const handleDeleteLeave = async (leaveId) => {
    setIsDeletingLeave(true);
    try {
      const res = await apiFetch(`/doctors/${selectedDoctorId}/leaves/${leaveId}`, {
        method: "DELETE"
      });
      const data = await res.json();
      if (data.success || res.ok) {
        setLeaves(prev => prev.filter(l => l.id !== leaveId));
        setDeleteLeaveId(null);
      } else {
        alert(data.message || "Failed to cancel leave.");
      }
    } catch (err) {
      console.error("Failed to delete leave", err);
      alert("An error occurred while deleting the leave.");
    } finally {
      setIsDeletingLeave(false);
    }
  };

  const doctorOptions = doctors.map(doc => ({

    value: doc.id,
    label: `Dr. ${doc.first_name} ${doc.last_name}`
  }));

  const ALL_DAYS = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"];
  const WEEKDAYS = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY"];
  const WEEKENDS = ["SATURDAY", "SUNDAY"];

  const toggleDay = (day) => {
    setScheduleForm(prev => {
      const days = prev.day_of_week.includes(day)
        ? prev.day_of_week.filter(d => d !== day)
        : [...prev.day_of_week, day];
      return { ...prev, day_of_week: days };
    });
  };

  const selectedDoctor = doctors.find(d => d.id === selectedDoctorId);
  const initials = selectedDoctor ? `${selectedDoctor.first_name?.[0] || ''}${selectedDoctor.last_name?.[0] || ''}` : 'D';

  const calculateTotalDays = () => {
    if (!leaveForm.start_date || !leaveForm.end_date) return 0;

    const start = new Date(leaveForm.start_date);
    const end = new Date(leaveForm.end_date);
    if (end < start) return 0;
    const diffTime = Math.abs(end - start);
    let diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    if (leaveForm.is_half_day) {
      diffDays -= 0.5;
    }
    return diffDays;
  };

  const morningSchedules = schedules
    .filter(s => s.shift === "MORNING")
    .sort((a, b) => dayOrder[a.day_of_week] - dayOrder[b.day_of_week]);

  const eveningSchedules = schedules
    .filter(s => s.shift === "EVENING")
    .sort((a, b) => dayOrder[a.day_of_week] - dayOrder[b.day_of_week]);

  return (
    <div className="space-y-6 pb-8">
      <div className="mb-6 flex flex-col xl:flex-row items-start xl:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Doctor Settings</h1>
            <p className="mt-0.5 text-sm text-slate-500">Manage doctor profiles, consultation fees, and weekly working schedules.</p>
          </div>
        </div>
        <div className="w-full xl:w-72 mt-2 xl:mt-0">
          <CustomSelect
            value={selectedDoctorId}
            onChange={setSelectedDoctorId}
            options={doctorOptions}
            icon={Stethoscope}
            placeholder={doctors.length ? "Switch Doctor" : "No doctors found"}
          />
        </div>
      </div>

      <div className="space-y-6">

        {/* Top Card */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col xl:flex-row items-start xl:items-center justify-between gap-6 shadow-sm relative overflow-hidden">
          <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-600"></div>
          <div className="flex items-center gap-4 pl-2">
            <div className="h-14 w-14 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-lg font-bold border border-blue-100 shrink-0">
              {initials}
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-lg font-bold text-slate-900">Dr. {selectedDoctor?.first_name || ''} {selectedDoctor?.last_name || ''}</h2>
                <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-600 text-[11px] font-bold border border-blue-100 tracking-wide">
                  {profile?.specialization || "General Practitioner"}
                </span>
              </div>
              <p className="text-sm text-slate-500 mt-1">{selectedDoctor?.email || ''}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-3 px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl">
              <div className="h-9 w-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-blue-500 shadow-sm">
                <Calendar className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Schedules</p>
                <p className="text-sm font-bold text-slate-900">{schedules.length} Active</p>
              </div>
            </div>
            <div className="flex items-center gap-3 px-4 py-2.5 bg-emerald-50/50 border border-emerald-100 rounded-xl">
              <div className="h-9 w-9 rounded-lg bg-white border border-emerald-200 flex items-center justify-center text-emerald-500 shadow-sm">
                <span className="font-bold text-lg">₹</span>
              </div>
              <div>
                <p className="text-[10px] font-bold text-emerald-700/70 uppercase tracking-wider">Consulting Fee</p>
                <p className="text-sm font-bold text-emerald-700">₹{profile?.default_consultation_fee || 0}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('profile')}
            className={`px-5 py-2.5 rounded-lg text-sm font-bold flex items-center gap-2 transition-all ${activeTab === 'profile' ? 'bg-white text-blue-600 shadow-sm border border-slate-200' : 'text-slate-500 hover:bg-slate-200/50 hover:text-slate-700'}`}
          >
            <User className="h-4 w-4" /> Profile Credentials
          </button>
          <button
            onClick={() => setActiveTab('schedules')}
            className={`px-5 py-2.5 rounded-lg text-sm font-bold flex items-center gap-2 transition-all ${activeTab === 'schedules' ? 'bg-white text-blue-600 shadow-sm border border-slate-200' : 'text-slate-500 hover:bg-slate-200/50 hover:text-slate-700'}`}
          >
            <Calendar className="h-4 w-4" /> Weekly Schedules
          </button>
          <button
            onClick={() => setActiveTab('leaves')}
            className={`px-5 py-2.5 rounded-lg text-sm font-bold flex items-center gap-2 transition-all ${activeTab === 'leaves' ? 'bg-white text-blue-600 shadow-sm border border-slate-200' : 'text-slate-500 hover:bg-slate-200/50 hover:text-slate-700'}`}
          >
            <Umbrella className="h-4 w-4" /> Leaves & Vacations
          </button>
        </div>

        {/* Tab Content */}
        <div className="animate-fade-in-up">
          {activeTab === 'profile' ? (
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm">
              <div className="p-5 border-b border-slate-100 flex items-center gap-3 bg-slate-50/50 rounded-t-xl">
                <div className="h-8 w-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100 shadow-sm">
                  <FileText className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">Medical Credentials & Profile</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Provide official details used for booking cards and prescription printouts.</p>
                </div>
              </div>

              <form onSubmit={handleProfileSubmit}>
                <div className="p-6 space-y-8">
                  {profileError && <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">{profileError}</div>}
                  {profileSuccess && <div className="p-3 bg-emerald-50 text-emerald-600 text-sm font-medium rounded-lg border border-emerald-100 flex items-center gap-2"><Check className="h-4 w-4" /> {profileSuccess}</div>}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-6">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">Registration / License Number <span className="text-red-500">*</span></label>
                      <div className="relative">
                        <div className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-6 bg-slate-100 border border-slate-200 rounded flex items-center justify-center">
                          <Shield className="h-3 w-3 text-slate-400" />
                        </div>
                        <input
                          type="text" required
                          className="w-full pl-11 pr-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-white font-medium text-slate-900"
                          placeholder="e.g. DENT-12345"
                          value={profileForm.registration_number}
                          onChange={e => setProfileForm({ ...profileForm, registration_number: e.target.value })}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">Default Consultation Fee (₹)</label>
                      <div className="relative">
                        <div className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-6 bg-slate-100 border border-slate-200 rounded flex items-center justify-center">
                          <span className="text-xs font-bold text-slate-500">₹</span>
                        </div>
                        <input
                          type="number" required min="0"
                          className="w-full pl-11 pr-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-white font-medium text-slate-900"
                          placeholder="e.g. 500"
                          value={profileForm.default_consultation_fee}
                          onChange={e => setProfileForm({ ...profileForm, default_consultation_fee: e.target.value })}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">Medical Specialization</label>
                      <div className="relative">
                        <div className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-6 bg-slate-100 border border-slate-200 rounded flex items-center justify-center">
                          <Stethoscope className="h-3 w-3 text-slate-400" />
                        </div>
                        <input
                          type="text"
                          className="w-full pl-11 pr-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-white font-medium text-slate-900"
                          placeholder="e.g. Orthodontist, Periodontist"
                          value={profileForm.specialization}
                          onChange={e => setProfileForm({ ...profileForm, specialization: e.target.value })}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">Qualifications</label>
                      <div className="relative">
                        <div className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-6 bg-slate-100 border border-slate-200 rounded flex items-center justify-center">
                          <FileText className="h-3 w-3 text-slate-400" />
                        </div>
                        <input
                          type="text" required
                          className="w-full pl-11 pr-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-white font-medium text-slate-900"
                          placeholder="e.g. BDS, MDS (Orthodontics)"
                          value={profileForm.qualification}
                          onChange={e => setProfileForm({ ...profileForm, qualification: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-50/50 border border-slate-200 rounded-xl p-6">
                    <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">Digital Signature Image</label>
                    <p className="text-xs text-slate-500 mb-4">This signature will be appended to digital prescriptions and diagnostic logs. Supports JPEG, PNG (Max 50MB).</p>

                    <div
                      className="border-2 border-dashed border-slate-200 rounded-xl p-8 flex flex-col items-center justify-center bg-white cursor-pointer hover:bg-slate-50 hover:border-blue-300 transition-colors"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileUpload} />
                      {profileForm.signature_url ? (
                        <img src={profileForm.signature_url} className="h-24 object-contain" alt="Signature preview" />
                      ) : (
                        <>
                          <div className="h-10 w-10 bg-blue-50 rounded-full flex items-center justify-center mb-3">
                            <UploadCloud className="h-5 w-5 text-blue-600" />
                          </div>
                          <p className="text-sm font-bold text-slate-900">Click to upload or drag doctor signature file</p>
                          <p className="text-xs text-slate-400 mt-1">PNG or JPG - Max 4MB (transparent background suggested)</p>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="p-5 border-t border-slate-100 bg-slate-50/50 rounded-b-xl flex justify-end">
                  <button
                    type="submit" disabled={isSavingProfile}
                    className="px-6 py-2.5 bg-blue-600 text-white font-bold text-sm rounded-lg hover:bg-blue-700 transition-colors shadow-sm flex items-center gap-2 disabled:opacity-70"
                  >
                    {isSavingProfile ? "Saving..." : <><Save className="h-4 w-4" /> Save Doctor Profile</>}
                  </button>
                </div>
              </form>
            </div>
          ) : activeTab === 'schedules' ? (
            <div className="space-y-4">
              <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col xl:flex-row items-start xl:items-center justify-between shadow-sm gap-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 shrink-0 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100 shadow-sm">
                    <Clock className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">Consultation Weekly Hours</h3>
                    <p className="text-xs text-slate-500 mt-0.5">Configure morning and evening shifts for each clinic branch location.</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 w-full xl:w-auto">
                  <button
                    onClick={() => setIsAddingSlot(true)}
                    className="px-4 py-2 bg-blue-600 text-white text-sm font-bold rounded-lg hover:bg-blue-700 transition-colors shadow-sm flex items-center gap-2"
                  >
                    <Plus className="h-4 w-4" /> Add Hours
                  </button>
                  {/* <button className="px-4 py-2 bg-white border border-slate-200 text-slate-700 text-sm font-bold rounded-lg hover:bg-slate-50 transition-colors shadow-sm flex items-center gap-2">
                      <ChevronsUpDown className="h-4 w-4 text-blue-600" /> Bulk Update / Upsert
                    </button> */}
                </div>
              </div>

              {isAddingSlot && (
                <div className="bg-white border border-slate-200 rounded-xl shadow-md animate-fade-in-up">
                  <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50 rounded-t-xl">
                    <h3 className="font-bold text-blue-900 flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-blue-600" /> Add Availability Hours
                    </h3>
                    <button onClick={() => setIsAddingSlot(false)} className="p-1 hover:bg-slate-200 rounded-md text-slate-500 transition-colors">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="p-6 space-y-6">
                    {scheduleError && <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">{scheduleError}</div>}

                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">Select Clinic Location</label>
                      <CustomSelect
                        value={scheduleForm.branch_id}
                        onChange={(val) => setScheduleForm({ ...scheduleForm, branch_id: val })}
                        options={branches.map(b => ({ value: b.id, label: b.name }))}
                        icon={MapPin}
                        placeholder="Select Branch"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider">Select Days <span className="text-red-500">*</span></label>
                        <div className="flex items-center gap-3 text-xs font-bold text-blue-600">
                          <button onClick={() => setScheduleForm({ ...scheduleForm, day_of_week: WEEKDAYS })} className="hover:underline">Weekdays</button>
                          <span className="text-slate-300">•</span>
                          <button onClick={() => setScheduleForm({ ...scheduleForm, day_of_week: WEEKENDS })} className="hover:underline">Weekends</button>
                          <span className="text-slate-300">•</span>
                          <button onClick={() => setScheduleForm({ ...scheduleForm, day_of_week: ALL_DAYS })} className="hover:underline">All Days</button>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        {ALL_DAYS.map(day => {
                          const isSelected = scheduleForm.day_of_week.includes(day);
                          return (
                            <button
                              key={day}
                              onClick={() => toggleDay(day)}
                              className={`h-10 w-10 rounded-full font-bold text-sm border flex items-center justify-center transition-all ${isSelected ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/20 transform scale-105' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
                            >
                              {day.charAt(0)}
                            </button>
                          )
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">Morning Start Time</label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-[#b0bac8] z-10">
                            <Clock size={17} strokeWidth={2} />
                          </div>
                          <ClockTimePicker
                            value={scheduleForm.morning_start_time}
                            onChange={(val) => setScheduleForm({ ...scheduleForm, morning_start_time: val })}
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">Morning End Time</label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-[#b0bac8] z-10">
                            <Clock size={17} strokeWidth={2} />
                          </div>
                          <ClockTimePicker
                            value={scheduleForm.morning_end_time}
                            onChange={(val) => setScheduleForm({ ...scheduleForm, morning_end_time: val })}
                            align="right"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">Evening Start Time</label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-[#b0bac8] z-10">
                            <Clock size={17} strokeWidth={2} />
                          </div>
                          <ClockTimePicker
                            value={scheduleForm.evening_start_time}
                            onChange={(val) => setScheduleForm({ ...scheduleForm, evening_start_time: val })}
                            defaultPeriod="PM"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">Evening End Time</label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-[#b0bac8] z-10">
                            <Clock size={17} strokeWidth={2} />
                          </div>
                          <ClockTimePicker
                            value={scheduleForm.evening_end_time}
                            onChange={(val) => setScheduleForm({ ...scheduleForm, evening_end_time: val })}
                            align="right"
                            defaultPeriod="PM"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-5 flex items-center justify-between">
                      <div>
                        <p className="text-sm font-bold text-slate-900">Consulting Status</p>
                        <p className="text-xs text-slate-500 mt-0.5">Schedules set to unavailable block appointment bookings for selected times.</p>
                      </div>
                      <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-100 text-emerald-700 rounded-full text-[11px] font-bold border border-emerald-200 tracking-wide uppercase">
                        <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></div> Available (Active)
                      </div>
                    </div>

                  </div>
                  <div className="p-5 border-t border-slate-100 bg-slate-50/50 flex justify-end gap-3 rounded-b-xl">
                    <button onClick={() => setIsAddingSlot(false)} className="px-5 py-2.5 border border-slate-200 bg-white text-slate-700 font-bold text-sm rounded-lg hover:bg-slate-50 shadow-sm transition-colors">Cancel</button>
                    <button onClick={handleAddSchedule} disabled={isSavingSchedule} className="px-5 py-2.5 bg-blue-600 text-white font-bold text-sm rounded-lg hover:bg-blue-700 flex items-center gap-2 shadow-sm transition-colors disabled:opacity-70">
                      <Check className="h-4 w-4" /> {isSavingSchedule ? "Saving..." : "Save Availability"}
                    </button>
                  </div>
                </div>
              )}

              {/* Schedules List without Table */}
              <div>
                {schedules.length > 0 ? (
                  <div className="flex flex-col gap-4">
                    {selectedSchedules.length > 0 && (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-red-50/80 border border-red-200 px-5 py-4 rounded-xl shadow-sm mb-2 animate-in fade-in duration-300 gap-4">
                        <div className="flex items-center gap-4">
                          <div className="h-10 w-10 rounded-full bg-red-100 flex items-center justify-center text-red-600 shrink-0">
                            <Trash2 className="h-5 w-5" />
                          </div>
                          <div>
                            <h4 className="font-bold text-red-900 text-sm sm:text-base">{selectedSchedules.length} schedules selected</h4>
                            <p className="text-xs text-red-700 mt-0.5 font-medium">Ready to be removed from the doctor's availability.</p>
                          </div>
                        </div>
                        <button
                          onClick={() => setShowBulkDeleteModal(true)}
                          disabled={isDeletingSchedule}
                          className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-bold rounded-lg shadow-sm disabled:opacity-70 flex items-center justify-center gap-2 transition-colors shrink-0"
                        >
                          <Trash2 className="h-4 w-4" /> {isDeletingSchedule ? "Deleting..." : "Confirm Deletion"}
                        </button>
                      </div>
                    )}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {/* Morning Shift Box */}
                      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col">
                        <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
                          <div className="flex items-center gap-3">
                            <input
                              type="checkbox"
                              className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                              checked={morningSchedules.length > 0 && morningSchedules.every(s => selectedSchedules.includes(s.id))}
                              onChange={() => toggleSelectAllShift(morningSchedules)}
                            />
                            <h4 className="font-bold text-slate-900">Morning Shift</h4>
                          </div>
                          <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-xs font-bold border border-slate-200">
                            {morningSchedules.length} {morningSchedules.length === 1 ? "slot" : "slots"}
                          </span>
                        </div>

                        <div className="flex flex-col gap-3">
                          {morningSchedules.length > 0 ? (
                            morningSchedules.map(sch => (
                              <div key={sch.id} className="bg-slate-50/50 border border-slate-200 rounded-xl p-4 flex items-center justify-between hover:border-blue-300 transition-colors shadow-sm group">
                                <div className="flex items-center gap-4">
                                  <input
                                    type="checkbox"
                                    className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                                    checked={selectedSchedules.includes(sch.id)}
                                    onChange={() => toggleSelectSchedule(sch.id)}
                                  />
                                  <div className="h-12 w-12 rounded-lg bg-blue-50 border border-blue-100 text-blue-600 flex flex-col items-center justify-center shrink-0">
                                    <span className="text-[11px] font-bold uppercase tracking-wider">{sch.day_of_week.substring(0, 3)}</span>
                                  </div>
                                  <div>
                                    <p className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                                      <Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" /> {formatTo12HourNoSuffix(sch.start_time)} - {formatTo12HourNoSuffix(sch.end_time)}
                                    </p>
                                  </div>
                                </div>
                                <button onClick={() => setDeleteScheduleId(sch.id)} className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors opacity-0 xl:opacity-0 group-hover:opacity-100">
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            ))
                          ) : (
                            <div className="py-8 bg-slate-50/50 border border-slate-200 border-dashed rounded-xl flex items-center justify-center text-slate-400 text-sm font-medium">
                              No Morning Shift
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Evening Shift Box */}
                      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col">
                        <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
                          <div className="flex items-center gap-3">
                            <input
                              type="checkbox"
                              className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                              checked={eveningSchedules.length > 0 && eveningSchedules.every(s => selectedSchedules.includes(s.id))}
                              onChange={() => toggleSelectAllShift(eveningSchedules)}
                            />
                            <h4 className="font-bold text-slate-900">Evening Shift</h4>
                          </div>
                          <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-xs font-bold border border-slate-200">
                            {eveningSchedules.length} {eveningSchedules.length === 1 ? "slot" : "slots"}
                          </span>
                        </div>

                        <div className="flex flex-col gap-3">
                          {eveningSchedules.length > 0 ? (
                            eveningSchedules.map(sch => (
                              <div key={sch.id} className="bg-slate-50/50 border border-slate-200 rounded-xl p-4 flex items-center justify-between hover:border-blue-300 transition-colors shadow-sm group">
                                <div className="flex items-center gap-4">
                                  <input
                                    type="checkbox"
                                    className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                                    checked={selectedSchedules.includes(sch.id)}
                                    onChange={() => toggleSelectSchedule(sch.id)}
                                  />
                                  <div className="h-12 w-12 rounded-lg bg-blue-50 border border-blue-100 text-blue-600 flex flex-col items-center justify-center shrink-0">
                                    <span className="text-[11px] font-bold uppercase tracking-wider">{sch.day_of_week.substring(0, 3)}</span>
                                  </div>
                                  <div>
                                    <p className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                                      <Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" /> {formatTo12HourNoSuffix(sch.start_time)} - {formatTo12HourNoSuffix(sch.end_time)}
                                    </p>
                                  </div>
                                </div>
                                <button onClick={() => setDeleteScheduleId(sch.id)} className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors opacity-0 xl:opacity-0 group-hover:opacity-100">
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            ))
                          ) : (
                            <div className="py-8 bg-slate-50/50 border border-slate-200 border-dashed rounded-xl flex items-center justify-center text-slate-400 text-sm font-medium">
                              No Evening Shift
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-slate-50/50 border border-slate-200 rounded-xl p-12 flex flex-col items-center justify-center text-center mt-4">
                    <div className="h-16 w-16 rounded-full bg-white border border-slate-200 flex items-center justify-center mb-4 shadow-sm">
                      <Clock className="h-8 w-8 text-slate-300" />
                    </div>
                    <h3 className="font-bold text-slate-900 text-lg">No Weekly Hours Set</h3>
                    <p className="text-sm text-slate-500 mt-1 max-w-sm">This doctor has not defined any scheduling slots yet. Click "Add Hours" to create availability.</p>
                  </div>
                )}
              </div>
            </div>
          ) : activeTab === 'leaves' ? (
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm">
              <div className="p-5 border-b border-slate-100 flex flex-col xl:flex-row items-start xl:items-center justify-between gap-4 bg-slate-50/50 rounded-t-xl">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center border border-orange-100 shadow-sm">
                    <Umbrella className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">Leaves & Vacations</h3>
                    <p className="text-xs text-slate-500 mt-0.5">Manage doctor time off. Appointments cannot be booked on leave dates.</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    if (!leaveForm.branch_id && branches.length > 0) {
                      setLeaveForm(prev => ({ ...prev, branch_id: branches[0].id }));
                    }
                    setIsAddingLeave(true);
                  }}
                  className="px-4 py-2 bg-blue-600 text-white text-sm font-bold rounded-lg hover:bg-blue-700 transition-colors shadow-sm flex items-center gap-2"
                >
                  <Plus className="h-4 w-4" /> Add Leave
                </button>
              </div>

              {isAddingLeave && (
                <div className="bg-white border-b border-slate-200 shadow-sm animate-fade-in-up">
                  <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                    <h3 className="font-bold text-blue-900 flex items-center gap-2">
                      <Umbrella className="h-4 w-4 text-blue-600" /> Add Doctor Leave
                    </h3>
                    <button onClick={() => setIsAddingLeave(false)} className="p-1 hover:bg-slate-200 rounded-md text-slate-500 transition-colors">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <form onSubmit={handleAddLeave}>
                    <div className="p-6 space-y-6">
                      {leaveError && <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">{leaveError}</div>}

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">Leave Start Date <span className="text-red-500">*</span></label>
                          <WheelDatePicker
                            date={leaveForm.start_date}
                            setDate={val => setLeaveForm({ ...leaveForm, start_date: val })}
                            placeholder="Select Date"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">Leave End Date <span className="text-red-500">*</span></label>
                          <WheelDatePicker
                            date={leaveForm.end_date}
                            setDate={val => setLeaveForm({ ...leaveForm, end_date: val })}
                            placeholder="Select Date"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">Total Days</label>
                          <input
                            type="text"
                            readOnly
                            className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm bg-slate-50 font-medium text-slate-900 cursor-not-allowed"
                            value={`${calculateTotalDays()} ${calculateTotalDays() === 1 ? 'Day' : 'Days'}`}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">Branch <span className="text-red-500">*</span></label>
                          <CustomSelect
                            value={leaveForm.branch_id}
                            onChange={val => setLeaveForm({ ...leaveForm, branch_id: val })}
                            options={branches.map(b => ({ value: b.id, label: b.name }))}
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">Reason</label>
                          <input
                            type="text"
                            placeholder="e.g. Vacation, Sick Leave"
                            className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white font-medium text-slate-900"
                            value={leaveForm.reason}
                            onChange={e => setLeaveForm({ ...leaveForm, reason: e.target.value })}
                          />
                        </div>
                      </div>

                      <div className="flex flex-col gap-3 mt-6">
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            id="is_half_day"
                            checked={leaveForm.is_half_day}
                            onChange={e => setLeaveForm({ ...leaveForm, is_half_day: e.target.checked })}
                            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                          />
                          <label htmlFor="is_half_day" className="text-sm font-medium text-slate-700 cursor-pointer">
                            Half Day
                          </label>
                        </div>
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            id="notify_patients"
                            checked={leaveForm.notify_patients}
                            onChange={e => setLeaveForm({ ...leaveForm, notify_patients: e.target.checked })}
                            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                          />
                          <label htmlFor="notify_patients" className="text-sm font-medium text-slate-700 cursor-pointer">
                            Notify affected patients
                          </label>
                        </div>
                      </div>
                    </div>
                    <div className="p-5 border-t border-slate-100 bg-slate-50/50 flex justify-end gap-3">
                      <button type="button" onClick={() => setIsAddingLeave(false)} className="px-5 py-2.5 border border-slate-200 bg-white text-slate-700 font-bold text-sm rounded-lg hover:bg-slate-50 shadow-sm transition-colors">Cancel</button>
                      <button type="submit" disabled={isSavingLeave} className="px-5 py-2.5 bg-blue-600 text-white font-bold text-sm rounded-lg hover:bg-blue-700 flex items-center gap-2 shadow-sm transition-colors disabled:opacity-70">
                        <Check className="h-4 w-4" /> {isSavingLeave ? "Saving..." : "Add Leave"}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              <div className="p-6">
                {leavesLoading && leaves.length === 0 ? (
                  <div className="flex items-center justify-center h-32">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  </div>
                ) : leaves.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {leaves.map(leave => (
                      <div key={leave.id} className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col hover:border-blue-300 transition-colors shadow-sm group">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-lg bg-orange-50 border border-orange-100 text-orange-600 flex items-center justify-center">
                              <Calendar className="h-5 w-5" />
                            </div>
                            <div>
                              <p className="text-sm font-bold text-slate-900">
                                {leave.start_date && leave.end_date && leave.start_date !== leave.end_date
                                  ? `${new Date(leave.start_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${new Date(leave.end_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
                                  : new Date(leave.start_date || leave.leave_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                                }
                              </p>
                              <div className="flex items-center gap-2 mt-0.5">
                                <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">{branches.find(b => b.id === leave.branch_id)?.name || 'Branch'}</p>
                                {leave.total_days && (
                                  <span className="text-[10px] font-bold bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                                    {leave.total_days} {leave.total_days === 1 ? 'Day' : 'Days'}
                                  </span>
                                )}
                                {leave.is_half_day && (
                                  <span className="text-[10px] font-bold bg-orange-100 text-orange-700 px-1.5 py-0.5 rounded">Half Day</span>
                                )}
                              </div>
                            </div>
                          </div>
                          <button onClick={() => setDeleteLeaveId(leave.id)} className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <div className="bg-slate-50 rounded-lg p-3 text-sm text-slate-600 flex-1 border border-slate-100">
                          {leave.reason || "No reason provided"}
                        </div>
                        {leave.notify_patients && (
                          <div className="mt-3 flex items-center gap-1.5 text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded w-fit">
                            <Check className="h-3.5 w-3.5" /> Patients will be notified
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-slate-50/50 border border-slate-200 rounded-xl p-12 flex flex-col items-center justify-center text-center mt-4">
                    <div className="h-16 w-16 rounded-full bg-white border border-slate-200 flex items-center justify-center mb-4 shadow-sm">
                      <Umbrella className="h-8 w-8 text-slate-300" />
                    </div>
                    <h3 className="font-bold text-slate-900 text-lg">No Leaves Scheduled</h3>
                    <p className="text-sm text-slate-500 mt-1 max-w-sm">This doctor has no upcoming leaves or vacations scheduled. Click "Add Leave" to block their calendar.</p>
                  </div>
                )}
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {deleteScheduleId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6">
              <h3 className="font-bold text-slate-900 text-[22px] mb-2 leading-tight">Delete Schedule Slot?</h3>
              <p className="text-[15px] text-slate-500 leading-relaxed">
                Are you sure you want to delete this slot? This action cannot be undone.
              </p>
            </div>
            <div className="p-5 border-t border-slate-50 bg-white flex justify-end gap-3">
              <button
                disabled={isDeletingSchedule}
                onClick={() => setDeleteScheduleId(null)}
                className="px-6 py-2.5 border border-slate-200 bg-white text-slate-700 font-bold text-[15px] rounded-xl hover:bg-slate-50 transition-colors shadow-sm disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                autoFocus
                disabled={isDeletingSchedule}
                onClick={() => handleDeleteSchedule(deleteScheduleId)}
                className="px-6 py-2.5 bg-[#e60000] text-white font-bold text-[15px] rounded-xl hover:bg-red-700 transition-colors shadow-sm border border-transparent disabled:opacity-70 flex items-center justify-center min-w-[120px]"
              >
                {isDeletingSchedule ? "Deleting..." : "Delete Slot"}
              </button>
            </div>
          </div>
        </div>
      )}

      {showBulkDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6">
              <h3 className="font-bold text-slate-900 text-[22px] mb-2 leading-tight">Delete Selected Schedules?</h3>
              <p className="text-[15px] text-slate-500 leading-relaxed">
                Are you sure you want to delete the selected schedules? This action cannot be undone.
              </p>
            </div>
            <div className="p-4 bg-slate-50 flex items-center justify-end gap-3 rounded-b-2xl">
              <button
                disabled={isDeletingSchedule}
                onClick={() => setShowBulkDeleteModal(false)}
                className="px-6 py-2.5 border border-slate-200 bg-white text-slate-700 font-bold text-[15px] rounded-xl hover:bg-slate-50 transition-colors shadow-sm disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                disabled={isDeletingSchedule}
                onClick={handleBulkDeleteSchedules}
                className="px-6 py-2.5 bg-[#e60000] text-white font-bold text-[15px] rounded-xl hover:bg-red-700 transition-colors shadow-sm border border-transparent disabled:opacity-70 flex items-center justify-center min-w-[120px]"
              >
                {isDeletingSchedule ? "Deleting..." : "Delete All"}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteLeaveId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6">
              <h3 className="font-bold text-slate-900 text-[22px] mb-2 leading-tight">Cancel Doctor Leave?</h3>
              <p className="text-[15px] text-slate-500 leading-relaxed">
                Are you sure you want to cancel this leave? This action cannot be undone.
              </p>
            </div>
            <div className="p-5 border-t border-slate-50 bg-white flex justify-end gap-3">
              <button
                disabled={isDeletingLeave}
                onClick={() => setDeleteLeaveId(null)}
                className="px-6 py-2.5 border border-slate-200 bg-white text-slate-700 font-bold text-[15px] rounded-xl hover:bg-slate-50 transition-colors shadow-sm disabled:opacity-50"
              >
                Keep Leave
              </button>
              <button
                autoFocus
                disabled={isDeletingLeave}
                onClick={() => handleDeleteLeave(deleteLeaveId)}
                className="px-6 py-2.5 bg-[#e60000] text-white font-bold text-[15px] rounded-xl hover:bg-red-700 transition-colors shadow-sm border border-transparent disabled:opacity-70 flex items-center justify-center min-w-[120px]"
              >
                {isDeletingLeave ? "Canceling..." : "Cancel Leave"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}