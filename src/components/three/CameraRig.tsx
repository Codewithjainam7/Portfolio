"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { roomControlStore } from "@/lib/roomControlStore";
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
  { progress: 0.25, position: [0.0, 1.34, -0.74], lookAt: [0.0, 1.32, -2.38] },
  // Sweep smoothly toward Right PC Tower
  { progress: 0.36, position: [0.32, 1.26, -1.0], lookAt: [0.78, 1.2, -2.18] },
  // Station 2: Tempered-Glass PC Tower on Right (Clear view of GPU/AIO & Skills LCD)
  { progress: 0.45, position: [0.42, 1.09, -1.36], lookAt: [1.34, 1.03, -1.96] },
  // Glide cleanly across desk toward Left Open Laptop
  { progress: 0.56, position: [-0.22, 1.24, -0.95], lookAt: [-0.62, 1.08, -2.08] },
  // Station 3: Sleek Open Laptop on Left (Zoom straight onto Projects OS Display)
  { progress: 0.66, position: [-0.82, 1.06, -1.24], lookAt: [-1.21, 0.92, -1.89] },
  // Pan right & tilt up toward Backlit Wall Shelf
  { progress: 0.76, position: [0.42, 1.56, -0.88], lookAt: [2.25, 1.76, -1.65] },
  // Station 4: Backlit Trophy Shelf & Experience Plaques (Right Wall)
  { progress: 0.84, position: [1.38, 1.92, -1.35], lookAt: [3.9, 1.96, -1.35] },
  // Smooth cinematic turn from right wall toward room overview
  { progress: 0.91, position: [2.05, 1.98, 0.35], lookAt: [0.75, 1.38, -1.45] },
  // Station 5: Wide Bedroom Studio Reveal (in front of door leaf so nightstand & bed are clear)
  { progress: 0.97, position: [2.35, 2.04, 1.46], lookAt: [-0.85, 1.12, -1.42] },
  { progress: 1.0, position: [2.38, 2.05, 1.48], lookAt: [-0.88, 1.12, -1.44] },
];

/**
 * Fritsch-Carlson monotone cubic Hermite spline mapping scroll progress [0..1]
 * to CatmullRomCurve3 parameter u [0..1] with C1 velocity continuity across stations.
 */
function buildMonotoneMapper(nodes: KeyframeNode[]) {
  const n = nodes.length;
  const xs = nodes.map((k) => k.progress);
  const ys = nodes.map((_, i) => i / (n - 1));
  const dx: number[] = [];
  const dy: number[] = [];
  const secants: number[] = [];

  for (let i = 0; i < n - 1; i++) {
    const dxi = xs[i + 1] - xs[i];
    const dyi = ys[i + 1] - ys[i];
    dx.push(dxi);
    dy.push(dyi);
    secants.push(dyi / Math.max(dxi, 1e-5));
  }

  const tangents = new Array<number>(n).fill(0);
  tangents[0] = secants[0];
  tangents[n - 1] = secants[n - 2];

  for (let i = 1; i < n - 1; i++) {
    if (secants[i - 1] * secants[i] <= 0) {
      tangents[i] = 0;
    } else {
      tangents[i] = (secants[i - 1] + secants[i]) * 0.5;
    }
  }

  // Enforce monotonicity limits
  for (let i = 0; i < n - 1; i++) {
    if (Math.abs(secants[i]) < 1e-6) {
      tangents[i] = 0;
      tangents[i + 1] = 0;
    } else {
      const a = tangents[i] / secants[i];
      const b = tangents[i + 1] / secants[i];
      const hypot = Math.hypot(a, b);
      if (hypot > 3) {
        const scale = 3 / hypot;
        tangents[i] = scale * a * secants[i];
        tangents[i + 1] = scale * b * secants[i];
      }
    }
  }

  return (progress: number): number => {
    const x = Math.max(0, Math.min(1, progress));
    for (let i = 0; i < n - 1; i++) {
      if (x >= xs[i] && x <= xs[i + 1]) {
        const h = dx[i];
        const t = (x - xs[i]) / Math.max(h, 1e-5);
        const t2 = t * t;
        const t3 = t2 * t;
        const h00 = 2 * t3 - 3 * t2 + 1;
        const h10 = t3 - 2 * t2 + t;
        const h01 = -2 * t3 + 3 * t2;
        const h11 = t3 - t2;
        return Math.max(
          0,
          Math.min(
            1,
            h00 * ys[i] +
              h10 * h * tangents[i] +
              h01 * ys[i + 1] +
              h11 * h * tangents[i + 1]
          )
        );
      }
    }
    return 1;
  };
}

export function CameraRig() {
  const { posCurve, lookCurve, mapProgress } = useMemo(() => {
    const posPoints = RAIL_KEYFRAMES.map((k) => new THREE.Vector3(...k.position));
    const lookPoints = RAIL_KEYFRAMES.map((k) => new THREE.Vector3(...k.lookAt));
    return {
      posCurve: new THREE.CatmullRomCurve3(posPoints, false, "centripetal", 0.5),
      lookCurve: new THREE.CatmullRomCurve3(lookPoints, false, "centripetal", 0.5),
      mapProgress: buildMonotoneMapper(RAIL_KEYFRAMES),
    };
  }, []);

  const smoothProgressRef = useRef(scrollStore.smoothProgress);
  const dampedVelRef = useRef(0);
  const signedVelRef = useRef(0);
  const rollRef = useRef(0);
  const swayXRef = useRef(0);
  const swayYRef = useRef(0);
  const pcBlendRef = useRef(0);
  const rigBlendRef = useRef(0);
  const laptopBlendRef = useRef(0);
  const glassBlendRef = useRef(0);
  const initializedRef = useRef(false);

  const scratchRef = useRef({
    targetPos: new THREE.Vector3(),
    targetLook: new THREE.Vector3(),
    dampedPos: new THREE.Vector3(0, 1.52, 5.75),
    dampedLook: new THREE.Vector3(0, 1.48, 2.8),
    pcPos: new THREE.Vector3(0, 1.32, -0.8),
    pcLook: new THREE.Vector3(0, 1.32, -2.38),
    rigPos: new THREE.Vector3(0.715, 0.96, -1.615),
    rigLook: new THREE.Vector3(1.268, 0.935, -1.89),
    laptopPos: new THREE.Vector3(-0.88, 1.07, -1.34),
    laptopLook: new THREE.Vector3(-1.21, 0.92, -1.89),
    glassPos: new THREE.Vector3(1.66, 1.94, -1.35),
    glassLook: new THREE.Vector3(3.88, 1.96, -1.35),
    zoomTmpPos: new THREE.Vector3(),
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
      7.0,
      delta
    );
    rigBlendRef.current = THREE.MathUtils.damp(
      rigBlendRef.current,
      scrollStore.rigModeLocked ? 1 : 0,
      7.0,
      delta
    );
    laptopBlendRef.current = THREE.MathUtils.damp(
      laptopBlendRef.current,
      scrollStore.laptopModeLocked ? 1 : 0,
      7.0,
      delta
    );
    glassBlendRef.current = THREE.MathUtils.damp(
      glassBlendRef.current,
      scrollStore.glassModeLocked ? 1 : 0,
      7.0,
      delta
    );

    const isNarrowScreen = size.width < 768;

    const anyLock =
      scrollStore.pcModeLocked ||
      scrollStore.rigModeLocked ||
      scrollStore.laptopModeLocked ||
      scrollStore.glassModeLocked;
    if (!anyLock) {
      smoothProgressRef.current = THREE.MathUtils.damp(
        smoothProgressRef.current,
        scrollStore.targetProgress,
        isNarrowScreen ? 10.5 : 3.8,
        delta
      );
    }

    const velMag = anyLock
      ? 0
      : Math.min(Math.abs(scrollStore.velocity), 3.0);
    dampedVelRef.current = THREE.MathUtils.damp(
      dampedVelRef.current,
      velMag,
      5.0,
      delta
    );
    const signedVelTarget = anyLock
      ? 0
      : THREE.MathUtils.clamp(scrollStore.signedVelocity, -3.5, 3.5);
    signedVelRef.current = THREE.MathUtils.damp(
      signedVelRef.current,
      signedVelTarget,
      5.0,
      delta
    );

    scrollStore.emit(smoothProgressRef.current, dampedVelRef.current);

    const curveU = mapProgress(smoothProgressRef.current);
    posCurve.getPoint(curveU, scratch.targetPos);
    lookCurve.getPoint(curveU, scratch.targetLook);

    scratch.forward.subVectors(scratch.targetLook, scratch.targetPos).normalize();
    scratch.right.crossVectors(scratch.forward, scratch.up).normalize();

    const aspect = size.width / Math.max(size.height, 1);
    const isPortrait = aspect < 1;

    if (
      isPortrait &&
      pcBlendRef.current < 0.5 &&
      rigBlendRef.current < 0.5 &&
      laptopBlendRef.current < 0.5 &&
      glassBlendRef.current < 0.5
    ) {
      const insideRoom = THREE.MathUtils.smoothstep(
        smoothProgressRef.current,
        0.16,
        0.24
      );
      const wideRoom = THREE.MathUtils.smoothstep(
        smoothProgressRef.current,
        0.9,
        0.97
      );
      // Narrow portrait phones need extra camera pullback inside stations 1-4 so wide displays fit horizontally
      const portraitSpan = THREE.MathUtils.clamp(0.95 - aspect, 0, 0.58);
      const stationBackoff =
        0.25 + insideRoom * 1.65 * (1 - wideRoom * 0.72);
      const backoff = portraitSpan * stationBackoff;
      scratch.targetPos.addScaledVector(scratch.forward, -backoff);
      scratch.targetPos.y += portraitSpan * insideRoom * 0.16;
    }

    const lockAmount = Math.max(
      pcBlendRef.current,
      rigBlendRef.current,
      laptopBlendRef.current,
      glassBlendRef.current
    );
    const idleFactor =
      (1 - lockAmount) * (1 - Math.min(dampedVelRef.current / 2.4, 0.65));
    const t = state.clock.elapsedTime;
    const idleBreathY = Math.sin(t * 0.85) * 0.0032 * idleFactor;
    const idleBreathX = Math.cos(t * 0.62) * 0.0022 * idleFactor;
    swayXRef.current = THREE.MathUtils.damp(
      swayXRef.current,
      scrollStore.pointerX * 0.042 * idleFactor + idleBreathX,
      3.4,
      delta
    );
    swayYRef.current = THREE.MathUtils.damp(
      swayYRef.current,
      scrollStore.pointerY * 0.026 * idleFactor + idleBreathY,
      3.4,
      delta
    );

    scratch.targetPos.addScaledVector(scratch.right, swayXRef.current * 0.55);
    scratch.targetPos.y += swayYRef.current * 0.45;
    scratch.targetLook.addScaledVector(scratch.right, swayXRef.current);
    scratch.targetLook.y += swayYRef.current * 0.75;

    const zoom = roomControlStore.getState().screenZoom;
    const zoomLerp = THREE.MathUtils.clamp((zoom - 1.0) * 0.42, -0.18, 0.36);

    if (pcBlendRef.current > 0.001) {
      const pcZ = isPortrait ? 0.12 : -0.8;
      scratch.pcPos.set(0, isPortrait ? 1.42 : 1.32, pcZ);
      scratch.zoomTmpPos
        .copy(scratch.pcPos)
        .lerp(scratch.pcLook, zoomLerp);
      scratch.targetPos.lerp(scratch.zoomTmpPos, pcBlendRef.current);
      scratch.targetLook.lerp(scratch.pcLook, pcBlendRef.current);
      if (isPortrait) scratch.targetLook.y -= 0.14 * pcBlendRef.current;
    }

    if (rigBlendRef.current > 0.001) {
      if (isPortrait) {
        scratch.zoomTmpPos
          .copy(scratch.rigPos)
          .lerp(scratch.rigLook, -0.58 + zoomLerp * 0.5);
      } else {
        scratch.zoomTmpPos
          .copy(scratch.rigPos)
          .lerp(scratch.rigLook, zoomLerp * 0.72);
      }
      scratch.targetPos.lerp(scratch.zoomTmpPos, rigBlendRef.current);
      scratch.targetLook.lerp(scratch.rigLook, rigBlendRef.current);
      if (isPortrait) scratch.targetLook.y -= 0.08 * rigBlendRef.current;
    }

    if (laptopBlendRef.current > 0.001) {
      scratch.zoomTmpPos
        .copy(scratch.laptopPos)
        .lerp(scratch.laptopLook, isPortrait ? -0.55 + zoomLerp * 0.5 : zoomLerp * 0.85);
      scratch.targetPos.lerp(scratch.zoomTmpPos, laptopBlendRef.current);
      scratch.targetLook.lerp(scratch.laptopLook, laptopBlendRef.current);
      if (isPortrait) scratch.targetLook.y -= 0.08 * laptopBlendRef.current;
    }

    if (glassBlendRef.current > 0.001) {
      scratch.glassPos.set(isPortrait ? 0.85 : 1.66, isPortrait ? 2.02 : 1.94, -1.35);
      scratch.zoomTmpPos
        .copy(scratch.glassPos)
        .lerp(scratch.glassLook, isPortrait ? zoomLerp * 0.55 : zoomLerp * 0.9);
      scratch.targetPos.lerp(scratch.zoomTmpPos, glassBlendRef.current);
      scratch.targetLook.lerp(scratch.glassLook, glassBlendRef.current);
      if (isPortrait) scratch.targetLook.y -= 0.18 * glassBlendRef.current;
    }

    // Secondary steadicam damping eliminates any discrete wheel-step micro-jitter
    if (!initializedRef.current) {
      initializedRef.current = true;
      scratch.dampedPos.copy(scratch.targetPos);
      scratch.dampedLook.copy(scratch.targetLook);
    } else {
      const smoothLambda = isNarrowScreen ? 16.0 : 9.5;
      scratch.dampedPos.x = THREE.MathUtils.damp(
        scratch.dampedPos.x,
        scratch.targetPos.x,
        smoothLambda,
        delta
      );
      scratch.dampedPos.y = THREE.MathUtils.damp(
        scratch.dampedPos.y,
        scratch.targetPos.y,
        smoothLambda,
        delta
      );
      scratch.dampedPos.z = THREE.MathUtils.damp(
        scratch.dampedPos.z,
        scratch.targetPos.z,
        smoothLambda,
        delta
      );
      scratch.dampedLook.x = THREE.MathUtils.damp(
        scratch.dampedLook.x,
        scratch.targetLook.x,
        smoothLambda,
        delta
      );
      scratch.dampedLook.y = THREE.MathUtils.damp(
        scratch.dampedLook.y,
        scratch.targetLook.y,
        smoothLambda,
        delta
      );
      scratch.dampedLook.z = THREE.MathUtils.damp(
        scratch.dampedLook.z,
        scratch.targetLook.z,
        smoothLambda,
        delta
      );
    }

    camera.position.copy(scratch.dampedPos);
    camera.lookAt(scratch.dampedLook);

    // Subtle velocity-linked anamorphic camera banking roll (+/- 0.5 deg max)
    const targetRoll = THREE.MathUtils.clamp(
      -signedVelRef.current * 0.0028 * (1 - lockAmount),
      -0.009,
      0.009
    );
    rollRef.current = THREE.MathUtils.damp(rollRef.current, targetRoll, 5.5, delta);
    if (Math.abs(rollRef.current) > 0.00005) {
      camera.rotateZ(rollRef.current);
    }

    if (camera instanceof THREE.PerspectiveCamera) {
      const wideShotWeight = THREE.MathUtils.smoothstep(
        smoothProgressRef.current,
        0.88,
        0.97
      );
      const baseFov =
        (aspect < 1.38
          ? THREE.MathUtils.clamp(45 + (1.38 - aspect) * 24, 45, 68)
          : 45) +
        wideShotWeight * 10;
      const lockedFovBase = isPortrait ? 62 : 45;
      const zoomedFov = THREE.MathUtils.clamp(
        lockedFovBase / THREE.MathUtils.clamp(zoom, 0.85, 1.85),
        25,
        62
      );
      const targetBase = THREE.MathUtils.lerp(
        baseFov,
        zoomedFov,
        lockAmount
      );
      const velocityBoost = Math.min(dampedVelRef.current * 1.35, 3.8);
      const targetFov = targetBase + velocityBoost;
      if (Math.abs(camera.fov - targetFov) > 0.02) {
        camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 6.0, delta);
        camera.updateProjectionMatrix();
      }
    }
  });

  return null;
}
