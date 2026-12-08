"use client";

import React, { useEffect, useState } from "react";
import {
  Award,
  Copy,
  ExternalLink,
  FolderGit2,
  GitBranch,
  Maximize2,
  Minus,
  Sliders,
  Sparkles,
  Terminal as TerminalIcon,
  Volume2,
  Wifi,
  X,
} from "lucide-react";
import { PORTFOLIO_DATA, type ProjectItem } from "@/data/portfolio";
import { roomAudio } from "@/lib/audio";
import { type WeskerContextHooks } from "@/lib/weskerEngine";
import {
  CertificatesArchiveApp,
  RoomControlCenter,
  useRoomDeviceState,
  WeskerChatConsole,
  WeskerTerminalPane,
} from "@/components/os/WeskerOsWidgets";

interface LaptopProjectsOsProps {
  selectedProject: ProjectItem;
  onSelectProject: (project: ProjectItem) => void;
  onOpenBreakdown: (project: ProjectItem) => void;
  isInteracting: boolean;
  onRequestInteract: () => void;
  weskerHooks?: WeskerContextHooks;
}

type LaptopAppId =
  | "projects"
  | "wesker"
  | "controls"
  | "certificates"
  | "terminal";

interface LaptopWindowState {
  id: LaptopAppId;
  title: string;
  isOpen: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  zIndex: number;
}

const INITIAL_LAPTOP_WINDOWS: Record<LaptopAppId, LaptopWindowState> = {
  projects: {
    id: "projects",
    title: "Projects Explorer — C:\\Portfolio\\Shipped",
    isOpen: true,
    isMinimized: false,
    isMaximized: false,
    zIndex: 14,
  },
  wesker: {
    id: "wesker",
    title: "Wesker AI — Autonomous Neuron Core",
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: 12,
  },
  controls: {
    id: "controls",
    title: "Room Hardware Control — AC, Fan & Lights",
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: 11,
  },
  certificates: {
    id: "certificates",
    title: "Credentials & Holo Glass Archive",
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: 10,
  },
  terminal: {
    id: "terminal",
    title: "Windows Terminal — Wesker Shell",
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: 9,
  },
};

const LAPTOP_W = 632;
const LAPTOP_H = 394;

export function LaptopProjectsOs({
  selectedProject,
  onSelectProject,
  onOpenBreakdown,
  isInteracting,
  onRequestInteract,
  weskerHooks,
}: LaptopProjectsOsProps) {
  const [windows, setWindows] = useState<Record<LaptopAppId, LaptopWindowState>>(
    INITIAL_LAPTOP_WINDOWS
  );
  const [focusedId, setFocusedId] = useState<LaptopAppId>("projects");
  const [topZ, setTopZ] = useState(20);
  const [startOpen, setStartOpen] = useState(false);
  const [clock, setClock] = useState("09:15");
  const device = useRoomDeviceState();

  useEffect(() => {
    const tick = () => {
      setClock(
        new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        })
      );
    };
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, []);

  const ensureInteract = () => {
    if (!isInteracting) onRequestInteract();
  };

  const openApp = (id: LaptopAppId) => {
    roomAudio.playTick();
    ensureInteract();
    setStartOpen(false);
    const nextZ = topZ + 1;
    setTopZ(nextZ);
    setFocusedId(id);
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], isOpen: true, isMinimized: false, zIndex: nextZ },
    }));
  };

  const focusApp = (id: LaptopAppId) => {
    const nextZ = topZ + 1;
    setTopZ(nextZ);
    setFocusedId(id);
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], isMinimized: false, zIndex: nextZ },
    }));
  };

  const minimizeApp = (id: LaptopAppId) => {
    roomAudio.playTick();
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], isMinimized: true },
    }));
  };

  const toggleMaximizeApp = (id: LaptopAppId) => {
    roomAudio.playTick();
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], isMaximized: !prev[id].isMaximized },
    }));
  };

  const closeApp = (id: LaptopAppId) => {
    roomAudio.playTick();
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], isOpen: false },
    }));
  };

  const apps: Array<{
    id: LaptopAppId;
    label: string;
    shortLabel: string;
    icon: React.ReactNode;
    accent: string;
  }> = [
    {
      id: "projects",
      label: "Projects Explorer",
      shortLabel: "Projects",
      icon: <FolderGit2 className="h-4 w-4 text-[#22d3ee]" />,
      accent: "#22d3ee",
    },
    {
      id: "wesker",
      label: "Wesker AI",
      shortLabel: "Wesker",
      icon: <Sparkles className="h-4 w-4 text-[#38bdf8]" />,
      accent: "#38bdf8",
    },
    {
      id: "controls",
      label: "Room Control",
      shortLabel: "Room Ctrl",
      icon: <Sliders className="h-4 w-4 text-[#a78bfa]" />,
      accent: "#a78bfa",
    },
    {
      id: "certificates",
      label: "Certificates",
      shortLabel: "Certs",
      icon: <Award className="h-4 w-4 text-[#fbbf24]" />,
      accent: "#fbbf24",
    },
    {
      id: "terminal",
      label: "Terminal",
      shortLabel: "Terminal",
      icon: <TerminalIcon className="h-4 w-4 text-[#34d399]" />,
      accent: "#34d399",
    },
  ];

  const openVisibleWindows = Object.values(windows)
    .filter((w) => w.isOpen && !w.isMinimized)
    .sort((a, b) => a.zIndex - b.zIndex);

  return (
    <div
      onClick={() => {
        ensureInteract();
        if (startOpen) setStartOpen(false);
      }}
      style={{ width: LAPTOP_W, height: LAPTOP_H }}
      className="relative flex flex-col overflow-hidden bg-[#060914] text-[#f5f7fa] select-none shadow-2xl"
    >
      {/* Windows 11 Bloom Wallpaper */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 28% 24%, rgba(34, 211, 238, 0.24), transparent 54%), radial-gradient(circle at 80% 76%, rgba(139, 92, 246, 0.24), transparent 56%), linear-gradient(135deg, #070d1c 0%, #09152b 50%, #050812 100%)",
        }}
      />

      {/* Main Desktop Area */}
      <div className="relative z-10 flex min-h-0 flex-1 overflow-hidden">
        {/* Desktop Shortcut Column */}
        <div className="flex w-[74px] shrink-0 flex-col gap-1.5 p-2">
          {apps.map((app) => (
            <button
              key={app.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                openApp(app.id);
              }}
              className="flex flex-col items-center gap-1 rounded-lg border border-transparent p-1.5 text-center transition hover:border-white/15 hover:bg-white/10"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/8">
                {app.icon}
              </div>
              <span className="text-[9.5px] font-medium leading-tight text-slate-200">
                {app.shortLabel}
              </span>
            </button>
          ))}
        </div>

        {/* Workspace Window Container */}
        <div className="relative min-w-0 flex-1 p-2 pl-0">
          {openVisibleWindows.map((win) => {
            const isTop = focusedId === win.id;
            return (
              <div
                key={win.id}
                onMouseDown={(e) => {
                  e.stopPropagation();
                  focusApp(win.id);
                }}
                style={{ zIndex: win.zIndex }}
                className={`flex flex-col overflow-hidden border bg-[#0b1222]/94 backdrop-blur-md transition-all duration-150 ${
                  win.isMaximized
                    ? "fixed inset-x-0 top-0 bottom-8 rounded-none border-white/15"
                    : "absolute inset-2 rounded-xl"
                } ${
                  isTop
                    ? "border-cyan-400/35 shadow-[0_14px_38px_rgba(0,0,0,0.65)]"
                    : "border-white/12 opacity-90"
                }`}
              >
                {/* Working Windows 11 Title Bar */}
                <div className="flex h-7 shrink-0 items-center justify-between border-b border-white/10 bg-[#10192e]/95 px-2.5">
                  <div className="flex min-w-0 items-center gap-1.5">
                    {apps.find((a) => a.id === win.id)?.icon}
                    <span className="truncate text-[10.5px] font-semibold text-slate-100">
                      {win.title}
                    </span>
                  </div>

                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      title="Minimize"
                      aria-label={`Minimize ${win.title}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        minimizeApp(win.id);
                      }}
                      className="flex h-5 w-6 items-center justify-center rounded text-slate-300 transition hover:bg-white/12 hover:text-white"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      title={win.isMaximized ? "Restore" : "Maximize"}
                      aria-label={`Maximize ${win.title}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMaximizeApp(win.id);
                      }}
                      className="flex h-5 w-6 items-center justify-center rounded text-slate-300 transition hover:bg-white/12 hover:text-white"
                    >
                      {win.isMaximized ? (
                        <Copy className="h-2.5 w-2.5" />
                      ) : (
                        <Maximize2 className="h-2.5 w-2.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      title="Close"
                      aria-label={`Close ${win.title}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        closeApp(win.id);
                      }}
                      className="flex h-5 w-6 items-center justify-center rounded text-slate-300 transition hover:bg-rose-500/80 hover:text-white"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                </div>

                {/* Window Body */}
                <div
                  data-lenis-prevent
                  className="min-h-0 flex-1 overflow-y-auto p-2.5"
                >
                  {win.id === "projects" && (
                    <div className="flex h-full min-h-0 gap-2.5">
                      {/* Left Project List */}
                      <div className="w-[178px] shrink-0 space-y-1.5 overflow-y-auto border-r border-white/10 pr-2">
                        {PORTFOLIO_DATA.projects.map((proj) => {
                          const active = proj.id === selectedProject.id;
                          return (
                            <button
                              key={proj.id}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                roomAudio.playTick();
                                onSelectProject(proj);
                              }}
                              className={`w-full rounded-lg border px-2.5 py-2 text-left transition-all ${
                                active
                                  ? "border-[#22d3ee]/60 bg-[#22d3ee]/12"
                                  : "border-white/8 bg-white/[0.03] hover:bg-white/[0.07]"
                              }`}
                            >
                              <div className="text-[9.5px] font-mono text-[#94a3b8]">
                                {proj.year} • {proj.category}
                              </div>
                              <div className="mt-0.5 truncate text-[11.5px] font-semibold text-white">
                                {proj.title}
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      {/* Right Selected Project Details */}
                      <div className="flex min-w-0 flex-1 flex-col justify-between overflow-y-auto">
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className="rounded-full px-2 py-0.5 font-mono text-[9.5px] font-semibold uppercase"
                              style={{
                                backgroundColor: `${selectedProject.accentColor}22`,
                                color: selectedProject.accentColor,
                              }}
                            >
                              {selectedProject.category}
                            </span>
                            <span className="font-mono text-[10px] text-[#94a3b8]">
                              {selectedProject.year}
                            </span>
                          </div>

                          <h3 className="mt-1.5 text-sm font-bold text-white">
                            {selectedProject.title}
                          </h3>
                          <p className="mt-1 text-[10.5px] leading-relaxed text-[#cbd5e1]">
                            {selectedProject.summary}
                          </p>

                          <ul className="mt-2 space-y-1 border-t border-white/10 pt-2">
                            {selectedProject.highlights
                              .slice(0, 2)
                              .map((item) => (
                                <li
                                  key={item}
                                  className="flex items-start gap-1.5 text-[10px] leading-snug text-[#94a3b8]"
                                >
                                  <span
                                    className="mt-1 h-1 w-1 shrink-0 rounded-full"
                                    style={{
                                      backgroundColor:
                                        selectedProject.accentColor,
                                    }}
                                  />
                                  <span>{item}</span>
                                </li>
                              ))}
                          </ul>

                          <div className="mt-2 flex flex-wrap gap-1">
                            {selectedProject.tags.map((tag) => (
                              <span
                                key={tag}
                                className="rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-[9.5px] text-[#cbd5e1]"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-white/10 pt-2">
                          <div className="flex items-center gap-3">
                            <a
                              href={selectedProject.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center gap-1 text-[10.5px] font-medium text-[#22d3ee] hover:underline"
                            >
                              <ExternalLink className="h-3 w-3" />
                              Live
                            </a>
                            <a
                              href={selectedProject.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center gap-1 text-[10.5px] font-medium text-[#cbd5e1] hover:text-white"
                            >
                              <GitBranch className="h-3 w-3" />
                              GitHub
                            </a>
                          </div>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              roomAudio.playTick();
                              onOpenBreakdown(selectedProject);
                            }}
                            className="rounded-md bg-[#22d3ee] px-2.5 py-1 text-[10px] font-semibold text-[#050507] hover:bg-[#67e8f9]"
                          >
                            Full specs
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {win.id === "wesker" && (
                    <WeskerChatConsole compact hooks={weskerHooks} />
                  )}

                  {win.id === "controls" && (
                    <RoomControlCenter compact hooks={weskerHooks} />
                  )}

                  {win.id === "certificates" && (
                    <CertificatesArchiveApp
                      compact
                      onFocusHoloGlass={weskerHooks?.onFocusHoloGlass}
                    />
                  )}

                  {win.id === "terminal" && (
                    <WeskerTerminalPane compact hooks={weskerHooks} />
                  )}
                </div>
              </div>
            );
          })}

          {/* Empty Desktop Prompt if user closes/minimizes all */}
          {openVisibleWindows.length === 0 && (
            <div className="flex h-full items-center justify-center">
              <div className="rounded-xl border border-white/10 bg-[#0b1222]/80 px-4 py-3 text-center backdrop-blur-md">
                <div className="font-mono text-[11px] font-semibold text-cyan-300">
                  DESKTOP ACTIVE // ALL WINDOWS MINIMIZED OR CLOSED
                </div>
                <div className="mt-2 flex flex-wrap justify-center gap-1.5">
                  {apps.map((app) => (
                    <button
                      key={app.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openApp(app.id);
                      }}
                      className="rounded-md border border-white/15 bg-white/8 px-2 py-1 text-[10px] font-medium text-slate-200 hover:bg-white/15"
                    >
                      Open {app.shortLabel}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Start Menu Popover */}
      {startOpen && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute bottom-9 left-1/2 z-40 w-[336px] -translate-x-1/2 rounded-xl border border-white/15 bg-[#0e1526]/95 p-3 shadow-2xl backdrop-blur-xl"
        >
          <div className="mb-2 flex items-center justify-between border-b border-white/10 pb-1.5">
            <span className="font-mono text-[10px] font-semibold tracking-wider text-cyan-300">
              WESKER PORTABLE NODE // APPS
            </span>
            <span className="font-mono text-[9.5px] text-slate-400">
              AC {device.acOn ? `${device.acTemp}°C` : "OFF"} • FAN{" "}
              {device.fanSpeed}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {apps.map((app) => (
              <button
                key={app.id}
                type="button"
                onClick={() => openApp(app.id)}
                className="flex flex-col items-center gap-1 rounded-lg border border-transparent p-2 text-center hover:border-white/15 hover:bg-white/10"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/8">
                  {app.icon}
                </div>
                <span className="text-[10px] font-medium text-slate-100">
                  {app.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Windows 11 Frosted Functional Taskbar */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative z-30 flex h-8 shrink-0 items-center justify-between border-t border-white/12 bg-[#0b101b]/95 px-2.5 backdrop-blur-md"
      >
        {/* Left Live Room Telemetry Badge */}
        <button
          type="button"
          onClick={() => openApp("controls")}
          className="flex items-center gap-1.5 rounded px-1.5 py-0.5 font-mono text-[9.5px] text-slate-300 hover:bg-white/10"
          title="Open Room Control Center"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
          <span>
            AC {device.acOn ? `${device.acTemp}°C` : "OFF"} • FAN{" "}
            {device.fanSpeed}
          </span>
        </button>

        {/* Center Start + Interactive Window Tabs */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            title="Start Menu"
            aria-label="Laptop Start Menu"
            onClick={() => {
              roomAudio.playTick();
              ensureInteract();
              setStartOpen((v) => !v);
            }}
            className={`flex h-6 w-6 items-center justify-center rounded transition ${
              startOpen ? "bg-white/18" : "hover:bg-white/10"
            }`}
          >
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-[#38bdf8]">
              <rect x="2" y="2" width="9" height="9" rx="1" />
              <rect x="13" y="2" width="9" height="9" rx="1" />
              <rect x="2" y="13" width="9" height="9" rx="1" />
              <rect x="13" y="13" width="9" height="9" rx="1" />
            </svg>
          </button>

          {apps.map((app) => {
            const win = windows[app.id];
            const isVisible = win.isOpen && !win.isMinimized;
            const isActive = isVisible && focusedId === app.id;
            return (
              <button
                key={app.id}
                type="button"
                title={app.label}
                aria-label={app.label}
                onClick={() => {
                  if (isActive) {
                    minimizeApp(app.id);
                  } else {
                    openApp(app.id);
                  }
                }}
                className={`relative flex h-6 w-7 items-center justify-center rounded transition ${
                  isActive
                    ? "bg-white/18"
                    : win.isOpen
                      ? "bg-white/8 hover:bg-white/14"
                      : "hover:bg-white/10"
                }`}
              >
                {app.icon}
                {win.isOpen && (
                  <span
                    className={`absolute bottom-0.5 h-0.5 rounded-full transition-all ${
                      isVisible
                        ? "w-3 bg-cyan-400"
                        : "w-1.5 bg-slate-400"
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Right Tray */}
        <div className="flex items-center gap-2 text-[10px] text-[#cbd5e1]">
          <Wifi className="h-3 w-3" />
          <Volume2 className="h-3 w-3" />
          <span className="font-mono tabular-nums">{clock}</span>
        </div>
      </div>
    </div>
  );
}
