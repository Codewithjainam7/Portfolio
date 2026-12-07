"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  getActiveStation,
  PORTFOLIO_DATA,
  ProjectItem,
  SkillCategory,
  StationId,
} from "@/data/portfolio";
import { roomAudio } from "@/lib/audio";
import { scrollStore } from "@/lib/scrollState";
import { HudOverlay } from "./HudOverlay";
import { LiteModeView } from "./LiteModeView";
import { Preloader } from "./Preloader";

const Experience = dynamic(() => import("./three/Experience"), {
  ssr: false,
});

gsap.registerPlugin(ScrollTrigger);

export function SceneLoader() {
  const [isLiteMode, setIsLiteMode] = useState(false);
  const [shadersCompiled, setShadersCompiled] = useState(false);
  const [preloaderDone, setPreloaderDone] = useState(false);

  const [activeStationId, setActiveStationId] = useState<StationId>("door");
  const [showScrollPrompt, setShowScrollPrompt] = useState(true);
  const [isInteractingWithPc, setIsInteractingWithPc] = useState(false);

  const [activeSkillCategory, setActiveSkillCategory] = useState<SkillCategory>(
    PORTFOLIO_DATA.skills[0]
  );
  const [selectedProject, setSelectedProject] = useState<ProjectItem>(
    PORTFOLIO_DATA.projects[0]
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
  }, [soundEnabled]);

  const handleEnterPcMode = useCallback(() => {
    scrollStore.pcModeLocked = true;
    scrollStore.lenis?.stop();
    setIsInteractingWithPc(true);
    setActiveStationId("intro");
    lastStationRef.current = "intro";
    scrollStore.scrollToProgress(0.25, true);
  }, []);

  const handleExitPcMode = useCallback(() => {
    scrollStore.pcModeLocked = false;
    scrollStore.lenis?.start();
    setIsInteractingWithPc(false);
  }, []);

  const handleTogglePcMode = useCallback(() => {
    if (isInteractingWithPc) {
      handleExitPcMode();
    } else {
      handleEnterPcMode();
    }
  }, [isInteractingWithPc, handleEnterPcMode, handleExitPcMode]);

  // Escape key cleanly exits PC lock-in mode
  useEffect(() => {
    if (!isInteractingWithPc) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        roomAudio.playTick();
        handleExitPcMode();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isInteractingWithPc, handleExitPcMode]);

  const handleEnableLiteMode = useCallback(() => {
    setIsInteractingWithPc(false);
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
      document.body.style.overflow = "";
    } else {
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isLiteMode, preloaderDone]);

  useEffect(() => {
    if (isLiteMode || !preloaderDone) return;

    window.scrollTo(0, 0);

    const lenis = new Lenis({
      lerp: 0.08,
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.35,
    });

    scrollStore.lenis = lenis;

    const onLenisScroll = ({
      progress,
      velocity,
    }: {
      progress: number;
      velocity: number;
    }) => {
      if (!scrollStore.pcModeLocked) {
        scrollStore.targetProgress = progress;
        scrollStore.velocity = velocity;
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
  }, [isLiteMode, preloaderDone]);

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
      />
    );
  }

  return (
    <main className="relative min-h-screen bg-[#0b0d14] text-[#f5f7fa]">
      <Experience
        activeSkillCategory={activeSkillCategory}
        selectedProject={selectedProject}
        isInteractingWithPc={isInteractingWithPc}
        onEnterPcMode={handleEnterPcMode}
        onShadersCompiled={handleShadersCompiled}
      />

      {!preloaderDone && (
        <Preloader
          shadersCompiled={shadersCompiled}
          onComplete={handlePreloaderComplete}
        />
      )}

      <HudOverlay
        activeStationId={activeStationId}
        showScrollPrompt={showScrollPrompt}
        isInteractingWithPc={isInteractingWithPc}
        onTogglePcMode={handleTogglePcMode}
        onExitPcMode={handleExitPcMode}
        activeSkillCategory={activeSkillCategory}
        onSelectSkillCategory={setActiveSkillCategory}
        selectedProject={selectedProject}
        onSelectProject={setSelectedProject}
        onEnableLiteMode={handleEnableLiteMode}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
      />

      <div
        className="pointer-events-none relative h-[600vh]"
        aria-hidden="true"
      />
    </main>
  );
}
