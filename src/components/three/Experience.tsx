"use client";

import { PerformanceMonitor } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Bloom, EffectComposer, Vignette } from "@react-three/postprocessing";
import { Suspense, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { type SkillCategory, type ProjectItem } from "@/data/portfolio";
import { useViewportProfile } from "@/lib/useViewportProfile";
import { type WeskerContextHooks } from "@/lib/weskerEngine";
import { LaptopProjectsOs } from "../os/LaptopProjectsOs";
import { PcRigOs } from "../os/PcRigOs";
import { WeskerHoloGlassOs } from "../os/WeskerHoloGlassOs";
import { WindowsDesktop } from "../os/WindowsDesktop";
import { CameraRig } from "./CameraRig";
import { screenSync } from "./MonitorOsPortal";
import { RoomScene } from "./RoomScene";

interface ExperienceProps {
  activeSkillCategory: SkillCategory;
  onSelectSkillCategory: (cat: SkillCategory) => void;
  selectedProject: ProjectItem;
  onSelectProject: (project: ProjectItem) => void;
  onOpenBreakdown: (project: ProjectItem) => void;
  isNearMonitor: boolean;
  isNearLaptop: boolean;
  isInteractingWithPc: boolean;
  isInteractingWithRig: boolean;
  isInteractingWithLaptop: boolean;
  isInteractingWithGlass: boolean;
  onEnterPcMode: () => void;
  onEnterRigMode: () => void;
  onEnterLaptopMode: () => void;
  onEnterGlassMode: () => void;
  weskerHooks?: WeskerContextHooks;
  onShadersCompiled: () => void;
}

export default function Experience({
  activeSkillCategory,
  onSelectSkillCategory,
  selectedProject,
  onSelectProject,
  onOpenBreakdown,
  isNearMonitor,
  isNearLaptop,
  isInteractingWithPc,
  isInteractingWithRig,
  isInteractingWithLaptop,
  isInteractingWithGlass,
  onEnterPcMode,
  onEnterRigMode,
  onEnterLaptopMode,
  onEnterGlassMode,
  weskerHooks,
  onShadersCompiled,
}: ExperienceProps) {
  const { isLowPowerGpu, isMobileViewport } = useViewportProfile();
  const [dpr, setDpr] = useState<number>(1.5);
  const [bloomEnabled, setBloomEnabled] = useState<boolean>(true);
  const canvasDpr: [number, number] = isLowPowerGpu ? [1, 1.15] : [1, dpr];

  const monitorHostRef = useRef<HTMLDivElement>(null);
  const monitorOuterRef = useRef<HTMLDivElement>(null);
  const monitorInnerRef = useRef<HTMLDivElement>(null);

  const pcRigHostRef = useRef<HTMLDivElement>(null);
  const pcRigOuterRef = useRef<HTMLDivElement>(null);
  const pcRigInnerRef = useRef<HTMLDivElement>(null);

  const laptopHostRef = useRef<HTMLDivElement>(null);
  const laptopOuterRef = useRef<HTMLDivElement>(null);
  const laptopInnerRef = useRef<HTMLDivElement>(null);

  const glassHostRef = useRef<HTMLDivElement>(null);
  const glassOuterRef = useRef<HTMLDivElement>(null);
  const glassInnerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    screenSync.attach(
      "monitor",
      monitorHostRef.current,
      monitorOuterRef.current,
      monitorInnerRef.current
    );
    screenSync.attach(
      "pcRig",
      pcRigHostRef.current,
      pcRigOuterRef.current,
      pcRigInnerRef.current
    );
    screenSync.attach(
      "laptop",
      laptopHostRef.current,
      laptopOuterRef.current,
      laptopInnerRef.current
    );
    screenSync.attach(
      "glass",
      glassHostRef.current,
      glassOuterRef.current,
      glassInnerRef.current
    );
    return () => {
      screenSync.attach("monitor", null, null, null);
      screenSync.attach("pcRig", null, null, null);
      screenSync.attach("laptop", null, null, null);
      screenSync.attach("glass", null, null, null);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-0 bg-[#0b0d14]">
      <Canvas
        dpr={canvasDpr}
        shadows={false}
        camera={{ fov: 45, near: 0.1, far: 45, position: [0, 1.52, 5.75] }}
        gl={{
          antialias: !isLowPowerGpu,
          powerPreference: "high-performance",
          failIfMajorPerformanceCaveat: false,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: isLowPowerGpu ? 1.44 : 1.35,
        }}
        onCreated={({ gl }) => {
          gl.outputColorSpace = THREE.SRGBColorSpace;
          gl.domElement.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
          });
        }}
      >
        <PerformanceMonitor
          flipflops={2}
          onDecline={() => {
            setDpr(1);
            setBloomEnabled(false);
          }}
          onIncline={() => {
            setDpr(1.5);
            setBloomEnabled(true);
          }}
          onFallback={() => {
            setDpr(1);
            setBloomEnabled(false);
          }}
        />

        <Suspense fallback={null}>
          <CameraRig />
          <RoomScene
            activeSkillCategory={activeSkillCategory}
            isNearMonitor={isNearMonitor}
            isNearLaptop={isNearLaptop}
            isInteractingWithPc={isInteractingWithPc}
            isInteractingWithRig={isInteractingWithRig}
            isInteractingWithLaptop={isInteractingWithLaptop}
            isInteractingWithGlass={isInteractingWithGlass}
            isLowPowerGpu={isLowPowerGpu}
            onEnterPcMode={onEnterPcMode}
            onEnterRigMode={onEnterRigMode}
            onEnterLaptopMode={onEnterLaptopMode}
            onEnterGlassMode={onEnterGlassMode}
            onShadersCompiled={onShadersCompiled}
          />
          {!isLowPowerGpu && bloomEnabled && (
            <EffectComposer multisampling={0}>
              <Bloom
                intensity={0.28}
                luminanceThreshold={1.28}
                luminanceSmoothing={0.42}
                mipmapBlur
              />
              <Vignette eskil={false} offset={0.22} darkness={0.44} />
            </EffectComposer>
          )}
        </Suspense>
      </Canvas>

      {/* Station 1 Windows 11 OS DOM Layer — Mounted ONLY when near Station 1 */}
      <div
        ref={monitorHostRef}
        style={{ opacity: 0, transition: "opacity 160ms ease" }}
        className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
      >
        <div
          ref={monitorOuterRef}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            transformStyle: "preserve-3d",
            pointerEvents: "none",
          }}
        >
          <div
            ref={monitorInnerRef}
            style={{
              position: "absolute",
              pointerEvents: isInteractingWithPc ? "auto" : "none",
            }}
          >
            {!isMobileViewport && isNearMonitor && (
              <WindowsDesktop
                isInteracting={isInteractingWithPc}
                onRequestInteract={onEnterPcMode}
                weskerHooks={weskerHooks}
              />
            )}
          </div>
        </div>
      </div>

      {/* Station 3 Laptop Windows 11 Projects OS DOM Layer — Mounted ONLY when near Station 3 */}
      <div
        ref={laptopHostRef}
        style={{ opacity: 0, transition: "opacity 160ms ease" }}
        className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
      >
        <div
          ref={laptopOuterRef}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            transformStyle: "preserve-3d",
            pointerEvents: "none",
          }}
        >
          <div
            ref={laptopInnerRef}
            style={{
              position: "absolute",
              pointerEvents: isInteractingWithLaptop ? "auto" : "none",
            }}
          >
            {!isMobileViewport && isNearLaptop && (
              <LaptopProjectsOs
                selectedProject={selectedProject}
                onSelectProject={onSelectProject}
                onOpenBreakdown={onOpenBreakdown}
                isInteracting={isInteractingWithLaptop}
                onRequestInteract={onEnterLaptopMode}
                weskerHooks={weskerHooks}
              />
            )}
          </div>
        </div>
      </div>

      {/* Station 2 PC Case Internal LCD OS DOM Layer — Mounted ONLY when focused */}
      <div
        ref={pcRigHostRef}
        style={{ opacity: 0, transition: "opacity 160ms ease" }}
        className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
      >
        <div
          ref={pcRigOuterRef}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            transformStyle: "preserve-3d",
            pointerEvents: "none",
          }}
        >
          <div
            ref={pcRigInnerRef}
            style={{
              position: "absolute",
              pointerEvents: isInteractingWithRig ? "auto" : "none",
            }}
          >
            {!isMobileViewport && isInteractingWithRig && (
              <PcRigOs
                activeSkillCategory={activeSkillCategory}
                onSelectSkillCategory={onSelectSkillCategory}
                isInteracting={isInteractingWithRig}
                onRequestInteract={onEnterRigMode}
              />
            )}
          </div>
        </div>
      </div>

      {/* Station 4 Wesker Holographic Glass Interactive DOM Layer — Mounted ONLY when focused */}
      <div
        ref={glassHostRef}
        style={{ opacity: 0, transition: "opacity 160ms ease" }}
        className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
      >
        <div
          ref={glassOuterRef}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            transformStyle: "preserve-3d",
            pointerEvents: "none",
          }}
        >
          <div
            ref={glassInnerRef}
            style={{
              position: "absolute",
              pointerEvents: isInteractingWithGlass ? "auto" : "none",
            }}
          >
            {!isMobileViewport && isInteractingWithGlass && (
              <WeskerHoloGlassOs
                isInteracting={isInteractingWithGlass}
                onRequestInteract={onEnterGlassMode}
                weskerHooks={weskerHooks}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
