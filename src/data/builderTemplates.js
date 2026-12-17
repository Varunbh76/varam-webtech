export const TEMPLATE_CATEGORIES = [
  'E-commerce',
  'Gym & Fitness',
  'Corporate Business',
  'Personal Business',
  'Restaurant & Cafe',
  'Education',
  'Real Estate',
  'Photography',
  'Portfolio',
  'Beauty & Salon',
  'Healthcare',
  'Travel & Tourism',
];

export const CLIENT_ENQUIRY_STATUSES = [
  'New',
  'Contacted',
  'In Discussion',
  'Quoted',
  'Converted',
  'Closed',
];

export const SECTION_LIBRARY = [
  { type: 'header', label: 'Header & Navigation', icon: 'Layout', singleton: true },
  { type: 'hero', label: 'Hero Banner', icon: 'Sparkles', singleton: true },
  { type: 'about', label: 'About Us', icon: 'Info', singleton: false },
  { type: 'services', label: 'Services / Programmes', icon: 'Briefcase', singleton: false },
  { type: 'products', label: 'Products / Catalogue', icon: 'ShoppingBag', singleton: false },
  { type: 'gallery', label: 'Gallery / Projects', icon: 'Image', singleton: false },
  { type: 'testimonials', label: 'Testimonials / Team', icon: 'MessageSquareQuote', singleton: false },
  { type: 'pricing', label: 'Pricing / Packages', icon: 'Tag', singleton: false },
  { type: 'contact', label: 'Contact & Enquiry', icon: 'PhoneCall', singleton: false },
  { type: 'footer', label: 'Footer', icon: 'PanelBottom', singleton: true },
];

export const FONT_PAIRS = [
  { id: 'jakarta-inter', label: 'Plus Jakarta Sans + Inter', heading: 'Plus Jakarta Sans', body: 'Inter' },
  { id: 'syne-inter', label: 'Syne + Inter (Editorial)', heading: 'Syne', body: 'Inter' },
  { id: 'playfair-lato', label: 'Playfair Display + Lato (Luxury)', heading: 'Playfair Display', body: 'Lato' },
  { id: 'montserrat-roboto', label: 'Montserrat + Roboto (Athletic)', heading: 'Montserrat', body: 'Roboto' },
  { id: 'space-grotesk', label: 'Space Grotesk + DM Sans (Tech)', heading: 'Space Grotesk', body: 'DM Sans' },
];

export const ANIMATION_MODES = [
  { id: 'smooth', label: 'Smooth Fade & Slide' },
  { id: 'cyber', label: 'Dynamic Glow & Lift' },
  { id: 'minimal', label: 'Subtle Minimal' },
  { id: 'none', label: 'No Motion (Instant)' },
];

export const BACKGROUND_STYLES = [
  { id: 'solid', label: 'Clean Solid' },
  { id: 'gradient', label: 'Radial Aurora Gradient' },
  { id: 'grid', label: 'Subtle Architectural Grid' },
];

export const CATEGORY_CONFIG_SCHEMAS = {
  'E-commerce': {
    badge: 'Storefront Ready',
    enableCart: true,
    panels: [
      { key: 'products', label: 'Product Catalogue', itemLabel: 'Product' },
      { key: 'categories', label: 'Product Categories (comma-separated)', type: 'tags' },
      { key: 'services', label: 'Store Highlights / Guarantees', itemLabel: 'Highlight' },
      { key: 'testimonials', label: 'Customer Reviews', itemLabel: 'Review' },
    ],
    orderLabel: 'Order & Cart Enquiries',
  },
  'Gym & Fitness': {
    badge: 'Fitness & Membership',
    enableCart: false,
    panels: [
      { key: 'pricing', label: 'Membership Packages', itemLabel: 'Membership Plan' },
      { key: 'trainers', label: 'Trainer Profiles', itemLabel: 'Trainer' },
      { key: 'services', label: 'Fitness Programmes', itemLabel: 'Programme' },
      { key: 'schedules', label: 'Class Schedules', itemLabel: 'Class Slot' },
      { key: 'gallery', label: 'Gym Facility Gallery', itemLabel: 'Gallery Photo' },
    ],
    orderLabel: 'Membership Enquiries',
  },
  'Personal Business': {
    badge: 'Personal Brand & Consulting',
    enableCart: false,
    panels: [
      { key: 'experience', label: 'Experience & Credentials', itemLabel: 'Milestone' },
      { key: 'services', label: 'Consulting Services', itemLabel: 'Service' },
      { key: 'gallery', label: 'Dynamic Portfolio Projects', itemLabel: 'Project' },
      { key: 'testimonials', label: 'Client Endorsements', itemLabel: 'Endorsement' },
    ],
    orderLabel: 'Booking & Service Enquiries',
  },
  'Corporate Business': {
    badge: 'Enterprise & B2B',
    enableCart: false,
    panels: [
      { key: 'departments', label: 'Departments & Divisions', itemLabel: 'Department' },
      { key: 'services', label: 'Core Services', itemLabel: 'Service' },
      { key: 'gallery', label: 'Projects & Case Studies', itemLabel: 'Case Study' },
      { key: 'trainers', label: 'Leadership & Team Members', itemLabel: 'Team Member' },
      { key: 'testimonials', label: 'Client Testimonials', itemLabel: 'Testimonial' },
    ],
    orderLabel: 'Corporate Lead Enquiries',
  },
  'Restaurant & Cafe': {
    badge: 'Menu & Table Reservations',
    enableCart: true,
    panels: [
      { key: 'products', label: 'Signature Menu & Dishes', itemLabel: 'Dish' },
      { key: 'services', label: 'Dining Experiences & Catering', itemLabel: 'Service' },
      { key: 'gallery', label: 'Ambience & Food Gallery', itemLabel: 'Photo' },
      { key: 'testimonials', label: 'Guest Reviews', itemLabel: 'Review' },
    ],
    orderLabel: 'Table & Catering Enquiries',
  },
  Education: {
    badge: 'Courses & Admissions',
    enableCart: false,
    panels: [
      { key: 'services', label: 'Courses & Batches', itemLabel: 'Course' },
      { key: 'trainers', label: 'Faculty Profiles', itemLabel: 'Faculty' },
      { key: 'pricing', label: 'Fee Structure / Scholarships', itemLabel: 'Fee Plan' },
      { key: 'gallery', label: 'Campus & Student Projects', itemLabel: 'Highlight' },
    ],
    orderLabel: 'Admission Enquiries',
  },
  'Real Estate': {
    badge: 'Property Listings',
    enableCart: false,
    panels: [
      { key: 'products', label: 'Featured Properties', itemLabel: 'Property' },
      { key: 'services', label: 'Advisory & Legal Services', itemLabel: 'Service' },
      { key: 'trainers', label: 'Property Advisors', itemLabel: 'Advisor' },
      { key: 'testimonials', label: 'Homeowner Stories', itemLabel: 'Story' },
    ],
    orderLabel: 'Site Visit Enquiries',
  },
  Photography: {
    badge: 'Visual Showcase',
    enableCart: false,
    panels: [
      { key: 'gallery', label: 'Curated Photo Collections', itemLabel: 'Collection' },
      { key: 'pricing', label: 'Shoot Packages', itemLabel: 'Package' },
      { key: 'services', label: 'Studio Capabilities', itemLabel: 'Service' },
      { key: 'testimonials', label: 'Client Reviews', itemLabel: 'Review' },
    ],
    orderLabel: 'Shoot Booking Enquiries',
  },
  Portfolio: {
    badge: 'Creator / Student Portfolio',
    enableCart: false,
    panels: [
      { key: 'experience', label: 'Education & Experience Timeline', itemLabel: 'Entry' },
      { key: 'gallery', label: 'Dynamic Projects', itemLabel: 'Project' },
      { key: 'services', label: 'Skills & Specialties', itemLabel: 'Skill Area' },
      { key: 'testimonials', label: 'Mentor / Client Recommendations', itemLabel: 'Recommendation' },
    ],
    orderLabel: 'Hiring & Collaboration Enquiries',
  },
  'Beauty & Salon': {
    badge: 'Salon & Spa Booking',
    enableCart: false,
    panels: [
      { key: 'services', label: 'Treatments & Rituals', itemLabel: 'Treatment' },
      { key: 'pricing', label: 'Bridal & Grooming Packages', itemLabel: 'Package' },
      { key: 'trainers', label: 'Senior Stylists', itemLabel: 'Stylist' },
      { key: 'gallery', label: 'Transformation Lookbook', itemLabel: 'Look' },
    ],
    orderLabel: 'Appointment Enquiries',
  },
  Healthcare: {
    badge: 'Clinic & Appointments',
    enableCart: false,
    panels: [
      { key: 'departments', label: 'Medical Departments', itemLabel: 'Department' },
      { key: 'trainers', label: 'Doctors & Specialists', itemLabel: 'Doctor' },
      { key: 'services', label: 'Treatments & Diagnostics', itemLabel: 'Procedure' },
      { key: 'schedules', label: 'OPD Consultation Hours', itemLabel: 'Slot' },
    ],
    orderLabel: 'Patient Appointment Requests',
  },
  'Travel & Tourism': {
    badge: 'Tours & Itineraries',
    enableCart: false,
    panels: [
      { key: 'products', label: 'Tour Packages & Destinations', itemLabel: 'Tour' },
      { key: 'services', label: 'Travel Services (Visa / Transfers)', itemLabel: 'Service' },
      { key: 'gallery', label: 'Destination Highlights', itemLabel: 'Destination' },
      { key: 'testimonials', label: 'Traveler Reviews', itemLabel: 'Review' },
    ],
    orderLabel: 'Trip Quote Enquiries',
  },
};

export const DEFAULT_PACKAGES = [
  {
    id: 'pkg-starter',
    name: 'Portfolio & Starter',
    slug: 'portfolio-starter',
    targetType: 'Student / Personal',
    price: 999,
    currency: 'INR',
    billingLabel: 'Lifetime Access',
    maxProjects: 8,
    maxProducts: 8,
    maxMedia: 12,
    allowedCategories: ['Portfolio', 'Personal Business', 'Photography'],
    allowCustomColors: true,
    allowRevisionRestore: true,
    features: [
      'Dedicated VarAm WebTech Lifetime URL',
      'Portfolio, Personal Business & Photography Templates',
      'Up to 8 Dynamic Projects / Collections',
      'Custom Colours, Fonts & Contact Form',
      'Built-in SEO & Mobile Responsive Preview',
    ],
    isActive: true,
    displayOrder: 1,
  },
  {
    id: 'pkg-business',
    name: 'Business Growth',
    slug: 'business-growth',
    targetType: 'SME & Service Businesses',
    price: 2999,
    currency: 'INR',
    billingLabel: 'Lifetime Access',
    maxProjects: 25,
    maxProducts: 30,
    maxMedia: 30,
    allowedCategories: [
      'Corporate Business',
      'Gym & Fitness',
      'Restaurant & Cafe',
      'Education',
      'Real Estate',
      'Beauty & Salon',
      'Healthcare',
      'Travel & Tourism',
      'Personal Business',
      'Portfolio',
      'Photography',
    ],
    allowCustomColors: true,
    allowRevisionRestore: true,
    features: [
      '11 Business & Service Categories Unlocked',
      'Category-Specific Modules (Schedules, Trainers, Menus, Properties)',
      'Up to 30 Offerings / 25 Dynamic Projects',
      'Lead Enquiry CRM + CSV Export + WhatsApp Chat',
      'Draft / Publish Workflow & Revision Restore',
    ],
    isActive: true,
    displayOrder: 2,
  },
  {
    id: 'pkg-all-access',
    name: 'E-Commerce & All-Access Pro',
    slug: 'all-access-pro',
    targetType: 'E-commerce & Agencies',
    price: 4999,
    currency: 'INR',
    billingLabel: 'Lifetime Access',
    maxProjects: 100,
    maxProducts: 100,
    maxMedia: 60,
    allowedCategories: [...TEMPLATE_CATEGORIES],
    allowCustomColors: true,
    allowRevisionRestore: true,
    features: [
      'All 12 Website Categories Including Full E-Commerce Cart',
      'Up to 100 Dynamic Products / Projects',
      'Full Visual Customisation Studio & Drag-Drop Sections',
      'Custom Favicon, Metadata, Sitemap XML & Analytics ID',
      'Priority Support & Revision History Archive',
    ],
    isActive: true,
    displayOrder: 3,
  },
];

function makeTemplatePalette(primary, secondary, accent, bg, surface, text, mode = 'dark') {
  return { primary, secondary, accent, bg, surface, text, mode };
}

export const DEFAULT_TEMPLATES = [
  {
    id: 'tpl-ecommerce-nova',
    slug: 'velora-commerce-pro',
    name: 'Velora Commerce Pro',
    category: 'E-commerce',
    designStyle: 'Modern Luxury Storefront',
    shortDescription: 'Sleek direct-to-consumer store with category filters, cart drawer, pricing badges, and WhatsApp/enquiry checkout.',
    thumbnailUrl: '',
    palette: makeTemplatePalette('#2563EB', '#7C3AED', '#06B6D4', '#080D1C', '#0F172A', '#F8FAFC', 'dark'),
    fontPairId: 'jakarta-inter',
    allowedPackages: ['pkg-all-access'],
    isActive: true,
    displayOrder: 1,
    seedData: {
      tagline: 'Curated Everyday Essentials',
      heroHeadline: 'Elevate Your Everyday With Craftsmanship & Speed.',
      heroSubtext: 'Discover limited-drop tech accessories, minimalist lifestyle gear, and verified quality delivered across India.',
      heroBadge: 'New Season Collection Live',
      ctaPrimary: 'Shop Featured Drops',
      ctaSecondary: 'Explore Categories',
      aboutTitle: 'Designed for Modern Everyday Carry',
      aboutText: 'Every product in our studio is stress-tested for durability, ergonomics, and clean industrial aesthetics with transparent direct pricing.',
      categories: ['Audio & Tech', 'Workspace', 'Lifestyle', 'Accessories'],
      products: [
        { id: 'p1', name: 'AeroPods Studio ANC', category: 'Audio & Tech', price: '₹4,999', comparePrice: '₹6,499', description: '42dB hybrid active noise cancellation with 36-hour USB-C battery.', badge: 'Bestseller', imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80' },
        { id: 'p2', name: 'Monolith Desk Mat', category: 'Workspace', price: '₹1,499', comparePrice: '₹1,999', description: 'Vegan pebble-grain leather desk surface with stitched edges.', badge: 'New', imageUrl: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80' },
        { id: 'p3', name: 'MagCharge Aluminium Dock', category: 'Accessories', price: '₹2,799', comparePrice: '₹3,499', description: 'CNC anodized aluminum 3-in-1 magnetic wireless charging stand.', badge: 'Limited', imageUrl: 'https://images.unsplash.com/photo-1586953208448-b95a79798f07?auto=format&fit=crop&w=800&q=80' },
      ],
      services: [
        { id: 's1', title: '48-Hour Express Dispatch', description: 'Insured doorstep delivery across major cities with live tracking.', icon: 'Zap' },
        { id: 's2', title: '1-Year Replacement Warranty', description: 'Hassle-free hardware replacement directly handled by support.', icon: 'ShieldCheck' },
        { id: 's3', title: 'Verified Quality Checks', description: '20-point inspection before packaging leaves our warehouse.', icon: 'Sparkles' },
      ],
      gallery: [
        { id: 'g1', title: 'Minimalist Desk Setup Lookbook', category: 'Workspace', description: 'Clean dual-monitor workspace featuring our flagship dock.', imageUrl: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80', tag: 'Lookbook' },
        { id: 'g2', title: 'Studio Acoustic Lab', category: 'Audio & Tech', description: 'Precision-tuned acoustic drivers tested for studio clarity.', imageUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80', tag: 'Engineering' },
      ],
      pricing: [
        { id: 'pr1', name: 'Gift Bundle', price: '₹3,999', period: 'one-time', description: 'Desk Mat + Aluminium Dock combo with gift box.', features: ['Save ₹300', 'Free Express Shipping', 'Gift Note Included'], highlighted: false },
        { id: 'pr2', name: 'Creator Pro Kit', price: '₹7,999', period: 'one-time', description: 'Complete Audio + Desk + Dock flagship bundle.', features: ['Save ₹1,297', 'Priority 2-Year Warranty', 'Express Dispatch'], highlighted: true },
      ],
      testimonials: [
        { id: 't1', name: 'Rohan Malhotra', role: 'Product Designer', quote: 'Packaging, build finish, and WhatsApp order confirmation felt like an international brand.' },
        { id: 't2', name: 'Sneha Nair', role: 'Content Creator', quote: 'Ordered the Creator Pro Kit and received it in 36 hours. Zero plastic clutter.' },
      ],
    },
  },
  {
    id: 'tpl-gym-apex',
    slug: 'apex-athletic-club',
    name: 'Apex Iron & Athletic',
    category: 'Gym & Fitness',
    designStyle: 'High-Energy Dark Athletic',
    shortDescription: 'Built for gyms & personal training studios with membership tiers, trainer profiles, class schedules, and trial signups.',
    thumbnailUrl: '',
    palette: makeTemplatePalette('#F97316', '#EF4444', '#FBBF24', '#090D16', '#131A29', '#F8FAFC', 'dark'),
    fontPairId: 'montserrat-roboto',
    allowedPackages: ['pkg-business', 'pkg-all-access'],
    isActive: true,
    displayOrder: 2,
    seedData: {
      tagline: 'Strength • Conditioning • Recovery',
      heroHeadline: 'Forging Peak Strength & Everyday Longevity.',
      heroSubtext: 'Olympian lifting platforms, certified hypertrophy & HIIT coaches, and data-backed nutrition coaching under one roof.',
      heroBadge: 'Free 3-Day Trial Pass Open',
      ctaPrimary: 'Claim Free Trial',
      ctaSecondary: 'View Memberships',
      aboutTitle: '14,000 Sq Ft of Performance Science',
      aboutText: 'We pair competition-grade equipment with small-group coaching and monthly InBody composition tracking so every member sees measurable results.',
      services: [
        { id: 's1', title: 'Strength & Hypertrophy', description: 'Progressive barbell & cable programming tailored to your body.', icon: 'Dumbbell' },
        { id: 's2', title: 'Metabolic HIIT Lab', description: '45-minute heart-rate-tracked conditioning circuits.', icon: 'Zap' },
        { id: 's3', title: '1-on-1 Personal Training', description: 'Dedicated coach, weekly check-ins, and macro targets.', icon: 'UserCheck' },
      ],
      trainers: [
        { id: 'tr1', name: 'Vikram Rathore', specialty: 'Strength & Powerlifting Coach', experience: '9+ Years • CSCS Certified', bio: 'Coached 200+ athletes on compound strength and injury-free mobility.' },
        { id: 'tr2', name: 'Meera Kapoor', specialty: 'HIIT & Functional Conditioning', experience: '6+ Years • ACE Certified', bio: 'Specializes in fat loss transformations and endurance blocks.' },
      ],
      schedules: [
        { id: 'sc1', day: 'Mon / Wed / Fri', time: '06:30 AM – 07:30 AM', className: 'Barbell Foundations', trainer: 'Vikram Rathore', level: 'All Levels' },
        { id: 'sc2', day: 'Tue / Thu / Sat', time: '07:00 PM – 07:45 PM', className: 'Metabolic Burn HIIT', trainer: 'Meera Kapoor', level: 'Intermediate' },
      ],
      pricing: [
        { id: 'pr1', name: 'Monthly Open Gym', price: '₹2,499', period: '/month', description: 'Full equipment floor + locker access.', features: ['05:30 AM – 10:30 PM Access', '1 InBody Scan', 'Locker & Shower'], highlighted: false },
        { id: 'pr2', name: 'Annual Transformation', price: '₹19,999', period: '/year', description: 'Unlimited group classes + custom diet roadmap.', features: ['All Group HIIT & Mobility Classes', 'Monthly InBody Scan', 'Personalized Nutrition Plan'], highlighted: true },
      ],
      gallery: [
        { id: 'g1', title: 'Main Turf & Lifting Zone', category: 'Facility', description: '6 competition racks with calibrated bumper plates.', imageUrl: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=800&q=80', tag: 'Zone A' },
        { id: 'g2', title: 'Cardio & Recovery Studio', category: 'Facility', description: 'Concept2 ergs, assault bikes, and mobility zone.', imageUrl: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&w=800&q=80', tag: 'Zone B' },
      ],
      testimonials: [
        { id: 't1', name: 'Arjun Menon', role: 'Member (14 Months)', quote: 'Dropped 11 kg while gaining strength—the coaches genuinely watch your form.' },
      ],
    },
  },
  {
    id: 'tpl-corporate-stratos',
    slug: 'stratos-corporate-suite',
    name: 'Stratos Corporate Advisory',
    category: 'Corporate Business',
    designStyle: 'Executive Slate & Navy',
    shortDescription: 'Enterprise credibility template showcasing departments, consulting services, case-study projects, leadership, and lead capture.',
    thumbnailUrl: '',
    palette: makeTemplatePalette('#2563EB', '#0EA5E9', '#10B981', '#F8FAFC', '#FFFFFF', '#0F172A', 'light'),
    fontPairId: 'jakarta-inter',
    allowedPackages: ['pkg-business', 'pkg-all-access'],
    isActive: true,
    displayOrder: 3,
    seedData: {
      tagline: 'Strategy • Cloud Engineering • Operations',
      heroHeadline: 'Accelerating Enterprise Operations With Measurable ROI.',
      heroSubtext: 'Trusted by mid-market and enterprise leaders across manufacturing, fintech, and logistics for digital transformation.',
      heroBadge: 'ISO-Aligned Consulting Practice',
      ctaPrimary: 'Schedule Consultation',
      ctaSecondary: 'Explore Capabilities',
      aboutTitle: 'Built on Execution & Transparency',
      aboutText: 'Since 2018, our multidisciplinary consultants and engineers have delivered mission-critical platforms, ERP rollouts, and compliance automation.',
      departments: [
        { id: 'dp1', name: 'Digital Strategy & PMO', lead: 'Ananya Deshmukh', description: 'Technology roadmaps, vendor evaluation, and governance.' },
        { id: 'dp2', name: 'Cloud & ERP Integration', lead: 'Siddharth Rao', description: 'API orchestration, warehouse automation, and BI reporting.' },
      ],
      services: [
        { id: 's1', title: 'Enterprise Architecture', description: 'Scalable systems auditing, cloud migration, and resilience planning.', icon: 'Server' },
        { id: 's2', title: 'Process Automation', description: 'Streamline finance, procurement, and reporting workflows.', icon: 'Workflow' },
        { id: 's3', title: 'Security & Compliance', description: 'Role-based access controls and audit logging readiness.', icon: 'ShieldCheck' },
      ],
      gallery: [
        { id: 'g1', title: 'FinOps Automated Treasury Portal', category: 'FinTech Case Study', description: 'Reduced monthly reconciliation cycles by 64%.', imageUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80', tag: 'Case Study' },
      ],
      trainers: [
        { id: 'tr1', name: 'Ananya Deshmukh', specialty: 'Managing Partner', experience: '15+ Years', bio: 'Led digital modernization programmes across 40+ enterprises.' },
      ],
      testimonials: [
        { id: 't1', name: 'Karan Mehta', role: 'COO, NexaLogistics', quote: 'Delivered on schedule with zero downtime during peak quarter.' },
      ],
    },
  },
  {
    id: 'tpl-personal-craft',
    slug: 'aura-personal-brand',
    name: 'Aura Consultant & Personal Brand',
    category: 'Personal Business',
    designStyle: 'Warm Editorial Contrast',
    shortDescription: 'Designed for solo founders, coaches, lawyers, and freelancers featuring experience timeline, portfolio, and direct booking.',
    thumbnailUrl: '',
    palette: makeTemplatePalette('#4F46E5', '#2563EB', '#0EA5E9', '#FFFFFF', '#F8FAFC', '#0F172A', 'light'),
    fontPairId: 'syne-inter',
    allowedPackages: ['pkg-starter', 'pkg-business', 'pkg-all-access'],
    isActive: true,
    displayOrder: 4,
    seedData: {
      tagline: 'Independent Product Strategist & Advisor',
      heroHeadline: 'Helping Founders Turn Ambiguity Into High-Converting Products.',
      heroSubtext: '10+ years advising SaaS founders on product positioning, UX architecture, and go-to-market launches.',
      heroBadge: 'Booking Q1 Consulting Slots',
      ctaPrimary: 'Book Discovery Call',
      ctaSecondary: 'View Selected Work',
      aboutTitle: 'Hands-On Advisory Without Agency Bloat',
      aboutText: 'I work directly with founding teams as an embedded partner—shaping product architecture, pricing, and launch narratives.',
      experience: [
        { id: 'ex1', period: '2022 – Present', role: 'Principal Product Advisor', organization: 'Independent Practice', summary: 'Advised 18+ SaaS and fintech startups from MVP to Series A.' },
        { id: 'ex2', period: '2018 – 2022', role: 'Lead UX Architect', organization: 'CloudScale Labs', summary: 'Scaled design systems and self-serve onboarding to 120k users.' },
      ],
      services: [
        { id: 's1', title: 'MVP Architecture Sprint', description: '2-week product scope, wireframes, and engineering blueprint.', icon: 'Layers' },
        { id: 's2', title: 'Conversion UX Audit', description: 'Funnel teardown and actionable UI improvements.', icon: 'Search' },
      ],
      gallery: [
        { id: 'g1', title: 'PayFlow Onboarding Redesign', category: 'SaaS UX', description: 'Lifted trial-to-paid conversion by 34% in 6 weeks.', imageUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80', tag: 'Live Project' },
      ],
      testimonials: [
        { id: 't1', name: 'Neha Verma', role: 'Founder, TallySync', quote: 'Clarified our entire product roadmap in 10 days.' },
      ],
    },
  },
  {
    id: 'tpl-restaurant-saffron',
    slug: 'saffron-bistro-table',
    name: 'Saffron Kitchen & Bistro',
    category: 'Restaurant & Cafe',
    designStyle: 'Warm Culinary Editorial',
    shortDescription: 'Appetizing showcase with digital menu items, chef specials, food photography, opening hours, and table booking enquiries.',
    thumbnailUrl: '',
    palette: makeTemplatePalette('#D97706', '#B45309', '#F59E0B', '#140F0B', '#1E1610', '#FEF3C7', 'dark'),
    fontPairId: 'playfair-lato',
    allowedPackages: ['pkg-business', 'pkg-all-access'],
    isActive: true,
    displayOrder: 5,
    seedData: {
      tagline: 'Artisanal Wood-Fired Dining & Specialty Coffee',
      heroHeadline: 'Seasonal Ingredients, Slow Craft, Unforgettable Tables.',
      heroSubtext: 'Hand-rolled pasta, wood-fired sourdough, and single-estate pour-overs served fresh daily from 8 AM to 11 PM.',
      heroBadge: 'Weekend Chef Tasting Menu Live',
      ctaPrimary: 'Reserve a Table',
      ctaSecondary: 'Explore Menu',
      aboutTitle: 'Our Kitchen Philosophy',
      aboutText: 'We source organic produce from local farms within 80 km and ferment every sourdough loaf for 36 hours.',
      products: [
        { id: 'p1', name: 'Truffle Wild Mushroom Flatbread', category: 'Wood-Fired', price: '₹540', description: '36-hour sourdough crust, roasted cremini, aged parmesan, thyme oil.', badge: 'Chef Pick', imageUrl: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80' },
        { id: 'p2', name: 'Single-Origin Cold Brew Tonic', category: 'Beverages', price: '₹280', description: 'Chikmagalur light roast steeped 18 hours over artisanal citrus tonic.', badge: 'Popular', imageUrl: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80' },
      ],
      services: [
        { id: 's1', title: 'Private Dining & Events', description: 'Curated group menus for up to 40 guests.', icon: 'Sparkles' },
        { id: 's2', title: 'Artisanal Catering', description: 'Gourmet grazing tables for corporate and family celebrations.', icon: 'ShoppingBag' },
      ],
      gallery: [
        { id: 'g1', title: 'Evening Courtyard Seating', category: 'Ambience', description: 'Warm candle-lit garden patio.', imageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80', tag: 'Dining' },
      ],
      testimonials: [
        { id: 't1', name: 'Divya Krishnan', role: 'Food Critic', quote: 'Easily the best sourdough crust and cold brew pairing in town.' },
      ],
    },
  },
  {
    id: 'tpl-education-brightpath',
    slug: 'brightpath-academy-hub',
    name: 'BrightPath Academy',
    category: 'Education',
    designStyle: 'Clean Academic Trust',
    shortDescription: 'Ideal for schools, coaching institutes, and bootcamps with courses, faculty profiles, fee plans, and admission enquiries.',
    thumbnailUrl: '',
    palette: makeTemplatePalette('#2563EB', '#4F46E5', '#06B6D4', '#F5F7FF', '#FFFFFF', '#0F172A', 'light'),
    fontPairId: 'jakarta-inter',
    allowedPackages: ['pkg-business', 'pkg-all-access'],
    isActive: true,
    displayOrder: 6,
    seedData: {
      tagline: 'Industry-Ready Tech & Career Academy',
      heroHeadline: 'Empowering Learners With Practical Mentorship & Outcomes.',
      heroSubtext: 'Structured cohort programs in Full-Stack Engineering, Data Analytics, and UI/UX Design taught by working practitioners.',
      heroBadge: 'Admissions Open — New Cohort',
      ctaPrimary: 'Apply for Admission',
      ctaSecondary: 'Browse Courses',
      aboutTitle: 'Learning by Building Real Projects',
      aboutText: 'Every student graduates with 4 deployed portfolio projects, mock technical interviews, and lifetime mentor alumni access.',
      services: [
        { id: 's1', title: 'Full-Stack Web Cohort', description: '16-week React, Node, SQL & cloud deployment programme.', icon: 'Code2' },
        { id: 's2', title: 'Applied Data Analytics', description: 'Python, SQL, PowerBI, and business forecasting labs.', icon: 'Layers' },
      ],
      trainers: [
        { id: 'tr1', name: 'Prof. Rajesh Kulkarni', specialty: 'Head of Engineering', experience: '14+ Years', bio: 'Mentored 2,400+ engineering graduates into product teams.' },
      ],
      pricing: [
        { id: 'pr1', name: 'Foundation Track', price: '₹14,999', period: 'per cohort', description: 'Live weekend classes + recorded library.', features: ['Live Doubt Sessions', '2 Capstone Projects', 'Certificate'], highlighted: false },
        { id: 'pr2', name: 'Career Placement Track', price: '₹24,999', period: 'per cohort', description: 'Includes 1-on-1 code reviews & interview prep.', features: ['4 Capstone Projects', '1-on-1 Mentorship', 'Mock Interviews'], highlighted: true },
      ],
      gallery: [
        { id: 'g1', title: 'Annual Student Demo Day', category: 'Campus', description: 'Learners pitching live apps to hiring partners.', imageUrl: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=800&q=80', tag: 'Cohort' },
      ],
    },
  },
  {
    id: 'tpl-realestate-haven',
    slug: 'skyline-realty-estates',
    name: 'Skyline Estates & Realty',
    category: 'Real Estate',
    designStyle: 'Architectural Light Luxury',
    shortDescription: 'Showcase residential & commercial properties with price tags, neighborhood highlights, advisor profiles, and site-visit booking.',
    thumbnailUrl: '',
    palette: makeTemplatePalette('#0F766E', '#115E59', '#D97706', '#FAF9F6', '#FFFFFF', '#1E293B', 'light'),
    fontPairId: 'playfair-lato',
    allowedPackages: ['pkg-business', 'pkg-all-access'],
    isActive: true,
    displayOrder: 7,
    seedData: {
      tagline: 'Curated Residences & Commercial Spaces',
      heroHeadline: 'Find Architectural Spaces Worth Calling Home.',
      heroSubtext: 'RERA-verified luxury apartments, gated villas, and Grade-A commercial offices with transparent documentation.',
      heroBadge: 'Private Site Visits Available',
      ctaPrimary: 'Book Site Visit',
      ctaSecondary: 'Explore Properties',
      aboutTitle: 'Zero Hidden Brokerage, Verified Titles',
      aboutText: 'Our property advisors manage end-to-end title verification, home loan assistance, and handover inspections.',
      products: [
        { id: 'p1', name: 'The Veranda Sky Villas (3 & 4 BHK)', category: 'Whitefield', price: '₹2.45 Cr', description: '2,650 sq ft corner residences with double-height sky decks.', badge: 'Ready to Move', imageUrl: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80' },
        { id: 'p2', name: 'Oakwood Tech Park Suites', category: 'Commercial', price: '₹1.80 Cr', description: 'Furnished boutique office suites near metro corridor.', badge: 'High Yield', imageUrl: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80' },
      ],
      services: [
        { id: 's1', title: 'Legal Title Due Diligence', description: '30-year encumbrance & RERA verification included.', icon: 'ShieldCheck' },
        { id: 's2', title: 'Home Loan Advisory', description: 'Preferential partner rates across leading banks.', icon: 'Building2' },
      ],
    },
  },
  {
    id: 'tpl-photography-prism',
    slug: 'prism-visual-studio',
    name: 'Prism Visuals & Studio',
    category: 'Photography',
    designStyle: 'Dark Cinema Gallery',
    shortDescription: 'Full-bleed visual layout highlighting wedding stories, commercial shoots, packages, and booking enquiries.',
    thumbnailUrl: '',
    palette: makeTemplatePalette('#EC4899', '#8B5CF6', '#06B6D4', '#070911', '#111524', '#F8FAFC', 'dark'),
    fontPairId: 'syne-inter',
    allowedPackages: ['pkg-starter', 'pkg-business', 'pkg-all-access'],
    isActive: true,
    displayOrder: 8,
    seedData: {
      tagline: 'Editorial, Wedding & Commercial Photography',
      heroHeadline: 'Capturing Light, Emotion, and Timeless Stories.',
      heroSubtext: 'Boutique visual storytelling studio crafting editorial portraits, destination weddings, and brand campaigns.',
      heroBadge: '2026–27 Dates Open',
      ctaPrimary: 'Check Availability',
      ctaSecondary: 'View Collections',
      gallery: [
        { id: 'g1', title: 'Golden Hour Editorial Series', category: 'Portraits', description: 'Natural-light medium format portrait collection.', imageUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80', tag: 'Editorial' },
        { id: 'g2', title: 'Monochrome Architecture Study', category: 'Commercial', description: 'Boutique hospitality visual campaign.', imageUrl: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=800&q=80', tag: 'Brand' },
      ],
      pricing: [
        { id: 'pr1', name: 'Brand Portrait Session', price: '₹12,000', period: 'half-day', description: '30 retouched high-res images + online gallery.', features: ['3 Outfit Changes', 'Studio or Outdoor', '72h Turnaround'], highlighted: false },
        { id: 'pr2', name: 'Full Story Coverage', price: '₹55,000', period: 'full day', description: '2 photographers + highlight film + heirloom album.', features: ['2 Lead Photographers', '4K Highlight Reel', 'Printed Layflat Album'], highlighted: true },
      ],
    },
  },
  {
    id: 'tpl-portfolio-dev',
    slug: 'devcraft-student-portfolio',
    name: 'DevCraft Student & Creator Portfolio',
    category: 'Portfolio',
    designStyle: 'Cyber Tech Gradient',
    shortDescription: 'Built for students, developers, and designers with dynamic projects, education timeline, skill stack, and recruiter contact.',
    thumbnailUrl: '',
    palette: makeTemplatePalette('#06B6D4', '#2563EB', '#7C3AED', '#080D1C', '#0F172A', '#F8FAFC', 'dark'),
    fontPairId: 'space-grotesk',
    allowedPackages: ['pkg-starter', 'pkg-business', 'pkg-all-access'],
    isActive: true,
    displayOrder: 9,
    seedData: {
      tagline: 'Full-Stack Developer & AI Builder',
      heroHeadline: 'Building Fast, Accessible Web Apps & Open-Source Tools.',
      heroSubtext: 'Final-year Computer Science student crafting modern React interfaces, REST APIs, and cloud-deployed applications.',
      heroBadge: 'Open to Software Roles & Internships',
      ctaPrimary: 'Hire / Contact Me',
      ctaSecondary: 'Explore My Projects',
      aboutTitle: 'About My Engineering Journey',
      aboutText: 'Passionate about clean architecture, responsive UI motion, and solving real campus and small-business problems with code.',
      experience: [
        { id: 'ex1', period: '2023 – 2027', role: 'B.Tech in Computer Science', organization: 'National Institute of Technology', summary: 'CGPA 9.1 • Lead Coordinator of Campus Web & Coding Club.' },
        { id: 'ex2', period: 'Summer 2026', role: 'Software Engineering Intern', organization: 'VarAm WebTech Labs', summary: 'Built reusable React dashboard modules and automated CI/CD checks.' },
      ],
      services: [
        { id: 's1', title: 'React & Tailwind Frontend', description: 'Responsive, animated web apps with clean component design.', icon: 'Code2' },
        { id: 's2', title: 'Node.js & Firebase APIs', description: 'Secure auth, real-time databases, and REST backends.', icon: 'Server' },
      ],
      gallery: [
        { id: 'g1', title: 'SmartCampus Attendance Tracker', category: 'React + Firebase', description: 'QR-based classroom check-in portal used by 400+ students.', imageUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80', tag: 'GitHub + Demo', link: 'https://github.com' },
        { id: 'g2', title: 'AI Resume & ATS Analyzer', category: 'Full-Stack Project', description: 'Parses PDF resumes and highlights missing role keywords.', imageUrl: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80', tag: 'Featured', link: 'https://github.com' },
      ],
    },
  },
  {
    id: 'tpl-beauty-lumiere',
    slug: 'lumiere-beauty-atelier',
    name: 'Lumiere Beauty & Wellness',
    category: 'Beauty & Salon',
    designStyle: 'Soft Rose & Cream',
    shortDescription: 'Elegant salon & spa showcase featuring curated treatments, bridal packages, stylists, lookbook, and appointment booking.',
    thumbnailUrl: '',
    palette: makeTemplatePalette('#BE185D', '#DB2777', '#F43F5E', '#FFF8FA', '#FFFFFF', '#1F2937', 'light'),
    fontPairId: 'playfair-lato',
    allowedPackages: ['pkg-business', 'pkg-all-access'],
    isActive: true,
    displayOrder: 10,
    seedData: {
      tagline: 'Botanical Skincare, Hair Artistry & Bridal Studio',
      heroHeadline: 'Effortless Radiance Crafted With Botanical Rituals.',
      heroSubtext: 'Personalized hair design, glass-skin facials, and luxury bridal makeovers in a calm sanctuary.',
      heroBadge: 'Bridal Trials Now Open',
      ctaPrimary: 'Book Appointment',
      ctaSecondary: 'View Treatments',
      services: [
        { id: 's1', title: 'Signature Hydra-Glow Facial', description: '60-minute ultrasonic cleanse + botanical serum infusion.', icon: 'Sparkles' },
        { id: 's2', title: 'Precision Cut & Balayage', description: 'Ammonia-free colour artistry tailored to skin undertones.', icon: 'Palette' },
      ],
      pricing: [
        { id: 'pr1', name: 'Weekend Refresh', price: '₹2,499', period: 'session', description: 'Hair spa + manicure + express glow facial.', features: ['90-Min Ritual', 'Organic Products', 'Complimentary Herbal Tea'], highlighted: false },
        { id: 'pr2', name: 'Bridal Couture Package', price: '₹24,999', period: 'complete', description: 'Trial look + wedding day HD airbrush makeup & hair.', features: ['Pre-Bridal Skin Prep', 'On-Venue Artist Team', 'Draping Included'], highlighted: true },
      ],
    },
  },
  {
    id: 'tpl-healthcare-vita',
    slug: 'vitacare-clinic-portal',
    name: 'VitaCare Multi-Specialty Clinic',
    category: 'Healthcare',
    designStyle: 'Crisp Clinical Teal',
    shortDescription: 'Trustworthy medical clinic layout with departments, doctor profiles, OPD timings, and patient appointment requests.',
    thumbnailUrl: '',
    palette: makeTemplatePalette('#0284C7', '#0D9488', '#06B6D4', '#F0F9FF', '#FFFFFF', '#0F172A', 'light'),
    fontPairId: 'jakarta-inter',
    allowedPackages: ['pkg-business', 'pkg-all-access'],
    isActive: true,
    displayOrder: 11,
    seedData: {
      tagline: 'Compassionate Care • Evidence-Based Medicine',
      heroHeadline: 'Trusted Family Healthcare & Diagnostics Under One Roof.',
      heroSubtext: 'Board-certified physicians, same-day pathology reports, and transparent consultation booking with zero waiting stress.',
      heroBadge: 'Same-Day Appointments Available',
      ctaPrimary: 'Book Appointment',
      ctaSecondary: 'View Specialists',
      departments: [
        { id: 'dp1', name: 'General Medicine & Diabetes Care', lead: 'Dr. Kavita Rao, MD', description: 'Preventive checkups, metabolic management, and chronic care.' },
        { id: 'dp2', name: 'Dental & Orthodontics', lead: 'Dr. Arjun Nair, MDS', description: 'Painless root canals, aligners, and pediatric dentistry.' },
      ],
      trainers: [
        { id: 'tr1', name: 'Dr. Kavita Rao, MD', specialty: 'Senior Physician', experience: '16 Years Exp.', bio: 'Focuses on preventive cardiology and lifestyle medicine.' },
      ],
      schedules: [
        { id: 'sc1', day: 'Mon – Sat', time: '09:00 AM – 01:30 PM', className: 'Morning OPD', trainer: 'Dr. Kavita Rao', level: 'Walk-in / Booked' },
        { id: 'sc2', day: 'Mon – Sat', time: '04:30 PM – 08:30 PM', className: 'Evening OPD', trainer: 'Dr. Arjun Nair', level: 'Booked' },
      ],
    },
  },
  {
    id: 'tpl-travel-wander',
    slug: 'wanderlust-curated-escapes',
    name: 'WanderCraft Curated Tours',
    category: 'Travel & Tourism',
    designStyle: 'Adventure Horizon',
    shortDescription: 'Vibrant travel agency template highlighting curated itineraries, pricing per traveller, destination gallery, and trip enquiries.',
    thumbnailUrl: '',
    palette: makeTemplatePalette('#0EA5E9', '#2563EB', '#F59E0B', '#081221', '#0F1C33', '#F8FAFC', 'dark'),
    fontPairId: 'jakarta-inter',
    allowedPackages: ['pkg-business', 'pkg-all-access'],
    isActive: true,
    displayOrder: 12,
    seedData: {
      tagline: 'Tailored Holidays • Small Group Expeditions',
      heroHeadline: 'Handcrafted Journeys Beyond Tourist Crowds.',
      heroSubtext: 'Boutique stays, vetted local guides, seamless transfers, and 24/7 trip concierge across India, Europe & Southeast Asia.',
      heroBadge: 'Summer & Monsoon Packages Live',
      ctaPrimary: 'Request Custom Trip',
      ctaSecondary: 'Explore Itineraries',
      products: [
        { id: 'p1', name: 'Kerala Backwaters & Munnar (5D/4N)', category: 'Domestic', price: '₹22,500', description: 'Private houseboat cruise, misty tea estates, and heritage stays.', badge: 'Popular', imageUrl: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=800&q=80' },
        { id: 'p2', name: 'Bali Wellness & Ubud Retreat (6D/5N)', category: 'International', price: '₹54,000', description: 'Cliffside villas, waterfall trails, and private airport transfers.', badge: 'Bestseller', imageUrl: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80' },
      ],
      services: [
        { id: 's1', title: 'Custom Itinerary Design', description: 'Tailored pacing for couples, families, and offsites.', icon: 'Globe' },
        { id: 's2', title: 'Visa & Flight Support', description: 'End-to-end documentation and transparent fare advice.', icon: 'Rocket' },
      ],
    },
  },
];

export const HEADER_STYLES = [
  { id: 'classic', label: 'Classic Header', desc: 'Logo left, inline nav center, CTA button right' },
  { id: 'centered', label: 'Centered Showcase', desc: 'Brand centered above navigation strip' },
  { id: 'institutional', label: 'Top Info + Header', desc: 'Top contact strip + structured main bar' },
  { id: 'compact', label: 'Compact Sticky', desc: 'Ultra-clean slim bar for landing pages' },
];

export const FOOTER_STYLES = [
  { id: 'columns', label: 'Multi-Column Grid', desc: 'Brand overview, quick links, contact info' },
  { id: 'centered', label: 'Centered Minimal', desc: 'Centered logo, socials, copyright bar' },
  { id: 'detailed', label: 'Detailed + Hours', desc: 'Full business address, hours, social icons' },
  { id: 'minimal', label: 'Slim Legal Bar', desc: 'Compact single-row footer' },
];

export const BRAND_COLOR_PRESETS = [
  { name: 'Editorial Indigo Light', primary: '#4F46E5', secondary: '#2563EB', accent: '#0EA5E9', bg: '#FFFFFF', surface: '#F8FAFC', text: '#0F172A', mode: 'light' },
  { name: 'VarAm Cyber Blue', primary: '#2563EB', secondary: '#7C3AED', accent: '#06B6D4', bg: '#080D1C', surface: '#0F172A', text: '#F8FAFC', mode: 'dark' },
  { name: 'Heritage Green', primary: '#15803D', secondary: '#14532D', accent: '#D97706', bg: '#F8FAF9', surface: '#FFFFFF', text: '#0F172A', mode: 'light' },
  { name: 'Royal Sky Blue', primary: '#2563EB', secondary: '#0EA5E9', accent: '#10B981', bg: '#F5F7FF', surface: '#FFFFFF', text: '#0F172A', mode: 'light' },
  { name: 'Wine & Gold', primary: '#881337', secondary: '#4C0519', accent: '#D97706', bg: '#FFFBF7', surface: '#FFFFFF', text: '#1E293B', mode: 'light' },
  { name: 'Athletic Blaze', primary: '#F97316', secondary: '#EF4444', accent: '#FBBF24', bg: '#090D16', surface: '#131A29', text: '#F8FAFC', mode: 'dark' },
  { name: 'Teal & Sand', primary: '#0F766E', secondary: '#115E59', accent: '#D97706', bg: '#FAF9F6', surface: '#FFFFFF', text: '#1E293B', mode: 'light' },
  { name: 'Plum & Amber', primary: '#7C3AED', secondary: '#5B21B6', accent: '#F59E0B', bg: '#0A0F1F', surface: '#111827', text: '#F8FAFC', mode: 'dark' },
  { name: 'Rose & Pearl', primary: '#BE185D', secondary: '#DB2777', accent: '#F43F5E', bg: '#FFF8FA', surface: '#FFFFFF', text: '#1F2937', mode: 'light' },
];

export const PAGE_TYPES = [
  'Custom',
  'Home',
  'About',
  'Services',
  'Products / Shop',
  'Projects / Portfolio',
  'Gallery',
  'Pricing',
  'Contact',
];

export const SECTION_DESIGN_CATALOG = [
  {
    type: 'hero',
    label: 'Hero Slider / Banner',
    description: 'Eye-catching banner or multi-slide showcase with CTAs.',
    designs: [
      { id: 'split', label: 'Split Content + Visual', desc: 'Headline left, featured image card right' },
      { id: 'centered', label: 'Full-Width Centered Slider', desc: 'Bold centered hero slider with gradient depth' },
      { id: 'showcase', label: 'Dark Aurora Spotlight', desc: 'High-contrast spotlight hero with trust pills' },
    ],
  },
  {
    type: 'about',
    label: 'About & Story',
    description: 'Company/personal story, founder profile, and showcase video.',
    designs: [
      { id: 'two-col', label: 'Image + Story + Founder Badge', desc: 'Story text paired with visual or owner badge' },
      { id: 'timeline', label: 'Departments / Timeline Grid', desc: 'Structured highlights & milestones' },
      { id: 'video', label: 'Video Showcase Split', desc: 'Embedded YouTube story beside key highlights' },
    ],
  },
  {
    type: 'services',
    label: 'Services & Capabilities',
    description: 'Icon-powered service cards, programmes, and schedules.',
    designs: [
      { id: 'grid-3', label: '3-Column Icon Cards', desc: 'Clean modern icon cards in a 3-col grid' },
      { id: 'list', label: 'Horizontal Feature Rows', desc: 'Detailed wide rows for deep descriptions' },
      { id: 'cards', label: 'Elevated Surface Cards', desc: 'Crisp bordered cards with hover elevation' },
    ],
  },
  {
    type: 'products',
    label: 'Products / Menu / Listings',
    description: 'Filterable catalogue with pricing, cart, or enquiry actions.',
    designs: [
      { id: 'grid-3', label: 'Filterable 3-Col Store Grid', desc: 'Category filter pills + image cards' },
      { id: 'list', label: 'Menu / Compact Catalogue', desc: 'Scannable list view with prices' },
    ],
  },
  {
    type: 'gallery',
    label: 'Dynamic Projects & Gallery',
    description: 'Portfolio builds, case studies, or facility gallery.',
    designs: [
      { id: 'grid-2', label: '2-Column Case Study Cards', desc: 'Detailed project cards with live demo links' },
      { id: 'grid-3', label: '3-Column Visual Grid', desc: 'Clean photo/project mosaic with tags' },
    ],
  },
  {
    type: 'stats',
    label: 'Stats & Achievements',
    description: 'Credibility counters and key business numbers.',
    designs: [
      { id: 'strip', label: '4-Metric Highlight Strip', desc: 'Bold counters on contrasting surface' },
      { id: 'cards', label: 'Boxed KPI Cards', desc: 'Individual framed achievement cards' },
    ],
  },
  {
    type: 'pricing',
    label: 'Pricing & Packages',
    description: 'Membership tiers, packages, or service plans.',
    designs: [
      { id: 'cards', label: 'Highlighted Tier Cards', desc: 'Popular plan accent border + feature list' },
      { id: 'compact', label: 'Minimal Comparison Grid', desc: 'Compact horizontal pricing row' },
    ],
  },
  {
    type: 'testimonials',
    label: 'Testimonials & Team',
    description: 'Client reviews paired with trainers, faculty, or team.',
    designs: [
      { id: 'grid-2', label: '2-Column Reviews + Team', desc: 'Team specialists above quote cards' },
      { id: 'cards', label: 'Editorial Quote Cards', desc: 'Clean avatar + star quote spotlight' },
    ],
  },
  {
    type: 'faq',
    label: 'FAQ Accordion',
    description: 'Answer common visitor questions before enquiry.',
    designs: [
      { id: 'accordion', label: 'Expandable Q&A List', desc: 'Interactive clean accordion rows' },
    ],
  },
  {
    type: 'cta',
    label: 'Conversion CTA Banner',
    description: 'High-contrast call-to-action strip linking to enquiry or WhatsApp.',
    designs: [
      { id: 'banner', label: 'Gradient Action Banner', desc: 'Bold primary headline + action button' },
    ],
  },
  {
    type: 'contact',
    label: 'Contact & Lead Form',
    description: 'Enquiry capture saved straight to your dashboard + WhatsApp.',
    designs: [
      { id: 'split-form', label: 'Contact Info + Form Split', desc: 'Hours, address, socials & enquiry form' },
      { id: 'centered', label: 'Centered Enquiry Card', desc: 'Focused single-column enquiry box' },
    ],
  },
];

export function slugifyText(input = '') {
  return String(input)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);
}

export function createInitialSiteConfig(template, overrides = {}) {
  const tpl = template || DEFAULT_TEMPLATES[0];
  const seed = tpl.seedData || {};
  const businessName = overrides.businessName || tpl.name;
  const slug = overrides.slug || slugifyText(businessName) || 'my-business';

  const defaultPages = [
    { id: 'pg-home', pageKey: 'home', pageType: 'Home', title: 'Home', navLabel: 'Home', slug: '', isEnabled: true, isPublished: true, displayOrder: 1, seoTitle: `${businessName} — Home`, seoDescription: seed.heroSubtext || tpl.shortDescription },
    { id: 'pg-about', pageKey: 'about', pageType: 'About', title: 'About Us', navLabel: 'About', slug: 'about', isEnabled: true, isPublished: true, displayOrder: 2, seoTitle: `About ${businessName}`, seoDescription: seed.aboutText || tpl.shortDescription },
    { id: 'pg-offerings', pageKey: 'offerings', pageType: tpl.category === 'E-commerce' ? 'Products / Shop' : 'Services', title: tpl.category === 'E-commerce' ? 'Shop' : 'Services', navLabel: tpl.category === 'E-commerce' ? 'Shop' : 'Services', slug: 'offerings', isEnabled: true, isPublished: true, displayOrder: 3, seoTitle: `${businessName} — Offerings`, seoDescription: tpl.shortDescription },
    { id: 'pg-gallery', pageKey: 'gallery', pageType: tpl.category === 'Portfolio' ? 'Projects / Portfolio' : 'Gallery', title: tpl.category === 'Portfolio' ? 'Projects' : 'Gallery', navLabel: tpl.category === 'Portfolio' ? 'Projects' : 'Gallery', slug: 'gallery', isEnabled: true, isPublished: true, displayOrder: 4, seoTitle: `${businessName} — Showcase`, seoDescription: tpl.shortDescription },
    { id: 'pg-contact', pageKey: 'contact', pageType: 'Contact', title: 'Contact', navLabel: 'Contact', slug: 'contact', isEnabled: true, isPublished: true, displayOrder: 5, seoTitle: `Contact ${businessName}`, seoDescription: `Get in touch with ${businessName}.` },
  ];

  const defaultSections = [
    { id: 'sec-header', type: 'header', title: 'Header & Navigation', pageKey: 'home', isVisible: true, displayOrder: 1, layoutVariant: 'classic', spacing: 'compact', animation: 'none', bgStyle: 'solid' },
    { id: 'sec-hero', type: 'hero', title: 'Hero Banner', pageKey: 'home', eyebrow: seed.heroBadge || 'Welcome', subtitle: seed.heroSubtext || '', buttonText: seed.ctaPrimary || 'Get in Touch', buttonLink: '#section-contact', isVisible: true, displayOrder: 2, layoutVariant: 'split', spacing: 'spacious', animation: 'smooth', bgStyle: 'gradient' },
    { id: 'sec-stats', type: 'stats', title: 'Key Highlights', pageKey: 'home', eyebrow: 'Track Record', subtitle: 'Built for reliability and client satisfaction.', isVisible: true, displayOrder: 3, layoutVariant: 'strip', spacing: 'compact', animation: 'smooth', bgStyle: 'solid' },
    { id: 'sec-about', type: 'about', title: 'About Us', pageKey: 'about', eyebrow: 'Our Story', subtitle: seed.aboutText || tpl.shortDescription, isVisible: true, displayOrder: 4, layoutVariant: 'two-col', spacing: 'normal', animation: 'smooth', bgStyle: 'solid' },
    { id: 'sec-services', type: 'services', title: 'Services & Capabilities', pageKey: 'offerings', eyebrow: 'What We Offer', subtitle: 'Tailored solutions crafted with attention to detail.', isVisible: true, displayOrder: 5, layoutVariant: 'grid-3', spacing: 'normal', animation: 'smooth', bgStyle: 'solid' },
    { id: 'sec-products', type: 'products', title: tpl.category === 'E-commerce' ? 'Product Catalogue' : 'Featured Offerings', pageKey: 'offerings', eyebrow: 'Catalogue', subtitle: 'Browse our curated offerings.', isVisible: Boolean((seed.products || []).length || tpl.category === 'E-commerce'), displayOrder: 6, layoutVariant: 'grid-3', spacing: 'normal', animation: 'smooth', bgStyle: 'grid' },
    { id: 'sec-gallery', type: 'gallery', title: tpl.category === 'Portfolio' || tpl.category === 'Personal Business' ? 'Dynamic Projects' : 'Showcase Gallery', pageKey: 'gallery', eyebrow: 'Showcase', subtitle: 'Explore recent highlights and projects.', isVisible: true, displayOrder: 7, layoutVariant: 'grid-2', spacing: 'normal', animation: 'smooth', bgStyle: 'solid' },
    { id: 'sec-pricing', type: 'pricing', title: 'Pricing & Packages', pageKey: 'offerings', eyebrow: 'Plans', subtitle: 'Transparent options designed to grow with you.', isVisible: Boolean((seed.pricing || []).length), displayOrder: 8, layoutVariant: 'cards', spacing: 'normal', animation: 'smooth', bgStyle: 'gradient' },
    { id: 'sec-testimonials', type: 'testimonials', title: 'Testimonials & Team', pageKey: 'about', eyebrow: 'Trust', subtitle: 'Hear directly from our community.', isVisible: true, displayOrder: 9, layoutVariant: 'grid-2', spacing: 'normal', animation: 'smooth', bgStyle: 'solid' },
    { id: 'sec-faq', type: 'faq', title: 'Frequently Asked Questions', pageKey: 'about', eyebrow: 'FAQs', subtitle: 'Answers to common questions.', isVisible: true, displayOrder: 10, layoutVariant: 'accordion', spacing: 'normal', animation: 'smooth', bgStyle: 'solid' },
    { id: 'sec-cta', type: 'cta', title: 'Ready to Get Started?', pageKey: 'home', eyebrow: 'Connect Today', subtitle: `Reach out to ${businessName} for personalised assistance.`, buttonText: seed.ctaPrimary || 'Send Enquiry', buttonLink: '#section-contact', isVisible: true, displayOrder: 11, layoutVariant: 'banner', spacing: 'compact', animation: 'smooth', bgStyle: 'gradient' },
    { id: 'sec-contact', type: 'contact', title: 'Contact & Enquiry', pageKey: 'contact', eyebrow: 'Get In Touch', subtitle: 'We respond promptly to every enquiry.', isVisible: true, displayOrder: 12, layoutVariant: 'split-form', spacing: 'normal', animation: 'smooth', bgStyle: 'gradient' },
    { id: 'sec-footer', type: 'footer', title: 'Footer', pageKey: 'home', isVisible: true, displayOrder: 13, layoutVariant: 'columns', spacing: 'compact', animation: 'none', bgStyle: 'solid' },
  ];

  const defaultSlides = [
    {
      id: 'sl-1',
      title: seed.heroHeadline || `Welcome to ${businessName}`,
      subtitle: seed.heroSubtext || tpl.shortDescription,
      buttonText: seed.ctaPrimary || 'Get Started',
      buttonLink: '#section-contact',
      imageUrl: (seed.gallery && seed.gallery[0]?.imageUrl) || (seed.products && seed.products[0]?.imageUrl) || '',
      isActive: true,
    },
    {
      id: 'sl-2',
      title: seed.aboutTitle || `Discover ${businessName}`,
      subtitle: seed.tagline || tpl.shortDescription,
      buttonText: seed.ctaSecondary || 'Explore Offerings',
      buttonLink: '#section-services',
      imageUrl: (seed.gallery && seed.gallery[1]?.imageUrl) || (seed.products && seed.products[1]?.imageUrl) || '',
      isActive: true,
    },
  ];

  return {
    templateId: tpl.id,
    templateName: tpl.name,
    category: overrides.category || tpl.category,
    businessInfo: {
      businessName,
      slug,
      tagline: seed.tagline || 'Modern Digital Experience',
      description: seed.aboutText || tpl.shortDescription,
      logoUrl: '',
      faviconUrl: '',
      ownerName: overrides.ownerName || 'Founder / Owner',
      ownerPhotoUrl: '',
      email: overrides.email || 'hello@example.com',
      phone: overrides.phone || '+91 98765 43210',
      whatsappNumber: overrides.whatsappNumber || '919876543210',
      address: overrides.address || 'Bengaluru, Karnataka, India',
      workingHours: 'Mon – Sat: 9:30 AM – 7:00 PM',
      videoUrl: '',
      socialLinks: {
        instagram: '',
        facebook: '',
        linkedin: '',
        youtube: '',
        x: '',
      },
      footerText: `© ${new Date().getFullYear()} ${businessName}. Powered by VarAm WebTech Builder.`,
    },
    hero: {
      badge: seed.heroBadge || 'Welcome',
      headline: seed.heroHeadline || `Welcome to ${businessName}`,
      subtext: seed.heroSubtext || tpl.shortDescription,
      ctaPrimary: seed.ctaPrimary || 'Get in Touch',
      ctaSecondary: seed.ctaSecondary || 'Explore More',
      heroImageUrl: (seed.gallery && seed.gallery[0]?.imageUrl) || (seed.products && seed.products[0]?.imageUrl) || '',
    },
    heroSlides: defaultSlides,
    about: {
      title: seed.aboutTitle || `About ${businessName}`,
      text: seed.aboutText || tpl.shortDescription,
      imageUrl: (seed.gallery && seed.gallery[1]?.imageUrl) || '',
    },
    stats: [
      { id: 'st-1', value: '500+', label: 'Happy Clients' },
      { id: 'st-2', value: '99%', label: 'Satisfaction Rate' },
      { id: 'st-3', value: '8+ Yrs', label: 'Domain Experience' },
      { id: 'st-4', value: '24/7', label: 'Dedicated Support' },
    ],
    faqs: [
      { id: 'fq-1', question: `How do I enquire or get started with ${businessName}?`, answer: 'Fill out the quick enquiry form on this page or tap WhatsApp to chat directly with our team.' },
      { id: 'fq-2', question: 'What are your working hours and response times?', answer: 'Our team typically replies within a few business hours Monday through Saturday.' },
    ],
    theme: {
      palette: { ...tpl.palette },
      fontPairId: tpl.fontPairId || 'jakarta-inter',
      animationMode: 'smooth',
      backgroundStyle: 'gradient',
      borderRadius: 'rounded-2xl',
      headerStyle: 'classic',
      footerStyle: 'columns',
      enquiryWidget: 'floating',
      showHeaderButton: true,
      headerButtonText: seed.ctaPrimary || 'Enquire Now',
      showOwnerPortalLink: false,
    },
    pages: defaultPages,
    sections: defaultSections,
    services: seed.services || [],
    products: seed.products || [],
    gallery: seed.gallery || [],
    pricing: seed.pricing || [],
    testimonials: seed.testimonials || [],
    categorySpecific: {
      categories: seed.categories || [],
      trainers: seed.trainers || [],
      schedules: seed.schedules || [],
      departments: seed.departments || [],
      experience: seed.experience || [],
    },
    seo: {
      metaTitle: `${businessName} — Official Website`,
      metaDescription: seed.heroSubtext || tpl.shortDescription,
      metaKeywords: `${businessName}, ${tpl.category}, services, contact`,
      gaMeasurementId: '',
      customCss: '',
    },
  };
}
