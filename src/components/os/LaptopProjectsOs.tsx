"use client";

import {
  ExternalLink,
  FolderGit2,
  GitBranch,
  Maximize2,
  Minimize2,
  Volume2,
  Wifi,
} from "lucide-react";
import { useEffect, useState } from "react";
import { PORTFOLIO_DATA, ProjectItem } from "@/data/portfolio";
import { roomAudio } from "@/lib/audio";

interface LaptopProjectsOsProps {
  selectedProject: ProjectItem;
  onSelectProject: (project: ProjectItem) => void;
  onOpenBreakdown: (project: ProjectItem) => void;
  isInteracting: boolean;
  onRequestInteract: () => void;
}

const LAPTOP_W = 632;
const LAPTOP_H = 394;

export function LaptopProjectsOs({
  selectedProject,
  onSelectProject,
  onOpenBreakdown,
  isInteracting,
  onRequestInteract,
}: LaptopProjectsOsProps) {
  const [clock, setClock] = useState("05:30");

  useEffect(() => {
    const updateClock = () => {
      setClock(
        new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        })
      );
    };
    updateClock();
    const id = setInterval(updateClock, 15000);
    return () => clearInterval(id);
  }, []);

  return (
    <div
      data-lenis-prevent={isInteracting ? "" : undefined}
      onClick={() => {
        if (!isInteracting) onRequestInteract();
      }}
      style={{ width: LAPTOP_W, height: LAPTOP_H }}
      className="os-wake-reveal relative flex flex-col overflow-hidden bg-[#070b14] text-[#f5f7fa] select-none"
    >
      {/* Windows 11 Dark Bloom Wallpaper */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_60%_40%,rgba(56,189,248,0.22),transparent_60%),radial-gradient(ellipse_at_25%_75%,rgba(139,92,246,0.24),transparent_55%)]"
      />
      <div
        aria-hidden="true"
        className="os-scan-sweep pointer-events-none absolute inset-x-0 top-0 z-50 h-20 bg-gradient-to-b from-transparent via-[#38bdf8]/18 to-transparent"
      />

      {/* Focused Projects Explorer Window */}
      <div className="relative z-10 m-2.5 flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-[#38bdf8]/35 bg-[#0a0f1a]/92 shadow-[0_14px_34px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(255,255,255,0.1)] backdrop-blur-md">
        {/* Window Title Bar */}
        <div className="flex h-8 shrink-0 items-center justify-between border-b border-white/10 bg-white/[0.04] px-3">
          <div className="flex items-center gap-2">
            <FolderGit2 className="h-3.5 w-3.5 text-[#22d3ee]" />
            <span className="text-[11px] font-semibold text-[#e2e8f0]">
              Projects Explorer — Windows 11
            </span>
          </div>
          <div className="flex items-center gap-2 text-[#94a3b8]">
            <Minimize2 className="h-3 w-3" />
            <Maximize2 className="h-3 w-3" />
          </div>
        </div>

        {/* Explorer Body: Left Quick-Access List + Right Project Preview */}
        <div className="grid min-h-0 flex-1 grid-cols-[188px_1fr]">
          {/* Left Project Sidebar */}
          <aside className="flex flex-col gap-1 border-r border-white/10 bg-white/[0.02] p-2">
            <div className="px-2 py-1 text-[10px] font-semibold text-[#64748b]">
              Shipped Works ({PORTFOLIO_DATA.projects.length})
            </div>
            {PORTFOLIO_DATA.projects.map((project, idx) => {
              const active = project.id === selectedProject.id;
              return (
                <button
                  key={project.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    roomAudio.playTick();
                    onSelectProject(project);
                  }}
                  className={`flex items-center gap-2 rounded-lg border px-2 py-1.5 text-left transition-colors ${
                    active
                      ? "border-[#38bdf8]/45 bg-[#38bdf8]/15 text-white"
                      : "border-transparent text-[#9ca3b2] hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: project.accentColor }}
                  />
                  <span className="truncate text-[11px] font-medium">
                    {idx + 1}. {project.title}
                  </span>
                </button>
              );
            })}
          </aside>

          {/* Right Active Project Inspector */}
          <div
            data-lenis-prevent={isInteracting ? "" : undefined}
            className="flex min-h-0 flex-col justify-between overflow-y-auto p-3.5"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span
                  className="rounded-full border px-2.5 py-0.5 text-[10px] font-semibold"
                  style={{
                    color: selectedProject.accentColor,
                    borderColor: `${selectedProject.accentColor}55`,
                    backgroundColor: `${selectedProject.accentColor}1a`,
                  }}
                >
                  {selectedProject.category}
                </span>
                <span className="font-mono text-[10px] text-[#94a3b8]">
                  {selectedProject.year}
                </span>
              </div>

              <h3 className="mt-2 text-lg font-bold tracking-tight text-white">
                {selectedProject.title}
              </h3>

              <p className="mt-1.5 text-[11px] leading-relaxed text-[#cbd5e1]">
                {selectedProject.summary}
              </p>

              <ul className="mt-2.5 space-y-1 border-t border-white/10 pt-2">
                {selectedProject.highlights.slice(0, 2).map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-1.5 text-[10px] leading-snug text-[#94a3b8]"
                  >
                    <span
                      className="mt-1 h-1 w-1 shrink-0 rounded-full"
                      style={{ backgroundColor: selectedProject.accentColor }}
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-2.5 flex flex-wrap gap-1">
                {selectedProject.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-[10px] text-[#cbd5e1]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/10 pt-2.5">
              <div className="flex items-center gap-3">
                <a
                  href={selectedProject.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#22d3ee] hover:underline"
                >
                  <ExternalLink className="h-3 w-3" />
                  Live
                </a>
                <a
                  href={selectedProject.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#cbd5e1] hover:text-white"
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
      </div>

      {/* Windows 11 Laptop Taskbar */}
      <div className="relative z-10 flex h-8 shrink-0 items-center justify-between border-t border-white/12 bg-[#0b101b]/95 px-3">
        <span className="text-[10px] text-[#94a3b8]">
          {isInteracting ? "Laptop Active" : "Projects OS"}
        </span>
        <div className="flex items-center gap-2">
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-[#38bdf8]">
            <rect x="2" y="2" width="9" height="9" rx="1" />
            <rect x="13" y="2" width="9" height="9" rx="1" />
            <rect x="2" y="13" width="9" height="9" rx="1" />
            <rect x="13" y="13" width="9" height="9" rx="1" />
          </svg>
          <div className="flex h-5 w-5 items-center justify-center rounded bg-white/10">
            <FolderGit2 className="h-3 w-3 text-[#22d3ee]" />
          </div>
        </div>
        <div className="flex items-center gap-2 text-[10px] text-[#cbd5e1]">
          <Wifi className="h-3 w-3" />
          <Volume2 className="h-3 w-3" />
          <span className="font-mono tabular-nums">{clock}</span>
        </div>
      </div>
    </div>
  );
}
