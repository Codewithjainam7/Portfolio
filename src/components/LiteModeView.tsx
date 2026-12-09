"use client";

import {
  Award,
  Box,
  Briefcase,
  Check,
  Copy,
  Cpu,
  ExternalLink,
  Fan,
  GitBranch,
  Layers,
  Snowflake,
  Sparkles,
  Terminal as TerminalIcon,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useState } from "react";
import { PORTFOLIO_DATA, ProjectItem } from "@/data/portfolio";
import { roomAudio } from "@/lib/audio";
import { roomControlStore } from "@/lib/roomControlStore";
import { type RoomMoodMode } from "@/lib/scrollState";
import { type WeskerContextHooks } from "@/lib/weskerEngine";
import {
  CertificatesArchiveApp,
  RoomControlCenter,
  useRoomDeviceState,
  WeskerChatConsole,
  WeskerNeuronVisualizer,
  WeskerTerminalPane,
} from "./os/WeskerOsWidgets";

interface LiteModeViewProps {
  onEnable3DMode: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  weskerHooks?: WeskerContextHooks;
}

const MOOD_GLOW: Record<
  RoomMoodMode,
  { primary: string; secondary: string; accent: string; label: string }
> = {
  auto: {
    primary: "rgba(34,211,238,0.14)",
    secondary: "rgba(139,92,246,0.14)",
    accent: "#22d3ee",
    label: "Auto Dual",
  },
  cyber: {
    primary: "rgba(56,189,248,0.2)",
    secondary: "rgba(14,165,233,0.12)",
    accent: "#38bdf8",
    label: "Cyber",
  },
  amber: {
    primary: "rgba(245,158,11,0.18)",
    secondary: "rgba(251,191,36,0.12)",
    accent: "#f59e0b",
    label: "Amber",
  },
  violet: {
    primary: "rgba(167,139,250,0.2)",
    secondary: "rgba(139,92,246,0.14)",
    accent: "#a78bfa",
    label: "Violet",
  },
};

export function LiteModeView({
  onEnable3DMode,
  soundEnabled,
  onToggleSound,
  weskerHooks,
}: LiteModeViewProps) {
  const device = useRoomDeviceState();
  const [activeSkillCat, setActiveSkillCat] = useState(
    PORTFOLIO_DATA.skills[0].id
  );
  const [spotlightProject, setSpotlightProject] = useState<ProjectItem>(
    PORTFOLIO_DATA.projects[0]
  );
  const [inspectedProject, setInspectedProject] = useState<ProjectItem | null>(
    null
  );
  const [emailCopied, setEmailCopied] = useState(false);

  const currentSkillCategory =
    PORTFOLIO_DATA.skills.find((c) => c.id === activeSkillCat) ??
    PORTFOLIO_DATA.skills[0];
  const moodTheme = MOOD_GLOW[device.moodMode];

  const handleCycleMood = () => {
    const order: RoomMoodMode[] = ["auto", "cyber", "amber", "violet"];
    const next = order[(order.indexOf(device.moodMode) + 1) % order.length];
    roomAudio.playTick();
    weskerHooks?.onSetMood?.(next);
    if (!weskerHooks?.onSetMood) {
      roomControlStore.update({ moodMode: next });
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PORTFOLIO_DATA.profile.email);
      setEmailCopied(true);
      roomAudio.playTick();
      setTimeout(() => setEmailCopied(false), 2400);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#04070e] text-[#f5f7fa]">
      {/* Reactive Atmospheric Cyber Grid & Ambient Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 transition-all duration-700"
        style={{
          backgroundImage: `radial-gradient(circle at 14% 12%, ${moodTheme.primary}, transparent 42%), radial-gradient(circle at 86% 18%, ${moodTheme.secondary}, transparent 44%), linear-gradient(rgba(148,163,184,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.035) 1px, transparent 1px)`,
          backgroundSize: "100% 100%, 100% 100%, 44px 44px, 44px 44px",
        }}
      />

      {/* Sticky Studio Command Navbar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#050914]/82 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <a
              href="#intro"
              className="flex items-center gap-2 text-sm font-semibold tracking-tight text-[#f5f7fa]"
            >
              <span
                className="h-2.5 w-2.5 rounded-full shadow-[0_0_12px_currentColor]"
                style={{
                  backgroundColor: moodTheme.accent,
                  color: moodTheme.accent,
                }}
              />
              <span>{PORTFOLIO_DATA.profile.brand}</span>
            </a>

            <span className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] text-slate-300 lg:inline-flex">
              <Snowflake className="h-3 w-3 text-cyan-400" />
              {device.acOn ? `${device.acTemp}°C` : "AC OFF"}
              <span className="text-slate-600">•</span>
              <Fan
                className={`h-3 w-3 text-violet-400 ${
                  device.fanSpeed > 0 ? "animate-spin" : ""
                }`}
              />
              FAN {device.fanSpeed}
            </span>
          </div>

          <nav
            aria-label="2D studio sections"
            className="hidden items-center gap-5 text-xs font-medium text-[#9ca3b2] md:flex"
          >
            <a href="#intro" className="transition hover:text-white">
              Overview
            </a>
            <a href="#wesker" className="transition hover:text-cyan-300">
              Wesker AI
            </a>
            <a href="#skills" className="transition hover:text-white">
              Stack
            </a>
            <a href="#projects" className="transition hover:text-white">
              Projects
            </a>
            <a href="#certificates" className="transition hover:text-white">
              Holo Archive
            </a>
            <a href="#terminal" className="transition hover:text-white">
              Terminal
            </a>
            <a href="#contact" className="transition hover:text-white">
              Contact
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCycleMood}
              className="hidden items-center gap-1.5 rounded-full border border-white/12 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-white/25 hover:bg-white/10 sm:flex"
              title="Cycle ambient atmosphere"
            >
              <Sparkles
                className="h-3.5 w-3.5"
                style={{ color: moodTheme.accent }}
              />
              <span>{moodTheme.label}</span>
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              aria-pressed={soundEnabled}
              aria-label={
                soundEnabled ? "Mute ambient audio" : "Enable ambient audio"
              }
              className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                soundEnabled
                  ? "border-[#22d3ee]/45 bg-[#22d3ee]/15 text-[#f5f7fa]"
                  : "border-white/10 bg-white/5 text-[#9ca3b2] hover:text-[#f5f7fa]"
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="h-3.5 w-3.5 text-[#22d3ee]" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">
                {soundEnabled ? "Sound on" : "Sound"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                roomAudio.playWhoosh();
                onEnable3DMode();
              }}
              className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#22d3ee] to-[#38bdf8] px-3.5 py-1.5 text-xs font-semibold text-[#04070e] shadow-[0_0_24px_rgba(34,211,238,0.28)] transition hover:brightness-110"
            >
              <Box className="h-3.5 w-3.5" />
              <span>Enter 3D Room</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto max-w-6xl space-y-16 px-4 py-10 sm:px-6 md:py-14">
        {/* 1. BENTO HERO + WESKER NEURON CORE */}
        <section
          id="intro"
          className="grid gap-6 lg:grid-cols-[1.28fr_1fr]"
        >
          {/* Left Identity Card */}
          <div className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/12 bg-[#080f1e]/80 p-7 shadow-2xl backdrop-blur-xl md:p-9">
            <div
              className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full blur-3xl"
              style={{ backgroundColor: moodTheme.primary }}
            />
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 font-mono text-[11px] font-medium text-cyan-300">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
                {PORTFOLIO_DATA.profile.location} •{" "}
                {PORTFOLIO_DATA.profile.availability}
              </div>

              <h1 className="mt-4 bg-gradient-to-r from-white via-slate-100 to-cyan-200 bg-clip-text text-4xl font-bold tracking-tight text-transparent sm:text-5xl">
                {PORTFOLIO_DATA.profile.name}
              </h1>
              <p className="mt-2 text-base font-medium text-[#c4b5fd] sm:text-lg">
                {PORTFOLIO_DATA.profile.role}
              </p>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#9ca3b2] sm:text-base">
                {PORTFOLIO_DATA.profile.bio}
              </p>
            </div>

            <div className="mt-7 space-y-5">
              {/* Studio Rig Badges */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {PORTFOLIO_DATA.profile.specs.slice(0, 3).map((spec) => (
                  <div
                    key={spec.label}
                    className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5"
                  >
                    <div className="font-mono text-[10px] uppercase text-slate-400">
                      {spec.label}
                    </div>
                    <div className="mt-0.5 text-xs font-semibold leading-snug text-white">
                      {spec.value}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-2.5">
                <a
                  href="#wesker"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-400 px-4 py-2.5 text-xs font-semibold text-slate-950 transition hover:bg-cyan-300"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Launch Wesker AI
                </a>
                <a
                  href="#projects"
                  className="rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/12"
                >
                  Explore Projects
                </a>
                <button
                  type="button"
                  onClick={() => {
                    roomAudio.playWhoosh();
                    onEnable3DMode();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-violet-400/35 bg-violet-500/12 px-4 py-2.5 text-xs font-semibold text-violet-200 transition hover:bg-violet-500/20"
                >
                  <Box className="h-3.5 w-3.5" />
                  Interactive 3D Room
                </button>
              </div>
            </div>
          </div>

          {/* Right Live Neuron + Hardware Telemetry Deck */}
          <div className="flex flex-col justify-between gap-4 rounded-3xl border border-cyan-400/25 bg-[#071020]/85 p-6 shadow-2xl backdrop-blur-xl">
            <WeskerNeuronVisualizer
              active={device.weskerStatus === "speaking"}
            />

            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                <div className="font-mono text-[10px] text-slate-400">
                  SPLIT AC CLIMATE
                </div>
                <div className="mt-1 font-mono text-lg font-bold text-cyan-300">
                  {device.acOn ? `${device.acTemp}°C COOL` : "STANDBY"}
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                <div className="font-mono text-[10px] text-slate-400">
                  CEILING FAN // PC RIG
                </div>
                <div className="mt-1 font-mono text-lg font-bold text-violet-300">
                  SPD {device.fanSpeed}/3 • {device.pcFanMode.toUpperCase()}
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#050a14]/90 p-3 font-mono text-[11px] text-cyan-200/90">
              <span className="text-slate-400">WESKER STREAM &gt; </span>
              {device.weskerLastReply}
            </div>
          </div>
        </section>

        {/* 2. AUTONOMOUS WESKER AI + LIVE HARDWARE CONTROL */}
        <section id="wesker" className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-cyan-400">
                Autonomous Spatial Intelligence
              </span>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Wesker AI &amp; Room Telemetry Cockpit
              </h2>
            </div>
            <p className="text-xs text-slate-400">
              Changes made here synchronize directly with 3D room hardware when you enter 3D Mode.
            </p>
          </div>

          <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
            <div className="h-[390px] rounded-3xl border border-cyan-400/25 bg-[#071020]/85 p-4 shadow-xl backdrop-blur-xl">
              <WeskerChatConsole hooks={weskerHooks} />
            </div>

            <div className="h-[390px] rounded-3xl border border-white/12 bg-[#071020]/85 p-4 shadow-xl backdrop-blur-xl">
              <RoomControlCenter hooks={weskerHooks} />
            </div>
          </div>
        </section>

        {/* 3. TECHNICAL STACK BENTO */}
        <section id="skills" className="space-y-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-violet-300">
                Engineering Capabilities
              </span>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Technical Stack &amp; Systems
              </h2>
              <p className="mt-1 text-sm text-[#9ca3b2]">
                {currentSkillCategory.description}
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {PORTFOLIO_DATA.skills.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    roomAudio.playTick();
                    setActiveSkillCat(cat.id);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                    cat.id === currentSkillCategory.id
                      ? "border-[#22d3ee]/60 bg-[#22d3ee]/18 text-white shadow-[0_0_18px_rgba(34,211,238,0.16)]"
                      : "border-white/10 bg-white/[0.03] text-[#9ca3b2] hover:text-white"
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" />
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {currentSkillCategory.items.map((skill) => (
              <div
                key={skill.name}
                className="group rounded-2xl border border-white/10 bg-[#080f1e]/75 p-5 transition hover:border-cyan-400/35 hover:bg-[#0a1428]/90"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-[#f5f7fa]">
                    {skill.name}
                  </h3>
                  <span className="rounded-full border border-cyan-400/30 bg-cyan-400/10 px-2.5 py-0.5 font-mono text-xs font-semibold text-[#22d3ee]">
                    {skill.proficiency}%
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#9ca3b2]">
                  {skill.context}
                </p>
                <div className="mt-3.5 h-2 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#22d3ee] via-[#38bdf8] to-[#8b5cf6] transition-all duration-500"
                    style={{ width: `${skill.proficiency}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 4. SPOTLIGHT CASE STUDIES + PROJECTS GRID */}
        <section id="projects" className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-cyan-400">
                Interactive Creations
              </span>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Selected Architecture &amp; WebGL Work
              </h2>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {PORTFOLIO_DATA.projects.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    roomAudio.playTick();
                    setSpotlightProject(p);
                  }}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                    spotlightProject.id === p.id
                      ? "border-cyan-400/60 bg-cyan-400/15 text-white"
                      : "border-white/10 bg-white/[0.03] text-slate-400 hover:text-white"
                  }`}
                >
                  {p.title}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Spotlight Card */}
          <div
            className="rounded-3xl border bg-[#081122]/85 p-6 shadow-2xl backdrop-blur-xl md:p-8"
            style={{ borderColor: `${spotlightProject.accentColor}44` }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className="rounded-full px-3 py-1 font-mono text-xs font-semibold uppercase"
                style={{
                  backgroundColor: `${spotlightProject.accentColor}20`,
                  color: spotlightProject.accentColor,
                }}
              >
                Featured Spotlight • {spotlightProject.category}
              </span>
              <span className="font-mono text-xs text-slate-400">
                {spotlightProject.year}
              </span>
            </div>

            <div className="mt-4 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
              <div>
                <h3 className="text-2xl font-bold text-white sm:text-3xl">
                  {spotlightProject.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                  {spotlightProject.details}
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {spotlightProject.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md border border-white/10 bg-white/[0.05] px-2.5 py-1 font-mono text-[11px] text-slate-200"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#050a14]/80 p-4">
                <div>
                  <div className="font-mono text-[10px] font-semibold uppercase text-cyan-300">
                    Engineering Highlights
                  </div>
                  <ul className="mt-2.5 space-y-2">
                    {spotlightProject.highlights.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex items-start gap-2 text-xs text-slate-300"
                      >
                        <span
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                          style={{
                            backgroundColor: spotlightProject.accentColor,
                          }}
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-white/10 pt-3">
                  <button
                    type="button"
                    onClick={() => setInspectedProject(spotlightProject)}
                    className="rounded-lg bg-cyan-400 px-3 py-1.5 text-xs font-semibold text-slate-950 transition hover:bg-cyan-300"
                  >
                    Full breakdown
                  </button>
                  <a
                    href={spotlightProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-cyan-300 hover:underline"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Live
                  </a>
                  <a
                    href={spotlightProject.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-300 hover:text-white"
                  >
                    <GitBranch className="h-3.5 w-3.5" />
                    Source
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. HOLOGRAPHIC CREDENTIALS ARCHIVE & EXPERIENCE TIMELINE */}
        <section id="certificates" className="space-y-6">
          <div>
            <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-violet-300">
              Verified Credentials &amp; Track Record
            </span>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Holo Certificates &amp; Experience Archive
            </h2>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            {/* Filterable Certificates Panel */}
            <div className="flex h-[390px] flex-col rounded-3xl border border-cyan-400/25 bg-[#071020]/85 p-5 shadow-xl backdrop-blur-xl">
              <div className="mb-3 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-cyan-300">
                  <Award className="h-4 w-4" />
                  CERTIFICATES ARCHIVE ({PORTFOLIO_DATA.certificates.length})
                </span>
                <span className="font-mono text-[10px] text-slate-400">
                  CLICK TO PROJECT ON 3D HOLO GLASS
                </span>
              </div>
              <div className="min-h-0 flex-1">
                <CertificatesArchiveApp />
              </div>
            </div>

            {/* Experience Milestones Timeline */}
            <div className="flex h-[390px] flex-col gap-3 overflow-y-auto rounded-3xl border border-white/12 bg-[#071020]/85 p-5 shadow-xl backdrop-blur-xl">
              <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-violet-300">
                <Briefcase className="h-4 w-4" />
                CAREER &amp; RECOGNITION TIMELINE
              </div>
              {PORTFOLIO_DATA.experience.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-white/10 bg-white/[0.03] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-cyan-300">
                      {item.period}
                    </span>
                    {item.metric && (
                      <span className="rounded-md border border-white/10 bg-white/[0.05] px-2 py-0.5 font-mono text-[10px] text-violet-300">
                        {item.metric}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1 text-sm font-semibold text-white">
                    {item.role}
                  </h3>
                  <p className="text-xs text-slate-400">{item.organization}</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                    {item.summary}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. INTERACTIVE WESKER TERMINAL */}
        <section id="terminal" className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-emerald-300">
                Direct Shell Interface
              </span>
              <h2 className="mt-1 flex items-center gap-2 text-2xl font-bold tracking-tight text-white">
                <TerminalIcon className="h-5 w-5 text-cyan-400" />
                <span>Wesker Studio Terminal (cmd.exe)</span>
              </h2>
            </div>
            <span className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-[10px] text-slate-300 sm:inline-flex">
              <Cpu className="h-3 w-3 text-cyan-400" />
              Try: neofetch, skills, ac 19, fan high
            </span>
          </div>

          <div className="h-[320px] overflow-hidden rounded-2xl border border-cyan-400/30 shadow-2xl">
            <WeskerTerminalPane hooks={weskerHooks} />
          </div>
        </section>

        {/* 7. CONTACT DOCK */}
        <section
          id="contact"
          className="rounded-3xl border border-white/12 bg-gradient-to-br from-[#0a1326]/90 to-[#060a14]/95 p-7 shadow-2xl sm:p-10"
        >
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div>
              <p className="font-mono text-xs font-semibold text-[#22d3ee]">
                {PORTFOLIO_DATA.profile.availability}
              </p>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#f5f7fa] sm:text-3xl">
                Let&apos;s build something tactile &amp; unforgettable
              </h2>
              <p className="mt-1 font-mono text-sm text-[#9ca3b2]">
                {PORTFOLIO_DATA.profile.email}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-2 rounded-xl bg-[#22d3ee] px-4 py-2.5 text-xs font-semibold text-[#050507] transition hover:bg-[#67e8f9]"
              >
                {emailCopied ? (
                  <>
                    <Check className="h-4 w-4" />
                    Email copied
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    Copy email
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  roomAudio.playWhoosh();
                  onEnable3DMode();
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/8 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/15"
              >
                <Box className="h-4 w-4 text-cyan-400" />
                Return to 3D Studio
              </button>
            </div>
          </div>

          <div className="mt-6 grid gap-2.5 border-t border-white/10 pt-6 sm:grid-cols-2 md:grid-cols-4">
            {PORTFOLIO_DATA.socials.map((social) => (
              <a
                key={social.id}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs text-[#cbd5e1] transition hover:border-[#22d3ee]/50 hover:bg-white/[0.06] hover:text-white"
              >
                <span className="shrink-0 whitespace-nowrap font-semibold text-[#f5f7fa]">
                  {social.label}
                </span>
                <span className="truncate text-right font-mono text-[11px] text-[#64748b]">
                  {social.handle}
                </span>
              </a>
            ))}
          </div>
        </section>
      </main>

      {/* Project Detail Modal */}
      {inspectedProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setInspectedProject(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={inspectedProject.title}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[82vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-white/15 bg-[#0a0c13]/95 p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p
                  className="text-xs font-medium"
                  style={{ color: inspectedProject.accentColor }}
                >
                  {inspectedProject.category} ({inspectedProject.year})
                </p>
                <h3 className="mt-1 text-2xl font-semibold text-[#f5f7fa]">
                  {inspectedProject.title}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close project details"
                onClick={() => setInspectedProject(null)}
                className="rounded-lg border border-white/10 bg-white/5 p-2 text-[#9ca3b2] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[#cbd5e1]">
              {inspectedProject.details}
            </p>
            <ul className="mt-4 space-y-2">
              {inspectedProject.highlights.map((bullet) => (
                <li
                  key={bullet}
                  className="flex items-start gap-2 text-xs text-[#9ca3b2]"
                >
                  <span
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: inspectedProject.accentColor }}
                  />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex gap-3 border-t border-white/10 pt-4">
              <a
                href={inspectedProject.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#22d3ee] px-4 py-2 text-xs font-semibold text-[#050507]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Open live site
              </a>
              <a
                href={inspectedProject.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-[#f5f7fa]"
              >
                <GitBranch className="h-3.5 w-3.5" />
                View repository
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
