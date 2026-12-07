"use client";

import { Environment, Lightformer, RoundedBox } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { PORTFOLIO_DATA, ProjectItem, SkillCategory } from "@/data/portfolio";
import { scrollStore } from "@/lib/scrollState";
import { BedroomProps } from "./BedroomProps";
import { ScreenOsSync } from "./MonitorOsPortal";
import { PcTower } from "./PcTower";
import {
  createBrushedMetalMaps,
  createContactShadowTexture,
  createDoorKeypadTexture,
  createSlateTileMaps,
  createSmokedWalnutMaps,
} from "./pbrMaterials";
import {
  createExperiencePlaqueTexture,
  createFloorTileTexture,
  createLaptopKeyboardTexture,
  createLaptopProjectsTexture,
  createTerminalContactTexture,
  createUltrawideIntroTexture,
  createWallArtTexture,
} from "./proceduralTextures";

interface RoomSceneProps {
  activeSkillCategory: SkillCategory;
  selectedProject: ProjectItem;
  isNearMonitor: boolean;
  isNearLaptop: boolean;
  isInteractingWithPc: boolean;
  isInteractingWithLaptop: boolean;
  onEnterPcMode: () => void;
  onEnterLaptopMode: () => void;
  onShadersCompiled?: () => void;
}

function seededUnit(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function createCoiledCableGeometry(): THREE.TubeGeometry {
  const points: THREE.Vector3[] = [];
  points.push(new THREE.Vector3(-0.14, 0.805, -1.91));
  points.push(new THREE.Vector3(-0.14, 0.802, -1.95));

  const coilTurns = 11;
  const samplesPerTurn = 10;
  const totalCoilSamples = coilTurns * samplesPerTurn;
  for (let i = 0; i <= totalCoilSamples; i++) {
    const t = i / totalCoilSamples;
    const angle = t * coilTurns * Math.PI * 2;
    const x = -0.1 + t * 0.18;
    const y = 0.802 + Math.sin(angle) * 0.011;
    const z = -1.965 + Math.cos(angle) * 0.011;
    points.push(new THREE.Vector3(x, y, z));
  }

  points.push(new THREE.Vector3(0.16, 0.796, -1.965));
  points.push(new THREE.Vector3(0.22, 0.794, -2.06));
  points.push(new THREE.Vector3(0.22, 0.785, -2.22));

  const curve = new THREE.CatmullRomCurve3(points);
  return new THREE.TubeGeometry(curve, 140, 0.0048, 8, false);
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
        // Fallback if WebGL context resets
      }
      onCompiled?.();
    });

    return () => cancelAnimationFrame(rafId);
  }, [gl, scene, camera, onCompiled]);

  return null;
}

export function RoomScene({
  activeSkillCategory,
  selectedProject,
  isNearMonitor,
  isNearLaptop,
  isInteractingWithPc,
  isInteractingWithLaptop,
  onEnterPcMode,
  onEnterLaptopMode,
  onShadersCompiled,
}: RoomSceneProps) {
  const doorHingeRef = useRef<THREE.Group>(null);
  const doorSlabRef = useRef<THREE.Mesh>(null);
  const doorStripMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const slatsRef = useRef<THREE.InstancedMesh>(null);
  const keycapsRef = useRef<THREE.InstancedMesh>(null);
  const dustPointsRef = useRef<THREE.Points>(null);
  const deskSpotRef = useRef<THREE.SpotLight>(null);

  const spotTarget = useMemo(() => {
    const obj = new THREE.Object3D();
    obj.position.set(0.0, 0.78, -1.92);
    return obj;
  }, []);

  useEffect(() => {
    if (deskSpotRef.current) {
      deskSpotRef.current.target = spotTarget;
    }
  }, [spotTarget]);

  const assets = useMemo(() => {
    const ultrawideTex = createUltrawideIntroTexture();
    const floorTex = createFloorTileTexture();
    const laptopKeyboardTex = createLaptopKeyboardTexture();
    const wallArtLeft = createWallArtTexture(0);
    const wallArtRight = createWallArtTexture(1);
    const terminalTex = createTerminalContactTexture(
      PORTFOLIO_DATA.profile.email,
      PORTFOLIO_DATA.profile.availability
    );
    const expTextures = PORTFOLIO_DATA.experience.map((item) =>
      createExperiencePlaqueTexture(item)
    );

    const cableGeo = createCoiledCableGeometry();
    const walnutMaps = createSmokedWalnutMaps(2, 1);
    const metalMaps = createBrushedMetalMaps(2, 2);
    const slateMaps = createSlateTileMaps(8, 8);
    const shadowTex = createContactShadowTexture();
    const keypadTex = createDoorKeypadTexture();

    const particleCount = 90;
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (seededUnit(i * 3 + 1) - 0.5) * 6.8;
      particlePositions[i * 3 + 1] = 0.4 + seededUnit(i * 3 + 2) * 2.7;
      particlePositions[i * 3 + 2] = -3.4 + seededUnit(i * 3 + 3) * 5.8;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(particlePositions, 3)
    );
    const dustMat = new THREE.PointsMaterial({
      color: "#93c5fd",
      size: 0.018,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    return {
      ultrawideTex,
      floorTex,
      laptopKeyboardTex,
      wallArtLeft,
      wallArtRight,
      terminalTex,
      expTextures,
      cableGeo,
      dustGeo,
      dustMat,
      walnutMaps,
      metalMaps,
      slateMaps,
      shadowTex,
      keypadTex,
    };
  }, []);

  // Reactive Laptop screen texture for Station 3 (Projects)
  const laptopTex = useMemo(() => {
    const idx = Math.max(
      0,
      PORTFOLIO_DATA.projects.findIndex((p) => p.id === selectedProject.id)
    );
    return createLaptopProjectsTexture(
      selectedProject,
      idx,
      PORTFOLIO_DATA.projects.length
    );
  }, [selectedProject]);

  useEffect(() => {
    return () => {
      laptopTex.dispose();
    };
  }, [laptopTex]);

  useEffect(() => {
    return () => {
      assets.ultrawideTex.dispose();
      assets.floorTex.dispose();
      assets.laptopKeyboardTex.dispose();
      assets.wallArtLeft.dispose();
      assets.wallArtRight.dispose();
      assets.terminalTex.dispose();
      assets.expTextures.forEach((tex) => tex.dispose());
      assets.cableGeo.dispose();
      assets.dustGeo.dispose();
      assets.dustMat.dispose();
      assets.walnutMaps.dispose();
      assets.metalMaps.dispose();
      assets.slateMaps.dispose();
      assets.shadowTex.dispose();
      assets.keypadTex.dispose();
    };
  }, [assets]);

  // Populate 44 vertical acoustic wood/slate wall slats in 1 draw call
  useEffect(() => {
    const mesh = slatsRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const count = 44;
    for (let i = 0; i < count; i++) {
      const x = -3.87 + i * 0.18;
      dummy.position.set(x, 1.8, -3.72);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  // Populate 61 sculpted mechanical keyboard keycaps in 1 draw call
  useEffect(() => {
    const mesh = keycapsRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const baseColor = new THREE.Color("#252c3f");
    const accentCyan = new THREE.Color("#22d3ee");
    const accentViolet = new THREE.Color("#8b5cf6");

    let idx = 0;
    const rows = [
      { count: 14, z: -0.044, y: 0.015 },
      { count: 14, z: -0.022, y: 0.0135 },
      { count: 13, z: 0.0, y: 0.012 },
      { count: 12, z: 0.022, y: 0.011 },
      { count: 8, z: 0.044, y: 0.01 },
    ];

    rows.forEach((row, rIdx) => {
      for (let c = 0; c < row.count; c++) {
        if (idx >= 61) return;
        const isSpace = rIdx === 4 && c === 3;
        const xSpread = row.count === 8 ? 0.036 : 0.0245;
        const x = (c - (row.count - 1) / 2) * xSpread;
        dummy.position.set(x, row.y, row.z);
        dummy.scale.set(isSpace ? 4.4 : 1, 1, 1);
        dummy.updateMatrix();
        mesh.setMatrixAt(idx, dummy.matrix);

        if (rIdx === 0 && c === 0) {
          mesh.setColorAt(idx, accentCyan);
        } else if (rIdx === 2 && c === row.count - 1) {
          mesh.setColorAt(idx, accentViolet);
        } else {
          mesh.setColorAt(idx, baseColor);
        }
        idx++;
      }
    });

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, []);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const p = scrollStore.smoothProgress;

    if (doorHingeRef.current) {
      const openFactor = THREE.MathUtils.smoothstep(p, 0.025, 0.145);
      const targetRot = openFactor * 1.58;
      doorHingeRef.current.rotation.y = THREE.MathUtils.damp(
        doorHingeRef.current.rotation.y,
        targetRot,
        5.2,
        delta
      );
    }

    if (doorStripMatRef.current) {
      doorStripMatRef.current.emissiveIntensity =
        1.45 + THREE.MathUtils.smoothstep(p, 0.01, 0.1) * 1.1;
    }

    if (dustPointsRef.current) {
      dustPointsRef.current.rotation.y = Math.sin(t * 0.08) * 0.05;
    }
  });

  return (
    <>
      <ShaderCompiler onCompiled={onShadersCompiled} />

      {/* Atmosphere — Deep twilight charcoal-slate */}
      <color attach="background" args={["#0b0d14"]} />
      <fog attach="fog" args={["#0b0d14", 8.5, 22.0]} />

      {/* Studio Reflection Environment (lightweight 128px baked cubemap) */}
      <Environment resolution={128} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.6}
          color="#38bdf8"
          position={[-4.2, 2.6, -1.2]}
          scale={[6, 2.6, 1]}
          target={[0, 1.0, -2.0]}
        />
        <Lightformer
          form="rect"
          intensity={2.1}
          color="#f8fafc"
          position={[0, 4.6, -0.8]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[7, 5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#a78bfa"
          position={[4.2, 2.4, -1.2]}
          scale={[6, 2.6, 1]}
          target={[0, 1.0, -2.0]}
        />
        <Lightformer
          form="rect"
          intensity={1.5}
          color="#cbd5e1"
          position={[0, 1.6, 4.5]}
          scale={[6, 3, 1]}
          target={[0, 1.1, -2.0]}
        />
      </Environment>

      {/* Studio Lighting Rig — clear visibility, zero dark muddy zones */}
      <hemisphereLight args={["#e0f2fe", "#1e2436", 0.7]} />
      <ambientLight intensity={0.5} color="#e2e8f0" />

      <primitive object={spotTarget} />
      <spotLight
        ref={deskSpotRef}
        position={[0.05, 3.35, -1.25]}
        angle={0.82}
        penumbra={0.85}
        intensity={22}
        distance={9}
        decay={1.7}
        color="#f8fafc"
      />

      {/* Dedicated soft key lights aimed at corridor, desk, PC internals, laptop, and trophy shelf */}
      <pointLight position={[0, 2.45, 4.0]} intensity={5.2} distance={8} decay={1.9} color="#38bdf8" />
      <pointLight position={[0.0, 1.85, -3.1]} intensity={4.4} distance={7.5} decay={1.9} color="#22d3ee" />
      <pointLight position={[0.72, 1.92, -1.32]} intensity={2.9} distance={5.8} decay={1.9} color="#7dd3fc" />
      <pointLight position={[-1.18, 1.5, -1.45]} intensity={4.2} distance={5.5} decay={1.9} color="#bae6fd" />
      <pointLight position={[2.6, 2.2, -1.35]} intensity={5.4} distance={6.8} decay={1.9} color="#a78bfa" />

      {/* ==================== ARCHITECTURAL SHELL ==================== */}
      <mesh position={[0, 0, 1.0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[10.5, 14]} />
        <meshStandardMaterial
          color="#ffffff"
          map={assets.slateMaps.map}
          bumpMap={assets.slateMaps.bumpMap}
          bumpScale={0.004}
          roughnessMap={assets.slateMaps.roughnessMap}
          roughness={0.9}
          metalness={0.36}
        />
      </mesh>

      {/* Ceiling, Recessed LED Downlights & Subtle Window Light Shafts */}
      <mesh position={[0, 3.6, -0.4]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8.4, 7.2]} />
        <meshStandardMaterial color="#10131b" roughness={0.85} metalness={0.12} />
      </mesh>
      {[
        [-2.1, -1.6],
        [0, -1.6],
        [2.1, -1.6],
        [-2.1, 0.8],
        [0, 0.8],
        [2.1, 0.8],
      ].map(([lx, lz], i) => (
        <group key={i} position={[lx, 3.585, lz]}>
          <mesh>
            <cylinderGeometry args={[0.075, 0.085, 0.025, 20]} />
            <meshStandardMaterial
              color="#cbd5e1"
              map={assets.metalMaps.map}
              roughnessMap={assets.metalMaps.roughnessMap}
              roughness={0.45}
              metalness={0.88}
            />
          </mesh>
          <mesh position={[0, -0.013, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.052, 18]} />
            <meshStandardMaterial
              color="#fef9c3"
              emissive={i % 2 === 0 ? "#fde68a" : "#bae6fd"}
              emissiveIntensity={1.25}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}
      {/* Volumetric Moonlight Shafts Streaming From Back-Left Bedroom Window */}
      {[-3.18, -2.85, -2.52].map((bx, i) => (
        <mesh
          key={i}
          position={[bx, 1.66, -3.18]}
          rotation={[-0.48, 0, 0]}
        >
          <planeGeometry args={[0.14, 1.68]} />
          <meshBasicMaterial
            color="#93c5fd"
            transparent
            opacity={0.036}
            depthWrite={false}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ))}
      <mesh position={[-1.4, 3.57, -1.0]}>
        <boxGeometry args={[0.09, 0.03, 3.6]} />
        <meshStandardMaterial
          color="#e2e8f0"
          emissive="#38bdf8"
          emissiveIntensity={1.25}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[1.4, 3.57, -1.0]}>
        <boxGeometry args={[0.09, 0.03, 3.6]} />
        <meshStandardMaterial
          color="#ede9fe"
          emissive="#a78bfa"
          emissiveIntensity={1.2}
          toneMapped={false}
        />
      </mesh>

      {/* Suspended Acoustic Ceiling Cloud Baffle over Desk */}
      <group position={[0, 3.48, -1.65]}>
        <mesh>
          <boxGeometry args={[3.8, 0.05, 1.85]} />
          <meshStandardMaterial color="#151924" roughness={0.78} metalness={0.22} />
        </mesh>
        <mesh position={[0, 0.028, 0]}>
          <boxGeometry args={[3.84, 0.012, 1.89]} />
          <meshStandardMaterial
            color="#22d3ee"
            emissive="#22d3ee"
            emissiveIntensity={0.85}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Gunmetal Architectural Baseboards */}
      <mesh position={[0, 0.045, -3.77]}>
        <boxGeometry args={[8.1, 0.09, 0.03]} />
        <meshStandardMaterial color="#181d2a" roughness={0.48} metalness={0.55} />
      </mesh>
      <mesh position={[-4.01, 0.045, -0.4]}>
        <boxGeometry args={[0.03, 0.09, 6.8]} />
        <meshStandardMaterial color="#181d2a" roughness={0.48} metalness={0.55} />
      </mesh>
      <mesh position={[4.01, 0.045, -0.4]}>
        <boxGeometry args={[0.03, 0.09, 6.8]} />
        <meshStandardMaterial color="#181d2a" roughness={0.48} metalness={0.55} />
      </mesh>

      {/* Matte Charcoal Walls (#12141c) */}
      <mesh position={[0, 1.8, -3.85]}>
        <boxGeometry args={[8.4, 3.6, 0.14]} />
        <meshStandardMaterial color="#12141c" roughness={0.85} metalness={0.1} />
      </mesh>
      <mesh position={[-4.1, 1.8, -0.4]}>
        <boxGeometry args={[0.16, 3.6, 7.0]} />
        <meshStandardMaterial color="#12141c" roughness={0.85} metalness={0.1} />
      </mesh>
      <mesh position={[4.1, 1.8, -0.4]}>
        <boxGeometry args={[0.16, 3.6, 7.0]} />
        <meshStandardMaterial color="#12141c" roughness={0.85} metalness={0.1} />
      </mesh>

      {/* Left Wall Architectural Brushed-Metal Gallery Bays & Horizontal Dado Reveal */}
      {[-3.15, -2.56, -1.7, -0.84, 0.05].map((mz) => (
        <mesh key={mz} position={[-4.01, 1.8, mz]}>
          <boxGeometry args={[0.022, 3.52, 0.028]} />
          <meshStandardMaterial
            color="#cbd5e1"
            map={assets.metalMaps.map}
            roughnessMap={assets.metalMaps.roughnessMap}
            roughness={0.5}
            metalness={0.82}
          />
        </mesh>
      ))}
      <mesh position={[-4.01, 1.08, -1.55]}>
        <boxGeometry args={[0.024, 0.024, 3.24]} />
        <meshStandardMaterial
          color="#cbd5e1"
          map={assets.metalMaps.map}
          roughnessMap={assets.metalMaps.roughnessMap}
          roughness={0.5}
          metalness={0.82}
        />
      </mesh>

      {/* 3D Acoustic Smoked-Walnut Vertical Slats Behind Desk (Instanced) */}
      <instancedMesh ref={slatsRef} args={[undefined, undefined, 44]}>
        <boxGeometry args={[0.095, 3.45, 0.075]} />
        <meshStandardMaterial
          color="#ffffff"
          map={assets.walnutMaps.map}
          bumpMap={assets.walnutMaps.bumpMap}
          bumpScale={0.005}
          roughnessMap={assets.walnutMaps.roughnessMap}
          roughness={0.86}
          metalness={0.14}
        />
      </instancedMesh>

      {/* Indirect LED Backlighting Behind Desk & Ceiling Cove */}
      <mesh position={[0, 0.76, -2.55]}>
        <boxGeometry args={[3.5, 0.022, 0.025]} />
        <meshStandardMaterial
          color="#22d3ee"
          emissive="#22d3ee"
          emissiveIntensity={1.15}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, 3.44, -3.76]}>
        <boxGeometry args={[7.8, 0.035, 0.03]} />
        <meshStandardMaterial
          color="#8b5cf6"
          emissive="#8b5cf6"
          emissiveIntensity={0.95}
          toneMapped={false}
        />
      </mesh>

      {/* Framed Museum Wall Art with Matte-Board & Picture Lights on Left Wall */}
      {[
        { z: -2.15, tex: assets.wallArtLeft },
        { z: -1.25, tex: assets.wallArtRight },
      ].map((art, aIdx) => (
        <group key={aIdx} position={[-3.98, 2.1, art.z]} rotation={[0, Math.PI / 2, 0]}>
          <RoundedBox args={[0.74, 1.06, 0.032]} radius={0.006} smoothness={3} position={[0, 0, -0.016]}>
            <meshStandardMaterial
              color="#cbd5e1"
              map={assets.metalMaps.map}
              roughnessMap={assets.metalMaps.roughnessMap}
              roughness={0.44}
              metalness={0.86}
            />
          </RoundedBox>
          <mesh position={[0, 0, -0.002]}>
            <planeGeometry args={[0.69, 1.01]} />
            <meshStandardMaterial color="#1a2030" roughness={0.88} />
          </mesh>
          <mesh position={[0, 0, 0.002]}>
            <planeGeometry args={[0.63, 0.94]} />
            <meshStandardMaterial
              map={art.tex}
              emissiveMap={art.tex}
              emissive="#ffffff"
              emissiveIntensity={0.42}
              roughness={0.38}
            />
          </mesh>
          {/* Slim Overhead Gallery Picture Rail Light */}
          <mesh position={[0, 0.58, 0.06]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.008, 0.008, 0.34, 14]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.3} metalness={0.9} />
          </mesh>
          <mesh position={[0, 0.573, 0.058]}>
            <boxGeometry args={[0.31, 0.004, 0.008]} />
            <meshStandardMaterial
              color="#fef3c7"
              emissive="#fde68a"
              emissiveIntensity={0.85}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[0, 0.56, 0.025]}>
            <boxGeometry args={[0.02, 0.02, 0.065]} />
            <meshStandardMaterial color="#334155" roughness={0.35} metalness={0.88} />
          </mesh>
        </group>
      ))}

      {/* Front Partition Walls Flanking the Doorway (Z = 3.0) */}
      <mesh position={[-2.42, 1.8, 3.0]}>
        <boxGeometry args={[3.35, 3.6, 0.18]} />
        <meshStandardMaterial color="#12141c" roughness={0.85} metalness={0.1} />
      </mesh>
      <mesh position={[2.42, 1.8, 3.0]}>
        <boxGeometry args={[3.35, 3.6, 0.18]} />
        <meshStandardMaterial color="#12141c" roughness={0.85} metalness={0.1} />
      </mesh>
      <mesh position={[0, 3.06, 3.0]}>
        <boxGeometry args={[1.6, 1.08, 0.18]} />
        <meshStandardMaterial color="#12141c" roughness={0.85} metalness={0.1} />
      </mesh>

      {/* ==================== LIVED-IN BEDROOM FURNITURE & DECOR ==================== */}
      <BedroomProps />

      {/* ==================== STATION 0: CORRIDOR & DETAILED DOOR ==================== */}
      <mesh position={[-1.42, 1.5, 4.9]}>
        <boxGeometry args={[0.14, 3.05, 3.8]} />
        <meshStandardMaterial color="#12141c" roughness={0.85} metalness={0.1} />
      </mesh>
      <mesh position={[1.42, 1.5, 4.9]}>
        <boxGeometry args={[0.14, 3.05, 3.8]} />
        <meshStandardMaterial color="#12141c" roughness={0.85} metalness={0.1} />
      </mesh>
      <mesh position={[0, 3.02, 4.9]}>
        <boxGeometry args={[2.95, 0.12, 3.8]} />
        <meshStandardMaterial color="#10131b" roughness={0.85} metalness={0.12} />
      </mesh>

      <mesh position={[-0.78, 0.012, 4.7]}>
        <boxGeometry args={[0.025, 0.015, 3.2]} />
        <meshStandardMaterial
          color="#22d3ee"
          emissive="#22d3ee"
          emissiveIntensity={1.4}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0.78, 0.012, 4.7]}>
        <boxGeometry args={[0.025, 0.015, 3.2]} />
        <meshStandardMaterial
          color="#8b5cf6"
          emissive="#8b5cf6"
          emissiveIntensity={1.4}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, 0.014, 3.04]}>
        <boxGeometry args={[1.48, 0.015, 0.04]} />
        <meshStandardMaterial
          color="#22d3ee"
          emissive="#22d3ee"
          emissiveIntensity={1.7}
          toneMapped={false}
        />
      </mesh>

      {/* Detailed Door Frame */}
      <mesh position={[-0.77, 1.26, 3.0]}>
        <boxGeometry args={[0.09, 2.52, 0.25]} />
        <meshStandardMaterial color="#1b2130" roughness={0.35} metalness={0.75} />
      </mesh>
      <mesh position={[0.77, 1.26, 3.0]}>
        <boxGeometry args={[0.09, 2.52, 0.25]} />
        <meshStandardMaterial color="#1b2130" roughness={0.35} metalness={0.75} />
      </mesh>
      <mesh position={[0, 2.52, 3.0]}>
        <boxGeometry args={[1.63, 0.1, 0.25]} />
        <meshStandardMaterial color="#1b2130" roughness={0.35} metalness={0.75} />
      </mesh>
      <mesh position={[0, 2.47, 3.13]}>
        <boxGeometry args={[1.48, 0.024, 0.02]} />
        <meshStandardMaterial
          color="#22d3ee"
          emissive="#22d3ee"
          emissiveIntensity={1.7}
          toneMapped={false}
        />
      </mesh>
      {/* Overhead Door Closer & Corridor Smart Keypad */}
      <mesh position={[-0.32, 2.42, 2.91]}>
        <boxGeometry args={[0.32, 0.055, 0.06]} />
        <meshStandardMaterial color="#334155" roughness={0.3} metalness={0.85} />
      </mesh>
      <group position={[0.98, 1.36, 3.11]}>
        <RoundedBox args={[0.095, 0.145, 0.024]} radius={0.005} smoothness={3}>
          <meshStandardMaterial
            color="#cbd5e1"
            map={assets.metalMaps.map}
            roughnessMap={assets.metalMaps.roughnessMap}
            roughness={0.45}
            metalness={0.85}
          />
        </RoundedBox>
        <mesh position={[0, 0, 0.013]}>
          <planeGeometry args={[0.072, 0.112]} />
          <meshStandardMaterial
            map={assets.keypadTex}
            emissiveMap={assets.keypadTex}
            emissive="#ffffff"
            emissiveIntensity={0.95}
          />
        </mesh>
      </group>

      {/* Pivoting Architectural Acoustic Door Assembly */}
      <group ref={doorHingeRef} position={[-0.73, 0, 3.0]}>
        <mesh ref={doorSlabRef} position={[0.73, 1.24, 0]}>
          <boxGeometry args={[1.44, 2.45, 0.09]} />
          <meshStandardMaterial
            color="#ffffff"
            map={assets.walnutMaps.map}
            bumpMap={assets.walnutMaps.bumpMap}
            bumpScale={0.005}
            roughnessMap={assets.walnutMaps.roughnessMap}
            roughness={0.78}
            metalness={0.2}
          />
        </mesh>
        <mesh position={[0.73, 1.24, 0.048]}>
          <boxGeometry args={[1.14, 2.12, 0.014]} />
          <meshStandardMaterial color="#121621" roughness={0.62} metalness={0.35} />
        </mesh>
        {/* Subtle Architectural Titanium Door Inlays */}
        {[0.68, 1.24, 1.8].map((iy) => (
          <mesh key={iy} position={[0.73, iy, 0.056]}>
            <boxGeometry args={[1.1, 0.01, 0.004]} />
            <meshStandardMaterial color="#64748b" roughness={0.28} metalness={0.92} />
          </mesh>
        ))}
        <mesh position={[1.415, 1.24, 0.042]}>
          <boxGeometry args={[0.016, 2.28, 0.016]} />
          <meshStandardMaterial
            ref={doorStripMatRef}
            color="#22d3ee"
            emissive="#22d3ee"
            emissiveIntensity={0.85}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[1.385, 1.24, 0.042]}>
          <boxGeometry args={[0.014, 2.28, 0.014]} />
          <meshStandardMaterial
            color="#cbd5e1"
            map={assets.metalMaps.map}
            roughnessMap={assets.metalMaps.roughnessMap}
            roughness={0.45}
            metalness={0.88}
          />
        </mesh>
        {/* Brushed Stainless Barrel Door Hinges */}
        {[0.42, 1.22, 2.02].map((hy) => (
          <mesh key={hy} position={[0.02, hy, 0.052]}>
            <cylinderGeometry args={[0.011, 0.011, 0.11, 12]} />
            <meshStandardMaterial
              color="#e2e8f0"
              map={assets.metalMaps.map}
              roughnessMap={assets.metalMaps.roughnessMap}
              roughness={0.35}
              metalness={0.92}
            />
          </mesh>
        ))}
        <RoundedBox args={[0.06, 0.24, 0.014]} radius={0.004} smoothness={3} position={[1.27, 1.06, 0.056]}>
          <meshStandardMaterial
            color="#cbd5e1"
            map={assets.metalMaps.map}
            roughnessMap={assets.metalMaps.roughnessMap}
            roughness={0.45}
            metalness={0.9}
          />
        </RoundedBox>
        <mesh position={[1.27, 1.08, 0.088]}>
          <cylinderGeometry args={[0.014, 0.014, 0.05, 16]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.2} metalness={0.92} />
        </mesh>
        <mesh position={[1.21, 1.08, 0.11]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.012, 0.012, 0.14, 16]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.18} metalness={0.94} />
        </mesh>
      </group>

      {/* ==================== DETAILED DESK & ACCESSORIES ==================== */}
      <group>
        <RoundedBox args={[3.65, 0.052, 1.06]} radius={0.014} smoothness={4} position={[0, 0.76, -2.02]}>
          <meshStandardMaterial
            color="#ffffff"
            map={assets.walnutMaps.map}
            bumpMap={assets.walnutMaps.bumpMap}
            bumpScale={0.005}
            roughnessMap={assets.walnutMaps.roughnessMap}
            roughness={0.82}
            metalness={0.2}
          />
        </RoundedBox>
        <mesh position={[0, 0.73, -1.51]}>
          <boxGeometry args={[3.55, 0.016, 0.02]} />
          <meshStandardMaterial
            color="#22d3ee"
            emissive="#22d3ee"
            emissiveIntensity={1.35}
            toneMapped={false}
          />
        </mesh>
        <RoundedBox args={[0.07, 0.74, 0.86]} radius={0.014} smoothness={4} position={[-1.68, 0.37, -2.02]}>
          <meshStandardMaterial
            color="#cbd5e1"
            map={assets.metalMaps.map}
            roughnessMap={assets.metalMaps.roughnessMap}
            roughness={0.58}
            metalness={0.82}
          />
        </RoundedBox>
        <RoundedBox args={[0.07, 0.74, 0.86]} radius={0.014} smoothness={4} position={[1.68, 0.37, -2.02]}>
          <meshStandardMaterial
            color="#cbd5e1"
            map={assets.metalMaps.map}
            roughnessMap={assets.metalMaps.roughnessMap}
            roughness={0.58}
            metalness={0.82}
          />
        </RoundedBox>
        {/* Floor Contact Shadows for Desk Legs */}
        <mesh position={[-1.68, 0.005, -2.02]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.32, 1.15]} />
          <meshBasicMaterial map={assets.shadowTex} transparent opacity={0.78} depthWrite={false} />
        </mesh>
        <mesh position={[1.68, 0.005, -2.02]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.32, 1.15]} />
          <meshBasicMaterial map={assets.shadowTex} transparent opacity={0.78} depthWrite={false} />
        </mesh>

        {/* Stitched Dark Desk Mat */}
        <RoundedBox args={[1.38, 0.008, 0.52]} radius={0.0025} smoothness={3} position={[0, 0.788, -1.85]}>
          <meshStandardMaterial
            color="#151925"
            bumpMap={assets.slateMaps.bumpMap}
            bumpScale={0.002}
            roughness={0.92}
            metalness={0.05}
          />
        </RoundedBox>
        <mesh position={[0, 0.786, -1.85]}>
          <boxGeometry args={[1.395, 0.004, 0.535]} />
          <meshStandardMaterial color="#2a3247" roughness={0.85} metalness={0.12} />
        </mesh>

        {/* Detailed Mechanical Keyboard */}
        <group position={[-0.02, 0.798, -1.84]} rotation={[0.075, 0, 0]}>
          <RoundedBox args={[0.37, 0.02, 0.13]} radius={0.005} smoothness={3}>
            <meshStandardMaterial
              color="#cbd5e1"
              map={assets.metalMaps.map}
              roughnessMap={assets.metalMaps.roughnessMap}
              roughness={0.48}
              metalness={0.84}
            />
          </RoundedBox>
          <mesh position={[0, 0.008, 0]}>
            <boxGeometry args={[0.35, 0.006, 0.115]} />
            <meshStandardMaterial color="#10141e" roughness={0.5} metalness={0.5} />
          </mesh>
          <mesh position={[0, -0.008, 0]}>
            <boxGeometry args={[0.375, 0.006, 0.134]} />
            <meshStandardMaterial
              color="#22d3ee"
              emissive="#22d3ee"
              emissiveIntensity={1.45}
              toneMapped={false}
            />
          </mesh>
          <instancedMesh ref={keycapsRef} args={[undefined, undefined, 61]}>
            <boxGeometry args={[0.02, 0.011, 0.018]} />
            <meshStandardMaterial roughness={0.55} metalness={0.15} />
          </instancedMesh>
        </group>

        {/* Smoked Walnut Mechanical Keyboard Wrist Rest */}
        <RoundedBox
          args={[0.37, 0.015, 0.072]}
          radius={0.004}
          smoothness={3}
          position={[-0.02, 0.793, -1.734]}
          rotation={[0.04, 0, 0]}
        >
          <meshStandardMaterial
            color="#ffffff"
            map={assets.walnutMaps.map}
            bumpMap={assets.walnutMaps.bumpMap}
            bumpScale={0.004}
            roughnessMap={assets.walnutMaps.roughnessMap}
            roughness={0.78}
            metalness={0.16}
          />
        </RoundedBox>

        {/* Under-Desk Steel Cable Raceway & Power Spine */}
        <RoundedBox args={[2.3, 0.06, 0.08]} radius={0.008} smoothness={2} position={[0, 0.67, -2.38]}>
          <meshStandardMaterial color="#111520" roughness={0.55} metalness={0.72} />
        </RoundedBox>
        <mesh position={[1.62, 0.36, -2.35]}>
          <cylinderGeometry args={[0.016, 0.016, 0.7, 12]} />
          <meshStandardMaterial color="#181f2c" roughness={0.65} metalness={0.35} />
        </mesh>

        {/* Coiled Aviator Cable */}
        <mesh geometry={assets.cableGeo}>
          <meshStandardMaterial color="#2a334a" roughness={0.45} metalness={0.35} />
        </mesh>
        <mesh position={[0.12, 0.798, -1.965]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.01, 0.01, 0.055, 16]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.22} metalness={0.92} />
        </mesh>

        {/* Ergonomic Wireless Mouse */}
        <group position={[0.34, 0.795, -1.83]}>
          <mesh>
            <boxGeometry args={[0.064, 0.018, 0.108]} />
            <meshStandardMaterial color="#1d2434" roughness={0.35} metalness={0.55} />
          </mesh>
          <mesh position={[0, 0.01, 0.005]}>
            <sphereGeometry args={[0.032, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
            <meshStandardMaterial color="#242c3f" roughness={0.32} metalness={0.45} />
          </mesh>
          <mesh position={[0, 0.018, -0.028]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.007, 0.007, 0.008, 14]} />
            <meshStandardMaterial
              color="#22d3ee"
              emissive="#22d3ee"
              emissiveIntensity={1.3}
              toneMapped={false}
            />
          </mesh>
        </group>

        {/* Sculpted Walnut & Obsidian Studio Monitor Speakers */}
        {[-0.94, 0.94].map((sx, idx) => (
          <group
            key={sx}
            position={[sx, 0.94, -2.28]}
            rotation={[0, idx === 0 ? 0.28 : -0.28, 0]}
          >
            {/* Acoustic Isolation Wedge Pad */}
            <RoundedBox args={[0.19, 0.024, 0.22]} radius={0.004} smoothness={2} position={[0, -0.145, 0]}>
              <meshStandardMaterial color="#0e121b" roughness={0.94} metalness={0.05} />
            </RoundedBox>
            {/* Smoked Walnut Outer Enclosure */}
            <RoundedBox args={[0.19, 0.29, 0.21]} radius={0.012} smoothness={4}>
              <meshStandardMaterial
                color="#ffffff"
                map={assets.walnutMaps.map}
                bumpMap={assets.walnutMaps.bumpMap}
                bumpScale={0.004}
                roughnessMap={assets.walnutMaps.roughnessMap}
                roughness={0.82}
                metalness={0.16}
              />
            </RoundedBox>
            {/* Satin Matte Obsidian Front Baffle */}
            <RoundedBox args={[0.172, 0.272, 0.01]} radius={0.004} smoothness={2} position={[0, 0, 0.103]}>
              <meshStandardMaterial color="#111622" roughness={0.65} metalness={0.28} />
            </RoundedBox>
            {/* Conical Kevlar Woofer + Phase Plug + Hairline Anodized Trim Ring */}
            <mesh position={[0, -0.022, 0.105]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.058, 0.032, 0.016, 28]} />
              <meshStandardMaterial color="#090c14" roughness={0.58} metalness={0.25} />
            </mesh>
            <mesh position={[0, -0.022, 0.104]}>
              <sphereGeometry args={[0.016, 16, 12]} />
              <meshStandardMaterial color="#334155" roughness={0.25} metalness={0.85} />
            </mesh>
            <mesh position={[0, -0.022, 0.11]}>
              <torusGeometry args={[0.06, 0.0024, 10, 32]} />
              <meshStandardMaterial
                color="#22d3ee"
                emissive="#22d3ee"
                emissiveIntensity={0.62}
                toneMapped={false}
              />
            </mesh>
            {/* Tweeter Waveguide Horn + Silk Dome */}
            <mesh position={[0, 0.082, 0.107]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.026, 0.014, 0.01, 20]} />
              <meshStandardMaterial color="#1e2536" roughness={0.35} metalness={0.8} />
            </mesh>
            <mesh position={[0, 0.082, 0.108]}>
              <sphereGeometry args={[0.013, 14, 14]} />
              <meshStandardMaterial color="#334155" roughness={0.25} metalness={0.85} />
            </mesh>
            {/* Front Slotted Bass Reflex Port & Status LED */}
            <mesh position={[0, -0.112, 0.109]}>
              <boxGeometry args={[0.11, 0.012, 0.004]} />
              <meshStandardMaterial color="#05070c" roughness={0.95} />
            </mesh>
            <mesh position={[0.068, 0.118, 0.109]}>
              <sphereGeometry args={[0.0028, 8, 8]} />
              <meshStandardMaterial
                color="#22d3ee"
                emissive="#22d3ee"
                emissiveIntensity={1.2}
                toneMapped={false}
              />
            </mesh>
          </group>
        ))}

        {/* Headphone Stand + Headphones */}
        <group position={[-1.58, 0.785, -2.2]} rotation={[0, 0.35, 0]}>
          <mesh position={[0, 0.01, 0]}>
            <cylinderGeometry args={[0.068, 0.072, 0.018, 24]} />
            <meshStandardMaterial color="#1f2737" roughness={0.28} metalness={0.85} />
          </mesh>
          <mesh position={[0, 0.15, -0.01]}>
            <cylinderGeometry args={[0.009, 0.011, 0.28, 12]} />
            <meshStandardMaterial color="#64748b" roughness={0.25} metalness={0.9} />
          </mesh>
          <mesh position={[0, 0.29, 0]}>
            <boxGeometry args={[0.05, 0.016, 0.05]} />
            <meshStandardMaterial color="#1f2737" roughness={0.35} metalness={0.8} />
          </mesh>
          <mesh position={[0, 0.23, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.072, 0.011, 10, 24, Math.PI]} />
            <meshStandardMaterial color="#252c3f" roughness={0.55} metalness={0.3} />
          </mesh>
          {[-0.074, 0.074].map((ex) => (
            <group key={ex} position={[0, 0.16, ex]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.038, 0.038, 0.028, 20]} />
                <meshStandardMaterial color="#181e2c" roughness={0.45} metalness={0.5} />
              </mesh>
              <mesh position={[0, 0, ex > 0 ? 0.015 : -0.015]}>
                <torusGeometry args={[0.032, 0.003, 8, 20]} />
                <meshStandardMaterial
                  color="#8b5cf6"
                  emissive="#8b5cf6"
                  emissiveIntensity={1.4}
                  toneMapped={false}
                />
              </mesh>
            </group>
          ))}
        </group>

        {/* Station 5: Desk Contact Terminal Strip */}
        <group position={[0, 0.805, -1.56]} rotation={[-0.55, 0, 0]}>
          <mesh position={[0, 0, -0.01]}>
            <boxGeometry args={[0.42, 0.11, 0.018]} />
            <meshStandardMaterial color="#1b2232" roughness={0.3} metalness={0.85} />
          </mesh>
          <mesh>
            <planeGeometry args={[0.39, 0.095]} />
            <meshStandardMaterial
              map={assets.terminalTex}
              emissiveMap={assets.terminalTex}
              emissive="#ffffff"
              emissiveIntensity={1.05}
              roughness={0.2}
            />
          </mesh>
        </group>

        {/* Dual-Tier Smoked Walnut Desk Monitor Riser Shelf + Under-Shelf Warm Glow */}
        <group position={[0, 0.845, -2.35]}>
          <RoundedBox args={[1.24, 0.024, 0.24]} radius={0.006} smoothness={3}>
            <meshStandardMaterial
              color="#ffffff"
              map={assets.walnutMaps.map}
              bumpMap={assets.walnutMaps.bumpMap}
              bumpScale={0.004}
              roughnessMap={assets.walnutMaps.roughnessMap}
              roughness={0.8}
              metalness={0.2}
            />
          </RoundedBox>
          {[-0.56, 0.56].map((rx) => (
            <RoundedBox key={rx} args={[0.03, 0.06, 0.2]} radius={0.004} smoothness={2} position={[rx, -0.03, 0]}>
              <meshStandardMaterial
                color="#cbd5e1"
                map={assets.metalMaps.map}
                roughnessMap={assets.metalMaps.roughnessMap}
                roughness={0.48}
                metalness={0.86}
              />
            </RoundedBox>
          ))}
          <mesh position={[0, -0.014, 0.08]}>
            <boxGeometry args={[1.1, 0.008, 0.014]} />
            <meshStandardMaterial
              color="#fde68a"
              emissive="#f59e0b"
              emissiveIntensity={0.85}
              toneMapped={false}
            />
          </mesh>
        </group>

        {/* Desk Prop Contact Shadows */}
        <mesh position={[-1.18, 0.787, -1.84]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.56, 0.42]} />
          <meshBasicMaterial map={assets.shadowTex} transparent opacity={0.62} depthWrite={false} />
        </mesh>
        <mesh position={[1.24, 0.787, -2.05]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.52, 0.68]} />
          <meshBasicMaterial map={assets.shadowTex} transparent opacity={0.7} depthWrite={false} />
        </mesh>
        <mesh position={[-0.52, 0.787, -1.92]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.16, 0.16]} />
          <meshBasicMaterial map={assets.shadowTex} transparent opacity={0.62} depthWrite={false} />
        </mesh>
        <mesh position={[0.56, 0.787, -2.26]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.26, 0.2]} />
          <meshBasicMaterial map={assets.shadowTex} transparent opacity={0.62} depthWrite={false} />
        </mesh>
        <mesh position={[-0.72, 0.787, -2.28]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.16, 0.16]} />
          <meshBasicMaterial map={assets.shadowTex} transparent opacity={0.62} depthWrite={false} />
        </mesh>

        {/* Glowing 3x4 Macro Pad / Stream Deck (Left of Keyboard) */}
        <group position={[-0.34, 0.805, -1.84]} rotation={[0.34, 0.14, 0]}>
          <RoundedBox args={[0.11, 0.024, 0.082]} radius={0.005} smoothness={3}>
            <meshStandardMaterial
              color="#cbd5e1"
              map={assets.metalMaps.map}
              roughnessMap={assets.metalMaps.roughnessMap}
              roughness={0.5}
              metalness={0.82}
            />
          </RoundedBox>
          {[0, 1, 2].map((row) =>
            [0, 1, 2, 3].map((col) => (
              <mesh
                key={`${row}-${col}`}
                position={[-0.032 + col * 0.021, 0.014, -0.02 + row * 0.02]}
              >
                <boxGeometry args={[0.014, 0.006, 0.014]} />
                <meshStandardMaterial
                  color={(row + col) % 2 === 0 ? "#22d3ee" : "#a78bfa"}
                  emissive={(row + col) % 2 === 0 ? "#22d3ee" : "#a78bfa"}
                  emissiveIntensity={1.25}
                  toneMapped={false}
                />
              </mesh>
            ))
          )}
        </group>

        {/* Matte Ceramic Coffee Mug */}
        <group position={[-0.52, 0.785, -1.92]}>
          <mesh position={[0, 0.045, 0]}>
            <cylinderGeometry args={[0.038, 0.034, 0.09, 24]} />
            <meshStandardMaterial color="#1e2433" roughness={0.52} metalness={0.18} />
          </mesh>
          <mesh position={[0, 0.089, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.032, 0.038, 24]} />
            <meshStandardMaterial color="#334155" roughness={0.4} metalness={0.25} />
          </mesh>
          <mesh position={[0, 0.086, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.032, 20]} />
            <meshStandardMaterial color="#3b2314" roughness={0.22} metalness={0.12} />
          </mesh>
          <mesh position={[0.04, 0.046, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <torusGeometry args={[0.022, 0.005, 8, 16, Math.PI]} />
            <meshStandardMaterial color="#1e2433" roughness={0.55} metalness={0.18} />
          </mesh>
        </group>

        {/* Studio Audio Interface / DAC (Right of Monitor) */}
        <group position={[0.56, 0.81, -2.26]} rotation={[0, -0.18, 0]}>
          <RoundedBox args={[0.17, 0.044, 0.11]} radius={0.008} smoothness={3}>
            <meshStandardMaterial
              color="#cbd5e1"
              map={assets.metalMaps.map}
              roughnessMap={assets.metalMaps.roughnessMap}
              roughness={0.45}
              metalness={0.86}
            />
          </RoundedBox>
          <mesh position={[0.04, 0.005, 0.058]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.015, 0.015, 0.016, 20]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.2} metalness={0.92} />
          </mesh>
          <mesh position={[-0.035, 0.006, 0.056]}>
            <boxGeometry args={[0.055, 0.008, 0.004]} />
            <meshStandardMaterial
              color="#22d3ee"
              emissive="#22d3ee"
              emissiveIntensity={1.35}
              toneMapped={false}
            />
          </mesh>
        </group>

        {/* Smartphone on Angled MagSafe Charging Stand */}
        <group position={[0.56, 0.785, -1.78]} rotation={[0, -0.32, 0]}>
          <RoundedBox args={[0.072, 0.01, 0.088]} radius={0.003} smoothness={3} position={[0, 0.005, 0]}>
            <meshStandardMaterial
              color="#cbd5e1"
              map={assets.metalMaps.map}
              roughnessMap={assets.metalMaps.roughnessMap}
              roughness={0.5}
              metalness={0.86}
            />
          </RoundedBox>
          <mesh position={[0, 0.044, -0.015]} rotation={[0.4, 0, 0]}>
            <boxGeometry args={[0.016, 0.082, 0.008]} />
            <meshStandardMaterial color="#334155" roughness={0.35} metalness={0.88} />
          </mesh>
          <group position={[0, 0.078, 0.005]} rotation={[-0.45, 0, 0]}>
            <RoundedBox args={[0.072, 0.138, 0.009]} radius={0.004} smoothness={3}>
              <meshStandardMaterial color="#181f2e" roughness={0.25} metalness={0.88} />
            </RoundedBox>
            <mesh position={[0, 0, 0.0052]}>
              <planeGeometry args={[0.065, 0.128]} />
              <meshStandardMaterial
                color="#090d16"
                emissive="#1e3a8a"
                emissiveIntensity={0.65}
                roughness={0.12}
              />
            </mesh>
            <mesh position={[0, 0.042, 0.0056]}>
              <planeGeometry args={[0.044, 0.012]} />
              <meshStandardMaterial
                color="#bae6fd"
                emissive="#38bdf8"
                emissiveIntensity={1.1}
                toneMapped={false}
              />
            </mesh>
          </group>
        </group>

        {/* Matte Anodized Pen Cup + Stylus & Metal Pen */}
        <group position={[-0.86, 0.785, -2.14]}>
          <mesh position={[0, 0.046, 0]}>
            <cylinderGeometry args={[0.036, 0.034, 0.092, 18]} />
            <meshStandardMaterial
              color="#cbd5e1"
              map={assets.metalMaps.map}
              roughnessMap={assets.metalMaps.roughnessMap}
              roughness={0.52}
              metalness={0.84}
            />
          </mesh>
          <mesh position={[0, 0.091, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.032, 16]} />
            <meshStandardMaterial color="#090b10" roughness={0.95} />
          </mesh>
          <mesh position={[-0.008, 0.088, 0.006]} rotation={[0.14, 0, 0.18]}>
            <cylinderGeometry args={[0.004, 0.004, 0.13, 10]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.22} metalness={0.92} />
          </mesh>
          <mesh position={[0.012, 0.085, -0.006]} rotation={[-0.12, 0, -0.15]}>
            <cylinderGeometry args={[0.0045, 0.004, 0.125, 10]} />
            <meshStandardMaterial color="#38bdf8" roughness={0.35} metalness={0.75} />
          </mesh>
        </group>

        {/* Mini Desk Succulent (Left of Riser) */}
        <group position={[-0.72, 0.785, -2.28]}>
          <mesh position={[0, 0.032, 0]}>
            <cylinderGeometry args={[0.038, 0.03, 0.064, 18]} />
            <meshStandardMaterial color="#273043" roughness={0.7} metalness={0.15} />
          </mesh>
          <mesh position={[0, 0.072, 0]}>
            <dodecahedronGeometry args={[0.03, 0]} />
            <meshStandardMaterial color="#15803d" roughness={0.62} metalness={0.05} />
          </mesh>
          <mesh position={[0.016, 0.082, 0.012]} rotation={[0.4, 0.6, 0.2]}>
            <dodecahedronGeometry args={[0.018, 0]} />
            <meshStandardMaterial color="#16a34a" roughness={0.6} metalness={0.05} />
          </mesh>
          <mesh position={[-0.016, 0.082, -0.012]} rotation={[-0.4, -0.5, 0.2]}>
            <dodecahedronGeometry args={[0.018, 0]} />
            <meshStandardMaterial color="#22c55e" roughness={0.6} metalness={0.05} />
          </mesh>
        </group>
      </group>

      {/* ==================== STATION 1: ULTRAWIDE MONITOR + WINDOWS 11 OS ==================== */}
      <group position={[0, 1.32, -2.38]}>
        {/* Aluminum Monitor Chassis Frame */}
        <RoundedBox args={[1.63, 0.625, 0.026]} radius={0.008} smoothness={3} position={[0, 0, -0.02]}>
          <meshStandardMaterial
            color="#cbd5e1"
            map={assets.metalMaps.map}
            roughnessMap={assets.metalMaps.roughnessMap}
            roughness={0.48}
            metalness={0.86}
          />
        </RoundedBox>
        {/* Top/Bottom/Left/Right Bezel Trim */}
        <mesh position={[0, 0.298, -0.002]}>
          <boxGeometry args={[1.62, 0.026, 0.014]} />
          <meshStandardMaterial color="#121722" roughness={0.35} metalness={0.75} />
        </mesh>
        <mesh position={[0, -0.298, -0.002]}>
          <boxGeometry args={[1.62, 0.026, 0.014]} />
          <meshStandardMaterial color="#121722" roughness={0.35} metalness={0.75} />
        </mesh>
        <mesh position={[-0.798, 0, -0.002]}>
          <boxGeometry args={[0.026, 0.62, 0.014]} />
          <meshStandardMaterial color="#121722" roughness={0.35} metalness={0.75} />
        </mesh>
        <mesh position={[0.798, 0, -0.002]}>
          <boxGeometry args={[0.026, 0.62, 0.014]} />
          <meshStandardMaterial color="#121722" roughness={0.35} metalness={0.75} />
        </mesh>

        {/* Monitor LED Lightbar + 4K Streaming Webcam on Top Bezel */}
        <group position={[0, 0.32, 0.024]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.011, 0.011, 0.56, 16]} />
            <meshStandardMaterial
              color="#cbd5e1"
              map={assets.metalMaps.map}
              roughnessMap={assets.metalMaps.roughnessMap}
              roughness={0.38}
              metalness={0.9}
            />
          </mesh>
          <mesh position={[0, -0.009, 0.004]} rotation={[0.45, 0, 0]}>
            <boxGeometry args={[0.52, 0.004, 0.012]} />
            <meshStandardMaterial
              color="#fef3c7"
              emissive="#fde68a"
              emissiveIntensity={1.6}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[-0.14, -0.005, -0.025]}>
            <boxGeometry args={[0.036, 0.024, 0.04]} />
            <meshStandardMaterial color="#1a202c" roughness={0.4} metalness={0.8} />
          </mesh>
          <mesh position={[0.14, -0.005, -0.025]}>
            <boxGeometry args={[0.036, 0.024, 0.04]} />
            <meshStandardMaterial color="#1a202c" roughness={0.4} metalness={0.8} />
          </mesh>
          {/* Compact 4K Webcam Centered Atop Lightbar */}
          <RoundedBox args={[0.072, 0.028, 0.028]} radius={0.007} smoothness={3} position={[0, 0.018, -0.006]}>
            <meshStandardMaterial color="#161b26" roughness={0.32} metalness={0.85} />
          </RoundedBox>
          <mesh position={[0, 0.018, 0.01]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.009, 0.009, 0.008, 16]} />
            <meshStandardMaterial color="#0b1120" roughness={0.1} metalness={0.9} />
          </mesh>
          <mesh position={[0.02, 0.018, 0.009]}>
            <sphereGeometry args={[0.0022, 8, 8]} />
            <meshStandardMaterial
              color="#34d399"
              emissive="#10b981"
              emissiveIntensity={1.8}
              toneMapped={false}
            />
          </mesh>
        </group>

        {/* Monitor Backing Screen Panel (visible during oblique side angles) */}
        <mesh
          position={[0, 0, -0.004]}
          onClick={(e) => {
            if (!isInteractingWithPc) {
              e.stopPropagation();
              onEnterPcMode();
            }
          }}
        >
          <planeGeometry args={[1.56, 0.57]} />
          <meshStandardMaterial
            map={assets.ultrawideTex}
            emissiveMap={assets.ultrawideTex}
            emissive="#ffffff"
            emissiveIntensity={0.85}
            roughness={0.2}
          />
        </mesh>

        {/* Real Operable Windows 11 Dark Mode OS Matrix Sync (active only near Station 1) */}
        <ScreenOsSync
          id="monitor"
          active={isNearMonitor}
          distanceFactor={0.5}
          position={[0, 0, 0.004]}
          doorMeshRef={doorSlabRef}
        />

        {/* Monitor Stand resting cleanly on Desk Riser */}
        <mesh position={[0, -0.32, -0.06]}>
          <cylinderGeometry args={[0.034, 0.044, 0.34, 18]} />
          <meshStandardMaterial
            color="#cbd5e1"
            map={assets.metalMaps.map}
            roughnessMap={assets.metalMaps.roughnessMap}
            roughness={0.48}
            metalness={0.88}
          />
        </mesh>
        <RoundedBox args={[0.34, 0.022, 0.2]} radius={0.006} smoothness={3} position={[0, -0.46, 0.02]}>
          <meshStandardMaterial
            color="#cbd5e1"
            map={assets.metalMaps.map}
            roughnessMap={assets.metalMaps.roughnessMap}
            roughness={0.45}
            metalness={0.88}
          />
        </RoundedBox>
      </group>

      {/* ==================== STATION 2: HYPER-DETAILED PC TOWER (RIGHT DESK) ==================== */}
      <PcTower activeSkillCategory={activeSkillCategory} />

      {/* ==================== STATION 3: SLEEK OPEN LAPTOP (LEFT DESK — PROJECTS) ==================== */}
      <group position={[-1.18, 0.788, -1.84]} rotation={[0, 0.48, 0]}>
        <RoundedBox args={[0.42, 0.014, 0.29]} radius={0.004} smoothness={3} position={[0, 0.008, 0]}>
          <meshStandardMaterial
            color="#d8e2f0"
            map={assets.metalMaps.map}
            roughnessMap={assets.metalMaps.roughnessMap}
            roughness={0.45}
            metalness={0.88}
          />
        </RoundedBox>
        <mesh position={[0, 0.016, 0.075]}>
          <boxGeometry args={[0.14, 0.002, 0.085]} />
          <meshStandardMaterial color="#181e2c" roughness={0.35} metalness={0.7} />
        </mesh>
        <mesh position={[0, 0.0165, -0.045]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.35, 0.125]} />
          <meshStandardMaterial
            map={assets.laptopKeyboardTex}
            emissiveMap={assets.laptopKeyboardTex}
            emissive="#ffffff"
            emissiveIntensity={0.65}
            roughness={0.45}
          />
        </mesh>
        <mesh position={[0, 0.018, -0.14]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.008, 0.008, 0.34, 14]} />
          <meshStandardMaterial color="#161b28" roughness={0.3} metalness={0.9} />
        </mesh>

        <group position={[0, 0.018, -0.142]} rotation={[-0.22, 0, 0]}>
          <RoundedBox args={[0.42, 0.27, 0.01]} radius={0.003} smoothness={3} position={[0, 0.135, 0]}>
            <meshStandardMaterial
              color="#d8e2f0"
              map={assets.metalMaps.map}
              roughnessMap={assets.metalMaps.roughnessMap}
              roughness={0.44}
              metalness={0.88}
            />
          </RoundedBox>
          <mesh
            position={[0, 0.136, 0.006]}
            onClick={(e) => {
              if (!isInteractingWithLaptop) {
                e.stopPropagation();
                onEnterLaptopMode();
              }
            }}
          >
            <planeGeometry args={[0.395, 0.246]} />
            <meshStandardMaterial
              map={laptopTex}
              emissiveMap={laptopTex}
              emissive="#ffffff"
              emissiveIntensity={1.08}
              roughness={0.16}
            />
          </mesh>
          {/* Interactive Windows 11 Projects OS projected onto Laptop Screen only near Station 3 */}
          <ScreenOsSync
            id="laptop"
            active={isNearLaptop}
            distanceFactor={0.25}
            position={[0, 0.136, 0.009]}
          />
        </group>
      </group>

      {/* ==================== STATION 4: BACKLIT TROPHY SHELF & EXPERIENCE PLAQUES (RIGHT WALL) ==================== */}
      <group position={[3.94, 1.98, -1.35]} rotation={[0, -Math.PI / 2, 0]}>
        <RoundedBox args={[2.6, 1.62, 0.04]} radius={0.01} smoothness={3} position={[0, 0, -0.02]}>
          <meshStandardMaterial
            color="#ffffff"
            map={assets.walnutMaps.map}
            bumpMap={assets.walnutMaps.bumpMap}
            bumpScale={0.004}
            roughnessMap={assets.walnutMaps.roughnessMap}
            roughness={0.85}
            metalness={0.22}
          />
        </RoundedBox>
        <mesh position={[0, 0.79, 0.01]}>
          <boxGeometry args={[2.5, 0.02, 0.02]} />
          <meshStandardMaterial
            color="#8b5cf6"
            emissive="#8b5cf6"
            emissiveIntensity={1.65}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0, -0.79, 0.01]}>
          <boxGeometry args={[2.5, 0.02, 0.02]} />
          <meshStandardMaterial
            color="#22d3ee"
            emissive="#22d3ee"
            emissiveIntensity={1.55}
            toneMapped={false}
          />
        </mesh>

        <RoundedBox args={[2.38, 0.032, 0.3]} radius={0.008} smoothness={3} position={[0, 0.08, 0.16]}>
          <meshStandardMaterial
            color="#cbd5e1"
            map={assets.metalMaps.map}
            roughnessMap={assets.metalMaps.roughnessMap}
            roughness={0.5}
            metalness={0.84}
          />
        </RoundedBox>
        <mesh position={[0, 0.06, 0.04]}>
          <boxGeometry args={[2.28, 0.012, 0.02]} />
          <meshStandardMaterial
            color="#22d3ee"
            emissive="#22d3ee"
            emissiveIntensity={1.6}
            toneMapped={false}
          />
        </mesh>

        {[0, 1].map((idx) => (
          <group
            key={idx}
            position={[idx === 0 ? -0.58 : 0.24, 0.37, 0.04]}
          >
            <RoundedBox args={[0.76, 0.48, 0.02]} radius={0.006} smoothness={3} position={[0, 0, -0.014]}>
              <meshStandardMaterial
                color="#cbd5e1"
                map={assets.metalMaps.map}
                roughnessMap={assets.metalMaps.roughnessMap}
                roughness={0.45}
                metalness={0.86}
              />
            </RoundedBox>
            <mesh position={[0, 0, 0.004]}>
              <planeGeometry args={[0.72, 0.44]} />
              <meshStandardMaterial
                map={assets.expTextures[idx]}
                emissiveMap={assets.expTextures[idx]}
                emissive="#ffffff"
                emissiveIntensity={0.95}
              />
            </mesh>
          </group>
        ))}

        <group position={[0.92, 0.23, 0.16]}>
          <mesh position={[0, -0.1, 0]}>
            <boxGeometry args={[0.16, 0.05, 0.16]} />
            <meshStandardMaterial color="#1e2638" roughness={0.25} metalness={0.9} />
          </mesh>
          <mesh position={[0, 0.05, 0]} rotation={[0.2, 0.4, 0.1]}>
            <octahedronGeometry args={[0.11, 0]} />
            <meshStandardMaterial
              color="#67e8f9"
              emissive="#22d3ee"
              emissiveIntensity={1.3}
              roughness={0.12}
              metalness={0.35}
            />
          </mesh>
        </group>

        <RoundedBox args={[2.38, 0.032, 0.3]} radius={0.008} smoothness={3} position={[0, -0.56, 0.16]}>
          <meshStandardMaterial
            color="#cbd5e1"
            map={assets.metalMaps.map}
            roughnessMap={assets.metalMaps.roughnessMap}
            roughness={0.5}
            metalness={0.84}
          />
        </RoundedBox>
        <mesh position={[0, -0.58, 0.04]}>
          <boxGeometry args={[2.28, 0.012, 0.02]} />
          <meshStandardMaterial
            color="#8b5cf6"
            emissive="#8b5cf6"
            emissiveIntensity={1.6}
            toneMapped={false}
          />
        </mesh>

        {[2, 3].map((idx) => (
          <group
            key={idx}
            position={[idx === 2 ? -0.24 : 0.58, -0.27, 0.04]}
          >
            <RoundedBox args={[0.76, 0.48, 0.02]} radius={0.006} smoothness={3} position={[0, 0, -0.014]}>
              <meshStandardMaterial
                color="#cbd5e1"
                map={assets.metalMaps.map}
                roughnessMap={assets.metalMaps.roughnessMap}
                roughness={0.45}
                metalness={0.86}
              />
            </RoundedBox>
            <mesh position={[0, 0, 0.004]}>
              <planeGeometry args={[0.72, 0.44]} />
              <meshStandardMaterial
                map={assets.expTextures[idx]}
                emissiveMap={assets.expTextures[idx]}
                emissive="#ffffff"
                emissiveIntensity={0.95}
              />
            </mesh>
          </group>
        ))}

        <mesh position={[-0.92, -0.4, 0.16]} rotation={[0, 0.45, 0]}>
          <dodecahedronGeometry args={[0.11, 0]} />
          <meshStandardMaterial
            color="#c4b5fd"
            emissive="#8b5cf6"
            emissiveIntensity={1.2}
            roughness={0.18}
            metalness={0.5}
          />
        </mesh>
      </group>

      {/* Atmospheric Floating Motes */}
      <points ref={dustPointsRef} geometry={assets.dustGeo} material={assets.dustMat} />
    </>
  );
}
