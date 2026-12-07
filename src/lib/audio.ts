// Interaction-only Web Audio engine — OFF by default, explicit resume() for browser autoplay policy.
import { scrollStore } from "./scrollState";

class RoomAudioEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private enabled = false;

  public isEnabled(): boolean {
    return this.enabled;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    return this.ctx;
  }

  private ensureNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const length = Math.floor(ctx.sampleRate * 0.22);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  private triggerClick(ctx: AudioContext, gainPeak = 0.08): void {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(760, now);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.028);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1600, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.036);
  }

  public async setEnabled(next: boolean): Promise<boolean> {
    if (!next) {
      this.enabled = false;
      scrollStore.isSoundActive = false;
      if (this.ctx && this.ctx.state === "running") {
        await this.ctx.suspend();
      }
      return false;
    }

    const ctx = this.ensureContext();
    if (!ctx) {
      this.enabled = false;
      scrollStore.isSoundActive = false;
      return false;
    }

    // Explicitly resume inside user gesture handler for Chrome/Brave autoplay policy
    if (ctx.state !== "running") {
      await ctx.resume();
    }
    this.enabled = true;
    scrollStore.isSoundActive = true;
    // Play immediate audible confirmation click
    this.triggerClick(ctx, 0.08);
    return true;
  }

  /**
   * Clean, subtle mechanical click (~30ms, gain 0.08) on UI interaction
   */
  public playTick(): void {
    scrollStore.triggerKeyPulse();
    if (!this.enabled || !this.ctx || this.ctx.state !== "running") return;
    this.triggerClick(this.ctx, 0.08);
  }

  /**
   * Gentle low-pass filtered air whoosh (~160ms) when jumping stations
   */
  public playWhoosh(): void {
    if (!this.enabled || !this.ctx || this.ctx.state !== "running") return;

    const ctx = this.ctx;
    const now = ctx.currentTime;
    const duration = 0.16;

    const source = ctx.createBufferSource();
    source.buffer = this.ensureNoiseBuffer(ctx);

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.Q.value = 0.8;
    filter.frequency.setValueAtTime(820, now);
    filter.frequency.exponentialRampToValueAtTime(220, now + duration);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.055, now + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    source.start(now);
    source.stop(now + duration + 0.01);
  }

  public dispose(): void {
    try {
      this.ctx?.close();
    } catch {
      // Ignore already-closed audio context on unmount
    }
    this.noiseBuffer = null;
    this.ctx = null;
    this.enabled = false;
    scrollStore.isSoundActive = false;
  }
}

export const roomAudio = new RoomAudioEngine();
