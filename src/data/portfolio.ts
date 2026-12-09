export type StationId =
  | "door"
  | "intro"
  | "skills"
  | "projects"
  | "experience"
  | "contact";

export interface StationConfig {
  id: StationId;
  label: string;
  title: string;
  range: [number, number];
  /** Normalized Lenis scroll progress [0..1] when jumping via nav */
  jumpProgress: number;
  inNav: boolean;
}

export interface ProjectItem {
  id: string;
  title: string;
  year: string;
  category: string;
  summary: string;
  details: string;
  highlights: string[];
  tags: string[];
  liveUrl: string;
  githubUrl: string;
  accentColor: string;
}

export interface SkillItem {
  name: string;
  context: string;
  proficiency: number; // 0..100
}

export interface SkillCategory {
  id: string;
  label: string;
  description: string;
  items: SkillItem[];
}

export interface ExperienceItem {
  id: string;
  period: string;
  role: string;
  organization: string;
  type: "role" | "award";
  summary: string;
  metric?: string;
}

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  year: string;
  credentialId: string;
  category: string;
  accentColor: string;
  summary: string;
}

export interface SocialLink {
  id: "github" | "linkedin" | "x" | "website";
  label: string;
  handle: string;
  url: string;
}

export interface PortfolioData {
  profile: {
    brand: string;
    name: string;
    role: string;
    tagline: string;
    bio: string;
    location: string;
    availability: string;
    email: string;
    phone: string;
    education: string;
    specs: { label: string; value: string }[];
  };
  skills: SkillCategory[];
  projects: ProjectItem[];
  experience: ExperienceItem[];
  certificates: CertificateItem[];
  socials: SocialLink[];
}

export const STATIONS: StationConfig[] = [
  {
    id: "door",
    label: "Entrance",
    title: "Threshold",
    range: [0.0, 0.15],
    jumpProgress: 0.0,
    inNav: false,
  },
  {
    id: "intro",
    label: "Intro",
    title: "Main Workstation",
    range: [0.15, 0.35],
    jumpProgress: 0.25,
    inNav: true,
  },
  {
    id: "skills",
    label: "Skills",
    title: "PC Rig LCD",
    range: [0.35, 0.55],
    jumpProgress: 0.45,
    inNav: true,
  },
  {
    id: "projects",
    label: "Projects",
    title: "Laptop Deck",
    range: [0.55, 0.78],
    jumpProgress: 0.66,
    inNav: true,
  },
  {
    id: "experience",
    label: "Experience",
    title: "Holo Archive",
    range: [0.78, 0.9],
    jumpProgress: 0.84,
    inNav: true,
  },
  {
    id: "contact",
    label: "Contact",
    title: "Room Terminal",
    range: [0.9, 1.0],
    jumpProgress: 0.96,
    inNav: true,
  },
];

export const PORTFOLIO_DATA: PortfolioData = {
  profile: {
    brand: "jainam.room",
    name: "Jainam Jain",
    role: "Software Developer | AI & Full-Stack Engineer",
    tagline:
      "Building production web platforms, Java & Spring Boot security systems, and intelligent automation workflows.",
    bio: "Full-Stack Software Engineer building production web platforms, Java and Spring Boot security systems, and intelligent automation workflows. Experienced across React 19, Next.js 16, TypeScript, Node.js, FastAPI, PostgreSQL, and automated testing—backed by two 1st-place hackathon wins and a 8.91 Sem 5 SGPA in B.Sc. IT.",
    location: "Mumbai, India",
    availability: "Open to Software & AI/Full-Stack Roles",
    email: "jainjainam412@gmail.com",
    phone: "+91 86000 59074",
    education:
      "B.Sc. Information Technology — Thakur College of Science and Commerce, Mumbai (2027) • Sem 5 SGPA: 8.91",
    specs: [
      { label: "Focus", value: "AI & Full-Stack" },
      { label: "Hackathons", value: "2x 1st • 3x 2nd Place" },
      { label: "Education", value: "B.Sc. IT • 8.91 SGPA" },
    ],
  },
  skills: [
    {
      id: "ai-backend",
      label: "AI, Agents & Backend",
      description:
        "Production Spring Boot security engines, FastAPI agent runtimes, and Row-Level PostgreSQL systems.",
      items: [
        {
          name: "Java 17 & Spring Boot",
          context: "OWASP static analyzers, call-graph taint tracking & CycloneDX",
          proficiency: 92,
        },
        {
          name: "Python & FastAPI Agents",
          context: "48-route LLM orchestrators, RAG, LangChain, ChromaDB & fallback",
          proficiency: 91,
        },
        {
          name: "PostgreSQL & Supabase",
          context: "PostGIS spatial search, RLS policies, edge functions & Flyway",
          proficiency: 93,
        },
        {
          name: "Node.js, Express & WebSockets",
          context: "RESTful APIs, MongoDB storage, MySQL, Oracle SQL & Docker",
          proficiency: 90,
        },
      ],
    },
    {
      id: "frontend",
      label: "Frontend & Interactive UI",
      description:
        "Next.js 16, React 19, TypeScript, and real-time spatial web choreography.",
      items: [
        {
          name: "Next.js 16 & React 19",
          context: "Multi-portal SaaS modules, App Router, SSR & 40+ component kits",
          proficiency: 95,
        },
        {
          name: "TypeScript & JavaScript",
          context: "End-to-end strict domain contracts across full-stack platforms",
          proficiency: 95,
        },
        {
          name: "Tailwind CSS, MUI & PrimeReact",
          context: "Framer Motion, Leaflet GIS maps, Recharts & responsive design",
          proficiency: 94,
        },
        {
          name: "Redux Toolkit & TanStack Query",
          context: "Live CMS state graphs, optimistic updates & async caching",
          proficiency: 90,
        },
      ],
    },
    {
      id: "testing-devops",
      label: "Testing, Security & Core CS",
      description:
        "Automated multi-suite testing, static security scanning, and CI/CD pipelines.",
      items: [
        {
          name: "JUnit, Pytest & Vitest",
          context: "152+ automated, functional & regression suites + 29 AI suites",
          proficiency: 91,
        },
        {
          name: "OWASP Static Security & CodeQL",
          context: "65+ security rules, AST parsing (Acorn / JavaParser) & integrity",
          proficiency: 90,
        },
        {
          name: "Docker, GitHub Actions & Cloud",
          context: "5 CI workflows, Vercel, Render deployments & system design",
          proficiency: 88,
        },
        {
          name: "C++, PHP, OOP & Analytics",
          context: "Data structures, DBMS architecture, Git, Figma, Tableau & Power BI",
          proficiency: 89,
        },
      ],
    },
  ],
  projects: [
    {
      id: "codexa",
      title: "Codexa",
      year: "2026",
      category: "AI Code Review & Static Security",
      summary:
        "Java 17 and Spring Boot analyzer running 65+ OWASP security rules across 3 GB archives and 50,000 files at 320 ms latency.",
      details:
        "Engineered a high-throughput Java 17 & Spring Boot static analysis and AI code readiness platform capable of scanning 3 GB archives and 50,000 source files at 320 ms latency. Paired call-graph taint analysis and CycloneDX SBOM reporting with a React dashboard, 3 IDE extensions, and 5 CI workflows backed by 152 automated tests.",
      highlights: [
        "65+ OWASP security rules across 3 GB archives and 50,000 files at 320 ms",
        "Call-graph taint analysis, CycloneDX SBOM exports & CodeQL CI gates",
        "React dashboard, 3 editor extensions, Flyway PostgreSQL & 152 tests",
      ],
      tags: ["Java 17", "Spring Boot", "JavaParser", "React", "PostgreSQL", "Docker"],
      liveUrl: "https://github.com/Codewithjainam7/Codexa",
      githubUrl: "https://github.com/Codewithjainam7/Codexa",
      accentColor: "#22d3ee",
    },
    {
      id: "nova-ada",
      title: "Nova (ADA)",
      year: "2026",
      category: "Multi-Platform Autonomous AI",
      summary:
        "FastAPI, Electron & React desktop assistant exposing 48 API and WebSocket routes with automatic fallback across 3 LLM providers.",
      details:
        "Architected a local-and-cloud autonomous desktop & Android assistant built on Python, FastAPI, SQLAlchemy, Electron, React, and ChromaDB. Exposes 48 REST and WebSocket endpoints with zero-downtime automatic failover across 3 LLM providers, 10 Windows desktop automation controllers, an Android ADB device bridge, and a Dockerized worker relay.",
      highlights: [
        "48 FastAPI & WebSocket routes with automatic 3-provider LLM fallback",
        "10 Windows desktop automation controllers + Android device bridge",
        "ChromaDB vector memory, Docker worker relay & 29 Pytest test suites",
      ],
      tags: ["Python", "FastAPI", "Electron", "React", "ChromaDB", "Docker"],
      liveUrl: "https://github.com/Codewithjainam7/Nova",
      githubUrl: "https://github.com/Codewithjainam7/Nova",
      accentColor: "#8b5cf6",
    },
    {
      id: "envirolink",
      title: "EnviroLink",
      year: "2026",
      category: "Civic Waste & Dispatch (2nd Origin)",
      summary:
        "3 synchronized Next.js 16 portals for citizens, authorities, and field workers backed by Supabase PostgreSQL, Google Auth, and Leaflet.",
      details:
        "Built a real-time civic waste reporting and dispatch ecosystem coordinating citizens, municipal authorities, and cleanup crews across 3 Next.js 16 portals (2nd Place at Origin 2026 Hackathon). Integrates OpenRouter Vision image validation, 75-meter perceptual hashing duplicate prevention, 7 Postgres functions, and automated PDF reports across 6 tables.",
      highlights: [
        "3 synchronized Next.js 16 portals with Google Auth & live Leaflet maps",
        "OpenRouter Vision validation + 75m perceptual hashing deduplication",
        "7 PostgreSQL functions, automated PDF analytics & Recharts dashboards",
      ],
      tags: ["Next.js 16", "TypeScript", "Supabase", "Leaflet", "OpenRouter", "Recharts"],
      liveUrl: "https://github.com/Codewithjainam7/envirolink",
      githubUrl: "https://github.com/Codewithjainam7/envirolink",
      accentColor: "#34d399",
    },
    {
      id: "ai-ui-studio",
      title: "AI UI Generation Studio",
      year: "2025",
      category: "Wireframe to React & Live CMS",
      summary:
        "3-mode React code generator supporting wireframes, JSX, and text prompts with Gemini vision, Acorn AST checks, and live CMS editing.",
      details:
        "Delivered a 3-mode AI UI engineering studio turning hand-drawn wireframes, JSX snippets, or natural-language prompts into syntax-validated React components via Gemini Vision and Acorn AST parsing. Includes Redux Toolkit live inline CMS editing backed by 7 REST routes in Node.js, Express, MongoDB, and one-click compressed ZIP project downloads.",
      highlights: [
        "Wireframe, JSX & text-to-React modes with Gemini Vision & Acorn AST checks",
        "Redux Toolkit live CMS editor over 7 Node.js/Express/MongoDB API routes",
        "PrimeReact & Tailwind UI scaffolding with one-click ZIP code export",
      ],
      tags: ["React", "Redux Toolkit", "Gemini Vision", "Acorn AST", "Node.js", "MongoDB"],
      liveUrl: "https://github.com/Codewithjainam7/AI-UI-Generation",
      githubUrl: "https://github.com/Codewithjainam7/AI-UI-Generation",
      accentColor: "#a78bfa",
    },
    {
      id: "needful",
      title: "NeedFul",
      year: "2026",
      category: "1st Place Origin 2026 • Geo App",
      summary:
        "1st-Place Origin 2026 winning hyperlocal service marketplace powered by Next.js 16, TypeScript, Supabase PostGIS, RLS & Framer Motion.",
      details:
        "Launched a mobile-first hyperlocal service discovery and provider marketplace that won 1st Place at Origin 2026 Hackathon. Features radius-indexed Supabase PostGIS geospatial matching, multi-role Row-Level Security policies, instant provider filtering, and fluid Framer Motion choreography deployed live on Vercel.",
      highlights: [
        "1st Place Winner — Origin 2026 Hackathon (deployed live on Vercel)",
        "Supabase PostGIS spatial proximity search with strict Row-Level Security",
        "Responsive mobile-first marketplace built with Next.js 16 & Framer Motion",
      ],
      tags: ["Next.js 16", "TypeScript", "Supabase PostGIS", "RLS", "Framer Motion"],
      liveUrl: "https://needful-teal.vercel.app",
      githubUrl: "https://github.com/Codewithjainam7",
      accentColor: "#38bdf8",
    },
  ],
  experience: [
    {
      id: "exp-1",
      period: "May 2026 — Nov 2026",
      role: "Full-Stack Developer Intern",
      organization: "Property Ledge",
      type: "role",
      summary:
        "Developed 5 financial & property modules (rent, mortgages, expenses, reports) using React 19, TypeScript & 40+ components; integrated Google Gemini workflows, interactive data grids, 5 cloud edge functions & RLS across 5 inspection tables.",
      metric: "5 Modules • 40+ Components",
    },
    {
      id: "exp-2",
      period: "Sep 2025",
      role: "International Exam Proctor Intern",
      organization: "Enfuse Solutions",
      type: "role",
      summary:
        "Monitored 50+ live international assessments to uphold strict security protocols, flag testing integrity anomalies in real time, and resolve candidate connectivity/browser blockers across remote sessions.",
      metric: "50+ Live Sessions",
    },
    {
      id: "exp-3",
      period: "Sep 2025 — Nov 2025",
      role: "Student Brand Ambassador",
      organization: "LetsUpgrade",
      type: "role",
      summary:
        "Promoted technical programs to 100+ campus students through peer outreach and developer demos; organized 3+ hands-on coding workshops and mentorship sessions to grow technical participation.",
      metric: "100+ Students • 3+ Workshops",
    },
    {
      id: "exp-4",
      period: "2024 — 2027",
      role: "B.Sc. IT & National Hackathon Winner",
      organization: "Thakur College of Science and Commerce, Mumbai",
      type: "award",
      summary:
        "Maintaining strong academic upward trajectory (SGPA: Sem 1 7.18, Sem 2 7.10, Sem 3 7.36, Sem 4 8.09, Sem 5 8.91) alongside two 1st-place hackathon victories and three 2nd-place podium finishes.",
      metric: "Sem 5 SGPA: 8.91",
    },
  ],
  certificates: [
    {
      id: "cert-1",
      title: "1st Place — Hack-It-Out 2.0 Hackathon",
      issuer: "Thakur College of Science and Commerce",
      year: "2026",
      credentialId: "HIO-2026-1ST",
      category: "Hackathon",
      accentColor: "#22d3ee",
      summary:
        "First Place champion at Thakur College Hack-It-Out 2.0 building end-to-end production AI & full-stack software under live judging.",
    },
    {
      id: "cert-2",
      title: "1st Place — Origin 2026 Hackathon (NeedFul)",
      issuer: "Origin 2026",
      year: "2026",
      credentialId: "ORG-2026-NF1",
      category: "Hackathon",
      accentColor: "#38bdf8",
      summary:
        "Awarded 1st Place for NeedFul—a mobile-first hyperlocal service marketplace powered by Next.js 16, Supabase PostGIS & RLS.",
    },
    {
      id: "cert-3",
      title: "2nd Place — ML2 Web Hackathon (Vista)",
      issuer: "Vista 2026",
      year: "2026",
      credentialId: "ML2-VST-2ND",
      category: "Hackathon",
      accentColor: "#8b5cf6",
      summary:
        "Runner-up podium finish at Vista 2026 ML2 Web Hackathon for rapid full-stack engineering and polished UI choreography.",
    },
    {
      id: "cert-4",
      title: "2nd Place — Origin 2026 Hackathon (EnviroLink)",
      issuer: "Origin 2026",
      year: "2026",
      credentialId: "ORG-2026-EL2",
      category: "Hackathon",
      accentColor: "#34d399",
      summary:
        "Awarded 2nd Place for EnviroLink's 3-portal civic waste dispatch platform with OpenRouter Vision & 75m pHash deduplication.",
    },
    {
      id: "cert-5",
      title: "2nd Place — Shubharambh Hackathon",
      issuer: "St. Arnold's College",
      year: "2025",
      credentialId: "SHB-2025-2ND",
      category: "Hackathon",
      accentColor: "#a78bfa",
      summary:
        "Secured 2nd Place at St. Arnold's College Shubharambh Hackathon competing against collegiate engineering teams.",
    },
    {
      id: "cert-6",
      title: "National Level Finalist — HackCrypt",
      issuer: "HackCrypt 2025",
      year: "2025",
      credentialId: "HC-2025-FIN",
      category: "Hackathon",
      accentColor: "#fbbf24",
      summary:
        "Selected as National Level Finalist at HackCrypt 2025 for security-first engineering and intelligent automation architecture.",
    },
    {
      id: "cert-7",
      title: "AI & Prompt Engineering Workshops",
      issuer: "TechFest IIT Bombay",
      year: "2025",
      credentialId: "IITB-TF-2025",
      category: "AI & LLM",
      accentColor: "#22d3ee",
      summary:
        "Completed intensive IIT Bombay TechFest workshops on structured LLM prompting, agent routing, and applied generative AI.",
    },
    {
      id: "cert-8",
      title: "Generative AI 101 with Pieces",
      issuer: "Pieces for Developers",
      year: "2025",
      credentialId: "PCS-GENAI-101",
      category: "AI & LLM",
      accentColor: "#38bdf8",
      summary:
        "Hands-on developer credential covering local LLM workflows, developer context memory, and AI-assisted code velocity.",
    },
    {
      id: "cert-9",
      title: "Product Management Job Simulation",
      issuer: "Electronic Arts (EA)",
      year: "2025",
      credentialId: "EA-PM-2025",
      category: "Product & UX",
      accentColor: "#f472b6",
      summary:
        "Completed Electronic Arts Product Management simulation focusing on KPI design, player funnel specs, and release roadmapping.",
    },
    {
      id: "cert-10",
      title: "UX Design Job Simulation",
      issuer: "Lloyds Banking Group",
      year: "2025",
      credentialId: "LBG-UX-2025",
      category: "Product & UX",
      accentColor: "#34d399",
      summary:
        "Completed Lloyds Banking Group UX Design track applying financial accessibility heuristics and structured user flows.",
    },
    {
      id: "cert-11",
      title: "Hugging Face Open-Source AI Projects",
      issuer: "Hugging Face",
      year: "2025",
      credentialId: "HF-PROJ-2025",
      category: "AI & LLM",
      accentColor: "#fbbf24",
      summary:
        "Built and evaluated open-weight transformer pipelines, vector retrieval flows, and inference endpoints in the HF ecosystem.",
    },
    {
      id: "cert-12",
      title: "Data Analytics (Tableau & Power BI)",
      issuer: "BI & Analytics Track",
      year: "2025",
      credentialId: "BI-TPB-2025",
      category: "Analytics",
      accentColor: "#a78bfa",
      summary:
        "Data modeling, DAX measures, and executive telemetry storytelling across Tableau workbooks and Power BI dashboards.",
    },
  ],
  socials: [
    {
      id: "github",
      label: "GitHub",
      handle: "@Codewithjainam7",
      url: "https://github.com/Codewithjainam7",
    },
    {
      id: "linkedin",
      label: "LinkedIn",
      handle: "in/jainam-jain7",
      url: "https://www.linkedin.com/in/jainam-jain7",
    },
    {
      id: "website",
      label: "NeedFul",
      handle: "needful-teal.vercel.app",
      url: "https://needful-teal.vercel.app",
    },
    {
      id: "x",
      label: "Phone",
      handle: "+91 86000 59074",
      url: "tel:+918600059074",
    },
  ],
};

export function getActiveStation(progress: number): StationConfig {
  const clamped = Math.max(0, Math.min(1, progress));
  for (let i = STATIONS.length - 1; i >= 0; i--) {
    const station = STATIONS[i];
    if (clamped >= station.range[0]) {
      return station;
    }
  }
  return STATIONS[0];
}
