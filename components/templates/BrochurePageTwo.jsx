"use client";

import React from "react";
import {
  Layers,
  Monitor,
  TrendingUp,
  Users2,
  ShieldCheck,
  CheckCircle2,
  Sparkles
} from "lucide-react";

export const BROCHURE_PAGE2_TRANSLATIONS = {
  en: {
    tagline: "Smart Dental Practice Management",
    subheading: "Why DentCare360",
    headline: "Built for Modern Dental Practices",
    description:
      "A complete practice management system designed specifically for dental clinics, with everything you need to manage patients, treatments and growth.",
    cards: [
      {
        title: "All-in-One Platform",
        desc: "From appointments to invoices everything in one place.",
        icon: Layers,
      },
      {
        title: "Easy to Use",
        desc: "Clean and simple interface for doctors and staff.",
        icon: Monitor,
      },
      {
        title: "More Productive",
        desc: "Automate routine work and save time.",
        icon: TrendingUp,
      },
      {
        title: "Better Patient Experience",
        desc: "Keep patients informed and engaged.",
        icon: Users2,
      },
    ],
    stats: [
      { value: "15+", label: "Modules" },
      { value: "4", label: "User Roles" },
      { value: "1", label: "Central System" },
      { value: "100%", label: "Secure & Reliable" },
    ],
    bottomTagline: (
      <>
        <span className="block whitespace-nowrap">Designed for Clinics.</span>
        <span className="block whitespace-nowrap">Built for Dentists.</span>
      </>
    ),
  },
  gu: {
    tagline: "સ્માર્ટ ડેન્ટલ પ્રેક્ટિસ મેનેજમેન્ટ",
    subheading: "શા માટે DentCare360?",
    headline: "આધુનિક ડેન્ટલ ક્લિનિક્સ માટે ખાસ નિર્મિત",
    description:
      "ડેન્ટલ ક્લિનિક્સ માટે સંપૂર્ણ પ્રેક્ટિસ મેનેજમેન્ટ સિસ્ટમ, જેમાં દર્દીઓ, સારવાર અને ક્લિનિક ગ્રોથ માટેની તમામ સુવિધાઓ સામેલ છે.",
    cards: [
      {
        title: "ઓલ-ઇન-વન પ્લેટફોર્મ",
        desc: "એપોઇન્ટમેન્ટ્સથી લઈને ઇન્વૉઇસ સુધી બધું એક જ જગ્યાએ.",
        icon: Layers,
      },
      {
        title: "ઉપયોગમાં એકદમ સરળ",
        desc: "ડોક્ટર્સ અને સ્ટાફ માટે ક્લીન અને સરળ ઇન્ટરફેસ.",
        icon: Monitor,
      },
      {
        title: "વધુ ઉત્પાદકતા",
        desc: "રોજિંદા કામકાજને ઓટોમેટ કરી સમય બચાવો.",
        icon: TrendingUp,
      },
      {
        title: "શ્રેષ્ઠ દર્દી અનુભવ",
        desc: "દર્દીઓને માહિતગાર અને જોડાયેલા રાખો.",
        icon: Users2,
      },
    ],
    stats: [
      { value: "15+", label: "મોડ્યુલ્સ" },
      { value: "4", label: "યૂઝર રોલ્સ" },
      { value: "1", label: "સેન્ટ્રલ સિસ્ટમ" },
      { value: "100%", label: "સુરક્ષિત & વિશ્વસનીય" },
    ],
    bottomTagline: (
      <>
        <span className="block whitespace-nowrap">ક્લિનિક્સ માટે ડિઝાઇન કરેલ.</span>
        <span className="block whitespace-nowrap">ડેન્ટિસ્ટ્સ માટે ખાસ નિર્મિત.</span>
      </>
    ),
  },
  hi: {
    tagline: "स्मार्ट डेंटल प्रैक्टिस मैनेजमेंट",
    subheading: "DentCare360 ही क्यों?",
    headline: "आधुनिक डेंटल क्लिनिक्स के लिए निर्मित",
    description:
      "डेंटल क्लीनिकों के लिए विशेष रूप से डिज़ाइन किया गया एक संपूर्ण प्रैक्टिस मैनेजमेंट सिस्टम, जिसमें मरीज़, उपचार और क्लिनिक की प्रगति के लिए आवश्यक सब कुछ उपलब्ध है।",
    cards: [
      {
        title: "ऑल-इन-वन प्लेटफॉर्म",
        desc: "अपॉइंटमेंट से लेकर इनवॉइस तक सब कुछ एक ही जगह।",
        icon: Layers,
      },
      {
        title: "उपयोग में बेहद आसान",
        desc: "डॉक्टरों और कर्मचारियों के लिए सरल और स्पष्ट इंटरफ़ेस।",
        icon: Monitor,
      },
      {
        title: "अधिक उत्पादक",
        desc: "नियमित कार्यों को स्वचालित करें और समय बचाएं।",
        icon: TrendingUp,
      },
      {
        title: "बेहतर मरीज़ अनुभव",
        desc: "मरीज़ों को जागरूक और कनेक्टेड रखें।",
        icon: Users2,
      },
    ],
    stats: [
      { value: "15+", label: "मॉड्यूल्स" },
      { value: "4", label: "उपयोगकर्ता भूमिकाएं" },
      { value: "1", label: "केंद्रीय प्रणाली" },
      { value: "100%", label: "सुरक्षित और विश्वसनीय" },
    ],
    bottomTagline: (
      <>
        <span className="block whitespace-nowrap">क्लिनिक के लिए डिज़ाइन किया गया।</span>
        <span className="block whitespace-nowrap">डेंटिस्ट के लिए निर्मित।</span>
      </>
    ),
  },
  mr: {
    tagline: "स्मार्ट डेंटल प्रॅक्टिस मॅनेजमेंट",
    subheading: "DentCare360 का?",
    headline: "आधुनिक डेंटल प्रॅक्टिससाठी खास तयार",
    description:
      "डेंटल क्लिनिकसाठी डिझाइन केलेली संपूर्ण प्रॅक्टिस मॅनेजमेंट प्रणाली, ज्यामध्ये रुग्ण, उपचार आणि वाढीसाठी आवश्यक सर्व काही समाविष्ट आहे.",
    cards: [
      {
        title: "ऑल-इन-वन प्लॅटफॉर्म",
        desc: "अपॉइंटमेंटपासून ते इनव्हॉइसपर्यंत सर्व काही एकाच ठिकाणी.",
        icon: Layers,
      },
      {
        title: "वापरण्यास सोपे",
        desc: "डॉक्टर आणि कर्मचाऱ्यांसाठी सोपा आणि स्वच्छ इंटरफेस.",
        icon: Monitor,
      },
      {
        title: "अधिक उत्पादक",
        desc: "दैनंदिन कामे स्वयंचलित करा आणि वेळ वाचवा.",
        icon: TrendingUp,
      },
      {
        title: "उत्कृष्ट रुग्ण अनुभव",
        desc: "रुग्णांना माहितीपूर्ण आणि व्यस्त ठेवा.",
        icon: Users2,
      },
    ],
    stats: [
      { value: "15+", label: "मॉड्यूल्स" },
      { value: "4", label: "वापरकर्ता भूमिका" },
      { value: "1", label: "केंद्रीय प्रणाली" },
      { value: "100%", label: "सुरक्षित आणि विश्वासार्ह" },
    ],
    bottomTagline: (
      <>
        <span className="block whitespace-nowrap">क्लिनिक्ससाठी डिझाइन केलेले.</span>
        <span className="block whitespace-nowrap">डेंटिस्ट्ससाठी तयार केलेले.</span>
      </>
    ),
  },
  bn: {
    tagline: "স্মার্ট ডেন্টাল প্র্যাকটিস ম্যানেজমেন্ট",
    subheading: "কেন DentCare360?",
    headline: "আধুনিক ডেন্টাল ক্লিনিকের জন্য তৈরি",
    description:
      "ডেন্টাল ক্লিনিকের জন্য বিশেষভাবে ডিজাইন করা সম্পূর্ণ প্র্যাকটিস ম্যানেজমেন্ট সিস্টেম, যাতে রোগী, চিকিৎসা ও প্রবৃদ্ধি পরিচালনার সবকিছু রয়েছে।",
    cards: [
      {
        title: "অল-ইন-ওয়ান প্ল্যাটফর্ম",
        desc: "অ্যাপয়েন্টমেন্ট থেকে ইনভয়েস সবকিছু এক জায়গায়।",
        icon: Layers,
      },
      {
        title: "ব্যবহার করা সহজ",
        desc: "ডাক্তার ও কর্মীদের জন্য সহজ ও পরিচ্ছন্ন ইন্টারফেস।",
        icon: Monitor,
      },
      {
        title: "অধিক উৎপাদনশীল",
        desc: "দৈনন্দিন কাজ স্বয়ংক্রিয় করুন এবং সময় বাঁচান।",
        icon: TrendingUp,
      },
      {
        title: "উন্নত রোগীর অভিজ্ঞতা",
        desc: "রোগীদের তথ্য ও সেবার সাথে সংযুক্ত রাখুন।",
        icon: Users2,
      },
    ],
    stats: [
      { value: "15+", label: "মডিউল" },
      { value: "4", label: "ব্যবহারকারীর ভূমিকা" },
      { value: "1", label: "কেন্দ্রীয় ব্যবস্থা" },
      { value: "100%", label: "নিরাপদ ও নির্ভরযোগ্য" },
    ],
    bottomTagline: (
      <>
        <span className="block whitespace-nowrap">ক্লিনিকের জন্য তৈরি।</span>
        <span className="block whitespace-nowrap">ডেন্টিস্টদের জন্য নির্মিত।</span>
      </>
    ),
  },
  ta: {
    tagline: "ஸ்மார்ட் பல் மருத்துவ மேலாண்மை",
    subheading: "ஏன் DentCare360?",
    headline: "நவீன பல் மருத்துவ நடைமுறைகளுக்காக உருவாக்கப்பட்டது",
    description:
      "பல் மருத்துவ மனைகளுக்காக பிரத்யேகமாக வடிவமைக்கப்பட்ட முழுமையான மேலாண்மை தளம், நோயாளிகள், சிகிச்சைகள் மற்றும் வளர்ச்சியை எளிதாக நிர்வகிக்க உதவுகிறது.",
    cards: [
      {
        title: "அனைத்தும் ஒரே தளம்",
        desc: "முன்பதிவு முதல் விலைப்பட்டியல் வரை அனைத்தும் ஒரே இடத்தில்.",
        icon: Layers,
      },
      {
        title: "பயன்படுத்த எளிதானது",
        desc: "மருத்துவர்கள் மற்றும் ஊழியர்களுக்கான எளிய இடைமுகம்.",
        icon: Monitor,
      },
      {
        title: "அதிக உற்பத்தித்திறன்",
        desc: "வழக்கமான பணிகளை தானியக்கமாக்கி நேரத்தைச் சேமிக்கவும்.",
        icon: TrendingUp,
      },
      {
        title: "சிறந்த நோயாளி அனுபவம்",
        desc: "நோயாளிகளுக்கு தகவல் அளித்து ஈடுபாட்டுடன் வைத்திருங்கள்.",
        icon: Users2,
      },
    ],
    stats: [
      { value: "15+", label: "தொகுதிகள்" },
      { value: "4", label: "பயனர் பொறுப்புகள்" },
      { value: "1", label: "மைய அமைப்பு" },
      { value: "100%", label: "பாதுகாப்பானது" },
    ],
    bottomTagline: (
      <>
        <span className="block whitespace-nowrap">கிளினிக்குகளுக்காக வடிவமைக்கப்பட்டது.</span>
        <span className="block whitespace-nowrap">பல் மருத்துவர்களுக்காக உருவாக்கப்பட்டது.</span>
      </>
    ),
  },
  te: {
    tagline: "స్మార్ట్ డెంటల్ ప్రాక్టీస్ మేనేజ్‌మెంట్",
    subheading: "DentCare360 ఎందుకు?",
    headline: "ఆధునిక డెంటల్ ప్రాక్టీస్‌ల కోసం నిర్మించబడింది",
    description:
      "డెంటల్ క్లినిక్‌ల కోసం ప్రత్యేకంగా రూపొందించబడిన పూర్తి ప్రాక్టీస్ మేనేజ్‌మెంట్ సిస్టమ్, రోగులు, చికిత్సలు మరియు క్లినిక్ వృద్ధిని నిర్వహించడానికి అవసరమైనవన్నీ అందిస్తుంది.",
    cards: [
      {
        title: "ఆల్-ఇన్-వన్ ప్లాట్‌ఫామ్",
        desc: "అపాయింట్‌మెంట్ల నుండి ఇన్‌వాయిస్‌ల వరకు అన్నీ ఒకే చోట.",
        icon: Layers,
      },
      {
        title: "ఉపయోగించడం సులభం",
        desc: "వైద్యులు మరియు సిబ్బంది కోసం శుభ్రమైన మరియు సులభమైన ఇంటర్‌ఫేస్.",
        icon: Monitor,
      },
      {
        title: "మరింత ఉత్పాదకత",
        desc: "రోజువారీ పనులను ఆటోమేట్ చేసి సమయాన్ని ఆదా చేయండి.",
        icon: TrendingUp,
      },
      {
        title: "మెరుగైన రోగి అనుభవం",
        desc: "రోగులకు సమాచారం అందిస్తూ వారిని నిమగ్నం చేయండి.",
        icon: Users2,
      },
    ],
    stats: [
      { value: "15+", label: "మాడ్యూల్స్" },
      { value: "4", label: "యూజర్ రోల్స్" },
      { value: "1", label: "కేంద్ర వ్యవస్థ" },
      { value: "100%", label: "సురక్షితమైన & నమ్మదగిన" },
    ],
    bottomTagline: (
      <>
        <span className="block whitespace-nowrap">క్లినిక్‌ల కోసం రూపొందించబడింది.</span>
        <span className="block whitespace-nowrap">డెంటిస్టుల కోసం నిర్మించబడింది.</span>
      </>
    ),
  },
  kn: {
    tagline: "ಸ್ಮಾರ್ಟ್ ದಂತ ಅಭ್ಯಾಸ ನಿರ್ವಹಣೆ",
    subheading: "ಏಕೆ DentCare360?",
    headline: "ಆಧುನಿಕ ದಂತ ಅಭ್ಯಾಸಗಳಿಗಾಗಿ ನಿರ್ಮಿಸಲಾಗಿದೆ",
    description:
      "ದಂತ ಚಿಕಿತ್ಸಾಲಯಗಳಿಗಾಗಿ ನಿರ್ದಿಷ್ಟವಾಗಿ ವಿನ್ಯಾಸಗೊಳಿಸಲಾದ ಸಂಪೂರ್ಣ ಅಭ್ಯಾಸ ನಿರ್ವಹಣಾ ವ್ಯವಸ್ಥೆ, ರೋಗಿಗಳು, ಚಿಕಿತ್ಸೆಗಳು ಮತ್ತು ಬೆಳವಣಿಗೆಯನ್ನು ನಿರ್ವಹಿಸಲು ಅಗತ್ಯವಿರುವ ಎಲ್ಲವನ್ನೂ ಒದಗಿಸುತ್ತದೆ.",
    cards: [
      {
        title: "ಆಲ್-ಇನ್-ಒನ್ ಪ್ಲಾಟ್‌ಫಾರ್ಮ್",
        desc: "ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್‌ಗಳಿಂದ ಇನ್‌ವಾಯ್ಸ್‌ಗಳವರೆಗೆ ಎಲ್ಲವೂ ಒಂದೇ ಸ್ಥಳದಲ್ಲಿ.",
        icon: Layers,
      },
      {
        title: "ಬಳಸಲು ಸುಲಭ",
        desc: "ವೈದ್ಯರು ಮತ್ತು ಸಿಬ್ಬಂದಿಗಾಗಿ ಸರಳ ಇಂಟರ್ಫೇಸ್.",
        icon: Monitor,
      },
      {
        title: "ಹೆಚ್ಚು ಉತ್ಪಾದಕ",
        desc: "ದೈನಂದಿನ ಕೆಲಸವನ್ನು ಸ್ವಯಂಚಾಲಿತಗೊಳಿಸಿ ಮತ್ತು ಸಮಯವನ್ನು ಉಳಿಸಿ.",
        icon: TrendingUp,
      },
      {
        title: "ಉತ್ತಮ ರೋಗಿಯ ಅನುಭವ",
        desc: "ರೋಗಿಗಳನ್ನು ಮಾಹಿತಿಪೂರ್ಣವಾಗಿ ಮತ್ತು ತೊಡಗಿಸಿಕೊಳ್ಳಿ.",
        icon: Users2,
      },
    ],
    stats: [
      { value: "15+", label: "ಮಾಡ್ಯೂಲ್‌ಗಳು" },
      { value: "4", label: "ಬಳಕೆದಾರರ ಪಾತ್ರಗಳು" },
      { value: "1", label: "ಕೇಂದ್ರ ವ್ಯವಸ್ಥೆ" },
      { value: "100%", label: "ಸುರಕ್ಷಿತ ಮತ್ತು ವಿಶ್ವಾಸಾರ್ಹ" },
    ],
    bottomTagline: (
      <>
        <span className="block whitespace-nowrap">ಕ್ಲಿನಿಕ್‌ಗಳಿಗಾಗಿ ವಿನ್ಯಾಸಗೊಳಿಸಲಾಗಿದೆ.</span>
        <span className="block whitespace-nowrap">ದಂತವೈದ್ಯರಿಗಾಗಿ ನಿರ್ಮಿಸಲಾಗಿದೆ.</span>
      </>
    ),
  },
};

export default function BrochurePageTwo({ selectedLanguage = "en" }) {
  const t = BROCHURE_PAGE2_TRANSLATIONS[selectedLanguage] || BROCHURE_PAGE2_TRANSLATIONS.en;

  return (
    <div className="w-full flex justify-center py-6 print:py-0 print:m-0 print:break-before-page">
      {/* A4 Paper Container with Matching bg-[#f6f9fc] */}
      <div
        id="brochure-page-2"
        className="print-page w-full max-w-[794px] min-h-[1123px] bg-[#f6f9fc] text-slate-900 rounded-none shadow-sm border border-slate-200/80 overflow-hidden relative flex flex-col justify-between p-8 sm:p-12 print:shadow-none print:border-none print:rounded-none print:p-10 print:max-w-none print:w-[210mm] print:h-[297mm] print:min-h-[297mm]"
      >
        {/* Subtle Ambient Background Orbs */}
        <div className="absolute top-[-5%] left-[-5%] w-[450px] h-[450px] bg-blue-400/10 rounded-full blur-[90px] pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-cyan-400/10 rounded-full blur-[100px] pointer-events-none" />

        {/* Top Right Dental Background Artwork (second_1_image.webp) */}
        <div className="absolute top-0 right-0 w-[55%] max-w-[420px] h-[340px] pointer-events-none opacity-40 mix-blend-multiply overflow-hidden">
          <img
            src="/brochure/second_1_image.webp"
            alt="Dental Background Scene"
            className="w-full h-full object-cover object-left-bottom blur-[0.5px]"
          />
          <div className="absolute inset-0 bg-gradient-to-l from-transparent via-[#f6f9fc]/40 to-[#f6f9fc]" />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#f6f9fc]" />
        </div>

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
              <span>Page 02 / 08</span>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="relative z-10 mt-8 sm:mt-10 pt-2 flex-1 flex flex-col justify-between">
          {/* Top Section: Subheading + Headlines */}
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200/80 text-blue-600 text-xs font-extrabold tracking-wider uppercase shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
              {t.subheading}
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 leading-[1.18] tracking-tight max-w-[540px]">
              {t.headline}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed max-w-[560px]">
              {t.description}
            </p>
          </div>

          {/* 4 Feature Cards (2x2 Grid) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            {t.cards.map((card, idx) => {
              const Icon = card.icon;
              return (
                <div
                  key={idx}
                  className="bg-white p-5 sm:p-6 rounded-[24px] border border-slate-200/80 shadow-xs hover:border-blue-300 transition-all flex items-start gap-4"
                >
                  <div className="w-11 h-11 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-700 shrink-0 shadow-xs">
                    <Icon className="w-5 h-5 stroke-[2.2]" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-base font-extrabold text-slate-900 tracking-tight leading-snug">
                      {card.title}
                    </h3>
                    <p className="text-xs sm:text-sm font-medium text-slate-500 leading-relaxed">
                      {card.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Key Stats Metric Bar (Horizontal 4-Column Card) */}
          <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200/80 shadow-xs grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 text-center divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
            {t.stats.map((stat, idx) => (
              <div key={idx} className={`pt-2 sm:pt-0 ${idx > 0 ? "sm:pl-2" : ""}`}>
                <div className="text-2xl sm:text-3xl font-black text-blue-600 tracking-tight">
                  {stat.value}
                </div>
                <div className="text-[11px] sm:text-xs font-bold text-slate-700 mt-1 uppercase tracking-normal whitespace-nowrap">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom 3-Column Layout: Left (second_2_image), Center (Text), Right (second_1_image) */}
        <div className="relative z-10 mt-4 pt-1 grid grid-cols-12 items-end justify-between gap-1 min-h-[160px]">
          {/* Left: second_2_image */}
          <div className="col-span-3 relative flex items-end justify-start pb-1">
            <img
              src="/brochure/second_2_image.webp"
              alt="Dental Handpiece Tool"
              className="w-full max-w-[170px] sm:max-w-[190px] h-auto object-contain object-bottom drop-shadow-xl scale-100 sm:scale-110 transform origin-bottom-left"
            />
          </div>

          {/* Center Tagline - Positioned higher up */}
          <div className="col-span-6 text-center pb-8 sm:pb-10 flex flex-col items-center justify-center">
            <h3 className="text-xl sm:text-2xl lg:text-[25px] font-black text-blue-600 leading-snug tracking-tight">
              {t.bottomTagline}
            </h3>
          </div>

          {/* Right: second_1_image */}
          <div className="col-span-3 relative flex items-end justify-end pb-1">
            <img
              src="/brochure/second_1_image.webp"
              alt="Dental Tooth & Equipment"
              className="w-full max-w-[140px] sm:max-w-[160px] h-auto object-contain object-bottom drop-shadow-lg scale-95 sm:scale-100 transform origin-bottom-right"
            />
          </div>
        </div>

        {/* Bottom Footer URL */}
        <div className="relative z-10 text-center pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs font-semibold text-slate-500">
          <span>dentcare360.official@gmail.com</span>
          <span>dentcare360.in</span>
        </div>
      </div>
    </div>
  );
}
