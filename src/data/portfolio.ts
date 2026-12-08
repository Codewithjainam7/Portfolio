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
    title: "Archive Shelf",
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
    brand: "devon.room",
    name: "Devon Kael",
    role: "Creative Systems & WebGL Engineer",
    tagline:
      "Designing real-time 3D web experiences, shader pipelines, and tactile product interfaces.",
    bio: "I build fast, tactile web applications where graphics engineering meets disciplined product design. My work spans custom GLSL shaders, interactive spatial interfaces, and full-stack TypeScript systems tuned for 60 FPS across desktop and mobile.",
    location: "Seattle, WA",
    availability: "Available for select Q2 engineering & creative dev work",
    email: "hello@devonkael.example",
    specs: [
      { label: "Focus", value: "WebGL / React 19 / Next.js" },
      { label: "Frame Target", value: "60 FPS Adaptive" },
      { label: "Experience", value: "5+ Years Shipping" },
    ],
  },
  skills: [
    {
      id: "graphics",
      label: "Graphics & 3D",
      description:
        "Real-time rendering pipelines, spatial math, and GPU-first visuals.",
      items: [
        {
          name: "Three.js & React Three Fiber",
          context: "Scene graphs, instancing, procedural geometry & post-FX",
          proficiency: 95,
        },
        {
          name: "GLSL & Custom Shaders",
          context: "Signed distance fields, Fresnel rims, noise displacement",
          proficiency: 88,
        },
        {
          name: "Blender & Asset Optimization",
          context: "Light baking, Draco compression, KTX2 texture pipelines",
          proficiency: 82,
        },
        {
          name: "WebGPU & Compute Basics",
          context: "Particle simulation buffers and WGSL shader prototypes",
          proficiency: 74,
        },
      ],
    },
    {
      id: "frontend",
      label: "Frontend & Motion",
      description:
        "Deterministic motion choreography and crisp interface architecture.",
      items: [
        {
          name: "Next.js 16 & React 19",
          context: "App Router, Server Components, streaming & edge routes",
          proficiency: 94,
        },
        {
          name: "TypeScript & Tailwind CSS",
          context: "Strict domain models, design tokens & responsive layouts",
          proficiency: 96,
        },
        {
          name: "GSAP & Lenis Choreography",
          context: "Scroll-linked timelines, weighted damping & RAF sync",
          proficiency: 92,
        },
        {
          name: "Web Audio API",
          context: "Procedural UI feedback and spatialized ambient synthesis",
          proficiency: 78,
        },
      ],
    },
    {
      id: "systems",
      label: "Systems & Backend",
      description:
        "Reliable data layers, low-latency APIs, and production telemetry.",
      items: [
        {
          name: "PostgreSQL & Supabase",
          context: "Row-level security, real-time channels & edge functions",
          proficiency: 86,
        },
        {
          name: "Node.js & Distributed APIs",
          context: "WebSockets, worker queues & typed RPC contracts",
          proficiency: 87,
        },
        {
          name: "Performance Profiling",
          context: "Draw-call budgets, memory disposal & frame pacing",
          proficiency: 91,
        },
      ],
    },
  ],
  projects: [
    {
      id: "aether-synth",
      title: "Aether Spatial Synth",
      year: "2026",
      category: "WebGL Audio Instrument",
      summary:
        "Browser-based polyphonic synthesizer driven by a reactive 3D ribbon mesh and custom fragment shaders.",
      details:
        "Built a zero-dependency Web Audio synthesizer coupled to an instanced Three.js waveform field. Audio FFT bins deform vertex normals on the GPU without CPU-to-GPU buffer stalls, sustaining 60 FPS on mid-tier laptops.",
      highlights: [
        "Lock-free AudioWorklet oscillator bank with 8-voice polyphony",
        "Custom simplex-noise displacement shader compiled ahead of first frame",
        "Touch-first gesture controls with adaptive mobile DPR scaling",
      ],
      tags: ["Three.js", "GLSL", "Web Audio", "TypeScript"],
      liveUrl: "https://example.com/aether-synth",
      githubUrl: "https://github.com/example/aether-synth",
      accentColor: "#22d3ee",
    },
    {
      id: "monolith-engine",
      title: "Monolith Scene Inspector",
      year: "2025",
      category: "Developer Tooling",
      summary:
        "Real-time WebGL draw-call profiler and material live-editor overlay for React Three Fiber apps.",
      details:
        "Created an embeddable diagnostic overlay that hooks into WebGLRenderer.info to graph draw calls, geometry memory, and shader compile stalls per frame, letting teams catch stutter regressions during PR review.",
      highlights: [
        "Tracks GPU geometry & texture allocations with leak alerts on unmount",
        "Live PBR roughness/metalness scrubbers synced directly to scene nodes",
        "Reduced production bundle overhead to under 9 KB gzipped",
      ],
      tags: ["R3F v9", "React 19", "WebGL", "Vite"],
      liveUrl: "https://example.com/monolith-inspector",
      githubUrl: "https://github.com/example/monolith-inspector",
      accentColor: "#8b5cf6",
    },
    {
      id: "kinetix-commerce",
      title: "Vektor Hardware Configurator",
      year: "2025",
      category: "Interactive Product",
      summary:
        "Scroll-choreographed 3D mechanical keyboard builder with exploded assembly views and instant SKU pricing.",
      details:
        "Designed an interactive product showcase featuring procedural switch-plate geometry, custom anodized aluminum shaders, and Lenis-driven exploded camera rails that transition cleanly into a lightweight 2D spec sheet on low-power devices.",
      highlights: [
        "98 Lighthouse performance score with progressive canvas pre-compilation",
        "Instant 2D fallback mode preserving cart and configuration state",
        "Custom spline camera framing that adapts automatically to portrait screens",
      ],
      tags: ["Next.js", "GSAP", "Lenis", "Tailwind"],
      liveUrl: "https://example.com/vektor-configurator",
      githubUrl: "https://github.com/example/vektor-configurator",
      accentColor: "#38bdf8",
    },
    {
      id: "pulse-telemetry",
      title: "Pulse Cluster Map",
      year: "2024",
      category: "Data Visualization",
      summary:
        "Instanced 3D node-topology dashboard rendering 25,000 live edge telemetry links in a single draw call.",
      details:
        "Replaced a sluggish SVG network graph with an InstancedMesh topology map and custom raycast picking, allowing SRE teams to inspect regional packet latency spikes at 60 FPS over WebSocket streams.",
      highlights: [
        "Single-draw-call instanced edge arcs using custom vertex attributes",
        "Smooth orbital camera transitions to alerted clusters via MathUtils.damp",
        "Sub-50ms WebSocket state reconciliation under burst traffic",
      ],
      tags: ["Three.js", "WebSockets", "PostgreSQL", "TypeScript"],
      liveUrl: "https://example.com/pulse-telemetry",
      githubUrl: "https://github.com/example/pulse-telemetry",
      accentColor: "#a78bfa",
    },
    {
      id: "nocturne-os",
      title: "Nocturne Glass UI Kit",
      year: "2024",
      category: "Design System",
      summary:
        "Accessible dark-mode Fluent glass component primitives built for high-contrast spatial overlays.",
      details:
        "Authored a compact suite of keyboard-accessible drawers, command palettes, and telemetry HUDs engineered specifically to remain readable over bright emissive 3D canvases.",
      highlights: [
        "WCAG AA contrast verification across translucent backdrop layers",
        "Scroll-isolated nested drawers compatible with Lenis smooth scroll",
        "Zero runtime CSS-in-JS overhead using Tailwind v4 tokens",
      ],
      tags: ["React", "Tailwind CSS", "A11y", "Design Tokens"],
      liveUrl: "https://example.com/nocturne-ui",
      githubUrl: "https://github.com/example/nocturne-ui",
      accentColor: "#06b6d4",
    },
  ],
  experience: [
    {
      id: "exp-1",
      period: "2025 — Present",
      role: "Senior Creative Frontend Engineer",
      organization: "Northstar Interactive Lab",
      type: "role",
      summary:
        "Lead WebGL & interactive product experiences for hardware launches, cutting initial shader stutter to zero across mobile Safari and Chrome.",
      metric: "60 FPS on 96% of sessions",
    },
    {
      id: "exp-2",
      period: "2023 — 2025",
      role: "Frontend & Graphics Engineer",
      organization: "Cobalt Cloud Systems",
      type: "role",
      summary:
        "Architected real-time 3D infrastructure visualizers and Next.js control planes serving 40k+ daily engineering users.",
      metric: "42% faster TTI",
    },
    {
      id: "exp-3",
      period: "2024",
      role: "Site of the Month Nominee & Dev Award",
      organization: "Awwwards / WebGL Showcase",
      type: "award",
      summary:
        "Recognized for procedural dark-room lighting and adaptive quality scaling on Aether Spatial Synth.",
      metric: "Top 1% Creative Dev",
    },
    {
      id: "exp-4",
      period: "2022 — 2023",
      role: "Interactive Systems Developer",
      organization: "FrameZero Studio",
      type: "role",
      summary:
        "Built scroll-driven editorial stories, custom GLSL transitions, and headless CMS pipelines for design-led tech brands.",
      metric: "14 launches shipped",
    },
  ],
  certificates: [
    {
      id: "cert-1",
      title: "Three.js Journey — Advanced Shaders & R3F",
      issuer: "Bruno Simon Academy",
      year: "2025",
      credentialId: "TJ-3D-9482",
      category: "WebGL / Shaders",
      accentColor: "#22d3ee",
      summary: "Custom GLSL vertex/fragment shaders, FBO particles, postprocessing, and real-time lighting optimization.",
    },
    {
      id: "cert-2",
      title: "Next.js App Router & React 19 Architecture",
      issuer: "Vercel Mastery",
      year: "2025",
      credentialId: "NX-19-4410",
      category: "Frontend Systems",
      accentColor: "#38bdf8",
      summary: "Server Components, streaming Suspense boundaries, Turbopack optimization, and edge runtime caching.",
    },
    {
      id: "cert-3",
      title: "PostgreSQL & Distributed Realtime Systems",
      issuer: "Supabase & Linux Foundation",
      year: "2024",
      credentialId: "PG-RT-7731",
      category: "Backend & Data",
      accentColor: "#a78bfa",
      summary: "Row-level security policies, indexing strategies, real-time WebSocket channels, and edge workers.",
    },
    {
      id: "cert-4",
      title: "Awwwards Creative WebGL Honors",
      issuer: "Awwwards Jury",
      year: "2024",
      credentialId: "AW-DEV-2024",
      category: "Recognition",
      accentColor: "#34d399",
      summary: "Recognized for adaptive 60 FPS WebGL storytelling and low-stutter shader warm-up engineering.",
    },
    {
      id: "cert-5",
      title: "Blender Architectural Visualization & Baking",
      issuer: "CG Studio Guild",
      year: "2024",
      credentialId: "BL-AV-5108",
      category: "3D Pipeline",
      accentColor: "#fbbf24",
      summary: "Procedural PBR material authoring, Cycles light-baking, KTX2/Draco compression, and spatial staging.",
    },
    {
      id: "cert-6",
      title: "Autonomous AI & Multimodal Interface Systems",
      issuer: "DeepSystems Institute",
      year: "2026",
      credentialId: "AI-WK-8812",
      category: "AI Systems",
      accentColor: "#f472b6",
      summary: "Natural-language agent tool-calling, intent routing, and spatial voice-ready assistant integration.",
    },
  ],
  socials: [
    {
      id: "github",
      label: "GitHub",
      handle: "@devonkael",
      url: "https://github.com/example",
    },
    {
      id: "linkedin",
      label: "LinkedIn",
      handle: "in/devonkael",
      url: "https://linkedin.com/in/example",
    },
    {
      id: "x",
      label: "X / Twitter",
      handle: "@devonkael_dev",
      url: "https://x.com/example",
    },
    {
      id: "website",
      label: "Shader Lab",
      handle: "lab.devonkael.example",
      url: "https://example.com",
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
