"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { scrollStore } from "@/lib/scrollState";

interface KeyframeNode {
  progress: number;
  position: [number, number, number];
  lookAt: [number, number, number];
}

const RAIL_KEYFRAMES: KeyframeNode[] = [
  // Station 0: Outside the closed obsidian door
  { progress: 0.0, position: [0.0, 1.52, 5.75], lookAt: [0.0, 1.48, 2.8] },
  { progress: 0.08, position: [0.0, 1.5, 4.35], lookAt: [0.0, 1.46, 2.1] },
  // Passing through doorway threshold
  { progress: 0.16, position: [0.06, 1.48, 2.55], lookAt: [0.18, 1.38, -1.5] },
  // Station 1: Main Ultrawide Monitor (Intro — frame monitor right of left HUD)
  { progress: 0.25, position: [0.14, 1.36, -0.68], lookAt: [-0.08, 1.26, -2.42] },
  // Transition left toward PC rig
  { progress: 0.36, position: [-0.24, 1.35, -0.66], lookAt: [-0.58, 1.32, -2.45] },
  // Station 2: Glass PC Tower & Neon Pegboard (Skills — frame rig left of right HUD)
  { progress: 0.45, position: [-0.52, 1.35, -0.66], lookAt: [-0.98, 1.36, -2.55] },
  // Transition right across desk
  { progress: 0.56, position: [0.06, 1.32, -0.58], lookAt: [0.35, 1.22, -2.25] },
  // Station 3: Secondary Screen & Desk Hologram (Projects — frame holo right of left HUD)
  { progress: 0.66, position: [0.58, 1.28, -0.48], lookAt: [0.96, 1.16, -2.02] },
  // Pan right & tilt up toward trophy wall
  { progress: 0.77, position: [0.96, 1.48, -0.68], lookAt: [2.45, 1.66, -1.9] },
  // Station 4: Backlit Trophy Shelf (Experience — frame shelf upper-right of bottom-left HUD)
  { progress: 0.84, position: [1.14, 1.62, -0.84], lookAt: [3.75, 1.88, -2.05] },
  // Pull back into cinematic wide room framing
  { progress: 0.91, position: [0.85, 1.78, 0.75], lookAt: [1.15, 1.46, -1.9] },
  // Station 5: Wide Room Shot & Glowing Desk Terminal (Contact)
  { progress: 0.97, position: [0.34, 1.9, 2.15], lookAt: [0.14, 1.24, -2.1] },
  { progress: 1.0, position: [0.3, 1.92, 2.25], lookAt: [0.12, 1.24, -2.12] },
];

function mapProgressToCurveU(progress: number): number {
  const clamped = Math.max(0, Math.min(1, progress));
  const lastIdx = RAIL_KEYFRAMES.length - 1;
  for (let i = 0; i < lastIdx; i++) {
    const a = RAIL_KEYFRAMES[i];
    const b = RAIL_KEYFRAMES[i + 1];
    if (clamped >= a.progress && clamped <= b.progress) {
      const span = Math.max(0.0001, b.progress - a.progress);
      const localT = (clamped - a.progress) / span;
      return (i + localT) / lastIdx;
    }
  }
  return 1;
}

export function CameraRig() {
  const { posCurve, lookCurve } = useMemo(() => {
    const posPoints = RAIL_KEYFRAMES.map((k) => new THREE.Vector3(...k.position));
    const lookPoints = RAIL_KEYFRAMES.map((k) => new THREE.Vector3(...k.lookAt));
    return {
      posCurve: new THREE.CatmullRomCurve3(posPoints, false, "centripetal", 0.5),
      lookCurve: new THREE.CatmullRomCurve3(lookPoints, false, "centripetal", 0.5),
    };
  }, []);

  const smoothProgressRef = useRef(scrollStore.smoothProgress);
  const dampedVelRef = useRef(0);
  const swayXRef = useRef(0);
  const swayYRef = useRef(0);

  const scratchRef = useRef({
    pos: new THREE.Vector3(),
    look: new THREE.Vector3(),
    forward: new THREE.Vector3(),
    right: new THREE.Vector3(),
    up: new THREE.Vector3(0, 1, 0),
  });

  // Track subtle cursor position for idle parallax sway
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
      scrollStore.pointerX = nx;
      scrollStore.pointerY = -ny;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, []);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const { camera, size } = state;
    const scratch = scratchRef.current;

    // Frame-rate independent damping of normalized scroll progress
    smoothProgressRef.current = THREE.MathUtils.damp(
      smoothProgressRef.current,
      scrollStore.targetProgress,
      5.2,
      delta
    );

    const velMag = Math.min(Math.abs(scrollStore.velocity), 3.0);
    dampedVelRef.current = THREE.MathUtils.damp(
      dampedVelRef.current,
      velMag,
      6.5,
      delta
    );

    scrollStore.emit(smoothProgressRef.current, dampedVelRef.current);

    const curveU = mapProgressToCurveU(smoothProgressRef.current);
    posCurve.getPoint(curveU, scratch.pos);
    lookCurve.getPoint(curveU, scratch.look);

    // Compute camera basis for idle head sway & portrait backoff
    scratch.forward.subVectors(scratch.look, scratch.pos).normalize();
    scratch.right.crossVectors(scratch.forward, scratch.up).normalize();

    const aspect = size.width / Math.max(size.height, 1);
    const isPortrait = aspect < 1;

    // Gentle portrait backoff once clear of doorway so wide hardware stays framed
    if (isPortrait) {
      const insideRoom = THREE.MathUtils.smoothstep(
        smoothProgressRef.current,
        0.16,
        0.26
      );
      const backoff = insideRoom * (1 - aspect) * 0.78;
      scratch.pos.addScaledVector(scratch.forward, -backoff);
    }

    // Subtle idle head sway dampened while actively scrolling fast
    const idleFactor = 1 - Math.min(dampedVelRef.current / 2.4, 0.65);
    swayXRef.current = THREE.MathUtils.damp(
      swayXRef.current,
      scrollStore.pointerX * 0.065 * idleFactor,
      3.8,
      delta
    );
    swayYRef.current = THREE.MathUtils.damp(
      swayYRef.current,
      scrollStore.pointerY * 0.042 * idleFactor,
      3.8,
      delta
    );

    scratch.pos.addScaledVector(scratch.right, swayXRef.current * 0.65);
    scratch.pos.y += swayYRef.current * 0.55;
    scratch.look.addScaledVector(scratch.right, swayXRef.current * 1.15);
    scratch.look.y += swayYRef.current * 0.9;

    camera.position.copy(scratch.pos);
    camera.lookAt(scratch.look);

    // Scroll-velocity FOV juice (+2 to +4 deg under vigorous scroll) + responsive FOV scaling
    if (camera instanceof THREE.PerspectiveCamera) {
      const baseFov =
        aspect < 1.45
          ? THREE.MathUtils.clamp(45 + (1.45 - aspect) * 20, 45, 64)
          : 45;
      const velocityBoost = Math.min(dampedVelRef.current * 1.45, 4.0);
      const targetFov = baseFov + velocityBoost;
      if (Math.abs(camera.fov - targetFov) > 0.02) {
        camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 7, delta);
        camera.updateProjectionMatrix();
      }
    }
  });

  return null;
}
