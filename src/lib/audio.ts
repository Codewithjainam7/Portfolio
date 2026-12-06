// Procedural Web Audio engine — muted by default and requires explicit user toggle.

class RoomAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private droneOscA: OscillatorNode | null = null;
  private droneOscB: OscillatorNode | null = null;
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
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0;
      this.masterGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  private startAmbientDrone(): void {
    if (!this.ctx || !this.masterGain || this.droneOscA) return;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 180;
    filter.Q.value = 0.8;

    const droneGain = this.ctx.createGain();
    droneGain.gain.value = 0.06;

    const oscA = this.ctx.createOscillator();
    oscA.type = "sine";
    oscA.frequency.value = 55; // A1 warm room hum

    const oscB = this.ctx.createOscillator();
    oscB.type = "triangle";
    oscB.frequency.value = 82.41; // E2 soft fifth

    oscA.connect(filter);
    oscB.connect(filter);
    filter.connect(droneGain);
    droneGain.connect(this.masterGain);

    oscA.start();
    oscB.start();

    this.droneOscA = oscA;
    this.droneOscB = oscB;
  }

  public async setEnabled(next: boolean): Promise<boolean> {
    this.enabled = next;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) {
      this.enabled = false;
      return false;
    }

    if (next) {
      if (ctx.state === "suspended") {
        await ctx.resume();
      }
      this.startAmbientDrone();
      this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
      this.masterGain.gain.setTargetAtTime(0.45, ctx.currentTime, 0.25);
      this.playTick(660, 0.045);
    } else {
      this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
      this.masterGain.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
    }

    return this.enabled;
  }

  public playTick(freq = 520, duration = 0.035): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.68, now + duration);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  public playStationChime(index: number): void {
    const scale = [329.63, 392.0, 440.0, 523.25, 587.33, 659.25];
    const freq = scale[index % scale.length] ?? 440;
    this.playTick(freq, 0.06);
  }

  public dispose(): void {
    try {
      this.droneOscA?.stop();
      this.droneOscB?.stop();
      this.ctx?.close();
    } catch {
      // Ignore already-closed context errors during teardown
    }
    this.droneOscA = null;
    this.droneOscB = null;
    this.masterGain = null;
    this.ctx = null;
    this.enabled = false;
  }
}

export const roomAudio = new RoomAudioEngine();
