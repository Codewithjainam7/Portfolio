"use client";

import { useEffect, useState } from "react";

interface PreloaderProps {
  shadersCompiled: boolean;
  onComplete: () => void;
}

export function Preloader({ shadersCompiled, onComplete }: PreloaderProps) {
  const [percent, setPercent] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      setPercent((prev) => {
        // Ease smoothly up to 92% until shaders finish compiling
        const maxBeforeReady = shadersCompiled ? 100 : 92;
        const speed = shadersCompiled ? 2.4 : 1.1;
        const target = Math.min(
          maxBeforeReady,
          Math.floor((elapsed / 12) * speed)
        );
        return Math.max(prev, target);
      });
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [shadersCompiled]);

  useEffect(() => {
    if (!shadersCompiled || percent < 100) return;

    const fadeTimer = setTimeout(() => {
      setExiting(true);
    }, 180);

    const doneTimer = setTimeout(() => {
      onComplete();
    }, 680);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, [shadersCompiled, percent, onComplete]);

  return (
    <div
      aria-hidden={exiting}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#050507] bg-[radial-gradient(circle_at_50%_40%,rgba(34,211,238,0.06),transparent_60%)] px-6 transition-opacity duration-500 ${
        exiting ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <div className="w-full max-w-sm space-y-5">
        <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#64748b]">
          Studio 01 · Interactive WebGL Architecture
        </p>
        <div className="flex items-baseline justify-between">
          <span className="text-sm font-medium text-[#9ca3b2]">
            {shadersCompiled ? "Room shaders ready" : "Compiling WebGL shaders"}
          </span>
          <span className="font-mono text-4xl font-semibold tabular-nums tracking-tight text-[#f5f7fa]">
            {String(percent).padStart(2, "0")}%
          </span>
        </div>

        <div className="h-[2px] w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#22d3ee] to-[#8b5cf6] transition-[width] duration-150 ease-out"
            style={{ width: `${percent}%` }}
          />
        </div>

        <p className="text-xs text-[#64748b]">
          Scroll smoothly to tour the studio.
        </p>
      </div>
    </div>
  );
}
