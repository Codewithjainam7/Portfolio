"use client";

import { useFrame } from "@react-three/fiber";
import React, { useRef } from "react";
import * as THREE from "three";

export type ScreenOverlayId = "monitor" | "pcRig" | "laptop" | "glass";

interface ScreenDomNodes {
  host: HTMLDivElement | null;
  outer: HTMLDivElement | null;
  inner: HTMLDivElement | null;
}

class ScreenSyncRegistry {
  private targets: Record<ScreenOverlayId, ScreenDomNodes> = {
    monitor: { host: null, outer: null, inner: null },
    pcRig: { host: null, outer: null, inner: null },
    laptop: { host: null, outer: null, inner: null },
    glass: { host: null, outer: null, inner: null },
  };

  public attach(
    id: ScreenOverlayId,
    host: HTMLDivElement | null,
    outer: HTMLDivElement | null,
    inner: HTMLDivElement | null
  ): void {
    this.targets[id] = { host, outer, inner };
  }

  public update(
    id: ScreenOverlayId,
    visible: boolean,
    perspectivePx: number,
    width: number,
    height: number,
    outerTransform: string,
    innerTransform: string
  ): void {
    const node = this.targets[id];
    if (!node.host || !node.outer || !node.inner) return;

    node.host.style.opacity = visible ? "1" : "0";
    if (!visible) return;

    node.host.style.perspective = `${perspectivePx}px`;
    node.outer.style.width = `${width}px`;
    node.outer.style.height = `${height}px`;
    node.outer.style.transform = outerTransform;
    node.inner.style.transform = innerTransform;
  }
}

export const screenSync = new ScreenSyncRegistry();

interface ScreenOsSyncProps {
  id: ScreenOverlayId;
  active: boolean;
  position?: [number, number, number];
  distanceFactor?: number;
  doorMeshRef?: React.RefObject<THREE.Mesh | null>;
}

function epsilon(value: number): number {
  return Math.abs(value) < 1e-10 ? 0 : value;
}

function getCameraCSSMatrix(matrix: THREE.Matrix4): string {
  const e = matrix.elements;
  const multipliers = [1, -1, 1, 1, 1, -1, 1, 1, 1, -1, 1, 1, 1, -1, 1, 1];
  let out = "matrix3d(";
  for (let i = 0; i < 16; i++) {
    out += epsilon(multipliers[i] * e[i]) + (i !== 15 ? "," : ")");
  }
  return out;
}

function getObjectCSSMatrix(matrix: THREE.Matrix4, scaleFactor: number): string {
  const e = matrix.elements;
  const f = scaleFactor;
  const m = [
    1 / f,
    1 / f,
    1 / f,
    1,
    -1 / f,
    -1 / f,
    -1 / f,
    -1,
    1 / f,
    1 / f,
    1 / f,
    1,
    1,
    1,
    1,
    1,
  ];
  let out = "translate(-50%,-50%) matrix3d(";
  for (let i = 0; i < 16; i++) {
    out += epsilon(m[i] * e[i]) + (i !== 15 ? "," : ")");
  }
  return out;
}

/**
 * Lightweight CSS3D transform projector synced in useFrame.
 * Only projects when the camera is near the target station (no occlude="blending" crash).
 */
export function ScreenOsSync({
  id,
  active,
  position = [0, 0, 0],
  distanceFactor = 0.5,
  doorMeshRef,
}: ScreenOsSyncProps) {
  const groupRef = useRef<THREE.Group>(null);

  const scratchRef = useRef({
    worldPos: new THREE.Vector3(),
    camPos: new THREE.Vector3(),
    camDir: new THREE.Vector3(),
    toScreen: new THREE.Vector3(),
    projected: new THREE.Vector3(),
    ndc: new THREE.Vector2(),
    raycaster: new THREE.Raycaster(),
  });

  useFrame(({ camera, size }) => {
    if (!active) {
      screenSync.update(id, false, 0, 0, 0, "", "");
      return;
    }

    const group = groupRef.current;
    const scratch = scratchRef.current;
    if (!group) return;

    camera.updateMatrixWorld();
    group.updateWorldMatrix(true, false);

    scratch.worldPos.setFromMatrixPosition(group.matrixWorld);
    scratch.camPos.setFromMatrixPosition(camera.matrixWorld);
    scratch.toScreen.subVectors(scratch.worldPos, scratch.camPos);
    const dist = scratch.toScreen.length();
    scratch.toScreen.normalize();
    camera.getWorldDirection(scratch.camDir);

    const isFacing = scratch.toScreen.dot(scratch.camDir) > 0.5;
    let occluded = false;

    if (isFacing && doorMeshRef?.current) {
      scratch.projected.copy(scratch.worldPos).project(camera);
      scratch.ndc.set(scratch.projected.x, scratch.projected.y);
      scratch.raycaster.setFromCamera(scratch.ndc, camera);
      const hits = scratch.raycaster.intersectObject(doorMeshRef.current, false);
      if (hits.length > 0 && hits[0].distance < dist) {
        occluded = true;
      }
    }

    if (!isFacing || occluded) {
      screenSync.update(id, false, 0, 0, 0, "", "");
      return;
    }

    const widthHalf = size.width / 2;
    const heightHalf = size.height / 2;
    const fov = camera.projectionMatrix.elements[5] * heightHalf;
    const outerTransform = `translateZ(${fov}px)${getCameraCSSMatrix(
      camera.matrixWorldInverse
    )}translate(${widthHalf}px,${heightHalf}px)`;
    const scaleFactor = 1 / (distanceFactor / 400);
    const innerTransform = getObjectCSSMatrix(group.matrixWorld, scaleFactor);

    screenSync.update(
      id,
      true,
      fov,
      size.width,
      size.height,
      outerTransform,
      innerTransform
    );
  });

  return <group ref={groupRef} position={position} />;
}
