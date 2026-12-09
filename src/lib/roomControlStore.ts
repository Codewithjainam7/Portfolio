import { RoomMoodMode, scrollStore } from "./scrollState";

export type FanSpeedLevel = 0 | 1 | 2 | 3;
export type PcFanCurveMode = "quiet" | "balanced" | "turbo";
export type PcRgbMode = "spectrum" | "cyan" | "violet";

export interface RoomDeviceState {
  moodMode: RoomMoodMode;
  roomLightsOn: boolean;
  deskLightOn: boolean;
  bedLightOn: boolean;
  acOn: boolean;
  acTemp: number;
  fanSpeed: FanSpeedLevel;
  pcFanMode: PcFanCurveMode;
  pcRgbMode: PcRgbMode;
  soundOn: boolean;
  doorLockedOpen: boolean | null;
  screenZoom: number;
  activeCertIndex: number;
  weskerStatus: "idle" | "thinking" | "speaking";
  weskerLastReply: string;
  weskerPulseAt: number;
}

type StoreListener = (state: RoomDeviceState) => void;

class RoomControlStore {
  private state: RoomDeviceState = {
    moodMode: "auto",
    roomLightsOn: true,
    deskLightOn: true,
    bedLightOn: true,
    acOn: true,
    acTemp: 22,
    fanSpeed: 2,
    pcFanMode: "balanced",
    pcRgbMode: "spectrum",
    soundOn: false,
    doorLockedOpen: null,
    screenZoom: 1.0,
    activeCertIndex: 0,
    weskerStatus: "idle",
    weskerLastReply:
      "Wesker Autonomous Core online. Ask about Jainam Jain's work or command lights, AC, fan, audio, or navigation.",
    weskerPulseAt: 0,
  };

  private listeners = new Set<StoreListener>();
  private speakTimer: ReturnType<typeof setTimeout> | null = null;

  public getState(): RoomDeviceState {
    return this.state;
  }

  public subscribe(listener: StoreListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(): void {
    const snap = this.state;
    this.listeners.forEach((cb) => cb(snap));
  }

  public update(patch: Partial<RoomDeviceState>): void {
    this.state = { ...this.state, ...patch };
    if (patch.moodMode !== undefined) {
      scrollStore.moodMode = patch.moodMode;
    }
    this.emit();
  }

  public pulseWesker(reply: string): void {
    const now = typeof performance !== "undefined" ? performance.now() * 0.001 : 0;
    this.state = {
      ...this.state,
      weskerStatus: "speaking",
      weskerLastReply: reply,
      weskerPulseAt: now,
    };
    this.emit();

    if (this.speakTimer) clearTimeout(this.speakTimer);
    this.speakTimer = setTimeout(() => {
      this.state = { ...this.state, weskerStatus: "idle" };
      this.emit();
    }, 2800);
  }

  public adjustZoom(delta: number): number {
    const next = Math.max(0.85, Math.min(1.85, Number((this.state.screenZoom + delta).toFixed(2))));
    this.update({ screenZoom: next });
    return next;
  }

  public resetZoom(): void {
    this.update({ screenZoom: 1.0 });
  }
}

export const roomControlStore = new RoomControlStore();
