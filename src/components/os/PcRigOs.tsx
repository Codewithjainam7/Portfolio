"use client";

import React, { useState } from "react";
import { Cpu, Flame, Gauge, Layers, Sparkles, Wind } from "lucide-react";
import { PORTFOLIO_DATA, type SkillCategory } from "@/data/portfolio";
import { roomAudio } from "@/lib/audio";
import {
  roomControlStore,
  type PcFanCurveMode,
  type PcRgbMode,
} from "@/lib/roomControlStore";
import { useRoomDeviceState } from "./WeskerOsWidgets";

interface PcRigOsProps {
  activeSkillCategory: SkillCategory;
  onSelectSkillCategory: (cat: SkillCategory) => void;
  isInteracting: boolean;
  onRequestInteract: () => void;
}

const RIG_W = 544;
const RIG_H = 280;

export function PcRigOs({
  activeSkillCategory,
  onSelectSkillCategory,
  isInteracting,
  onRequestInteract,
}: PcRigOsProps) {
  const [tab, setTab] = useState<"skills" | "hardware">("skills");
  const device = useRoomDeviceState();

  const cpuTemp =
    device.pcFanMode === "turbo"
      ? "38°C"
      : device.pcFanMode === "balanced"
        ? "42°C"
        : "47°C";
  const pumpRpm =
    device.pcFanMode === "turbo"
      ? "3100 RPM"
      : device.pcFanMode === "balanced"
        ? "2400 RPM"
        : "1650 RPM";

  return (
    <div
      onClick={() => {
        if (!isInteracting) onRequestInteract();
      }}
      style={{ width: RIG_W, height: RIG_H }}
      className="relative flex flex-col overflow-hidden rounded-lg border border-cyan-400/35 bg-[#050a14] text-[#f5f7fa] select-none shadow-2xl"
    >
      {/* Top Header Strip */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-8 shrink-0 items-center justify-between border-b border-white/10 bg-[#091224]/95 px-2.5"
      >
        <div className="flex items-center gap-1.5">
          <Cpu className="h-3.5 w-3.5 text-cyan-400" />
          <span className="font-mono text-[10px] font-bold tracking-wider text-cyan-300">
            NEXUS RIG LCD // {cpuTemp} • {pumpRpm}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              roomAudio.playTick();
              setTab("skills");
            }}
            className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[9.5px] font-semibold transition ${
              tab === "skills"
                ? "bg-cyan-400 text-slate-950"
                : "bg-white/5 text-slate-300 hover:bg-white/12"
            }`}
          >
            <Layers className="h-3 w-3" />
            Tech Stack
          </button>
          <button
            type="button"
            onClick={() => {
              roomAudio.playTick();
              setTab("hardware");
            }}
            className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[9.5px] font-semibold transition ${
              tab === "hardware"
                ? "bg-violet-400 text-slate-950"
                : "bg-white/5 text-slate-300 hover:bg-white/12"
            }`}
          >
            <Gauge className="h-3 w-3" />
            Cooling &amp; RGB
          </button>
        </div>
      </div>

      {/* Main LCD Content */}
      <div
        data-lenis-prevent
        onClick={(e) => e.stopPropagation()}
        className="min-h-0 flex-1 overflow-y-auto p-2.5"
      >
        {tab === "skills" ? (
          <div className="flex h-full flex-col gap-2">
            {/* Interactive Skill Category Tabs inside the PC Case LCD */}
            <div className="flex flex-wrap gap-1.5">
              {PORTFOLIO_DATA.skills.map((cat) => {
                const active = cat.id === activeSkillCategory.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      roomAudio.playTick();
                      onSelectSkillCategory(cat);
                    }}
                    className={`rounded-full border px-2.5 py-0.5 font-mono text-[9.5px] font-semibold transition ${
                      active
                        ? "border-cyan-400/70 bg-cyan-400/18 text-cyan-200"
                        : "border-white/12 bg-white/5 text-slate-400 hover:text-white"
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            {/* Active Category Cards */}
            <div className="grid grid-cols-2 gap-1.5">
              {activeSkillCategory.items.map((item) => (
                <div
                  key={item.name}
                  className="rounded-md border border-white/10 bg-[#0b1529]/85 p-2"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="truncate text-[10.5px] font-semibold text-white">
                      {item.name}
                    </span>
                    <span className="font-mono text-[10px] font-bold text-cyan-300">
                      {item.proficiency}%
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-[9px] text-slate-400">
                    {item.context}
                  </p>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#22d3ee] to-[#8b5cf6]"
                      style={{ width: `${item.proficiency}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="grid h-full grid-cols-2 gap-2.5">
            {/* Left: Fan Curve & Thermal Controls */}
            <div className="flex flex-col justify-between rounded-lg border border-white/10 bg-[#0b1529]/85 p-2.5">
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-cyan-300">
                    <Wind className="h-3 w-3" />
                    PWM FAN CURVE
                  </span>
                  <span className="font-mono text-[9.5px] text-emerald-300">
                    {pumpRpm}
                  </span>
                </div>
                <div className="mt-2 grid grid-cols-3 gap-1">
                  {(["quiet", "balanced", "turbo"] as PcFanCurveMode[]).map(
                    (mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => {
                          roomAudio.playTick();
                          roomControlStore.update({ pcFanMode: mode });
                          roomControlStore.pulseWesker(
                            `PC tower fan curve set to ${mode.toUpperCase()}.`
                          );
                        }}
                        className={`rounded border py-1 font-mono text-[9.5px] font-semibold capitalize transition ${
                          device.pcFanMode === mode
                            ? "border-cyan-400 bg-cyan-400/20 text-cyan-200"
                            : "border-white/10 bg-white/5 text-slate-400 hover:text-white"
                        }`}
                      >
                        {mode}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div className="mt-2 grid grid-cols-2 gap-1.5 border-t border-white/10 pt-2">
                <div className="rounded bg-white/5 px-2 py-1">
                  <div className="flex items-center gap-1 font-mono text-[8.5px] text-slate-400">
                    <Flame className="h-2.5 w-2.5 text-amber-400" />
                    RYZEN 9 TEMP
                  </div>
                  <div className="font-mono text-xs font-bold text-white">
                    {cpuTemp}
                  </div>
                </div>
                <div className="rounded bg-white/5 px-2 py-1">
                  <div className="font-mono text-[8.5px] text-slate-400">
                    RTX 5090 LOAD
                  </div>
                  <div className="font-mono text-xs font-bold text-violet-300">
                    34% // 51°C
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Live 3D ARGB Color Sync */}
            <div className="flex flex-col justify-between rounded-lg border border-white/10 bg-[#0b1529]/85 p-2.5">
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-violet-300">
                    <Sparkles className="h-3 w-3" />
                    CHASSIS ARGB SYNC
                  </span>
                  <span className="font-mono text-[9px] text-slate-400">
                    LIVE 3D
                  </span>
                </div>

                <div className="mt-2 space-y-1.5">
                  {(
                    [
                      {
                        id: "spectrum",
                        label: "Dual Wave (Cyan / Violet)",
                        dot: "#a78bfa",
                      },
                      {
                        id: "cyan",
                        label: "Cyber Cyan Lock",
                        dot: "#22d3ee",
                      },
                      {
                        id: "violet",
                        label: "Iris Violet Overdrive",
                        dot: "#8b5cf6",
                      },
                    ] as Array<{ id: PcRgbMode; label: string; dot: string }>
                  ).map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        roomAudio.playTick();
                        roomControlStore.update({ pcRgbMode: preset.id });
                        roomControlStore.pulseWesker(
                          `PC internal ARGB synced to ${preset.label}.`
                        );
                      }}
                      className={`flex w-full items-center gap-2 rounded border px-2 py-1 text-left font-mono text-[9.5px] font-medium transition ${
                        device.pcRgbMode === preset.id
                          ? "border-violet-400/70 bg-violet-500/20 text-white"
                          : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                      }`}
                    >
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: preset.dot }}
                      />
                      <span className="truncate">{preset.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-1 font-mono text-[9px] text-slate-400">
                128GB DDR5 • 360mm AIO • 60 FPS WebGL
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
