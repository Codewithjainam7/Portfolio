"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  getActiveStation,
  PORTFOLIO_DATA,
  ProjectItem,
  SkillCategory,
  StationId,
} from "@/data/portfolio";
import { roomAudio } from "@/lib/audio";
import { roomControlStore } from "@/lib/roomControlStore";
import { scrollStore } from "@/lib/scrollState";
import { useViewportProfile } from "@/lib/useViewportProfile";
import { type WeskerContextHooks } from "@/lib/weskerEngine";
import { HudOverlay } from "./HudOverlay";
import { LiteModeView } from "./LiteModeView";
import { MobileFocusSheet, type MobileFocusMode } from "./os/MobileFocusSheet";
import { Preloader } from "./Preloader";

const Experience = dynamic(() => import("./three/Experience"), {
  ssr: false,
});

gsap.registerPlugin(ScrollTrigger);

export function SceneLoader() {
  const { isMobileViewport } = useViewportProfile();
  const [isLiteMode, setIsLiteMode] = useState(false);
  const [shadersCompiled, setShadersCompiled] = useState(false);
  const [preloaderDone, setPreloaderDone] = useState(false);

  const [activeStationId, setActiveStationId] = useState<StationId>("door");
  const [showScrollPrompt, setShowScrollPrompt] = useState(true);
  const [isInteractingWithPc, setIsInteractingWithPc] = useState(false);
  const [isInteractingWithRig, setIsInteractingWithRig] = useState(false);
  const [isInteractingWithLaptop, setIsInteractingWithLaptop] = useState(false);
  const [isInteractingWithGlass, setIsInteractingWithGlass] = useState(false);

  const [activeSkillCategory, setActiveSkillCategory] = useState<SkillCategory>(
    PORTFOLIO_DATA.skills[0]
  );
  const [selectedProject, setSelectedProject] = useState<ProjectItem>(
    PORTFOLIO_DATA.projects[0]
  );
  const [inspectedProject, setInspectedProject] = useState<ProjectItem | null>(
    null
  );
  const [soundEnabled, setSoundEnabled] = useState(false);

  const lastStationRef = useRef<StationId>("door");
  const lastPromptRef = useRef<boolean>(true);

  const handleShadersCompiled = useCallback(() => {
    setShadersCompiled(true);
  }, []);

  const handlePreloaderComplete = useCallback(() => {
    setPreloaderDone(true);
  }, []);

  const handleToggleSound = useCallback(async () => {
    const next = await roomAudio.setEnabled(!soundEnabled);
    setSoundEnabled(next);
    roomControlStore.update({ soundOn: next });
  }, [soundEnabled]);

  useEffect(() => {
    return roomControlStore.subscribe((state) => {
      setSoundEnabled(state.soundOn);
      scrollStore.moodMode = state.moodMode;
    });
  }, []);

  const handleExitLocks = useCallback(() => {
    scrollStore.pcModeLocked = false;
    scrollStore.rigModeLocked = false;
    scrollStore.laptopModeLocked = false;
    scrollStore.glassModeLocked = false;
    scrollStore.lenis?.start();
    roomControlStore.resetZoom();
    setIsInteractingWithPc(false);
    setIsInteractingWithRig(false);
    setIsInteractingWithLaptop(false);
    setIsInteractingWithGlass(false);
  }, []);

  const handleEnterPcMode = useCallback(() => {
    scrollStore.scrollToProgress(0.25, true);
    scrollStore.rigModeLocked = false;
    scrollStore.laptopModeLocked = false;
    scrollStore.glassModeLocked = false;
    scrollStore.pcModeLocked = true;
    scrollStore.lenis?.stop();
    setIsInteractingWithRig(false);
    setIsInteractingWithLaptop(false);
    setIsInteractingWithGlass(false);
    setIsInteractingWithPc(true);
    setActiveStationId("intro");
    lastStationRef.current = "intro";
  }, []);

  const handleEnterRigMode = useCallback(() => {
    scrollStore.scrollToProgress(0.45, true);
    scrollStore.pcModeLocked = false;
    scrollStore.laptopModeLocked = false;
    scrollStore.glassModeLocked = false;
    scrollStore.rigModeLocked = true;
    scrollStore.lenis?.stop();
    setIsInteractingWithPc(false);
    setIsInteractingWithLaptop(false);
    setIsInteractingWithGlass(false);
    setIsInteractingWithRig(true);
    setActiveStationId("skills");
    lastStationRef.current = "skills";
  }, []);

  const handleEnterLaptopMode = useCallback(() => {
    scrollStore.scrollToProgress(0.66, true);
    scrollStore.pcModeLocked = false;
    scrollStore.rigModeLocked = false;
    scrollStore.glassModeLocked = false;
    scrollStore.laptopModeLocked = true;
    scrollStore.lenis?.stop();
    setIsInteractingWithPc(false);
    setIsInteractingWithRig(false);
    setIsInteractingWithGlass(false);
    setIsInteractingWithLaptop(true);
    setActiveStationId("projects");
    lastStationRef.current = "projects";
  }, []);

  const handleEnterGlassMode = useCallback(() => {
    scrollStore.scrollToProgress(0.84, true);
    scrollStore.pcModeLocked = false;
    scrollStore.rigModeLocked = false;
    scrollStore.laptopModeLocked = false;
    scrollStore.glassModeLocked = true;
    scrollStore.lenis?.stop();
    setIsInteractingWithPc(false);
    setIsInteractingWithRig(false);
    setIsInteractingWithLaptop(false);
    setIsInteractingWithGlass(true);
    setActiveStationId("experience");
    lastStationRef.current = "experience";
  }, []);

  const handleTogglePcMode = useCallback(() => {
    if (isInteractingWithPc) {
      handleExitLocks();
    } else {
      handleEnterPcMode();
    }
  }, [isInteractingWithPc, handleExitLocks, handleEnterPcMode]);

  const handleToggleRigMode = useCallback(() => {
    if (isInteractingWithRig) {
      handleExitLocks();
    } else {
      handleEnterRigMode();
    }
  }, [isInteractingWithRig, handleExitLocks, handleEnterRigMode]);

  const handleToggleLaptopMode = useCallback(() => {
    if (isInteractingWithLaptop) {
      handleExitLocks();
    } else {
      handleEnterLaptopMode();
    }
  }, [isInteractingWithLaptop, handleExitLocks, handleEnterLaptopMode]);

  const handleToggleGlassMode = useCallback(() => {
    if (isInteractingWithGlass) {
      handleExitLocks();
    } else {
      handleEnterGlassMode();
    }
  }, [isInteractingWithGlass, handleExitLocks, handleEnterGlassMode]);

  const weskerHooks = useMemo<WeskerContextHooks>(
    () => ({
      onJumpToStation: (progress: number) => {
        scrollStore.pcModeLocked = false;
        scrollStore.rigModeLocked = false;
        scrollStore.laptopModeLocked = false;
        scrollStore.glassModeLocked = false;
        scrollStore.lenis?.start();
        setIsInteractingWithPc(false);
        setIsInteractingWithRig(false);
        setIsInteractingWithLaptop(false);
        setIsInteractingWithGlass(false);
        scrollStore.scrollToProgress(progress, false);
      },
      onSetMood: (mode) => {
        scrollStore.moodMode = mode;
        roomControlStore.update({ moodMode: mode });
      },
      onToggleSound: async (next?: boolean) => {
        const desired = next ?? !roomControlStore.getState().soundOn;
        const active = await roomAudio.setEnabled(desired);
        setSoundEnabled(active);
        roomControlStore.update({ soundOn: active });
      },
      onFocusPc: () => handleEnterPcMode(),
      onFocusRig: () => handleEnterRigMode(),
      onFocusLaptop: () => handleEnterLaptopMode(),
      onFocusHoloGlass: () => handleEnterGlassMode(),
    }),
    [handleEnterPcMode, handleEnterRigMode, handleEnterLaptopMode, handleEnterGlassMode]
  );

  // Escape exits screen lock mode, wheel adjusts zoom when locked outside scrollable panes
  useEffect(() => {
    if (
      !isInteractingWithPc &&
      !isInteractingWithRig &&
      !isInteractingWithLaptop &&
      !isInteractingWithGlass
    )
      return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        roomAudio.playTick();
        handleExitLocks();
      }
    };
    const onWheel = (e: WheelEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest("[data-lenis-prevent]")) return;
      roomControlStore.adjustZoom(e.deltaY < 0 ? 0.1 : -0.1);
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("wheel", onWheel, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("wheel", onWheel);
    };
  }, [
    isInteractingWithPc,
    isInteractingWithRig,
    isInteractingWithLaptop,
    isInteractingWithGlass,
    handleExitLocks,
  ]);

  const handleEnableLiteMode = useCallback(() => {
    setIsInteractingWithPc(false);
    setIsInteractingWithLaptop(false);
    setIsInteractingWithGlass(false);
    setInspectedProject(null);
    setIsLiteMode(true);
    setPreloaderDone(false);
    setShadersCompiled(false);
    scrollStore.reset();
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }, []);

  const handleEnable3DMode = useCallback(() => {
    scrollStore.reset();
    lastStationRef.current = "door";
    lastPromptRef.current = true;
    setIsInteractingWithPc(false);
    setIsInteractingWithRig(false);
    setIsInteractingWithLaptop(false);
    setIsInteractingWithGlass(false);
    setInspectedProject(null);
    setActiveStationId("door");
    setShowScrollPrompt(true);
    setShadersCompiled(false);
    setPreloaderDone(false);
    setIsLiteMode(false);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }, []);

  useEffect(() => {
    if (isLiteMode || preloaderDone) {
      document.body.style.overflow =
        isInteractingWithPc ||
        isInteractingWithRig ||
        isInteractingWithLaptop ||
        isInteractingWithGlass
          ? "hidden"
          : "";
    } else {
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [
    isLiteMode,
    preloaderDone,
    isInteractingWithPc,
    isInteractingWithRig,
    isInteractingWithLaptop,
    isInteractingWithGlass,
  ]);

  useEffect(() => {
    if (isLiteMode || !preloaderDone) return;

    window.scrollTo(0, 0);

    // Fast touch response on phones, slow heavy cinematic glide on desktop wheel
    const lenis = new Lenis({
      lerp: isMobileViewport ? 0.24 : 0.06,
      smoothWheel: true,
      wheelMultiplier: isMobileViewport ? 1.2 : 0.55,
      syncTouch: isMobileViewport,
      touchMultiplier: isMobileViewport ? 2.2 : 1.0,
    });

    scrollStore.lenis = lenis;

    const onLenisScroll = ({
      progress,
      velocity,
    }: {
      progress: number;
      velocity: number;
    }) => {
      if (
        !scrollStore.pcModeLocked &&
        !scrollStore.rigModeLocked &&
        !scrollStore.laptopModeLocked &&
        !scrollStore.glassModeLocked
      ) {
        scrollStore.targetProgress = progress;
        scrollStore.velocity = velocity;
        scrollStore.signedVelocity = velocity;
      }
      ScrollTrigger.update();
    };

    lenis.on("scroll", onLenisScroll);

    const tickerCb = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tickerCb);
    gsap.ticker.lagSmoothing(0);

    const unsubscribeProgress = scrollStore.subscribe((smoothProgress) => {
      const nextStation = getActiveStation(smoothProgress);
      if (nextStation.id !== lastStationRef.current) {
        lastStationRef.current = nextStation.id;
        setActiveStationId(nextStation.id);
      }
      const nextPrompt = smoothProgress <= 0.05;
      if (nextPrompt !== lastPromptRef.current) {
        lastPromptRef.current = nextPrompt;
        setShowScrollPrompt(nextPrompt);
      }
    });

    return () => {
      unsubscribeProgress();
      lenis.off("scroll", onLenisScroll);
      gsap.ticker.remove(tickerCb);
      lenis.destroy();
      scrollStore.lenis = null;
    };
  }, [isLiteMode, preloaderDone, isMobileViewport]);

  useEffect(() => {
    return () => {
      roomAudio.dispose();
    };
  }, []);

  if (isLiteMode) {
    return (
      <LiteModeView
        onEnable3DMode={handleEnable3DMode}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        weskerHooks={weskerHooks}
      />
    );
  }

  // Mount interactive DOM overlays ONLY when focused so unfocused screens show clean standby
  const isNearMonitor = isInteractingWithPc;
  const isNearLaptop = isInteractingWithLaptop;
  const mobileFocusMode: MobileFocusMode | null = !isMobileViewport
    ? null
    : isInteractingWithPc
      ? "pc"
      : isInteractingWithRig
        ? "rig"
        : isInteractingWithLaptop
          ? "laptop"
          : isInteractingWithGlass
            ? "glass"
            : null;

  return (
    <main className="relative min-h-screen bg-[#0b0d14] text-[#f5f7fa]">
      <Experience
        activeSkillCategory={activeSkillCategory}
        onSelectSkillCategory={setActiveSkillCategory}
        selectedProject={selectedProject}
        onSelectProject={setSelectedProject}
        onOpenBreakdown={setInspectedProject}
        isNearMonitor={isNearMonitor}
        isNearLaptop={isNearLaptop}
        isInteractingWithPc={isInteractingWithPc}
        isInteractingWithRig={isInteractingWithRig}
        isInteractingWithLaptop={isInteractingWithLaptop}
        isInteractingWithGlass={isInteractingWithGlass}
        onEnterPcMode={handleEnterPcMode}
        onEnterRigMode={handleEnterRigMode}
        onEnterLaptopMode={handleEnterLaptopMode}
        onEnterGlassMode={handleEnterGlassMode}
        weskerHooks={weskerHooks}
        onShadersCompiled={handleShadersCompiled}
      />

      {!preloaderDone && (
        <Preloader
          shadersCompiled={shadersCompiled}
          onComplete={handlePreloaderComplete}
        />
      )}

      {mobileFocusMode && (
        <MobileFocusSheet
          mode={mobileFocusMode}
          activeSkillCategory={activeSkillCategory}
          onSelectSkillCategory={setActiveSkillCategory}
          selectedProject={selectedProject}
          onSelectProject={setSelectedProject}
          onOpenBreakdown={setInspectedProject}
          onClose={handleExitLocks}
          weskerHooks={weskerHooks}
        />
      )}

      <HudOverlay
        activeStationId={activeStationId}
        showScrollPrompt={showScrollPrompt}
        isInteractingWithPc={isInteractingWithPc}
        isInteractingWithRig={isInteractingWithRig}
        isInteractingWithLaptop={isInteractingWithLaptop}
        isInteractingWithGlass={isInteractingWithGlass}
        onTogglePcMode={handleTogglePcMode}
        onToggleRigMode={handleToggleRigMode}
        onToggleLaptopMode={handleToggleLaptopMode}
        onToggleGlassMode={handleToggleGlassMode}
        onExitLocks={handleExitLocks}
        activeSkillCategory={activeSkillCategory}
        onSelectSkillCategory={setActiveSkillCategory}
        selectedProject={selectedProject}
        onSelectProject={setSelectedProject}
        inspectedProject={inspectedProject}
        onInspectProject={setInspectedProject}
        onEnableLiteMode={handleEnableLiteMode}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
      />

      {/* Shorter 300vh spacer on mobile for quick thumb swipes; 1000vh on desktop for Lusion-style glide */}
      <div
        className={`pointer-events-none relative ${
          isMobileViewport ? "h-[300vh]" : "h-[1000vh]"
        }`}
        aria-hidden="true"
      />
    </main>
  );
}
