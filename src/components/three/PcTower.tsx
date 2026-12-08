"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { SkillCategory } from "@/data/portfolio";
import { roomControlStore } from "@/lib/roomControlStore";
import {
  createBrushedMetalMaps,
  createContactShadowTexture,
  createMotherboardPcbTexture,
} from "./pbrMaterials";
import { createPcLcdSkillsTexture } from "./proceduralTextures";
import { ScreenOsSync } from "./MonitorOsPortal";

interface PcTowerProps {
  activeSkillCategory: SkillCategory;
  isInteractingWithRig?: boolean;
  isLowPowerGpu?: boolean;
  onEnterRigMode?: () => void;
  position?: [number, number, number];
  rotation?: [number, number, number];
}

function createAioPumpLcdTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#060b14";
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = "#22d3ee";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(128, 128, 108, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "#8b5cf6";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(128, 128, 90, -Math.PI * 0.4, Math.PI * 0.85);
    ctx.stroke();

    ctx.fillStyle = "#94a3b8";
    ctx.font = "600 20px monospace";
    ctx.textAlign = "center";
    ctx.fillText("RYZEN 9 // CPU", 128, 88);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 54px monospace";
    ctx.fillText("42°C", 128, 144);

    ctx.fillStyle = "#22d3ee";
    ctx.font = "600 17px monospace";
    ctx.fillText("2400 RPM", 128, 184);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function SpinningFan({
  position,
  rotation = [0, 0, 0],
  radius = 0.058,
  ringColor = "#22d3ee",
  speed = 4.6,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  radius?: number;
  ringColor?: string;
  speed?: number;
}) {
  const rotorRef = useRef<THREE.Group>(null);

  useFrame((_, rawDelta) => {
    if (rotorRef.current) {
      const fanMode = roomControlStore.getState().pcFanMode;
      const mult = fanMode === "turbo" ? 2.1 : fanMode === "balanced" ? 1.0 : 0.55;
      rotorRef.current.rotation.z -= Math.min(rawDelta, 0.05) * speed * mult;
    }
  });

  return (
    <group position={position} rotation={rotation}>
      {/* Chamfered square fan shroud corners */}
      <mesh>
        <torusGeometry args={[radius, radius * 0.11, 10, 24]} />
        <meshStandardMaterial
          color={ringColor}
          emissive={ringColor}
          emissiveIntensity={1.55}
          toneMapped={false}
        />
      </mesh>
      <mesh>
        <torusGeometry args={[radius * 1.07, radius * 0.05, 8, 24]} />
        <meshStandardMaterial color="#181f2c" roughness={0.35} metalness={0.8} />
      </mesh>

      {/* Spinning hub + 7 curved blades */}
      <group ref={rotorRef}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[radius * 0.24, radius * 0.24, 0.014, 14]} />
          <meshStandardMaterial color="#253044" roughness={0.28} metalness={0.88} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.008]}>
          <cylinderGeometry args={[radius * 0.13, radius * 0.13, 0.004, 14]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.2} metalness={0.94} />
        </mesh>
        {[0, 1, 2, 3, 4, 5, 6].map((b) => {
          const angle = (b / 7) * Math.PI * 2;
          return (
            <group key={b} rotation={[0, 0, angle]}>
              <mesh position={[radius * 0.48, 0, 0]} rotation={[0.42, 0, 0]}>
                <boxGeometry args={[radius * 0.62, radius * 0.17, 0.0035]} />
                <meshStandardMaterial color="#2c374e" roughness={0.4} metalness={0.55} />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
}

export function PcTower({
  activeSkillCategory,
  isInteractingWithRig = false,
  isLowPowerGpu = false,
  onEnterRigMode,
  position = [1.38, 1.09, -1.96],
  rotation = [0, 0.46, 0],
}: PcTowerProps) {
  const ramMatRefs = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const gpuFinsRef = useRef<THREE.InstancedMesh>(null);
  const radFinsRef = useRef<THREE.InstancedMesh>(null);

  const pcLcdTex = useMemo(
    () => createPcLcdSkillsTexture(activeSkillCategory),
    [activeSkillCategory]
  );

  useEffect(() => {
    return () => {
      pcLcdTex.dispose();
    };
  }, [pcLcdTex]);

  const staticAssets = useMemo(() => {
    const metalMaps = createBrushedMetalMaps(2, 2);
    const pcbTex = createMotherboardPcbTexture();
    const pumpLcdTex = createAioPumpLcdTexture();
    const shadowTex = createContactShadowTexture();

    // Two curved braided AIO coolant tubes exiting cleanly from right side of CPU pump block
    const tubeCurveA = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.082, 0.114, -0.034),
      new THREE.Vector3(0.018, 0.142, 0.012),
      new THREE.Vector3(-0.028, 0.202, 0.085),
      new THREE.Vector3(-0.01, 0.258, 0.155),
    ]);
    const tubeCurveB = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.082, 0.088, -0.034),
      new THREE.Vector3(0.012, 0.116, 0.026),
      new THREE.Vector3(-0.036, 0.19, 0.102),
      new THREE.Vector3(0.016, 0.258, 0.172),
    ]);
    const aioTubeAGeo = new THREE.TubeGeometry(tubeCurveA, 36, 0.009, 10, false);
    const aioTubeBGeo = new THREE.TubeGeometry(tubeCurveB, 36, 0.009, 10, false);

    // Dual copper GPU heatpipes running along GPU shroud edge
    const pipeCurveA = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.068, -0.015, -0.14),
      new THREE.Vector3(-0.078, -0.015, -0.04),
      new THREE.Vector3(-0.078, -0.018, 0.08),
      new THREE.Vector3(-0.062, -0.018, 0.14),
    ]);
    const gpuPipeGeo = new THREE.TubeGeometry(pipeCurveA, 24, 0.0038, 8, false);

    // 24-pin ATX motherboard braided power bundle
    const atxCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.095, 0.06, 0.082),
      new THREE.Vector3(0.045, 0.055, 0.128),
      new THREE.Vector3(0.052, -0.03, 0.145),
      new THREE.Vector3(0.095, -0.14, 0.125),
    ]);
    const atxCableGeo = new THREE.TubeGeometry(atxCurve, 28, 0.012, 10, false);

    // Dual 8-pin GPU power cables routing cleanly to PSU shroud
    const gpuCableCurveA = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.072, -0.016, 0.055),
      new THREE.Vector3(-0.096, -0.055, 0.072),
      new THREE.Vector3(-0.068, -0.115, 0.068),
      new THREE.Vector3(0.0, -0.15, 0.055),
    ]);
    const gpuCableCurveB = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.072, -0.016, 0.075),
      new THREE.Vector3(-0.096, -0.055, 0.092),
      new THREE.Vector3(-0.068, -0.115, 0.088),
      new THREE.Vector3(0.0, -0.15, 0.075),
    ]);
    const gpuCableAGeo = new THREE.TubeGeometry(gpuCableCurveA, 24, 0.0065, 8, false);
    const gpuCableBGeo = new THREE.TubeGeometry(gpuCableCurveB, 24, 0.0065, 8, false);

    return {
      metalMaps,
      pcbTex,
      pumpLcdTex,
      shadowTex,
      aioTubeAGeo,
      aioTubeBGeo,
      gpuPipeGeo,
      atxCableGeo,
      gpuCableAGeo,
      gpuCableBGeo,
    };
  }, []);

  useEffect(() => {
    return () => {
      staticAssets.metalMaps.dispose();
      staticAssets.pcbTex.dispose();
      staticAssets.pumpLcdTex.dispose();
      staticAssets.shadowTex.dispose();
      staticAssets.aioTubeAGeo.dispose();
      staticAssets.aioTubeBGeo.dispose();
      staticAssets.gpuPipeGeo.dispose();
      staticAssets.atxCableGeo.dispose();
      staticAssets.gpuCableAGeo.dispose();
      staticAssets.gpuCableBGeo.dispose();
    };
  }, [staticAssets]);

  // Populate 28 GPU heatsink fins & 32 360mm radiator fins cleanly in 1 draw call each
  useEffect(() => {
    const dummy = new THREE.Object3D();
    if (gpuFinsRef.current) {
      for (let i = 0; i < 28; i++) {
        dummy.position.set(0.02, 0.002, -0.15 + i * 0.0112);
        dummy.updateMatrix();
        gpuFinsRef.current.setMatrixAt(i, dummy.matrix);
      }
      gpuFinsRef.current.instanceMatrix.needsUpdate = true;
    }
    if (radFinsRef.current) {
      for (let i = 0; i < 32; i++) {
        dummy.position.set(0.01, 0.274, -0.19 + i * 0.0124);
        dummy.updateMatrix();
        radFinsRef.current.setMatrixAt(i, dummy.matrix);
      }
      radFinsRef.current.instanceMatrix.needsUpdate = true;
    }
  }, []);

  const colorA = useMemo(() => new THREE.Color("#22d3ee"), []);
  const colorB = useMemo(() => new THREE.Color("#8b5cf6"), []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const rgbMode = roomControlStore.getState().pcRgbMode;
    ramMatRefs.current.forEach((mat, idx) => {
      if (!mat) return;
      if (rgbMode === "cyan") {
        mat.emissive.copy(colorA);
      } else if (rgbMode === "violet") {
        mat.emissive.copy(colorB);
      } else {
        const mix = 0.5 + 0.5 * Math.sin(t * 2.2 + idx * 0.9);
        mat.emissive.copy(colorA).lerp(colorB, mix);
      }
      mat.color.copy(mat.emissive);
    });
  });

  return (
    <group position={position} rotation={rotation}>
      {/* Contact shadow under PC feet */}
      <mesh position={[0, -0.303, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.42, 0.64]} />
        <meshBasicMaterial
          map={staticAssets.shadowTex}
          transparent
          opacity={0.78}
          depthWrite={false}
        />
      </mesh>

      {/* Internal studio illumination (soft top-front fill prevents specular orbs on matte PCB & glass) */}
      {!isLowPowerGpu && (
        <pointLight
          position={[-0.04, 0.24, 0.16]}
          intensity={0.85}
          distance={2.6}
          decay={1}
          color="#e0f2fe"
        />
      )}
      <mesh position={[-0.105, 0.282, 0]}>
        <boxGeometry args={[0.008, 0.008, 0.4]} />
        <meshStandardMaterial
          color="#f8fafc"
          emissive="#38bdf8"
          emissiveIntensity={0.85}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[-0.105, -0.015, 0.224]}>
        <boxGeometry args={[0.008, 0.44, 0.008]} />
        <meshStandardMaterial
          color="#f8fafc"
          emissive="#a5f3fc"
          emissiveIntensity={0.75}
          toneMapped={false}
        />
      </mesh>

      {/* ==================== CHAMFERED CHASSIS & CNC FEET ==================== */}
      {/* 4 CNC Aluminum Isolation Feet */}
      {[
        [-0.12, -0.295, -0.22],
        [0.12, -0.295, -0.22],
        [-0.12, -0.295, 0.22],
        [0.12, -0.295, 0.22],
      ].map(([fx, fy, fz], idx) => (
        <mesh key={idx} position={[fx, fy, fz]}>
          <cylinderGeometry args={[0.024, 0.028, 0.022, 16]} />
          <meshStandardMaterial color="#2a3347" roughness={0.22} metalness={0.92} />
        </mesh>
      ))}

      {/* Top & Bottom Beveled Brushed Aluminum Chassis Panels */}
      <RoundedBox
        args={[0.315, 0.024, 0.545]}
        radius={0.006}
        smoothness={2}
        position={[0, 0.298, 0]}
      >
        <meshStandardMaterial
          map={staticAssets.metalMaps.map}
          bumpMap={staticAssets.metalMaps.bumpMap}
          bumpScale={0.002}
          roughnessMap={staticAssets.metalMaps.roughnessMap}
          roughness={0.35}
          metalness={0.86}
        />
      </RoundedBox>
      <RoundedBox
        args={[0.315, 0.024, 0.545]}
        radius={0.006}
        smoothness={2}
        position={[0, -0.278, 0]}
      >
        <meshStandardMaterial
          map={staticAssets.metalMaps.map}
          bumpMap={staticAssets.metalMaps.bumpMap}
          bumpScale={0.002}
          roughnessMap={staticAssets.metalMaps.roughnessMap}
          roughness={0.35}
          metalness={0.86}
        />
      </RoundedBox>

      {/* Front Top I/O Module (Power Button + USB-C + Dual USB-A) */}
      <group position={[-0.07, 0.312, 0.215]}>
        <mesh position={[-0.03, 0, 0]}>
          <cylinderGeometry args={[0.008, 0.008, 0.004, 16]} />
          <meshStandardMaterial
            color="#22d3ee"
            emissive="#22d3ee"
            emissiveIntensity={2.0}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0.005, 0, 0]}>
          <boxGeometry args={[0.014, 0.004, 0.006]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.3} metalness={0.9} />
        </mesh>
        <mesh position={[0.03, 0, 0]}>
          <boxGeometry args={[0.016, 0.004, 0.008]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.3} metalness={0.9} />
        </mesh>
      </group>

      {/* Rear Frame (-Z) & Solid Right Cable-Tray Wall (+X) */}
      <mesh position={[0, 0.01, -0.262]}>
        <boxGeometry args={[0.31, 0.58, 0.02]} />
        <meshStandardMaterial
          map={staticAssets.metalMaps.map}
          roughness={0.4}
          metalness={0.82}
        />
      </mesh>
      <mesh position={[0.146, 0.01, 0]}>
        <boxGeometry args={[0.02, 0.57, 0.52]} />
        <meshStandardMaterial color="#121722" roughness={0.42} metalness={0.78} />
      </mesh>
      {/* Front-Left Aluminum Corner Pillar */}
      <mesh position={[-0.146, 0.01, 0.26]}>
        <boxGeometry args={[0.022, 0.58, 0.022]} />
        <meshStandardMaterial color="#232c3f" roughness={0.26} metalness={0.9} />
      </mesh>

      {/* ==================== PSU SHROUD + VISIBLE PSU + INTERACTIVE SKILLS LCD ==================== */}
      <RoundedBox
        args={[0.26, 0.09, 0.49]}
        radius={0.006}
        smoothness={2}
        position={[0.01, -0.228, 0]}
      >
        <meshStandardMaterial color="#141925" roughness={0.4} metalness={0.72} />
      </RoundedBox>
      {/* Glowing ARGB Shroud Accent Bar (tucked cleanly along inner PSU shelf behind Skills LCD) */}
      <mesh position={[-0.088, -0.18, 0]}>
        <boxGeometry args={[0.008, 0.006, 0.44]} />
        <meshStandardMaterial
          color="#8b5cf6"
          emissive="#8b5cf6"
          emissiveIntensity={1.05}
          toneMapped={false}
        />
      </mesh>
      {/* Ventilated PSU Rear Cutout Badge */}
      <mesh position={[-0.121, -0.228, -0.17]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[0.11, 0.06]} />
        <meshStandardMaterial color="#1e293b" roughness={0.35} metalness={0.85} />
      </mesh>

      {/* In-Case Interactive Skills & Telemetry LCD Panel (mounted cleanly above bottom bezel with zero cutoff) */}
      <group position={[-0.132, -0.156, 0.015]} rotation={[0, -Math.PI / 2, 0]}>
        <RoundedBox
          args={[0.356, 0.19, 0.012]}
          radius={0.005}
          smoothness={2}
          position={[0, 0, -0.007]}
        >
          <meshStandardMaterial color="#141925" roughness={0.28} metalness={0.86} />
        </RoundedBox>
        <mesh
          onClick={(e) => {
            if (!isInteractingWithRig && onEnterRigMode) {
              e.stopPropagation();
              onEnterRigMode();
            }
          }}
          onPointerOver={(e) => {
            if (onEnterRigMode) {
              e.stopPropagation();
              document.body.style.cursor = "pointer";
            }
          }}
          onPointerOut={() => {
            document.body.style.cursor = "auto";
          }}
        >
          <planeGeometry args={[0.34, 0.175]} />
          <meshStandardMaterial
            map={pcLcdTex}
            emissiveMap={pcLcdTex}
            emissive="#ffffff"
            emissiveIntensity={1.18}
            roughness={0.35}
          />
        </mesh>
        <ScreenOsSync
          id="pcRig"
          active={isInteractingWithRig}
          distanceFactor={0.25}
          position={[0, 0, 0.005]}
        />
      </group>

      {/* ==================== FLAGSHIP ATX MOTHERBOARD & VRM/M.2 ARMOR ==================== */}
      <mesh position={[0.126, 0.06, -0.05]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[0.3, 0.36]} />
        <meshStandardMaterial
          map={staticAssets.pcbTex}
          roughness={0.82}
          metalness={0.15}
        />
      </mesh>
      {/* Thick PCB backing */}
      <mesh position={[0.132, 0.06, -0.05]}>
        <boxGeometry args={[0.01, 0.36, 0.3]} />
        <meshStandardMaterial color="#0b0f18" roughness={0.6} metalness={0.4} />
      </mesh>

      {/* Sculpted VRM Heatsinks + Illuminated ROG/Pro Badge */}
      <RoundedBox
        args={[0.036, 0.17, 0.048]}
        radius={0.004}
        smoothness={2}
        position={[0.105, 0.11, -0.16]}
      >
        <meshStandardMaterial
          map={staticAssets.metalMaps.map}
          roughness={0.38}
          metalness={0.86}
        />
      </RoundedBox>
      <mesh position={[0.086, 0.11, -0.16]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[0.032, 0.08]} />
        <meshStandardMaterial
          color="#22d3ee"
          emissive="#22d3ee"
          emissiveIntensity={1.3}
          toneMapped={false}
        />
      </mesh>
      <RoundedBox
        args={[0.034, 0.038, 0.115]}
        radius={0.004}
        smoothness={2}
        position={[0.105, 0.2, -0.075]}
      >
        <meshStandardMaterial color="#2a3449" roughness={0.24} metalness={0.9} />
      </RoundedBox>

      {/* Dual M.2 NVMe Shield + Silver CMOS Battery */}
      <RoundedBox
        args={[0.016, 0.03, 0.12]}
        radius={0.003}
        smoothness={2}
        position={[0.114, 0.025, -0.07]}
      >
        <meshStandardMaterial color="#334155" roughness={0.26} metalness={0.92} />
      </RoundedBox>
      <RoundedBox
        args={[0.016, 0.028, 0.11]}
        radius={0.003}
        smoothness={2}
        position={[0.114, -0.07, -0.07]}
      >
        <meshStandardMaterial color="#252f42" roughness={0.28} metalness={0.9} />
      </RoundedBox>
      <mesh position={[0.12, -0.07, -0.15]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.012, 0.012, 0.004, 16]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.18} metalness={0.95} />
      </mesh>

      {/* 4 Dominator-Style Vertical RGB DDR5 RAM Sticks */}
      {[0.006, 0.022, 0.038, 0.054].map((rz, idx) => (
        <group key={rz} position={[0.1, 0.11, rz]}>
          <mesh>
            <boxGeometry args={[0.034, 0.108, 0.0085]} />
            <meshStandardMaterial color="#182030" roughness={0.3} metalness={0.85} />
          </mesh>
          <mesh position={[-0.018, 0, 0]}>
            <boxGeometry args={[0.005, 0.104, 0.007]} />
            <meshStandardMaterial
              ref={(el) => {
                ramMatRefs.current[idx] = el;
              }}
              color="#22d3ee"
              emissive="#22d3ee"
              emissiveIntensity={1.85}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      {/* ==================== FLAGSHIP AIO COOLER + TUBE COMBS + 360MM FINNED RADIATOR ==================== */}
      {/* Circular Pump Head with Brass Fittings + Live Mini LCD */}
      <group position={[0.088, 0.1, -0.075]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.044, 0.046, 0.046, 28]} />
          <meshStandardMaterial color="#1b2232" roughness={0.24} metalness={0.9} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.021]}>
          <torusGeometry args={[0.041, 0.003, 10, 28]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.2} metalness={0.94} />
        </mesh>
        <mesh position={[0, 0, 0.024]}>
          <circleGeometry args={[0.036, 24]} />
          <meshStandardMaterial
            map={staticAssets.pumpLcdTex}
            emissiveMap={staticAssets.pumpLcdTex}
            emissive="#ffffff"
            emissiveIntensity={1.25}
          />
        </mesh>
      </group>

      {/* Curved Braided Liquid-Cooling Tubes + Machined Aluminum Tube Combs */}
      <mesh geometry={staticAssets.aioTubeAGeo}>
        <meshStandardMaterial color="#202736" roughness={0.78} metalness={0.22} />
      </mesh>
      <mesh geometry={staticAssets.aioTubeBGeo}>
        <meshStandardMaterial color="#202736" roughness={0.78} metalness={0.22} />
      </mesh>
      <mesh position={[-0.008, 0.168, 0.056]} rotation={[0.45, 0.2, 0]}>
        <boxGeometry args={[0.018, 0.018, 0.046]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.25} metalness={0.92} />
      </mesh>

      {/* Top 360mm Finned Radiator + End Tanks + 3 Spinning PWM RGB Fans */}
      <mesh position={[0.01, 0.274, -0.215]}>
        <boxGeometry args={[0.18, 0.032, 0.024]} />
        <meshStandardMaterial color="#171d2a" roughness={0.35} metalness={0.8} />
      </mesh>
      <mesh position={[0.01, 0.274, 0.215]}>
        <boxGeometry args={[0.18, 0.032, 0.024]} />
        <meshStandardMaterial color="#171d2a" roughness={0.35} metalness={0.8} />
      </mesh>
      <instancedMesh ref={radFinsRef} args={[undefined, undefined, 32]}>
        <boxGeometry args={[0.175, 0.028, 0.004]} />
        <meshStandardMaterial color="#2b354a" roughness={0.4} metalness={0.75} />
      </instancedMesh>
      {[-0.135, 0.0, 0.135].map((fz, i) => (
        <SpinningFan
          key={`rad-${fz}`}
          position={[0.01, 0.244, fz]}
          rotation={[Math.PI / 2, 0, 0]}
          radius={0.056}
          ringColor={i === 1 ? "#8b5cf6" : "#22d3ee"}
          speed={4.5 + i * 0.35}
        />
      ))}

      {/* ==================== FLAGSHIP 3.5-SLOT FINNED GPU + COPPER HEATPIPES + ANTI-SAG ==================== */}
      <group position={[0.02, 0.002, -0.02]}>
        {/* Anodized Slotted Backplate + Core X-Bracket */}
        <RoundedBox
          args={[0.165, 0.008, 0.35]}
          radius={0.002}
          smoothness={2}
          position={[0, 0.028, 0]}
        >
          <meshStandardMaterial
            map={staticAssets.metalMaps.map}
            roughness={0.28}
            metalness={0.9}
          />
        </RoundedBox>
        <mesh position={[0.01, 0.033, -0.04]}>
          <boxGeometry args={[0.045, 0.003, 0.045]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.2} metalness={0.95} />
        </mesh>

        {/* 28 Instanced Internal Aluminum Heatsink Cooling Fins */}
        <instancedMesh ref={gpuFinsRef} args={[undefined, undefined, 28]} position={[-0.02, 0.018, 0]}>
          <boxGeometry args={[0.145, 0.036, 0.0035]} />
          <meshStandardMaterial color="#475569" roughness={0.32} metalness={0.86} />
        </instancedMesh>

        {/* Exposed Copper Heatpipes */}
        <mesh geometry={staticAssets.gpuPipeGeo} position={[-0.02, 0.018, 0.02]}>
          <meshStandardMaterial color="#d97706" roughness={0.22} metalness={0.92} />
        </mesh>

        {/* Sculpted Chamfered Shroud + GeForce RGB Emblem */}
        <RoundedBox
          args={[0.158, 0.042, 0.34]}
          radius={0.006}
          smoothness={2}
          position={[-0.004, -0.002, 0]}
        >
          <meshStandardMaterial color="#1a2130" roughness={0.34} metalness={0.82} />
        </RoundedBox>
        <mesh position={[-0.084, 0.005, 0.01]}>
          <boxGeometry args={[0.006, 0.012, 0.2]} />
          <meshStandardMaterial
            color="#22d3ee"
            emissive="#22d3ee"
            emissiveIntensity={2.0}
            toneMapped={false}
          />
        </mesh>

        {/* 3 Spinning GPU Axial Fans */}
        {[-0.105, 0.0, 0.105].map((gz, i) => (
          <SpinningFan
            key={`gpu-${gz}`}
            position={[-0.005, -0.026, gz]}
            rotation={[Math.PI / 2, 0, 0]}
            radius={0.042}
            ringColor={i === 1 ? "#a78bfa" : "#22d3ee"}
            speed={5.1 + i * 0.3}
          />
        ))}

        {/* Vertical Anti-Sag GPU Support Pillar */}
        <mesh position={[-0.06, -0.075, 0.145]}>
          <cylinderGeometry args={[0.006, 0.007, 0.09, 12]} />
          <meshStandardMaterial color="#334155" roughness={0.28} metalness={0.9} />
        </mesh>
      </group>

      {/* ==================== SLEEVED POWER CABLES WITH MACHINED COMBS ==================== */}
      <mesh geometry={staticAssets.atxCableGeo}>
        <meshStandardMaterial color="#1f2738" roughness={0.78} metalness={0.2} />
      </mesh>
      {[0.02, -0.04, -0.1].map((cy) => (
        <mesh key={cy} position={[0.052, cy, 0.14]} rotation={[0.15, 0, 0]}>
          <boxGeometry args={[0.026, 0.008, 0.026]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.25} metalness={0.92} />
        </mesh>
      ))}
      <mesh geometry={staticAssets.gpuCableAGeo}>
        <meshStandardMaterial color="#1d2638" roughness={0.78} metalness={0.2} />
      </mesh>
      <mesh geometry={staticAssets.gpuCableBGeo}>
        <meshStandardMaterial color="#1d2638" roughness={0.78} metalness={0.2} />
      </mesh>
      <mesh position={[-0.088, -0.075, 0.08]} rotation={[0, 0, 0.2]}>
        <boxGeometry args={[0.012, 0.008, 0.036]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.25} metalness={0.92} />
      </mesh>

      {/* ==================== FRONT INTAKE (3) + REAR EXHAUST (1) FANS ==================== */}
      {[0.145, 0.0, -0.145].map((fy, i) => (
        <SpinningFan
          key={`front-${fy}`}
          position={[0.01, fy, 0.23]}
          radius={0.06}
          ringColor={i === 1 ? "#8b5cf6" : "#22d3ee"}
          speed={4.4 + i * 0.4}
        />
      ))}
      <SpinningFan
        position={[0.01, 0.11, -0.24]}
        radius={0.056}
        ringColor="#8b5cf6"
        speed={4.8}
      />

      {/* ==================== CERAMIC-FRAMED LIGHTWEIGHT TEMPERED GLASS PANELS ==================== */}
      {/* Side Tempered Glass (-X) + Dark Ceramic Bezel Trim */}
      <mesh position={[-0.148, 0.01, 0]}>
        <boxGeometry args={[0.008, 0.56, 0.5]} />
        <meshStandardMaterial
          color="#cbd5e1"
          roughness={0.28}
          metalness={0.18}
          transparent
          opacity={0.055}
        />
      </mesh>
      <mesh position={[-0.149, 0.282, 0]}>
        <boxGeometry args={[0.009, 0.016, 0.5]} />
        <meshStandardMaterial color="#090c12" roughness={0.4} />
      </mesh>
      <mesh position={[-0.149, -0.262, 0]}>
        <boxGeometry args={[0.009, 0.016, 0.5]} />
        <meshStandardMaterial color="#090c12" roughness={0.4} />
      </mesh>

      {/* Front Tempered Glass (+Z) */}
      <mesh position={[0, 0.01, 0.262]}>
        <boxGeometry args={[0.285, 0.56, 0.008]} />
        <meshStandardMaterial
          color="#cbd5e1"
          roughness={0.28}
          metalness={0.18}
          transparent
          opacity={0.1}
        />
      </mesh>
    </group>
  );
}
