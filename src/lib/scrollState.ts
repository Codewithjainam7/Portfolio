import type Lenis from "lenis";

export type RoomMoodMode = "auto" | "cyber" | "amber" | "violet";

type ProgressListener = (smoothProgress: number, velocity: number) => void;

class ScrollControllerStore {
  public targetProgress = 0;
  public smoothProgress = 0;
  public velocity = 0;
  public signedVelocity = 0;
  public pointerX = 0;
  public pointerY = 0;
  public pcModeLocked = false;
  public rigModeLocked = false;
  public laptopModeLocked = false;
  public glassModeLocked = false;
  public isSoundActive = false;
  public moodMode: RoomMoodMode = "auto";
  public lastKeyPulseTime = -10;
  public lenis: Lenis | null = null;

  public triggerKeyPulse(): void {
    if (typeof performance !== "undefined") {
      this.lastKeyPulseTime = performance.now() * 0.001;
    }
  }

  private listeners = new Set<ProgressListener>();

  public subscribe(listener: ProgressListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public emit(smoothProgress: number, velocity: number): void {
    this.smoothProgress = smoothProgress;
    this.listeners.forEach((cb) => cb(smoothProgress, velocity));
  }

  public scrollToProgress(progress: number, immediate = false): void {
    const clamped = Math.max(0, Math.min(1, progress));
    this.targetProgress = clamped;
    if (!this.lenis || typeof document === "undefined") {
      return;
    }
    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );
    const targetY = clamped * maxScroll;
    if (immediate) {
      window.scrollTo({ top: targetY, behavior: "auto" });
    }
    const isCompactViewport = window.innerWidth < 768;
    this.lenis.scrollTo(targetY, {
      immediate,
      force: true,
      duration: immediate ? 0 : isCompactViewport ? 0.85 : 1.7,
      easing: (t: number) => 1 - Math.pow(1 - t, 4),
    });
  }

  public reset(): void {
    this.targetProgress = 0;
    this.smoothProgress = 0;
    this.velocity = 0;
    this.signedVelocity = 0;
    this.pcModeLocked = false;
    this.rigModeLocked = false;
    this.laptopModeLocked = false;
    this.glassModeLocked = false;
    this.lastKeyPulseTime = -10;
    this.emit(0, 0);
  }
}

export const scrollStore = new ScrollControllerStore();
