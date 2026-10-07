"use client";

import React from "react";
import {
  Clock,
  CheckCircle2,
  HeartPulse,
  TrendingUp,
  Mail,
  Phone,
  Globe,
  MapPin
} from "lucide-react";

export const BROCHURE_PAGE1_TRANSLATIONS = {
  en: {
    tagline: "Smart Dental Practice Management",
    badge: "Live in Production",
    headline: (
      <>
        Run Your
        <br />
        Dental Practice
        <br />
        Smarter.
      </>
    ),
    description:
      "Appointments, patients, treatments, billing, staff and reports everything in one easy-to-use platform.",
    features: [
      { label: "Save Time", icon: Clock },
      { label: "Stay Organized", icon: CheckCircle2 },
      { label: "Improve Patient Care", icon: HeartPulse },
      { label: "Grow Your Practice", icon: TrendingUp },
    ],
    preparedFor: "Prepared for",
  },
  gu: {
    tagline: "સ્માર્ટ ડેન્ટલ પ્રેક્ટિસ મેનેજમેન્ટ",
    badge: "લાઈવ ઇન પ્રોડક્શન",
    headline: (
      <>
        તમારી ડેન્ટલ
        <br />
        પ્રેક્ટિસને બનાવો
        <br />
        વધુ સ્માર્ટ.
      </>
    ),
    description:
      "એપોઇન્ટમેન્ટ્સ, દર્દીઓ, સારવાર, બિલિંગ, સ્ટાફ અને રિપોર્ટ્સ  બધું જ એક સરળ પ્લેટફોર્મ પર.",
    features: [
      { label: "સમય બચાવો", icon: Clock },
      { label: "વ્યવસ્થિત રહો", icon: CheckCircle2 },
      { label: "દર્દી સંભાળમાં સુધારો", icon: HeartPulse },
      { label: "પ્રેક્ટિસનો વિકાસ કરો", icon: TrendingUp },
    ],
    preparedFor: "ખાસ તૈયાર કરેલ",
  },
  hi: {
    tagline: "स्मार्ट डेंटल प्रैक्टिस मैनेजमेंट",
    badge: "लाइव इन प्रोडक्शन",
    headline: (
      <>
        अपनी डेंटल
        <br />
        प्रैक्टिस को बनाएं
        <br />
        और भी स्मार्ट।
      </>
    ),
    description:
      "अपॉइंटमेंट्स, मरीज़, उपचार, बिलिंग, स्टाफ और रिपोर्ट्स सब कुछ एक आसान प्लेटफॉर्म पर।",
    features: [
      { label: "समय बचाएं", icon: Clock },
      { label: "व्यवस्थित रहें", icon: CheckCircle2 },
      { label: "मरीज़ों की बेहतर देखभाल", icon: HeartPulse },
      { label: "अपनी प्रैक्टिस बढ़ाएं", icon: TrendingUp },
    ],
    preparedFor: "के लिए तैयार",
  },
  mr: {
    tagline: "स्मार्ट डेंटल प्रॅक्टिस मॅनेजमेंट",
    badge: "लाइव्ह इन प्रोडक्शन",
    headline: (
      <>
        तुमची डेंटल
        <br />
        प्रॅक्टिस चालवा
        <br />
        अधिक स्मार्टपणे.
      </>
    ),
    description:
      "अपॉइंटमेंट्स, रुग्ण, उपचार, बिलिंग, कर्मचारी आणि रिपोर्ट्स  सर्व काही एकाच सोप्या प्लॅटफॉर्मवर.",
    features: [
      { label: "वेळ वाचवा", icon: Clock },
      { label: "सुव्यवस्थित रहा", icon: CheckCircle2 },
      { label: "रुग्ण सेवेत सुधारणा", icon: HeartPulse },
      { label: "तुमची प्रॅक्टिस वाढवा", icon: TrendingUp },
    ],
    preparedFor: "यांच्यासाठी तयार",
  },
  bn: {
    tagline: "স্মার্ট ডেন্টাল প্র্যাকটিস ম্যানেজমেন্ট",
    badge: "লাইভ ইন প্রোডাকশন",
    headline: (
      <>
        আপনার ডেন্টাল
        <br />
        প্র্যাকটিস পরিচালনা করুন
        <br />
        আরও স্মার্টভাবে।
      </>
    ),
    description:
      "অ্যাপয়েন্টমেন্ট, রোগী, চিকিৎসা, বিলিং, স্টাফ এবং রিপোর্ট  সবকিছু এক সহজ প্ল্যাটফর্মে।",
    features: [
      { label: "সময় বাঁচান", icon: Clock },
      { label: "সুসংগঠিত থাকুন", icon: CheckCircle2 },
      { label: "রোগীর সেবার মান বাড়ান", icon: HeartPulse },
      { label: "আপনার প্র্যাকটিস বৃদ্ধি করুন", icon: TrendingUp },
    ],
    preparedFor: "প্রস্তুতকৃত",
  },
  ta: {
    tagline: "ஸ்மார்ட் பல் மருத்துவ மேலாண்மை",
    badge: "நேரலை பயன்பாட்டில்",
    headline: (
      <>
        உங்கள் பல்
        <br />
        மருத்துவத்தை நடத்துங்கள்
        <br />
        சிறந்த முறையில்.
      </>
    ),
    description:
      "முன்பதிவுகள், நோயாளிகள், சிகிச்சைகள், பில்லிங், ஊழியர்கள் மற்றும் அறிக்கைகள்  அனைத்தும் ஒரே தளத்தில்.",
    features: [
      { label: "நேரத்தை சேமிக்கவும்", icon: Clock },
      { label: "ஒழுங்கமைக்கப்பட்டிருங்கள்", icon: CheckCircle2 },
      { label: "நோயாளி பராமரிப்பை மேம்படுத்துங்கள்", icon: HeartPulse },
      { label: "உங்கள் மருத்துவத்தை வளர்க்கவும்", icon: TrendingUp },
    ],
    preparedFor: "தயாரிக்கப்பட்டது",
  },
  te: {
    tagline: "స్మార్ట్ డెంటల్ ప్రాక్టీస్ మేనేజ్‌మెంట్",
    badge: "లైవ్ ఇన్ ప్రొడక్షన్",
    headline: (
      <>
        మీ డెంటల్
        <br />
        ప్రాక్టీస్‌ను నిర్వహించండి
        <br />
        మరింత స్మార్ట్‌గా.
      </>
    ),
    description:
      "అపాయింట్‌మెంట్‌లు, రోగులు, చికిత్సలు, బిల్లింగ్, సిబ్బంది మరియు నివేదికలు  అన్నీ ఒకే ప్లాట్‌ఫామ్‌లో.",
    features: [
      { label: "సమయం ఆదా చేసుకోండి", icon: Clock },
      { label: "వ్యవస్థీకృతంగా ఉండండి", icon: CheckCircle2 },
      { label: "రోగి సంరక్షణను మెరుగుపరచండి", icon: HeartPulse },
      { label: "మీ ప్రాక్టీస్‌ను అభివృద్ధి చేయండి", icon: TrendingUp },
    ],
    preparedFor: "కోసం సిద్ధం చేయబడింది",
  },
  kn: {
    tagline: "ಸ್ಮಾರ್ಟ್ ದಂತ ಅಭ್ಯಾಸ ನಿರ್ವಹಣೆ",
    badge: "ಲೈವ್ ಇನ್ ಪ್ರೊಡಕ್ಷನ್",
    headline: (
      <>
        ನಿಮ್ಮ ದಂತ
        <br />
        ಅಭ್ಯಾಸವನ್ನು ನಿರ್ವಹಿಸಿ
        <br />
        ಹೆಚ್ಚು ಚುರುಕಾಗಿ.
      </>
    ),
    description:
      "ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್‌ಗಳು, ರೋಗಿಗಳು, ಚಿಕಿತ್ಸೆಗಳು, ಬಿಲ್ಲಿಂಗ್, ಸಿಬ್ಬಂದಿ ಮತ್ತು ವರದಿಗಳು  ಎಲ್ಲವೂ ಒಂದೇ ವೇದಿಕೆಯಲ್ಲಿ.",
    features: [
      { label: "ಸಮಯ ಉಳಿಸಿ", icon: Clock },
      { label: "ಸಂಘಟಿತವಾಗಿರಿ", icon: CheckCircle2 },
      { label: "ರೋಗಿಗಳ ಆರೈಕೆಯನ್ನು ಸುಧಾರಿಸಿ", icon: HeartPulse },
      { label: "ನಿಮ್ಮ ಅಭ್ಯಾಸವನ್ನು ಬೆಳೆಸಿಕೊಳ್ಳಿ", icon: TrendingUp },
    ],
    preparedFor: "ಸಿದ್ಧಪಡಿಸಲಾಗಿದೆ",
  },
};

export default function BrochurePageOne({ selectedLanguage = "en", formData = {} }) {
  const t = BROCHURE_PAGE1_TRANSLATIONS[selectedLanguage] || BROCHURE_PAGE1_TRANSLATIONS.en;

  const clinicName = formData.clinicName || formData.societyName || "Mama Smile Dental Clinic";
  const doctorName = formData.doctorName || "Dr. Parth Vaghela (BDS, MDS)";
  const cityPlace = formData.cityPlace || "Surat, Gujarat";
  const contactEmail = formData.contactEmail || "dentcare360.official@gmail.com";
  const contactPhone = formData.contactPhone || "+91 96248 91105";

  return (
    <div className="w-full flex justify-center py-6 print:py-0 print:m-0">
      {/* A4 Paper Container with Exact Matching Header Background */}
      <div
        id="brochure-page-1"
        className="print-page w-full max-w-[794px] min-h-[1123px] bg-[#f6f9fc] text-slate-900 rounded-none shadow-sm border border-slate-200/80 overflow-hidden relative flex flex-col justify-between p-8 sm:p-12 print:shadow-none print:border-none print:rounded-none print:p-10 print:max-w-none print:w-[210mm] print:h-[297mm] print:min-h-[297mm]"
      >
        {/* Subtle Ambient Background Orbs */}
        <div className="absolute top-[-5%] right-[-5%] w-[450px] h-[450px] bg-blue-400/10 rounded-full blur-[90px] pointer-events-none" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-cyan-400/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-full h-[260px] bg-gradient-to-t from-blue-600/10 to-transparent pointer-events-none" />

        {/* Top Header Row with DentCare360 Logo */}
        <div className="relative z-10 flex items-center justify-between pb-3 border-b border-slate-200/70">
          <div className="flex items-center gap-3.5">
            <div className="w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center shrink-0 -my-2">
              <img
                src="/main-page/logo.png"
                alt="DentCare360 Logo"
                className="w-full h-full object-contain scale-125"
              />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-2xl font-black tracking-tight text-blue-600">DentCare</span>
                <span className="text-2xl font-black tracking-tight text-slate-800">360</span>
              </div>
              <p className="text-xs font-semibold text-slate-500 tracking-wide">
                {t.tagline}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 border border-slate-200/80 text-[11px] font-bold text-slate-600 shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>Page 01 / 08</span>
            </div>
          </div>
        </div>

        {/* Hero Section & Main Copy */}
        <div className="relative z-10 my-auto grid grid-cols-12 gap-5 items-center flex-1 py-2">
          {/* Left Column: Headlines, Description, Feature Pills (6 Cols) */}
          <div className="col-span-6 space-y-4">
            {/* Live in Production Pill Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-cyan-700 text-xs font-bold shadow-xs">
              <span className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse" />
              {t.badge}
            </div>

            {/* Main Headline */}
            <h2 className="text-3xl sm:text-[34px] font-black text-slate-900 leading-[1.15] tracking-tight">
              {t.headline}
            </h2>

            {/* Paragraph Description */}
            <p className="text-xs sm:text-[13px] text-slate-600 font-medium leading-relaxed">
              {t.description}
            </p>

            {/* 4 Feature Items - Single Line and Vertical Stack */}
            <div className="flex flex-col gap-2 pt-1 max-w-[340px]">
              {t.features.map((feat, idx) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={idx}
                    className="flex items-center gap-3 px-3.5 py-2 rounded-xl bg-white/95 border border-slate-200/80 shadow-xs hover:border-blue-300 transition-colors w-full"
                  >
                    <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shrink-0 shadow-xs">
                      <Icon className="w-4 h-4 stroke-[2.5]" />
                    </div>
                    <span className="text-[13px] font-bold text-slate-900 whitespace-nowrap">
                      {feat.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Hero Doctor Image (6 Cols) */}
          <div className="col-span-6 relative flex items-end justify-center h-full">
            <div className="w-full relative flex items-end justify-center translate-y-3">
              <img
                src="/brochure/first_image.webp"
                alt="DentCare360 Doctor & Devices"
                className="w-full h-auto max-h-[480px] object-contain object-bottom drop-shadow-2xl scale-110 transform origin-bottom"
              />
            </div>
          </div>
        </div>

        {/* Bottom Section: "Prepared for" Personalised Card */}
        <div className="relative z-10 pt-2 flex flex-row items-end justify-between gap-6">
          {/* Personalised Clinic Card */}
          <div className="w-[360px] bg-white p-5 rounded-[26px] border border-slate-100 shadow-[0_12px_30px_rgba(0,0,0,0.06)] space-y-3">
            <div className="space-y-0.5">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest block">
                {t.preparedFor}
              </span>
              <h3 className="text-xl font-black text-slate-900 tracking-tight leading-tight">
                {clinicName}
              </h3>
              <p className="text-xs font-bold text-slate-500 flex items-center gap-1.5 pt-0.5">
                <MapPin size={13} className="text-slate-400 shrink-0" />
                {cityPlace}
              </p>
            </div>

            <div className="space-y-2 pt-2.5 border-t border-slate-100">
              <div className="flex items-center gap-3 text-xs font-semibold text-slate-700">
                <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100/60">
                  <Mail size={14} strokeWidth={2.2} />
                </div>
                <span className="truncate">{contactEmail}</span>
              </div>

              <div className="flex items-center gap-3 text-xs font-semibold text-slate-700">
                <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100/60">
                  <Phone size={14} strokeWidth={2.2} />
                </div>
                <span>{contactPhone}</span>
              </div>

              <div className="flex items-center gap-3 text-xs font-semibold text-slate-700">
                <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100/60">
                  <Globe size={14} strokeWidth={2.2} />
                </div>
                <span>dentcare360.in</span>
              </div>
            </div>
          </div>

          {/* Bottom Branding Badge */}
          <div className="flex flex-col items-end gap-1 pb-1 text-right">
            <span className="text-xs font-bold text-slate-400 tracking-wider uppercase">
              Powered by DentCare360
            </span>
            <span className="text-[11px] text-slate-500 font-medium">
              www.dentcare360.in
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
