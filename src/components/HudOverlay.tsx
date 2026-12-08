"use client";

import {
  ChevronDown,
  ChevronRight,
  Check,
  ChevronLeft,
  Copy,
  Cpu,
  ExternalLink,
  GitBranch,
  Laptop,
  Layers,
  Monitor,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  PORTFOLIO_DATA,
  ProjectItem,
  SkillCategory,
  STATIONS,
  StationId,
} from "@/data/portfolio";
import { roomAudio } from "@/lib/audio";
import { roomControlStore } from "@/lib/roomControlStore";
import { RoomMoodMode, scrollStore } from "@/lib/scrollState";

interface HudOverlayProps {
  activeStationId: StationId;
  showScrollPrompt: boolean;
  isInteractingWithPc: boolean;
  isInteractingWithRig: boolean;
  isInteractingWithLaptop: boolean;
  isInteractingWithGlass: boolean;
  onTogglePcMode: () => void;
  onToggleRigMode: () => void;
  onToggleLaptopMode: () => void;
  onToggleGlassMode: () => void;
  onExitLocks: () => void;
  activeSkillCategory: SkillCategory;
  onSelectSkillCategory: (cat: SkillCategory) => void;
  selectedProject: ProjectItem;
  onSelectProject: (project: ProjectItem) => void;
  inspectedProject: ProjectItem | null;
  onInspectProject: (project: ProjectItem | null) => void;
  onEnableLiteMode: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export function HudOverlay({
  activeStationId,
  showScrollPrompt,
  isInteractingWithPc,
  isInteractingWithRig,
  isInteractingWithLaptop,
  isInteractingWithGlass,
  onTogglePcMode,
  onToggleRigMode,
  onToggleLaptopMode,
  onToggleGlassMode,
  onExitLocks,
  activeSkillCategory,
  onSelectSkillCategory,
  selectedProject,
  onSelectProject,
  inspectedProject,
  onInspectProject,
  onEnableLiteMode,
  soundEnabled,
  onToggleSound,
}: HudOverlayProps) {
  const [emailCopied, setEmailCopied] = useState(false);
  const [moodMode, setMoodMode] = useState<RoomMoodMode>("auto");
  const [device, setDevice] = useState(() => roomControlStore.getState());

  useEffect(() => {
    return roomControlStore.subscribe((next) => {
      setDevice(next);
      setMoodMode(next.moodMode);
    });
  }, []);

  const handleCycleMood = () => {
    const order: RoomMoodMode[] = ["auto", "cyber", "amber", "violet"];
    const next = order[(order.indexOf(moodMode) + 1) % order.length];
    scrollStore.moodMode = next;
    roomControlStore.update({ moodMode: next });
    setMoodMode(next);
    roomAudio.playTick();
  };

  const progressBarRef = useRef<HTMLDivElement>(null);
  const progressValueRef = useRef<HTMLSpanElement>(null);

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

  const handleJumpStation = (progress: number) => {
    onInspectProject(null);
    if (
      isInteractingWithPc ||
      isInteractingWithRig ||
      isInteractingWithLaptop ||
      isInteractingWithGlass
    ) {
      onExitLocks();
    }
    roomAudio.playWhoosh();
    scrollStore.scrollToProgress(progress);
  };

  const stepCert = (delta: number) => {
    roomAudio.playTick();
    const total = PORTFOLIO_DATA.certificates.length;
    const nextIdx = (device.activeCertIndex + delta + total) % total;
    const cert = PORTFOLIO_DATA.certificates[nextIdx];
    roomControlStore.update({ activeCertIndex: nextIdx });
    roomControlStore.pulseWesker(
      `Displaying "${cert.title}" (${nextIdx + 1}/${total}) on Holo Glass.`
    );
  };

  const renderZoomPill = () => (
    <div className="flex items-center gap-1 rounded-full border border-white/15 bg-white/8 px-2 py-1 text-[11px] font-mono text-[#e2e8f0]">
      <button
        type="button"
        onClick={() => {
          roomAudio.playTick();
          roomControlStore.adjustZoom(-0.15);
        }}
        title="Zoom out screen"
        aria-label="Zoom out screen"
        className="rounded-full p-0.5 hover:bg-white/15"
      >
        <ZoomOut className="h-3.5 w-3.5" />
      </button>
      <span className="min-w-[38px] text-center text-[#38bdf8]">
        {Math.round(device.screenZoom * 100)}%
      </span>
      <button
        type="button"
        onClick={() => {
          roomAudio.playTick();
          roomControlStore.adjustZoom(0.15);
        }}
        title="Zoom in screen"
        aria-label="Zoom in screen"
        className="rounded-full p-0.5 hover:bg-white/15"
      >
        <ZoomIn className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        onClick={() => {
          roomAudio.playTick();
          roomControlStore.resetZoom();
        }}
        title="Reset screen zoom"
        aria-label="Reset screen zoom"
        className="rounded-full p-0.5 text-[#94a3b8] hover:bg-white/15 hover:text-white"
      >
        <RotateCcw className="h-3 w-3" />
      </button>
    </div>
  );

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PORTFOLIO_DATA.profile.email);
      setEmailCopied(true);
      roomAudio.playTick();
      setTimeout(() => setEmailCopied(false), 2400);
    } catch {
      // Ignore clipboard restriction
    }
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-3 sm:p-5 md:p-6">
      {/* ==================== TOP FLOATING NAV BAR ==================== */}
      <header className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => handleJumpStation(0)}
            className="pointer-events-auto flex items-center gap-2.5 rounded-full border border-white/10 bg-[#080b12]/72 px-4 py-2 text-left shadow-[0_8px_32px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl transition-colors hover:border-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22d3ee]"
          >
            <span className="h-2 w-2 rounded-full bg-[#22d3ee] shadow-[0_0_10px_#22d3ee]" />
            <span className="text-sm font-semibold tracking-tight text-[#f5f7fa]">
              {PORTFOLIO_DATA.profile.brand}
            </span>
            <span className="hidden font-mono text-[11px] text-[#475569] sm:inline">/</span>
            <span className="hidden text-xs font-medium tracking-wide text-[#9ca3b2] sm:inline">
              {isInteractingWithPc
                ? "Windows 11 OS"
                : isInteractingWithRig
                ? "PC Rig LCD OS"
                : isInteractingWithLaptop
                ? "Projects OS"
                : isInteractingWithGlass
                ? "Wesker Holo Glass"
                : activeStation.title}
            </span>
          </button>

          <nav
            aria-label="Room stations"
            className="pointer-events-auto hidden items-center gap-0.5 rounded-full border border-white/10 bg-[#080b12]/72 p-1 shadow-[0_8px_32px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl md:flex lg:gap-1"
          >
            {navStations.map((station, sIdx) => {
              const isActive = station.id === activeStationId;
              return (
                <button
                  key={station.id}
                  type="button"
                  onClick={() => handleJumpStation(station.jumpProgress)}
                  className={`flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22d3ee] lg:px-3.5 ${
                    isActive
                      ? "border border-[#22d3ee]/45 bg-[#22d3ee]/14 text-[#f5f7fa] shadow-[0_0_18px_rgba(34,211,238,0.16)]"
                      : "border border-transparent text-[#9ca3b2] hover:bg-white/5 hover:text-[#f5f7fa]"
                  }`}
                >
                  <span
                    className={`hidden font-mono text-[10px] tabular-nums xl:inline ${
                      isActive ? "text-[#22d3ee]" : "text-[#64748b]"
                    }`}
                  >
                    0{sIdx + 1}
                  </span>
                  <span>{station.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={handleCycleMood}
              title="Cycle room lighting mood"
              className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-medium shadow-[0_8px_24px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.07)] backdrop-blur-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22d3ee] sm:px-3 sm:py-2 ${
                moodMode === "auto"
                  ? "border-white/10 bg-[#080b12]/72 text-[#9ca3b2] hover:border-white/25 hover:text-[#f5f7fa]"
                  : moodMode === "amber"
                  ? "border-[#fbbf24]/50 bg-[#fbbf24]/15 text-[#fef3c7]"
                  : moodMode === "violet"
                  ? "border-[#a78bfa]/50 bg-[#a78bfa]/15 text-[#ede9fe]"
                  : "border-[#22d3ee]/50 bg-[#22d3ee]/15 text-[#cffafe]"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span className="hidden capitalize sm:inline">{moodMode === "auto" ? "Mood" : moodMode}</span>
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              aria-pressed={soundEnabled}
              aria-label={soundEnabled ? "Mute UI sound" : "Enable subtle UI sound"}
              className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-medium shadow-[0_8px_24px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.07)] backdrop-blur-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22d3ee] sm:px-3 sm:py-2 ${
                soundEnabled
                  ? "border-[#22d3ee]/45 bg-[#22d3ee]/14 text-[#f5f7fa]"
                  : "border-white/10 bg-[#080b12]/72 text-[#9ca3b2] hover:border-white/25 hover:text-[#f5f7fa]"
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
                roomAudio.playTick();
                onEnableLiteMode();
              }}
              className="flex items-center gap-1.5 rounded-full border border-white/10 bg-[#080b12]/72 px-2.5 py-1.5 text-xs font-medium text-[#f5f7fa] shadow-[0_8px_24px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.07)] backdrop-blur-xl transition-colors hover:border-[#8b5cf6]/60 hover:bg-[#8b5cf6]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22d3ee] sm:px-3.5 sm:py-2"
            >
              <Layers className="h-3.5 w-3.5 text-[#8b5cf6]" />
              <span>2D Mode</span>
            </button>
          </div>
        </div>

        <nav
          aria-label="Mobile station jump"
          className="pointer-events-auto flex items-center gap-1 overflow-x-auto rounded-full border border-white/12 bg-[#0c0f18]/75 p-1 backdrop-blur-md md:hidden"
        >
          {navStations.map((station) => {
            const isActive = station.id === activeStationId;
            return (
              <button
                key={station.id}
                type="button"
                onClick={() => handleJumpStation(station.jumpProgress)}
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

      {/* ==================== MINIMAL CONTEXTUAL STATION DOCKS ==================== */}
      <div className="relative flex-1">
        {/* Desktop Right-Edge Architectural Spatial Depth Rail */}
        <aside
          aria-label="Spatial index"
          className="pointer-events-auto absolute right-0 top-1/2 hidden -translate-y-1/2 flex-col items-end gap-2.5 lg:flex"
        >
          {navStations.map((station, idx) => {
            const isActive = station.id === activeStationId;
            return (
              <button
                key={station.id}
                type="button"
                onClick={() => handleJumpStation(station.jumpProgress)}
                className="group flex items-center gap-2 py-0.5 text-right focus-visible:outline-none"
              >
                <span
                  className={`font-mono text-[10px] uppercase tracking-[0.14em] transition-all ${
                    isActive
                      ? "text-[#22d3ee] opacity-100"
                      : "text-[#9ca3b2] opacity-0 group-hover:opacity-90"
                  }`}
                >
                  0{idx + 1} · {station.label}
                </span>
                <span
                  className={`h-[2px] rounded-full transition-all duration-300 ${
                    isActive
                      ? "w-6 bg-[#22d3ee] shadow-[0_0_10px_#22d3ee]"
                      : "w-2.5 bg-white/25 group-hover:w-4 group-hover:bg-white/60"
                  }`}
                />
              </button>
            );
          })}
        </aside>

        {/* Station 0: Scroll to Enter */}
        <div
          className={`absolute bottom-11 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 transition-all duration-500 sm:bottom-7 sm:gap-2.5 ${
            activeStationId === "door" && showScrollPrompt
              ? "translate-y-0 opacity-100"
              : "pointer-events-none translate-y-3 opacity-0"
          }`}
        >
          <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#94a3b8]/85">
            {PORTFOLIO_DATA.profile.name} · Interactive Studio
          </span>
          <button
            type="button"
            onClick={() => handleJumpStation(0.25)}
            className="pointer-events-auto flex items-center gap-2.5 rounded-full border border-[#22d3ee]/40 bg-[#080b12]/78 px-5 py-2.5 text-sm font-medium text-[#f5f7fa] shadow-[0_0_32px_rgba(34,211,238,0.18),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl transition-all hover:border-[#22d3ee]/75 hover:bg-[#22d3ee]/14"
          >
            <span>Scroll to enter</span>
            <ChevronDown className="h-4 w-4 animate-bounce text-[#22d3ee]" />
          </button>
        </div>

        {/* Station 1: Intro Action Dock + Interact with PC / Exit PC Toggle */}
        <div
          aria-hidden={activeStationId !== "intro"}
          className={`absolute bottom-10 left-1/2 flex w-fit max-w-[95vw] -translate-x-1/2 flex-wrap items-center justify-center gap-2 rounded-2xl border border-white/12 bg-[#0c0f18]/85 px-3 py-2 shadow-xl backdrop-blur-md transition-all duration-200 sm:bottom-4 sm:rounded-full ${
            activeStationId === "intro"
              ? "pointer-events-auto translate-y-0 opacity-100"
              : "pointer-events-none translate-y-4 opacity-0"
          }`}
        >
          <button
            type="button"
            onClick={() => {
              roomAudio.playTick();
              onTogglePcMode();
            }}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              isInteractingWithPc
                ? "border border-[#f87171]/45 bg-[#ef4444]/20 text-[#fecaca] hover:bg-[#ef4444]/30"
                : "bg-[#22d3ee] text-[#050507] hover:bg-[#67e8f9]"
            }`}
          >
            <Monitor className="h-3.5 w-3.5" />
            <span>{isInteractingWithPc ? "Exit PC (Esc)" : "Interact with PC"}</span>
          </button>

          {isInteractingWithPc && renderZoomPill()}

          {!isInteractingWithPc && (
            <>
              <button
                type="button"
                onClick={() => handleJumpStation(0.45)}
                className="inline-flex items-center gap-1 rounded-full border border-white/12 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-[#f5f7fa] transition-colors hover:bg-white/10"
              >
                <span>Inspect PC rig</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleJumpStation(0.66)}
                className="hidden rounded-full border border-white/12 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-[#f5f7fa] transition-colors hover:bg-white/10 sm:inline-flex"
              >
                Projects
              </button>
            </>
          )}
        </div>

        {/* Station 2: Skills Category Dock + Interactive PC Rig LCD Focus */}
        <div
          aria-hidden={activeStationId !== "skills"}
          className={`absolute bottom-10 left-1/2 flex w-fit max-w-[95vw] -translate-x-1/2 flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-white/12 bg-[#0c0f18]/85 p-2 shadow-xl backdrop-blur-md transition-all duration-200 sm:bottom-5 sm:rounded-full ${
            activeStationId === "skills"
              ? "pointer-events-auto translate-y-0 opacity-100"
              : "pointer-events-none translate-y-4 opacity-0"
          }`}
        >
          <button
            type="button"
            onClick={() => {
              roomAudio.playTick();
              onToggleRigMode();
            }}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              isInteractingWithRig
                ? "border border-[#f87171]/45 bg-[#ef4444]/20 text-[#fecaca] hover:bg-[#ef4444]/30"
                : "bg-[#22d3ee] text-[#050507] hover:bg-[#67e8f9]"
            }`}
          >
            <Cpu className="h-3.5 w-3.5" />
            <span>
              {isInteractingWithRig ? "Exit PC Rig (Esc)" : "Interact with PC Rig"}
            </span>
          </button>

          {isInteractingWithRig && renderZoomPill()}

          {!isInteractingWithRig &&
            PORTFOLIO_DATA.skills.map((cat) => {
              const active = cat.id === activeSkillCategory.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    roomAudio.playTick();
                    onSelectSkillCategory(cat);
                  }}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? "border-[#22d3ee]/55 bg-[#22d3ee]/20 text-[#f5f7fa]"
                      : "border-transparent text-[#9ca3b2] hover:bg-white/5 hover:text-[#f5f7fa]"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          <button
            type="button"
            onClick={() => handleJumpStation(0.66)}
            className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-[#f5f7fa] transition-colors hover:bg-white/15"
          >
            <span>Projects</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Station 3: Projects Switcher Dock + Interact with Laptop */}
        <div
          aria-hidden={activeStationId !== "projects"}
          className={`absolute bottom-10 left-1/2 flex w-[94vw] max-w-2xl -translate-x-1/2 flex-col gap-2 rounded-2xl border border-white/12 bg-[#0c0f18]/85 p-2.5 shadow-xl backdrop-blur-md transition-all duration-200 sm:bottom-4 ${
            activeStationId === "projects"
              ? "pointer-events-auto translate-y-0 opacity-100"
              : "pointer-events-none translate-y-4 opacity-0"
          }`}
        >
          {!isInteractingWithLaptop && (
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {PORTFOLIO_DATA.projects.map((project, idx) => {
                const isSelected = project.id === selectedProject.id;
                return (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => {
                      roomAudio.playTick();
                      onSelectProject(project);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                      isSelected
                        ? "border-white/30 bg-white/12 text-[#f5f7fa]"
                        : "border-white/8 bg-white/[0.03] text-[#9ca3b2] hover:text-[#f5f7fa]"
                    }`}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: project.accentColor }}
                    />
                    <span>
                      {idx + 1}. {project.title}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          <div
            className={`flex flex-wrap items-center justify-between gap-2 px-1 ${
              isInteractingWithLaptop ? "" : "border-t border-white/10 pt-2"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  roomAudio.playTick();
                  onToggleLaptopMode();
                }}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold transition-colors ${
                  isInteractingWithLaptop
                    ? "border border-[#f87171]/45 bg-[#ef4444]/20 text-[#fecaca] hover:bg-[#ef4444]/30"
                    : "bg-[#22d3ee] text-[#050507] hover:bg-[#67e8f9]"
                }`}
              >
                <Laptop className="h-3.5 w-3.5" />
                <span>
                  {isInteractingWithLaptop
                    ? "Exit Laptop (Esc)"
                    : "Interact with Laptop"}
                </span>
              </button>

              {isInteractingWithLaptop && renderZoomPill()}

              <a
                href={selectedProject.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#22d3ee] hover:underline"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Live
              </a>
              <a
                href={selectedProject.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#cbd5e1] hover:text-white hover:underline"
              >
                <GitBranch className="h-3.5 w-3.5" />
                Source
              </a>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  roomAudio.playTick();
                  onInspectProject(selectedProject);
                }}
                className="rounded-full border border-[#22d3ee]/45 bg-[#22d3ee]/15 px-3.5 py-1 text-xs font-medium text-[#f5f7fa] transition-colors hover:bg-[#22d3ee]/25"
              >
                Read breakdown
              </button>
              <button
                type="button"
                onClick={() => handleJumpStation(0.84)}
                className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-[#f5f7fa] transition-colors hover:bg-white/15"
              >
                <span>Experience</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Station 4: Wesker Holo Glass & Unlimited Certificates Dock */}
        <div
          aria-hidden={activeStationId !== "experience"}
          className={`absolute bottom-10 left-1/2 flex w-fit max-w-[95vw] -translate-x-1/2 flex-wrap items-center justify-center gap-2 rounded-2xl border border-white/12 bg-[#0c0f18]/85 px-3 py-2 shadow-xl backdrop-blur-md transition-all duration-200 sm:bottom-5 sm:rounded-full ${
            activeStationId === "experience"
              ? "pointer-events-auto translate-y-0 opacity-100"
              : "pointer-events-none translate-y-4 opacity-0"
          }`}
        >
          <div className="flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2 py-1 text-xs text-[#cbd5e1]">
            <button
              type="button"
              onClick={() => stepCert(-1)}
              aria-label="Previous certificate"
              className="rounded-full p-0.5 hover:bg-white/15"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <span className="px-1.5 font-mono text-[11px] text-[#38bdf8]">
              Cert {device.activeCertIndex + 1}/{PORTFOLIO_DATA.certificates.length}
            </span>
            <button
              type="button"
              onClick={() => stepCert(1)}
              aria-label="Next certificate"
              className="rounded-full p-0.5 hover:bg-white/15"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              roomAudio.playTick();
              onToggleGlassMode();
            }}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              isInteractingWithGlass
                ? "border border-[#f87171]/45 bg-[#ef4444]/20 text-[#fecaca] hover:bg-[#ef4444]/30"
                : "bg-[#22d3ee] text-[#050507] hover:bg-[#67e8f9]"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>
              {isInteractingWithGlass ? "Exit Glass (Esc)" : "Focus Holo Glass"}
            </span>
          </button>

          {isInteractingWithGlass && renderZoomPill()}

          <button
            type="button"
            onClick={() => handleJumpStation(0.96)}
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/12 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-[#f5f7fa] transition-colors hover:bg-white/10"
          >
            <span>Contact</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Station 5: Sleek Low-Profile Contact Bar (Single-Row Desktop Pill) */}
        <section
          aria-hidden={activeStationId !== "contact"}
          data-lenis-prevent
          className={`absolute bottom-10 left-1/2 w-fit max-w-[94vw] -translate-x-1/2 rounded-2xl border border-white/10 bg-[#080b12]/76 px-3.5 py-2 shadow-[0_14px_40px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl transition-all duration-200 sm:bottom-4 sm:px-4 sm:py-2.5 lg:rounded-full lg:px-5 ${
            activeStationId === "contact"
              ? "pointer-events-auto translate-y-0 opacity-100"
              : "pointer-events-none translate-y-4 opacity-0"
          }`}
        >
          <div className="flex flex-wrap items-center justify-center gap-x-3.5 gap-y-2 lg:flex-nowrap">
            <div className="flex items-center gap-2.5">
              <span
                title={PORTFOLIO_DATA.profile.availability}
                className="h-2 w-2 shrink-0 rounded-full bg-[#22d3ee] shadow-[0_0_8px_#22d3ee]"
              />
              <span className="whitespace-nowrap text-sm font-semibold tracking-tight text-[#f5f7fa]">
                {PORTFOLIO_DATA.profile.email}
              </span>
            </div>

            <div className="hidden h-5 w-px bg-white/10 lg:block" />

            <div className="flex flex-wrap items-center justify-center gap-1.5 lg:flex-nowrap">
              {PORTFOLIO_DATA.socials.map((social) => (
                <a
                  key={social.id}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] text-[#cbd5e1] transition-colors hover:border-[#22d3ee]/45 hover:text-[#f5f7fa]"
                >
                  <span className="font-medium text-[#f5f7fa]">{social.label}</span>
                  <span className="hidden text-[#64748b] 2xl:inline">{social.handle}</span>
                </a>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#22d3ee] px-3.5 py-1.5 text-xs font-semibold text-[#050507] transition-colors hover:bg-[#67e8f9]"
              >
                {emailCopied ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Copied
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
                onClick={() => handleJumpStation(0)}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/12 bg-white/5 px-3 py-1.5 text-xs font-medium text-[#f5f7fa] transition-colors hover:bg-white/10"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Replay</span>
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* ==================== BOTTOM PROGRESS TELEMETRY ==================== */}
      <footer className="flex items-center justify-end">
        <div className="flex items-center gap-3 rounded-full border border-white/10 bg-[#080b12]/72 px-3.5 py-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.07)] backdrop-blur-xl">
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
          onClick={() => onInspectProject(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={inspectedProject.title}
            data-lenis-prevent
            onClick={(e) => e.stopPropagation()}
            className="max-h-[82vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-white/15 bg-[#0c0f18]/95 p-6 shadow-2xl backdrop-blur-xl"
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
                onClick={() => onInspectProject(null)}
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
