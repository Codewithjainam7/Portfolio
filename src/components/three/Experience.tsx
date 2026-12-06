"use client";

import { PerformanceMonitor } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { Suspense, useState } from "react";
import * as THREE from "three";
import { CameraRig } from "./CameraRig";
import { RoomScene } from "./RoomScene";

interface ExperienceProps {
  activeAccentColor: string;
  onShadersCompiled: () => void;
}

export default function Experience({
  activeAccentColor,
  onShadersCompiled,
}: ExperienceProps) {
  const [dpr, setDpr] = useState<number>(1.5);
  const [bloomEnabled, setBloomEnabled] = useState<boolean>(true);

  return (
    <div className="fixed inset-0 z-0 bg-[#050507]">
      <Canvas
        dpr={[1, dpr]}
        shadows={false}
        camera={{ fov: 45, near: 0.1, far: 45, position: [0, 1.52, 5.75] }}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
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
            activeAccentColor={activeAccentColor}
            onShadersCompiled={onShadersCompiled}
          />
          {bloomEnabled && (
            <EffectComposer multisampling={0}>
              <Bloom
                intensity={0.48}
                luminanceThreshold={1.05}
                luminanceSmoothing={0.38}
                mipmapBlur
              />
            </EffectComposer>
          )}
        </Suspense>
      </Canvas>
    </div>
  );
}
