"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { SkillCategory } from "@/data/portfolio";
import { createPcLcdSkillsTexture } from "./proceduralTextures";

interface PcTowerProps {
  activeSkillCategory: SkillCategory;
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
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(128, 128, 92, -Math.PI * 0.4, Math.PI * 0.85);
    ctx.stroke();

    ctx.fillStyle = "#94a3b8";
    ctx.font = "600 22px monospace";
    ctx.textAlign = "center";
    ctx.fillText("CPU TEMP", 128, 92);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 56px monospace";
    ctx.fillText("42°C", 128, 148);

    ctx.fillStyle = "#22d3ee";
    ctx.font = "600 18px sans-serif";
    ctx.fillText("AIO LIQUID", 128, 186);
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
      rotorRef.current.rotation.z -= Math.min(rawDelta, 0.05) * speed;
    }
  });

  return (
    <group position={position} rotation={rotation}>
      {/* Outer luminous ring */}
      <mesh>
        <torusGeometry args={[radius, radius * 0.12, 10, 24]} />
        <meshStandardMaterial
          color={ringColor}
          emissive={ringColor}
          emissiveIntensity={1.65}
          toneMapped={false}
        />
      </mesh>
      {/* Spinning rotor hub + 5 angled blades */}
      <group ref={rotorRef}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[radius * 0.24, radius * 0.24, 0.012, 12]} />
          <meshStandardMaterial color="#1e293b" roughness={0.35} metalness={0.8} />
        </mesh>
        {[0, 1, 2, 3, 4].map((b) => {
          const angle = (b / 5) * Math.PI * 2;
          return (
            <group key={b} rotation={[0, 0, angle]}>
              <mesh position={[radius * 0.45, 0, 0]} rotation={[0.35, 0, 0]}>
                <boxGeometry args={[radius * 0.65, radius * 0.22, 0.004]} />
                <meshStandardMaterial color="#273247" roughness={0.45} metalness={0.5} />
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
  position = [1.38, 1.09, -1.96],
  rotation = [0, 0.46, 0],
}: PcTowerProps) {
  const ramMatRefs = useRef<(THREE.MeshStandardMaterial | null)[]>([]);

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
    const pumpLcdTex = createAioPumpLcdTexture();

    // Two curved black braided AIO liquid-cooling tubes from CPU block to top 360mm radiator
    const tubeCurveA = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.055, 0.095, -0.09),
      new THREE.Vector3(-0.02, 0.125, -0.055),
      new THREE.Vector3(-0.045, 0.195, 0.045),
      new THREE.Vector3(-0.02, 0.255, 0.14),
    ]);
    const tubeCurveB = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.055, 0.075, -0.095),
      new THREE.Vector3(-0.03, 0.105, -0.04),
      new THREE.Vector3(-0.055, 0.185, 0.075),
      new THREE.Vector3(0.015, 0.255, 0.155),
    ]);
    const aioTubeAGeo = new THREE.TubeGeometry(tubeCurveA, 32, 0.0085, 8, false);
    const aioTubeBGeo = new THREE.TubeGeometry(tubeCurveB, 32, 0.0085, 8, false);

    // 24-pin ATX motherboard power cable curving cleanly into PSU grommet
    const atxCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.085, 0.06, 0.08),
      new THREE.Vector3(0.04, 0.055, 0.125),
      new THREE.Vector3(0.05, -0.03, 0.14),
      new THREE.Vector3(0.085, -0.14, 0.12),
    ]);
    const atxCableGeo = new THREE.TubeGeometry(atxCurve, 24, 0.011, 8, false);

    // Dual 8-pin GPU power cables routing down into PSU shroud
    const gpuCableCurveA = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.075, -0.02, 0.06),
      new THREE.Vector3(-0.095, -0.055, 0.075),
      new THREE.Vector3(-0.07, -0.115, 0.07),
      new THREE.Vector3(-0.01, -0.15, 0.055),
    ]);
    const gpuCableCurveB = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.075, -0.02, 0.08),
      new THREE.Vector3(-0.095, -0.055, 0.095),
      new THREE.Vector3(-0.07, -0.115, 0.09),
      new THREE.Vector3(-0.01, -0.15, 0.075),
    ]);
    const gpuCableAGeo = new THREE.TubeGeometry(gpuCableCurveA, 20, 0.006, 8, false);
    const gpuCableBGeo = new THREE.TubeGeometry(gpuCableCurveB, 20, 0.006, 8, false);

    return {
      pumpLcdTex,
      aioTubeAGeo,
      aioTubeBGeo,
      atxCableGeo,
      gpuCableAGeo,
      gpuCableBGeo,
    };
  }, []);

  useEffect(() => {
    return () => {
      staticAssets.pumpLcdTex.dispose();
      staticAssets.aioTubeAGeo.dispose();
      staticAssets.aioTubeBGeo.dispose();
      staticAssets.atxCableGeo.dispose();
      staticAssets.gpuCableAGeo.dispose();
      staticAssets.gpuCableBGeo.dispose();
    };
  }, [staticAssets]);

  const colorA = useMemo(() => new THREE.Color("#22d3ee"), []);
  const colorB = useMemo(() => new THREE.Color("#8b5cf6"), []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;

    // Subtle RGB wave cycling across 4 vertical DDR5 RAM sticks
    ramMatRefs.current.forEach((mat, idx) => {
      if (!mat) return;
      const mix = 0.5 + 0.5 * Math.sin(t * 2.2 + idx * 0.9);
      mat.emissive.copy(colorA).lerp(colorB, mix);
      mat.color.copy(mat.emissive);
    });
  });

  return (
    <group position={position} rotation={rotation}>
      {/* Internal illumination + cyan/white LED strip highlighting motherboard, GPU, and cables */}
      <pointLight
        position={[-0.06, 0.06, 0.04]}
        intensity={3.6}
        distance={2.2}
        decay={1.8}
        color="#e0f2fe"
      />
      <mesh position={[-0.125, 0.278, 0]}>
        <boxGeometry args={[0.014, 0.01, 0.44]} />
        <meshStandardMaterial
          color="#f8fafc"
          emissive="#38bdf8"
          emissiveIntensity={2.0}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[-0.125, -0.04, 0.235]}>
        <boxGeometry args={[0.012, 0.46, 0.01]} />
        <meshStandardMaterial
          color="#f8fafc"
          emissive="#a5f3fc"
          emissiveIntensity={1.6}
          toneMapped={false}
        />
      </mesh>

      {/* ==================== CHASSIS FRAME ==================== */}
      {/* Top & Bottom Panels */}
      <mesh position={[0, 0.305, 0]}>
        <boxGeometry args={[0.31, 0.022, 0.54]} />
        <meshStandardMaterial color="#171d29" roughness={0.32} metalness={0.85} />
      </mesh>
      <mesh position={[0, -0.305, 0]}>
        <boxGeometry args={[0.31, 0.022, 0.54]} />
        <meshStandardMaterial color="#171d29" roughness={0.32} metalness={0.85} />
      </mesh>
      {/* Rear Frame (-Z) & Solid Right Cable-Tray Wall (+X) */}
      <mesh position={[0, 0, -0.26]}>
        <boxGeometry args={[0.31, 0.61, 0.02]} />
        <meshStandardMaterial color="#141a26" roughness={0.38} metalness={0.8} />
      </mesh>
      <mesh position={[0.145, 0, 0]}>
        <boxGeometry args={[0.02, 0.6, 0.52]} />
        <meshStandardMaterial color="#121722" roughness={0.42} metalness={0.78} />
      </mesh>
      {/* Front-Left Aluminum Corner Pillar */}
      <mesh position={[-0.145, 0, 0.26]}>
        <boxGeometry args={[0.022, 0.61, 0.022]} />
        <meshStandardMaterial color="#1f2737" roughness={0.28} metalness={0.88} />
      </mesh>

      {/* ==================== PSU SHROUD + SKILLS LCD PANEL ==================== */}
      <mesh position={[0.01, -0.22, 0]}>
        <boxGeometry args={[0.26, 0.14, 0.49]} />
        <meshStandardMaterial color="#131824" roughness={0.4} metalness={0.7} />
      </mesh>
      {/* In-Case Skills LCD Screen Mounted on Lower Shroud Window (-X side) */}
      <group position={[-0.123, -0.205, 0.0]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh position={[0, 0, -0.008]}>
          <boxGeometry args={[0.35, 0.21, 0.012]} />
          <meshStandardMaterial color="#1a2232" roughness={0.26} metalness={0.88} />
        </mesh>
        <mesh>
          <planeGeometry args={[0.33, 0.192]} />
          <meshStandardMaterial
            map={pcLcdTex}
            emissiveMap={pcLcdTex}
            emissive="#ffffff"
            emissiveIntensity={1.15}
            roughness={0.16}
          />
        </mesh>
      </group>

      {/* ==================== ATX MOTHERBOARD & HARDWARE ==================== */}
      {/* Motherboard PCB */}
      <mesh position={[0.125, 0.06, -0.05]}>
        <boxGeometry args={[0.012, 0.36, 0.3]} />
        <meshStandardMaterial color="#0e131e" roughness={0.55} metalness={0.45} />
      </mesh>
      {/* Metallic VRM Heatsinks (Rear + Top) */}
      <mesh position={[0.105, 0.11, -0.16]}>
        <boxGeometry args={[0.032, 0.16, 0.045]} />
        <meshStandardMaterial color="#2a3449" roughness={0.25} metalness={0.88} />
      </mesh>
      <mesh position={[0.105, 0.2, -0.075]}>
        <boxGeometry args={[0.032, 0.038, 0.11]} />
        <meshStandardMaterial color="#2a3449" roughness={0.25} metalness={0.88} />
      </mesh>
      {/* Brushed M.2 NVMe Shield */}
      <mesh position={[0.112, 0.02, -0.07]}>
        <boxGeometry args={[0.014, 0.028, 0.11]} />
        <meshStandardMaterial color="#334155" roughness={0.28} metalness={0.9} />
      </mesh>

      {/* 4 Vertical Animated RGB RAM Sticks */}
      {[0.008, 0.024, 0.04, 0.056].map((rz, idx) => (
        <group key={rz} position={[0.1, 0.11, rz]}>
          <mesh>
            <boxGeometry args={[0.032, 0.105, 0.008]} />
            <meshStandardMaterial color="#182030" roughness={0.35} metalness={0.8} />
          </mesh>
          <mesh position={[-0.017, 0, 0]}>
            <boxGeometry args={[0.005, 0.1, 0.007]} />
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

      {/* ==================== CIRCULAR AIO LIQUID COOLER + 360mm RADIATOR ==================== */}
      {/* Circular Pump Block + Mini Temp/Skills LCD */}
      <group position={[0.088, 0.1, -0.075]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.042, 0.044, 0.045, 24]} />
          <meshStandardMaterial color="#1b2232" roughness={0.25} metalness={0.88} />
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

      {/* Curved Braided Liquid-Cooling Tubes */}
      <mesh geometry={staticAssets.aioTubeAGeo}>
        <meshStandardMaterial color="#181c26" roughness={0.78} metalness={0.18} />
      </mesh>
      <mesh geometry={staticAssets.aioTubeBGeo}>
        <meshStandardMaterial color="#181c26" roughness={0.78} metalness={0.18} />
      </mesh>

      {/* Top 360mm Radiator + 3 Spinning RGB Fans */}
      <mesh position={[0.01, 0.272, 0.0]}>
        <boxGeometry args={[0.2, 0.03, 0.42]} />
        <meshStandardMaterial color="#151b28" roughness={0.45} metalness={0.7} />
      </mesh>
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

      {/* ==================== TRIPLE-FAN CHUNKY GPU ==================== */}
      <group position={[0.02, -0.02, -0.02]}>
        {/* Anodized Backplate */}
        <mesh position={[0, 0.026, 0]}>
          <boxGeometry args={[0.16, 0.008, 0.34]} />
          <meshStandardMaterial color="#263044" roughness={0.3} metalness={0.88} />
        </mesh>
        {/* Metallic Heatsink & Shroud */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.156, 0.044, 0.335]} />
          <meshStandardMaterial color="#1a2130" roughness={0.35} metalness={0.8} />
        </mesh>
        {/* Glowing RGB Side Logo Strip */}
        <mesh position={[-0.08, 0.005, 0.01]}>
          <boxGeometry args={[0.006, 0.012, 0.18]} />
          <meshStandardMaterial
            color="#22d3ee"
            emissive="#22d3ee"
            emissiveIntensity={2.0}
            toneMapped={false}
          />
        </mesh>
        {/* 3 Spinning GPU Cooling Fans (underside facing downward) */}
        {[-0.105, 0.0, 0.105].map((gz, i) => (
          <SpinningFan
            key={`gpu-${gz}`}
            position={[-0.005, -0.025, gz]}
            rotation={[Math.PI / 2, 0, 0]}
            radius={0.042}
            ringColor={i === 1 ? "#a78bfa" : "#22d3ee"}
            speed={5.1 + i * 0.3}
          />
        ))}
      </group>

      {/* ==================== BRAIDED 24-PIN ATX & DUAL 8-PIN GPU CABLES ==================== */}
      <mesh geometry={staticAssets.atxCableGeo}>
        <meshStandardMaterial color="#1f2738" roughness={0.75} metalness={0.22} />
      </mesh>
      <mesh geometry={staticAssets.gpuCableAGeo}>
        <meshStandardMaterial color="#1d2638" roughness={0.75} metalness={0.22} />
      </mesh>
      <mesh geometry={staticAssets.gpuCableBGeo}>
        <meshStandardMaterial color="#1d2638" roughness={0.75} metalness={0.22} />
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

      {/* ==================== TRANSPARENT FRONT + SIDE TEMPERED GLASS ==================== */}
      {/* Lightweight meshStandardMaterial glass (avoids heavy physical transmission GPU stalls) */}
      <mesh position={[-0.148, 0, 0]}>
        <boxGeometry args={[0.008, 0.56, 0.5]} />
        <meshStandardMaterial
          color="#cbd5e1"
          roughness={0.1}
          metalness={0.9}
          transparent
          opacity={0.18}
        />
      </mesh>
      <mesh position={[0, 0, 0.262]}>
        <boxGeometry args={[0.285, 0.56, 0.008]} />
        <meshStandardMaterial
          color="#cbd5e1"
          roughness={0.1}
          metalness={0.9}
          transparent
          opacity={0.18}
        />
      </mesh>
    </group>
  );
}
