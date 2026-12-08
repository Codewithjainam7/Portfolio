"use client";

import { useEffect, useState } from "react";

export interface ViewportProfile {
  isMobileViewport: boolean;
  isCoarsePointer: boolean;
  isLowPowerGpu: boolean;
  isPortrait: boolean;
  width: number;
}

const DEFAULT_PROFILE: ViewportProfile = {
  isMobileViewport: false,
  isCoarsePointer: false,
  isLowPowerGpu: false,
  isPortrait: false,
  width: 1280,
};

export function useViewportProfile(): ViewportProfile {
  const [profile, setProfile] = useState<ViewportProfile>(DEFAULT_PROFILE);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const coarseQuery = window.matchMedia("(pointer: coarse)");

    const update = () => {
      const w = window.innerWidth;
      const h = Math.max(window.innerHeight, 1);
      const isCoarse = coarseQuery.matches;
      const isMobile = w < 768;
      const isPortrait = w / h < 1;
      const lowPower = isMobile || isCoarse;

      setProfile((prev) => {
        if (
          prev.isMobileViewport === isMobile &&
          prev.isCoarsePointer === isCoarse &&
          prev.isLowPowerGpu === lowPower &&
          prev.isPortrait === isPortrait &&
          prev.width === w
        ) {
          return prev;
        }
        return {
          isMobileViewport: isMobile,
          isCoarsePointer: isCoarse,
          isLowPowerGpu: lowPower,
          isPortrait,
          width: w,
        };
      });
    };

    update();
    window.addEventListener("resize", update, { passive: true });
    coarseQuery.addEventListener?.("change", update);
    return () => {
      window.removeEventListener("resize", update);
      coarseQuery.removeEventListener?.("change", update);
    };
  }, []);

  return profile;
}
