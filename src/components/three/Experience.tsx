"use client";

import { PerformanceMonitor } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Bloom, EffectComposer, Vignette } from "@react-three/postprocessing";
import { Suspense, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { ProjectItem, SkillCategory } from "@/data/portfolio";
import { type WeskerContextHooks } from "@/lib/weskerEngine";
import { LaptopProjectsOs } from "../os/LaptopProjectsOs";
import { WindowsDesktop } from "../os/WindowsDesktop";
import { CameraRig } from "./CameraRig";
import { screenSync } from "./MonitorOsPortal";
import { RoomScene } from "./RoomScene";

interface ExperienceProps {
  activeSkillCategory: SkillCategory;
  selectedProject: ProjectItem;
  onSelectProject: (project: ProjectItem) => void;
  onOpenBreakdown: (project: ProjectItem) => void;
  isNearMonitor: boolean;
  isNearLaptop: boolean;
  isInteractingWithPc: boolean;
  isInteractingWithLaptop: boolean;
  onEnterPcMode: () => void;
  onEnterLaptopMode: () => void;
  onEnterGlassMode: () => void;
  weskerHooks?: WeskerContextHooks;
  onShadersCompiled: () => void;
}

export default function Experience({
  activeSkillCategory,
  selectedProject,
  onSelectProject,
  onOpenBreakdown,
  isNearMonitor,
  isNearLaptop,
  isInteractingWithPc,
  isInteractingWithLaptop,
  onEnterPcMode,
  onEnterLaptopMode,
  onEnterGlassMode,
  weskerHooks,
  onShadersCompiled,
}: ExperienceProps) {
  const [dpr, setDpr] = useState<number>(1.5);
  const [bloomEnabled, setBloomEnabled] = useState<boolean>(true);

  const monitorHostRef = useRef<HTMLDivElement>(null);
  const monitorOuterRef = useRef<HTMLDivElement>(null);
  const monitorInnerRef = useRef<HTMLDivElement>(null);

  const laptopHostRef = useRef<HTMLDivElement>(null);
  const laptopOuterRef = useRef<HTMLDivElement>(null);
  const laptopInnerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    screenSync.attach(
      "monitor",
      monitorHostRef.current,
      monitorOuterRef.current,
      monitorInnerRef.current
    );
    screenSync.attach(
      "laptop",
      laptopHostRef.current,
      laptopOuterRef.current,
      laptopInnerRef.current
    );
    return () => {
      screenSync.attach("monitor", null, null, null);
      screenSync.attach("laptop", null, null, null);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-0 bg-[#0b0d14]">
      <Canvas
        dpr={[1, dpr]}
        shadows={false}
        camera={{ fov: 45, near: 0.1, far: 45, position: [0, 1.52, 5.75] }}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
          failIfMajorPerformanceCaveat: false,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.35,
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
            isInteractingWithLaptop={isInteractingWithLaptop}
            onEnterPcMode={onEnterPcMode}
            onEnterLaptopMode={onEnterLaptopMode}
            onEnterGlassMode={onEnterGlassMode}
            onShadersCompiled={onShadersCompiled}
          />
          {bloomEnabled && (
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
            {isNearMonitor && (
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
            {isNearLaptop && (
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
    </div>
  );
}
