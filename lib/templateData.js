export const TEMPLATES_LIST = [
  {
    id: "royal_obsidian",
    name: "Mint & Marble",
    category: "Luxury",
    badge: "Featured / Premium",
    tagline: "Ultra-luxury premium theme with elegant teal and white accents",
    previewImage: "/templates/Mint & Marble.png",
    accentColor: "#0D9488",
    bgColor: "#FAFAFA",
    description: "Designed for premium cosmetic and luxury dental practices. Features elegant backgrounds, teal accents, interactive service cards, and an animated gallery carousel.",
    features: ["Premium Light Theme", "Teal Palette", "Stats Counter", "Gallery Carousel", "Appointment Modal"]
  },
  {
    id: "apex_modern",
    name: "Apex Modern ",
    category: "Modern",
    badge: "Popular",
    tagline: "Clean, high-tech blue & white clinical aesthetic",
    previewImage: "/templates/APEX-MODERN.png",
    accentColor: "#2563EB",
    bgColor: "#F8FAFC",
    description: "Ideal for multi-specialty dental centers and modern clinics. Clean typography, bright layouts, interactive doctor profiles, dynamic hovers, and an animated gallery carousel.",
    features: ["Clinical Blue Theme", "Dynamic UI Elements", "Specialists Grid", "Gallery Carousel"]
  },
  {
    id: "nordic_pure",
    name: "Nordic Pure Dental",
    category: "Minimal",
    badge: "Minimalist",
    tagline: "Minimalist Scandinavian design with serene emerald tones",
    previewImage: "/templates/Nodic-Pure.png",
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
    logoUrl: "",
    primaryColor: "#D4AF37", // Gold
    secondaryColor: "#0A0C10", // Obsidian Dark
    cardBg: "#12151C",
    fontFamily: "Verdana, Geneva, Tahoma, sans-serif",
    phone: "+91 98765 43210",
    whatsappNumber: "+91 98765 43210",
    email: "info@yourclinic.com",
    address: "123, Smile Street, Surat, Gujarat 395001",
    workingHours: "Mon - Sat: 10:00 AM - 8:00 PM | Sunday: By Appointment",

    // Header
    navLinks: [
      { id: "home", label: "HOME" },
      { id: "about", label: "ABOUT US" },
      { id: "services", label: "SERVICES" },
      { id: "gallery", label: "GALLERY" },
      { id: "doctors", label: "DOCTORS" },
      { id: "branches", label: "BRANCHES" },
      { id: "contact", label: "CONTACT US" }
    ],
    ctaButtonText: "BOOK APPOINTMENT",

    // Hero Section
    heroEyebrow: "WELCOME TO OUR DENTAL CLINIC",
    heroTitle: "Premium Dental Care for a Healthy, Confident Smile",
    heroSubtitle: "Our specialized dental clinic offers advanced cosmetic and restorative treatments in a relaxing, luxurious environment.",
    heroPrimaryCta: "BOOK APPOINTMENT",
    heroSecondaryCta: "WATCH VIDEO",
    heroBannerImage: "/templates/mod_hero.png",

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
    aboutImage: "/templates/about_chair.png",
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
      { id: 1, url: "/templates/mod_gallery1.png", title: "Sterile Instruments" },
      { id: 2, url: "/templates/mod_gallery2.png", title: "Modern Operatory" },
      { id: 3, url: "/templates/mod_gallery3.png", title: "3D Scanning Tech" },
      { id: 4, url: "/templates/mod_gallery4.png", title: "Clinical Examination" },
      { id: 5, url: "/templates/luxury_lounge.png", title: "VIP Patient Lounge" }
    ],

    // Doctors Section
    doctorsTitle: "Meet Our Experts",
    doctors: [
      { name: "Dr. Sarah Johnson", degree: "BDS, MDS (Orthodontics)", spec: "Orthodontist", image: "/templates/mod_doc1.png" },
      { name: "Dr. Michael Chen", degree: "DDS, Board Certified", spec: "Oral Surgeon", image: "/templates/mod_doc2.png" },
      { name: "Dr. Emily Davis", degree: "DMD", spec: "Pediatric Dentist", image: "/templates/mod_doc3.png" },
      { name: "Dr. James Wilson", degree: "BDS, MDS", spec: "Endodontist", image: "/templates/mod_doc4.png" }
    ],

    // Branches Section
    branchesTitle: "Our Branches",
    branches: [
      { id: 1, name: "Main Branch", phone: "+91 98765 43210", address: "123, Smile Street, Surat, Gujarat 395001" },
      { id: 2, name: "City Center", phone: "+91 98765 43211", address: "456, Health Avenue, Ahmedabad, Gujarat" },
      { id: 3, name: "West Clinic", phone: "+91 98765 43212", address: "789, Calm Avenue, Rajkot, Gujarat" }
    ],

    // Contact Section
    contactEyebrow: "CONTACT US",
    contactTitle: "We Are Here For You",
    contactSubmitText: "SEND MESSAGE"
  },
  apex_modern: {
    // Branding & Global
    clinicName: "APEX MODERN",
    clinicSub: "DENTAL CARE",
    logoUrl: "",
    primaryColor: "#2563EB", // Blue
    secondaryColor: "#F8FAFC",
    cardBg: "#FFFFFF",
    fontFamily: "Inter, sans-serif",
    phone: "+91 98765 43210",
    whatsappNumber: "+91 98765 43210",
    email: "info@apexmodern.com",
    address: "456, Health Avenue, Ahmedabad, Gujarat",
    workingHours: "Mon - Sat: 9:00 AM - 7:00 PM",

    // Header
    navLinks: [
      { id: "home", label: "Home" },
      { id: "about", label: "About" },
      { id: "services", label: "Services" },
      { id: "doctors", label: "Doctors" },
      { id: "gallery", label: "Gallery" },
      { id: "branches", label: "Branches" },
      { id: "contact", label: "Contact" }
    ],
    ctaButtonText: "Book Appointment",

    // Hero Section
    heroEyebrow: "Trusted by 5000+ Happy Patients",
    heroTitle: "Your Smile,\nOur Passion",
    heroSubtitle: "Advanced dental care with compassion. Creating healthy, confident smiles for life.",
    heroPrimaryCta: "Book Appointment",
    heroSecondaryCta: "Learn More",
    heroBannerImage: "/templates/mod_hero.png",

    // Hero Badges
    heroBadges: [
      { id: 1, title: "Modern Technology", desc: "State-of-the-art equipment", icon: "Smile" },
      { id: 2, title: "Expert Doctors", desc: "Highly experienced professionals", icon: "Stethoscope" },
      { id: 3, title: "Painless Treatment", desc: "Virtually pain-free care", icon: "Shield" },
      { id: 4, title: "Affordable Care", desc: "Best value for your money", icon: "Heart" }
    ],

    // Services Section
    servicesEyebrow: "OUR SERVICES",
    servicesTitle: "Our Services",
    services: [
      { id: 1, title: "General Dentistry", desc: "Complete care for your oral health", icon: "Activity" },
      { id: 2, title: "Cosmetic Dentistry", desc: "Enhance your smile with confidence", icon: "Sparkles" },
      { id: 3, title: "Dental Implants", desc: "Permanent solutions for missing teeth", icon: "Smile" },
      { id: 4, title: "Orthodontics", desc: "Braces & aligners for perfect alignment", icon: "Layers" },
      { id: 5, title: "Root Canal", desc: "Relief from pain & save your tooth", icon: "Shield" },
      { id: 6, title: "Teeth Whitening", desc: "Brighter, whiter and confident smile", icon: "Sparkles" }
    ],

    // Doctors Section
    doctorsTitle: "Meet Our Doctors",
    doctors: [
      { name: "Dr. Sarah Johnson", degree: "BDS, MDS (Orthodontics)", spec: "Orthodontist", image: "/templates/mod_doc1.png" },
      { name: "Dr. Michael Chen", degree: "DDS, Board Certified", spec: "Oral Surgeon", image: "/templates/mod_doc2.png" },
      { name: "Dr. Emily Davis", degree: "DMD", spec: "Pediatric Dentist", image: "/templates/mod_doc3.png" },
      { name: "Dr. James Wilson", degree: "BDS, MDS", spec: "Endodontist", image: "/templates/mod_doc4.png" }
    ],

    // Gallery Section
    galleryEyebrow: "GALLERY",
    galleryTitle: "Our Clinic Tour",
    galleryImages: [
      { id: 1, url: "/templates/mod_gallery1.png", title: "Sterile Instruments" },
      { id: 2, url: "/templates/mod_gallery2.png", title: "Modern Operatory" },
      { id: 3, url: "/templates/mod_gallery3.png", title: "3D Scanning Tech" },
      { id: 4, url: "/templates/mod_gallery4.png", title: "Clinical Examination" }
    ],

    // Branches Section
    branchesTitle: "Our Branches",
    branches: [
      { id: 1, name: "Main Branch", phone: "+91 98765 43210", address: "123, Smile Street, Surat, Gujarat 395001" },
      { id: 2, name: "City Center", phone: "+91 98765 43211", address: "456, Health Avenue, Ahmedabad, Gujarat" },
      { id: 3, name: "West Clinic", phone: "+91 98765 43212", address: "789, Calm Avenue, Rajkot, Gujarat" }
    ],

    // Contact Section
    contactEyebrow: "CONTACT",
    contactTitle: "Get in Touch",
    contactSubmitText: "Send Message"
  },
  nordic_pure: {
    // Branding
    clinicName: "YOUR LOGO",
    clinicSub: "DENTAL CLINIC",
    logoUrl: "",
    primaryColor: "#059669", // Emerald Green
    accentColor: "#d1fae5",
    fontFamily: "font-sans",
    phone: "+91 98765 43210",
    whatsappNumber: "+91 98765 43210",
    email: "info@nordicpure.com",
    address: "789, Calm Avenue, Ahmedabad, Gujarat",
    workingHours: "Mon - Sat: 10:00 AM - 6:00 PM",

    // Navigation
    navLinks: [
      { id: "home", label: "Home" },
      { id: "about", label: "About" },
      { id: "services", label: "Services" },
      { id: "doctors", label: "Doctors" },
      { id: "gallery", label: "Gallery" },
      { id: "branches", label: "Branches" },
      { id: "contact", label: "Contact" }
    ],
    ctaButtonText: "Book Appointment",

    // Hero Section
    heroEyebrow: "Advanced Dental Care",
    heroTitle: "Expert Dental Care\nFor Your Smile",
    heroSubtitle: "Experience pain-free treatments with our advanced dental technology. We bring back the confidence in your smile.",
    heroPrimaryCta: "Book Appointment",
    heroSecondaryCta: "Learn More",
    heroBannerImage: "/templates/mod_hero.png", // Using the modern hero image for now

    // Stats (Overlapping image)
    stats: [
      { id: 1, number: "10+", label: "Years of Experience" }
    ],

    // Hero Badges (Features row)
    heroBadges: [
      { id: 1, title: "Modern Technology", desc: "Advanced & safe equipment", icon: "Cpu" },
      { id: 2, title: "Experiential Team", desc: "Skilled & friendly professionals", icon: "Users" },
      { id: 3, title: "Affordable Care", desc: "Quality care at reasonable price", icon: "Heart" },
      { id: 4, title: "Comfortable Clinic", desc: "Clean, calm & welcoming space", icon: "Smile" }
    ],

    // Services Section
    servicesEyebrow: "",
    servicesTitle: "Our Services",
    services: [
      { id: 1, title: "General Dentistry", desc: "Complete care for your smile", icon: "Activity" },
      { id: 2, title: "Teeth Whitening", desc: "Brighten your natural smile", icon: "Sparkles" },
      { id: 3, title: "Orthodontics", desc: "Aligners & braces for perfect smile", icon: "Layers" },
      { id: 4, title: "Root Canal", desc: "Painless & precise treatment", icon: "Shield" },
      { id: 5, title: "Pediatric Dentistry", desc: "Special care for kids", icon: "Heart" },
      { id: 6, title: "Cosmetic Dentistry", desc: "Beautiful smile makeover", icon: "Smile" }
    ],

    // Doctors Section
    doctorsTitle: "Our Doctors",
    doctors: [
      { name: "Dr. Mehul Patel", degree: "BDS, MDS", spec: "Implantologist", image: "/templates/mod_doc1.png" },
      { name: "Dr. Swati Shah", degree: "BDS, MDS", spec: "Orthodontist", image: "/templates/mod_doc2.png" },
      { name: "Dr. Jay Modi", degree: "BDS, MDS", spec: "Cosmetic Dentist", image: "/templates/mod_doc3.png" },
      { name: "Dr. Krupa Patel", degree: "BDS, MDS", spec: "Pediatric Dentist", image: "/templates/mod_doc4.png" }
    ],

    // Gallery Section
    galleryEyebrow: "",
    galleryTitle: "Clinic Gallery",
    galleryImages: [
      { id: 1, url: "/templates/mod_gallery1.png", title: "Sterile Instruments" },
      { id: 2, url: "/templates/mod_gallery2.png", title: "Modern Operatory" },
      { id: 3, url: "/templates/mod_gallery3.png", title: "3D Scanning Tech" },
      { id: 4, url: "/templates/mod_gallery4.png", title: "Clinical Examination" }
    ],

    // Branches Section
    branchesTitle: "Our Branches",
    branches: [
      { id: 1, name: "Main Branch", phone: "+91 98765 43210", address: "123, Smile Street, Surat, Gujarat 395001" },
      { id: 2, name: "City Center", phone: "+91 98765 43211", address: "456, Health Avenue, Ahmedabad, Gujarat" },
      { id: 3, name: "West Clinic", phone: "+91 98765 43212", address: "789, Calm Avenue, Rajkot, Gujarat" }
    ],

    // Contact Section (Footer)
    contactEyebrow: "",
    contactTitle: "Book Appointment",
    contactSubmitText: "It's quick, easy & convenient."
  }
};
