"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { scrollStore } from "@/lib/scrollState";

function createWovenRugTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#171b27";
    ctx.fillRect(0, 0, 512, 512);

    // Subtle woven fabric cross-threads
    for (let y = 0; y < 512; y += 8) {
      ctx.fillStyle = y % 16 === 0 ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.12)";
      ctx.fillRect(0, y, 512, 3);
    }
    for (let x = 0; x < 512; x += 8) {
      ctx.fillStyle = x % 16 === 0 ? "rgba(148,163,184,0.03)" : "rgba(0,0,0,0.08)";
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

export function BedroomProps() {
  const chairRef = useRef<THREE.Group>(null);

  const assets = useMemo(() => {
    const rugTex = createWovenRugTexture();
    const clockTex = createNightstandClockTexture();
    return { rugTex, clockTex };
  }, []);

  useEffect(() => {
    return () => {
      assets.rugTex.dispose();
      assets.clockTex.dispose();
    };
  }, [assets]);

  // Smoothly slide ergonomic chair aside during Station 1 / 2 closeups so nothing ever blocks desk/laptop
  useFrame((_, rawDelta) => {
    const chair = chairRef.current;
    if (!chair) return;
    const delta = Math.min(rawDelta, 0.05);
    const p = scrollStore.smoothProgress;

    let targetX = 0.38;
    let targetZ = -1.04;
    let targetRotY = -0.62;

    if (scrollStore.pcModeLocked || (p >= 0.14 && p <= 0.36)) {
      targetX = 0.72;
      targetZ = -0.96;
      targetRotY = -0.82;
    } else if (p > 0.36 && p <= 0.56) {
      targetX = -0.25;
      targetZ = -1.16;
      targetRotY = 0.45;
    }

    chair.position.x = THREE.MathUtils.damp(chair.position.x, targetX, 5.0, delta);
    chair.position.z = THREE.MathUtils.damp(chair.position.z, targetZ, 5.0, delta);
    chair.rotation.y = THREE.MathUtils.damp(chair.rotation.y, targetRotY, 5.0, delta);
  });

  return (
    <group>
      {/* ==================== TEXTURED WOVEN AREA RUG ==================== */}
      <mesh position={[-0.65, 0.008, -0.75]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[6.1, 3.9]} />
        <meshStandardMaterial
          map={assets.rugTex}
          roughness={0.94}
          metalness={0.04}
        />
      </mesh>
      {/* Subtle Rug Trim Border */}
      <mesh position={[-0.65, 0.006, -0.75]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[6.18, 3.98]} />
        <meshStandardMaterial color="#252c3f" roughness={0.9} metalness={0.08} />
      </mesh>

      {/* ==================== PLATFORM BED & BACKLIT HEADBOARD (LEFT ROOM) ==================== */}
      <group position={[-2.96, 0, 0.35]}>
        {/* Warm ambient fill over bed & nightstand */}
        <pointLight
          position={[0.1, 1.55, 0.45]}
          intensity={5.4}
          distance={5.8}
          decay={1.8}
          color="#fde68a"
        />

        {/* Low-profile Matte-Black / Dark-Wood Platform Frame */}
        <mesh position={[0, 0.14, 0]}>
          <boxGeometry args={[2.04, 0.16, 1.48]} />
          <meshStandardMaterial color="#181c26" roughness={0.55} metalness={0.25} />
        </mesh>
        {/* Recessed Bed Feet */}
        {[
          [-0.86, 0.03, -0.62],
          [0.86, 0.03, -0.62],
          [-0.86, 0.03, 0.62],
          [0.86, 0.03, 0.62],
        ].map(([fx, fy, fz], idx) => (
          <mesh key={idx} position={[fx, fy, fz]}>
            <cylinderGeometry args={[0.04, 0.04, 0.06, 12]} />
            <meshStandardMaterial color="#0e121b" roughness={0.4} metalness={0.7} />
          </mesh>
        ))}

        {/* Upholstered Padded Headboard against Left Wall (-X) */}
        <mesh position={[-0.96, 0.62, 0]}>
          <boxGeometry args={[0.11, 0.92, 1.54]} />
          <meshStandardMaterial color="#1d2230" roughness={0.82} metalness={0.12} />
        </mesh>
        {/* Warm-White Indirect LED Strip Behind Headboard */}
        <mesh position={[-1.02, 0.86, 0]}>
          <boxGeometry args={[0.02, 0.035, 1.44]} />
          <meshStandardMaterial
            color="#fef3c7"
            emissive="#fbbf24"
            emissiveIntensity={1.6}
            toneMapped={false}
          />
        </mesh>

        {/* Thick Mattress */}
        <mesh position={[0.03, 0.31, 0]}>
          <boxGeometry args={[1.92, 0.2, 1.38]} />
          <meshStandardMaterial color="#2a3142" roughness={0.88} metalness={0.04} />
        </mesh>

        {/* Layered Folded Duvet / Blanket */}
        <mesh position={[0.28, 0.39, 0]}>
          <boxGeometry args={[1.38, 0.09, 1.42]} />
          <meshStandardMaterial color="#1c2231" roughness={0.9} metalness={0.05} />
        </mesh>
        {/* Folded Top Cuff */}
        <mesh position={[-0.36, 0.435, 0]}>
          <boxGeometry args={[0.24, 0.045, 1.42]} />
          <meshStandardMaterial color="#313b52" roughness={0.88} metalness={0.05} />
        </mesh>

        {/* 3 Angled Plush Pillows */}
        {[-0.38, 0.38].map((pz) => (
          <mesh
            key={pz}
            position={[-0.72, 0.48, pz]}
            rotation={[0, 0, -0.28]}
          >
            <boxGeometry args={[0.32, 0.12, 0.56]} />
            <meshStandardMaterial color="#38435d" roughness={0.88} metalness={0.04} />
          </mesh>
        ))}
        <mesh position={[-0.58, 0.5, 0]} rotation={[0, 0.08, -0.35]}>
          <boxGeometry args={[0.24, 0.1, 0.4]} />
          <meshStandardMaterial color="#253047" roughness={0.85} metalness={0.06} />
        </mesh>
      </group>

      {/* ==================== BEDSIDE NIGHTSTAND, WARM LAMP & CLOCK ==================== */}
      <group position={[-3.7, 0, 1.46]}>
        {/* Cabinet Body */}
        <mesh position={[0, 0.24, 0]}>
          <boxGeometry args={[0.48, 0.48, 0.5]} />
          <meshStandardMaterial color="#181d28" roughness={0.55} metalness={0.28} />
        </mesh>
        {/* Drawer Seam & Metallic Pull */}
        <mesh position={[0.244, 0.32, 0]}>
          <boxGeometry args={[0.01, 0.015, 0.14]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.25} metalness={0.9} />
        </mesh>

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
          {/* Glowing Lamp Shade */}
          <mesh position={[0, 0.21, 0]}>
            <cylinderGeometry args={[0.085, 0.115, 0.15, 24]} />
            <meshStandardMaterial
              color="#fef3c7"
              emissive="#f59e0b"
              emissiveIntensity={1.5}
              roughness={0.6}
              toneMapped={false}
            />
          </mesh>
        </group>

        {/* Small Digital Desk Clock / Phone */}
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
      </group>

      {/* ==================== WALL SHELF ABOVE BED (BOOKS, LED CUBE, PLANT) ==================== */}
      <group position={[-3.86, 1.56, 0.35]} rotation={[0, Math.PI / 2, 0]}>
        {/* Floating Shelf */}
        <mesh>
          <boxGeometry args={[1.38, 0.032, 0.28]} />
          <meshStandardMaterial color="#1e2433" roughness={0.4} metalness={0.6} />
        </mesh>

        {/* Miniature Books */}
        {[
          { x: -0.48, h: 0.21, w: 0.04, c: "#1e293b" },
          { x: -0.43, h: 0.18, w: 0.035, c: "#312e81" },
          { x: -0.39, h: 0.22, w: 0.042, c: "#0e7490" },
          { x: -0.34, h: 0.17, w: 0.035, c: "#334155" },
        ].map((book, idx) => (
          <mesh
            key={idx}
            position={[book.x, 0.016 + book.h / 2, 0]}
          >
            <boxGeometry args={[book.w, book.h, 0.16]} />
            <meshStandardMaterial color={book.c} roughness={0.75} metalness={0.1} />
          </mesh>
        ))}

        {/* Glowing LED Cube Figurine */}
        <mesh position={[0.02, 0.085, 0]} rotation={[0.2, 0.45, 0.15]}>
          <boxGeometry args={[0.1, 0.1, 0.1]} />
          <meshStandardMaterial
            color="#67e8f9"
            emissive="#22d3ee"
            emissiveIntensity={1.4}
            roughness={0.2}
            toneMapped={false}
          />
        </mesh>

        {/* Potted Indoor Plant */}
        <group position={[0.46, 0.016, 0]}>
          <mesh position={[0, 0.055, 0]}>
            <cylinderGeometry args={[0.065, 0.05, 0.11, 16]} />
            <meshStandardMaterial color="#273043" roughness={0.7} metalness={0.15} />
          </mesh>
          {[
            [0, 0.15, 0, 0.25, 0.1, 0.2],
            [-0.04, 0.14, 0.02, -0.3, 0.8, 0.4],
            [0.04, 0.14, -0.02, 0.35, -0.6, -0.35],
            [0.01, 0.16, 0.04, 0.45, 0.2, 0.1],
            [-0.03, 0.16, -0.03, -0.4, -0.3, 0.3],
          ].map(([lx, ly, lz, rx, ry, rz], idx) => (
            <mesh
              key={idx}
              position={[lx, ly, lz]}
              rotation={[rx, ry, rz]}
            >
              <coneGeometry args={[0.028, 0.11, 5]} />
              <meshStandardMaterial color="#15803d" roughness={0.65} metalness={0.05} />
            </mesh>
          ))}
        </group>
      </group>

      {/* ==================== WINDOW WITH BLINDS (BACK-LEFT WALL) ==================== */}
      <group position={[-2.85, 2.02, -3.72]} rotation={[0, 0, 0]}>
        {/* Cool moonlight/city-glow point light spilling inward */}
        <pointLight
          position={[0, 0, 0.65]}
          intensity={3.5}
          distance={6.0}
          decay={2}
          color="#60a5fa"
        />

        {/* Window Recess Frame */}
        <mesh position={[0, 0, -0.02]}>
          <boxGeometry args={[1.46, 1.32, 0.06]} />
          <meshStandardMaterial color="#1b2130" roughness={0.4} metalness={0.7} />
        </mesh>
        {/* Glowing Cool Moonlight Pane */}
        <mesh position={[0, 0, 0.014]}>
          <planeGeometry args={[1.34, 1.2]} />
          <meshStandardMaterial
            color="#1e3a8a"
            emissive="#3b82f6"
            emissiveIntensity={1.15}
            roughness={0.2}
          />
        </mesh>
        {/* 10 Horizontal Venetian Blinds casting moonlight streaks */}
        {Array.from({ length: 10 }).map((_, bIdx) => {
          const by = -0.5 + bIdx * 0.11;
          return (
            <mesh
              key={bIdx}
              position={[0, by, 0.035]}
              rotation={[0.42, 0, 0]}
            >
              <boxGeometry args={[1.32, 0.048, 0.008]} />
              <meshStandardMaterial color="#181d2a" roughness={0.55} metalness={0.4} />
            </mesh>
          );
        })}
      </group>

      {/* ==================== ERGONOMIC GAMING CHAIR ==================== */}
      <group ref={chairRef} position={[0.38, 0, -1.04]} rotation={[0, -0.62, 0]}>
        {/* 5-Star Caster Base */}
        <mesh position={[0, 0.06, 0]}>
          <cylinderGeometry args={[0.045, 0.05, 0.05, 14]} />
          <meshStandardMaterial color="#1e2638" roughness={0.3} metalness={0.88} />
        </mesh>
        {[0, 1, 2, 3, 4].map((arm) => {
          const ang = (arm / 5) * Math.PI * 2;
          return (
            <group key={arm} rotation={[0, ang, 0]}>
              <mesh position={[0.16, 0.055, 0]} rotation={[0, 0, -0.06]}>
                <boxGeometry args={[0.3, 0.024, 0.034]} />
                <meshStandardMaterial color="#20283a" roughness={0.32} metalness={0.85} />
              </mesh>
              <mesh position={[0.29, 0.025, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.024, 0.024, 0.022, 12]} />
                <meshStandardMaterial color="#0f131d" roughness={0.7} metalness={0.2} />
              </mesh>
            </group>
          );
        })}

        {/* Gas-Lift Cylinder */}
        <mesh position={[0, 0.24, 0]}>
          <cylinderGeometry args={[0.026, 0.032, 0.34, 14]} />
          <meshStandardMaterial color="#334155" roughness={0.25} metalness={0.9} />
        </mesh>

        {/* Contoured Seat Cushion + Side Bolsters */}
        <mesh position={[0, 0.43, 0]}>
          <boxGeometry args={[0.48, 0.075, 0.46]} />
          <meshStandardMaterial color="#181d2b" roughness={0.78} metalness={0.14} />
        </mesh>
        <mesh position={[-0.22, 0.46, 0]} rotation={[0, 0, 0.18]}>
          <boxGeometry args={[0.07, 0.07, 0.44]} />
          <meshStandardMaterial color="#232b3e" roughness={0.75} metalness={0.16} />
        </mesh>
        <mesh position={[0.22, 0.46, 0]} rotation={[0, 0, -0.18]}>
          <boxGeometry args={[0.07, 0.07, 0.44]} />
          <meshStandardMaterial color="#232b3e" roughness={0.75} metalness={0.16} />
        </mesh>

        {/* Dual Armrests */}
        {[-0.27, 0.27].map((ax) => (
          <group key={ax} position={[ax, 0.55, 0.02]}>
            <mesh position={[0, -0.06, 0]}>
              <boxGeometry args={[0.03, 0.14, 0.04]} />
              <meshStandardMaterial color="#1f2737" roughness={0.35} metalness={0.8} />
            </mesh>
            <mesh position={[0, 0.02, 0.02]}>
              <boxGeometry args={[0.065, 0.026, 0.24]} />
              <meshStandardMaterial color="#161b26" roughness={0.75} metalness={0.15} />
            </mesh>
          </group>
        ))}

        {/* Contoured Backrest + Side Bolsters + Headrest Pillow */}
        <group position={[0, 0.82, -0.21]} rotation={[-0.12, 0, 0]}>
          <mesh>
            <boxGeometry args={[0.42, 0.72, 0.065]} />
            <meshStandardMaterial color="#181d2b" roughness={0.78} metalness={0.14} />
          </mesh>
          {/* Side Bolsters */}
          <mesh position={[-0.2, 0, 0.03]} rotation={[0, 0.25, 0]}>
            <boxGeometry args={[0.07, 0.66, 0.06]} />
            <meshStandardMaterial color="#22293b" roughness={0.74} metalness={0.16} />
          </mesh>
          <mesh position={[0.2, 0, 0.03]} rotation={[0, -0.25, 0]}>
            <boxGeometry args={[0.07, 0.66, 0.06]} />
            <meshStandardMaterial color="#22293b" roughness={0.74} metalness={0.16} />
          </mesh>
          {/* Cyan Accent Strip */}
          <mesh position={[0, 0.22, 0.036]}>
            <boxGeometry args={[0.24, 0.012, 0.008]} />
            <meshStandardMaterial
              color="#22d3ee"
              emissive="#22d3ee"
              emissiveIntensity={1.2}
              toneMapped={false}
            />
          </mesh>
          {/* Headrest Pillow */}
          <mesh position={[0, 0.29, 0.045]}>
            <boxGeometry args={[0.24, 0.12, 0.055]} />
            <meshStandardMaterial color="#2c354c" roughness={0.85} metalness={0.08} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
