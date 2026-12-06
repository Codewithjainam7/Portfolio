"use client";

import {
  Award,
  Briefcase,
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  GitBranch,
  Layers,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  PORTFOLIO_DATA,
  ProjectItem,
  STATIONS,
  StationId,
} from "@/data/portfolio";
import { roomAudio } from "@/lib/audio";
import { scrollStore } from "@/lib/scrollState";

interface HudOverlayProps {
  activeStationId: StationId;
  showScrollPrompt: boolean;
  selectedProject: ProjectItem;
  onSelectProject: (project: ProjectItem) => void;
  onEnableLiteMode: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export function HudOverlay({
  activeStationId,
  showScrollPrompt,
  selectedProject,
  onSelectProject,
  onEnableLiteMode,
  soundEnabled,
  onToggleSound,
}: HudOverlayProps) {
  const [activeSkillCat, setActiveSkillCat] = useState(
    PORTFOLIO_DATA.skills[0].id
  );
  const [inspectedProject, setInspectedProject] = useState<ProjectItem | null>(
    null
  );
  const [emailCopied, setEmailCopied] = useState(false);

  const progressBarRef = useRef<HTMLDivElement>(null);
  const progressValueRef = useRef<HTMLSpanElement>(null);

  // Direct DOM progress telemetry updates at 60 FPS without React re-renders
  useEffect(() => {
    return scrollStore.subscribe((smoothProgress) => {
      const clamped = Math.max(0, Math.min(1, smoothProgress));
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${clamped})`;
      }
      if (progressValueRef.current) {
        progressValueRef.current.textContent = `${Math.round(clamped * 100)}%`;
      }
    });
  }, []);

  const navStations = STATIONS.filter((s) => s.inNav);
  const activeStation =
    STATIONS.find((s) => s.id === activeStationId) ?? STATIONS[0];
  const currentSkillCategory =
    PORTFOLIO_DATA.skills.find((c) => c.id === activeSkillCat) ??
    PORTFOLIO_DATA.skills[0];

  const handleJumpStation = (progress: number, idx: number) => {
    setInspectedProject(null);
    roomAudio.playStationChime(idx);
    scrollStore.scrollToProgress(progress);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PORTFOLIO_DATA.profile.email);
      setEmailCopied(true);
      roomAudio.playTick(680, 0.05);
      setTimeout(() => setEmailCopied(false), 2400);
    } catch {
      // Fallback ignored if clipboard permissions restricted
    }
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-3 sm:p-5 md:p-7">
      {/* ==================== TOP FLOATING NAV BAR ==================== */}
      <header className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3">
          {/* Brand + Live Station Pill */}
          <button
            type="button"
            onClick={() => handleJumpStation(0, 0)}
            className="pointer-events-auto flex items-center gap-2.5 rounded-full border border-white/10 bg-[#080a10]/75 px-4 py-2 text-left backdrop-blur-md transition-colors hover:border-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22d3ee]"
          >
            <span className="h-2 w-2 rounded-full bg-[#22d3ee] shadow-[0_0_10px_#22d3ee]" />
            <span className="text-sm font-semibold tracking-tight text-[#f5f7fa]">
              {PORTFOLIO_DATA.profile.brand}
            </span>
            <span className="hidden text-xs text-[#64748b] sm:inline">/</span>
            <span className="hidden text-xs font-medium text-[#9ca3b2] sm:inline">
              {activeStation.title}
            </span>
          </button>

          {/* Center Station Pills (Tablet/Desktop) */}
          <nav
            aria-label="Room stations"
            className="pointer-events-auto hidden items-center gap-0.5 rounded-full border border-white/10 bg-[#080a10]/75 p-1 backdrop-blur-md md:flex lg:gap-1"
          >
            {navStations.map((station, idx) => {
              const isActive = station.id === activeStationId;
              return (
                <button
                  key={station.id}
                  type="button"
                  onClick={() => handleJumpStation(station.jumpProgress, idx + 1)}
                  className={`rounded-full px-2.5 py-1.5 text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22d3ee] lg:px-3.5 ${
                    isActive
                      ? "border border-[#22d3ee]/45 bg-[#22d3ee]/15 text-[#f5f7fa] shadow-[0_0_18px_rgba(34,211,238,0.18)]"
                      : "border border-transparent text-[#9ca3b2] hover:bg-white/5 hover:text-[#f5f7fa]"
                  }`}
                >
                  {station.label}
                </button>
              );
            })}
          </nav>

          {/* Right Controls: Sound & 2D Mode */}
          <div className="pointer-events-auto flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleSound}
              aria-pressed={soundEnabled}
              aria-label={soundEnabled ? "Mute ambient audio" : "Enable ambient audio"}
              className={`flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-medium backdrop-blur-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22d3ee] ${
                soundEnabled
                  ? "border-[#22d3ee]/45 bg-[#22d3ee]/15 text-[#f5f7fa]"
                  : "border-white/10 bg-[#080a10]/75 text-[#9ca3b2] hover:border-white/25 hover:text-[#f5f7fa]"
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
                roomAudio.playTick(480, 0.04);
                onEnableLiteMode();
              }}
              className="flex items-center gap-1.5 rounded-full border border-white/10 bg-[#080a10]/75 px-3.5 py-2 text-xs font-medium text-[#f5f7fa] backdrop-blur-md transition-colors hover:border-[#8b5cf6]/60 hover:bg-[#8b5cf6]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22d3ee]"
            >
              <Layers className="h-3.5 w-3.5 text-[#8b5cf6]" />
              <span>2D Mode</span>
            </button>
          </div>
        </div>

        {/* Compact Mobile Station Jump Row */}
        <nav
          aria-label="Mobile station jump"
          className="pointer-events-auto flex items-center gap-1 overflow-x-auto rounded-full border border-white/10 bg-[#080a10]/75 p-1 backdrop-blur-md md:hidden"
        >
          {navStations.map((station, idx) => {
            const isActive = station.id === activeStationId;
            return (
              <button
                key={station.id}
                type="button"
                onClick={() => handleJumpStation(station.jumpProgress, idx + 1)}
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  isActive
                    ? "bg-[#22d3ee]/20 text-[#f5f7fa]"
                    : "text-[#9ca3b2] hover:text-[#f5f7fa]"
                }`}
              >
                {station.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* ==================== STATION HUD PANELS ==================== */}
      <div className="relative flex-1">
        {/* Station 0: Scroll to Enter Prompt */}
        <div
          className={`absolute bottom-10 left-1/2 -translate-x-1/2 transition-all duration-500 ${
            activeStationId === "door" && showScrollPrompt
              ? "translate-y-0 opacity-100"
              : "pointer-events-none translate-y-3 opacity-0"
          }`}
        >
          <button
            type="button"
            onClick={() => handleJumpStation(0.25, 1)}
            className="pointer-events-auto group flex items-center gap-2.5 rounded-full border border-[#22d3ee]/35 bg-[#080a10]/80 px-5 py-2.5 text-sm font-medium text-[#f5f7fa] shadow-[0_0_28px_rgba(34,211,238,0.16)] backdrop-blur-md transition-all hover:border-[#22d3ee]/70 hover:bg-[#22d3ee]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22d3ee]"
          >
            <span>Scroll to enter</span>
            <ChevronDown className="h-4 w-4 animate-bounce text-[#22d3ee]" />
          </button>
        </div>

        {/* Station 1: Intro (Bottom-Left so Ultrawide Monitor stays clear) */}
        <section
          aria-hidden={activeStationId !== "intro"}
          data-lenis-prevent
          className={`absolute bottom-5 left-0 max-h-[44vh] w-full overflow-y-auto rounded-2xl border border-white/10 bg-[#080a10]/78 p-5 shadow-2xl backdrop-blur-md transition-all duration-500 md:bottom-7 md:max-h-none md:max-w-[380px] md:p-5 xl:max-w-md xl:p-6 ${
            activeStationId === "intro"
              ? "pointer-events-auto translate-y-0 opacity-100"
              : "pointer-events-none translate-y-4 opacity-0"
          }`}
        >
          <p className="text-xs font-medium text-[#22d3ee]">
            {PORTFOLIO_DATA.profile.location}
          </p>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-[#f5f7fa] sm:text-3xl">
            {PORTFOLIO_DATA.profile.name}
          </h1>
          <p className="mt-1 text-sm font-medium text-[#c4b5fd]">
            {PORTFOLIO_DATA.profile.role}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-[#9ca3b2]">
            {PORTFOLIO_DATA.profile.bio}
          </p>

          <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/10 pt-4">
            {PORTFOLIO_DATA.profile.specs.map((spec) => (
              <div key={spec.label}>
                <div className="text-[11px] text-[#64748b]">{spec.label}</div>
                <div className="mt-0.5 text-xs font-medium text-[#f5f7fa]">
                  {spec.value}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => handleJumpStation(0.66, 3)}
              className="rounded-lg bg-[#22d3ee] px-4 py-2 text-xs font-semibold text-[#050507] transition-colors hover:bg-[#67e8f9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22d3ee]"
            >
              Inspect projects
            </button>
            <button
              type="button"
              onClick={() => handleJumpStation(0.96, 5)}
              className="rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-[#f5f7fa] transition-colors hover:border-white/30 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22d3ee]"
            >
              Contact terminal
            </button>
          </div>
        </section>

        {/* Station 2: Skills (Docked Right so Glass PC Rig & Pegboard on Left stay visible) */}
        <section
          aria-hidden={activeStationId !== "skills"}
          data-lenis-prevent
          className={`absolute bottom-5 right-0 max-h-[45vh] w-full overflow-y-auto rounded-2xl border border-white/10 bg-[#080a10]/80 p-5 shadow-2xl backdrop-blur-md transition-all duration-500 md:bottom-7 md:max-h-none md:max-w-[390px] md:p-5 xl:max-w-[445px] xl:p-6 ${
            activeStationId === "skills"
              ? "pointer-events-auto translate-y-0 opacity-100"
              : "pointer-events-none translate-y-4 opacity-0"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-[#f5f7fa]">
                Technical Stack
              </h2>
              <p className="mt-0.5 text-xs text-[#9ca3b2]">
                {currentSkillCategory.description}
              </p>
            </div>
          </div>

          {/* Category Filter Tabs */}
          <div className="mt-4 flex flex-wrap gap-1.5">
            {PORTFOLIO_DATA.skills.map((cat) => {
              const active = cat.id === currentSkillCategory.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    roomAudio.playTick(540, 0.03);
                    setActiveSkillCat(cat.id);
                  }}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? "border-[#22d3ee]/50 bg-[#22d3ee]/15 text-[#f5f7fa]"
                      : "border-white/10 bg-white/[0.03] text-[#9ca3b2] hover:text-[#f5f7fa]"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          <div className="mt-4 space-y-3">
            {currentSkillCategory.items.map((skill) => (
              <div
                key={skill.name}
                className="rounded-xl border border-white/8 bg-white/[0.03] p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-[#f5f7fa]">
                    {skill.name}
                  </span>
                  <span className="font-mono text-xs text-[#22d3ee]">
                    {skill.proficiency}%
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#9ca3b2]">{skill.context}</p>
                <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#22d3ee] to-[#8b5cf6] transition-all duration-500"
                    style={{ width: `${skill.proficiency}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Station 3: Projects (Docked Left so Desk Hologram & Side Display on Right stay clear) */}
        <section
          aria-hidden={activeStationId !== "projects"}
          data-lenis-prevent
          className={`absolute bottom-5 left-0 max-h-[46vh] w-full overflow-y-auto rounded-2xl border border-white/10 bg-[#080a10]/82 p-5 shadow-2xl backdrop-blur-md transition-all duration-500 md:bottom-7 md:max-h-[75vh] md:max-w-[395px] md:p-5 xl:max-w-[455px] xl:p-6 ${
            activeStationId === "projects"
              ? "pointer-events-auto translate-y-0 opacity-100"
              : "pointer-events-none translate-y-4 opacity-0"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-[#f5f7fa]">
                Selected Work
              </h2>
              <p className="mt-0.5 text-xs text-[#9ca3b2]">
                Select a project to update the desk hologram
              </p>
            </div>
            <Sparkles className="h-4 w-4 text-[#22d3ee]" />
          </div>

          {/* Interactive Project Selector List */}
          <div className="mt-3.5 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {PORTFOLIO_DATA.projects.map((project) => {
              const isSelected = project.id === selectedProject.id;
              return (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => {
                    roomAudio.playTick(600, 0.035);
                    onSelectProject(project);
                  }}
                  className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left transition-all ${
                    isSelected
                      ? "border-white/25 bg-white/10 text-[#f5f7fa]"
                      : "border-white/8 bg-white/[0.025] text-[#9ca3b2] hover:border-white/20 hover:text-[#f5f7fa]"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold">
                      {project.title}
                    </div>
                    <div className="truncate text-[11px] text-[#64748b]">
                      {project.category}
                    </div>
                  </div>
                  <span
                    className="ml-2 h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: project.accentColor }}
                  />
                </button>
              );
            })}
          </div>

          {/* Active Project Summary Card */}
          <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.03] p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-semibold text-[#f5f7fa]">
                  {selectedProject.title}
                </h3>
                <div className="mt-0.5 flex items-center gap-2 text-xs text-[#9ca3b2]">
                  <span>{selectedProject.category}</span>
                  <span className="text-[#64748b]">{selectedProject.year}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  roomAudio.playTick(660, 0.04);
                  setInspectedProject(selectedProject);
                }}
                className="shrink-0 rounded-lg border border-[#22d3ee]/40 bg-[#22d3ee]/15 px-3 py-1.5 text-xs font-medium text-[#f5f7fa] transition-colors hover:bg-[#22d3ee]/25"
              >
                Read breakdown
              </button>
            </div>

            <p className="mt-2.5 text-xs leading-relaxed text-[#cbd5e1]">
              {selectedProject.summary}
            </p>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {selectedProject.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] text-[#9ca3b2]"
                >
                  {tag}
                </span>
              ))}
            </div>

            <div className="mt-3.5 flex items-center gap-3 border-t border-white/10 pt-3">
              <a
                href={selectedProject.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#22d3ee] hover:underline"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Live preview
              </a>
              <a
                href={selectedProject.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#cbd5e1] hover:text-white hover:underline"
              >
                <GitBranch className="h-3.5 w-3.5" />
                Source code
              </a>
            </div>
          </div>
        </section>

        {/* Station 4: Experience & Wins (Docked Bottom-Left while Backlit Shelf sits Right) */}
        <section
          aria-hidden={activeStationId !== "experience"}
          data-lenis-prevent
          className={`absolute bottom-5 left-0 max-h-[45vh] w-full overflow-y-auto rounded-2xl border border-white/10 bg-[#080a10]/80 p-5 shadow-2xl backdrop-blur-md transition-all duration-500 md:bottom-7 md:max-h-[78vh] md:max-w-[395px] md:p-5 xl:max-w-[455px] xl:p-6 ${
            activeStationId === "experience"
              ? "pointer-events-auto translate-y-0 opacity-100"
              : "pointer-events-none translate-y-4 opacity-0"
          }`}
        >
          <h2 className="text-xl font-semibold tracking-tight text-[#f5f7fa]">
            Experience & Milestones
          </h2>
          <p className="mt-0.5 text-xs text-[#9ca3b2]">
            Engineering leadership and technical recognition
          </p>

          <div className="mt-3.5 space-y-2.5">
            {PORTFOLIO_DATA.experience.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-white/8 bg-white/[0.03] p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#22d3ee]">
                    {item.type === "award" ? (
                      <Award className="h-3.5 w-3.5 text-[#8b5cf6]" />
                    ) : (
                      <Briefcase className="h-3.5 w-3.5 text-[#22d3ee]" />
                    )}
                    {item.period}
                  </span>
                  {item.metric && (
                    <span className="rounded-md bg-white/[0.06] px-2 py-0.5 font-mono text-[11px] text-[#c4b5fd]">
                      {item.metric}
                    </span>
                  )}
                </div>
                <h3 className="mt-1 text-sm font-semibold text-[#f5f7fa]">
                  {item.role}
                </h3>
                <p className="text-xs text-[#9ca3b2]">{item.organization}</p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#cbd5e1]">
                  {item.summary}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Station 5: Contact (Compact Bottom-Center Glass Deck below wide room shot) */}
        <section
          aria-hidden={activeStationId !== "contact"}
          data-lenis-prevent
          className={`absolute bottom-6 left-1/2 max-h-[45vh] w-full -translate-x-1/2 overflow-y-auto rounded-2xl border border-white/10 bg-[#080a10]/82 p-5 shadow-2xl backdrop-blur-md transition-all duration-500 md:bottom-8 md:max-h-none md:max-w-2xl md:p-6 ${
            activeStationId === "contact"
              ? "pointer-events-auto translate-y-0 opacity-100"
              : "pointer-events-none translate-y-4 opacity-0"
          }`}
        >
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#22d3ee]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#22d3ee]" />
                {PORTFOLIO_DATA.profile.availability}
              </span>
              <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#f5f7fa]">
                Let&apos;s build something tactile
              </h2>
              <p className="mt-1 text-xs text-[#9ca3b2]">
                {PORTFOLIO_DATA.profile.email}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#22d3ee] px-3.5 py-2 text-xs font-semibold text-[#050507] transition-colors hover:bg-[#67e8f9]"
              >
                {emailCopied ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Email copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy email
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => handleJumpStation(0, 0)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-[#f5f7fa] transition-colors hover:bg-white/10"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Back to door
              </button>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-4">
            {PORTFOLIO_DATA.socials.map((social) => (
              <a
                key={social.id}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-[#cbd5e1] transition-colors hover:border-[#22d3ee]/45 hover:text-[#f5f7fa]"
              >
                <span className="font-medium text-[#f5f7fa]">{social.label}</span>
                <span className="text-[#64748b]">{social.handle}</span>
              </a>
            ))}
          </div>
        </section>
      </div>

      {/* ==================== BOTTOM PROGRESS TELEMETRY ==================== */}
      <footer className="flex items-center justify-end">
        <div className="flex items-center gap-3 rounded-full border border-white/10 bg-[#080a10]/70 px-3.5 py-1.5 backdrop-blur-md">
          <div className="h-[2px] w-20 overflow-hidden rounded-full bg-white/10">
            <div
              ref={progressBarRef}
              className="h-full w-full origin-left bg-gradient-to-r from-[#22d3ee] to-[#8b5cf6]"
              style={{ transform: "scaleX(0)" }}
            />
          </div>
          <span
            ref={progressValueRef}
            className="w-8 text-right font-mono text-[11px] tabular-nums text-[#9ca3b2]"
          >
            0%
          </span>
        </div>
      </footer>

      {/* ==================== SCROLL-ISOLATED PROJECT DETAIL MODAL ==================== */}
      {inspectedProject && (
        <div
          className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setInspectedProject(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={inspectedProject.title}
            data-lenis-prevent
            onClick={(e) => e.stopPropagation()}
            className="max-h-[82vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-white/15 bg-[#0a0c13]/95 p-6 shadow-2xl backdrop-blur-xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p
                  className="text-xs font-medium"
                  style={{ color: inspectedProject.accentColor }}
                >
                  {inspectedProject.category} ({inspectedProject.year})
                </p>
                <h3 className="mt-1 text-2xl font-semibold tracking-tight text-[#f5f7fa]">
                  {inspectedProject.title}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close project details"
                onClick={() => setInspectedProject(null)}
                className="rounded-lg border border-white/10 bg-white/5 p-2 text-[#9ca3b2] transition-colors hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#cbd5e1]">
              {inspectedProject.details}
            </p>

            <div className="mt-5">
              <h4 className="text-xs font-semibold text-[#f5f7fa]">
                Engineering highlights
              </h4>
              <ul className="mt-2.5 space-y-2">
                {inspectedProject.highlights.map((bullet) => (
                  <li
                    key={bullet}
                    className="flex items-start gap-2.5 text-xs leading-relaxed text-[#9ca3b2]"
                  >
                    <span
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: inspectedProject.accentColor }}
                    />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5 flex flex-wrap gap-1.5">
              {inspectedProject.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs text-[#cbd5e1]"
                >
                  {tag}
                </span>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap gap-3 border-t border-white/10 pt-5">
              <a
                href={inspectedProject.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-[#22d3ee] px-4 py-2 text-xs font-semibold text-[#050507] transition-colors hover:bg-[#67e8f9]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Open live site
              </a>
              <a
                href={inspectedProject.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-[#f5f7fa] transition-colors hover:bg-white/10"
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
