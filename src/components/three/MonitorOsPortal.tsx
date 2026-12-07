"use client";

import { useFrame } from "@react-three/fiber";
import React, { useRef } from "react";
import * as THREE from "three";

interface MonitorSyncBridge {
  host: HTMLDivElement | null;
  outer: HTMLDivElement | null;
  inner: HTMLDivElement | null;
  attach: (
    host: HTMLDivElement | null,
    outer: HTMLDivElement | null,
    inner: HTMLDivElement | null
  ) => void;
  update: (
    visible: boolean,
    perspectivePx: number,
    width: number,
    height: number,
    outerTransform: string,
    innerTransform: string
  ) => void;
}

export const monitorSync: MonitorSyncBridge = {
  host: null,
  outer: null,
  inner: null,
  attach(host, outer, inner) {
    this.host = host;
    this.outer = outer;
    this.inner = inner;
  },
  update(visible, perspectivePx, width, height, outerTransform, innerTransform) {
    if (!this.host || !this.outer || !this.inner) return;
    this.host.style.opacity = visible ? "1" : "0";
    if (!visible) return;

    this.host.style.perspective = `${perspectivePx}px`;
    this.outer.style.width = `${width}px`;
    this.outer.style.height = `${height}px`;
    this.outer.style.transform = outerTransform;
    this.inner.style.transform = innerTransform;
  },
};

interface MonitorOsSyncProps {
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
 * Pure R3F transform sync (zero DOM nodes inside Three.js reconciler).
 */
export function MonitorOsSync({
  position = [0, 0, 0],
  distanceFactor = 0.5,
  doorMeshRef,
}: MonitorOsSyncProps) {
  const groupRef = useRef<THREE.Group>(null);

  const scratchRef = useRef({
    worldPos: new THREE.Vector3(),
    camPos: new THREE.Vector3(),
    camDir: new THREE.Vector3(),
    toMon: new THREE.Vector3(),
    projected: new THREE.Vector3(),
    ndc: new THREE.Vector2(),
    raycaster: new THREE.Raycaster(),
  });

  useFrame(({ camera, size }) => {
    const group = groupRef.current;
    const scratch = scratchRef.current;
    if (!group) return;

    camera.updateMatrixWorld();
    group.updateWorldMatrix(true, false);

    scratch.worldPos.setFromMatrixPosition(group.matrixWorld);
    scratch.camPos.setFromMatrixPosition(camera.matrixWorld);
    scratch.toMon.subVectors(scratch.worldPos, scratch.camPos);
    const distToMonitor = scratch.toMon.length();
    scratch.toMon.normalize();
    camera.getWorldDirection(scratch.camDir);

    const isFacingMonitor = scratch.toMon.dot(scratch.camDir) > 0.55;
    const cameraInFrontOfScreen = scratch.camPos.z > scratch.worldPos.z + 0.15;

    let occludedByDoor = false;
    if (isFacingMonitor && cameraInFrontOfScreen && doorMeshRef?.current) {
      scratch.projected.copy(scratch.worldPos).project(camera);
      scratch.ndc.set(scratch.projected.x, scratch.projected.y);
      scratch.raycaster.setFromCamera(scratch.ndc, camera);
      const hits = scratch.raycaster.intersectObject(doorMeshRef.current, false);
      if (hits.length > 0 && hits[0].distance < distToMonitor) {
        occludedByDoor = true;
      }
    }

    const visible = isFacingMonitor && cameraInFrontOfScreen && !occludedByDoor;
    if (!visible) {
      monitorSync.update(false, 0, 0, 0, "", "");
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

    monitorSync.update(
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
