"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { scrollStore } from "@/lib/scrollState";
import {
  createFloorTileTexture,
  createPlaqueTexture,
  createSideScreenTexture,
  createUltrawideScreenTexture,
} from "./proceduralTextures";

interface RoomSceneProps {
  activeAccentColor: string;
  onShadersCompiled?: () => void;
}

function seededUnit(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function createCurvedScreenGeometry(
  width: number,
  height: number,
  curveDepth: number,
  segments = 28
): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(width, height, segments, 1);
  const pos = geo.attributes.position;
  const halfW = width * 0.5;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const normX = x / halfW;
    // Bend edges forward (+Z) toward viewer so screen is concave
    const zOffset = curveDepth * (normX * normX);
    pos.setZ(i, zOffset);
  }
  geo.computeVertexNormals();
  return geo;
}

export function ShaderCompiler({
  onCompiled,
}: {
  onCompiled?: () => void;
}) {
  const { gl, scene, camera } = useThree();
  const compiledRef = useRef(false);

  useEffect(() => {
    if (compiledRef.current) return;
    compiledRef.current = true;

    const rafId = requestAnimationFrame(() => {
      try {
        gl.compile(scene, camera);
      } catch {
        // Fallback if WebGL context is resetting
      }
      onCompiled?.();
    });

    return () => cancelAnimationFrame(rafId);
  }, [gl, scene, camera, onCompiled]);

  return null;
}

export function RoomScene({
  activeAccentColor,
  onShadersCompiled,
}: RoomSceneProps) {
  const doorHingeRef = useRef<THREE.Group>(null);
  const fanGroupARef = useRef<THREE.Group>(null);
  const fanGroupBRef = useRef<THREE.Group>(null);
  const fanGroupCRef = useRef<THREE.Group>(null);
  const holoOuterRef = useRef<THREE.Mesh>(null);
  const holoInnerRef = useRef<THREE.Mesh>(null);
  const holoRingARef = useRef<THREE.Mesh>(null);
  const holoRingBRef = useRef<THREE.Mesh>(null);
  const holoMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const holoCoreMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const terminalPulseRef = useRef<THREE.MeshStandardMaterial>(null);
  const doorStripMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const slatsRef = useRef<THREE.InstancedMesh>(null);
  const dustPointsRef = useRef<THREE.Points>(null);

  const targetAccent = useMemo(
    () => new THREE.Color(activeAccentColor),
    [activeAccentColor]
  );

  // Procedural textures (SRGBColorSpace) & custom geometries
  const assets = useMemo(() => {
    const ultrawideTex = createUltrawideScreenTexture();
    const floorTex = createFloorTileTexture();
    const plaqueA = createPlaqueTexture("AWWWARDS", "SOTM NOMINEE // 2024", "#22d3ee");
    const plaqueB = createPlaqueTexture("60 FPS LAB", "WEBGL ARCHITECTURE", "#8b5cf6");

    const curvedScreenGeo = createCurvedScreenGeometry(1.48, 0.52, 0.14, 32);
    const curvedFrameGeo = createCurvedScreenGeometry(1.54, 0.57, 0.145, 32);

    // Floating dust/data particles (deterministic pseudo-random for render purity)
    const particleCount = 110;
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (seededUnit(i * 3 + 1) - 0.5) * 6.8;
      particlePositions[i * 3 + 1] = 0.35 + seededUnit(i * 3 + 2) * 2.8;
      particlePositions[i * 3 + 2] = -3.4 + seededUnit(i * 3 + 3) * 6.0;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(particlePositions, 3)
    );

    const dustMat = new THREE.PointsMaterial({
      color: "#67e8f9",
      size: 0.022,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    return {
      ultrawideTex,
      floorTex,
      plaqueA,
      plaqueB,
      curvedScreenGeo,
      curvedFrameGeo,
      dustGeo,
      dustMat,
    };
  }, []);

  // Reactive side-screen texture updated cleanly when project accent changes
  const sideScreenTex = useMemo(
    () => createSideScreenTexture(activeAccentColor),
    [activeAccentColor]
  );

  useEffect(() => {
    return () => {
      sideScreenTex.dispose();
    };
  }, [sideScreenTex]);

  // Dispose procedural textures, geometries, and materials on unmount
  useEffect(() => {
    return () => {
      assets.ultrawideTex.dispose();
      assets.floorTex.dispose();
      assets.plaqueA.dispose();
      assets.plaqueB.dispose();
      assets.curvedScreenGeo.dispose();
      assets.curvedFrameGeo.dispose();
      assets.dustGeo.dispose();
      assets.dustMat.dispose();
    };
  }, [assets]);

  // Populate instanced acoustic back-wall slats in 1 draw call
  useEffect(() => {
    const mesh = slatsRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const count = 34;
    for (let i = 0; i < count; i++) {
      const x = -3.65 + i * 0.22;
      dummy.position.set(x, 1.8, -3.76);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  // Frame loop: door animation, PC fans, hologram motion, ambient dust
  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const p = scrollStore.smoothProgress;

    // 1. Animated door opening inward (+Y rotation around left hinge at X=-0.74)
    if (doorHingeRef.current) {
      const openFactor = THREE.MathUtils.smoothstep(p, 0.025, 0.145);
      const targetRot = openFactor * 1.58;
      doorHingeRef.current.rotation.y = THREE.MathUtils.damp(
        doorHingeRef.current.rotation.y,
        targetRot,
        7.5,
        delta
      );
    }

    if (doorStripMatRef.current) {
      const approachGlow = 1.6 + THREE.MathUtils.smoothstep(p, 0.01, 0.1) * 1.4;
      doorStripMatRef.current.emissiveIntensity = approachGlow;
    }

    // 2. Spinning PC Tower cooling fans
    const fanSpeed = delta * 5.2;
    if (fanGroupARef.current) fanGroupARef.current.rotation.z -= fanSpeed;
    if (fanGroupBRef.current) fanGroupBRef.current.rotation.z -= fanSpeed * 0.9;
    if (fanGroupCRef.current) fanGroupCRef.current.rotation.z -= fanSpeed * 1.1;

    // 3. Desk Hologram kinetic rotation & project accent color interpolation
    if (holoOuterRef.current) {
      holoOuterRef.current.rotation.y += delta * 0.55;
      holoOuterRef.current.rotation.x = Math.sin(t * 0.7) * 0.18;
      holoOuterRef.current.position.y = 1.16 + Math.sin(t * 1.6) * 0.024;
    }
    if (holoInnerRef.current) {
      holoInnerRef.current.rotation.y -= delta * 0.85;
      holoInnerRef.current.rotation.z += delta * 0.35;
      holoInnerRef.current.position.y = 1.16 + Math.sin(t * 1.6) * 0.024;
    }
    if (holoRingARef.current) {
      holoRingARef.current.rotation.z += delta * 0.45;
    }
    if (holoRingBRef.current) {
      holoRingBRef.current.rotation.y -= delta * 0.65;
    }
    if (holoMatRef.current) {
      holoMatRef.current.color.lerp(targetAccent, Math.min(1, delta * 5));
      holoMatRef.current.emissive.lerp(targetAccent, Math.min(1, delta * 5));
    }
    if (holoCoreMatRef.current) {
      holoCoreMatRef.current.emissive.lerp(targetAccent, Math.min(1, delta * 5));
    }

    // 4. Subtle desk terminal beacon pulse (strongest near Station 5)
    if (terminalPulseRef.current) {
      const contactFocus = THREE.MathUtils.smoothstep(p, 0.86, 0.96);
      terminalPulseRef.current.emissiveIntensity =
        1.1 + contactFocus * 1.4 + Math.sin(t * 2.4) * 0.35;
    }

    // 5. Gentle atmospheric dust drift
    if (dustPointsRef.current) {
      dustPointsRef.current.rotation.y = Math.sin(t * 0.08) * 0.06;
    }
  });

  return (
    <>
      <ShaderCompiler onCompiled={onShadersCompiled} />

      {/* Atmosphere */}
      <color attach="background" args={["#050507"]} />
      <fog attach="fog" args={["#050507", 6.5, 18.0]} />

      {/* Baked Studio Reflection Map (renders once at startup, zero frame cost) */}
      <Environment resolution={64} frames={1}>
        <Lightformer
          form="rect"
          intensity={1.6}
          color="#38bdf8"
          position={[-4, 3, -1]}
          scale={[6, 2, 1]}
          target={[0, 1, -2]}
        />
        <Lightformer
          form="rect"
          intensity={1.5}
          color="#8b5cf6"
          position={[4, 3, -1]}
          scale={[6, 2, 1]}
          target={[0, 1, -2]}
        />
        <Lightformer
          form="rect"
          intensity={1.1}
          color="#cbd5e1"
          position={[0, 5, 2]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[8, 6, 1]}
        />
      </Environment>

      {/* Balanced Low-Cost Lighting Rig */}
      <ambientLight intensity={0.75} color="#cbd5e1" />
      <hemisphereLight args={["#60a5fa", "#0c101b", 0.9]} />

      {/* Corridor doorway key light */}
      <pointLight position={[0, 2.3, 4.1]} intensity={3.2} distance={7} decay={2} color="#22d3ee" />
      {/* Main desk & monitor spill */}
      <pointLight position={[0.3, 1.85, -1.55]} intensity={5.4} distance={8} decay={2} color="#38bdf8" />
      {/* PC Tower & Pegboard violet rim */}
      <pointLight position={[-1.65, 1.65, -2.0]} intensity={4.8} distance={7} decay={2} color="#8b5cf6" />
      {/* Hologram accent light */}
      <pointLight position={[1.35, 1.35, -1.6]} intensity={3.6} distance={5.5} decay={2} color={activeAccentColor} />
      {/* Trophy Shelf wall wash */}
      <pointLight position={[2.8, 2.35, -1.35]} intensity={4.5} distance={6} decay={2} color="#a78bfa" />

      {/* ==================== ARCHITECTURAL SHELL ==================== */}
      {/* Main Room & Corridor Floor */}
      <mesh position={[0, 0, 1.0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[10, 13.5]} />
        <meshStandardMaterial
          map={assets.floorTex}
          roughness={0.28}
          metalness={0.55}
        />
      </mesh>

      {/* Dark Woven Desk Rug */}
      <mesh position={[0.05, 0.008, -1.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.4, 2.9]} />
        <meshStandardMaterial color="#0b0d14" roughness={0.92} metalness={0.08} />
      </mesh>

      {/* Ceiling */}
      <mesh position={[0, 3.6, -0.4]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8.4, 7.2]} />
        <meshStandardMaterial color="#06070b" roughness={0.85} metalness={0.2} />
      </mesh>

      {/* Recessed Ceiling Light Blades */}
      <mesh position={[-1.5, 3.57, -1.1]}>
        <boxGeometry args={[0.08, 0.03, 3.6]} />
        <meshStandardMaterial
          color="#0e1726"
          emissive="#22d3ee"
          emissiveIntensity={1.6}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[1.5, 3.57, -1.1]}>
        <boxGeometry args={[0.08, 0.03, 3.6]} />
        <meshStandardMaterial
          color="#160f29"
          emissive="#8b5cf6"
          emissiveIntensity={1.5}
          toneMapped={false}
        />
      </mesh>

      {/* Back Wall */}
      <mesh position={[0, 1.8, -3.85]}>
        <boxGeometry args={[8.4, 3.6, 0.14]} />
        <meshStandardMaterial color="#090b12" roughness={0.78} metalness={0.22} />
      </mesh>

      {/* Instanced Back-Wall Acoustic Slats */}
      <instancedMesh ref={slatsRef} args={[undefined, undefined, 34]}>
        <boxGeometry args={[0.09, 3.45, 0.07]} />
        <meshStandardMaterial color="#0e111a" roughness={0.52} metalness={0.45} />
      </instancedMesh>

      {/* Back Wall Cove LED Strips */}
      <mesh position={[0, 3.45, -3.74]}>
        <boxGeometry args={[7.8, 0.035, 0.04]} />
        <meshStandardMaterial
          color="#22d3ee"
          emissive="#22d3ee"
          emissiveIntensity={2.0}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, 0.08, -3.74]}>
        <boxGeometry args={[7.8, 0.025, 0.04]} />
        <meshStandardMaterial
          color="#8b5cf6"
          emissive="#8b5cf6"
          emissiveIntensity={1.6}
          toneMapped={false}
        />
      </mesh>

      {/* Left Wall & Right Wall */}
      <mesh position={[-4.1, 1.8, -0.4]}>
        <boxGeometry args={[0.16, 3.6, 7.0]} />
        <meshStandardMaterial color="#080a10" roughness={0.72} metalness={0.28} />
      </mesh>
      <mesh position={[4.1, 1.8, -0.4]}>
        <boxGeometry args={[0.16, 3.6, 7.0]} />
        <meshStandardMaterial color="#080a10" roughness={0.72} metalness={0.28} />
      </mesh>

      {/* Front Partition Walls Flanking the Doorway (Z = 3.0) */}
      <mesh position={[-2.42, 1.8, 3.0]}>
        <boxGeometry args={[3.35, 3.6, 0.18]} />
        <meshStandardMaterial color="#07090f" roughness={0.68} metalness={0.32} />
      </mesh>
      <mesh position={[2.42, 1.8, 3.0]}>
        <boxGeometry args={[3.35, 3.6, 0.18]} />
        <meshStandardMaterial color="#07090f" roughness={0.68} metalness={0.32} />
      </mesh>
      {/* Header above door */}
      <mesh position={[0, 3.06, 3.0]}>
        <boxGeometry args={[1.6, 1.08, 0.18]} />
        <meshStandardMaterial color="#07090f" roughness={0.68} metalness={0.32} />
      </mesh>

      {/* ==================== STATION 0: CORRIDOR & ANIMATED DOOR ==================== */}
      {/* Corridor Side Walls */}
      <mesh position={[-1.42, 1.5, 4.9]}>
        <boxGeometry args={[0.14, 3.05, 3.8]} />
        <meshStandardMaterial color="#06080d" roughness={0.55} metalness={0.4} />
      </mesh>
      <mesh position={[1.42, 1.5, 4.9]}>
        <boxGeometry args={[0.14, 3.05, 3.8]} />
        <meshStandardMaterial color="#06080d" roughness={0.55} metalness={0.4} />
      </mesh>
      <mesh position={[0, 3.02, 4.9]}>
        <boxGeometry args={[2.95, 0.12, 3.8]} />
        <meshStandardMaterial color="#05060a" roughness={0.8} metalness={0.2} />
      </mesh>

      {/* Corridor Floor Guidance Light Strips */}
      <mesh position={[-0.78, 0.012, 4.7]}>
        <boxGeometry args={[0.025, 0.015, 3.2]} />
        <meshStandardMaterial
          color="#22d3ee"
          emissive="#22d3ee"
          emissiveIntensity={1.5}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0.78, 0.012, 4.7]}>
        <boxGeometry args={[0.025, 0.015, 3.2]} />
        <meshStandardMaterial
          color="#8b5cf6"
          emissive="#8b5cf6"
          emissiveIntensity={1.5}
          toneMapped={false}
        />
      </mesh>

      {/* Door Frame */}
      <mesh position={[-0.77, 1.26, 3.0]}>
        <boxGeometry args={[0.08, 2.52, 0.24]} />
        <meshStandardMaterial color="#111521" roughness={0.32} metalness={0.82} />
      </mesh>
      <mesh position={[0.77, 1.26, 3.0]}>
        <boxGeometry args={[0.08, 2.52, 0.24]} />
        <meshStandardMaterial color="#111521" roughness={0.32} metalness={0.82} />
      </mesh>
      <mesh position={[0, 2.52, 3.0]}>
        <boxGeometry args={[1.62, 0.09, 0.24]} />
        <meshStandardMaterial color="#111521" roughness={0.32} metalness={0.82} />
      </mesh>
      {/* Door Frame Neon Arch Accent */}
      <mesh position={[0, 2.47, 3.12]}>
        <boxGeometry args={[1.48, 0.025, 0.02]} />
        <meshStandardMaterial
          color="#22d3ee"
          emissive="#22d3ee"
          emissiveIntensity={2.2}
          toneMapped={false}
        />
      </mesh>

      {/* Pivoting Obsidian Door Assembly */}
      <group ref={doorHingeRef} position={[-0.73, 0, 3.0]}>
        {/* Main Obsidian Door Slab */}
        <mesh position={[0.73, 1.24, 0]}>
          <boxGeometry args={[1.44, 2.45, 0.09]} />
          <meshStandardMaterial color="#0b0e17" roughness={0.28} metalness={0.78} />
        </mesh>
        {/* Architectural Recessed Vertical Trim */}
        <mesh position={[0.73, 1.24, 0.048]}>
          <boxGeometry args={[1.18, 2.15, 0.015]} />
          <meshStandardMaterial color="#070910" roughness={0.42} metalness={0.65} />
        </mesh>
        {/* Vertical Cyan/Violet Neon Edge Strip on Latch Edge */}
        <mesh position={[1.41, 1.24, 0.04]}>
          <boxGeometry args={[0.032, 2.26, 0.028]} />
          <meshStandardMaterial
            ref={doorStripMatRef}
            color="#22d3ee"
            emissive="#22d3ee"
            emissiveIntensity={1.8}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[1.37, 1.24, 0.04]}>
          <boxGeometry args={[0.016, 2.26, 0.02]} />
          <meshStandardMaterial
            color="#8b5cf6"
            emissive="#8b5cf6"
            emissiveIntensity={1.7}
            toneMapped={false}
          />
        </mesh>
        {/* Sleek Brushed Metal Door Pull Bar */}
        <mesh position={[1.28, 1.12, 0.08]}>
          <boxGeometry args={[0.03, 0.42, 0.045]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.2} metalness={0.92} />
        </mesh>
      </group>

      {/* ==================== MAIN GAMING / DEV DESK ==================== */}
      <group position={[0.25, 0, -2.08]}>
        {/* Primary Desk Top */}
        <mesh position={[0, 0.76, 0]}>
          <boxGeometry args={[3.75, 0.05, 1.02]} />
          <meshStandardMaterial color="#0c0f18" roughness={0.34} metalness={0.55} />
        </mesh>
        {/* Under-Desk Neon Rim */}
        <mesh position={[0, 0.73, 0.48]}>
          <boxGeometry args={[3.68, 0.018, 0.025]} />
          <meshStandardMaterial
            color="#22d3ee"
            emissive="#22d3ee"
            emissiveIntensity={1.7}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0, 0.73, -0.49]}>
          <boxGeometry args={[3.68, 0.02, 0.025]} />
          <meshStandardMaterial
            color="#8b5cf6"
            emissive="#8b5cf6"
            emissiveIntensity={1.9}
            toneMapped={false}
          />
        </mesh>
        {/* Sleek Steel Desk Legs */}
        <mesh position={[-1.72, 0.37, 0]}>
          <boxGeometry args={[0.07, 0.74, 0.84]} />
          <meshStandardMaterial color="#111520" roughness={0.4} metalness={0.85} />
        </mesh>
        <mesh position={[1.72, 0.37, 0]}>
          <boxGeometry args={[0.07, 0.74, 0.84]} />
          <meshStandardMaterial color="#111520" roughness={0.4} metalness={0.85} />
        </mesh>
        {/* Desk Mat */}
        <mesh position={[0.04, 0.788, 0.14]}>
          <boxGeometry args={[1.28, 0.006, 0.46]} />
          <meshStandardMaterial color="#121622" roughness={0.88} metalness={0.1} />
        </mesh>
        {/* Mechanical Keyboard + Underglow */}
        <mesh position={[0.02, 0.805, 0.16]} rotation={[0.06, 0, 0]}>
          <boxGeometry args={[0.38, 0.024, 0.14]} />
          <meshStandardMaterial color="#1a2030" roughness={0.38} metalness={0.62} />
        </mesh>
        <mesh position={[0.02, 0.793, 0.16]} rotation={[0.06, 0, 0]}>
          <boxGeometry args={[0.39, 0.008, 0.15]} />
          <meshStandardMaterial
            color="#22d3ee"
            emissive="#22d3ee"
            emissiveIntensity={1.6}
            toneMapped={false}
          />
        </mesh>
        {/* Sculpted Mouse */}
        <mesh position={[0.36, 0.802, 0.16]}>
          <boxGeometry args={[0.065, 0.026, 0.105]} />
          <meshStandardMaterial color="#1a2030" roughness={0.32} metalness={0.7} />
        </mesh>
        {/* Studio Speakers Flanking Ultrawide */}
        <group position={[-0.78, 0.92, -0.22]} rotation={[0, 0.24, 0]}>
          <mesh>
            <boxGeometry args={[0.18, 0.28, 0.2]} />
            <meshStandardMaterial color="#0f131d" roughness={0.45} metalness={0.55} />
          </mesh>
          <mesh position={[0, 0.04, 0.102]}>
            <torusGeometry args={[0.048, 0.008, 12, 24]} />
            <meshStandardMaterial
              color="#22d3ee"
              emissive="#22d3ee"
              emissiveIntensity={1.4}
              toneMapped={false}
            />
          </mesh>
        </group>
        <group position={[0.88, 0.92, -0.22]} rotation={[0, -0.24, 0]}>
          <mesh>
            <boxGeometry args={[0.18, 0.28, 0.2]} />
            <meshStandardMaterial color="#0f131d" roughness={0.45} metalness={0.55} />
          </mesh>
          <mesh position={[0, 0.04, 0.102]}>
            <torusGeometry args={[0.048, 0.008, 12, 24]} />
            <meshStandardMaterial
              color="#22d3ee"
              emissive="#22d3ee"
              emissiveIntensity={1.4}
              toneMapped={false}
            />
          </mesh>
        </group>

        {/* Glowing Desk Terminal Beacon (Station 5 focal accent) */}
        <group position={[0.04, 0.79, 0.4]}>
          <mesh>
            <boxGeometry args={[0.34, 0.012, 0.07]} />
            <meshStandardMaterial color="#101521" roughness={0.28} metalness={0.85} />
          </mesh>
          <mesh position={[0, 0.008, 0]}>
            <boxGeometry args={[0.28, 0.006, 0.016]} />
            <meshStandardMaterial
              ref={terminalPulseRef}
              color="#22d3ee"
              emissive="#22d3ee"
              emissiveIntensity={1.3}
              toneMapped={false}
            />
          </mesh>
        </group>
      </group>

      {/* ==================== STATION 1: CURVED ULTRAWIDE MONITOR ==================== */}
      <group position={[0.3, 1.24, -2.42]}>
        {/* Curved Aluminum Back Chassis */}
        <mesh geometry={assets.curvedFrameGeo} position={[0, 0, -0.018]}>
          <meshStandardMaterial
            color="#10141f"
            roughness={0.28}
            metalness={0.82}
            side={THREE.DoubleSide}
          />
        </mesh>
        {/* Emissive Curved Display Panel */}
        <mesh geometry={assets.curvedScreenGeo}>
          <meshStandardMaterial
            map={assets.ultrawideTex}
            emissiveMap={assets.ultrawideTex}
            emissive="#ffffff"
            emissiveIntensity={1.08}
            roughness={0.18}
            metalness={0.1}
          />
        </mesh>
        {/* Articulating Monitor Arm & Base */}
        <mesh position={[0, -0.26, -0.05]}>
          <cylinderGeometry args={[0.032, 0.042, 0.44, 16]} />
          <meshStandardMaterial color="#161b26" roughness={0.35} metalness={0.85} />
        </mesh>
        <mesh position={[0, -0.45, 0.02]}>
          <boxGeometry args={[0.32, 0.02, 0.22]} />
          <meshStandardMaterial color="#111520" roughness={0.32} metalness={0.88} />
        </mesh>
      </group>

      {/* Ergonomic Chair tucked off-left so camera never clips */}
      <group position={[-0.68, 0, -1.32]} rotation={[0, 0.62, 0]}>
        <mesh position={[0, 0.44, 0]}>
          <boxGeometry args={[0.48, 0.07, 0.46]} />
          <meshStandardMaterial color="#10131c" roughness={0.75} metalness={0.2} />
        </mesh>
        <mesh position={[0, 0.82, -0.21]} rotation={[-0.1, 0, 0]}>
          <boxGeometry args={[0.44, 0.68, 0.06]} />
          <meshStandardMaterial color="#10131c" roughness={0.75} metalness={0.2} />
        </mesh>
        <mesh position={[0, 0.22, 0]}>
          <cylinderGeometry args={[0.03, 0.035, 0.4, 12]} />
          <meshStandardMaterial color="#1e293b" roughness={0.3} metalness={0.9} />
        </mesh>
        <mesh position={[0, 0.03, 0]}>
          <cylinderGeometry args={[0.28, 0.28, 0.03, 5]} />
          <meshStandardMaterial color="#1e293b" roughness={0.3} metalness={0.9} />
        </mesh>
      </group>

      {/* ==================== STATION 2: GLASS PC TOWER & NEON PEGBOARD ==================== */}
      {/* Glass PC Tower on Left End of Desk */}
      <group position={[-1.36, 1.07, -2.06]} rotation={[0, 0.36, 0]}>
        {/* Outer Anodized Chassis Frame */}
        <mesh position={[0, 0, -0.23]}>
          <boxGeometry args={[0.28, 0.56, 0.03]} />
          <meshStandardMaterial color="#0e121b" roughness={0.35} metalness={0.85} />
        </mesh>
        <mesh position={[0, 0.27, 0]}>
          <boxGeometry args={[0.28, 0.03, 0.48]} />
          <meshStandardMaterial color="#0e121b" roughness={0.35} metalness={0.85} />
        </mesh>
        <mesh position={[0, -0.27, 0]}>
          <boxGeometry args={[0.28, 0.03, 0.48]} />
          <meshStandardMaterial color="#0e121b" roughness={0.35} metalness={0.85} />
        </mesh>
        <mesh position={[-0.13, 0, 0]}>
          <boxGeometry args={[0.025, 0.54, 0.48]} />
          <meshStandardMaterial color="#0b0e16" roughness={0.42} metalness={0.78} />
        </mesh>

        {/* Tempered Glass Side Panel */}
        <mesh position={[0.135, 0, 0]}>
          <boxGeometry args={[0.012, 0.51, 0.44]} />
          <meshPhysicalMaterial
            color="#0f172a"
            roughness={0.08}
            metalness={0.12}
            transparent
            opacity={0.28}
            reflectivity={0.9}
          />
        </mesh>

        {/* Internal GPU Shroud + Neon Strip */}
        <mesh position={[0.01, -0.05, 0.02]}>
          <boxGeometry args={[0.16, 0.055, 0.28]} />
          <meshStandardMaterial color="#181e2c" roughness={0.3} metalness={0.85} />
        </mesh>
        <mesh position={[0.095, -0.05, 0.02]}>
          <boxGeometry args={[0.01, 0.014, 0.25]} />
          <meshStandardMaterial
            color="#22d3ee"
            emissive="#22d3ee"
            emissiveIntensity={2.3}
            toneMapped={false}
          />
        </mesh>

        {/* Glowing AIO CPU Pump & RAM */}
        <mesh position={[-0.04, 0.1, -0.04]}>
          <cylinderGeometry args={[0.042, 0.042, 0.04, 20]} />
          <meshStandardMaterial
            color="#8b5cf6"
            emissive="#8b5cf6"
            emissiveIntensity={2.1}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[-0.02, 0.11, 0.04]}>
          <boxGeometry args={[0.04, 0.09, 0.01]} />
          <meshStandardMaterial
            color="#22d3ee"
            emissive="#22d3ee"
            emissiveIntensity={1.8}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[-0.02, 0.11, 0.065]}>
          <boxGeometry args={[0.04, 0.09, 0.01]} />
          <meshStandardMaterial
            color="#8b5cf6"
            emissive="#8b5cf6"
            emissiveIntensity={1.8}
            toneMapped={false}
          />
        </mesh>

        {/* 3 Animated Front Cooling Fans */}
        {[0.15, 0.0, -0.15].map((fy, idx) => {
          const fanRef =
            idx === 0 ? fanGroupARef : idx === 1 ? fanGroupBRef : fanGroupCRef;
          return (
            <group key={idx} ref={fanRef} position={[0, fy, 0.22]}>
              <mesh>
                <torusGeometry args={[0.062, 0.008, 10, 24]} />
                <meshStandardMaterial
                  color={idx === 1 ? "#8b5cf6" : "#22d3ee"}
                  emissive={idx === 1 ? "#8b5cf6" : "#22d3ee"}
                  emissiveIntensity={2.0}
                  toneMapped={false}
                />
              </mesh>
              <mesh>
                <boxGeometry args={[0.105, 0.012, 0.008]} />
                <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.7} />
              </mesh>
              <mesh rotation={[0, 0, Math.PI / 2]}>
                <boxGeometry args={[0.105, 0.012, 0.008]} />
                <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.7} />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* Neon Wall Pegboard behind-left */}
      <group position={[-1.92, 1.82, -3.66]}>
        {/* Backlit Halo */}
        <mesh position={[0, 0, -0.02]}>
          <boxGeometry args={[1.44, 0.92, 0.02]} />
          <meshStandardMaterial
            color="#8b5cf6"
            emissive="#8b5cf6"
            emissiveIntensity={1.6}
            toneMapped={false}
          />
        </mesh>
        {/* Main Matte Perforated Board */}
        <mesh>
          <boxGeometry args={[1.38, 0.86, 0.035]} />
          <meshStandardMaterial color="#0b0f18" roughness={0.55} metalness={0.62} />
        </mesh>
        {/* Stylized Hardware Modules on Pegboard */}
        <mesh position={[-0.38, 0.16, 0.045]}>
          <boxGeometry args={[0.38, 0.22, 0.04]} />
          <meshStandardMaterial color="#151b2a" roughness={0.35} metalness={0.75} />
        </mesh>
        <mesh position={[-0.38, 0.16, 0.07]}>
          <boxGeometry args={[0.28, 0.025, 0.01]} />
          <meshStandardMaterial
            color="#22d3ee"
            emissive="#22d3ee"
            emissiveIntensity={2.0}
            toneMapped={false}
          />
        </mesh>
        {/* Mounted Synth/Audio Interface Block */}
        <mesh position={[0.28, 0.16, 0.045]}>
          <boxGeometry args={[0.42, 0.22, 0.045]} />
          <meshStandardMaterial color="#141926" roughness={0.38} metalness={0.7} />
        </mesh>
        <mesh position={[0.18, 0.16, 0.075]}>
          <cylinderGeometry args={[0.032, 0.032, 0.02, 16]} />
          <meshStandardMaterial color="#334155" roughness={0.25} metalness={0.9} />
        </mesh>
        <mesh position={[0.34, 0.16, 0.075]}>
          <cylinderGeometry args={[0.032, 0.032, 0.02, 16]} />
          <meshStandardMaterial
            color="#8b5cf6"
            emissive="#8b5cf6"
            emissiveIntensity={1.8}
            toneMapped={false}
          />
        </mesh>
        {/* Pegboard Lower Shelf & Modules */}
        <mesh position={[0, -0.18, 0.09]}>
          <boxGeometry args={[1.05, 0.025, 0.16]} />
          <meshStandardMaterial color="#161d2b" roughness={0.3} metalness={0.8} />
        </mesh>
        <mesh position={[-0.25, -0.11, 0.09]}>
          <boxGeometry args={[0.22, 0.11, 0.09]} />
          <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.65} />
        </mesh>
        <mesh position={[0.22, -0.11, 0.09]}>
          <boxGeometry args={[0.32, 0.09, 0.09]} />
          <meshStandardMaterial color="#0f172a" roughness={0.35} metalness={0.75} />
        </mesh>
      </group>

      {/* ==================== STATION 3: SECONDARY SCREEN & DESK HOLOGRAM ==================== */}
      {/* Angled Secondary Portrait Display */}
      <group position={[1.92, 1.24, -2.2]} rotation={[0, -0.48, 0]}>
        <mesh position={[0, 0, -0.02]}>
          <boxGeometry args={[0.58, 0.86, 0.03]} />
          <meshStandardMaterial color="#10141f" roughness={0.3} metalness={0.85} />
        </mesh>
        <mesh>
          <planeGeometry args={[0.53, 0.8]} />
          <meshStandardMaterial
            map={sideScreenTex}
            emissiveMap={sideScreenTex}
            emissive="#ffffff"
            emissiveIntensity={1.05}
            roughness={0.2}
          />
        </mesh>
        <mesh position={[0, -0.45, -0.02]}>
          <cylinderGeometry args={[0.022, 0.032, 0.14, 14]} />
          <meshStandardMaterial color="#171d29" roughness={0.35} metalness={0.85} />
        </mesh>
      </group>

      {/* Holographic Projector Puck & Kinetic Core */}
      <group>
        {/* Emitter Base */}
        <mesh position={[1.28, 0.8, -1.78]}>
          <cylinderGeometry args={[0.17, 0.2, 0.035, 32]} />
          <meshStandardMaterial color="#121723" roughness={0.25} metalness={0.88} />
        </mesh>
        <mesh position={[1.28, 0.822, -1.78]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.11, 0.14, 32]} />
          <meshStandardMaterial
            color={activeAccentColor}
            emissive={activeAccentColor}
            emissiveIntensity={2.2}
            toneMapped={false}
          />
        </mesh>
        {/* Subtle Projection Cone */}
        <mesh position={[1.28, 1.0, -1.78]}>
          <cylinderGeometry args={[0.24, 0.09, 0.36, 24, 1, true]} />
          <meshBasicMaterial
            color={activeAccentColor}
            transparent
            opacity={0.07}
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        {/* Wireframe Outer Holo Core */}
        <mesh ref={holoOuterRef} position={[1.28, 1.16, -1.78]}>
          <icosahedronGeometry args={[0.16, 1]} />
          <meshStandardMaterial
            ref={holoMatRef}
            color={activeAccentColor}
            emissive={activeAccentColor}
            emissiveIntensity={1.8}
            wireframe
            toneMapped={false}
          />
        </mesh>
        {/* Inner Crystalline Core */}
        <mesh ref={holoInnerRef} position={[1.28, 1.16, -1.78]}>
          <octahedronGeometry args={[0.085, 0]} />
          <meshStandardMaterial
            ref={holoCoreMatRef}
            color="#ffffff"
            emissive={activeAccentColor}
            emissiveIntensity={2.0}
            roughness={0.1}
            metalness={0.4}
            toneMapped={false}
          />
        </mesh>
        {/* Orbital Rings */}
        <mesh
          ref={holoRingARef}
          position={[1.28, 1.16, -1.78]}
          rotation={[0.75, 0.25, 0]}
        >
          <torusGeometry args={[0.22, 0.005, 10, 48]} />
          <meshStandardMaterial
            color="#22d3ee"
            emissive="#22d3ee"
            emissiveIntensity={1.8}
            toneMapped={false}
          />
        </mesh>
        <mesh
          ref={holoRingBRef}
          position={[1.28, 1.16, -1.78]}
          rotation={[-0.65, 0.4, 0.4]}
        >
          <torusGeometry args={[0.26, 0.004, 10, 48]} />
          <meshStandardMaterial
            color="#8b5cf6"
            emissive="#8b5cf6"
            emissiveIntensity={1.7}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* ==================== STATION 4: BACKLIT TROPHY SHELF (RIGHT WALL) ==================== */}
      <group position={[3.94, 1.98, -1.35]} rotation={[0, -Math.PI / 2, 0]}>
        {/* Architectural Recessed Niche Frame */}
        <mesh position={[0, 0, -0.02]}>
          <boxGeometry args={[2.32, 1.48, 0.04]} />
          <meshStandardMaterial color="#0b0e17" roughness={0.6} metalness={0.4} />
        </mesh>
        {/* Perimeter Backlit Violet/Cyan Strips */}
        <mesh position={[0, 0.72, 0.01]}>
          <boxGeometry args={[2.22, 0.02, 0.02]} />
          <meshStandardMaterial
            color="#8b5cf6"
            emissive="#8b5cf6"
            emissiveIntensity={1.9}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0, -0.72, 0.01]}>
          <boxGeometry args={[2.22, 0.02, 0.02]} />
          <meshStandardMaterial
            color="#22d3ee"
            emissive="#22d3ee"
            emissiveIntensity={1.7}
            toneMapped={false}
          />
        </mesh>

        {/* Upper Shelf + Backlight */}
        <mesh position={[0, 0.06, 0.16]}>
          <boxGeometry args={[2.05, 0.032, 0.3]} />
          <meshStandardMaterial color="#121724" roughness={0.3} metalness={0.82} />
        </mesh>
        <mesh position={[0, 0.04, 0.04]}>
          <boxGeometry args={[1.95, 0.012, 0.02]} />
          <meshStandardMaterial
            color="#22d3ee"
            emissive="#22d3ee"
            emissiveIntensity={1.8}
            toneMapped={false}
          />
        </mesh>

        {/* Illuminated Wall Plaques on Upper Shelf */}
        <group position={[-0.58, 0.34, 0.03]}>
          <mesh position={[0, 0, -0.01]}>
            <boxGeometry args={[0.64, 0.41, 0.02]} />
            <meshStandardMaterial color="#1a2234" roughness={0.3} metalness={0.85} />
          </mesh>
          <mesh>
            <planeGeometry args={[0.6, 0.37]} />
            <meshStandardMaterial
              map={assets.plaqueA}
              emissiveMap={assets.plaqueA}
              emissive="#ffffff"
              emissiveIntensity={0.85}
            />
          </mesh>
        </group>
        <group position={[0.14, 0.34, 0.03]}>
          <mesh position={[0, 0, -0.01]}>
            <boxGeometry args={[0.64, 0.41, 0.02]} />
            <meshStandardMaterial color="#1a2234" roughness={0.3} metalness={0.85} />
          </mesh>
          <mesh>
            <planeGeometry args={[0.6, 0.37]} />
            <meshStandardMaterial
              map={assets.plaqueB}
              emissiveMap={assets.plaqueB}
              emissive="#ffffff"
              emissiveIntensity={0.85}
            />
          </mesh>
        </group>

        {/* Sculpted Glass Prism Trophy */}
        <group position={[0.72, 0.22, 0.16]}>
          <mesh position={[0, -0.1, 0]}>
            <boxGeometry args={[0.16, 0.05, 0.16]} />
            <meshStandardMaterial color="#181f2e" roughness={0.25} metalness={0.9} />
          </mesh>
          <mesh position={[0, 0.05, 0]} rotation={[0.2, 0.4, 0.1]}>
            <octahedronGeometry args={[0.11, 0]} />
            <meshStandardMaterial
              color="#67e8f9"
              emissive="#22d3ee"
              emissiveIntensity={1.4}
              roughness={0.12}
              metalness={0.35}
            />
          </mesh>
        </group>

        {/* Lower Shelf */}
        <mesh position={[0, -0.48, 0.16]}>
          <boxGeometry args={[2.05, 0.032, 0.3]} />
          <meshStandardMaterial color="#121724" roughness={0.3} metalness={0.82} />
        </mesh>
        <mesh position={[0, -0.5, 0.04]}>
          <boxGeometry args={[1.95, 0.012, 0.02]} />
          <meshStandardMaterial
            color="#8b5cf6"
            emissive="#8b5cf6"
            emissiveIntensity={1.8}
            toneMapped={false}
          />
        </mesh>

        {/* Geometric Monolith Awards on Lower Shelf */}
        <mesh position={[-0.65, -0.32, 0.16]}>
          <boxGeometry args={[0.14, 0.28, 0.12]} />
          <meshStandardMaterial color="#1e293b" roughness={0.2} metalness={0.88} />
        </mesh>
        <mesh position={[-0.65, -0.22, 0.225]}>
          <boxGeometry args={[0.08, 0.02, 0.01]} />
          <meshStandardMaterial
            color="#22d3ee"
            emissive="#22d3ee"
            emissiveIntensity={2.0}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0.0, -0.34, 0.16]} rotation={[0, 0.5, 0]}>
          <dodecahedronGeometry args={[0.11, 0]} />
          <meshStandardMaterial
            color="#c4b5fd"
            emissive="#8b5cf6"
            emissiveIntensity={1.3}
            roughness={0.18}
            metalness={0.5}
          />
        </mesh>
        <mesh position={[0.62, -0.34, 0.16]}>
          <cylinderGeometry args={[0.08, 0.11, 0.24, 6]} />
          <meshStandardMaterial color="#1a2233" roughness={0.28} metalness={0.86} />
        </mesh>
      </group>

      {/* Atmospheric Floating Motes */}
      <points ref={dustPointsRef} geometry={assets.dustGeo} material={assets.dustMat} />
    </>
  );
}
