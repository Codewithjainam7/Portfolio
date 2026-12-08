"use client";

import React, { useState } from "react";
import {
  Award,
  ChevronLeft,
  ChevronRight,
  Fan,
  Lightbulb,
  Send,
  Snowflake,
  Sparkles,
} from "lucide-react";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { roomAudio } from "@/lib/audio";
import { roomControlStore, type FanSpeedLevel } from "@/lib/roomControlStore";
import { type RoomMoodMode } from "@/lib/scrollState";
import {
  runWeskerCommand,
  type WeskerContextHooks,
} from "@/lib/weskerEngine";
import {
  useRoomDeviceState,
  WeskerChatConsole,
  WeskerNeuronVisualizer,
} from "./WeskerOsWidgets";

interface WeskerHoloGlassOsProps {
  isInteracting: boolean;
  onRequestInteract: () => void;
  weskerHooks?: WeskerContextHooks;
}

const GLASS_W = 1120;
const GLASS_H = 560;

export function WeskerHoloGlassOs({
  isInteracting,
  onRequestInteract,
  weskerHooks,
}: WeskerHoloGlassOsProps) {
  const device = useRoomDeviceState();
  const [rightTab, setRightTab] = useState<"archive" | "weskerChat">("archive");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [quickInput, setQuickInput] = useState("");

  const certs = PORTFOLIO_DATA.certificates;
  const safeIndex = Math.max(0, device.activeCertIndex % certs.length);
  const currentCert = certs[safeIndex];
  const categories = ["All", ...Array.from(new Set(certs.map((c) => c.category)))];
  const filteredCerts =
    categoryFilter === "All"
      ? certs
      : certs.filter((c) => c.category === categoryFilter);

  const stepCert = (delta: number) => {
    roomAudio.playTick();
    const nextIdx = (safeIndex + delta + certs.length) % certs.length;
    const cert = certs[nextIdx];
    roomControlStore.update({ activeCertIndex: nextIdx });
    roomControlStore.pulseWesker(
      `Projecting Certificate ${nextIdx + 1}/${certs.length}: "${cert.title}".`
    );
  };

  const handleQuickPrompt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickInput.trim()) return;
    runWeskerCommand(quickInput.trim(), weskerHooks);
    setQuickInput("");
  };

  return (
    <div
      onClick={() => {
        if (!isInteracting) onRequestInteract();
      }}
      style={{ width: GLASS_W, height: GLASS_H }}
      className="relative flex flex-col overflow-hidden rounded-2xl border border-cyan-400/50 bg-[#040d1d]/88 text-[#f5f7fa] shadow-[0_0_50px_rgba(34,211,238,0.18)] backdrop-blur-md select-none"
    >
      {/* Holographic Subtle Scanline & Corner Reticle Glow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(56,189,248,0.14) 0px, rgba(56,189,248,0.14) 1px, transparent 1px, transparent 8px)",
        }}
      />

      {/* Top Glass HUD Header */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 flex h-12 shrink-0 items-center justify-between border-b border-cyan-400/25 bg-[#06152c]/85 px-5"
      >
        <div className="flex items-center gap-2.5">
          <Sparkles className="h-4 w-4 text-cyan-400" />
          <span className="font-mono text-xs font-bold tracking-widest text-cyan-300">
            WESKER HOLOGRAPHIC GLASS // NEURON + CREDENTIAL ENGINE
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              roomAudio.playTick();
              setRightTab("archive");
            }}
            className={`rounded-full border px-3 py-1 font-mono text-[11px] font-semibold transition ${
              rightTab === "archive"
                ? "border-cyan-400 bg-cyan-400 text-slate-950"
                : "border-cyan-400/30 bg-cyan-500/10 text-cyan-200 hover:bg-cyan-500/20"
            }`}
          >
            Certificates Archive ({certs.length})
          </button>
          <button
            type="button"
            onClick={() => {
              roomAudio.playTick();
              setRightTab("weskerChat");
            }}
            className={`rounded-full border px-3 py-1 font-mono text-[11px] font-semibold transition ${
              rightTab === "weskerChat"
                ? "border-violet-400 bg-violet-400 text-slate-950"
                : "border-violet-400/35 bg-violet-500/10 text-violet-200 hover:bg-violet-500/20"
            }`}
          >
            Wesker Neural Console
          </button>
        </div>
      </div>

      {/* Main Holographic Workspace */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 grid min-h-0 flex-1 grid-cols-[410px_1fr] gap-4 p-4"
      >
        {/* LEFT PANE: WESKER NEURON CORE + LIVE DIRECT CONTROLS */}
        <div className="flex min-h-0 flex-col justify-between gap-2.5 border-r border-cyan-400/20 pr-4">
          <WeskerNeuronVisualizer active={device.weskerStatus === "speaking"} />

          {/* Quick Live Wesker Command Bar on the Glass */}
          <form onSubmit={handleQuickPrompt} className="flex gap-1.5">
            <input
              type="text"
              value={quickInput}
              onChange={(e) => setQuickInput(e.target.value)}
              placeholder="Command Wesker on glass (e.g. 'ac 18', 'fan high', 'next cert')..."
              className="flex-1 rounded-lg border border-cyan-400/30 bg-[#071428]/90 px-3 py-1.5 text-xs text-slate-100 placeholder-slate-400 outline-none focus:border-cyan-300"
            />
            <button
              type="submit"
              aria-label="Run command on Wesker Glass"
              className="inline-flex items-center justify-center rounded-lg bg-cyan-400 px-3 py-1.5 text-slate-950 transition hover:bg-cyan-300"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>

          {/* Direct Tactile Environment Automation Telemetry */}
          <div className="space-y-2 rounded-xl border border-cyan-400/25 bg-[#061224]/88 p-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-semibold tracking-wider text-slate-400">
                ENVIRONMENT AUTOMATION CONTROLS
              </span>
              <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[9.5px] font-semibold text-emerald-300">
                {device.weskerStatus === "speaking" ? "EXECUTING" : "SYNCED"}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {/* Split AC Live Control */}
              <div className="rounded-lg border border-white/10 bg-white/[0.04] p-2">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] text-cyan-300">
                    <Snowflake className="h-3 w-3" />
                    SPLIT AC
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      roomAudio.playTick();
                      roomControlStore.update({ acOn: !device.acOn });
                      roomControlStore.pulseWesker(
                        `Split AC turned ${!device.acOn ? "ON" : "OFF"}.`
                      );
                    }}
                    className={`rounded px-1.5 py-0.5 font-mono text-[9px] font-bold ${
                      device.acOn
                        ? "bg-emerald-400/20 text-emerald-300"
                        : "bg-slate-700 text-slate-400"
                    }`}
                  >
                    {device.acOn ? "ON" : "OFF"}
                  </button>
                </div>
                <div className="mt-1.5 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => {
                      roomAudio.playTick();
                      roomControlStore.update({
                        acOn: true,
                        acTemp: Math.max(16, device.acTemp - 1),
                      });
                    }}
                    className="rounded border border-white/15 bg-white/5 px-2 py-0.5 text-xs font-bold hover:bg-white/15"
                  >
                    -
                  </button>
                  <span className="font-mono text-sm font-bold text-cyan-200">
                    {device.acTemp}°C
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      roomAudio.playTick();
                      roomControlStore.update({
                        acOn: true,
                        acTemp: Math.min(28, device.acTemp + 1),
                      });
                    }}
                    className="rounded border border-white/15 bg-white/5 px-2 py-0.5 text-xs font-bold hover:bg-white/15"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Ceiling Fan Live Control */}
              <div className="rounded-lg border border-white/10 bg-white/[0.04] p-2">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] text-violet-300">
                    <Fan
                      className={`h-3 w-3 ${device.fanSpeed > 0 ? "animate-spin" : ""}`}
                    />
                    CEILING FAN
                  </span>
                  <span className="font-mono text-[9.5px] text-slate-300">
                    SPD {device.fanSpeed}
                  </span>
                </div>
                <div className="mt-2 grid grid-cols-4 gap-1">
                  {([0, 1, 2, 3] as FanSpeedLevel[]).map((spd) => (
                    <button
                      key={spd}
                      type="button"
                      onClick={() => {
                        roomAudio.playTick();
                        roomControlStore.update({ fanSpeed: spd });
                      }}
                      className={`rounded py-1 font-mono text-[9.5px] font-bold transition ${
                        device.fanSpeed === spd
                          ? "bg-violet-500 text-white"
                          : "bg-white/8 text-slate-300 hover:bg-white/15"
                      }`}
                    >
                      {spd === 0 ? "0" : spd}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Lights + Mood Strip */}
            <div className="flex items-center justify-between gap-1.5 pt-0.5">
              <button
                type="button"
                onClick={() => {
                  roomAudio.playTick();
                  const next = !device.roomLightsOn;
                  roomControlStore.update({
                    roomLightsOn: next,
                    deskLightOn: next,
                    bedLightOn: next,
                  });
                }}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-mono text-[10px] font-semibold transition ${
                  device.roomLightsOn
                    ? "border-amber-400/50 bg-amber-400/15 text-amber-200"
                    : "border-white/12 bg-white/5 text-slate-400"
                }`}
              >
                <Lightbulb className="h-3 w-3" />
                Lights: {device.roomLightsOn ? "ON" : "DIM"}
              </button>

              <div className="flex gap-1">
                {(["auto", "cyber", "amber", "violet"] as RoomMoodMode[]).map(
                  (m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        roomAudio.playTick();
                        weskerHooks?.onSetMood?.(m);
                        if (!weskerHooks?.onSetMood) {
                          roomControlStore.update({ moodMode: m });
                        }
                      }}
                      className={`rounded border px-2 py-1 font-mono text-[9.5px] font-semibold uppercase transition ${
                        device.moodMode === m
                          ? "border-cyan-400 bg-cyan-400/20 text-cyan-200"
                          : "border-white/10 bg-white/5 text-slate-400 hover:text-white"
                      }`}
                    >
                      {m}
                    </button>
                  )
                )}
              </div>
            </div>
          </div>

          <div className="truncate font-mono text-[10px] text-cyan-300/85">
            WESKER &gt; {device.weskerLastReply}
          </div>
        </div>

        {/* RIGHT PANE: INTERACTIVE UNLIMITED CERTIFICATES OR FULL WESKER CHAT */}
        {rightTab === "weskerChat" ? (
          <div className="min-h-0">
            <WeskerChatConsole hooks={weskerHooks} />
          </div>
        ) : (
          <div className="flex min-h-0 flex-col gap-3">
            {/* Certificate Pagination Header + Category Filter */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      roomAudio.playTick();
                      setCategoryFilter(cat);
                    }}
                    className={`rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold transition ${
                      categoryFilter === cat
                        ? "bg-cyan-400 text-slate-950"
                        : "border border-white/12 bg-white/5 text-slate-300 hover:bg-white/12"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => stepCert(-1)}
                  aria-label="Previous certificate on glass"
                  className="rounded-lg border border-white/15 bg-white/8 p-1.5 text-slate-200 hover:bg-white/15"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="font-mono text-xs font-bold text-cyan-300">
                  {safeIndex + 1} / {certs.length}
                </span>
                <button
                  type="button"
                  onClick={() => stepCert(1)}
                  aria-label="Next certificate on glass"
                  className="rounded-lg border border-white/15 bg-white/8 p-1.5 text-slate-200 hover:bg-white/15"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Active Spotlight Certificate Card */}
            <div
              className="rounded-xl border bg-[#07152a]/90 p-4 shadow-lg"
              style={{ borderColor: `${currentCert.accentColor}88` }}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="font-mono text-[11px] font-bold uppercase tracking-wider"
                  style={{ color: currentCert.accentColor }}
                >
                  CREDENTIALS ARCHIVE // ITEM {safeIndex + 1} OF {certs.length}
                </span>
                <span className="rounded-full border border-white/15 bg-white/8 px-2.5 py-0.5 font-mono text-[10px] text-slate-200">
                  {currentCert.category}
                </span>
              </div>

              <h3 className="mt-2 text-2xl font-bold leading-tight text-white">
                {currentCert.title}
              </h3>
              <p className="mt-1 text-sm font-semibold text-cyan-300">
                {currentCert.issuer} • {currentCert.year}
              </p>
              <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                CREDENTIAL ID: {currentCert.credentialId}
              </p>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-200">
                {currentCert.summary}
              </p>
            </div>

            {/* Scrollable Interactive Multi-Certificate Index (>4 items effortlessly) */}
            <div
              data-lenis-prevent
              className="grid min-h-0 flex-1 grid-cols-2 gap-2 overflow-y-auto pr-1"
            >
              {filteredCerts.map((cert) => {
                const idx = certs.findIndex((c) => c.id === cert.id);
                const selected = idx === safeIndex;
                return (
                  <button
                    key={cert.id}
                    type="button"
                    onClick={() => {
                      roomAudio.playTick();
                      roomControlStore.update({ activeCertIndex: idx });
                      roomControlStore.pulseWesker(
                        `Selected "${cert.title}" (${idx + 1}/${certs.length}).`
                      );
                    }}
                    className={`flex items-start justify-between gap-2 rounded-lg border p-2.5 text-left transition ${
                      selected
                        ? "border-cyan-400 bg-cyan-500/15"
                        : "border-white/10 bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.06]"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-white">
                        {cert.title}
                      </div>
                      <div className="mt-0.5 truncate font-mono text-[10px] text-slate-400">
                        {cert.issuer} • {cert.year}
                      </div>
                    </div>
                    <span
                      className="inline-flex shrink-0 items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[9.5px] font-bold"
                      style={{
                        backgroundColor: selected
                          ? "rgba(34,211,238,0.22)"
                          : "rgba(255,255,255,0.06)",
                        color: selected ? "#67e8f9" : "#94a3b8",
                      }}
                    >
                      <Award className="h-3 w-3" />#{idx + 1}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
