"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { PORTFOLIO_DATA, ProjectItem, SkillCategory } from "@/data/portfolio";
import { scrollStore } from "@/lib/scrollState";
import {
  createExperiencePlaqueTexture,
  createFloorTileTexture,
  createLaptopKeyboardTexture,
  createLaptopProjectsTexture,
  createPcLcdSkillsTexture,
  createTerminalContactTexture,
  createUltrawideIntroTexture,
  createWallArtTexture,
} from "./proceduralTextures";

interface RoomSceneProps {
  activeSkillCategory: SkillCategory;
  selectedProject: ProjectItem;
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
  segments = 32
): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(width, height, segments, 1);
  const pos = geo.attributes.position;
  const halfW = width * 0.5;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const normX = x / halfW;
    const zOffset = curveDepth * (normX * normX);
    pos.setZ(i, zOffset);
  }
  geo.computeVertexNormals();
  return geo;
}

function createCoiledCableGeometry(): THREE.TubeGeometry {
  const points: THREE.Vector3[] = [];
  // Exit USB-C port at rear of keyboard
  points.push(new THREE.Vector3(-0.14, 0.805, -1.91));
  points.push(new THREE.Vector3(-0.14, 0.802, -1.95));

  // Helical tight coils across desk mat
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

  // Straight lead past GX16 aviator connector to rear desk grommet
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
  onShadersCompiled,
}: RoomSceneProps) {
  const doorHingeRef = useRef<THREE.Group>(null);
  const doorStripMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const fanGroupARef = useRef<THREE.Group>(null);
  const fanGroupBRef = useRef<THREE.Group>(null);
  const fanGroupCRef = useRef<THREE.Group>(null);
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

  // Static procedural geometries & textures (SRGBColorSpace)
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

    const curvedScreenGeo = createCurvedScreenGeometry(1.56, 0.56, 0.13, 32);
    const curvedFrameGeo = createCurvedScreenGeometry(1.62, 0.61, 0.135, 32);
    const cableGeo = createCoiledCableGeometry();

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
      opacity: 0.36,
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
      curvedScreenGeo,
      curvedFrameGeo,
      cableGeo,
      dustGeo,
      dustMat,
    };
  }, []);

  // Reactive PC LCD texture for Station 2 (Skills)
  const pcLcdTex = useMemo(
    () => createPcLcdSkillsTexture(activeSkillCategory),
    [activeSkillCategory]
  );

  useEffect(() => {
    return () => {
      pcLcdTex.dispose();
    };
  }, [pcLcdTex]);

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

  // Dispose static procedural resources on unmount
  useEffect(() => {
    return () => {
      assets.ultrawideTex.dispose();
      assets.floorTex.dispose();
      assets.laptopKeyboardTex.dispose();
      assets.wallArtLeft.dispose();
      assets.wallArtRight.dispose();
      assets.terminalTex.dispose();
      assets.expTextures.forEach((tex) => tex.dispose());
      assets.curvedScreenGeo.dispose();
      assets.curvedFrameGeo.dispose();
      assets.cableGeo.dispose();
      assets.dustGeo.dispose();
      assets.dustMat.dispose();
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

    // Door opens smoothly inward from Station 0 -> Station 1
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
      doorStripMatRef.current.emissiveIntensity =
        1.45 + THREE.MathUtils.smoothstep(p, 0.01, 0.1) * 1.1;
    }

    // PC Tower cooling fans rotation
    const fanSpeed = delta * 5.0;
    if (fanGroupARef.current) fanGroupARef.current.rotation.z -= fanSpeed;
    if (fanGroupBRef.current) fanGroupBRef.current.rotation.z -= fanSpeed * 0.92;
    if (fanGroupCRef.current) fanGroupCRef.current.rotation.z -= fanSpeed * 1.08;

    if (dustPointsRef.current) {
      dustPointsRef.current.rotation.y = Math.sin(t * 0.08) * 0.05;
    }
  });

  return (
    <>
      <ShaderCompiler onCompiled={onShadersCompiled} />

      {/* Atmosphere — Deep twilight charcoal-slate, never pure #000000 */}
      <color attach="background" args={["#0b0d14"]} />
      <fog attach="fog" args={["#0b0d14", 8.5, 22.0]} />

      {/* Studio Reflection Environment (renders once on mount) */}
      <Environment resolution={256} frames={1}>
        {/* Cool cyan/blue rim light from monitor/left side */}
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#38bdf8"
          position={[-4.2, 2.6, -1.2]}
          scale={[6, 2.6, 1]}
          target={[0, 1.0, -2.0]}
        />
        {/* Soft warm-white overhead studio fill */}
        <Lightformer
          form="rect"
          intensity={1.8}
          color="#f8fafc"
          position={[0, 4.6, -0.8]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[7, 5, 1]}
        />
        {/* Subtle violet bounce light from right wall */}
        <Lightformer
          form="rect"
          intensity={2.0}
          color="#a78bfa"
          position={[4.2, 2.4, -1.2]}
          scale={[6, 2.6, 1]}
          target={[0, 1.0, -2.0]}
        />
        {/* Gentle front slate fill so dark hardware contours read clearly */}
        <Lightformer
          form="rect"
          intensity={1.1}
          color="#cbd5e1"
          position={[0, 1.6, 4.5]}
          scale={[6, 3, 1]}
          target={[0, 1.1, -2.0]}
        />
      </Environment>

      {/* Studio Lighting Rig */}
      <hemisphereLight args={["#dbeafe", "#181c28", 0.45]} />
      <ambientLight intensity={0.32} color="#cbd5e1" />

      <primitive object={spotTarget} />
      <spotLight
        ref={deskSpotRef}
        position={[0.05, 3.35, -1.25]}
        angle={0.76}
        penumbra={0.85}
        intensity={18}
        distance={8}
        decay={1.8}
        color="#f1f5f9"
      />

      {/* Local architectural accent fills */}
      <pointLight position={[0, 2.45, 4.0]} intensity={5.2} distance={7.5} decay={2} color="#38bdf8" />
      <pointLight position={[0.0, 1.8, -3.2]} intensity={4.5} distance={7} decay={2} color="#22d3ee" />
      <pointLight position={[1.25, 1.25, -1.65]} intensity={4.0} distance={5} decay={2} color="#38bdf8" />
      <pointLight position={[-1.25, 1.35, -1.65]} intensity={3.2} distance={5} decay={2} color="#93c5fd" />
      <pointLight position={[2.6, 2.2, -1.35]} intensity={5.5} distance={6.5} decay={2} color="#a78bfa" />

      {/* ==================== ARCHITECTURAL SHELL ==================== */}
      {/* Subtle Slate Tile Floor */}
      <mesh position={[0, 0, 1.0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[10.5, 14]} />
        <meshStandardMaterial
          map={assets.floorTex}
          roughness={0.36}
          metalness={0.42}
        />
      </mesh>

      {/* Acoustic Woven Desk Rug */}
      <mesh position={[0, 0.008, -1.45]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.6, 3.0]} />
        <meshStandardMaterial color="#161a26" roughness={0.92} metalness={0.05} />
      </mesh>

      {/* Ceiling */}
      <mesh position={[0, 3.6, -0.4]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8.4, 7.2]} />
        <meshStandardMaterial color="#10131b" roughness={0.85} metalness={0.12} />
      </mesh>

      {/* Ceiling Linear Architectural Light Blades */}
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

      {/* Matte Charcoal Walls (#12141c, roughness 0.85) */}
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

      {/* 3D Acoustic Wood/Slate Vertical Slats Behind Desk (Instanced) */}
      <instancedMesh ref={slatsRef} args={[undefined, undefined, 44]}>
        <boxGeometry args={[0.095, 3.45, 0.075]} />
        <meshStandardMaterial color="#1b1f2c" roughness={0.68} metalness={0.18} />
      </instancedMesh>

      {/* Soft Indirect LED Backlighting Behind Desk & Ceiling Cove */}
      <mesh position={[0, 0.76, -2.55]}>
        <boxGeometry args={[3.5, 0.022, 0.025]} />
        <meshStandardMaterial
          color="#22d3ee"
          emissive="#22d3ee"
          emissiveIntensity={1.65}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, 3.44, -3.76]}>
        <boxGeometry args={[7.8, 0.035, 0.03]} />
        <meshStandardMaterial
          color="#8b5cf6"
          emissive="#8b5cf6"
          emissiveIntensity={1.4}
          toneMapped={false}
        />
      </mesh>

      {/* Framed Minimalist Wall Art on Left Wall */}
      <group position={[-3.98, 1.98, -1.85]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, 0, -0.015]}>
          <boxGeometry args={[0.72, 1.04, 0.03]} />
          <meshStandardMaterial color="#1e2433" roughness={0.32} metalness={0.78} />
        </mesh>
        <mesh>
          <planeGeometry args={[0.64, 0.96]} />
          <meshStandardMaterial
            map={assets.wallArtLeft}
            emissiveMap={assets.wallArtLeft}
            emissive="#ffffff"
            emissiveIntensity={0.45}
            roughness={0.4}
          />
        </mesh>
      </group>
      <group position={[-3.98, 1.98, -0.82]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, 0, -0.015]}>
          <boxGeometry args={[0.72, 1.04, 0.03]} />
          <meshStandardMaterial color="#1e2433" roughness={0.32} metalness={0.78} />
        </mesh>
        <mesh>
          <planeGeometry args={[0.64, 0.96]} />
          <meshStandardMaterial
            map={assets.wallArtRight}
            emissiveMap={assets.wallArtRight}
            emissive="#ffffff"
            emissiveIntensity={0.45}
            roughness={0.4}
          />
        </mesh>
      </group>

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

      {/* Corridor Floor Guidance Light Strips & Threshold Strip */}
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

      {/* Pivoting Door Assembly */}
      <group ref={doorHingeRef} position={[-0.73, 0, 3.0]}>
        <mesh position={[0.73, 1.24, 0]}>
          <boxGeometry args={[1.44, 2.45, 0.09]} />
          <meshStandardMaterial color="#181d2a" roughness={0.38} metalness={0.62} />
        </mesh>
        {/* Recessed Architectural Molding */}
        <mesh position={[0.73, 1.24, 0.048]}>
          <boxGeometry args={[1.14, 2.12, 0.014]} />
          <meshStandardMaterial color="#121621" roughness={0.5} metalness={0.45} />
        </mesh>
        {/* Vertical Cyan/Violet Edge Strip */}
        <mesh position={[1.41, 1.24, 0.04]}>
          <boxGeometry args={[0.03, 2.28, 0.025]} />
          <meshStandardMaterial
            ref={doorStripMatRef}
            color="#22d3ee"
            emissive="#22d3ee"
            emissiveIntensity={1.55}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[1.37, 1.24, 0.04]}>
          <boxGeometry args={[0.016, 2.28, 0.02]} />
          <meshStandardMaterial
            color="#8b5cf6"
            emissive="#8b5cf6"
            emissiveIntensity={1.5}
            toneMapped={false}
          />
        </mesh>
        {/* Detailed Door Handle: Escutcheon Plate + Brushed Lever */}
        <mesh position={[1.27, 1.06, 0.056]}>
          <boxGeometry args={[0.06, 0.24, 0.014]} />
          <meshStandardMaterial color="#334155" roughness={0.25} metalness={0.9} />
        </mesh>
        <mesh position={[1.27, 1.08, 0.088]}>
          <cylinderGeometry args={[0.014, 0.014, 0.05, 12]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.2} metalness={0.92} />
        </mesh>
        <mesh position={[1.21, 1.08, 0.11]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.012, 0.012, 0.14, 12]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.18} metalness={0.94} />
        </mesh>
      </group>

      {/* ==================== DETAILED DESK & ACCESSORIES ==================== */}
      <group>
        {/* Main Desk Slab */}
        <mesh position={[0, 0.76, -2.02]}>
          <boxGeometry args={[3.65, 0.05, 1.06]} />
          <meshStandardMaterial color="#171b27" roughness={0.38} metalness={0.42} />
        </mesh>
        {/* Subtle Under-Desk Rim Light */}
        <mesh position={[0, 0.73, -1.51]}>
          <boxGeometry args={[3.55, 0.016, 0.02]} />
          <meshStandardMaterial
            color="#22d3ee"
            emissive="#22d3ee"
            emissiveIntensity={1.35}
            toneMapped={false}
          />
        </mesh>
        {/* Brushed Steel Desk Legs */}
        <mesh position={[-1.68, 0.37, -2.02]}>
          <boxGeometry args={[0.07, 0.74, 0.86]} />
          <meshStandardMaterial color="#1b202e" roughness={0.38} metalness={0.82} />
        </mesh>
        <mesh position={[1.68, 0.37, -2.02]}>
          <boxGeometry args={[0.07, 0.74, 0.86]} />
          <meshStandardMaterial color="#1b202e" roughness={0.38} metalness={0.82} />
        </mesh>

        {/* Stitched Dark Desk Mat */}
        <mesh position={[0, 0.788, -1.85]}>
          <boxGeometry args={[1.38, 0.006, 0.52]} />
          <meshStandardMaterial color="#141824" roughness={0.92} metalness={0.05} />
        </mesh>
        {/* Stitched Perimeter Border */}
        <mesh position={[0, 0.787, -1.85]}>
          <boxGeometry args={[1.395, 0.004, 0.535]} />
          <meshStandardMaterial color="#2a3247" roughness={0.85} metalness={0.12} />
        </mesh>

        {/* Detailed Mechanical Keyboard (Case + RGB Underglow + 61 Instanced Keycaps) */}
        <group position={[-0.02, 0.798, -1.84]} rotation={[0.075, 0, 0]}>
          {/* Anodized Aluminum Frame */}
          <mesh>
            <boxGeometry args={[0.37, 0.02, 0.13]} />
            <meshStandardMaterial color="#1e2433" roughness={0.3} metalness={0.78} />
          </mesh>
          {/* Recessed Switch Plate */}
          <mesh position={[0, 0.008, 0]}>
            <boxGeometry args={[0.35, 0.006, 0.115]} />
            <meshStandardMaterial color="#10141e" roughness={0.5} metalness={0.5} />
          </mesh>
          {/* Subtle RGB Underglow Strip */}
          <mesh position={[0, -0.008, 0]}>
            <boxGeometry args={[0.375, 0.006, 0.134]} />
            <meshStandardMaterial
              color="#22d3ee"
              emissive="#22d3ee"
              emissiveIntensity={1.45}
              toneMapped={false}
            />
          </mesh>
          {/* 61 Sculpted Keycaps */}
          <instancedMesh ref={keycapsRef} args={[undefined, undefined, 61]}>
            <boxGeometry args={[0.02, 0.011, 0.018]} />
            <meshStandardMaterial roughness={0.55} metalness={0.15} />
          </instancedMesh>
        </group>

        {/* Coiled Aviator Cable + GX16 Barrel Connector */}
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
          {/* Scroll wheel */}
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

        {/* Dual Studio Monitor Speakers (Left & Right) */}
        {[-0.94, 0.94].map((sx, idx) => (
          <group
            key={sx}
            position={[sx, 0.94, -2.28]}
            rotation={[0, idx === 0 ? 0.28 : -0.28, 0]}
          >
            {/* Isolation Pad */}
            <mesh position={[0, -0.145, 0]}>
              <boxGeometry args={[0.19, 0.025, 0.22]} />
              <meshStandardMaterial color="#111520" roughness={0.9} metalness={0.1} />
            </mesh>
            {/* Speaker Cabinet */}
            <mesh>
              <boxGeometry args={[0.19, 0.29, 0.21]} />
              <meshStandardMaterial color="#1a202e" roughness={0.44} metalness={0.42} />
            </mesh>
            {/* Woofer Cone + Cyan Ring */}
            <mesh position={[0, -0.03, 0.107]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.056, 0.036, 0.012, 24]} />
              <meshStandardMaterial color="#0f131d" roughness={0.6} metalness={0.3} />
            </mesh>
            <mesh position={[0, -0.03, 0.108]}>
              <torusGeometry args={[0.058, 0.005, 10, 28]} />
              <meshStandardMaterial
                color="#22d3ee"
                emissive="#22d3ee"
                emissiveIntensity={1.25}
                toneMapped={false}
              />
            </mesh>
            {/* Tweeter Dome */}
            <mesh position={[0, 0.08, 0.106]}>
              <sphereGeometry args={[0.018, 14, 14]} />
              <meshStandardMaterial color="#334155" roughness={0.25} metalness={0.85} />
            </mesh>
          </group>
        ))}

        {/* Headphone Stand + Over-Ear Headphones (Far Left Desk) */}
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
          {/* Headband */}
          <mesh position={[0, 0.23, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.072, 0.011, 10, 24, Math.PI]} />
            <meshStandardMaterial color="#252c3f" roughness={0.55} metalness={0.3} />
          </mesh>
          {/* Left/Right Earcups */}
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

        {/* Station 5: Desk Contact Terminal Display Strip */}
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
      </group>

      {/* ==================== STATION 1: CURVED ULTRAWIDE MONITOR (HERO / INTRO) ==================== */}
      <group position={[0, 1.31, -2.38]}>
        <mesh geometry={assets.curvedFrameGeo} position={[0, 0, -0.018]}>
          <meshStandardMaterial
            color="#1a202e"
            roughness={0.28}
            metalness={0.82}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh geometry={assets.curvedScreenGeo}>
          <meshStandardMaterial
            map={assets.ultrawideTex}
            emissiveMap={assets.ultrawideTex}
            emissive="#ffffff"
            emissiveIntensity={1.05}
            roughness={0.18}
            metalness={0.08}
          />
        </mesh>
        <mesh position={[0, -0.32, -0.06]}>
          <cylinderGeometry args={[0.034, 0.044, 0.44, 16]} />
          <meshStandardMaterial color="#1c2230" roughness={0.32} metalness={0.86} />
        </mesh>
        <mesh position={[0, -0.52, 0.02]}>
          <boxGeometry args={[0.34, 0.022, 0.24]} />
          <meshStandardMaterial color="#181e2b" roughness={0.3} metalness={0.88} />
        </mesh>
      </group>

      {/* ==================== STATION 2: TEMPERED-GLASS PC TOWER (RIGHT DESK — SKILLS LCD) ==================== */}
      <group position={[1.36, 1.07, -1.96]} rotation={[0, 0.46, 0]}>
        {/* Outer Chassis Frame (glass panel faces -X/+Z toward viewer) */}
        <mesh position={[0, 0, -0.25]}>
          <boxGeometry args={[0.3, 0.58, 0.03]} />
          <meshStandardMaterial color="#171d29" roughness={0.34} metalness={0.84} />
        </mesh>
        <mesh position={[0, 0.28, 0]}>
          <boxGeometry args={[0.3, 0.03, 0.52]} />
          <meshStandardMaterial color="#171d29" roughness={0.34} metalness={0.84} />
        </mesh>
        <mesh position={[0, -0.28, 0]}>
          <boxGeometry args={[0.3, 0.03, 0.52]} />
          <meshStandardMaterial color="#171d29" roughness={0.34} metalness={0.84} />
        </mesh>
        {/* Solid Back Motherboard Wall (+X) */}
        <mesh position={[0.135, 0, 0]}>
          <boxGeometry args={[0.025, 0.55, 0.5]} />
          <meshStandardMaterial color="#111622" roughness={0.45} metalness={0.72} />
        </mesh>
        {/* PSU Shroud Bottom */}
        <mesh position={[0, -0.2, 0]}>
          <boxGeometry args={[0.25, 0.13, 0.46]} />
          <meshStandardMaterial color="#141926" roughness={0.42} metalness={0.68} />
        </mesh>

        {/* Internal GPU with Cooling Shroud & Cyan Edge */}
        <mesh position={[-0.01, -0.07, 0.02]}>
          <boxGeometry args={[0.16, 0.055, 0.29]} />
          <meshStandardMaterial color="#202838" roughness={0.28} metalness={0.86} />
        </mesh>
        <mesh position={[-0.095, -0.07, 0.02]}>
          <boxGeometry args={[0.01, 0.012, 0.26]} />
          <meshStandardMaterial
            color="#22d3ee"
            emissive="#22d3ee"
            emissiveIntensity={1.9}
            toneMapped={false}
          />
        </mesh>

        {/* Vertical DDR5 RAM Sticks */}
        {[0.05, 0.07, 0.09, 0.11].map((rz, rIdx) => (
          <mesh key={rz} position={[0.06, 0.12, rz]}>
            <boxGeometry args={[0.04, 0.1, 0.009]} />
            <meshStandardMaterial
              color={rIdx % 2 === 0 ? "#22d3ee" : "#8b5cf6"}
              emissive={rIdx % 2 === 0 ? "#22d3ee" : "#8b5cf6"}
              emissiveIntensity={1.6}
              toneMapped={false}
            />
          </mesh>
        ))}

        {/* INTERNAL CPU/GPU LCD DISPLAY PANEL (Station 2 — Real Skills Content) */}
        <group position={[-0.055, 0.11, -0.03]} rotation={[0, -Math.PI / 2, 0]}>
          {/* LCD Aluminum Bezel */}
          <mesh position={[0, 0, -0.01]}>
            <boxGeometry args={[0.34, 0.25, 0.016]} />
            <meshStandardMaterial color="#181f2f" roughness={0.26} metalness={0.88} />
          </mesh>
          {/* Emissive Skills LCD */}
          <mesh>
            <planeGeometry args={[0.32, 0.23]} />
            <meshStandardMaterial
              map={pcLcdTex}
              emissiveMap={pcLcdTex}
              emissive="#ffffff"
              emissiveIntensity={1.12}
              roughness={0.16}
            />
          </mesh>
        </group>

        {/* 3 Animated Front Cooling Fans */}
        {[0.16, 0.0, -0.16].map((fy, idx) => {
          const fanRef =
            idx === 0 ? fanGroupARef : idx === 1 ? fanGroupBRef : fanGroupCRef;
          return (
            <group key={idx} ref={fanRef} position={[0, fy, 0.235]}>
              <mesh>
                <torusGeometry args={[0.062, 0.008, 10, 24]} />
                <meshStandardMaterial
                  color={idx === 1 ? "#8b5cf6" : "#22d3ee"}
                  emissive={idx === 1 ? "#8b5cf6" : "#22d3ee"}
                  emissiveIntensity={1.7}
                  toneMapped={false}
                />
              </mesh>
              <mesh>
                <boxGeometry args={[0.105, 0.014, 0.008]} />
                <meshStandardMaterial color="#253047" roughness={0.35} metalness={0.75} />
              </mesh>
              <mesh rotation={[0, 0, Math.PI / 2]}>
                <boxGeometry args={[0.105, 0.014, 0.008]} />
                <meshStandardMaterial color="#253047" roughness={0.35} metalness={0.75} />
              </mesh>
            </group>
          );
        })}

        {/* Tempered Glass Side Panel (-X face) */}
        <mesh position={[-0.145, 0, 0]}>
          <boxGeometry args={[0.01, 0.53, 0.48]} />
          <meshPhysicalMaterial
            color="#94a3b8"
            roughness={0.08}
            metalness={0.05}
            transparent
            opacity={0.11}
            reflectivity={0.85}
          />
        </mesh>
      </group>

      {/* ==================== STATION 3: SLEEK OPEN LAPTOP (LEFT DESK — PROJECTS) ==================== */}
      <group position={[-1.18, 0.788, -1.84]} rotation={[0, 0.48, 0]}>
        {/* Aluminum Unibody Base */}
        <mesh position={[0, 0.008, 0]}>
          <boxGeometry args={[0.42, 0.014, 0.29]} />
          <meshStandardMaterial color="#232a3b" roughness={0.28} metalness={0.86} />
        </mesh>
        {/* Trackpad */}
        <mesh position={[0, 0.016, 0.075]}>
          <boxGeometry args={[0.14, 0.002, 0.085]} />
          <meshStandardMaterial color="#181e2c" roughness={0.35} metalness={0.7} />
        </mesh>
        {/* Backlit Chiclet Keyboard Deck */}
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
        {/* Hinge Barrel */}
        <mesh position={[0, 0.018, -0.14]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.008, 0.008, 0.34, 12]} />
          <meshStandardMaterial color="#161b28" roughness={0.3} metalness={0.9} />
        </mesh>

        {/* Angled Thin-Bezel Display Lid */}
        <group position={[0, 0.018, -0.142]} rotation={[-0.22, 0, 0]}>
          <mesh position={[0, 0.135, 0]}>
            <boxGeometry args={[0.42, 0.27, 0.01]} />
            <meshStandardMaterial color="#1e2433" roughness={0.26} metalness={0.88} />
          </mesh>
          {/* High-DPI Real Projects Display */}
          <mesh position={[0, 0.136, 0.006]}>
            <planeGeometry args={[0.395, 0.246]} />
            <meshStandardMaterial
              map={laptopTex}
              emissiveMap={laptopTex}
              emissive="#ffffff"
              emissiveIntensity={1.08}
              roughness={0.16}
            />
          </mesh>
        </group>
      </group>

      {/* ==================== STATION 4: BACKLIT TROPHY SHELF & EXPERIENCE PLAQUES (RIGHT WALL) ==================== */}
      <group position={[3.94, 1.98, -1.35]} rotation={[0, -Math.PI / 2, 0]}>
        {/* Architectural Recessed Niche */}
        <mesh position={[0, 0, -0.02]}>
          <boxGeometry args={[2.6, 1.62, 0.04]} />
          <meshStandardMaterial color="#141824" roughness={0.68} metalness={0.28} />
        </mesh>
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

        {/* Upper Shelf + LED */}
        <mesh position={[0, 0.08, 0.16]}>
          <boxGeometry args={[2.38, 0.032, 0.3]} />
          <meshStandardMaterial color="#1c2233" roughness={0.32} metalness={0.8} />
        </mesh>
        <mesh position={[0, 0.06, 0.04]}>
          <boxGeometry args={[2.28, 0.012, 0.02]} />
          <meshStandardMaterial
            color="#22d3ee"
            emissive="#22d3ee"
            emissiveIntensity={1.6}
            toneMapped={false}
          />
        </mesh>

        {/* Top 2 Experience Plaques */}
        {[0, 1].map((idx) => (
          <group
            key={idx}
            position={[idx === 0 ? -0.58 : 0.24, 0.37, 0.04]}
          >
            <mesh position={[0, 0, -0.014]}>
              <boxGeometry args={[0.76, 0.48, 0.02]} />
              <meshStandardMaterial color="#20283a" roughness={0.3} metalness={0.85} />
            </mesh>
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

        {/* Glass Prism Award */}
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

        {/* Lower Shelf + LED */}
        <mesh position={[0, -0.56, 0.16]}>
          <boxGeometry args={[2.38, 0.032, 0.3]} />
          <meshStandardMaterial color="#1c2233" roughness={0.32} metalness={0.8} />
        </mesh>
        <mesh position={[0, -0.58, 0.04]}>
          <boxGeometry args={[2.28, 0.012, 0.02]} />
          <meshStandardMaterial
            color="#8b5cf6"
            emissive="#8b5cf6"
            emissiveIntensity={1.6}
            toneMapped={false}
          />
        </mesh>

        {/* Bottom 2 Experience Plaques */}
        {[2, 3].map((idx) => (
          <group
            key={idx}
            position={[idx === 2 ? -0.24 : 0.58, -0.27, 0.04]}
          >
            <mesh position={[0, 0, -0.014]}>
              <boxGeometry args={[0.76, 0.48, 0.02]} />
              <meshStandardMaterial color="#20283a" roughness={0.3} metalness={0.85} />
            </mesh>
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

        {/* Violet Monolith Award */}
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
