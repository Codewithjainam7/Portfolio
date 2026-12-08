"use client";

import React, { useState } from "react";
import {
  Award,
  Cpu,
  ExternalLink,
  FolderGit2,
  GitBranch,
  Sliders,
  Sparkles,
  Terminal as TerminalIcon,
  X,
} from "lucide-react";
import {
  PORTFOLIO_DATA,
  type ProjectItem,
  type SkillCategory,
} from "@/data/portfolio";
import { roomAudio } from "@/lib/audio";
import {
  roomControlStore,
  type PcFanCurveMode,
  type PcRgbMode,
} from "@/lib/roomControlStore";
import { type WeskerContextHooks } from "@/lib/weskerEngine";
import {
  CertificatesArchiveApp,
  RoomControlCenter,
  useRoomDeviceState,
  WeskerChatConsole,
  WeskerTerminalPane,
} from "./WeskerOsWidgets";

export type MobileFocusMode = "pc" | "rig" | "laptop" | "glass";

interface MobileFocusSheetProps {
  mode: MobileFocusMode;
  activeSkillCategory: SkillCategory;
  onSelectSkillCategory: (cat: SkillCategory) => void;
  selectedProject: ProjectItem;
  onSelectProject: (project: ProjectItem) => void;
  onOpenBreakdown: (project: ProjectItem) => void;
  onClose: () => void;
  weskerHooks?: WeskerContextHooks;
}

type SheetTab =
  | "primary"
  | "wesker"
  | "controls"
  | "certs"
  | "terminal";

export function MobileFocusSheet({
  mode,
  activeSkillCategory,
  onSelectSkillCategory,
  selectedProject,
  onSelectProject,
  onOpenBreakdown,
  onClose,
  weskerHooks,
}: MobileFocusSheetProps) {
  const [tab, setTab] = useState<SheetTab>("primary");
  const [rigSubTab, setRigSubTab] = useState<"skills" | "hardware">("skills");
  const device = useRoomDeviceState();

  const headerTitle =
    mode === "pc"
      ? "Windows 11 Studio OS"
      : mode === "rig"
        ? "PC Case LCD & Cooling"
        : mode === "laptop"
          ? "Projects Explorer OS"
          : "Wesker Holo Glass";

  const primaryLabel =
    mode === "pc"
      ? "Studio"
      : mode === "rig"
        ? "PC Rig"
        : mode === "laptop"
          ? "Projects"
          : "Holo Archive";

  return (
    <div
      data-lenis-prevent
      className="pointer-events-auto fixed inset-x-2.5 bottom-24 z-30 flex max-h-[55vh] flex-col overflow-hidden rounded-2xl border border-cyan-400/35 bg-[#060d1c]/94 text-[#f5f7fa] shadow-[0_20px_50px_rgba(0,0,0,0.75)] backdrop-blur-xl sm:hidden"
    >
      {/* Sheet Header */}
      <div className="flex shrink-0 items-center justify-between border-b border-white/10 bg-[#0b152a]/95 px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]" />
          <span className="font-mono text-[11px] font-bold tracking-wide text-cyan-200">
            {headerTitle}
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            roomAudio.playTick();
            onClose();
          }}
          aria-label="Close mobile panel"
          className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/8 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:bg-white/15"
        >
          <X className="h-3.5 w-3.5" />
          <span>Done</span>
        </button>
      </div>

      {/* Touch Tab Bar */}
      <div className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-white/10 bg-[#081020] px-2.5 py-1.5">
        {[
          { id: "primary" as const, label: primaryLabel, icon: <FolderGit2 className="h-3 w-3" /> },
          { id: "wesker" as const, label: "Wesker AI", icon: <Sparkles className="h-3 w-3" /> },
          { id: "controls" as const, label: "Room Ctrl", icon: <Sliders className="h-3 w-3" /> },
          { id: "certs" as const, label: "Certs", icon: <Award className="h-3 w-3" /> },
          { id: "terminal" as const, label: "Terminal", icon: <TerminalIcon className="h-3 w-3" /> },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              roomAudio.playTick();
              setTab(item.id);
            }}
            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[10.5px] font-semibold transition ${
              tab === item.id
                ? "bg-cyan-400 text-slate-950"
                : "border border-white/10 bg-white/5 text-slate-300"
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      {/* Scrollable Body */}
      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        {tab === "wesker" && (
          <div className="h-[310px]">
            <WeskerChatConsole compact hooks={weskerHooks} />
          </div>
        )}

        {tab === "controls" && <RoomControlCenter compact hooks={weskerHooks} />}

        {tab === "certs" && (
          <div className="h-[310px]">
            <CertificatesArchiveApp compact />
          </div>
        )}

        {tab === "terminal" && (
          <div className="h-[300px] overflow-hidden rounded-xl border border-white/10">
            <WeskerTerminalPane compact hooks={weskerHooks} />
          </div>
        )}

        {tab === "primary" && mode === "pc" && (
          <div className="space-y-3">
            <div className="rounded-xl border border-cyan-400/25 bg-[#091326] p-3">
              <div className="font-mono text-[10px] text-cyan-300">
                {PORTFOLIO_DATA.profile.location} • {PORTFOLIO_DATA.profile.availability}
              </div>
              <h3 className="mt-1 text-base font-bold text-white">
                {PORTFOLIO_DATA.profile.name}
              </h3>
              <p className="text-xs text-violet-300">{PORTFOLIO_DATA.profile.role}</p>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                {PORTFOLIO_DATA.profile.bio}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {PORTFOLIO_DATA.profile.specs.slice(0, 4).map((s) => (
                <div
                  key={s.label}
                  className="rounded-lg border border-white/10 bg-white/[0.03] p-2.5"
                >
                  <div className="font-mono text-[9.5px] text-slate-400">{s.label}</div>
                  <div className="mt-0.5 text-xs font-semibold text-white">{s.value}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "primary" && mode === "rig" && (
          <div className="space-y-3">
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => {
                  roomAudio.playTick();
                  setRigSubTab("skills");
                }}
                className={`flex-1 rounded-lg py-1.5 font-mono text-[11px] font-semibold ${
                  rigSubTab === "skills"
                    ? "bg-cyan-400 text-slate-950"
                    : "border border-white/12 bg-white/5 text-slate-300"
                }`}
              >
                Tech Stack LCD
              </button>
              <button
                type="button"
                onClick={() => {
                  roomAudio.playTick();
                  setRigSubTab("hardware");
                }}
                className={`flex-1 rounded-lg py-1.5 font-mono text-[11px] font-semibold ${
                  rigSubTab === "hardware"
                    ? "bg-violet-400 text-slate-950"
                    : "border border-white/12 bg-white/5 text-slate-300"
                }`}
              >
                Cooling &amp; ARGB
              </button>
            </div>

            {rigSubTab === "skills" ? (
              <div className="space-y-2.5">
                <div className="flex flex-wrap gap-1.5">
                  {PORTFOLIO_DATA.skills.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        roomAudio.playTick();
                        onSelectSkillCategory(cat);
                      }}
                      className={`rounded-full border px-2.5 py-1 font-mono text-[10px] font-semibold ${
                        cat.id === activeSkillCategory.id
                          ? "border-cyan-400 bg-cyan-400/20 text-cyan-200"
                          : "border-white/12 bg-white/5 text-slate-400"
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
                <div className="space-y-2">
                  {activeSkillCategory.items.map((item) => (
                    <div
                      key={item.name}
                      className="rounded-lg border border-white/10 bg-[#091326] p-2.5"
                    >
                      <div className="flex items-center justify-between text-xs font-semibold text-white">
                        <span>{item.name}</span>
                        <span className="font-mono text-cyan-300">{item.proficiency}%</span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-400">{item.context}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="rounded-xl border border-white/10 bg-[#091326] p-3">
                  <div className="flex items-center justify-between font-mono text-[10.5px] text-cyan-300">
                    <span className="inline-flex items-center gap-1">
                      <Cpu className="h-3.5 w-3.5" />
                      FAN CURVE (LIVE 3D)
                    </span>
                    <span>
                      {device.pcFanMode === "turbo"
                        ? "38°C • 3100 RPM"
                        : device.pcFanMode === "balanced"
                          ? "42°C • 2400 RPM"
                          : "47°C • 1650 RPM"}
                    </span>
                  </div>
                  <div className="mt-2 grid grid-cols-3 gap-1.5">
                    {(["quiet", "balanced", "turbo"] as PcFanCurveMode[]).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => {
                          roomAudio.playTick();
                          roomControlStore.update({ pcFanMode: m });
                        }}
                        className={`rounded-lg border py-1.5 font-mono text-[10.5px] font-semibold capitalize ${
                          device.pcFanMode === m
                            ? "border-cyan-400 bg-cyan-400/20 text-cyan-200"
                            : "border-white/10 bg-white/5 text-slate-300"
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#091326] p-3">
                  <div className="font-mono text-[10.5px] text-violet-300">
                    CHASSIS ARGB SYNC
                  </div>
                  <div className="mt-2 grid grid-cols-3 gap-1.5">
                    {(["spectrum", "cyan", "violet"] as PcRgbMode[]).map((rgb) => (
                      <button
                        key={rgb}
                        type="button"
                        onClick={() => {
                          roomAudio.playTick();
                          roomControlStore.update({ pcRgbMode: rgb });
                        }}
                        className={`rounded-lg border py-1.5 font-mono text-[10.5px] font-semibold capitalize ${
                          device.pcRgbMode === rgb
                            ? "border-violet-400 bg-violet-500/20 text-white"
                            : "border-white/10 bg-white/5 text-slate-300"
                        }`}
                      >
                        {rgb}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {tab === "primary" && mode === "laptop" && (
          <div className="space-y-3">
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {PORTFOLIO_DATA.projects.map((proj) => (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => {
                    roomAudio.playTick();
                    onSelectProject(proj);
                  }}
                  className={`shrink-0 rounded-full border px-3 py-1 text-xs font-medium ${
                    proj.id === selectedProject.id
                      ? "border-cyan-400 bg-cyan-400/20 text-white"
                      : "border-white/12 bg-white/5 text-slate-300"
                  }`}
                >
                  {proj.title}
                </button>
              ))}
            </div>

            <div className="rounded-xl border border-white/12 bg-[#091326] p-3.5">
              <div className="flex items-center justify-between text-[11px]">
                <span style={{ color: selectedProject.accentColor }} className="font-mono font-semibold">
                  {selectedProject.category}
                </span>
                <span className="font-mono text-slate-400">{selectedProject.year}</span>
              </div>
              <h4 className="mt-1 text-base font-bold text-white">{selectedProject.title}</h4>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                {selectedProject.summary}
              </p>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5">
                <div className="flex items-center gap-3 text-xs">
                  <a
                    href={selectedProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-cyan-300"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Live
                  </a>
                  <a
                    href={selectedProject.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-slate-300"
                  >
                    <GitBranch className="h-3.5 w-3.5" />
                    Source
                  </a>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    roomAudio.playTick();
                    onOpenBreakdown(selectedProject);
                  }}
                  className="rounded-lg bg-cyan-400 px-3 py-1 text-xs font-semibold text-slate-950"
                >
                  Full specs
                </button>
              </div>
            </div>
          </div>
        )}

        {tab === "primary" && mode === "glass" && (
          <div className="space-y-3">
            <RoomControlCenter compact hooks={weskerHooks} />
            <div className="h-[230px]">
              <CertificatesArchiveApp compact />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
