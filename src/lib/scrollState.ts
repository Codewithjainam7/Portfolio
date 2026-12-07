import type Lenis from "lenis";

type ProgressListener = (smoothProgress: number, velocity: number) => void;

class ScrollControllerStore {
  public targetProgress = 0;
  public smoothProgress = 0;
  public velocity = 0;
  public pointerX = 0;
  public pointerY = 0;
  public pcModeLocked = false;
  public laptopModeLocked = false;
  public lenis: Lenis | null = null;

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
    if (!this.lenis || typeof document === "undefined") {
      this.targetProgress = clamped;
      return;
    }
    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );
    this.lenis.scrollTo(clamped * maxScroll, {
      immediate,
      duration: immediate ? 0 : 1.7,
      easing: (t: number) => 1 - Math.pow(1 - t, 4),
    });
  }

  public reset(): void {
    this.targetProgress = 0;
    this.smoothProgress = 0;
    this.velocity = 0;
    this.pcModeLocked = false;
    this.laptopModeLocked = false;
    this.emit(0, 0);
  }
}

export const scrollStore = new ScrollControllerStore();
