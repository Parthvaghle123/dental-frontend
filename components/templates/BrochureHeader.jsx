"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Download, Sparkles, Smile, Building2, Phone, Mail, MapPin, User, Globe2, X, Loader2 } from "lucide-react";

export const LANGUAGES = [
  { id: "en", name: "English", sub: "English" },
  { id: "gu", name: "ગુજરાતી", sub: "Gujarati" },
  { id: "hi", name: "हिन्दी", sub: "Hindi" },
  { id: "mr", name: "मराठी", sub: "Marathi" },
  { id: "bn", name: "বাংলা", sub: "Bengali" },
  { id: "ta", name: "தமிழ்", sub: "Tamil" },
  { id: "te", name: "తెలుగు", sub: "Telugu" },
  { id: "kn", name: "ಕನ್ನಡ", sub: "Kannada" },
];

export const TRANSLATIONS = {
  en: {
    title: "Dental Brochure Builder",
    badge: "Multi-Language",
    subtitle: "Pick a language, personalise clinic details, download print-ready PDF",
    clinicNameLabel: "CLINIC / HOSPITAL NAME",
    clinicNamePlaceholder: "Mama Smile Dental Clinic",
    doctorNameLabel: "DOCTOR / SPECIALTY",
    doctorNamePlaceholder: "Dr. Parth Vaghela (BDS, MDS)",
    cityPlaceLabel: "CITY / LOCATION",
    cityPlacePlaceholder: "Surat, Gujarat",
    contactEmailLabel: "CONTACT EMAIL",
    contactEmailPlaceholder: "dentcare360.official@gmail.com",
    contactPhoneLabel: "PHONE / WHATSAPP",
    contactPhonePlaceholder: "+91 96248 91105",
    downloadButton: "Download PDF",
    helperText: (langName) => (
      <>
        Type your dental clinic details in the language you picked above — the brochure prints in{" "}
        <strong className="text-slate-800 font-semibold">{langName}</strong> for your dental practice. Clicking download automatically exports a high-resolution 8-page PDF.
      </>
    ),
  },
  gu: {
    title: "ડેન્ટલ બ્રોશર બિલ્ડર",
    badge: "બહુભાષી",
    subtitle: "ભાષા પસંદ કરો, ક્લિનિકની વિગતો કસ્ટમાઇઝ કરો, પ્રિન્ટ-રેડી PDF ડાઉનલોડ કરો",
    clinicNameLabel: "ક્લિનિક / હોસ્પિટલનું નામ",
    clinicNamePlaceholder: "મામા સ્માઇલ ડેન્ટલ ક્લિનિક",
    doctorNameLabel: "ડૉક્ટર / સ્પેશિયાલિટી",
    doctorNamePlaceholder: "ડૉ. પાર્થ વાઘેલા (BDS, MDS)",
    cityPlaceLabel: "શહેર / વિસ્તાર",
    cityPlacePlaceholder: "સુરત, ગુજરાત",
    contactEmailLabel: "સંપર્ક ઇમેઇલ",
    contactEmailPlaceholder: "dentcare360.official@gmail.com",
    contactPhoneLabel: "ફોન / વ્હોટ્સએપ",
    contactPhonePlaceholder: "+91 96248 91105",
    downloadButton: "PDF ડાઉનલોડ કરો",
    helperText: (langName) => (
      <>
        ઉપર પસંદ કરેલ ભાષામાં તમારા ડેન્ટલ ક્લિનિકની વિગતો લખો — આખું બ્રોશર તમારી ડેન્ટલ પ્રેક્ટિસ માટે માત્ર{" "}
        <strong className="text-slate-800 font-semibold">{langName}</strong> માં પ્રિન્ટ થશે. ડાઉનલોડ પર ક્લિક કરવાથી આપમેળે ૮ પેજની હાઇ-ડેફિનેશન PDF ડાઉનલોડ થશે.
      </>
    ),
  },
  hi: {
    title: "डेंटल ब्रोशर बिल्डर",
    badge: "बहुभाषी",
    subtitle: "भाषा चुनें, क्लिनिक विवरण अनुकूलित करें, प्रिंट-रेडी PDF डाउनलोड करें",
    clinicNameLabel: "क्लिनिक / अस्पताल का नाम",
    clinicNamePlaceholder: "मामा स्माइल डेंटल क्लिनिक",
    doctorNameLabel: "डॉक्टर / विशेषज्ञता",
    doctorNamePlaceholder: "डॉ. पार्थ वाघेला (BDS, MDS)",
    cityPlaceLabel: "शहर / स्थान",
    cityPlacePlaceholder: "सूरत, गुजरात",
    contactEmailLabel: "संपर्क ईमेल",
    contactEmailPlaceholder: "dentcare360.official@gmail.com",
    contactPhoneLabel: "फ़ोन / व्हाट्सएप",
    contactPhonePlaceholder: "+91 96248 91105",
    downloadButton: "PDF डाउनलोड करें",
    helperText: (langName) => (
      <>
        ऊपर चुनी गई भाषा में अपने डेंटल क्लिनिक का विवरण लिखें — पूरा ब्रोशर आपकी डेंटल प्रैक्टिस के लिए{" "}
        <strong className="text-slate-800 font-semibold">{langName}</strong> में प्रिंट होगा। डाउनलोड पर क्लिक करने पर सीधे 8 पृष्ठों की PDF डाउनलोड होगी।
      </>
    ),
  },
  mr: {
    title: "डेंटल ब्रोशर बिल्डर",
    badge: "बहुभाषिक",
    subtitle: "भाषा निवडा, क्लिनिक तपशील सानुकूलित करा, प्रिंट-तयार PDF डाउनलोड करा",
    clinicNameLabel: "क्लिनिक / हॉस्पिटलचे नाव",
    clinicNamePlaceholder: "मामा स्माइल डेंटल क्लिनिक",
    doctorNameLabel: "डॉक्टर / स्पेशॅलिटी",
    doctorNamePlaceholder: "डॉ. पार्थ वाघेला (BDS, MDS)",
    cityPlaceLabel: "शहर / ठिकाण",
    cityPlacePlaceholder: "सुरत, गुजरात",
    contactEmailLabel: "संपर्क ईमेल",
    contactEmailPlaceholder: "dentcare360.official@gmail.com",
    contactPhoneLabel: "फोन / व्हॉट्सॲप",
    contactPhonePlaceholder: "+91 96248 91105",
    downloadButton: "PDF डाउनलोड करा",
    helperText: (langName) => (
      <>
        वर निवडलेल्या भाषेत तुमच्या डेंटल क्लिनिकचा तपशील लिहा — संपूर्ण ब्रोशर तुमच्या डेंटल प्रॅक्टिससाठी{" "}
        <strong className="text-slate-800 font-semibold">{langName}</strong> मध्ये प्रिंट होईल. डाउनलोड वर क्लिक केल्यास ८ पानांची PDF थेट डाउनलोड होईल.
      </>
    ),
  },
  bn: {
    title: "ডেন্টাল ব্রোশিওর বিল্ডার",
    badge: "বহুভাষিক",
    subtitle: "ভাষা নির্বাচন করুন, ক্লিনিকের বিবরণ কাস্টমাইজ করুন, প্রিন্ট-রেডি PDF ডাউনলোড করুন",
    clinicNameLabel: "ক্লিনিক / হাসপাতালের নাম",
    clinicNamePlaceholder: "ডেন্টকেয়ার ডেন্টাল ক্লিনিক",
    doctorNameLabel: "ডাক্তার / বিশেষত্ব",
    doctorNamePlaceholder: "ডাঃ পার্থ বাঘেলা (BDS, MDS)",
    cityPlaceLabel: "শহর / অবস্থান",
    cityPlacePlaceholder: "আহমেদাবাদ, গুজরাট",
    contactEmailLabel: "যোগাযোগের ইমেল",
    contactEmailPlaceholder: "dentcare360.official@gmail.com",
    contactPhoneLabel: "ফোন / হোয়াটসঅ্যাপ",
    contactPhonePlaceholder: "+91 96248 91105",
    downloadButton: "PDF ডাউনলোড করুন",
    helperText: (langName) => (
      <>
        উপরে নির্বাচিত ভাষায় আপনার ডেন্টাল ক্লিনিকের বিবরণ লিখুন — পুরো ব্রোশিওরটি{" "}
        <strong className="text-slate-800 font-semibold">{langName}</strong> ভাষায় প্রিন্ট হবে। ডাউনলোডে ক্লিক করলে প্রিন্ট ডায়ালগ খুলবে;{" "}
        <strong className="text-slate-800 font-semibold">Save as PDF</strong> নির্বাচন করুন এবং মার্জিন{" "}
        <strong className="text-slate-800 font-semibold">None</strong> রাখুন।
      </>
    ),
  },
  ta: {
    title: "பல் மருத்துவ சிற்றேடு உருவாக்குநர்",
    badge: "பல மொழிகள்",
    subtitle: "மொழியைத் தேர்ந்தெடுத்து, கிளினிக் விவரங்களைத் தனிப்பயனாக்கி, PDF பதிவிறக்கவும்",
    clinicNameLabel: "கிளினிக் / மருத்துவமனை பெயர்",
    clinicNamePlaceholder: "டெண்ட்கேர் பல் மருத்துவமனை",
    doctorNameLabel: "மருத்துவர் / சிறப்புப் பிரிவு",
    doctorNamePlaceholder: "டாக்டர் பார்த்த வகேலா (BDS, MDS)",
    cityPlaceLabel: "நகரம் / இருப்பிடம்",
    cityPlacePlaceholder: "அகமதாபாத், குஜராத்",
    contactEmailLabel: "மின்னஞ்சல் முகவரி",
    contactEmailPlaceholder: "dentcare360.official@gmail.com",
    contactPhoneLabel: "தொலைபேசி / வாட்ஸ்அப்",
    contactPhonePlaceholder: "+91 96248 91105",
    downloadButton: "PDF பதிவிறக்கவும்",
    helperText: (langName) => (
      <>
        மேலே தேர்ந்தெடுத்த மொழியில் உங்கள் கிளினிக் விவரங்களை உள்ளிடவும் — முழு சிற்றேடும்{" "}
        <strong className="text-slate-800 font-semibold">{langName}</strong> மொழியில் அச்சிடப்படும். பதிவிறக்க பொத்தானை அழுத்தவும்;{" "}
        <strong className="text-slate-800 font-semibold">Save as PDF</strong> தேர்ந்தெடுத்து விளிம்புகளை{" "}
        <strong className="text-slate-800 font-semibold">None</strong> என அமைக்கவும்.
      </>
    ),
  },
  te: {
    title: "డెంటల్ బ్రోచర్ బిల్డర్",
    badge: "బహుళ భాషలు",
    subtitle: "భాషను ఎంచుకోండి, క్లినిక్ వివరాలను నమోదు చేయండి, ముద్రించదగిన PDF డౌన్‌లోడ్ చేయండి",
    clinicNameLabel: "క్లినిక్ / హాస్పిటల్ పేరు",
    clinicNamePlaceholder: "డెంట్‌కేర్ డెంటల్ క్లినిక్",
    doctorNameLabel: "వైద్యుడు / ప్రత్యేకత",
    doctorNamePlaceholder: "డా. పార్థ్ వాఘేలా (BDS, MDS)",
    cityPlaceLabel: "నగరం / ప్రదేశం",
    cityPlacePlaceholder: "అహ్మదాబాద్, గుజరాత్",
    contactEmailLabel: "సంప్రదింపు ఇమెయిల్",
    contactEmailPlaceholder: "dentcare360.official@gmail.com",
    contactPhoneLabel: "ఫోన్ / వాట్సాప్",
    contactPhonePlaceholder: "+91 96248 91105",
    downloadButton: "PDF డౌన్‌లోడ్ చేయండి",
    helperText: (langName) => (
      <>
        పైన ఎంచుకున్న భాషలో మీ డెంటల్ క్లినిక్ వివరాలను టైప్ చేయండి — మొత్తం బ్రోచర్ మీ డెంటల్ ప్రాక్టీస్ కోసం{" "}
        <strong className="text-slate-800 font-semibold">{langName}</strong> లో ముద్రించబడుతుంది. డౌన్‌లోడ్‌పై క్లిక్ చేసి{" "}
        <strong className="text-slate-800 font-semibold">Save as PDF</strong> ఎంచుకుని మార్జిన్‌లను{" "}
        <strong className="text-slate-800 font-semibold">None</strong> గా సెట్ చేయండి.
      </>
    ),
  },
  kn: {
    title: "ದಂತ ಕರಪತ್ರ ಬಿಲ್ಡರ್",
    badge: "ಬಹು ಭಾಷೆಗಳು",
    subtitle: "ಭಾಷೆಯನ್ನು ಆರಿಸಿ, ಕ್ಲಿನಿಕ್ ವಿವರಗಳನ್ನು ಕಸ್ಟಮೈಸ್ ಮಾಡಿ, ಮುದ್ರಣ-ಸಿದ್ಧ PDF ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ",
    clinicNameLabel: "ಕ್ಲಿನಿಕ್ / ಆಸ್ಪತ್ರೆಯ ಹೆಸರು",
    clinicNamePlaceholder: "ಡೆಂಟ್‌ಕೇರ್ ಡೆಂಟಲ್ ಕ್ಲಿನಿಕ್",
    doctorNameLabel: "ವೈದ್ಯರು / ತಜ್ಞತೆ",
    doctorNamePlaceholder: "ಡಾ. ಪಾರ್ಥ ವಾಘೇಲಾ (BDS, MDS)",
    cityPlaceLabel: "ನಗರ / ಸ್ಥಳ",
    cityPlacePlaceholder: "ಅಹಮದಾಬಾದ್, ಗುಜರಾತ್",
    contactEmailLabel: "ಸಂಪರ್ಕ ಇಮೇಲ್",
    contactEmailPlaceholder: "dentcare360.official@gmail.com",
    contactPhoneLabel: "ದೂರವಾಣಿ / ವಾಟ್ಸಾಪ್",
    contactPhonePlaceholder: "+91 96248 91105",
    downloadButton: "PDF ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ",
    helperText: (langName) => (
      <>
        ಮೇಲೆ ಆಯ್ಕೆಮಾಡಿದ ಭಾಷೆಯಲ್ಲಿ ನಿಮ್ಮ ದಂತ ಕ್ಲಿನಿಕ್ ವಿವರಗಳನ್ನು ಟೈಪ್ ಮಾಡಿ — ಸಂಪೂರ್ಣ ಕರಪತ್ರವು ನಿಮ್ಮ ದಂತ ಅಭ್ಯಾಸಕ್ಕಾಗಿ{" "}
        <strong className="text-slate-800 font-semibold">{langName}</strong> ನಲ್ಲಿ ಮುದ್ರಿಸಲ್ಪಡುತ್ತದೆ. ಡೌನ್‌ಲೋಡ್ ಕ್ಲಿಕ್ ಮಾಡಿ{" "}
        <strong className="text-slate-800 font-semibold">Save as PDF</strong> ಆಯ್ಕೆಮಾಡಿ ಮತ್ತು ಅಂಚುಗಳನ್ನು{" "}
        <strong className="text-slate-800 font-semibold">None</strong> ಗೆ ಹೊಂದಿಸಿ.
      </>
    ),
  },
};

export default function BrochureHeader({
  selectedLanguage,
  setSelectedLanguage,
  formData,
  setFormData,
  onDownload,
  isDownloading = false,
  downloadProgress = 0,
}) {
  const t = TRANSLATIONS[selectedLanguage] || TRANSLATIONS.en;
  const currentLang =
    LANGUAGES.find((l) => l.id === selectedLanguage) || LANGUAGES[0];

  const handleChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  return (
    <div className="w-full bg-[#f6f9fc] text-slate-900 rounded-2xl border border-slate-200/80 shadow-sm p-4 sm:p-6 mb-6 transition-all relative">
      {/* Top Right Close Button (Matching Login Page) */}
      <Link
        href="/"
        className="absolute top-4 right-4 sm:top-5 sm:right-5 z-20 flex h-9 w-9 md:h-10 md:w-10 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-400 shadow-xs transition-all hover:bg-slate-50 hover:text-slate-600 hover:shadow-md active:scale-95 cursor-pointer"
        aria-label="Close"
      >
        <X size={18} strokeWidth={2.5} />
      </Link>

      {/* Top row: Brand / Title + Animated Tab Selection like Patient Page */}
      <div className="flex flex-col 2xl:flex-row items-start 2xl:items-center justify-between gap-4 pb-5 border-b border-slate-200/80 pr-12 2xl:pr-14">
        {/* Left: DentCare360 Logo and Title */}
        <div className="flex items-center gap-3.5">
          <div className="w-14 h-14 flex items-center justify-center shrink-0 -my-1">
            <img
              src="/main-page/logo.png"
              alt="DentCare360 Logo"
              className="w-full h-full object-contain scale-125"
            />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-lg md:text-xl font-bold text-slate-900 tracking-tight">
                {t.title}
              </h1>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-700">
                <Globe2 size={12} /> {t.badge}
              </span>
            </div>
            <p className="text-xs md:text-sm text-slate-500 font-medium mt-0.5">
              {t.subtitle}
            </p>
          </div>
        </div>

        {/* Right: Language Selection with Patient Detail Page Tabs Colors & Animation */}
        <div className="w-full 2xl:w-auto overflow-x-auto pb-1 2xl:pb-0">
          <div className="inline-flex items-center gap-1.5 p-1.5 rounded-full bg-gray-50/80 border border-gray-200">
            {LANGUAGES.map((lang) => {
              const isSelected = selectedLanguage === lang.id;
              return (
                <button
                  key={lang.id}
                  type="button"
                  onClick={() => setSelectedLanguage(lang.id)}
                  className={`relative flex flex-col items-center justify-center px-4 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer shrink-0 border border-transparent ${
                    isSelected
                      ? "text-blue-600"
                      : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                  }`}
                >
                  {isSelected && (
                    <motion.div
                      layoutId="brochure-language-indicator"
                      className="absolute inset-0 rounded-full bg-white border border-blue-600 shadow-sm"
                      initial={false}
                      transition={{ type: "spring", stiffness: 500, damping: 35 }}
                    />
                  )}
                  <span className="relative z-10 flex flex-col items-center justify-center">
                    <span className="text-xs leading-tight font-bold">{lang.name}</span>
                    <span
                      className={`text-[10px] leading-tight ${
                        isSelected ? "text-blue-500 font-semibold" : "text-slate-400"
                      }`}
                    >
                      {lang.sub}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Middle section: Dental Form Inputs & Download Action (Spacious 2-Row Responsive Grid) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-5 items-end">
        {/* Dental Clinic Name */}
        <div className="flex flex-col">
          <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
            <Building2 size={13} className="text-slate-400" />
            {t.clinicNameLabel}
          </label>
          <input
            type="text"
            value={formData.clinicName || ""}
            onChange={(e) => handleChange("clinicName", e.target.value)}
            placeholder={t.clinicNamePlaceholder}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-800 placeholder-slate-400 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all shadow-xs"
          />
        </div>

        {/* Doctor Name / Specialty */}
        <div className="flex flex-col">
          <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
            <User size={13} className="text-slate-400" />
            {t.doctorNameLabel}
          </label>
          <input
            type="text"
            value={formData.doctorName || ""}
            onChange={(e) => handleChange("doctorName", e.target.value)}
            placeholder={t.doctorNamePlaceholder}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-800 placeholder-slate-400 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all shadow-xs"
          />
        </div>

        {/* City / Location */}
        <div className="flex flex-col">
          <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
            <MapPin size={13} className="text-slate-400" />
            {t.cityPlaceLabel}
          </label>
          <input
            type="text"
            value={formData.cityPlace || ""}
            onChange={(e) => handleChange("cityPlace", e.target.value)}
            placeholder={t.cityPlacePlaceholder}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-800 placeholder-slate-400 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all shadow-xs"
          />
        </div>

        {/* Contact Email */}
        <div className="flex flex-col">
          <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
            <Mail size={13} className="text-slate-400" />
            {t.contactEmailLabel}
          </label>
          <input
            type="email"
            value={formData.contactEmail || ""}
            onChange={(e) => handleChange("contactEmail", e.target.value)}
            placeholder={t.contactEmailPlaceholder}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-800 placeholder-slate-400 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all shadow-xs"
          />
        </div>

        {/* Contact Phone */}
        <div className="flex flex-col">
          <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
            <Phone size={13} className="text-slate-400" />
            {t.contactPhoneLabel}
          </label>
          <input
            type="text"
            value={formData.contactPhone || ""}
            onChange={(e) => handleChange("contactPhone", e.target.value)}
            placeholder={t.contactPhonePlaceholder}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-800 placeholder-slate-400 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all shadow-xs"
          />
        </div>

        {/* Prominent Download PDF Action Button */}
        <div className="flex flex-col justify-end">
          <button
            type="button"
            onClick={onDownload}
            disabled={isDownloading}
            className="w-full h-[42px] px-5 bg-blue-600 hover:bg-blue-700 active:scale-[0.98] disabled:opacity-80 disabled:cursor-not-allowed text-white font-bold rounded-xl shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30 transition-all duration-200 flex items-center justify-center gap-2 text-sm cursor-pointer"
          >
            {isDownloading ? (
              <>
                <Loader2 className="w-4 h-4 text-white animate-spin" />
                <span className="font-bold tracking-tight">
                  {downloadProgress > 0 ? `Generating Page ${downloadProgress}/8...` : "Generating PDF..."}
                </span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4 text-white stroke-[2.5]" />
                <span className="font-bold tracking-tight">
                  {t.downloadButton} · {currentLang.name}
                </span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Dental Helper text footer */}
      <div className="pt-4 mt-4 border-t border-slate-200/60">
        <p className="text-xs text-slate-500 leading-relaxed">
          {t.helperText(currentLang.name)}
        </p>
      </div>
    </div>
  );
}
