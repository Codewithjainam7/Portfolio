"use client";

import { PerformanceMonitor } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { Suspense, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { ProjectItem, SkillCategory } from "@/data/portfolio";
import { WindowsDesktop } from "../os/WindowsDesktop";
import { CameraRig } from "./CameraRig";
import { monitorSync } from "./MonitorOsPortal";
import { RoomScene } from "./RoomScene";

interface ExperienceProps {
  activeSkillCategory: SkillCategory;
  selectedProject: ProjectItem;
  isInteractingWithPc: boolean;
  onEnterPcMode: () => void;
  onShadersCompiled: () => void;
}

export default function Experience({
  activeSkillCategory,
  selectedProject,
  isInteractingWithPc,
  onEnterPcMode,
  onShadersCompiled,
}: ExperienceProps) {
  const [dpr, setDpr] = useState<number>(1.5);
  const [bloomEnabled, setBloomEnabled] = useState<boolean>(true);

  const osHostRef = useRef<HTMLDivElement>(null);
  const osOuterRef = useRef<HTMLDivElement>(null);
  const osInnerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    monitorSync.attach(
      osHostRef.current,
      osOuterRef.current,
      osInnerRef.current
    );
    return () => {
      monitorSync.attach(null, null, null);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-0 bg-[#0b0d14]">
      <Canvas
        dpr={[1, dpr]}
        shadows={false}
        camera={{ fov: 45, near: 0.1, far: 45, position: [0, 1.52, 5.75] }}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
        onCreated={({ gl }) => {
          gl.outputColorSpace = THREE.SRGBColorSpace;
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
            selectedProject={selectedProject}
            isInteractingWithPc={isInteractingWithPc}
            onEnterPcMode={onEnterPcMode}
            onShadersCompiled={onShadersCompiled}
          />
          {bloomEnabled && (
            <EffectComposer multisampling={0}>
              <Bloom
                intensity={0.4}
                luminanceThreshold={1.08}
                luminanceSmoothing={0.38}
                mipmapBlur
              />
            </EffectComposer>
          )}
        </Suspense>
      </Canvas>

      {/* Pure React 19 DOM sibling layer synced to the 3D monitor plane */}
      <div
        ref={osHostRef}
        style={{ opacity: 0, transition: "opacity 180ms ease" }}
        className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
      >
        <div
          ref={osOuterRef}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            transformStyle: "preserve-3d",
            pointerEvents: "none",
          }}
        >
          <div
            ref={osInnerRef}
            style={{
              position: "absolute",
              pointerEvents: isInteractingWithPc ? "auto" : "none",
            }}
          >
            <WindowsDesktop
              isInteracting={isInteractingWithPc}
              onRequestInteract={onEnterPcMode}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
