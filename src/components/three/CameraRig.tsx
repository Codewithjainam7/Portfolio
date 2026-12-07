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
  // Station 0: Outside the detailed obsidian door
  { progress: 0.0, position: [0.0, 1.52, 5.75], lookAt: [0.0, 1.48, 2.8] },
  { progress: 0.08, position: [0.0, 1.5, 4.35], lookAt: [0.0, 1.46, 2.1] },
  // Entering doorway threshold
  { progress: 0.16, position: [0.0, 1.46, 2.48], lookAt: [0.0, 1.36, -1.6] },
  // Station 1: Main Ultrawide Monitor (Center Desk — Windows 11 OS)
  { progress: 0.25, position: [0.0, 1.33, -0.76], lookAt: [0.0, 1.31, -2.38] },
  // Sweep smoothly toward Right PC Tower
  { progress: 0.36, position: [0.32, 1.26, -1.02], lookAt: [0.78, 1.2, -2.18] },
  // Station 2: Tempered-Glass PC Tower on Right (Zoom into GPU/AIO/Skills LCD)
  { progress: 0.45, position: [0.44, 1.12, -1.38], lookAt: [1.34, 1.09, -1.96] },
  // Glide cleanly across desk toward Left Open Laptop
  { progress: 0.56, position: [-0.22, 1.24, -0.95], lookAt: [-0.62, 1.08, -2.08] },
  // Station 3: Sleek Open Laptop on Left (Zoom straight onto Projects OS Display)
  { progress: 0.66, position: [-0.82, 1.06, -1.24], lookAt: [-1.21, 0.92, -1.89] },
  // Pan right & tilt up toward Backlit Wall Shelf
  { progress: 0.76, position: [0.42, 1.56, -0.88], lookAt: [2.25, 1.76, -1.65] },
  // Station 4: Backlit Trophy Shelf & Experience Plaques (Right Wall)
  { progress: 0.84, position: [1.38, 1.92, -1.35], lookAt: [3.9, 1.96, -1.35] },
  // Pull back into cinematic wide room framing (bed, chair, desk, PC)
  { progress: 0.91, position: [2.15, 2.02, 0.65], lookAt: [0.85, 1.44, -1.45] },
  // Station 5: Wide Bedroom Studio Reveal & Desk Terminal
  { progress: 0.97, position: [2.45, 2.08, 2.42], lookAt: [-0.65, 1.12, -1.35] },
  { progress: 1.0, position: [2.48, 2.1, 2.46], lookAt: [-0.68, 1.12, -1.38] },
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
  const pcBlendRef = useRef(0);
  const laptopBlendRef = useRef(0);

  const scratchRef = useRef({
    pos: new THREE.Vector3(),
    look: new THREE.Vector3(),
    pcPos: new THREE.Vector3(0, 1.31, -0.8),
    pcLook: new THREE.Vector3(0, 1.31, -2.38),
    laptopPos: new THREE.Vector3(-0.88, 1.07, -1.34),
    laptopLook: new THREE.Vector3(-1.21, 0.92, -1.89),
    forward: new THREE.Vector3(),
    right: new THREE.Vector3(),
    up: new THREE.Vector3(0, 1, 0),
  });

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

    pcBlendRef.current = THREE.MathUtils.damp(
      pcBlendRef.current,
      scrollStore.pcModeLocked ? 1 : 0,
      7.5,
      delta
    );
    laptopBlendRef.current = THREE.MathUtils.damp(
      laptopBlendRef.current,
      scrollStore.laptopModeLocked ? 1 : 0,
      7.5,
      delta
    );

    const anyLock = scrollStore.pcModeLocked || scrollStore.laptopModeLocked;
    if (!anyLock) {
      smoothProgressRef.current = THREE.MathUtils.damp(
        smoothProgressRef.current,
        scrollStore.targetProgress,
        4.2,
        delta
      );
    }

    const velMag = anyLock
      ? 0
      : Math.min(Math.abs(scrollStore.velocity), 3.0);
    dampedVelRef.current = THREE.MathUtils.damp(
      dampedVelRef.current,
      velMag,
      5.5,
      delta
    );

    scrollStore.emit(smoothProgressRef.current, dampedVelRef.current);

    const curveU = mapProgressToCurveU(smoothProgressRef.current);
    posCurve.getPoint(curveU, scratch.pos);
    lookCurve.getPoint(curveU, scratch.look);

    scratch.forward.subVectors(scratch.look, scratch.pos).normalize();
    scratch.right.crossVectors(scratch.forward, scratch.up).normalize();

    const aspect = size.width / Math.max(size.height, 1);
    const isPortrait = aspect < 1;

    if (isPortrait && pcBlendRef.current < 0.5 && laptopBlendRef.current < 0.5) {
      const insideRoom = THREE.MathUtils.smoothstep(
        smoothProgressRef.current,
        0.16,
        0.26
      );
      const backoff = insideRoom * (1 - aspect) * 0.55;
      scratch.pos.addScaledVector(scratch.forward, -backoff);
    }

    const lockAmount = Math.max(pcBlendRef.current, laptopBlendRef.current);
    const idleFactor =
      (1 - lockAmount) * (1 - Math.min(dampedVelRef.current / 2.4, 0.65));
    swayXRef.current = THREE.MathUtils.damp(
      swayXRef.current,
      scrollStore.pointerX * 0.045 * idleFactor,
      3.8,
      delta
    );
    swayYRef.current = THREE.MathUtils.damp(
      swayYRef.current,
      scrollStore.pointerY * 0.028 * idleFactor,
      3.8,
      delta
    );

    scratch.pos.addScaledVector(scratch.right, swayXRef.current * 0.55);
    scratch.pos.y += swayYRef.current * 0.45;
    scratch.look.addScaledVector(scratch.right, swayXRef.current);
    scratch.look.y += swayYRef.current * 0.75;

    if (pcBlendRef.current > 0.001) {
      const pcZ = isPortrait ? -0.46 : -0.8;
      scratch.pcPos.set(0, 1.31, pcZ);
      scratch.pos.lerp(scratch.pcPos, pcBlendRef.current);
      scratch.look.lerp(scratch.pcLook, pcBlendRef.current);
    }

    if (laptopBlendRef.current > 0.001) {
      scratch.pos.lerp(scratch.laptopPos, laptopBlendRef.current);
      scratch.look.lerp(scratch.laptopLook, laptopBlendRef.current);
    }

    camera.position.copy(scratch.pos);
    camera.lookAt(scratch.look);

    if (camera instanceof THREE.PerspectiveCamera) {
      const wideShotWeight = THREE.MathUtils.smoothstep(
        smoothProgressRef.current,
        0.88,
        0.97
      );
      const baseFov =
        (aspect < 1.38
          ? THREE.MathUtils.clamp(45 + (1.38 - aspect) * 20, 45, 64)
          : 45) +
        wideShotWeight * 10;
      const targetBase = THREE.MathUtils.lerp(
        baseFov,
        isPortrait ? 58 : 45,
        lockAmount
      );
      const velocityBoost = Math.min(dampedVelRef.current * 1.4, 4.0);
      const targetFov = targetBase + velocityBoost;
      if (Math.abs(camera.fov - targetFov) > 0.02) {
        camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 7, delta);
        camera.updateProjectionMatrix();
      }
    }
  });

  return null;
}
