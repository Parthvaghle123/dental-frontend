export const TEMPLATES_LIST = [
  {
    id: "royal_obsidian",
    name: "Royal Obsidian",
    category: "Luxury",
    badge: "Featured / Premium",
    tagline: "Ultra-luxury dark theme with gold metallic accents",
    previewImage: "/template/Luxry_1.png",
    accentColor: "#D4AF37",
    bgColor: "#0A0C10",
    description: "Designed for premium cosmetic and luxury dental practices. Features dark marble backgrounds, gold accents, interactive service cards, stats counter bar, and testimonial slider.",
    features: ["Dark Mode Luxury", "Gold Metallic Palette", "Stats Counter", "Gallery Grid", "Appointment Modal"]
  },
  {
    id: "apex_modern",
    name: "Apex Modern Care",
    category: "Modern",
    badge: "Popular",
    tagline: "Clean, high-tech blue & white clinical aesthetic",
    previewImage: "/templates/clinical_template.png",
    accentColor: "#2563EB",
    bgColor: "#F8FAFC",
    description: "Ideal for multi-specialty dental centers and modern clinics. Clean typography, bright layouts, quick appointment booking, and structured doctor profiles.",
    features: ["Clinical Blue Theme", "Fast Booking CTA", "Specialist Grid", "Insurance Partners"]
  },
  {
    id: "nordic_pure",
    name: "Nordic Pure Dental",
    category: "Minimal",
    badge: "Minimalist",
    tagline: "Minimalist Scandinavian design with serene emerald tones",
    previewImage: "/templates/nordic_template.png",
    accentColor: "#059669",
    bgColor: "#FAFAFA",
    description: "Focuses on calm, gentle dentistry and pediatric care. Minimal distractions, soothing pastel emerald accents, and elegant typography.",
    features: ["Calm Soft Palette", "Gentle Dentistry Focus", "Interactive Q&A", "Patient Reviews"]
  }
];

export const INITIAL_TEMPLATE_DATA = {
  royal_obsidian: {
    // Branding & Global
    clinicName: "YOUR LOGO",
    clinicSub: "DENTAL CLINIC",
    logoUrl: "/main-page/logo.png",
    primaryColor: "#D4AF37", // Gold
    secondaryColor: "#0A0C10", // Obsidian Dark
    cardBg: "#12151C",
    fontFamily: "Verdana, Geneva, Tahoma, sans-serif",
    phone: "+91 98765 43210",
    email: "info@yourclinic.com",
    address: "123, Smile Street, Surat, Gujarat 395001",
    workingHours: "Mon - Sat: 10:00 AM - 8:00 PM | Sunday: By Appointment",

    // Header
    navLinks: [
      { id: "home", label: "HOME" },
      { id: "about", label: "ABOUT US" },
      { id: "services", label: "SERVICES" },
      { id: "gallery", label: "GALLERY" },
      { id: "testimonials", label: "TESTIMONIALS" },
      { id: "contact", label: "CONTACT US" }
    ],
    ctaButtonText: "BOOK APPOINTMENT",

    // Hero Section
    heroEyebrow: "PREMIUM DENTAL CARE",
    heroTitle: "Experience Luxury Dental Care for a Perfect Smile",
    heroSubtitle: "We combine advanced technology, expert care and personalized treatment to give you a healthy, beautiful and confident smile.",
    heroPrimaryCta: "BOOK APPOINTMENT",
    heroSecondaryCta: "WATCH VIDEO",
    heroBannerImage: "/template/Luxry_1.png",

    // Hero Badges
    heroBadges: [
      { id: 1, title: "Advanced Technology", desc: "State-of-the-art equipment for precise treatment", icon: "Cpu" },
      { id: 2, title: "Expert Dentists", desc: "Highly experienced & certified professionals", icon: "Stethoscope" },
      { id: 3, title: "Personalized Care", desc: "Tailored treatment just for you", icon: "Heart" },
      { id: 4, title: "Safe & Hygienic", desc: "International standards of sterilization", icon: "Shield" }
    ],

    // Stats Section
    stats: [
      { id: 1, number: "15+", label: "Years of Experience" },
      { id: 2, number: "25K+", label: "Happy Patients" },
      { id: 3, number: "50K+", label: "Successful Treatments" },
      { id: 4, number: "4.9/5", label: "Patient Rating" }
    ],

    // About Section
    aboutEyebrow: "ABOUT US",
    aboutTitle: "Your Smile, Our Passion",
    aboutDescription: "We are committed to providing world-class dental care with a personal touch. Using the latest technology and a gentle approach, we create beautiful, healthy smiles that last a lifetime.",
    aboutImage: "/template/Luxry_2.png",
    aboutBadgeText: "10K+ Smiles Transformed",
    aboutFeatures: [
      { id: 1, title: "Modern Clinic", desc: "Comfortable & relaxing environment" },
      { id: 2, title: "Expert Care", desc: "Skilled dentists with advanced expertise" },
      { id: 3, title: "Affordable Pricing", desc: "Quality care at reasonable prices" },
      { id: 4, title: "Patient First", desc: "Your comfort & satisfaction is our priority" }
    ],

    // Services Section
    servicesEyebrow: "OUR SERVICES",
    servicesTitle: "Comprehensive Dental Solutions",
    services: [
      { id: 1, title: "General Dentistry", desc: "Complete care for your oral health", icon: "Activity" },
      { id: 2, title: "Cosmetic Dentistry", desc: "Enhance your smile with confidence", icon: "Sparkles" },
      { id: 3, title: "Dental Implants", desc: "Permanent solutions for missing teeth", icon: "Smile" },
      { id: 4, title: "Orthodontics", desc: "Braces & aligners for perfect alignment", icon: "Layers" },
      { id: 5, title: "Root Canal Treatment", desc: "Relief from pain & save your tooth", icon: "Shield" },
      { id: 6, title: "Teeth Whitening", desc: "Brighter, whiter and confident smile", icon: "Sparkles" }
    ],

    // Gallery Section
    galleryEyebrow: "GALLERY",
    galleryTitle: "Our Clinic",
    galleryImages: [
      { id: 1, url: "/template/Luxry_1.png", title: "Luxury Reception Desk" },
      { id: 2, url: "/template/Luxry_2.png", title: "Modern Operatory Chair" },
      { id: 3, url: "/template/Luxry_3.png", title: "Advanced X-Ray Diagnostics" },
      { id: 4, url: "/templates/luxury_template.jpg", title: "VIP Patient Lounge" },
      { id: 5, url: "/templates/clinical_template.png", title: "Sterilization Suite" }
    ],

    // Testimonials Section
    testimonialsEyebrow: "TESTIMONIALS",
    testimonialsTitle: "What Our Patients Say",
    testimonials: [
      { id: 1, name: "Neha Sharma", role: "Happy Patient", rating: 5, text: "The doctors are amazing and the staff is very friendly. My smile has never looked better. Highly recommended!" },
      { id: 2, name: "Rahul Mehta", role: "Happy Patient", rating: 5, text: "Excellent treatment and great experience. The clinic is modern, clean and very comfortable." },
      { id: 3, name: "Priya Patel", role: "Happy Patient", rating: 5, text: "I was nervous at first, but they made me feel so comfortable. Painless and perfect results!" },
      { id: 4, name: "Amit Desai", role: "Happy Patient", rating: 5, text: "Best dental clinic I have ever visited. Professional service and great care." },
      { id: 5, name: "Jinal Shah", role: "Happy Patient", rating: 5, text: "Very good experience with teeth whitening. Amazing results!" }
    ],

    // Contact Section
    contactEyebrow: "CONTACT US",
    contactTitle: "We Are Here For You",
    contactSubmitText: "SEND MESSAGE"
  }
};
