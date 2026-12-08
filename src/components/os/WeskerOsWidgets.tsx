"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Award,
  Cpu,
  Eye,
  Fan,
  Lightbulb,
  Lock,
  RotateCcw,
  Send,
  Snowflake,
  Sparkles,
  Unlock,
  Volume2,
  VolumeX,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { roomAudio } from "@/lib/audio";
import {
  roomControlStore,
  type FanSpeedLevel,
  type RoomDeviceState,
} from "@/lib/roomControlStore";
import { type RoomMoodMode, scrollStore } from "@/lib/scrollState";
import {
  runWeskerCommand,
  type WeskerContextHooks,
} from "@/lib/weskerEngine";

export function useRoomDeviceState(): RoomDeviceState {
  const [state, setState] = useState<RoomDeviceState>(() =>
    roomControlStore.getState()
  );

  useEffect(() => {
    return roomControlStore.subscribe((next) => {
      setState(next);
    });
  }, []);

  return state;
}

const NEURON_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];

export function WeskerNeuronVisualizer({
  active,
  compact = false,
}: {
  active: boolean;
  compact?: boolean;
}) {
  const size = compact ? 104 : 138;
  const cx = size / 2;
  const cy = size / 2;
  const rOuter = compact ? 42 : 56;
  const rInner = compact ? 27 : 36;

  return (
    <div
      className={`relative flex items-center gap-3 overflow-hidden rounded-xl border border-cyan-400/25 bg-[#060d1b]/90 ${
        compact ? "p-2.5" : "p-3.5"
      }`}
    >
      {/* Subtle radial glow */}
      <div
        className="pointer-events-none absolute -left-8 -top-8 h-32 w-32 rounded-full blur-2xl transition-opacity duration-500"
        style={{
          background: active
            ? "radial-gradient(circle, rgba(34,211,238,0.42), rgba(139,92,246,0.2))"
            : "radial-gradient(circle, rgba(34,211,238,0.22), transparent)",
        }}
      />

      {/* Neuron Orbital SVG */}
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="overflow-visible"
        >
          <circle
            cx={cx}
            cy={cy}
            r={rOuter}
            fill="none"
            stroke="rgba(56, 189, 248, 0.3)"
            strokeWidth="1.25"
            strokeDasharray="6 4"
            className="origin-center animate-[spin_18s_linear_infinite]"
          />
          <circle
            cx={cx}
            cy={cy}
            r={rInner}
            fill="none"
            stroke="rgba(167, 139, 250, 0.48)"
            strokeWidth="1.5"
            strokeDasharray="10 6"
            className="origin-center animate-[spin_11s_linear_infinite_reverse]"
          />

          {NEURON_ANGLES.map((deg, idx) => {
            const rad = (deg * Math.PI) / 180;
            const r = idx % 2 === 0 ? rOuter : rInner;
            const nx = cx + Math.cos(rad) * r;
            const ny = cy + Math.sin(rad) * r;
            const nextRad =
              (((NEURON_ANGLES[(idx + 3) % NEURON_ANGLES.length]) * Math.PI) /
                180);
            const nextR = (idx + 3) % 2 === 0 ? rOuter : rInner;
            const nx2 = cx + Math.cos(nextRad) * nextR;
            const ny2 = cy + Math.sin(nextRad) * nextR;

            return (
              <g key={deg}>
                <line
                  x1={cx}
                  y1={cy}
                  x2={nx}
                  y2={ny}
                  stroke={
                    active
                      ? "rgba(56, 189, 248, 0.55)"
                      : "rgba(56, 189, 248, 0.24)"
                  }
                  strokeWidth="1"
                />
                <line
                  x1={nx}
                  y1={ny}
                  x2={nx2}
                  y2={ny2}
                  stroke="rgba(167, 139, 250, 0.25)"
                  strokeWidth="0.9"
                />
                <circle
                  cx={nx}
                  cy={ny}
                  r={compact ? 2.6 : 3.2}
                  fill={idx % 2 === 0 ? "#38bdf8" : "#a78bfa"}
                />
              </g>
            );
          })}

          <circle
            cx={cx}
            cy={cy}
            r={compact ? 11 : 15}
            fill={active ? "rgba(34,211,238,0.28)" : "rgba(34,211,238,0.16)"}
            stroke="#38bdf8"
            strokeWidth="1.5"
          />
          <circle
            cx={cx}
            cy={cy}
            r={compact ? 4.5 : 6}
            fill="#67e8f9"
            className={active ? "animate-ping" : ""}
          />
        </svg>
      </div>

      {/* Neural Core Status & Voice Hook Info */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
          <span
            className={`font-mono font-bold tracking-wider text-cyan-300 ${
              compact ? "text-[10px]" : "text-xs"
            }`}
          >
            WESKER // NEURON AI
          </span>
        </div>
        <p
          className={`mt-1 leading-snug text-slate-300 ${
            compact ? "text-[10px]" : "text-[11px]"
          }`}
        >
          Autonomous Room &amp; Portfolio Intelligence. Controls climate,
          lighting, certs, zoom &amp; navigation.
        </p>

        {/* Synaptic Pulse Bars */}
        <div className="mt-2 flex items-center gap-2">
          <div className="flex h-4 items-end gap-0.5">
            {[45, 85, 60, 100, 72, 90, 50, 78].map((h, i) => (
              <span
                key={i}
                className="w-1 rounded-full transition-all duration-300"
                style={{
                  height: active ? `${h}%` : `${Math.max(22, h * 0.34)}%`,
                  backgroundColor: i % 2 === 0 ? "#38bdf8" : "#a78bfa",
                }}
              />
            ))}
          </div>
          <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2 py-0.5 font-mono text-[9px] font-semibold text-emerald-300">
            {active ? "SPEAKING / EXECUTING" : "VOICE-HOOK READY"}
          </span>
        </div>
      </div>
    </div>
  );
}

interface ChatEntry {
  id: string;
  sender: "user" | "wesker";
  text: string;
  intent?: string;
}

const WESKER_QUICK_CHIPS = [
  "Who is Jainam?",
  "AC 18",
  "Fan high",
  "Mood amber",
  "Next cert",
  "Show skills",
];

export function WeskerChatConsole({
  compact = false,
  hooks,
}: {
  compact?: boolean;
  hooks?: WeskerContextHooks;
}) {
  const device = useRoomDeviceState();
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatEntry[]>([
    {
      id: "boot-1",
      sender: "wesker",
      text: "Wesker Autonomous Core synchronized. Ask about Jainam or command room hardware (AC temp, ceiling fan, lights, certs, zoom).",
      intent: "SYSTEM",
    },
  ]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages.length]);

  const sendCommand = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    roomAudio.playTick();

    const res = runWeskerCommand(trimmed, hooks);
    setMessages((prev) => {
      const last = prev[prev.length - 1];
      const baseNum = last ? Number(last.id.split("-")[1] || prev.length) : 0;
      const userMsg: ChatEntry = {
        id: `u-${baseNum + 1}`,
        sender: "user",
        text: trimmed,
      };
      const botMsg: ChatEntry = {
        id: `w-${baseNum + 2}`,
        sender: "wesker",
        text: res.reply,
        intent: res.intent.toUpperCase(),
      };
      return [...prev.slice(-14), userMsg, botMsg];
    });
    setInput("");
  };

  return (
    <div className="flex h-full min-h-0 flex-col gap-2">
      <WeskerNeuronVisualizer
        active={device.weskerStatus === "speaking"}
        compact={compact}
      />

      {/* Quick chips */}
      <div className="flex flex-wrap gap-1">
        {WESKER_QUICK_CHIPS.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              sendCommand(chip);
            }}
            className="rounded-md border border-cyan-400/25 bg-cyan-500/10 px-2 py-0.5 font-mono text-[9.5px] font-medium text-cyan-200 transition hover:bg-cyan-500/25"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Chat Log */}
      <div
        ref={scrollRef}
        className="flex-1 space-y-1.5 overflow-y-auto rounded-lg border border-white/10 bg-[#050a14]/90 p-2"
      >
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex flex-col ${
              m.sender === "user" ? "items-end" : "items-start"
            }`}
          >
            <div
              className={`max-w-[92%] whitespace-pre-wrap rounded-lg px-2.5 py-1.5 leading-snug ${
                compact ? "text-[10px]" : "text-[11px]"
              } ${
                m.sender === "user"
                  ? "bg-cyan-500/20 text-cyan-100 border border-cyan-400/30"
                  : "bg-slate-800/80 text-slate-200 border border-white/10"
              }`}
            >
              {m.sender === "wesker" && m.intent && (
                <span className="mr-1.5 inline-block rounded bg-violet-500/25 px-1 py-0.5 font-mono text-[8.5px] font-bold text-violet-300">
                  {m.intent}
                </span>
              )}
              {m.text}
            </div>
          </div>
        ))}
      </div>

      {/* Prompt Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendCommand(input);
        }}
        className="flex items-center gap-1.5"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onClick={(e) => e.stopPropagation()}
          placeholder="Command Wesker (e.g. 'ac 20', 'fan max', 'who is jainam')"
          className={`flex-1 rounded-lg border border-white/15 bg-[#091224] px-2.5 py-1.5 text-slate-100 placeholder-slate-500 outline-none focus:border-cyan-400/60 ${
            compact ? "text-[10.5px]" : "text-xs"
          }`}
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center rounded-lg bg-cyan-400 px-2.5 py-1.5 text-slate-950 transition hover:bg-cyan-300"
          aria-label="Send to Wesker"
        >
          <Send className="h-3.5 w-3.5" />
        </button>
      </form>
    </div>
  );
}

const MOOD_PRESETS: Array<{ id: RoomMoodMode; label: string; dot: string }> = [
  { id: "auto", label: "Auto", dot: "#38bdf8" },
  { id: "cyber", label: "Cyber", dot: "#22d3ee" },
  { id: "amber", label: "Amber", dot: "#f59e0b" },
  { id: "violet", label: "Violet", dot: "#a78bfa" },
];

export function RoomControlCenter({
  compact = false,
  hooks,
}: {
  compact?: boolean;
  hooks?: WeskerContextHooks;
}) {
  const device = useRoomDeviceState();

  const toggleSound = () => {
    const next = !device.soundOn;
    hooks?.onToggleSound?.(next);
    if (!hooks?.onToggleSound) {
      roomControlStore.update({ soundOn: next });
      roomAudio.setEnabled(next);
    }
    roomAudio.playTick();
  };

  return (
    <div className="flex h-full min-h-0 flex-col gap-2 overflow-y-auto pr-0.5">
      {/* Split AC + Ceiling Fan Grid */}
      <div className="grid grid-cols-2 gap-2">
        {/* Split AC Widget */}
        <div className="rounded-lg border border-cyan-400/25 bg-[#071122]/90 p-2.5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-cyan-300">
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
              className={`rounded-full px-2 py-0.5 font-mono text-[9px] font-bold ${
                device.acOn
                  ? "bg-emerald-400/20 text-emerald-300 border border-emerald-400/40"
                  : "bg-slate-700/60 text-slate-400 border border-white/10"
              }`}
            >
              {device.acOn ? "ON" : "OFF"}
            </button>
          </div>
          <div className="mt-2 flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                roomAudio.playTick();
                roomControlStore.update({
                  acOn: true,
                  acTemp: Math.max(16, device.acTemp - 1),
                });
              }}
              className="rounded border border-white/15 bg-white/5 px-2 py-0.5 text-xs font-bold text-slate-200 hover:bg-white/15"
            >
              -
            </button>
            <span className="font-mono text-base font-bold text-cyan-200">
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
              className="rounded border border-white/15 bg-white/5 px-2 py-0.5 text-xs font-bold text-slate-200 hover:bg-white/15"
            >
              +
            </button>
          </div>
        </div>

        {/* Ceiling Fan Widget */}
        <div className="rounded-lg border border-violet-400/25 bg-[#071122]/90 p-2.5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-violet-300">
              <Fan
                className={`h-3 w-3 ${device.fanSpeed > 0 ? "animate-spin" : ""}`}
              />
              CEILING FAN
            </span>
            <span className="font-mono text-[9.5px] text-slate-400">
              SPD {device.fanSpeed}/3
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
                  roomControlStore.pulseWesker(
                    spd === 0
                      ? "Ceiling fan powered off."
                      : `Ceiling fan set to speed ${spd}/3.`
                  );
                }}
                className={`rounded py-1 font-mono text-[9.5px] font-semibold transition ${
                  device.fanSpeed === spd
                    ? "bg-violet-500 text-white"
                    : "border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                }`}
              >
                {spd === 0 ? "OFF" : spd}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Room Lights Strip */}
      <div className="rounded-lg border border-white/10 bg-[#071122]/85 p-2.5">
        <div className="mb-1.5 flex items-center gap-1 font-mono text-[10px] font-semibold text-slate-300">
          <Lightbulb className="h-3 w-3 text-amber-300" />
          ROOM ILLUMINATION ZONES
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {[
            {
              key: "roomLightsOn" as const,
              label: "Ceiling Track",
              on: device.roomLightsOn,
            },
            {
              key: "deskLightOn" as const,
              label: "Desk Rig",
              on: device.deskLightOn,
            },
            {
              key: "bedLightOn" as const,
              label: "Bed & Lamp",
              on: device.bedLightOn,
            },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                roomAudio.playTick();
                roomControlStore.update({ [item.key]: !item.on });
              }}
              className={`rounded-md border px-2 py-1.5 font-mono text-[10px] font-semibold transition ${
                item.on
                  ? "border-amber-400/50 bg-amber-400/15 text-amber-200"
                  : "border-white/10 bg-white/5 text-slate-400"
              }`}
            >
              {item.label}: {item.on ? "ON" : "OFF"}
            </button>
          ))}
        </div>
      </div>

      {/* Mood & Utility Controls */}
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-lg border border-white/10 bg-[#071122]/85 p-2">
          <div className="mb-1.5 font-mono text-[9.5px] font-semibold text-slate-400">
            ATMOSPHERE MOOD
          </div>
          <div className="grid grid-cols-2 gap-1">
            {MOOD_PRESETS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  roomAudio.playTick();
                  hooks?.onSetMood?.(m.id);
                  if (!hooks?.onSetMood) {
                    roomControlStore.update({ moodMode: m.id });
                  }
                }}
                className={`flex items-center gap-1 rounded px-1.5 py-1 text-[10px] font-medium ${
                  device.moodMode === m.id
                    ? "border border-cyan-400/50 bg-cyan-500/20 text-white"
                    : "border border-white/10 bg-white/5 text-slate-400"
                }`}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: m.dot }}
                />
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col justify-between gap-1.5 rounded-lg border border-white/10 bg-[#071122]/85 p-2">
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={toggleSound}
              className={`flex flex-1 items-center justify-center gap-1 rounded border py-1 font-mono text-[9.5px] font-semibold ${
                device.soundOn
                  ? "border-cyan-400/40 bg-cyan-500/15 text-cyan-200"
                  : "border-white/10 bg-white/5 text-slate-400"
              }`}
            >
              {device.soundOn ? (
                <Volume2 className="h-3 w-3" />
              ) : (
                <VolumeX className="h-3 w-3" />
              )}
              Audio
            </button>
            <button
              type="button"
              onClick={() => {
                roomAudio.playTick();
                roomControlStore.update({
                  doorLockedOpen: !device.doorLockedOpen,
                });
              }}
              className={`flex flex-1 items-center justify-center gap-1 rounded border py-1 font-mono text-[9.5px] font-semibold ${
                device.doorLockedOpen
                  ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-200"
                  : "border-white/10 bg-white/5 text-slate-400"
              }`}
            >
              {device.doorLockedOpen ? (
                <Unlock className="h-3 w-3" />
              ) : (
                <Lock className="h-3 w-3" />
              )}
              Door
            </button>
          </div>

          <div className="flex items-center justify-between gap-1 rounded border border-white/10 bg-white/5 px-1.5 py-1">
            <button
              type="button"
              onClick={() => {
                roomAudio.playTick();
                roomControlStore.adjustZoom(-0.15);
              }}
              className="rounded p-0.5 text-slate-300 hover:bg-white/10"
              title="Zoom Out"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="font-mono text-[10px] font-semibold text-cyan-200">
              Zoom {Math.round(device.screenZoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => {
                roomAudio.playTick();
                roomControlStore.adjustZoom(0.15);
              }}
              className="rounded p-0.5 text-slate-300 hover:bg-white/10"
              title="Zoom In"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                roomAudio.playTick();
                roomControlStore.resetZoom();
              }}
              className="rounded p-0.5 text-slate-400 hover:bg-white/10 hover:text-white"
              title="Reset Zoom"
            >
              <RotateCcw className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>

      {!compact && (
        <div className="flex items-center justify-between rounded-lg border border-cyan-400/20 bg-cyan-500/5 px-2.5 py-1.5 font-mono text-[10px] text-cyan-200">
          <span className="inline-flex items-center gap-1.5">
            <Cpu className="h-3.5 w-3.5" />
            LIVE TELEMETRY SYNCED WITH 3D ROOM HARDWARE
          </span>
          <span className="text-slate-400">
            CERT #{device.activeCertIndex + 1}/
            {PORTFOLIO_DATA.certificates.length}
          </span>
        </div>
      )}
    </div>
  );
}

export function CertificatesArchiveApp({
  compact = false,
  onFocusHoloGlass,
}: {
  compact?: boolean;
  onFocusHoloGlass?: () => void;
}) {
  const device = useRoomDeviceState();
  const [filter, setFilter] = useState<string>("All");
  const certs = PORTFOLIO_DATA.certificates;
  const categories = [
    "All",
    ...Array.from(new Set(certs.map((c) => c.category))),
  ];
  const visible =
    filter === "All" ? certs : certs.filter((c) => c.category === filter);

  return (
    <div className="flex h-full min-h-0 flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <div className="flex flex-wrap gap-1">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                roomAudio.playTick();
                setFilter(cat);
              }}
              className={`rounded-md px-2 py-0.5 font-mono text-[9.5px] font-semibold transition ${
                filter === cat
                  ? "bg-cyan-400 text-slate-950"
                  : "border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {onFocusHoloGlass && (
          <button
            type="button"
            onClick={() => {
              roomAudio.playTick();
              onFocusHoloGlass();
            }}
            className="inline-flex items-center gap-1 rounded-md border border-cyan-400/40 bg-cyan-500/15 px-2 py-0.5 font-mono text-[9.5px] font-semibold text-cyan-200 hover:bg-cyan-500/25"
          >
            <Eye className="h-3 w-3" />
            Project on Holo Glass
          </button>
        )}
      </div>

      <div className="flex-1 space-y-1.5 overflow-y-auto pr-0.5">
        {visible.map((cert) => {
          const realIndex = certs.findIndex((c) => c.id === cert.id);
          const isProjected = realIndex === device.activeCertIndex;
          return (
            <button
              key={cert.id}
              type="button"
              onClick={() => {
                roomAudio.playTick();
                roomControlStore.update({ activeCertIndex: realIndex });
                roomControlStore.pulseWesker(
                  `Projecting "${cert.title}" on Wesker Holo Glass (${realIndex + 1}/${certs.length}).`
                );
              }}
              className={`w-full rounded-lg border p-2 text-left transition ${
                isProjected
                  ? "border-cyan-400/60 bg-cyan-500/12"
                  : "border-white/10 bg-[#08101f]/80 hover:border-white/25"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div
                    className={`font-semibold text-slate-100 ${
                      compact ? "text-[11px]" : "text-xs"
                    }`}
                  >
                    {cert.title}
                  </div>
                  <div className="mt-0.5 font-mono text-[9.5px] text-cyan-300">
                    {cert.issuer} • {cert.year} • {cert.credentialId}
                  </div>
                </div>
                <span
                  className="inline-flex shrink-0 items-center gap-1 rounded-full px-1.5 py-0.5 font-mono text-[8.5px] font-semibold"
                  style={{
                    backgroundColor: isProjected
                      ? "rgba(34,211,238,0.2)"
                      : "rgba(255,255,255,0.06)",
                    color: isProjected ? "#67e8f9" : "#94a3b8",
                  }}
                >
                  <Award className="h-2.5 w-2.5" />
                  {isProjected ? "LIVE ON GLASS" : `#${realIndex + 1}`}
                </span>
              </div>
              {!compact && (
                <p className="mt-1 text-[10.5px] leading-snug text-slate-400">
                  {cert.summary}
                </p>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const ASCII_BANNER = [
  " __      _____ ___ _  _____ ___ ",
  " \\ \\    / / __/ __| |/ / __| _ \\",
  "  \\ \\/\\/ /| _|\\__ \\ ' <| _||   /",
  "   \\_/\\_/ |___|___/_|\\_\\___|_|_\\",
];

const SYSTEM_SPECS = [
  "OS      : Windows 11 Studio Dark (26100)",
  "AI Core : Wesker Autonomous Neuron Engine",
  "Stack   : Next.js 16 / React 19 / R3F v9",
  `Shipped : ${PORTFOLIO_DATA.projects.length} Projects • ${PORTFOLIO_DATA.certificates.length} Certs`,
];

type TermLine = { text: string; tone?: "cyan" | "violet" | "normal" };

export function WeskerTerminalPane({
  compact = false,
  hooks,
}: {
  compact?: boolean;
  hooks?: WeskerContextHooks;
}) {
  const [lines, setLines] = useState<TermLine[]>([
    ...ASCII_BANNER.map((text) => ({ text, tone: "cyan" as const })),
    { text: "----------------------------------------", tone: "violet" },
    ...SYSTEM_SPECS.map((text) => ({ text, tone: "normal" as const })),
    { text: "", tone: "normal" },
    {
      text: "Type 'help' for shell cmds OR ask/command Wesker directly (e.g. 'ac 18', 'fan high', 'who is jainam').",
      tone: "normal",
    },
    { text: "", tone: "normal" },
  ]);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines]);

  const promptLabel = "C:\\Studio\\Wesker>";

  const execute = (raw: string) => {
    const trimmed = raw.trim();
    const cmd = trimmed.toLowerCase();
    const next: TermLine[] = [{ text: `${promptLabel} ${trimmed}`, tone: "cyan" }];

    if (!cmd) return;
    if (cmd === "clear" || cmd === "cls") {
      setLines([]);
      return;
    }

    if (cmd === "help") {
      next.push(
        { text: "Shell commands:", tone: "violet" },
        { text: "  neofetch  - ASCII banner & Studio OS telemetry" },
        { text: "  about     - Profile bio & studio role" },
        { text: "  skills    - Technical stack categories" },
        { text: "  projects  - Shipped interactive portfolio apps" },
        { text: "  certs     - List verified certificates archive" },
        { text: "  whoami    - Identity & studio status" },
        { text: "  clear     - Clear terminal buffer" },
        { text: "Wesker Autonomous AI (run directly or prefix 'wesker '):", tone: "violet" },
        { text: "  ac 19 | ac off | fan high | fan off | mood amber | lights off" },
        { text: "  next cert | cert 5 | zoom in | focus holo glass | open pc" },
        { text: "  or ask any question (e.g. 'who is jainam', 'tell me your skills')" }
      );
    } else if (cmd === "neofetch") {
      ASCII_BANNER.forEach((text) => next.push({ text, tone: "cyan" }));
      next.push({ text: "----------------------------------------", tone: "violet" });
      SYSTEM_SPECS.forEach((text) => next.push({ text }));
    } else if (cmd === "whoami") {
      next.push(
        {
          text: `${PORTFOLIO_DATA.profile.name} (${PORTFOLIO_DATA.profile.brand})`,
          tone: "violet",
        },
        { text: `Role     : ${PORTFOLIO_DATA.profile.role}` },
        { text: `Location : ${PORTFOLIO_DATA.profile.location}` }
      );
    } else if (cmd === "about") {
      ASCII_BANNER.forEach((text) => next.push({ text, tone: "cyan" }));
      next.push(
        { text: PORTFOLIO_DATA.profile.tagline, tone: "violet" },
        { text: PORTFOLIO_DATA.profile.bio }
      );
    } else if (cmd === "skills") {
      PORTFOLIO_DATA.skills.forEach((cat) => {
        next.push({
          text: `[${cat.label}] ${cat.items.map((i) => i.name).join(", ")}`,
        });
      });
    } else if (cmd === "projects") {
      PORTFOLIO_DATA.projects.forEach((p, idx) => {
        next.push({
          text: ` ${idx + 1}. ${p.title} (${p.year}) — ${p.category}`,
        });
      });
    } else if (cmd === "certs" || cmd === "certificates") {
      PORTFOLIO_DATA.certificates.forEach((c, idx) => {
        next.push({
          text: ` ${idx + 1}. ${c.title} (${c.issuer}, ${c.year})`,
        });
      });
    } else {
      const cleaned = cmd.startsWith("wesker ")
        ? trimmed.slice(7).trim()
        : trimmed;
      const res = runWeskerCommand(cleaned, hooks);
      res.reply.split("\n").forEach((line) => {
        next.push({ text: `[WESKER:${res.intent.toUpperCase()}] ${line}`, tone: "violet" });
      });
    }

    setLines((prev) => [...prev, ...next]);
  };

  return (
    <div
      className={`flex h-full flex-col bg-[#06080f] font-mono text-[#e2e8f0] ${
        compact ? "p-2.5 text-[10.5px]" : "p-3.5 text-xs"
      }`}
    >
      <div
        ref={scrollRef}
        className="flex-1 space-y-0.5 overflow-y-auto pr-1 leading-relaxed"
      >
        {lines.map((line, idx) => (
          <div
            key={idx}
            className={`whitespace-pre-wrap break-words ${
              line.tone === "cyan"
                ? "text-[#22d3ee]"
                : line.tone === "violet"
                  ? "text-[#a78bfa]"
                  : "text-[#cbd5e1]"
            }`}
          >
            {line.text || "\u00A0"}
          </div>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!input.trim()) return;
          roomAudio.playTick();
          execute(input);
          setInput("");
        }}
        className="mt-2 flex items-center gap-1.5 border-t border-white/10 pt-2"
      >
        <span className="shrink-0 text-[#22d3ee]">{promptLabel}</span>
        <input
          type="text"
          value={input}
          onChange={(e) => {
            scrollStore.triggerKeyPulse();
            setInput(e.target.value);
          }}
          onClick={(e) => e.stopPropagation()}
          placeholder="Type 'help', 'neofetch', or 'wesker ac 19'..."
          className={`w-full bg-transparent text-white outline-none placeholder:text-[#475569] ${
            compact ? "text-[10.5px]" : "text-xs"
          }`}
        />
      </form>
    </div>
  );
}

