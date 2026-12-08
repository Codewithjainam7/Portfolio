"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import {
  createBrushedMetalMaps,
  createContactShadowTexture,
  createLinenFabricMaps,
  createNightSkylineTexture,
  createSmokedWalnutMaps,
} from "./pbrMaterials";
import { roomControlStore } from "@/lib/roomControlStore";
import { scrollStore } from "@/lib/scrollState";

function createWovenRugTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#171b27";
    ctx.fillRect(0, 0, 512, 512);

    for (let y = 0; y < 512; y += 8) {
      ctx.fillStyle = y % 16 === 0 ? "rgba(255,255,255,0.038)" : "rgba(0,0,0,0.12)";
      ctx.fillRect(0, y, 512, 3);
    }
    for (let x = 0; x < 512; x += 8) {
      ctx.fillStyle = x % 16 === 0 ? "rgba(148,163,184,0.032)" : "rgba(0,0,0,0.08)";
      ctx.fillRect(x, 0, 2, 512);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 4);
  tex.needsUpdate = true;
  return tex;
}

function createNightstandClockTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#080b12";
    ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = "#fbbf24";
    ctx.font = "700 54px monospace";
    ctx.textAlign = "center";
    ctx.fillText("05:00", 128, 76);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "500 18px sans-serif";
    ctx.fillText("STUDIO NIGHT", 128, 108);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function BedroomProps({ isLowPowerGpu = false }: { isLowPowerGpu?: boolean }) {
  const chairRootRef = useRef<THREE.Group>(null);
  const chairSwivelRef = useRef<THREE.Group>(null);
  const curtainLeftRef = useRef<THREE.Group>(null);
  const curtainRightRef = useRef<THREE.Group>(null);
  const beaconMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const turntablePlatterRef = useRef<THREE.Group>(null);
  const tonearmRef = useRef<THREE.Group>(null);
  const platterVelRef = useRef(0);
  const bedHaloMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const floorLampMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const bedPointLightRef = useRef<THREE.PointLight>(null);
  const floorLampLightRef = useRef<THREE.PointLight>(null);

  const assets = useMemo(() => {
    const rugTex = createWovenRugTexture();
    const clockTex = createNightstandClockTexture();
    const walnutMaps = createSmokedWalnutMaps(2, 1);
    const metalMaps = createBrushedMetalMaps(2, 2);
    const fabricMaps = createLinenFabricMaps(4, 4);
    const shadowTex = createContactShadowTexture();
    const skylineTex = createNightSkylineTexture();

    // Sculpted Lathe ceramic vase profile for corner floor plant
    const vaseProfile = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.115, 0.0),
      new THREE.Vector2(0.14, 0.05),
      new THREE.Vector2(0.175, 0.18),
      new THREE.Vector2(0.182, 0.28),
      new THREE.Vector2(0.155, 0.35),
      new THREE.Vector2(0.165, 0.38),
      new THREE.Vector2(0.145, 0.38),
    ];
    const potGeo = new THREE.LatheGeometry(vaseProfile, 28);

    // 6 organically curving TubeGeometry plant stems
    const stemCurves = [
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.35, 0),
        new THREE.Vector3(0.03, 0.56, 0.04),
        new THREE.Vector3(0.09, 0.72, 0.1),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.02, 0.35, 0.02),
        new THREE.Vector3(-0.1, 0.52, 0.08),
        new THREE.Vector3(-0.2, 0.65, 0.14),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.02, 0.35, -0.02),
        new THREE.Vector3(0.11, 0.54, -0.07),
        new THREE.Vector3(0.22, 0.66, -0.14),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.01, 0.35, 0.03),
        new THREE.Vector3(0.04, 0.6, -0.09),
        new THREE.Vector3(0.08, 0.78, -0.2),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.03, 0.35, -0.01),
        new THREE.Vector3(-0.12, 0.58, -0.06),
        new THREE.Vector3(-0.22, 0.73, -0.13),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.35, 0),
        new THREE.Vector3(-0.02, 0.65, 0.02),
        new THREE.Vector3(-0.04, 0.88, 0.06),
      ]),
    ];
    const stemGeos = stemCurves.map(
      (c) => new THREE.TubeGeometry(c, 16, 0.0085, 8, false)
    );
    const leafEnds = stemCurves.map((c) => c.getPoint(1));

    return {
      rugTex,
      clockTex,
      walnutMaps,
      metalMaps,
      fabricMaps,
      shadowTex,
      skylineTex,
      potGeo,
      stemGeos,
      leafEnds,
    };
  }, []);

  useEffect(() => {
    return () => {
      assets.rugTex.dispose();
      assets.clockTex.dispose();
      assets.walnutMaps.dispose();
      assets.metalMaps.dispose();
      assets.fabricMaps.dispose();
      assets.shadowTex.dispose();
      assets.skylineTex.dispose();
      assets.potGeo.dispose();
      assets.stemGeos.forEach((g) => g.dispose());
    };
  }, [assets]);

  // Living room micro-animations: chair tuck-away + swivel, curtain night breeze, skyline beacon, turntable, and sleep halo
  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const p = scrollStore.smoothProgress;

    // Smooth chair tuck-out during tight Desk/PC/Laptop stations so it never crowds framing, returning cleanly for Station 5
    const tuckFactor =
      THREE.MathUtils.smoothstep(p, 0.16, 0.25) *
      (1 - THREE.MathUtils.smoothstep(p, 0.72, 0.86));
    if (chairRootRef.current) {
      chairRootRef.current.position.x = THREE.MathUtils.damp(
        chairRootRef.current.position.x,
        0.56 + tuckFactor * 0.3,
        4.2,
        delta
      );
      chairRootRef.current.position.z = THREE.MathUtils.damp(
        chairRootRef.current.position.z,
        -0.96 + tuckFactor * 0.2,
        4.2,
        delta
      );
    }

    const swivel = chairSwivelRef.current;
    if (swivel) {
      const targetSwivel = -0.68 - Math.sin(p * Math.PI * 1.4) * 0.18 + tuckFactor * 0.26;
      swivel.rotation.y = THREE.MathUtils.damp(
        swivel.rotation.y,
        targetSwivel,
        4.5,
        delta
      );
    }

    // Subtle night-air curtain drape sway
    if (curtainLeftRef.current) {
      curtainLeftRef.current.rotation.z = Math.sin(t * 0.68) * 0.014;
      curtainLeftRef.current.rotation.x = Math.cos(t * 0.54) * 0.01;
    }
    if (curtainRightRef.current) {
      curtainRightRef.current.rotation.z = Math.sin(t * 0.68 + 0.9) * 0.014;
      curtainRightRef.current.rotation.x = Math.cos(t * 0.54 + 0.6) * 0.01;
    }

    // Distant night skyline aviation warning beacon twinkle
    if (beaconMatRef.current) {
      const pulse = Math.pow(Math.max(0, Math.sin(t * 2.1)), 6);
      beaconMatRef.current.emissiveIntensity = 0.25 + pulse * 1.75;
    }

    const soundOn = scrollStore.isSoundActive;
    platterVelRef.current = THREE.MathUtils.damp(
      platterVelRef.current,
      soundOn ? 1.85 : 0,
      3.5,
      delta
    );
    if (turntablePlatterRef.current && platterVelRef.current > 0.001) {
      turntablePlatterRef.current.rotation.y -= platterVelRef.current * delta;
    }
    if (tonearmRef.current) {
      tonearmRef.current.rotation.y = THREE.MathUtils.damp(
        tonearmRef.current.rotation.y,
        soundOn ? -0.36 : 0.08,
        5.0,
        delta
      );
    }

    // Warm sleep-zone halo intensifies smoothly on Station 5 (Wide Bedroom view)
    const wideWeight = THREE.MathUtils.smoothstep(p, 0.84, 0.96);
    const bedLightTarget = roomControlStore.getState().bedLightOn ? 1 : 0.06;
    if (bedPointLightRef.current) {
      bedPointLightRef.current.intensity = THREE.MathUtils.damp(
        bedPointLightRef.current.intensity,
        5.4 * bedLightTarget,
        6.0,
        delta
      );
    }
    if (floorLampLightRef.current) {
      floorLampLightRef.current.intensity = THREE.MathUtils.damp(
        floorLampLightRef.current.intensity,
        2.4 * bedLightTarget,
        6.0,
        delta
      );
    }
    if (bedHaloMatRef.current) {
      bedHaloMatRef.current.emissiveIntensity =
        (0.58 + wideWeight * 0.42) * bedLightTarget;
    }
    if (floorLampMatRef.current) {
      floorLampMatRef.current.emissiveIntensity =
        (1.15 + wideWeight * 0.4) * bedLightTarget;
    }
  });

  return (
    <group>
      {/* ==================== TEXTURED WOVEN AREA RUG ==================== */}
      <mesh position={[-0.65, 0.008, -0.75]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[6.1, 3.9]} />
        <meshStandardMaterial
          map={assets.rugTex}
          bumpMap={assets.fabricMaps.bumpMap}
          bumpScale={0.004}
          roughness={0.94}
          metalness={0.04}
        />
      </mesh>

      {/* Contact Shadows for Floor Furniture */}
      <mesh position={[-2.96, 0.011, 0.35]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.55, 1.92]} />
        <meshBasicMaterial
          map={assets.shadowTex}
          transparent
          opacity={0.82}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[-3.7, 0.011, 1.46]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.82, 0.82]} />
        <meshBasicMaterial
          map={assets.shadowTex}
          transparent
          opacity={0.75}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[-3.68, 0.011, 2.26]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.78, 1.05]} />
        <meshBasicMaterial
          map={assets.shadowTex}
          transparent
          opacity={0.75}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[3.55, 0.005, 0.46]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.62, 0.62]} />
        <meshBasicMaterial
          map={assets.shadowTex}
          transparent
          opacity={0.72}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[-3.52, 0.011, -2.55]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.62, 0.62]} />
        <meshBasicMaterial
          map={assets.shadowTex}
          transparent
          opacity={0.76}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[-0.65, 0.006, -0.75]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[6.22, 4.02]} />
        <meshStandardMaterial color="#10141f" roughness={0.96} metalness={0.04} />
      </mesh>

      {/* ==================== PLATFORM BED & TUFTED BACKLIT HEADBOARD ==================== */}
      <group position={[-2.96, 0, 0.35]}>
        <pointLight
          ref={bedPointLightRef}
          position={[0.1, 1.55, 0.45]}
          intensity={5.4}
          distance={5.8}
          decay={1.8}
          color="#fde68a"
        />

        {/* Under-Bed Floating Amber Perimeter Halo */}
        <mesh position={[0.04, 0.056, 0]}>
          <boxGeometry args={[1.9, 0.008, 1.36]} />
          <meshStandardMaterial
            ref={bedHaloMatRef}
            color="#fde68a"
            emissive="#f59e0b"
            emissiveIntensity={0.62}
            toneMapped={false}
          />
        </mesh>

        {/* Platform Frame */}
        <RoundedBox args={[2.04, 0.16, 1.48]} radius={0.025} smoothness={4} position={[0, 0.14, 0]}>
          <meshStandardMaterial
            color="#ffffff"
            map={assets.walnutMaps.map}
            bumpMap={assets.walnutMaps.bumpMap}
            bumpScale={0.005}
            roughnessMap={assets.walnutMaps.roughnessMap}
            roughness={0.88}
            metalness={0.14}
          />
        </RoundedBox>
        {[
          [-0.86, 0.03, -0.62],
          [0.86, 0.03, -0.62],
          [-0.86, 0.03, 0.62],
          [0.86, 0.03, 0.62],
        ].map(([fx, fy, fz], idx) => (
          <mesh key={idx} position={[fx, fy, fz]}>
            <cylinderGeometry args={[0.04, 0.04, 0.06, 16]} />
            <meshStandardMaterial
              color="#cbd5e1"
              map={assets.metalMaps.map}
              roughnessMap={assets.metalMaps.roughnessMap}
              roughness={0.65}
              metalness={0.82}
            />
          </mesh>
        ))}

        {/* Upholstered Headboard Backing + 7 Vertical Tufted Channels */}
        <RoundedBox args={[0.09, 0.92, 1.56]} radius={0.02} smoothness={4} position={[-0.96, 0.62, 0]}>
          <meshStandardMaterial
            color="#d8e2f0"
            map={assets.fabricMaps.map}
            bumpMap={assets.fabricMaps.bumpMap}
            bumpScale={0.004}
            roughnessMap={assets.fabricMaps.roughnessMap}
            roughness={0.95}
            metalness={0.05}
          />
        </RoundedBox>
        {Array.from({ length: 7 }).map((_, cIdx) => {
          const cz = -0.66 + cIdx * 0.22;
          return (
            <RoundedBox
              key={cIdx}
              args={[0.045, 0.84, 0.195]}
              radius={0.016}
              smoothness={4}
              position={[-0.905, 0.64, cz]}
            >
              <meshStandardMaterial
                color="#2a3247"
                bumpMap={assets.fabricMaps.bumpMap}
                bumpScale={0.006}
                roughnessMap={assets.fabricMaps.roughnessMap}
                roughness={0.94}
                metalness={0.06}
              />
            </RoundedBox>
          );
        })}

        {/* Warm-White Indirect LED Behind Headboard */}
        <mesh position={[-1.02, 0.86, 0]}>
          <boxGeometry args={[0.02, 0.035, 1.44]} />
          <meshStandardMaterial
            color="#fef3c7"
            emissive="#fbbf24"
            emissiveIntensity={1.6}
            toneMapped={false}
          />
        </mesh>

        {/* Thick Contoured Mattress */}
        <RoundedBox args={[1.92, 0.2, 1.38]} radius={0.045} smoothness={4} position={[0.03, 0.31, 0]}>
          <meshStandardMaterial
            color="#353e54"
            bumpMap={assets.fabricMaps.bumpMap}
            bumpScale={0.005}
            roughnessMap={assets.fabricMaps.roughnessMap}
            roughness={0.92}
            metalness={0.04}
          />
        </RoundedBox>

        {/* Layered Folded Duvet & Asymmetric Throw Blanket */}
        <RoundedBox args={[1.38, 0.1, 1.42]} radius={0.035} smoothness={4} position={[0.28, 0.39, 0]}>
          <meshStandardMaterial
            color="#ffffff"
            map={assets.fabricMaps.map}
            bumpMap={assets.fabricMaps.bumpMap}
            bumpScale={0.006}
            roughnessMap={assets.fabricMaps.roughnessMap}
            roughness={0.95}
            metalness={0.04}
          />
        </RoundedBox>
        <RoundedBox args={[0.24, 0.055, 1.42]} radius={0.022} smoothness={4} position={[-0.36, 0.435, 0]}>
          <meshStandardMaterial
            color="#38445e"
            bumpMap={assets.fabricMaps.bumpMap}
            bumpScale={0.005}
            roughnessMap={assets.fabricMaps.roughnessMap}
            roughness={0.94}
            metalness={0.04}
          />
        </RoundedBox>
        {/* Corner Throw Blanket */}
        <RoundedBox
          args={[0.58, 0.04, 0.88]}
          radius={0.016}
          smoothness={4}
          position={[0.64, 0.44, 0.28]}
          rotation={[0, 0.08, 0]}
        >
          <meshStandardMaterial
            color="#2c3c54"
            bumpMap={assets.fabricMaps.bumpMap}
            bumpScale={0.008}
            roughnessMap={assets.fabricMaps.roughnessMap}
            roughness={0.96}
            metalness={0.04}
          />
        </RoundedBox>
        {/* Draped Knit Foot Runner Across Mattress Edge */}
        <RoundedBox
          args={[0.38, 0.025, 1.44]}
          radius={0.01}
          smoothness={3}
          position={[0.72, 0.435, 0]}
        >
          <meshStandardMaterial
            color="#222d42"
            bumpMap={assets.fabricMaps.bumpMap}
            bumpScale={0.007}
            roughnessMap={assets.fabricMaps.roughnessMap}
            roughness={0.95}
            metalness={0.04}
          />
        </RoundedBox>

        {/* 3 Angled Plush Pillows */}
        {[-0.38, 0.38].map((pz) => (
          <RoundedBox
            key={pz}
            args={[0.32, 0.125, 0.56]}
            radius={0.048}
            smoothness={4}
            position={[-0.72, 0.48, pz]}
            rotation={[0, 0, -0.28]}
          >
            <meshStandardMaterial
              color="#414e6b"
              bumpMap={assets.fabricMaps.bumpMap}
              bumpScale={0.005}
              roughnessMap={assets.fabricMaps.roughnessMap}
              roughness={0.92}
              metalness={0.04}
            />
          </RoundedBox>
        ))}
        <RoundedBox
          args={[0.24, 0.105, 0.4]}
          radius={0.042}
          smoothness={4}
          position={[-0.58, 0.5, 0]}
          rotation={[0, 0.08, -0.35]}
        >
          <meshStandardMaterial
            color="#2b3854"
            bumpMap={assets.fabricMaps.bumpMap}
            bumpScale={0.006}
            roughnessMap={assets.fabricMaps.roughnessMap}
            roughness={0.9}
            metalness={0.06}
          />
        </RoundedBox>
      </group>

      {/* ==================== BEDSIDE NIGHTSTAND, LAMP, CLOCK & SKETCHBOOK ==================== */}
      <group position={[-3.7, 0, 1.46]}>
        <RoundedBox args={[0.48, 0.48, 0.5]} radius={0.018} smoothness={4} position={[0, 0.24, 0]}>
          <meshStandardMaterial
            color="#ffffff"
            map={assets.walnutMaps.map}
            bumpMap={assets.walnutMaps.bumpMap}
            bumpScale={0.005}
            roughnessMap={assets.walnutMaps.roughnessMap}
            roughness={0.85}
            metalness={0.16}
          />
        </RoundedBox>
        <RoundedBox args={[0.014, 0.018, 0.14]} radius={0.004} smoothness={3} position={[0.244, 0.32, 0]}>
          <meshStandardMaterial
            color="#e2e8f0"
            map={assets.metalMaps.map}
            roughnessMap={assets.metalMaps.roughnessMap}
            roughness={0.55}
            metalness={0.88}
          />
        </RoundedBox>
        <RoundedBox args={[0.014, 0.018, 0.14]} radius={0.004} smoothness={3} position={[0.244, 0.14, 0]}>
          <meshStandardMaterial
            color="#e2e8f0"
            map={assets.metalMaps.map}
            roughnessMap={assets.metalMaps.roughnessMap}
            roughness={0.55}
            metalness={0.88}
          />
        </RoundedBox>

        {/* Warm Ambient Table Lamp */}
        <group position={[0, 0.48, -0.06]}>
          <mesh position={[0, 0.012, 0]}>
            <cylinderGeometry args={[0.07, 0.08, 0.024, 20]} />
            <meshStandardMaterial color="#1e2638" roughness={0.3} metalness={0.85} />
          </mesh>
          <mesh position={[0, 0.09, 0]}>
            <cylinderGeometry args={[0.012, 0.014, 0.16, 12]} />
            <meshStandardMaterial color="#64748b" roughness={0.25} metalness={0.9} />
          </mesh>
          <mesh position={[0, 0.21, 0]}>
            <cylinderGeometry args={[0.085, 0.115, 0.15, 24]} />
            <meshStandardMaterial
              color="#fef3c7"
              emissive="#f59e0b"
              emissiveIntensity={1.55}
              roughness={0.6}
              toneMapped={false}
            />
          </mesh>
        </group>

        {/* Small Digital Desk Clock */}
        <group position={[0.08, 0.52, 0.14]} rotation={[0, 1.2, 0]}>
          <mesh position={[0, 0, -0.01]}>
            <boxGeometry args={[0.12, 0.065, 0.032]} />
            <meshStandardMaterial color="#121722" roughness={0.35} metalness={0.75} />
          </mesh>
          <mesh position={[0, 0, 0.008]}>
            <planeGeometry args={[0.105, 0.05]} />
            <meshStandardMaterial
              map={assets.clockTex}
              emissiveMap={assets.clockTex}
              emissive="#ffffff"
              emissiveIntensity={1.1}
            />
          </mesh>
        </group>

        {/* Open Architectural Sketchbook (2 Creased Pages) + Ceramic Espresso Cup & Saucer */}
        <group position={[-0.08, 0.488, 0.13]} rotation={[0, 0.28, 0]}>
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[0.16, 0.006, 0.2]} />
            <meshStandardMaterial color="#181f2c" roughness={0.65} metalness={0.18} />
          </mesh>
          <mesh position={[-0.036, 0.006, 0]} rotation={[0, 0, 0.08]}>
            <boxGeometry args={[0.072, 0.006, 0.188]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.88} />
          </mesh>
          <mesh position={[0.036, 0.006, 0]} rotation={[0, 0, -0.08]}>
            <boxGeometry args={[0.072, 0.006, 0.188]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.88} />
          </mesh>
          {/* Fountain Pen resting along page crease */}
          <mesh position={[0.02, 0.013, 0.01]} rotation={[Math.PI / 2, 0, 0.3]}>
            <cylinderGeometry args={[0.0035, 0.003, 0.12, 10]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.22} metalness={0.92} />
          </mesh>
        </group>
        {/* Nightstand Ceramic Espresso Cup + Saucer */}
        <group position={[-0.14, 0.482, -0.06]}>
          <mesh position={[0, 0.003, 0]}>
            <cylinderGeometry args={[0.042, 0.028, 0.006, 18]} />
            <meshStandardMaterial color="#273043" roughness={0.45} metalness={0.2} />
          </mesh>
          <mesh position={[0, 0.022, 0]}>
            <cylinderGeometry args={[0.025, 0.02, 0.036, 18]} />
            <meshStandardMaterial color="#1e2433" roughness={0.4} metalness={0.18} />
          </mesh>
        </group>
      </group>

      {/* Architectural Brushed Titanium & Frosted Cylinder Bedside Wall Sconces */}
      {[-0.44, 1.14].map((sz, sIdx) => (
        <group key={sIdx} position={[-3.98, 1.38, sz]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.038, 0.038, 0.024, 18]} />
            <meshStandardMaterial
              color="#cbd5e1"
              map={assets.metalMaps.map}
              roughnessMap={assets.metalMaps.roughnessMap}
              roughness={0.42}
              metalness={0.88}
            />
          </mesh>
          <mesh position={[0.035, 0, 0]}>
            <boxGeometry args={[0.045, 0.016, 0.016]} />
            <meshStandardMaterial color="#475569" roughness={0.35} metalness={0.9} />
          </mesh>
          <mesh position={[0.055, 0.035, 0]}>
            <cylinderGeometry args={[0.028, 0.028, 0.14, 18]} />
            <meshStandardMaterial
              color="#fef3c7"
              emissive="#fbbf24"
              emissiveIntensity={1.05}
              roughness={0.4}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      {/* ==================== CORNER VINYL & BOOK CONSOLE (LEFT-FRONT) ==================== */}
      <group position={[-3.68, 0, 2.26]}>
        <RoundedBox args={[0.46, 0.72, 0.72]} radius={0.018} smoothness={4} position={[0, 0.36, 0]}>
          <meshStandardMaterial
            color="#ffffff"
            map={assets.walnutMaps.map}
            bumpMap={assets.walnutMaps.bumpMap}
            bumpScale={0.005}
            roughnessMap={assets.walnutMaps.roughnessMap}
            roughness={0.85}
            metalness={0.16}
          />
        </RoundedBox>
        {/* Shelf Recess + Vinyl Sleeves */}
        <mesh position={[0.04, 0.38, 0]}>
          <boxGeometry args={[0.4, 0.28, 0.64]} />
          <meshStandardMaterial color="#0e121a" roughness={0.8} metalness={0.1} />
        </mesh>
        {[-0.22, -0.14, -0.06, 0.02, 0.12, 0.2].map((vz, idx) => (
          <RoundedBox
            key={idx}
            args={[0.28, 0.24, 0.024]}
            radius={0.004}
            smoothness={2}
            position={[0.06, 0.38, vz]}
          >
            <meshStandardMaterial
              color={idx % 2 === 0 ? "#1e293b" : "#312e81"}
              roughness={0.65}
              metalness={0.15}
            />
          </RoundedBox>
        ))}
        {/* Sleek Minimalist Audio-Reactive Vinyl Turntable on Top */}
        <RoundedBox args={[0.34, 0.032, 0.42]} radius={0.008} smoothness={3} position={[0, 0.74, 0]}>
          <meshStandardMaterial
            color="#cbd5e1"
            map={assets.metalMaps.map}
            roughnessMap={assets.metalMaps.roughnessMap}
            roughness={0.68}
            metalness={0.78}
          />
        </RoundedBox>
        <group ref={turntablePlatterRef} position={[0, 0.762, -0.03]}>
          <mesh>
            <cylinderGeometry args={[0.135, 0.135, 0.01, 28]} />
            <meshStandardMaterial color="#0f131d" roughness={0.36} metalness={0.5} />
          </mesh>
          <mesh position={[0, 0.006, 0]}>
            <cylinderGeometry args={[0.042, 0.042, 0.003, 20]} />
            <meshStandardMaterial
              color="#22d3ee"
              emissive="#22d3ee"
              emissiveIntensity={0.65}
              roughness={0.4}
            />
          </mesh>
          <mesh position={[0, 0.011, 0]}>
            <cylinderGeometry args={[0.005, 0.005, 0.012, 12]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.2} metalness={0.94} />
          </mesh>
          {/* Silver rotation strobe marker near rim */}
          <mesh position={[0.11, 0.007, 0]}>
            <boxGeometry args={[0.014, 0.004, 0.006]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.2} metalness={0.92} />
          </mesh>
        </group>
        {/* Articulated Tonearm pivoting over groove when Sound is enabled */}
        <group ref={tonearmRef} position={[0.125, 0.768, -0.155]} rotation={[0, 0.08, 0]}>
          <mesh>
            <cylinderGeometry args={[0.014, 0.016, 0.02, 14]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.25} metalness={0.92} />
          </mesh>
          <mesh position={[0, 0.008, 0.115]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.003, 0.003, 0.23, 10]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.22} metalness={0.92} />
          </mesh>
          <mesh position={[0, 0.004, 0.225]}>
            <boxGeometry args={[0.016, 0.01, 0.026]} />
            <meshStandardMaterial color="#1e293b" roughness={0.3} metalness={0.85} />
          </mesh>
        </group>
      </group>

      {/* ==================== WALL SHELF ABOVE BED (BOOKS, LED CUBE, PLANT) ==================== */}
      <group position={[-3.86, 1.56, 0.35]} rotation={[0, Math.PI / 2, 0]}>
        <RoundedBox args={[1.38, 0.032, 0.28]} radius={0.008} smoothness={3}>
          <meshStandardMaterial
            color="#ffffff"
            map={assets.walnutMaps.map}
            bumpMap={assets.walnutMaps.bumpMap}
            bumpScale={0.004}
            roughnessMap={assets.walnutMaps.roughnessMap}
            roughness={0.82}
            metalness={0.18}
          />
        </RoundedBox>
        {/* Concealed Warm Under-Shelf LED Wash */}
        <mesh position={[0, -0.017, -0.08]}>
          <boxGeometry args={[1.26, 0.006, 0.014]} />
          <meshStandardMaterial
            color="#fef3c7"
            emissive="#f59e0b"
            emissiveIntensity={1.0}
            toneMapped={false}
          />
        </mesh>

        {[
          { x: -0.48, h: 0.21, w: 0.04, c: "#1e293b" },
          { x: -0.43, h: 0.18, w: 0.035, c: "#312e81" },
          { x: -0.39, h: 0.22, w: 0.042, c: "#0e7490" },
          { x: -0.34, h: 0.17, w: 0.035, c: "#334155" },
        ].map((book, idx) => (
          <RoundedBox
            key={idx}
            args={[book.w, book.h, 0.16]}
            radius={0.005}
            smoothness={2}
            position={[book.x, 0.016 + book.h / 2, 0]}
          >
            <meshStandardMaterial color={book.c} roughness={0.72} metalness={0.12} />
          </RoundedBox>
        ))}

        <RoundedBox args={[0.1, 0.1, 0.1]} radius={0.014} smoothness={3} position={[0.02, 0.085, 0]} rotation={[0.2, 0.45, 0.15]}>
          <meshStandardMaterial
            color="#67e8f9"
            emissive="#22d3ee"
            emissiveIntensity={1.1}
            roughness={0.22}
            toneMapped={false}
          />
        </RoundedBox>

        <group position={[0.46, 0.016, 0]}>
          <mesh position={[0, 0.055, 0]}>
            <cylinderGeometry args={[0.065, 0.05, 0.11, 18]} />
            <meshStandardMaterial color="#273043" roughness={0.68} metalness={0.18} />
          </mesh>
          {[
            [0, 0.15, 0, 0.25, 0.1, 0.2],
            [-0.04, 0.14, 0.02, -0.3, 0.8, 0.4],
            [0.04, 0.14, -0.02, 0.35, -0.6, -0.35],
            [0.01, 0.16, 0.04, 0.45, 0.2, 0.1],
            [-0.03, 0.16, -0.03, -0.4, -0.3, 0.3],
          ].map(([lx, ly, lz, rx, ry, rz], idx) => (
            <mesh key={idx} position={[lx, ly, lz]} rotation={[rx, ry, rz]}>
              <coneGeometry args={[0.026, 0.11, 6]} />
              <meshStandardMaterial color="#15803d" roughness={0.62} metalness={0.05} />
            </mesh>
          ))}
        </group>
      </group>

      {/* ==================== SLIM VERTICAL CORNER FLOOR LAMP (BACK-LEFT) ==================== */}
      <group position={[-3.74, 0, -3.4]}>
        {!isLowPowerGpu && (
          <pointLight
            ref={floorLampLightRef}
            position={[0.18, 1.25, 0.18]}
            intensity={2.4}
            distance={4.2}
            decay={2}
            color="#fcd34d"
          />
        )}
        <mesh position={[0, 0.015, 0]}>
          <cylinderGeometry args={[0.13, 0.14, 0.03, 24]} />
          <meshStandardMaterial
            color="#cbd5e1"
            map={assets.metalMaps.map}
            roughnessMap={assets.metalMaps.roughnessMap}
            roughness={0.42}
            metalness={0.86}
          />
        </mesh>
        <mesh position={[0, 0.86, 0]}>
          <cylinderGeometry args={[0.016, 0.016, 1.68, 14]} />
          <meshStandardMaterial color="#1e2433" roughness={0.35} metalness={0.82} />
        </mesh>
        {/* Warm LED Light Column */}
        <mesh position={[0.012, 0.88, 0.012]}>
          <boxGeometry args={[0.012, 1.56, 0.012]} />
          <meshStandardMaterial
            ref={floorLampMatRef}
            color="#fef3c7"
            emissive="#fbbf24"
            emissiveIntensity={1.25}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* ==================== WINDOW WITH SKYLINE BACKDROP, BLINDS & PLEATED DRAPERY ==================== */}
      <group position={[-2.85, 2.02, -3.72]} rotation={[0, 0, 0]}>
        {!isLowPowerGpu && (
          <pointLight
            position={[0, 0, 0.72]}
            intensity={2.4}
            distance={5.5}
            decay={2}
            color="#60a5fa"
          />
        )}
        {/* Outer Anodized Aluminum Frame + Central Mullion + Smoked Walnut Sill */}
        <RoundedBox args={[1.52, 1.36, 0.06]} radius={0.014} smoothness={3} position={[0, 0, -0.02]}>
          <meshStandardMaterial
            color="#cbd5e1"
            map={assets.metalMaps.map}
            roughnessMap={assets.metalMaps.roughnessMap}
            roughness={0.48}
            metalness={0.84}
          />
        </RoundedBox>
        <mesh position={[0, 0, 0.02]}>
          <boxGeometry args={[0.032, 1.24, 0.024]} />
          <meshStandardMaterial color="#141925" roughness={0.4} metalness={0.82} />
        </mesh>
        <RoundedBox args={[1.66, 0.042, 0.19]} radius={0.01} smoothness={3} position={[0, -0.68, 0.06]}>
          <meshStandardMaterial
            color="#ffffff"
            map={assets.walnutMaps.map}
            bumpMap={assets.walnutMaps.bumpMap}
            bumpScale={0.004}
            roughnessMap={assets.walnutMaps.roughnessMap}
            roughness={0.8}
            metalness={0.18}
          />
        </RoundedBox>
        {/* Continuous Titanium Curtain Rod + Finials */}
        <mesh position={[0, 0.74, 0.085]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.012, 0.012, 1.98, 16]} />
          <meshStandardMaterial color="#475569" roughness={0.3} metalness={0.9} />
        </mesh>
        {[-0.99, 0.99].map((fx) => (
          <mesh key={fx} position={[fx, 0.74, 0.085]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.02, 0.02, 0.024, 16]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.25} metalness={0.92} />
          </mesh>
        ))}

        {/* Tiny Window Sill Potted Succulents */}
        {[-0.45, 0.48].map((sx) => (
          <group key={sx} position={[sx, -0.63, 0.08]}>
            <mesh>
              <cylinderGeometry args={[0.036, 0.028, 0.06, 14]} />
              <meshStandardMaterial color="#273043" roughness={0.68} />
            </mesh>
            <mesh position={[0, 0.042, 0]}>
              <dodecahedronGeometry args={[0.028, 0]} />
              <meshStandardMaterial color="#16a34a" roughness={0.65} />
            </mesh>
          </group>
        ))}

        {/* Sculpted Multi-Fold Pleated Curtains (Swaying in Night Breeze from Rod Hinge) */}
        {[-0.82, 0.82].map((cx, cIdx) => (
          <group key={cx} position={[cx, 0.72, 0.075]}>
            <group ref={cIdx === 0 ? curtainLeftRef : curtainRightRef}>
              {[-0.08, -0.04, 0, 0.04, 0.08].map((px, pIdx) => (
                <mesh key={pIdx} position={[px, -0.77, pIdx % 2 === 0 ? 0.014 : -0.008]}>
                  <cylinderGeometry args={[0.032, 0.036, 1.56, 14]} />
                  <meshStandardMaterial
                    color="#181f2e"
                    bumpMap={assets.fabricMaps.bumpMap}
                    bumpScale={0.005}
                    roughnessMap={assets.fabricMaps.roughnessMap}
                    roughness={0.92}
                    metalness={0.05}
                  />
                </mesh>
              ))}
            </group>
          </group>
        ))}

        {/* Moody Midnight City Skyline Window Backdrop + Blinking Beacon + Matte Venetian Slats */}
        <mesh position={[0, 0, 0.012]}>
          <planeGeometry args={[1.34, 1.2]} />
          <meshStandardMaterial
            map={assets.skylineTex}
            emissiveMap={assets.skylineTex}
            emissive="#ffffff"
            emissiveIntensity={0.92}
            roughness={0.22}
          />
        </mesh>
        <mesh position={[-0.14, 0.14, 0.015]}>
          <sphereGeometry args={[0.008, 8, 8]} />
          <meshStandardMaterial
            ref={beaconMatRef}
            color="#f87171"
            emissive="#ef4444"
            emissiveIntensity={1.2}
            toneMapped={false}
          />
        </mesh>
        {Array.from({ length: 12 }).map((_, bIdx) => {
          const by = -0.52 + bIdx * 0.095;
          return (
            <mesh key={bIdx} position={[0, by, 0.034]} rotation={[0.26, 0, 0]}>
              <boxGeometry args={[1.32, 0.026, 0.006]} />
              <meshStandardMaterial color="#181e2c" roughness={0.55} metalness={0.45} />
            </mesh>
          );
        })}
      </group>

      {/* ==================== SCULPTED BOTANICAL FLOOR PLANTS (VISIBLE HERO CORNER + RIGHT WALL) ==================== */}
      {[
        [-3.52, 0, -2.55] as [number, number, number],
        [3.55, 0, 0.46] as [number, number, number],
      ].map((plantPos, pIdx) => (
        <group key={pIdx} position={plantPos} rotation={[0, pIdx === 0 ? 0.8 : 0, 0]}>
          <mesh geometry={assets.potGeo}>
            <meshStandardMaterial color="#1f2737" roughness={0.56} metalness={0.24} />
          </mesh>
          <mesh position={[0, 0.376, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.158, 0.008, 10, 24]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.28} metalness={0.88} />
          </mesh>
          <mesh position={[0, 0.35, 0]}>
            <cylinderGeometry args={[0.145, 0.145, 0.03, 18]} />
            <meshStandardMaterial color="#141821" roughness={0.95} />
          </mesh>
          {/* Organic Arched Tube Stems & Layered Teardrop Leaves */}
          {assets.stemGeos.map((geo, i) => {
            const tip = assets.leafEnds[i];
            const rotY = (i / 6) * Math.PI * 2;
            return (
              <group key={i}>
                <mesh geometry={geo}>
                  <meshStandardMaterial color="#14532d" roughness={0.68} />
                </mesh>
                <mesh
                  position={[tip.x, tip.y, tip.z]}
                  rotation={[0.85, rotY, 0.18]}
                  scale={[1.25, 1, 0.14]}
                >
                  <coneGeometry args={[0.09, 0.25, 8]} />
                  <meshStandardMaterial
                    color={i % 2 === 0 ? "#15803d" : "#16a34a"}
                    roughness={0.56}
                    metalness={0.05}
                  />
                </mesh>
              </group>
            );
          })}
        </group>
      ))}

      {/* ==================== DESIGNER ERGONOMIC STUDIO CHAIR (DYNAMIC TUCK-AWAY + SMOOTH SWIVEL) ==================== */}
      <group ref={chairRootRef} position={[0.56, 0, -0.96]}>
        <mesh position={[0, 0.011, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.92, 0.92]} />
          <meshBasicMaterial
            map={assets.shadowTex}
            transparent
            opacity={0.8}
            depthWrite={false}
          />
        </mesh>
        {/* Grounded 5-Star Spider Base + Dual-Wheel Casters */}
        <mesh position={[0, 0.065, 0]}>
          <cylinderGeometry args={[0.045, 0.055, 0.055, 16]} />
          <meshStandardMaterial color="#1e2638" roughness={0.28} metalness={0.88} />
        </mesh>
        {[0, 1, 2, 3, 4].map((arm) => {
          const ang = (arm / 5) * Math.PI * 2;
          return (
            <group key={arm} rotation={[0, ang, 0]}>
              <RoundedBox
                args={[0.31, 0.024, 0.034]}
                radius={0.008}
                smoothness={3}
                position={[0.165, 0.058, 0]}
                rotation={[0, 0, -0.08]}
              >
                <meshStandardMaterial
                  color="#cbd5e1"
                  map={assets.metalMaps.map}
                  roughnessMap={assets.metalMaps.roughnessMap}
                  roughness={0.55}
                  metalness={0.86}
                />
              </RoundedBox>
              <mesh position={[0.3, 0.025, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.025, 0.025, 0.03, 14]} />
                <meshStandardMaterial color="#10141e" roughness={0.65} metalness={0.25} />
              </mesh>
            </group>
          );
        })}

        {/* Gas-Lift Piston */}
        <mesh position={[0, 0.24, 0]}>
          <cylinderGeometry args={[0.025, 0.032, 0.34, 14]} />
          <meshStandardMaterial color="#334155" roughness={0.22} metalness={0.92} />
        </mesh>

        {/* Smoothly Swiveling Seat & Ergonomic Backrest Assembly */}
        <group ref={chairSwivelRef} rotation={[0, -0.68, 0]}>
          {/* Hydraulic Tilt Housing & Lever */}
          <RoundedBox args={[0.18, 0.042, 0.2]} radius={0.01} smoothness={3} position={[0, 0.4, 0]}>
            <meshStandardMaterial
              color="#cbd5e1"
              map={assets.metalMaps.map}
              roughnessMap={assets.metalMaps.roughnessMap}
              roughness={0.58}
              metalness={0.86}
            />
          </RoundedBox>
          <mesh position={[0.16, 0.39, 0.04]} rotation={[0, 0, 0.1]}>
            <cylinderGeometry args={[0.005, 0.005, 0.14, 8]} />
            <meshStandardMaterial color="#64748b" roughness={0.3} metalness={0.9} />
          </mesh>

          {/* Waterfall-Edge Seat Cushion + Side Bolsters */}
          <RoundedBox args={[0.48, 0.072, 0.46]} radius={0.026} smoothness={4} position={[0, 0.445, 0.01]}>
            <meshStandardMaterial
              color="#ffffff"
              map={assets.fabricMaps.map}
              bumpMap={assets.fabricMaps.bumpMap}
              bumpScale={0.005}
              roughnessMap={assets.fabricMaps.roughnessMap}
              roughness={0.9}
              metalness={0.1}
            />
          </RoundedBox>
          <mesh position={[0, 0.436, 0.215]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.028, 0.028, 0.45, 16]} />
            <meshStandardMaterial
              color="#ffffff"
              map={assets.fabricMaps.map}
              bumpMap={assets.fabricMaps.bumpMap}
              bumpScale={0.005}
              roughnessMap={assets.fabricMaps.roughnessMap}
              roughness={0.9}
              metalness={0.1}
            />
          </mesh>
          <RoundedBox
            args={[0.068, 0.068, 0.43]}
            radius={0.024}
            smoothness={4}
            position={[-0.22, 0.472, 0]}
            rotation={[0, 0, 0.2]}
          >
            <meshStandardMaterial
              color="#2b354b"
              bumpMap={assets.fabricMaps.bumpMap}
              bumpScale={0.005}
              roughnessMap={assets.fabricMaps.roughnessMap}
              roughness={0.86}
              metalness={0.12}
            />
          </RoundedBox>
          <RoundedBox
            args={[0.068, 0.068, 0.43]}
            radius={0.024}
            smoothness={4}
            position={[0.22, 0.472, 0]}
            rotation={[0, 0, -0.2]}
          >
            <meshStandardMaterial
              color="#2b354b"
              bumpMap={assets.fabricMaps.bumpMap}
              bumpScale={0.005}
              roughnessMap={assets.fabricMaps.roughnessMap}
              roughness={0.86}
              metalness={0.12}
            />
          </RoundedBox>

          {/* T-Shaped Adjustable Armrests */}
          {[-0.275, 0.275].map((ax) => (
            <group key={ax} position={[ax, 0.56, 0.02]}>
              <RoundedBox args={[0.026, 0.14, 0.036]} radius={0.006} smoothness={3} position={[0, -0.065, 0]}>
                <meshStandardMaterial
                  color="#cbd5e1"
                  map={assets.metalMaps.map}
                  roughnessMap={assets.metalMaps.roughnessMap}
                  roughness={0.62}
                  metalness={0.84}
                />
              </RoundedBox>
              <RoundedBox args={[0.074, 0.026, 0.25]} radius={0.01} smoothness={4} position={[0, 0.018, 0.02]}>
                <meshStandardMaterial
                  color="#181f2c"
                  bumpMap={assets.fabricMaps.bumpMap}
                  bumpScale={0.003}
                  roughness={0.72}
                  metalness={0.16}
                />
              </RoundedBox>
            </group>
          ))}

          {/* Aluminum Rear Spine Bracket */}
          <RoundedBox
            args={[0.075, 0.28, 0.028]}
            radius={0.008}
            smoothness={3}
            position={[0, 0.54, -0.21]}
            rotation={[-0.28, 0, 0]}
          >
            <meshStandardMaterial
              color="#dbeafe"
              map={assets.metalMaps.map}
              roughnessMap={assets.metalMaps.roughnessMap}
              roughness={0.55}
              metalness={0.88}
            />
          </RoundedBox>

          {/* Contoured Ribbed Backrest + Lumbar + Headrest */}
          <group position={[0, 0.84, -0.22]} rotation={[-0.12, 0, 0]}>
            {/* Outer Ergonomic Frame */}
            <RoundedBox args={[0.036, 0.72, 0.042]} radius={0.01} smoothness={3} position={[-0.195, 0, 0]}>
              <meshStandardMaterial
                color="#cbd5e1"
                map={assets.metalMaps.map}
                roughnessMap={assets.metalMaps.roughnessMap}
                roughness={0.64}
                metalness={0.84}
              />
            </RoundedBox>
            <RoundedBox args={[0.036, 0.72, 0.042]} radius={0.01} smoothness={3} position={[0.195, 0, 0]}>
              <meshStandardMaterial
                color="#cbd5e1"
                map={assets.metalMaps.map}
                roughnessMap={assets.metalMaps.roughnessMap}
                roughness={0.64}
                metalness={0.84}
              />
            </RoundedBox>
            <RoundedBox args={[0.42, 0.036, 0.042]} radius={0.01} smoothness={3} position={[0, 0.345, 0]}>
              <meshStandardMaterial
                color="#cbd5e1"
                map={assets.metalMaps.map}
                roughnessMap={assets.metalMaps.roughnessMap}
                roughness={0.64}
                metalness={0.84}
              />
            </RoundedBox>
            <RoundedBox args={[0.42, 0.036, 0.042]} radius={0.01} smoothness={3} position={[0, -0.345, 0]}>
              <meshStandardMaterial
                color="#cbd5e1"
                map={assets.metalMaps.map}
                roughnessMap={assets.metalMaps.roughnessMap}
                roughness={0.64}
                metalness={0.84}
              />
            </RoundedBox>

            {/* Contoured Mesh/Slatted Spine Ribs */}
            {[-0.24, -0.15, -0.06, 0.03, 0.12, 0.21].map((ry) => (
              <RoundedBox key={ry} args={[0.37, 0.056, 0.028]} radius={0.01} smoothness={3} position={[0, ry, 0.008]}>
                <meshStandardMaterial
                  color="#ffffff"
                  map={assets.fabricMaps.map}
                  bumpMap={assets.fabricMaps.bumpMap}
                  bumpScale={0.005}
                  roughnessMap={assets.fabricMaps.roughnessMap}
                  roughness={0.88}
                  metalness={0.12}
                />
              </RoundedBox>
            ))}

            {/* Subtle Cyan Spine Trim & Contoured Headrest */}
            <mesh position={[0, 0.28, 0.024]}>
              <boxGeometry args={[0.24, 0.01, 0.008]} />
              <meshStandardMaterial
                color="#22d3ee"
                emissive="#22d3ee"
                emissiveIntensity={1.15}
                toneMapped={false}
              />
            </mesh>
            <RoundedBox args={[0.25, 0.115, 0.054]} radius={0.024} smoothness={4} position={[0, 0.32, 0.042]}>
              <meshStandardMaterial
                color="#313b52"
                bumpMap={assets.fabricMaps.bumpMap}
                bumpScale={0.005}
                roughnessMap={assets.fabricMaps.roughnessMap}
                roughness={0.88}
                metalness={0.1}
              />
            </RoundedBox>
          </group>
        </group>
      </group>
    </group>
  );
}
