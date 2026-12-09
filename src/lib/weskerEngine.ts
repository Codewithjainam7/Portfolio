import { PORTFOLIO_DATA, ProjectItem, SkillCategory } from "@/data/portfolio";
import { roomAudio } from "./audio";
import { FanSpeedLevel, roomControlStore } from "./roomControlStore";
import { RoomMoodMode, scrollStore } from "./scrollState";

export interface WeskerResponse {
  reply: string;
  actions: string[];
  intent: string;
}

export interface WeskerContextHooks {
  onSelectProject?: (project: ProjectItem) => void;
  onSelectSkillCategory?: (cat: SkillCategory) => void;
  onToggleSound?: (next?: boolean) => void | Promise<void>;
  onSetMood?: (mode: RoomMoodMode) => void;
  onJumpToStation?: (progress: number) => void;
  onFocusPc?: () => void;
  onFocusRig?: () => void;
  onFocusLaptop?: () => void;
  onFocusHoloGlass?: () => void;
  onExitFocus?: () => void;
  onFocusStation?: (
    station: "door" | "intro" | "skills" | "projects" | "experience" | "contact"
  ) => void;
}

const STATION_PROGRESS: Record<
  "door" | "intro" | "skills" | "projects" | "experience" | "contact",
  number
> = {
  door: 0.0,
  intro: 0.25,
  skills: 0.45,
  projects: 0.66,
  experience: 0.84,
  contact: 0.96,
};

/**
 * Wesker Autonomous Room & Portfolio AI Interpreter.
 * Executes real hardware, lighting, climate, audio, and navigation controls,
 * while structured to integrate future user-supplied Wesker voice audio clips cleanly.
 */
export function runWeskerCommand(
  rawInput: string,
  hooks?: WeskerContextHooks
): WeskerResponse {
  const input = rawInput.trim();
  const cmd = input.toLowerCase();
  const actions: string[] = [];
  const state = roomControlStore.getState();
  const replies: string[] = [];

  if (!cmd) {
    return {
      reply: "Awaiting directive. Try 'ac 19', 'fan high', 'lights amber', or 'who are you'.",
      actions: [],
      intent: "system",
    };
  }

  // ---- 1. Lighting & Mood Directives ----
  if (/(cyber|cyan|blue mode)/.test(cmd)) {
    roomControlStore.update({ moodMode: "cyber", roomLightsOn: true });
    hooks?.onSetMood?.("cyber");
    actions.push("mood:cyber");
    replies.push("Atmosphere set to Cyber Cyan.");
  } else if (/(amber|warm|gold|sunset|cozy)/.test(cmd)) {
    roomControlStore.update({ moodMode: "amber", roomLightsOn: true });
    hooks?.onSetMood?.("amber");
    actions.push("mood:amber");
    replies.push("Atmosphere shifted to Warm Amber Twilight.");
  } else if (/(violet|purple|neon)/.test(cmd)) {
    roomControlStore.update({ moodMode: "violet", roomLightsOn: true });
    hooks?.onSetMood?.("violet");
    actions.push("mood:violet");
    replies.push("Atmosphere locked to Iris Violet.");
  } else if (/(auto mood|reset mood|default light)/.test(cmd)) {
    roomControlStore.update({ moodMode: "auto" });
    hooks?.onSetMood?.("auto");
    actions.push("mood:auto");
    replies.push("Restored scroll-adaptive ambient mood.");
  }

  if (/\b(desk light|monitor light)\b/.test(cmd)) {
    const off = /\b(off|disable|dim|dark)\b/.test(cmd);
    roomControlStore.update({ deskLightOn: !off });
    actions.push(`deskLight:${!off ? "on" : "off"}`);
    replies.push(`Desk workstation lighting turned ${!off ? "on" : "off"}.`);
  } else if (/\b(bed light|sconce|bedroom light)\b/.test(cmd)) {
    const off = /\b(off|disable|dim|dark)\b/.test(cmd);
    roomControlStore.update({ bedLightOn: !off });
    actions.push(`bedLight:${!off ? "on" : "off"}`);
    replies.push(`Bedroom sconces and bed halo turned ${!off ? "on" : "off"}.`);
  } else if (/\b(lights? off|dark mode room|blackout)\b/.test(cmd)) {
    roomControlStore.update({ roomLightsOn: false, deskLightOn: false, bedLightOn: false });
    actions.push("lights:off");
    replies.push("Main studio, desk, and bed lights powered down.");
  } else if (/\b(lights? on|turn on lights|illuminate)\b/.test(cmd)) {
    roomControlStore.update({ roomLightsOn: true, deskLightOn: true, bedLightOn: true });
    actions.push("lights:on");
    replies.push("All studio lighting zones illuminated.");
  }

  // ---- 2. Air Conditioner Directives ----
  const tempMatch = cmd.match(/\b(1[6-9]|2[0-8])\s*(?:°|c|deg|celsius)?\b/);
  if (tempMatch && /(ac|temp|cool|cold|heat|warm|air)/.test(cmd)) {
    const nextTemp = Number(tempMatch[1]);
    roomControlStore.update({ acOn: true, acTemp: nextTemp });
    actions.push(`ac:${nextTemp}C`);
    replies.push(`Split AC active at ${nextTemp}°C.`);
  } else if (/\b(ac off|turn off ac|stop ac)\b/.test(cmd)) {
    roomControlStore.update({ acOn: false });
    actions.push("ac:off");
    replies.push("Wall Split AC powered down.");
  } else if (/\b(ac on|turn on ac|start ac)\b/.test(cmd)) {
    roomControlStore.update({ acOn: true });
    actions.push("ac:on");
    replies.push(`Split AC engaged at ${state.acTemp}°C.`);
  } else if (/\b(colder|cooler|drop temp)\b/.test(cmd)) {
    const nextTemp = Math.max(16, state.acTemp - 2);
    roomControlStore.update({ acOn: true, acTemp: nextTemp });
    actions.push(`ac:${nextTemp}C`);
    replies.push(`Lowered Split AC to ${nextTemp}°C.`);
  } else if (/\b(warmer|raise temp)\b/.test(cmd)) {
    const nextTemp = Math.min(28, state.acTemp + 2);
    roomControlStore.update({ acOn: true, acTemp: nextTemp });
    actions.push(`ac:${nextTemp}C`);
    replies.push(`Raised Split AC to ${nextTemp}°C.`);
  }

  // ---- 3. Ceiling Fan Speed Directives ----
  if (/\bfan\b/.test(cmd)) {
    let nextSpeed: FanSpeedLevel = state.fanSpeed;
    if (/\b(off|stop|0)\b/.test(cmd)) nextSpeed = 0;
    else if (/\b(low|slow|1)\b/.test(cmd)) nextSpeed = 1;
    else if (/\b(med|medium|normal|2)\b/.test(cmd)) nextSpeed = 2;
    else if (/\b(high|fast|max|turbo|3|on)\b/.test(cmd)) nextSpeed = 3;
    roomControlStore.update({ fanSpeed: nextSpeed });
    actions.push(`fan:${nextSpeed}`);
    const labels = ["Off", "Low", "Medium", "High"];
    replies.push(`Ceiling fan set to ${labels[nextSpeed]}.`);
  }

  // ---- 4. Audio / Vinyl / Door Directives ----
  if (/\b(music|sound|vinyl|turntable|audio)\b/.test(cmd)) {
    const wantsOff = /\b(off|mute|stop|pause)\b/.test(cmd);
    const nextSound = !wantsOff;
    if (hooks?.onToggleSound && nextSound !== state.soundOn) {
      void hooks.onToggleSound(nextSound);
    } else {
      void roomAudio.setEnabled(nextSound);
      roomControlStore.update({ soundOn: nextSound });
    }
    actions.push(`sound:${nextSound ? "on" : "off"}`);
    replies.push(
      nextSound
        ? "Audio engine & vinyl turntable active."
        : "Room audio muted and tonearm parked."
    );
  }

  if (/\b(open door|unlock door)\b/.test(cmd)) {
    roomControlStore.update({ doorLockedOpen: true });
    actions.push("door:open");
    replies.push("Threshold door unlocked and opened.");
  } else if (/\b(close door|lock door)\b/.test(cmd)) {
    roomControlStore.update({ doorLockedOpen: false });
    actions.push("door:close");
    replies.push("Corridor door closed and secured.");
  } else if (/\b(auto door)\b/.test(cmd)) {
    roomControlStore.update({ doorLockedOpen: null });
    actions.push("door:auto");
    replies.push("Door returned to scroll-proximity control.");
  }

  // ---- 5. Zoom & Certificate Navigation ----
  if (/\b(zoom in|closer|bigger|read)\b/.test(cmd)) {
    const z = roomControlStore.adjustZoom(0.25);
    actions.push(`zoom:${z}`);
    replies.push(`Zoomed screen focus to ${Math.round(z * 100)}%.`);
  } else if (/\b(zoom out|reset zoom)\b/.test(cmd)) {
    roomControlStore.resetZoom();
    actions.push("zoom:1.0");
    replies.push("Screen zoom reset to 100%.");
  }

  if (/\b(next cert|next certificate|next award)\b/.test(cmd)) {
    const nextIdx =
      (state.activeCertIndex + 1) % PORTFOLIO_DATA.certificates.length;
    roomControlStore.update({ activeCertIndex: nextIdx });
    actions.push(`cert:${nextIdx}`);
    const cert = PORTFOLIO_DATA.certificates[nextIdx];
    replies.push(
      `Holographic glass displaying Certificate ${nextIdx + 1}/${PORTFOLIO_DATA.certificates.length}: ${cert.title} (${cert.issuer}).`
    );
  } else if (/\b(prev cert|previous cert|previous certificate)\b/.test(cmd)) {
    const total = PORTFOLIO_DATA.certificates.length;
    const prevIdx = (state.activeCertIndex - 1 + total) % total;
    roomControlStore.update({ activeCertIndex: prevIdx });
    actions.push(`cert:${prevIdx}`);
    const cert = PORTFOLIO_DATA.certificates[prevIdx];
    replies.push(
      `Rewound to Certificate ${prevIdx + 1}/${total}: ${cert.title} (${cert.issuer}).`
    );
  } else {
    const certNum = cmd.match(/\bcert(?:ificate)?\s*#?(\d+)\b/);
    if (certNum) {
      const total = PORTFOLIO_DATA.certificates.length;
      const idx = Math.max(0, Math.min(total - 1, Number(certNum[1]) - 1));
      roomControlStore.update({ activeCertIndex: idx });
      actions.push(`cert:${idx}`);
      const cert = PORTFOLIO_DATA.certificates[idx];
      replies.push(
        `Projecting Certificate ${idx + 1}/${total}: ${cert.title} (${cert.issuer}).`
      );
    }
  }

  // ---- 6. Room Camera Navigation & Focus ----
  if (
    /\b(go to|jump|focus|open|show me|navigate|visit)\b/.test(cmd) &&
    actions.length === 0
  ) {
    if (/(glass|hologram|holo)/.test(cmd) && /(focus|open|zoom)/.test(cmd) && hooks?.onFocusHoloGlass) {
      hooks.onFocusHoloGlass();
      actions.push("focus:glass");
      replies.push("Focusing camera on Wesker Holographic Glass Screen.");
    } else if (/(rig|tower|cabinet)/.test(cmd) && /(focus|open|zoom)/.test(cmd) && hooks?.onFocusRig) {
      hooks.onFocusRig();
      actions.push("focus:rig");
      replies.push("Focusing camera on PC Cabinet Internal LCD & Telemetry.");
    } else if (/(pc|desktop|monitor)/.test(cmd) && /(focus|open)/.test(cmd) && hooks?.onFocusPc) {
      hooks.onFocusPc();
      actions.push("focus:pc");
      replies.push("Focusing camera on Main Windows 11 Workstation.");
    } else if (/(laptop)/.test(cmd) && /(focus|open)/.test(cmd) && hooks?.onFocusLaptop) {
      hooks.onFocusLaptop();
      actions.push("focus:laptop");
      replies.push("Focusing camera on Portable Projects Laptop.");
    } else {
      let target: keyof typeof STATION_PROGRESS | null = null;
      if (/(door|entrance|corridor)/.test(cmd)) target = "door";
      else if (/(pc|desktop|monitor|intro|main)/.test(cmd)) target = "intro";
      else if (/(rig|tower|skills|gpu|hardware)/.test(cmd)) target = "skills";
      else if (/(laptop|projects|work)/.test(cmd)) target = "projects";
      else if (/(glass|hologram|cert|experience|archive)/.test(cmd))
        target = "experience";
      else if (/(room|overview|contact|bed|wide)/.test(cmd)) target = "contact";

      if (target) {
        if (hooks?.onJumpToStation) {
          hooks.onJumpToStation(STATION_PROGRESS[target]);
        } else {
          hooks?.onExitFocus?.();
          scrollStore.scrollToProgress(STATION_PROGRESS[target]);
        }
        hooks?.onFocusStation?.(target);
        actions.push(`nav:${target}`);
        replies.push(`Navigating camera spline to ${target.toUpperCase()} zone.`);
      }
    }
  }

  // ---- 7. Portfolio Q&A Knowledge Base ----
  if (replies.length === 0) {
    if (/(who are you|wesker|your name|what are you)/.test(cmd)) {
      replies.push(
        `I am Wesker, the autonomous room AI governing ${PORTFOLIO_DATA.profile.name}'s studio (${PORTFOLIO_DATA.profile.brand}). Command me to adjust lighting moods, Split AC temperature, ceiling fan speed, vinyl audio, screen zoom, or inspect Jainam's projects, internships, education & 12 awards.`
      );
    } else if (/(education|college|thakur|degree|sgpa|cgpa|study|graduat)/.test(cmd)) {
      replies.push(
        `${PORTFOLIO_DATA.profile.education} (SGPA progression: Sem 1: 7.18 | Sem 2: 7.10 | Sem 3: 7.36 | Sem 4: 8.09 | Sem 5: 8.91).`
      );
    } else if (/(intern|experience|property ledge|enfuse|letsupgrade|work history|job)/.test(cmd)) {
      const roles = PORTFOLIO_DATA.experience
        .slice(0, 3)
        .map((e) => `${e.role} @ ${e.organization} (${e.period})`)
        .join(" • ");
      replies.push(
        `Jainam's internships: ${roles}. At Property Ledge he built 5 React 19/TypeScript financial & property modules (40+ components), Gemini workflows, 5 edge functions & Supabase RLS.`
      );
    } else if (/(codexa|nova|ada|envirolink|needful|ui studio|wireframe)/.test(cmd)) {
      const match = PORTFOLIO_DATA.projects.find((p) => {
        if (cmd.includes("codexa")) return p.id === "codexa";
        if (cmd.includes("nova") || cmd.includes("ada")) return p.id === "nova-ada";
        if (cmd.includes("enviro")) return p.id === "envirolink";
        if (cmd.includes("needful")) return p.id === "needful";
        return p.id === "ai-ui-studio";
      });
      if (match) {
        replies.push(`${match.title} (${match.year} — ${match.category}): ${match.details}`);
      }
    } else if (/(who|about|owner|jainam|bio|creator|you built)/.test(cmd)) {
      replies.push(
        `${PORTFOLIO_DATA.profile.name} (${PORTFOLIO_DATA.profile.role}, ${PORTFOLIO_DATA.profile.location}): ${PORTFOLIO_DATA.profile.bio}`
      );
    } else if (/(skill|stack|tech|java|spring|python|fastapi|react|next)/.test(cmd)) {
      const summary = PORTFOLIO_DATA.skills
        .map((c) => `${c.label}: ${c.items.map((i) => i.name).join(", ")}`)
        .join(" | ");
      replies.push(`Technical Stack — ${summary}`);
    } else if (/(project|build|app|work|shipped)/.test(cmd)) {
      const titles = PORTFOLIO_DATA.projects
        .map((p, idx) => `${idx + 1}. ${p.title} (${p.category})`)
        .join(" • ");
      replies.push(`Shipped works (${PORTFOLIO_DATA.projects.length}): ${titles}`);
    } else if (/(cert|certificate|award|hackathon|achievement|milestone)/.test(cmd)) {
      const list = PORTFOLIO_DATA.certificates
        .slice(0, 6)
        .map((c, idx) => `${idx + 1}. ${c.title} (${c.year})`)
        .join(" • ");
      replies.push(
        `Archive holds ${PORTFOLIO_DATA.certificates.length} hackathon wins & certifications (6 hackathons + 6 certs): ${list}... Say 'next cert' to step through Holo Glass.`
      );
    } else if (/(contact|email|phone|call|linkedin|github|hire|reach|available|social)/.test(cmd)) {
      replies.push(
        `${PORTFOLIO_DATA.profile.availability}. Email: ${PORTFOLIO_DATA.profile.email} | Phone: ${PORTFOLIO_DATA.profile.phone} | GitHub: github.com/Codewithjainam7 | LinkedIn: linkedin.com/in/jainam-jain7.`
      );
    } else if (/(status|telemetry|room state|diag)/.test(cmd)) {
      const fanLabels = ["Off", "Low", "Med", "High"];
      replies.push(
        `Studio Telemetry — Mood: ${state.moodMode}, AC: ${state.acOn ? `${state.acTemp}°C` : "Off"}, Fan: ${fanLabels[state.fanSpeed]}, Cert #${state.activeCertIndex + 1}/${PORTFOLIO_DATA.certificates.length}.`
      );
    } else if (/(help|command|what can you do)/.test(cmd)) {
      replies.push(
        "Wesker Directives: 'lights amber/cyber/violet/auto', 'ac 18', 'fan high', 'music on/off', 'next cert', 'zoom in', 'go to holo glass', or ask about Jainam's education, internships, Codexa, Nova, EnviroLink, NeedFul, skills, or contact."
      );
    } else {
      replies.push(
        `Wesker acknowledged "${input}". Try asking about Jainam's bio, education/SGPA, internships, Codexa/Nova/NeedFul, skills, or achievements, or command 'fan high', 'ac 19', 'lights amber', 'next cert'.`
      );
    }
  }

  const finalReply = replies.join(" ");
  roomControlStore.pulseWesker(finalReply);
  roomAudio.playTick();

  // Future custom Wesker voice audio hook placeholder
  // Audio clip synthesis/playback hook can read `finalReply` and `state.weskerPulseAt`.

  // Keep optional mood type check referenced cleanly
  const _checkMood: RoomMoodMode = roomControlStore.getState().moodMode;
  void _checkMood;

  const intent =
    actions.length > 0 ? actions[0].split(":")[0] : "info";
  return { reply: finalReply, actions, intent };
}
