export const PROFILE = {
  firstName: 'Marvin',
  lastName: 'Aquino',
  fullName: 'Marvin Aquino',
  role: 'Senior Flutter Developer',
  heroPortrait: '/portrait-hero.jpg',
  aboutPortrait: '/portrait-about.jpg',
  email: 'heymarvin@yahoo.com',
  heroBio:
    'Senior Flutter Developer with 20+ years in software engineering, specializing in cross-platform mobile apps, clean architecture, AI-assisted development, API integrations, and production releases for iOS and Android.',
  aboutBio:
    'From freelance systems and enterprise US healthcare platforms to modern Flutter applications, I build mobile products with a strong focus on maintainable architecture, performance optimization, and real business impact. My specialty is turning product requirements into clean, scalable iOS and Android apps ready for real-world users.',
};

export const SOCIAL_LINKS = [
  { id: 'github', label: 'GitHub', href: 'https://github.com/codermarvin' },
  { id: 'linkedin', label: 'LinkedIn', href: 'https://linkedin.com/in/codermarvin' },
  {
    id: 'google-play',
    label: 'Google Play',
    href: 'https://play.google.com/store/apps/developer?id=Marvin+Aquino',
  },
  {
    id: 'app-store',
    label: 'App Store',
    href: 'https://apps.apple.com/us/developer/marvin-aquino/id1567403944',
  },
];

export const NAV_LINKS = [
  { label: 'Home', href: '#top', id: 'top' },
  { label: 'Skills', href: '#skills', id: 'skills' },
  { label: 'About', href: '#about', id: 'about' },
  { label: 'Projects', href: '#projects', id: 'projects' },
  { label: 'Experience', href: '#experience', id: 'experience' },
  { label: 'Contact', href: '#contact', id: 'contact' },
];

export const KEY_METRICS = [
  { value: '20+', label: 'Years in Software' },
  { value: '5+', label: 'Years in Flutter' },
  { value: 'iOS & Android', label: 'Production Apps' },
];

export const FEATURED_SKILLS = [
  {
    name: 'Flutter & Dart',
    category: 'Cross-Platform UI',
    level: 98,
    icon: 'smartphone',
    accentClass: 'bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400',
  },
  {
    name: 'Clean Architecture',
    category: 'BLoC & State Management',
    level: 95,
    icon: 'layers',
    accentClass: 'bg-amber-50 text-amber-600 dark:bg-brand/15 dark:text-brand',
  },
  {
    name: 'Firebase & APIs',
    category: 'Backend & Payments',
    level: 92,
    icon: 'cloud',
    accentClass: 'bg-orange-50 text-orange-600 dark:bg-orange-500/15 dark:text-orange-400',
  },
  {
    name: 'AI-Assisted Development',
    category: 'Modern Workflows',
    level: 90,
    icon: 'sparkles',
    accentClass: 'bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400',
  },
];

export const ALL_SKILLS = [
  'Flutter',
  'Dart',
  'BLoC',
  'Clean Architecture',
  'Firebase',
  'REST APIs',
  'Google Maps SDK',
  'Stripe Payments',
  'In-App Purchases',
  'Google AdMob',
  'AI-Assisted Development',
  'Localization (i18n)',
  'App Store Deployment',
  'Performance Optimization',
  'Push Notifications',
  'Agile/Remote Collaboration',
];

export const ABOUT_HIGHLIGHTS = [
  'Cross-platform Flutter apps for iOS and Android',
  'API integrations, payments, maps, and analytics',
  'AI-assisted development for fast, efficient delivery',
  'App publishing, optimization, and long-term maintenance',
];

export const PROJECTS = [
  {
    name: 'Paws & Protect',
    type: 'Pet-Care App',
    description:
      'Pet health and emergency companion app offering guided pet first-aid and CPR steps, symptom and condition guides, and a nearest vet finder with appointment prep tools.',
    tags: ['Flutter', 'BLoC', 'Clean Architecture', 'Pet Care'],
    link: 'https://www.paws-protect.co.uk/',
    image: '/projects/paws-protect.png',
    imageFit: 'cover',
    imageBg: 'bg-[#A7A376]',
  },
  {
    name: 'Gigasure',
    type: 'Insurance Platform',
    description:
      'The next generation of insurance. Built a polished, high-performance Flutter experience with strong UX focus, third-party integrations, and production-level optimization.',
    tags: ['Flutter', 'Insurance', 'APIs', 'Mobile UX'],
    link: 'https://gigasure.com/',
    image: '/projects/gigasure-home.png',
    imageFit: 'cover',
    imageBg: 'bg-[#0C0A3E]',
  },
  {
    name: 'Racer',
    type: 'Racing Companion App',
    description:
      'Your all-in-one racing app. High-performance mobile experience crafted for endurance and racing enthusiasts.',
    tags: ['Flutter', 'Sports', 'Performance', 'UX'],
    link: 'https://getracer.com/',
    image: '/projects/racer-home.png',
    imageFit: 'cover',
    imageBg: 'bg-neutral-900',
  },
  // {
  //   name: 'Regala Top - CL',
  //   type: 'Virtual Gift App',
  //   description:
  //     'Everyone’s favorite virtual gift list app. A social gifting platform for sharing and tracking gift wishlists.',
  //   tags: ['Flutter', 'Social', 'E-commerce', 'Mobile'],
  //   link: 'https://regalatop.cl/',
  //   image: null,
  //   imageFit: 'fallback',
  //   imageBg: 'bg-gradient-to-br from-[#FFF7DB] via-[#FFE89E] to-[#FFC71E]/40',
  // },
  {
    name: 'bXTRA',
    type: 'Cashback Marketplace App',
    description:
      'Shopping and dining experience while enjoying exclusive Cashback rewards. Integrated rewards platform for retail and dining.',
    tags: ['Flutter', 'Rewards', 'Cashback', 'Payments'],
    link: 'https://bxtra.ph/',
    image: '/projects/bxtra-home.png',
    imageFit: 'cover',
    imageBg: 'bg-[#A8D5F7]',
  },
  {
    name: 'MyBasurero',
    type: 'Recycling Rewards App',
    description:
      'Hassle-free, safe, and secure waste collection service. Streamlining waste management through digital solutions.',
    tags: ['Flutter', 'Utility', 'Logistics', 'Sustainability'],
    link: 'https://mybasurero.com.ph/',
    image: '/projects/mybasurero-home.png',
    imageFit: 'cover',
    imageBg: 'bg-[#1B4D2E]',
  },
  {
    name: 'Mustard Seed',
    type: 'Gamified Bible Reading App',
    description:
      'Privacy-first, account-free Bible reading habit tracker that turns every completed reading into visible growth across 7 stages on iOS and Android.',
    tags: ['Flutter', 'Habit Tracker', 'Cross Platform'],
    link: 'https://codermarvin.github.io/mustardseed/',
    image: '/projects/mustardseed.png',
    imageFit: 'cover',
    imageBg: 'bg-[#F8F6F0]',
  },
  {
    name: 'ByeBye Soda',
    type: 'Habit & Health Tracker App',
    description:
      'Privacy-first mobile app that helps users quit or cut down on soda and sugary drinks by tracking soda-free streaks, avoided sugar, money saved, and wishlist goals on iOS and Android.',
    tags: ['Flutter', 'Health & Wellness', 'Offline-First'],
    link: 'https://codermarvin.github.io/byebyesoda/',
    image: '/projects/byebyesoda.png',
    imageFit: 'cover',
    imageBg: 'bg-[#F3FAFD]',
  },
  {
    name: 'Field Service Record',
    type: 'Multilingual Productivity App',
    description:
      'Helps record, organize, and track ministry activities for Jehovah’s Witnesses. Supports 17 languages on Google Play and Apple App Store.',
    tags: ['Flutter', 'Firebase', 'Localization', 'AdMob'],
    link: 'https://codermarvin.github.io/fsr/',
    image: '/projects/fsr.png',
    imageFit: 'cover',
    imageBg: 'bg-[#1D2429]',
  },
];

export const EXPERIENCE = [
  {
    years: '06/2026 – Present',
    title: 'Flutter Developer',
    company: 'KMC Solutions',
    summary:
      'Developing and maintaining cross-platform applications using Flutter, BLoC, and Clean Architecture, with a focus on performance, scalability, and code quality. Collaborating with cross-functional and international teams to deliver reliable, secure, and user-friendly applications.',
    projects: ['Paws & Protect'],
  },
  {
    years: '01/2026 – 07/2026',
    title: 'Flutter Developer',
    company: 'WeSupport, Inc.',
    summary:
      'Develop and maintain Flutter mobile applications, integrating APIs and real-time features while ensuring high-quality user experiences. Collaborate on requirements, testing, bug fixes, documentation, and app deployment.',
    projects: ['Leggo'],
  },
  {
    years: '01/2024 – 12/2025',
    title: 'Mobile Developer',
    company: 'Web Fuel Agency Ltd.',
    summary:
      'Built pixel-perfect, high-performance Flutter apps for iOS and Android. Integrated third-party APIs, payments, maps, and analytics while optimizing rendering, animations, and startup performance.',
    projects: ['Gigasure', 'Racer', 'RegalaTop CL'],
  },
  {
    years: '11/2023 – 06/2024',
    title: 'Senior Software Engineer',
    company: 'Rising Tide Digital, Inc.',
    summary:
      'Designed and delivered Flutter applications from concept to release. Implemented feature updates, bug fixes, and performance improvements for production mobile products.',
    projects: ['Kaya'],
  },
  {
    years: '08/2021 – 12/2023',
    title: 'Senior Mobile Application Developer',
    company: 'SD Solutions, Inc.',
    summary:
      'Developed and deployed cross-platform Flutter apps. Integrated APIs, payment flows, and push notifications. Published and maintained apps on Google Play and App Store.',
    projects: ['bXTRA', 'MyBasurero'],
  },
  {
    years: '01/2014 – 08/2021',
    title: 'Freelance Programmer',
    company: 'Independent',
    summary:
      'Delivered custom mobile and web solutions for multiple clients, including multilingual Flutter apps, Firebase-backed platforms, and internal business systems.',
    projects: ['Mustard Seed', 'ByeBye Soda', 'Field Service Record'],
  },
  {
    years: '10/2003 – 01/2014',
    title: 'Senior Programmer / Team Lead',
    company: 'Z Getcare Systems, Inc.',
    summary:
      'Led development of healthcare and case management systems for US clients, mentored developers, and handled long-term system maintenance and enhancements.',
    projects: ['HOMCare', 'PACECare', 'MSSPCare'],
  },
];

export const EDUCATION = {
  degree: 'Bachelor’s Degree, Computer Engineering',
  school: 'Rizal Technological University',
};
