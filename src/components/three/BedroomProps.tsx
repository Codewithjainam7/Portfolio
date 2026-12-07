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

export function BedroomProps() {
  const chairSwivelRef = useRef<THREE.Group>(null);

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

  // Grounded caster base; only the upper seat gently swivels on its cylinder along a continuous smooth curve
  useFrame((_, rawDelta) => {
    const swivel = chairSwivelRef.current;
    if (!swivel) return;
    const delta = Math.min(rawDelta, 0.05);
    const p = scrollStore.smoothProgress;
    const targetSwivel = -0.68 - Math.sin(p * Math.PI * 1.4) * 0.18;
    swivel.rotation.y = THREE.MathUtils.damp(
      swivel.rotation.y,
      targetSwivel,
      4.5,
      delta
    );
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
      <mesh position={[-0.65, 0.006, -0.75]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[6.18, 3.98]} />
        <meshStandardMaterial color="#252c3f" roughness={0.9} metalness={0.08} />
      </mesh>

      {/* ==================== PLATFORM BED & TUFTED BACKLIT HEADBOARD ==================== */}
      <group position={[-2.96, 0, 0.35]}>
        <pointLight
          position={[0.1, 1.55, 0.45]}
          intensity={5.4}
          distance={5.8}
          decay={1.8}
          color="#fde68a"
        />

        {/* Platform Frame */}
        <mesh position={[0, 0.14, 0]}>
          <boxGeometry args={[2.04, 0.16, 1.48]} />
          <meshStandardMaterial color="#181c26" roughness={0.55} metalness={0.25} />
        </mesh>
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

        {/* Upholstered Headboard Backing + 7 Vertical Tufted Channels */}
        <mesh position={[-0.96, 0.62, 0]}>
          <boxGeometry args={[0.09, 0.92, 1.56]} />
          <meshStandardMaterial color="#191e2b" roughness={0.82} metalness={0.1} />
        </mesh>
        {Array.from({ length: 7 }).map((_, cIdx) => {
          const cz = -0.66 + cIdx * 0.22;
          return (
            <mesh key={cIdx} position={[-0.905, 0.64, cz]}>
              <boxGeometry args={[0.04, 0.84, 0.195]} />
              <meshStandardMaterial color="#23293a" roughness={0.85} metalness={0.08} />
            </mesh>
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

        {/* Thick Mattress */}
        <mesh position={[0.03, 0.31, 0]}>
          <boxGeometry args={[1.92, 0.2, 1.38]} />
          <meshStandardMaterial color="#2a3142" roughness={0.88} metalness={0.04} />
        </mesh>

        {/* Layered Folded Duvet & Asymmetric Throw Blanket */}
        <mesh position={[0.28, 0.39, 0]}>
          <boxGeometry args={[1.38, 0.09, 1.42]} />
          <meshStandardMaterial color="#1c2231" roughness={0.9} metalness={0.05} />
        </mesh>
        <mesh position={[-0.36, 0.435, 0]}>
          <boxGeometry args={[0.24, 0.045, 1.42]} />
          <meshStandardMaterial color="#313b52" roughness={0.88} metalness={0.05} />
        </mesh>
        {/* Corner Throw Blanket */}
        <mesh position={[0.64, 0.44, 0.28]} rotation={[0, 0.08, 0]}>
          <boxGeometry args={[0.58, 0.035, 0.88]} />
          <meshStandardMaterial color="#283548" roughness={0.92} metalness={0.04} />
        </mesh>

        {/* 3 Angled Plush Pillows */}
        {[-0.38, 0.38].map((pz) => (
          <mesh key={pz} position={[-0.72, 0.48, pz]} rotation={[0, 0, -0.28]}>
            <boxGeometry args={[0.32, 0.12, 0.56]} />
            <meshStandardMaterial color="#38435d" roughness={0.88} metalness={0.04} />
          </mesh>
        ))}
        <mesh position={[-0.58, 0.5, 0]} rotation={[0, 0.08, -0.35]}>
          <boxGeometry args={[0.24, 0.1, 0.4]} />
          <meshStandardMaterial color="#253047" roughness={0.85} metalness={0.06} />
        </mesh>
      </group>

      {/* ==================== BEDSIDE NIGHTSTAND, LAMP, CLOCK & SKETCHBOOK ==================== */}
      <group position={[-3.7, 0, 1.46]}>
        <mesh position={[0, 0.24, 0]}>
          <boxGeometry args={[0.48, 0.48, 0.5]} />
          <meshStandardMaterial color="#181d28" roughness={0.55} metalness={0.28} />
        </mesh>
        <mesh position={[0.244, 0.32, 0]}>
          <boxGeometry args={[0.01, 0.015, 0.14]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.25} metalness={0.9} />
        </mesh>
        <mesh position={[0.244, 0.14, 0]}>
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

        {/* Closed Notebook + Pen on Nightstand */}
        <mesh position={[-0.08, 0.49, 0.14]} rotation={[0, 0.28, 0]}>
          <boxGeometry args={[0.14, 0.016, 0.19]} />
          <meshStandardMaterial color="#1e293b" roughness={0.75} metalness={0.1} />
        </mesh>
      </group>

      {/* ==================== CORNER VINYL & BOOK CONSOLE (LEFT-FRONT) ==================== */}
      <group position={[-3.68, 0, 2.26]}>
        <mesh position={[0, 0.36, 0]}>
          <boxGeometry args={[0.46, 0.72, 0.72]} />
          <meshStandardMaterial color="#161b26" roughness={0.58} metalness={0.25} />
        </mesh>
        {/* Shelf Recess + Vinyl Sleeves */}
        <mesh position={[0.04, 0.38, 0]}>
          <boxGeometry args={[0.4, 0.28, 0.64]} />
          <meshStandardMaterial color="#0e121a" roughness={0.8} metalness={0.1} />
        </mesh>
        {[-0.22, -0.14, -0.06, 0.02, 0.12, 0.2].map((vz, idx) => (
          <mesh key={idx} position={[0.06, 0.38, vz]}>
            <boxGeometry args={[0.28, 0.24, 0.024]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? "#1e293b" : "#312e81"}
              roughness={0.65}
              metalness={0.15}
            />
          </mesh>
        ))}
        {/* Sleek Minimalist Turntable on Top */}
        <mesh position={[0, 0.74, 0]}>
          <boxGeometry args={[0.34, 0.032, 0.42]} />
          <meshStandardMaterial color="#1d2433" roughness={0.35} metalness={0.72} />
        </mesh>
        <mesh position={[0, 0.762, -0.03]}>
          <cylinderGeometry args={[0.135, 0.135, 0.01, 24]} />
          <meshStandardMaterial color="#0f131d" roughness={0.4} metalness={0.5} />
        </mesh>
      </group>

      {/* ==================== WALL SHELF ABOVE BED (BOOKS, LED CUBE, PLANT) ==================== */}
      <group position={[-3.86, 1.56, 0.35]} rotation={[0, Math.PI / 2, 0]}>
        <mesh>
          <boxGeometry args={[1.38, 0.032, 0.28]} />
          <meshStandardMaterial color="#1e2433" roughness={0.4} metalness={0.6} />
        </mesh>

        {[
          { x: -0.48, h: 0.21, w: 0.04, c: "#1e293b" },
          { x: -0.43, h: 0.18, w: 0.035, c: "#312e81" },
          { x: -0.39, h: 0.22, w: 0.042, c: "#0e7490" },
          { x: -0.34, h: 0.17, w: 0.035, c: "#334155" },
        ].map((book, idx) => (
          <mesh key={idx} position={[book.x, 0.016 + book.h / 2, 0]}>
            <boxGeometry args={[book.w, book.h, 0.16]} />
            <meshStandardMaterial color={book.c} roughness={0.75} metalness={0.1} />
          </mesh>
        ))}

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
            <mesh key={idx} position={[lx, ly, lz]} rotation={[rx, ry, rz]}>
              <coneGeometry args={[0.028, 0.11, 5]} />
              <meshStandardMaterial color="#15803d" roughness={0.65} metalness={0.05} />
            </mesh>
          ))}
        </group>
      </group>

      {/* ==================== SLIM VERTICAL CORNER FLOOR LAMP (BACK-LEFT) ==================== */}
      <group position={[-3.74, 0, -3.4]}>
        <pointLight
          position={[0.18, 1.25, 0.18]}
          intensity={3.0}
          distance={4.2}
          decay={2}
          color="#fcd34d"
        />
        <mesh position={[0, 0.015, 0]}>
          <cylinderGeometry args={[0.13, 0.14, 0.03, 20]} />
          <meshStandardMaterial color="#1a202e" roughness={0.35} metalness={0.85} />
        </mesh>
        <mesh position={[0, 0.86, 0]}>
          <cylinderGeometry args={[0.016, 0.016, 1.68, 12]} />
          <meshStandardMaterial color="#1e2433" roughness={0.35} metalness={0.8} />
        </mesh>
        {/* Warm LED Light Column */}
        <mesh position={[0.012, 0.88, 0.012]}>
          <boxGeometry args={[0.012, 1.56, 0.012]} />
          <meshStandardMaterial
            color="#fef3c7"
            emissive="#fbbf24"
            emissiveIntensity={1.65}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* ==================== WINDOW WITH BLINDS, CURTAINS & SILL (BACK-LEFT WALL) ==================== */}
      <group position={[-2.85, 2.02, -3.72]} rotation={[0, 0, 0]}>
        <pointLight
          position={[0, 0, 0.65]}
          intensity={3.6}
          distance={6.0}
          decay={2}
          color="#60a5fa"
        />
        {/* Window Frame & Sill */}
        <mesh position={[0, 0, -0.02]}>
          <boxGeometry args={[1.48, 1.32, 0.06]} />
          <meshStandardMaterial color="#1b2130" roughness={0.4} metalness={0.7} />
        </mesh>
        <mesh position={[0, -0.68, 0.06]}>
          <boxGeometry args={[1.64, 0.04, 0.18]} />
          <meshStandardMaterial color="#202737" roughness={0.45} metalness={0.5} />
        </mesh>
        {/* Tiny Window Sill Succulents */}
        {[-0.45, 0.48].map((sx) => (
          <group key={sx} position={[sx, -0.63, 0.08]}>
            <mesh>
              <cylinderGeometry args={[0.036, 0.028, 0.06, 12]} />
              <meshStandardMaterial color="#273043" roughness={0.7} />
            </mesh>
            <mesh position={[0, 0.045, 0]}>
              <sphereGeometry args={[0.03, 10, 10]} />
              <meshStandardMaterial color="#166534" roughness={0.7} />
            </mesh>
          </group>
        ))}

        {/* Side Pleated Curtains */}
        {[-0.82, 0.82].map((cx) => (
          <mesh key={cx} position={[cx, -0.06, 0.05]}>
            <boxGeometry args={[0.24, 1.56, 0.07]} />
            <meshStandardMaterial color="#171c28" roughness={0.9} metalness={0.05} />
          </mesh>
        ))}

        {/* Glowing Moonlight Pane + 10 Venetian Blinds */}
        <mesh position={[0, 0, 0.014]}>
          <planeGeometry args={[1.34, 1.2]} />
          <meshStandardMaterial
            color="#1e3a8a"
            emissive="#3b82f6"
            emissiveIntensity={1.15}
            roughness={0.2}
          />
        </mesh>
        {Array.from({ length: 10 }).map((_, bIdx) => {
          const by = -0.5 + bIdx * 0.11;
          return (
            <mesh key={bIdx} position={[0, by, 0.035]} rotation={[0.42, 0, 0]}>
              <boxGeometry args={[1.32, 0.048, 0.008]} />
              <meshStandardMaterial color="#181d2a" roughness={0.55} metalness={0.4} />
            </mesh>
          );
        })}
      </group>

      {/* ==================== TALL POTTED FLOOR PLANT (RIGHT WALL BESIDE TROPHY SHELF) ==================== */}
      <group position={[3.55, 0, 0.46]}>
        <mesh position={[0, 0.18, 0]}>
          <cylinderGeometry args={[0.17, 0.13, 0.36, 20]} />
          <meshStandardMaterial color="#1f2737" roughness={0.62} metalness={0.2} />
        </mesh>
        <mesh position={[0, 0.35, 0]}>
          <cylinderGeometry args={[0.15, 0.15, 0.03, 16]} />
          <meshStandardMaterial color="#141821" roughness={0.95} />
        </mesh>
        {/* Stems & Sculpted Leaves */}
        {[
          { p: [0, 0.62, 0], r: [0.18, 0.2, 0.15], h: 0.56 },
          { p: [-0.08, 0.58, 0.07], r: [-0.35, 0.8, 0.3], h: 0.48 },
          { p: [0.09, 0.6, -0.06], r: [0.38, -0.5, -0.28], h: 0.5 },
          { p: [0.06, 0.72, 0.09], r: [0.42, 0.4, 0.12], h: 0.64 },
          { p: [-0.09, 0.68, -0.08], r: [-0.36, -0.7, 0.25], h: 0.58 },
        ].map((leaf, i) => (
          <group key={i} rotation={leaf.r as [number, number, number]}>
            <mesh position={[0, leaf.h * 0.45, 0]}>
              <cylinderGeometry args={[0.009, 0.014, leaf.h, 8]} />
              <meshStandardMaterial color="#166534" roughness={0.7} />
            </mesh>
            <mesh position={[0, leaf.h * 0.9, 0.04]} rotation={[0.6, 0, 0]}>
              <boxGeometry args={[0.16, 0.008, 0.24]} />
              <meshStandardMaterial color="#15803d" roughness={0.62} metalness={0.05} />
            </mesh>
          </group>
        ))}
      </group>

      {/* ==================== DESIGNER ERGONOMIC STUDIO CHAIR (GROUNDED BASE, SMOOTH SWIVEL) ==================== */}
      <group position={[0.56, 0, -0.96]}>
        {/* Grounded 5-Star Spider Base + Dual-Wheel Casters */}
        <mesh position={[0, 0.065, 0]}>
          <cylinderGeometry args={[0.045, 0.055, 0.055, 16]} />
          <meshStandardMaterial color="#1e2638" roughness={0.28} metalness={0.88} />
        </mesh>
        {[0, 1, 2, 3, 4].map((arm) => {
          const ang = (arm / 5) * Math.PI * 2;
          return (
            <group key={arm} rotation={[0, ang, 0]}>
              <mesh position={[0.165, 0.058, 0]} rotation={[0, 0, -0.08]}>
                <boxGeometry args={[0.31, 0.022, 0.032]} />
                <meshStandardMaterial color="#232c3f" roughness={0.28} metalness={0.86} />
              </mesh>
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
          <mesh position={[0, 0.4, 0]}>
            <boxGeometry args={[0.18, 0.04, 0.2]} />
            <meshStandardMaterial color="#181e2b" roughness={0.35} metalness={0.85} />
          </mesh>
          <mesh position={[0.16, 0.39, 0.04]} rotation={[0, 0, 0.1]}>
            <cylinderGeometry args={[0.005, 0.005, 0.14, 8]} />
            <meshStandardMaterial color="#64748b" roughness={0.3} metalness={0.9} />
          </mesh>

          {/* Waterfall-Edge Seat Cushion + Side Bolsters */}
          <mesh position={[0, 0.445, 0.01]}>
            <boxGeometry args={[0.48, 0.072, 0.46]} />
            <meshStandardMaterial color="#1a202e" roughness={0.76} metalness={0.14} />
          </mesh>
          <mesh position={[0, 0.435, 0.24]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.032, 0.032, 0.47, 12, 1, false, 0, Math.PI]} />
            <meshStandardMaterial color="#1a202e" roughness={0.76} metalness={0.14} />
          </mesh>
          <mesh position={[-0.22, 0.472, 0]} rotation={[0, 0, 0.2]}>
            <boxGeometry args={[0.065, 0.065, 0.43]} />
            <meshStandardMaterial color="#252e42" roughness={0.72} metalness={0.16} />
          </mesh>
          <mesh position={[0.22, 0.472, 0]} rotation={[0, 0, -0.2]}>
            <boxGeometry args={[0.065, 0.065, 0.43]} />
            <meshStandardMaterial color="#252e42" roughness={0.72} metalness={0.16} />
          </mesh>

          {/* T-Shaped Adjustable Armrests */}
          {[-0.275, 0.275].map((ax) => (
            <group key={ax} position={[ax, 0.56, 0.02]}>
              <mesh position={[0, -0.065, 0]}>
                <boxGeometry args={[0.026, 0.14, 0.036]} />
                <meshStandardMaterial color="#20283a" roughness={0.32} metalness={0.85} />
              </mesh>
              <mesh position={[0, 0.018, 0.02]}>
                <boxGeometry args={[0.072, 0.024, 0.25]} />
                <meshStandardMaterial color="#161b26" roughness={0.7} metalness={0.18} />
              </mesh>
            </group>
          ))}

          {/* Aluminum Rear Spine Bracket */}
          <mesh position={[0, 0.54, -0.21]} rotation={[-0.28, 0, 0]}>
            <boxGeometry args={[0.075, 0.28, 0.026]} />
            <meshStandardMaterial color="#2a354b" roughness={0.28} metalness={0.88} />
          </mesh>

          {/* Contoured Ribbed Backrest + Lumbar + Headrest */}
          <group position={[0, 0.84, -0.22]} rotation={[-0.12, 0, 0]}>
            {/* Outer Ergonomic Frame */}
            <mesh position={[-0.195, 0, 0]}>
              <boxGeometry args={[0.034, 0.72, 0.04]} />
              <meshStandardMaterial color="#232c3f" roughness={0.34} metalness={0.82} />
            </mesh>
            <mesh position={[0.195, 0, 0]}>
              <boxGeometry args={[0.034, 0.72, 0.04]} />
              <meshStandardMaterial color="#232c3f" roughness={0.34} metalness={0.82} />
            </mesh>
            <mesh position={[0, 0.345, 0]}>
              <boxGeometry args={[0.42, 0.035, 0.04]} />
              <meshStandardMaterial color="#232c3f" roughness={0.34} metalness={0.82} />
            </mesh>
            <mesh position={[0, -0.345, 0]}>
              <boxGeometry args={[0.42, 0.035, 0.04]} />
              <meshStandardMaterial color="#232c3f" roughness={0.34} metalness={0.82} />
            </mesh>

            {/* Contoured Mesh/Slatted Spine Ribs */}
            {[-0.24, -0.15, -0.06, 0.03, 0.12, 0.21].map((ry) => (
              <mesh key={ry} position={[0, ry, 0.008]}>
                <boxGeometry args={[0.37, 0.055, 0.028]} />
                <meshStandardMaterial color="#181e2c" roughness={0.78} metalness={0.12} />
              </mesh>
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
            <mesh position={[0, 0.32, 0.042]}>
              <boxGeometry args={[0.25, 0.115, 0.052]} />
              <meshStandardMaterial color="#293247" roughness={0.82} metalness={0.1} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}
