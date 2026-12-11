export const DEFAULT_SITE_DATA = {
  settings: {
    branding: {
      companyName: 'VarAm WebTech',
      tagline: 'Engineering High-Impact Digital Flagships',
      description:
        'VarAm WebTech is a full-stack website development and digital solutions agency crafting high-converting web experiences for businesses, startups, fitness brands, educators, and creators.',
      logoUrl: '',
      faviconUrl: '/favicon.svg',
    },
    theme: {
      activePresetId: 'varam-signature',
      navy: '#080D1C',
      primary: '#2563EB',
      secondary: '#7C3AED',
      accent: '#06B6D4',
      surface: '#F5F7FF',
      autoRotateEnabled: false,
      autoRotateIntervalSec: 10,
    },
    contact: {
      email: 'hello@varamwebtech.in',
      phone: '+91 98765 43210',
      whatsapp: '919876543210',
      address: 'Suite 408, Innovation Tech Park, Bengaluru, India — 560103',
      officeHours: 'Mon – Sat · 9:30 AM – 7:00 PM IST',
      socials: {
        linkedin: 'https://linkedin.com',
        instagram: 'https://instagram.com',
        github: 'https://github.com',
        x: 'https://x.com',
        youtube: 'https://youtube.com',
      },
    },
    seo: {
      siteTitle: 'VarAm WebTech — Transforming Ideas Into Powerful Digital Experiences',
      siteDescription:
        'Professional website development company specializing in e-commerce stores, gym & fitness platforms, corporate websites, portfolios, and custom web applications.',
      keywords:
        'Website Development Company, E-commerce Website Development, Gym Website Development, Business Website Designer, Custom Website Development, Affordable Website Development, Professional Website Design',
      gaMeasurementId: '',
      gscVerificationTag: '',
      pages: {
        home: {
          title: 'VarAm WebTech — Transforming Ideas Into Powerful Digital Experiences',
          description:
            'We design and develop stunning, high-performance websites that help businesses grow, attract customers, and build a powerful digital presence.',
        },
        about: {
          title: 'About Us — VarAm WebTech Digital Agency',
          description:
            'Discover VarAm WebTech’s mission, engineering philosophy, values, and full-stack expertise.',
        },
        services: {
          title: 'Website Development Services — VarAm WebTech',
          description:
            'E-commerce, gym & fitness, corporate business, personal portfolio, custom web apps, SEO & website maintenance.',
        },
        portfolio: {
          title: 'Interactive Concept Showcase — VarAm WebTech',
          description:
            'Explore interactive sample concept websites across e-commerce, fitness, corporate, restaurant, education, and personal branding.',
        },
        process: {
          title: 'Our 9-Step Development Process — VarAm WebTech',
          description:
            'From initial enquiry and UI/UX prototyping to deployment and ongoing support.',
        },
        contact: {
          title: 'Get a Free Quote — Contact VarAm WebTech',
          description:
            'Submit your website requirements for a tailored proposal and free consultation.',
        },
      },
    },
    notifications: {
      enableEmailAck: true,
      notifyAdminEmail: 'hello@varamwebtech.in',
      ackSubject: 'We received your website enquiry — VarAm WebTech',
      ackBody:
        'Thank you for reaching out to VarAm WebTech. Our solutions architect will review your project brief and contact you within 24 business hours.',
    },
  },
  content: {
    navigation: [
      { label: 'Home', path: '/' },
      { label: 'About', path: '/about' },
      { label: 'Services', path: '/services' },
      { label: 'Portfolio', path: '/portfolio' },
      { label: 'Process', path: '/process' },
      { label: 'Contact', path: '/contact' },
    ],
    hero: {
      badge: 'NEXT-GEN WEB ARCHITECTURE & DIGITAL SOLUTIONS',
      headline: 'Transforming Ideas Into Powerful Digital Experiences.',
      subheadline:
        'We design and develop stunning, high-performance websites that help businesses grow, attract customers, and build a powerful digital presence.',
      primaryCtaLabel: 'Get a Free Quote',
      secondaryCtaLabel: 'Explore Our Services',
      highlights: [
        'Conversion-First UI/UX',
        'Mobile-First & SEO Ready',
        'Zero-Bloat Performance',
      ],
    },
    stats: [
      { id: 'stat-1', label: 'Projects Completed', value: 120, suffix: '+', helper: 'Launch-ready builds & architecture templates' },
      { id: 'stat-2', label: 'Happy Clients', value: 85, suffix: '+', helper: 'Businesses, founders & local brands' },
      { id: 'stat-3', label: 'Services Offered', value: 12, suffix: '+', helper: 'From e-commerce to custom workflows' },
      { id: 'stat-4', label: 'Years of Experience', value: 8, suffix: '+', helper: 'Combined full-stack & UX craft' },
    ],
    whyChooseUs: [
      {
        id: 'why-1',
        title: 'Bespoke Visual Craftsmanship',
        description:
          'No recycled cookie-cutter layouts. Every brand gets custom typography, motion choreography, and conversion-focused hierarchy.',
        icon: 'Sparkles',
      },
      {
        id: 'why-2',
        title: 'Sub-Second Core Web Vitals',
        description:
          'Engineered with modern React, clean asset pipelines, and edge-cached delivery for effortless Google search readiness.',
        icon: 'Zap',
      },
      {
        id: 'why-3',
        title: 'Full Ownership & Zero Lock-In',
        description:
          'Clean source code, free-tier compatible cloud hosting options, and intuitive admin content controls without recurring bloat.',
        icon: 'ShieldCheck',
      },
      {
        id: 'why-4',
        title: 'End-to-End Business Integration',
        description:
          'Lead capture forms, WhatsApp funnels, payment gateways, analytics, and automated CRM sheets wired from day one.',
        icon: 'Workflow',
      },
    ],
    about: {
      intro:
        'VarAm WebTech was founded on a simple conviction: ambitious businesses of every size deserve the same digital calibre as global technology leaders—without inflated agency retainers.',
      vision:
        'To become the most trusted digital engineering partner for growing businesses, enabling brands worldwide to turn their online presence into a measurable growth engine.',
      mission:
        'To combine strategic UI/UX design, resilient full-stack engineering, and transparent pricing to launch fast, secure, and conversion-ready websites.',
      values: [
        {
          title: 'Clarity & Transparency',
          description: 'Clear milestones, honest timelines, and transparent scope with zero hidden fees.',
        },
        {
          title: 'Design With Purpose',
          description: 'Every animation, colour token, and layout block exists to guide visitors toward action.',
        },
        {
          title: 'Security By Default',
          description: 'Sanitised inputs, authenticated admin portals, and strict data privacy across every build.',
        },
        {
          title: 'Long-Term Partnership',
          description: 'We stay beside you post-launch with SEO tuning, performance audits, and rapid iteration.',
        },
      ],
      expertise: [
        'E-Commerce Storefronts & Checkout Flows',
        'Gym, Fitness & Membership Platforms',
        'Corporate & B2B Lead Generation Sites',
        'Educational Institutes & Course Portals',
        'Restaurants, Hospitality & Booking Experiences',
        'Real Estate Showcases & Personal Brand Portfolios',
      ],
      approach:
        'We blend discovery workshops, interactive wireframing, modular React/Tailwind architecture, and rigorous cross-device QA before a single pixel goes live.',
      trustReasons: [
        '100% mobile-responsive layouts tested on desktop, tablet, Android & iOS',
        'Technical SEO architecture (Schema.org, sitemaps, semantic headings, Open Graph)',
        'Self-manageable content & enquiry dashboards built around your team',
        'Reliable post-launch maintenance, hosting setup, and domain guidance',
      ],
    },
    processSteps: [
      { step: 1, title: 'Client Enquiry', description: 'Share your goals, industry, timeline, and budget through our smart quote portal.', deliverable: 'Enquiry Reference ID' },
      { step: 2, title: 'Requirement Discussion', description: 'Discovery call to map target audiences, features, integrations, and brand voice.', deliverable: 'Scope Brief' },
      { step: 3, title: 'Proposal & Quotation', description: 'Transparent milestone schedule, tech stack blueprint, and fixed-price quotation.', deliverable: 'Signed Proposal' },
      { step: 4, title: 'UI/UX Design', description: 'Interactive high-fidelity mockups, colour system, and responsive layout review.', deliverable: 'Design Prototype' },
      { step: 5, title: 'Website Development', description: 'Clean frontend engineering, CMS wiring, forms, animations, and SEO metadata.', deliverable: 'Staging Preview URL' },
      { step: 6, title: 'Testing & Quality Assurance', description: 'Cross-browser, mobile viewport, accessibility, form validation, and speed audits.', deliverable: 'QA Sign-off Report' },
      { step: 7, title: 'Client Approval', description: 'Guided walkthrough with your team to polish copy, visuals, and final details.', deliverable: 'Launch Approval' },
      { step: 8, title: 'Website Deployment', description: 'Zero-downtime deployment to fast edge hosting with SSL, sitemap, and analytics.', deliverable: 'Live Production Site' },
      { step: 9, title: 'Support & Maintenance', description: 'Ongoing updates, security checks, backups, and conversion improvements.', deliverable: 'SLA & Care Plan' },
    ],
    packages: [
      {
        id: 'pkg-starter',
        name: 'Launch Essentials',
        badge: 'Startups & Portfolios',
        price: '$499',
        billingNote: 'Starting one-time build',
        description: 'Ideal for personal brands, consultants, and early-stage businesses launching fast.',
        features: [
          'Up to 5 custom responsive pages',
          'Modern animated UI & mobile navigation',
          'Lead enquiry form + WhatsApp CTA',
          'On-page SEO & Google Search Console setup',
          '1 month complimentary post-launch support',
        ],
        highlighted: false,
      },
      {
        id: 'pkg-growth',
        name: 'Business Growth Pro',
        badge: 'Most Popular',
        price: '$999',
        billingNote: 'Starting one-time build',
        description: 'Complete multi-page corporate, fitness, restaurant, or education website with CMS.',
        features: [
          'Up to 12 bespoke pages + interactive showcase',
          'Admin CMS dashboard & enquiry CRM',
          'Advanced Framer Motion animations',
          'Schema.org structured data & speed optimization',
          'Analytics integration & 3 months priority care',
        ],
        highlighted: true,
      },
      {
        id: 'pkg-commerce',
        name: 'E-Commerce & Custom Scale',
        badge: 'Full-Stack Solution',
        price: '$1,699',
        billingNote: 'Custom scoped quote',
        description: 'End-to-end online store or bespoke web portal with custom workflows & payments.',
        features: [
          'Product catalogue, cart & checkout UI',
          'Payment gateway & order management setup',
          'Custom API & third-party integrations',
          'Role-based admin portal & export reporting',
          'Dedicated architect & 6 months priority care',
        ],
        highlighted: false,
      },
    ],
    footer: {
      aboutSummary:
        'VarAm WebTech engineers fast, visually unforgettable websites and lead-conversion platforms for ambitious businesses worldwide.',
      ctaTitle: 'Ready to Build a Website That Converts Visitors Into Customers?',
      ctaSubtitle:
        'Tell us about your business goals and receive a tailored roadmap and transparent quotation within 24 hours.',
      copyrightText: 'VarAm WebTech. All rights reserved.',
    },
  },
  services: [
    {
      id: 'srv-ecommerce',
      slug: 'ecommerce',
      title: 'E-commerce Website Development',
      tagline: 'High-converting digital storefronts built to sell effortlessly 24/7.',
      description:
        'Complete online shopping experiences engineered for speed, product discovery, frictionless checkout, and streamlined inventory operations.',
      icon: 'ShoppingBag',
      startingPrice: 'From $1,299',
      deliveryTimeline: '3 – 5 Weeks',
      displayOrder: 1,
      isActive: true,
      features: [
        'Online product catalogue with smart filters & search',
        'Interactive shopping cart & persistent wishlist',
        'Conversion-optimized checkout interface',
        'Product & variant inventory management',
        'Order management & status tracking workflow',
        'Secure payment gateway integration (Razorpay / Stripe)',
        'Customer account & order history portal',
      ],
    },
    {
      id: 'srv-gym',
      slug: 'gym-fitness',
      title: 'Gym & Fitness Website Development',
      tagline: 'Turn local fitness searches into recurring gym memberships.',
      description:
        'Energetic, high-impact digital hubs for gyms, fitness studios, CrossFit boxes, and personal training centres.',
      icon: 'Dumbbell',
      startingPrice: 'From $699',
      deliveryTimeline: '2 – 3 Weeks',
      displayOrder: 2,
      isActive: true,
      features: [
        'Compelling gym introduction & virtual facility tour',
        'Tiered membership plans & pricing comparison',
        'Certified trainer profiles & specializations',
        'Structured fitness programmes & transformation tracks',
        'Interactive weekly class schedules',
        'Trial pass enquiry & membership registration forms',
      ],
    },
    {
      id: 'srv-business',
      slug: 'business-websites',
      title: 'Business Website Development',
      tagline: 'Establish unmistakable authority and capture qualified B2B & local leads.',
      description:
        'Corporate, real estate, restaurant, and educational websites crafted to communicate credibility and convert prospects.',
      icon: 'Building2',
      startingPrice: 'From $599',
      deliveryTimeline: '2 – 3 Weeks',
      displayOrder: 3,
      isActive: true,
      features: [
        'Executive company profile & leadership story',
        'Clear, persuasive service & solution presentation',
        'Multi-step contact & consultation request forms',
        'Location, hours, accreditations & business info',
        'High-intent lead generation funnels & CTAs',
      ],
    },
    {
      id: 'srv-portfolio',
      slug: 'personal-portfolio',
      title: 'Personal Portfolio Website',
      tagline: 'Elevate your personal brand and stand out to clients or recruiters.',
      description:
        'Tailored personal websites for founders, consultants, designers, developers, doctors, and independent professionals.',
      icon: 'UserCheck',
      startingPrice: 'From $399',
      deliveryTimeline: '1 – 2 Weeks',
      displayOrder: 4,
      isActive: true,
      features: [
        'Distinctive personal profile & story narrative',
        'Interactive skills, tech stack & experience timeline',
        'Case-study portfolio gallery with live previews',
        'Awards, certifications & media achievements',
        'Direct booking & downloadable resume integration',
      ],
    },
    {
      id: 'srv-custom',
      slug: 'custom-development',
      title: 'Custom Website Development',
      tagline: 'Bespoke web software tailored around your exact operational workflows.',
      description:
        'When off-the-shelf templates fall short, we architect custom React web apps, portals, and automated cloud integrations.',
      icon: 'Code2',
      startingPrice: 'Custom Quote',
      deliveryTimeline: '4 – 8 Weeks',
      displayOrder: 5,
      isActive: true,
      features: [
        'Custom business requirements & domain modelling',
        'Fluid responsive interfaces across all screen sizes',
        'Custom multi-role workflows & admin dashboards',
        'Third-party REST, payment, CRM & sheet integrations',
        'Scalable modular architecture ready for growth',
      ],
    },
    {
      id: 'srv-additional',
      slug: 'additional-services',
      title: 'Additional Digital Services',
      tagline: 'Keep your web presence fast, visible on Google, and effortlessly maintained.',
      description:
        'Targeted upgrades, launch campaigns, and continuous engineering support for existing websites.',
      icon: 'Layers',
      startingPrice: 'From $199',
      deliveryTimeline: '3 – 10 Days',
      displayOrder: 6,
      isActive: true,
      features: [
        'Website redesign & modern UI/UX overhaul',
        'High-converting campaign landing page development',
        'Ongoing website maintenance & uptime monitoring',
        'Technical SEO setup, Schema & Search Console indexing',
        'Domain registration & zero-cost/cloud hosting assistance',
      ],
    },
  ],
  portfolio: [
    {
      id: 'port-ecommerce',
      slug: 'aetherwear-commerce',
      projectName: 'AetherWear Urban Storefront',
      category: 'E-commerce',
      description:
        'A sleek direct-to-consumer streetwear & lifestyle storefront featuring instant category filtering, slide-out cart state, and express checkout UI.',
      imageUrl: '',
      technologies: ['React', 'Tailwind CSS', 'Framer Motion', 'Stripe UI'],
      demoType: 'ecommerce',
      isSampleConcept: true,
      featured: true,
      displayOrder: 1,
      demoConfig: {
        accent: '#2563EB',
        brand: 'AETHERWEAR',
        subtitle: 'Sample Concept — D2C Apparel & Gear Storefront',
        items: [
          { name: 'AeroShell Tech Jacket', price: 149, tag: 'Best Seller' },
          { name: 'Kinetic Knit Runner', price: 118, tag: 'New Drop' },
          { name: 'Modular Commuter Pack', price: 89, tag: 'Waterproof' },
        ],
      },
    },
    {
      id: 'port-gym',
      slug: 'ironpulse-athletics',
      projectName: 'IronPulse Athletics Club',
      category: 'Gym & Fitness',
      description:
        'High-energy fitness club concept with interactive membership plan billing toggle, live class schedule filter, and trial pass booking.',
      imageUrl: '',
      technologies: ['React', 'Framer Motion', 'Tailwind CSS', 'Google Sheets Lead API'],
      demoType: 'gym',
      isSampleConcept: true,
      featured: true,
      displayOrder: 2,
      demoConfig: {
        accent: '#06B6D4',
        brand: 'IRONPULSE',
        subtitle: 'Sample Concept — Strength, HIIT & Recovery Studio',
        plans: [
          { name: 'Flex Access', monthly: 39, annual: 31, perks: ['Open Gym Floor', 'Locker & Shower Access'] },
          { name: 'Performance Pro', monthly: 69, annual: 55, perks: ['Unlimited Group HIIT', '2x Trainer Check-ins', 'Body Scan'] },
        ],
      },
    },
    {
      id: 'port-corporate',
      slug: 'vanguard-nexus-corp',
      projectName: 'Vanguard Nexus Advisory',
      category: 'Corporate Business',
      description:
        'Executive B2B consulting platform engineered for authority, service clarity, ESG impact metrics, and enterprise consultation booking.',
      imageUrl: '',
      technologies: ['React', 'TypeScript-Ready', 'Recharts', 'Schema.org SEO'],
      demoType: 'corporate',
      isSampleConcept: true,
      featured: true,
      displayOrder: 3,
      demoConfig: {
        accent: '#7C3AED',
        brand: 'VANGUARD NEXUS',
        subtitle: 'Sample Concept — Strategy & Digital Transformation Firm',
        metrics: [
          { label: 'Client Retention', value: '96%' },
          { label: 'Global Markets', value: '14' },
          { label: 'Advisory Frameworks', value: '28' },
        ],
      },
    },
    {
      id: 'port-restaurant',
      slug: 'saffron-ember-bistro',
      projectName: 'Saffron & Ember Kitchen',
      category: 'Restaurant',
      description:
        'Warm editorial dining concept featuring filterable seasonal menus, dietary tags, chef specials, and instant table reservation flow.',
      imageUrl: '',
      technologies: ['React', 'Tailwind CSS', 'Interactive Menu UI', 'WhatsApp Booking'],
      demoType: 'restaurant',
      isSampleConcept: true,
      featured: false,
      displayOrder: 4,
      demoConfig: {
        accent: '#F59E0B',
        brand: 'SAFFRON & EMBER',
        subtitle: 'Sample Concept — Contemporary Wood-Fired Bistro',
        menu: [
          { course: 'Mains', name: 'Charred Saffron Risotto', price: '$24', tag: 'Chef Special' },
          { course: 'Starters', name: 'Smoked Burrata & Fig', price: '$16', tag: 'Vegetarian' },
          { course: 'Desserts', name: 'Cardamom Burnt Basque', price: '$13', tag: 'Signature' },
        ],
      },
    },
    {
      id: 'port-education',
      slug: 'lumina-academy-portal',
      projectName: 'Lumina STEM Academy',
      category: 'Education',
      description:
        'Structured academic & coaching institution concept showcasing courses, faculty credentials, batch schedules, and admissions enquiry.',
      imageUrl: '',
      technologies: ['React', 'Course Filter Engine', 'Accessible UI', 'SEO Ready'],
      demoType: 'education',
      isSampleConcept: true,
      featured: false,
      displayOrder: 5,
      demoConfig: {
        accent: '#10B981',
        brand: 'LUMINA ACADEMY',
        subtitle: 'Sample Concept — Cohort Learning & Admissions Portal',
        courses: [
          { title: 'Full-Stack Web Engineering', duration: '16 Weeks', seats: 'Batch Open' },
          { title: 'Applied AI & Data Analytics', duration: '12 Weeks', seats: 'Filling Fast' },
        ],
      },
    },
    {
      id: 'port-portfolio',
      slug: 'aarav-mehta-portfolio',
      projectName: 'Aarav Mehta — Product Architect',
      category: 'Personal Portfolio',
      description:
        'Minimalist dark-mode personal showcase for a senior product designer & engineer with interactive case study switcher and contact drawer.',
      imageUrl: '',
      technologies: ['React', 'Framer Motion', 'Glassmorphism', 'Custom SVG'],
      demoType: 'portfolio',
      isSampleConcept: true,
      featured: false,
      displayOrder: 6,
      demoConfig: {
        accent: '#3B82F6',
        brand: 'AARAV MEHTA',
        subtitle: 'Sample Concept — Principal Product Designer & Technologist',
        skills: ['Design Systems', 'React Architecture', 'Motion Design', 'Product Strategy'],
      },
    },
  ],
  testimonials: [
    {
      id: 'test-1',
      clientName: 'Rohan Deshmukh',
      role: 'Founder',
      company: 'Kinetix Fitness Studio (Concept Feedback)',
      quote:
        'The clarity of the membership funnel and mobile booking experience completely transformed how walk-in and online prospects enquire with our gym.',
      rating: 5,
      projectType: 'Gym & Fitness Website',
      isActive: true,
    },
    {
      id: 'test-2',
      clientName: 'Ananya Krishnan',
      role: 'Managing Director',
      company: 'Verdant Retail Co. (Concept Feedback)',
      quote:
        'VarAm WebTech delivered a fast, clean product catalogue and intuitive admin tools that let our team update offers in minutes without calling a developer.',
      rating: 5,
      projectType: 'E-commerce Website',
      isActive: true,
    },
    {
      id: 'test-3',
      clientName: 'Vikramaditya Nair',
      role: 'Principal Consultant',
      company: 'Apex Advisory Group (Concept Feedback)',
      quote:
        'From SEO structure to structured enquiry tracking, their architecture gave us an international agency presence on an agile budget.',
      rating: 5,
      projectType: 'Corporate Business Website',
      isActive: true,
    },
  ],
  faqs: [
    {
      id: 'faq-1',
      question: 'How long does it take to design and launch a website?',
      answer:
        'Personal portfolios and landing pages typically launch in 1–2 weeks. Business, gym, and restaurant websites take 2–3 weeks, while full e-commerce or custom portals take 3–6 weeks depending on integrations.',
      category: 'Timeline',
      isActive: true,
    },
    {
      id: 'faq-2',
      question: 'Can I update website text, services, projects, and prices myself?',
      answer:
        'Yes! Every VarAm WebTech CMS build includes a secure, non-technical Admin Dashboard where you can edit text, services, portfolio projects, FAQs, testimonials, colours, and contact details without writing code.',
      category: 'CMS & Management',
      isActive: true,
    },
    {
      id: 'faq-3',
      question: 'Are there mandatory monthly hosting fees?',
      answer:
        'No. We specialize in modern static/edge architectures deployable on free tiers of Cloudflare Pages, Vercel, or Netlify, paired with Google Sheets/Apps Script and free-tier authentication—meaning zero mandatory software costs unless your traffic scales to enterprise tiers or you purchase a custom domain.',
      category: 'Hosting & Pricing',
      isActive: true,
    },
    {
      id: 'faq-4',
      question: 'Do I get a free custom domain like .com?',
      answer:
        'Free hosting platforms provide complimentary subdomains (such as yourbrand.pages.dev or yourbrand.vercel.app). A custom domain such as www.yourbrand.com requires purchasing domain registration from a registrar, and we assist you with DNS setup at no extra service fee.',
      category: 'Domains',
      isActive: true,
    },
    {
      id: 'faq-5',
      question: 'Will my website be optimized for Google Search and mobile devices?',
      answer:
        'Yes. We build mobile-first responsive interfaces with clean semantic HTML, unique meta titles/descriptions, Open Graph tags, XML sitemaps, robots.txt, Schema.org structured data, and Google Search Console readiness.',
      category: 'SEO',
      isActive: true,
    },
    {
      id: 'faq-6',
      question: 'Do you provide ongoing support and maintenance after launch?',
      answer:
        'Every project includes complimentary post-launch stabilization support, and you can opt into affordable ongoing maintenance plans for content updates, SEO checks, and new features.',
      category: 'Support',
      isActive: true,
    },
  ],
};
