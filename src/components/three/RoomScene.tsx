"use client";

import { Environment, Lightformer, RoundedBox } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { PORTFOLIO_DATA, SkillCategory } from "@/data/portfolio";
import { roomControlStore } from "@/lib/roomControlStore";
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
  createSteamPuffTexture,
} from "./pbrMaterials";
import {
  createAcDisplayTexture,
  createFloorTileTexture,
  createLaptopKeyboardTexture,
  createTerminalContactTexture,
  createWallArtTexture,
  createWeskerHoloGlassTexture,
  createWindowsStandbyTexture,
} from "./proceduralTextures";

interface RoomSceneProps {
  activeSkillCategory: SkillCategory;
  isNearMonitor: boolean;
  isNearLaptop: boolean;
  isInteractingWithPc: boolean;
  isInteractingWithRig: boolean;
  isInteractingWithLaptop: boolean;
  isInteractingWithGlass: boolean;
  isLowPowerGpu?: boolean;
  onEnterPcMode: () => void;
  onEnterRigMode: () => void;
  onEnterLaptopMode: () => void;
  onEnterGlassMode: () => void;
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
  isNearMonitor,
  isNearLaptop,
  isInteractingWithPc,
  isInteractingWithRig,
  isInteractingWithLaptop,
  isInteractingWithGlass,
  isLowPowerGpu = false,
  onEnterPcMode,
  onEnterRigMode,
  onEnterLaptopMode,
  onEnterGlassMode,
  onShadersCompiled,
}: RoomSceneProps) {
  const [deviceState, setDeviceState] = useState(() =>
    roomControlStore.getState()
  );

  useEffect(() => {
    return roomControlStore.subscribe((next) => {
      setDeviceState(next);
    });
  }, []);

  const doorHingeRef = useRef<THREE.Group>(null);
  const doorHandlePivotRef = useRef<THREE.Group>(null);
  const doorSlabRef = useRef<THREE.Mesh>(null);
  const doorStripMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const thresholdMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const keypadLedMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const slatsRef = useRef<THREE.InstancedMesh>(null);
  const keycapsRef = useRef<THREE.InstancedMesh>(null);
  const keycapsBaseRef = useRef<{ x: number; y: number; z: number; sx: number }[]>([]);
  const keyWasActiveRef = useRef(false);
  const macroMatRefs = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const speakerWooferRefs = useRef<(THREE.Group | null)[]>([]);
  const steamMeshRefs = useRef<(THREE.Mesh | null)[]>([]);
  const steamMatRefs = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const octaTrophyRef = useRef<THREE.Group>(null);
  const octaMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const dodecTrophyRef = useRef<THREE.Mesh>(null);
  const dodecMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const trophyHoverRef = useRef({ octa: false, dodec: false });
  const trophySpinVelRef = useRef({ octa: 0.55, dodec: 0.45 });
  const moonShaftMatRefs = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const airTurbineRef = useRef<THREE.Group>(null);
  const deskGyroOuterRef = useRef<THREE.Mesh>(null);
  const deskGyroMidRef = useRef<THREE.Mesh>(null);
  const deskGyroCoreRef = useRef<THREE.Mesh>(null);
  const eqBarRefs = useRef<(THREE.Mesh | null)[]>([]);
  const monitorBiasMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const dustPointsRef = useRef<THREE.Points>(null);
  const deskSpotRef = useRef<THREE.SpotLight>(null);
  const ambientLightRef = useRef<THREE.AmbientLight>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight>(null);
  const deskBackKeyRef = useRef<THREE.PointLight>(null);
  const holoGlassLightRef = useRef<THREE.PointLight>(null);
  const ceilingFanRef = useRef<THREE.Group>(null);
  const fanVelRef = useRef(0);
  const acVaneRef = useRef<THREE.Mesh>(null);
  const neuronCoreMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const animScratchRef = useRef({
    dummy: new THREE.Object3D(),
    skyCool: new THREE.Color("#e0f2fe"),
    skyViolet: new THREE.Color("#ddd6fe"),
    skyWarm: new THREE.Color("#fde68a"),
    backCyan: new THREE.Color("#22d3ee"),
    backViolet: new THREE.Color("#a78bfa"),
    backWarm: new THREE.Color("#f59e0b"),
    keypadStandby: new THREE.Color("#22d3ee"),
    keypadGranted: new THREE.Color("#34d399"),
    scratchColor: new THREE.Color(),
    targetSky: new THREE.Color(),
    targetBack: new THREE.Color(),
    wooferAmp: 0,
  });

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
    const monitorStandbyTex = createWindowsStandbyTexture("monitor");
    const laptopStandbyTex = createWindowsStandbyTexture("laptop");
    const floorTex = createFloorTileTexture();
    const laptopKeyboardTex = createLaptopKeyboardTexture();
    const wallArtLeft = createWallArtTexture(0);
    const wallArtRight = createWallArtTexture(1);
    const terminalTex = createTerminalContactTexture(
      PORTFOLIO_DATA.profile.email,
      PORTFOLIO_DATA.profile.availability
    );

    const cableGeo = createCoiledCableGeometry();
    const walnutMaps = createSmokedWalnutMaps(2, 1);
    const metalMaps = createBrushedMetalMaps(2, 2);
    const slateMaps = createSlateTileMaps(8, 8);
    const shadowTex = createContactShadowTexture();
    const keypadTex = createDoorKeypadTexture();
    const steamTex = createSteamPuffTexture();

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
      color: "#bae6fd",
      map: steamTex,
      size: 0.036,
      alphaTest: 0.01,
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    return {
      monitorStandbyTex,
      laptopStandbyTex,
      floorTex,
      laptopKeyboardTex,
      wallArtLeft,
      wallArtRight,
      terminalTex,
      cableGeo,
      dustGeo,
      dustMat,
      walnutMaps,
      metalMaps,
      slateMaps,
      shadowTex,
      keypadTex,
      steamTex,
    };
  }, []);

  // Reactive Wall Split AC front digital LED readout
  const acDisplayTex = useMemo(
    () => createAcDisplayTexture(deviceState.acOn, deviceState.acTemp),
    [deviceState.acOn, deviceState.acTemp]
  );

  useEffect(() => {
    return () => {
      acDisplayTex.dispose();
    };
  }, [acDisplayTex]);

  // Reactive Wesker Holographic Glass projection for Station 4 (unlimited paginated certs + room AI)
  const weskerGlassTex = useMemo(() => {
    const certs = PORTFOLIO_DATA.certificates;
    const safeIdx = Math.max(0, deviceState.activeCertIndex % certs.length);
    const cert = certs[safeIdx];
    return createWeskerHoloGlassTexture({
      certTitle: cert.title,
      certIssuer: cert.issuer,
      certYear: cert.year,
      certCredentialId: cert.credentialId,
      certCategory: cert.category,
      certAccent: cert.accentColor,
      certSummary: cert.summary,
      index: safeIdx,
      total: certs.length,
      mood: deviceState.moodMode,
      acOn: deviceState.acOn,
      acTemp: deviceState.acTemp,
      fanSpeed: deviceState.fanSpeed,
      roomLightsOn: deviceState.roomLightsOn,
      weskerStatus: "idle",
      weskerReply: deviceState.weskerLastReply,
    }, isLowPowerGpu);
  }, [
    deviceState.activeCertIndex,
    deviceState.moodMode,
    deviceState.acOn,
    deviceState.acTemp,
    deviceState.fanSpeed,
    deviceState.roomLightsOn,
    deviceState.weskerLastReply,
    isLowPowerGpu,
  ]);

  useEffect(() => {
    return () => {
      weskerGlassTex.dispose();
    };
  }, [weskerGlassTex]);

  useEffect(() => {
    return () => {
      assets.monitorStandbyTex.dispose();
      assets.laptopStandbyTex.dispose();
      assets.floorTex.dispose();
      assets.laptopKeyboardTex.dispose();
      assets.wallArtLeft.dispose();
      assets.wallArtRight.dispose();
      assets.terminalTex.dispose();
      assets.cableGeo.dispose();
      assets.dustGeo.dispose();
      assets.dustMat.dispose();
      assets.walnutMaps.dispose();
      assets.metalMaps.dispose();
      assets.slateMaps.dispose();
      assets.shadowTex.dispose();
      assets.keypadTex.dispose();
      assets.steamTex.dispose();
      document.body.style.cursor = "auto";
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

    const baseList: { x: number; y: number; z: number; sx: number }[] = [];

    rows.forEach((row, rIdx) => {
      for (let c = 0; c < row.count; c++) {
        if (idx >= 61) return;
        const isSpace = rIdx === 4 && c === 3;
        const xSpread = row.count === 8 ? 0.036 : 0.0245;
        const x = (c - (row.count - 1) / 2) * xSpread;
        const sx = isSpace ? 4.4 : 1;
        baseList.push({ x, y: row.y, z: row.z, sx });
        dummy.position.set(x, row.y, row.z);
        dummy.scale.set(sx, 1, 1);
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

    keycapsBaseRef.current = baseList;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, []);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const p = scrollStore.smoothProgress;
    const scratch = animScratchRef.current;

    // 1. Door Latch Depression, Keypad Flash & Swing Choreography
    if (doorHandlePivotRef.current) {
      const depress =
        THREE.MathUtils.smoothstep(p, 0.01, 0.028) *
        (1 - THREE.MathUtils.smoothstep(p, 0.036, 0.085));
      doorHandlePivotRef.current.rotation.z = THREE.MathUtils.damp(
        doorHandlePivotRef.current.rotation.z,
        depress * 0.36,
        14.0,
        delta
      );
    }

    const device = roomControlStore.getState();

    if (doorHingeRef.current) {
      const openFactor = device.doorLockedOpen
        ? 1
        : THREE.MathUtils.smoothstep(p, 0.025, 0.145);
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
        0.85 + THREE.MathUtils.smoothstep(p, 0.01, 0.1) * 1.15;
    }

    if (thresholdMatRef.current) {
      const stepThrough =
        THREE.MathUtils.smoothstep(p, 0.015, 0.06) *
        (1 - THREE.MathUtils.smoothstep(p, 0.14, 0.22));
      thresholdMatRef.current.emissiveIntensity = 1.1 + stepThrough * 1.35 + Math.sin(t * 2.2) * 0.1;
    }

    if (keypadLedMatRef.current) {
      const unlocked = THREE.MathUtils.smoothstep(p, 0.01, 0.035);
      scratch.scratchColor
        .copy(scratch.keypadStandby)
        .lerp(scratch.keypadGranted, unlocked);
      keypadLedMatRef.current.color.copy(scratch.scratchColor);
      keypadLedMatRef.current.emissive.copy(scratch.scratchColor);
      keypadLedMatRef.current.emissiveIntensity =
        unlocked > 0.2 ? 2.2 : 1.1 + Math.sin(t * 3.0) * 0.35;
    }

    // 2. Sound-Reactive Speaker Woofer Cones
    scratch.wooferAmp = THREE.MathUtils.damp(
      scratch.wooferAmp,
      scrollStore.isSoundActive ? 1 : 0,
      5.5,
      delta
    );
    if (scratch.wooferAmp > 0.005) {
      const excursion =
        (Math.sin(t * 22) * 0.0018 + Math.sin(t * 9.5) * 0.0011) *
        scratch.wooferAmp;
      speakerWooferRefs.current.forEach((grp) => {
        if (grp) grp.position.z = excursion;
      });
    } else {
      speakerWooferRefs.current.forEach((grp) => {
        if (grp && grp.position.z !== 0) grp.position.z = 0;
      });
    }

    // 3. Keycap Typing Ripple + 3x4 Macro Pad Breathing Pulse
    const nowSec = typeof performance !== "undefined" ? performance.now() * 0.001 : t;
    const keyElapsed = nowSec - scrollStore.lastKeyPulseTime;
    const isRippling = keyElapsed >= 0 && keyElapsed < 0.75;
    const keyMesh = keycapsRef.current;
    const baseList = keycapsBaseRef.current;
    if (keyMesh && baseList.length === 61 && (isRippling || keyWasActiveRef.current)) {
      const fade = isRippling ? Math.max(0, 1 - keyElapsed / 0.75) : 0;
      for (let i = 0; i < 61; i++) {
        const b = baseList[i];
        const dist = Math.hypot(b.x, b.z * 1.4);
        const wave = isRippling
          ? Math.max(0, Math.sin(keyElapsed * 26 - dist * 28)) * 0.0042 * fade
          : 0;
        scratch.dummy.position.set(b.x, b.y - wave, b.z);
        scratch.dummy.scale.set(b.sx, 1, 1);
        scratch.dummy.updateMatrix();
        keyMesh.setMatrixAt(i, scratch.dummy.matrix);
      }
      keyMesh.instanceMatrix.needsUpdate = true;
      keyWasActiveRef.current = isRippling;
    }

    macroMatRefs.current.forEach((mat, idx) => {
      if (!mat) return;
      mat.emissiveIntensity = 1.05 + Math.sin(t * 2.2 - idx * 0.55) * 0.35;
    });

    // 4. Coffee Mug Rising Wispy Steam Sprites
    steamMeshRefs.current.forEach((mesh, i) => {
      const mat = steamMatRefs.current[i];
      if (!mesh || !mat) return;
      const phase = ((t * 0.24 + i / 6) % 1);
      const y = 0.095 + phase * 0.2;
      const swayX = Math.sin(t * 1.4 + i * 1.7) * (0.008 + phase * 0.014);
      const swayZ = Math.cos(t * 1.1 + i * 2.1) * (0.006 + phase * 0.01);
      const scale = 0.45 + phase * 0.95;
      mesh.position.set(swayX, y, swayZ);
      mesh.scale.setScalar(scale);
      mesh.lookAt(state.camera.position);
      mat.opacity = Math.sin(phase * Math.PI) * 0.22;
    });

    // 5. Levitating Hover-Reactive Station 4 Trophies
    if (octaTrophyRef.current && octaMatRef.current) {
      const hoverO = trophyHoverRef.current.octa;
      trophySpinVelRef.current.octa = THREE.MathUtils.damp(
        trophySpinVelRef.current.octa,
        hoverO ? 2.9 : 0.65,
        5.0,
        delta
      );
      octaTrophyRef.current.rotation.y += trophySpinVelRef.current.octa * delta;
      octaTrophyRef.current.position.y =
        0.05 + Math.sin(t * 2.1) * 0.016 + (hoverO ? 0.015 : 0);
      octaMatRef.current.emissiveIntensity = THREE.MathUtils.damp(
        octaMatRef.current.emissiveIntensity,
        hoverO ? 2.1 : 1.28,
        6.0,
        delta
      );
    }
    if (dodecTrophyRef.current && dodecMatRef.current) {
      const hoverD = trophyHoverRef.current.dodec;
      trophySpinVelRef.current.dodec = THREE.MathUtils.damp(
        trophySpinVelRef.current.dodec,
        hoverD ? 2.7 : 0.55,
        5.0,
        delta
      );
      dodecTrophyRef.current.rotation.y -= trophySpinVelRef.current.dodec * delta;
      dodecTrophyRef.current.rotation.x = Math.sin(t * 1.4) * 0.14;
      dodecTrophyRef.current.position.y = -0.4 + Math.cos(t * 1.9) * 0.015;
      dodecMatRef.current.emissiveIntensity = THREE.MathUtils.damp(
        dodecMatRef.current.emissiveIntensity,
        hoverD ? 2.0 : 1.2,
        6.0,
        delta
      );
    }

    // 6. Station-Synced Dynamic Ambient Lighting Mood Crossfades + Interactive Mood Override
    const mode = scrollStore.moodMode;
    if (mode === "auto") {
      const midViolet = THREE.MathUtils.smoothstep(p, 0.52, 0.8);
      const lateWarm = THREE.MathUtils.smoothstep(p, 0.85, 0.97);
      scratch.targetSky
        .copy(scratch.skyCool)
        .lerp(scratch.skyViolet, midViolet * 0.55)
        .lerp(scratch.skyWarm, lateWarm * 0.65);
      scratch.targetBack
        .copy(scratch.backCyan)
        .lerp(scratch.backViolet, midViolet)
        .lerp(scratch.backWarm, lateWarm * 0.72);
    } else if (mode === "cyber") {
      scratch.targetSky.copy(scratch.skyCool);
      scratch.targetBack.copy(scratch.backCyan);
    } else if (mode === "amber") {
      scratch.targetSky.copy(scratch.skyWarm);
      scratch.targetBack.copy(scratch.backWarm);
    } else {
      scratch.targetSky.copy(scratch.skyViolet);
      scratch.targetBack.copy(scratch.backViolet);
    }

    const roomFactor = device.roomLightsOn ? 1 : 0.14;
    const deskFactor = device.deskLightOn ? 1 : 0.12;

    if (hemiLightRef.current) {
      hemiLightRef.current.color.lerp(scratch.targetSky, Math.min(delta * 5.0, 1));
      hemiLightRef.current.intensity = THREE.MathUtils.damp(
        hemiLightRef.current.intensity,
        0.7 * roomFactor,
        5.0,
        delta
      );
    }
    if (ambientLightRef.current) {
      ambientLightRef.current.intensity = THREE.MathUtils.damp(
        ambientLightRef.current.intensity,
        (isLowPowerGpu ? 0.85 : 0.5) * roomFactor,
        5.0,
        delta
      );
    }
    if (deskSpotRef.current) {
      deskSpotRef.current.intensity = THREE.MathUtils.damp(
        deskSpotRef.current.intensity,
        22 * deskFactor,
        5.0,
        delta
      );
    }
    if (deskBackKeyRef.current) {
      deskBackKeyRef.current.color.lerp(scratch.targetBack, Math.min(delta * 5.0, 1));
      deskBackKeyRef.current.intensity = THREE.MathUtils.damp(
        deskBackKeyRef.current.intensity,
        4.4 * deskFactor,
        5.0,
        delta
      );
    }
    if (holoGlassLightRef.current) {
      holoGlassLightRef.current.intensity = THREE.MathUtils.damp(
        holoGlassLightRef.current.intensity,
        5.4 * roomFactor,
        5.0,
        delta
      );
    }
    if (monitorBiasMatRef.current) {
      monitorBiasMatRef.current.color.lerp(scratch.targetBack, Math.min(delta * 5.0, 1));
      monitorBiasMatRef.current.emissive.lerp(scratch.targetBack, Math.min(delta * 5.0, 1));
      monitorBiasMatRef.current.emissiveIntensity = THREE.MathUtils.damp(
        monitorBiasMatRef.current.emissiveIntensity,
        1.1 * deskFactor,
        5.0,
        delta
      );
    }

    // 7. Wesker Desk Neuron Hologram Core (pulse & synaptic spin)
    const weskerActive = device.weskerStatus === "speaking" || isRippling;
    if (deskGyroOuterRef.current && deskGyroMidRef.current && deskGyroCoreRef.current) {
      const spinMult = weskerActive ? 2.4 : 0.72;
      deskGyroOuterRef.current.rotation.y += delta * 0.75 * spinMult;
      deskGyroOuterRef.current.rotation.x = Math.sin(t * 0.75) * 0.42;
      deskGyroMidRef.current.rotation.x += delta * 1.15 * spinMult;
      deskGyroMidRef.current.rotation.z += delta * 0.45 * spinMult;
      deskGyroCoreRef.current.rotation.y -= delta * 1.1 * spinMult;
      deskGyroCoreRef.current.position.y = 0.068 + Math.sin(t * 2.4) * 0.004;
    }
    if (neuronCoreMatRef.current) {
      neuronCoreMatRef.current.emissiveIntensity = weskerActive
        ? 2.1 + Math.sin(t * 10) * 0.55
        : 1.35 + Math.sin(t * 2.2) * 0.2;
    }

    // 8. Studio Control Tablet Animated 10-Band EQ Telemetry Bars
    const eqBoost =
      (scrollStore.isSoundActive ? 1.0 : 0.35) + (isRippling ? 0.45 : 0);
    eqBarRefs.current.forEach((bar, bIdx) => {
      if (!bar) return;
      const lvl =
        0.25 +
        (0.5 + 0.5 * Math.sin(t * (3.6 + bIdx * 0.45) + bIdx * 1.3)) *
          0.75 *
          eqBoost;
      bar.scale.y = THREE.MathUtils.damp(bar.scale.y, Math.min(lvl, 1.35), 11.0, delta);
    });

    // Subtle atmospheric breeze glow modulation on window moonlight beams
    moonShaftMatRefs.current.forEach((mat, i) => {
      if (!mat) return;
      mat.opacity = 0.028 + (Math.sin(t * 0.85 + i * 1.1) * 0.5 + 0.5) * 0.016;
    });

    // Whisper-quiet air-purifier turbine continuous spin on right desk edge
    if (airTurbineRef.current) {
      airTurbineRef.current.rotation.y += delta * 2.8;
    }

    // Ceiling Fan damped rotation matching Wesker fanSpeed (0..3)
    const targetFanVel = [0, 2.8, 5.6, 9.6][device.fanSpeed] ?? 0;
    fanVelRef.current = THREE.MathUtils.damp(
      fanVelRef.current,
      targetFanVel,
      2.6,
      delta
    );
    if (ceilingFanRef.current && fanVelRef.current > 0.001) {
      ceilingFanRef.current.rotation.y += fanVelRef.current * delta;
    }

    // Split AC swing louver vane oscillation when AC is active
    if (acVaneRef.current) {
      const targetVane = device.acOn
        ? -0.32 + Math.sin(t * 1.45) * 0.22
        : 0.14;
      acVaneRef.current.rotation.x = THREE.MathUtils.damp(
        acVaneRef.current.rotation.x,
        targetVane,
        4.2,
        delta
      );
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

      {/* Studio Reflection Environment (lighter baked cubemap on mobile) */}
      <Environment resolution={isLowPowerGpu ? 64 : 128} frames={1}>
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

      {/* Studio Lighting Rig — station-synced mood crossfades */}
      <hemisphereLight ref={hemiLightRef} args={["#e0f2fe", "#1e2436", 0.7]} />
      <ambientLight ref={ambientLightRef} intensity={0.5} color="#e2e8f0" />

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

      {/* Dedicated soft key lights — secondary fills culled on mobile GPUs for 60 FPS */}
      {!isLowPowerGpu && (
        <pointLight position={[0, 2.45, 4.0]} intensity={5.2} distance={8} decay={1.9} color="#38bdf8" />
      )}
      <pointLight ref={deskBackKeyRef} position={[0.0, 1.85, -3.1]} intensity={4.4} distance={7.5} decay={1.9} color="#22d3ee" />
      {!isLowPowerGpu && (
        <>
          <pointLight position={[0.72, 1.92, -1.32]} intensity={2.9} distance={5.8} decay={1.9} color="#7dd3fc" />
          <pointLight position={[-1.18, 1.5, -1.45]} intensity={4.2} distance={5.5} decay={1.9} color="#bae6fd" />
        </>
      )}
      <pointLight ref={holoGlassLightRef} position={[2.8, 2.9, -1.35]} intensity={3.6} distance={6.8} decay={1.9} color="#38bdf8" />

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
            ref={(el) => {
              moonShaftMatRefs.current[i] = el;
            }}
            color="#93c5fd"
            transparent
            opacity={0.036}
            depthWrite={false}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ))}

      {/* Architectural Exposed Ceiling Ribs & Brushed Aluminum Track Light Rail */}
      {[-2.4, -0.6, 1.2].map((bz) => (
        <mesh key={bz} position={[0, 3.555, bz]}>
          <boxGeometry args={[8.1, 0.08, 0.12]} />
          <meshStandardMaterial color="#141824" roughness={0.72} metalness={0.35} />
        </mesh>
      ))}
      <group position={[0, 3.49, -1.65]}>
        <mesh>
          <boxGeometry args={[5.4, 0.022, 0.036]} />
          <meshStandardMaterial
            color="#cbd5e1"
            map={assets.metalMaps.map}
            roughnessMap={assets.metalMaps.roughnessMap}
            roughness={0.45}
            metalness={0.88}
          />
        </mesh>
        {[
          { x: -2.1, rot: [0.35, 0, 0.45] },
          { x: -0.7, rot: [0.42, 0, 0.1] },
          { x: 0.7, rot: [0.42, 0, -0.1] },
          { x: 2.1, rot: [0.35, 0, -0.45] },
        ].map((spot, sIdx) => (
          <group key={sIdx} position={[spot.x, -0.055, 0]} rotation={spot.rot as [number, number, number]}>
            <mesh>
              <cylinderGeometry args={[0.028, 0.032, 0.085, 16]} />
              <meshStandardMaterial color="#1c2233" roughness={0.32} metalness={0.88} />
            </mesh>
            <mesh position={[0, -0.044, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.024, 14]} />
              <meshStandardMaterial
                color="#fef9c3"
                emissive="#fde68a"
                emissiveIntensity={1.25}
                toneMapped={false}
              />
            </mesh>
          </group>
        ))}
      </group>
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

      {/* Studio Corner Triangular Acoustic Bass Traps */}
      {[
        { pos: [-3.94, 1.8, -3.7] as [number, number, number], rotY: Math.PI / 4 },
        { pos: [3.94, 1.8, -3.7] as [number, number, number], rotY: -Math.PI / 4 },
      ].map((trap, idx) => (
        <mesh key={idx} position={trap.pos} rotation={[0, trap.rotY, 0]}>
          <cylinderGeometry args={[0.19, 0.19, 3.45, 3]} />
          <meshStandardMaterial color="#141824" roughness={0.94} metalness={0.06} />
        </mesh>
      ))}

      {/* Back-Right Modular Metal Studio Gear Pegboard (Camera, External NVMe, Accessories) */}
      <group position={[3.99, 1.56, -3.08]} rotation={[0, -Math.PI / 2, 0]}>
        <RoundedBox args={[0.92, 1.24, 0.024]} radius={0.008} smoothness={3} position={[0, 0, -0.012]}>
          <meshStandardMaterial
            color="#cbd5e1"
            map={assets.metalMaps.map}
            roughnessMap={assets.metalMaps.roughnessMap}
            roughness={0.52}
            metalness={0.85}
          />
        </RoundedBox>
        <mesh position={[0, 0, 0.002]}>
          <planeGeometry args={[0.84, 1.16]} />
          <meshStandardMaterial color="#111520" roughness={0.62} metalness={0.48} />
        </mesh>
        {/* Top Accessory Shelf + Sculpted Mirrorless Camera Body & Lens */}
        <RoundedBox args={[0.72, 0.022, 0.16]} radius={0.005} smoothness={2} position={[0, 0.2, 0.075]}>
          <meshStandardMaterial color="#252d40" roughness={0.4} metalness={0.8} />
        </RoundedBox>
        <group position={[-0.18, 0.26, 0.085]} rotation={[0, 0.25, 0]}>
          <RoundedBox args={[0.12, 0.082, 0.055]} radius={0.008} smoothness={3}>
            <meshStandardMaterial color="#181f2c" roughness={0.35} metalness={0.78} />
          </RoundedBox>
          <mesh position={[0, 0, 0.045]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.028, 0.03, 0.05, 16]} />
            <meshStandardMaterial color="#2a3548" roughness={0.28} metalness={0.88} />
          </mesh>
          <mesh position={[0, 0, 0.072]} rotation={[Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.022, 16]} />
            <meshStandardMaterial color="#0b1120" roughness={0.08} metalness={0.95} />
          </mesh>
        </group>
        {/* Dual External SSDs + Blueprint Cylinders */}
        {[0.12, 0.22].map((sx, sIdx) => (
          <group key={sIdx} position={[sx, 0.25, 0.08]}>
            <RoundedBox args={[0.055, 0.08, 0.016]} radius={0.004} smoothness={2}>
              <meshStandardMaterial color="#1e293b" roughness={0.38} metalness={0.84} />
            </RoundedBox>
            <mesh position={[0.015, 0.025, 0.009]}>
              <sphereGeometry args={[0.0028, 8, 8]} />
              <meshStandardMaterial
                color={sIdx === 0 ? "#22d3ee" : "#a78bfa"}
                emissive={sIdx === 0 ? "#22d3ee" : "#a78bfa"}
                emissiveIntensity={1.6}
                toneMapped={false}
              />
            </mesh>
          </group>
        ))}
        {/* Hanging Coiled Studio Cable Rings on Peg Hooks */}
        {[-0.22, 0.04].map((hx, hIdx) => (
          <mesh key={hIdx} position={[hx, -0.22, 0.03]}>
            <torusGeometry args={[0.075, 0.007, 10, 24]} />
            <meshStandardMaterial color="#202838" roughness={0.72} metalness={0.2} />
          </mesh>
        ))}
      </group>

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
      <BedroomProps isLowPowerGpu={isLowPowerGpu} />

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
      {/* Corridor Overhead Architectural Diffuser Panel + Side Wall Acoustic Ribs */}
      <mesh position={[0, 2.95, 4.55]}>
        <boxGeometry args={[0.85, 0.024, 1.9]} />
        <meshStandardMaterial color="#181f2c" roughness={0.4} metalness={0.82} />
      </mesh>
      <mesh position={[0, 2.936, 4.55]}>
        <boxGeometry args={[0.68, 0.008, 1.72]} />
        <meshStandardMaterial
          color="#bae6fd"
          emissive="#38bdf8"
          emissiveIntensity={0.68}
          toneMapped={false}
        />
      </mesh>
      {[3.5, 4.1, 4.7, 5.3, 5.9].map((cz) => (
        <group key={cz}>
          <mesh position={[-1.34, 1.5, cz]}>
            <boxGeometry args={[0.03, 2.85, 0.045]} />
            <meshStandardMaterial color="#1a2030" roughness={0.58} metalness={0.4} />
          </mesh>
          <mesh position={[1.34, 1.5, cz]}>
            <boxGeometry args={[0.03, 2.85, 0.045]} />
            <meshStandardMaterial color="#1a2030" roughness={0.58} metalness={0.4} />
          </mesh>
        </group>
      ))}
      {/* Brushed Stainless Threshold Sill & Charcoal Entrance Mat */}
      <mesh position={[0, 0.007, 3.0]}>
        <boxGeometry args={[1.48, 0.014, 0.14]} />
        <meshStandardMaterial
          color="#cbd5e1"
          map={assets.metalMaps.map}
          roughnessMap={assets.metalMaps.roughnessMap}
          roughness={0.42}
          metalness={0.9}
        />
      </mesh>
      <RoundedBox args={[1.28, 0.008, 0.68]} radius={0.003} smoothness={2} position={[0, 0.005, 3.55]}>
        <meshStandardMaterial color="#141824" roughness={0.94} metalness={0.05} />
      </RoundedBox>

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
          ref={thresholdMatRef}
          color="#22d3ee"
          emissive="#22d3ee"
          emissiveIntensity={1.5}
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
        {/* Dynamic Access Status LED (Cyan Standby -> Emerald Granted) */}
        <mesh position={[0.026, 0.046, 0.014]}>
          <sphereGeometry args={[0.0045, 10, 10]} />
          <meshStandardMaterial
            ref={keypadLedMatRef}
            color="#22d3ee"
            emissive="#22d3ee"
            emissiveIntensity={1.5}
            toneMapped={false}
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
        {/* Pivoting Stainless Door Lever Handle */}
        <group ref={doorHandlePivotRef} position={[1.27, 1.08, 0.11]}>
          <mesh position={[-0.06, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.012, 0.012, 0.14, 16]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.18} metalness={0.94} />
          </mesh>
        </group>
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
            {/* Conical Kevlar Woofer + Phase Plug (Sound-Reactive Piston) + Hairline Anodized Trim Ring */}
            <group
              ref={(el) => {
                speakerWooferRefs.current[idx] = el;
              }}
            >
              <mesh position={[0, -0.022, 0.105]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.058, 0.032, 0.016, 28]} />
                <meshStandardMaterial color="#090c14" roughness={0.58} metalness={0.25} />
              </mesh>
              <mesh position={[0, -0.022, 0.104]}>
                <sphereGeometry args={[0.016, 16, 12]} />
                <meshStandardMaterial color="#334155" roughness={0.25} metalness={0.85} />
              </mesh>
            </group>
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
            [0, 1, 2, 3].map((col) => {
              const idx = row * 4 + col;
              return (
                <mesh
                  key={`${row}-${col}`}
                  position={[-0.032 + col * 0.021, 0.014, -0.02 + row * 0.02]}
                >
                  <boxGeometry args={[0.014, 0.006, 0.014]} />
                  <meshStandardMaterial
                    ref={(el) => {
                      macroMatRefs.current[idx] = el;
                    }}
                    color={(row + col) % 2 === 0 ? "#22d3ee" : "#a78bfa"}
                    emissive={(row + col) % 2 === 0 ? "#22d3ee" : "#a78bfa"}
                    emissiveIntensity={1.25}
                    toneMapped={false}
                  />
                </mesh>
              );
            })
          )}
        </group>

        {/* Matte Ceramic Coffee Mug + Rising Wispy Steam Sprites */}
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
          {[0, 1, 2, 3, 4, 5].map((sIdx) => (
            <mesh
              key={sIdx}
              ref={(el) => {
                steamMeshRefs.current[sIdx] = el;
              }}
              position={[0, 0.1 + sIdx * 0.03, 0]}
            >
              <planeGeometry args={[0.048, 0.048]} />
              <meshBasicMaterial
                ref={(el) => {
                  steamMatRefs.current[sIdx] = el;
                }}
                map={assets.steamTex}
                transparent
                opacity={0.14}
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
          ))}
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

        {/* CNC Aluminum Rotary Volume Dial / Studio Knob (Next to Wrist Rest) */}
        <group position={[-0.25, 0.793, -1.734]}>
          <mesh position={[0, 0.005, 0]}>
            <cylinderGeometry args={[0.026, 0.028, 0.01, 24]} />
            <meshStandardMaterial color="#181f2c" roughness={0.4} metalness={0.85} />
          </mesh>
          <mesh position={[0, 0.015, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 0.014, 24]} />
            <meshStandardMaterial
              color="#cbd5e1"
              map={assets.metalMaps.map}
              roughnessMap={assets.metalMaps.roughnessMap}
              roughness={0.35}
              metalness={0.92}
            />
          </mesh>
          <mesh position={[0, 0.011, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.025, 0.0018, 8, 24]} />
            <meshStandardMaterial
              color="#22d3ee"
              emissive="#22d3ee"
              emissiveIntensity={1.15}
              toneMapped={false}
            />
          </mesh>
        </group>

        {/* Articulated Broadcast Microphone Boom Arm + Studio Capsule + Shock Mount */}
        <group position={[-0.76, 0.785, -2.44]}>
          {/* Heavy CNC Desk Clamp */}
          <RoundedBox args={[0.048, 0.04, 0.052]} radius={0.006} smoothness={2} position={[0, 0.018, 0]}>
            <meshStandardMaterial color="#161b26" roughness={0.35} metalness={0.88} />
          </RoundedBox>
          {/* Lower Arm Segment */}
          <mesh position={[0.02, 0.19, 0.04]} rotation={[0.24, 0, -0.1]}>
            <boxGeometry args={[0.014, 0.36, 0.018]} />
            <meshStandardMaterial
              color="#cbd5e1"
              map={assets.metalMaps.map}
              roughnessMap={assets.metalMaps.roughnessMap}
              roughness={0.45}
              metalness={0.88}
            />
          </mesh>
          {/* Upper Boom Segment + Spring Hub */}
          <mesh position={[0.04, 0.36, 0.085]}>
            <cylinderGeometry args={[0.012, 0.012, 0.024, 14]} />
            <meshStandardMaterial color="#334155" roughness={0.3} metalness={0.9} />
          </mesh>
          <mesh position={[0.08, 0.39, 0.23]} rotation={[1.38, 0, -0.25]}>
            <boxGeometry args={[0.012, 0.32, 0.015]} />
            <meshStandardMaterial color="#1e2636" roughness={0.38} metalness={0.86} />
          </mesh>
          {/* Suspended Dynamic Studio Microphone (SM7B Style) */}
          <group position={[0.12, 0.355, 0.38]} rotation={[0.45, 0.32, 0]}>
            <mesh position={[0, 0.032, 0]}>
              <torusGeometry args={[0.026, 0.003, 8, 18, Math.PI]} />
              <meshStandardMaterial color="#64748b" roughness={0.28} metalness={0.9} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.021, 0.021, 0.11, 18]} />
              <meshStandardMaterial color="#121622" roughness={0.48} metalness={0.72} />
            </mesh>
            <mesh position={[0, 0, 0.068]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.024, 0.022, 0.048, 18]} />
              <meshStandardMaterial color="#090c12" roughness={0.94} metalness={0.05} />
            </mesh>
            <mesh position={[0, 0, 0.03]}>
              <torusGeometry args={[0.022, 0.0022, 8, 20]} />
              <meshStandardMaterial
                color="#22d3ee"
                emissive="#22d3ee"
                emissiveIntensity={1.1}
                toneMapped={false}
              />
            </mesh>
          </group>
        </group>

        {/* Compact Bladeless Desk Cooling Air-Purifier Tower (Back-Right Desk Corner) */}
        <group position={[1.68, 0.785, -2.26]}>
          <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.16, 0.16]} />
            <meshBasicMaterial map={assets.shadowTex} transparent opacity={0.6} depthWrite={false} />
          </mesh>
          <mesh position={[0, 0.045, 0]}>
            <cylinderGeometry args={[0.046, 0.048, 0.09, 22]} />
            <meshStandardMaterial
              color="#cbd5e1"
              map={assets.metalMaps.map}
              roughnessMap={assets.metalMaps.roughnessMap}
              roughness={0.48}
              metalness={0.85}
            />
          </mesh>
          <mesh position={[0, 0.135, 0]}>
            <cylinderGeometry args={[0.042, 0.045, 0.09, 22, 1, true]} />
            <meshStandardMaterial color="#151b28" roughness={0.4} metalness={0.78} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 0.181, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.042, 0.0025, 8, 24]} />
            <meshStandardMaterial
              color="#22d3ee"
              emissive="#22d3ee"
              emissiveIntensity={1.25}
              toneMapped={false}
            />
          </mesh>
          {/* Continuously Spinning Internal Turbine Rotor */}
          <group ref={airTurbineRef} position={[0, 0.135, 0]}>
            {[0, 1, 2, 3].map((fIdx) => (
              <mesh key={fIdx} rotation={[0, (fIdx * Math.PI) / 4, 0]}>
                <boxGeometry args={[0.07, 0.075, 0.003]} />
                <meshStandardMaterial color="#334155" roughness={0.35} metalness={0.85} />
              </mesh>
            ))}
          </group>
        </group>

        {/* Under-Desk Studio Subwoofer on Brass Isolation Feet */}
        <group position={[0.92, 0.005, -2.26]}>
          <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.52, 0.54]} />
            <meshBasicMaterial map={assets.shadowTex} transparent opacity={0.78} depthWrite={false} />
          </mesh>
          {[
            [-0.13, 0.012, -0.14],
            [0.13, 0.012, -0.14],
            [-0.13, 0.012, 0.14],
            [0.13, 0.012, 0.14],
          ].map(([fx, fy, fz], idx) => (
            <mesh key={idx} position={[fx, fy, fz]}>
              <cylinderGeometry args={[0.008, 0.014, 0.024, 12]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.25} metalness={0.92} />
            </mesh>
          ))}
          <RoundedBox args={[0.34, 0.36, 0.36]} radius={0.014} smoothness={4} position={[0, 0.2, 0]}>
            <meshStandardMaterial
              color="#ffffff"
              map={assets.walnutMaps.map}
              bumpMap={assets.walnutMaps.bumpMap}
              bumpScale={0.005}
              roughnessMap={assets.walnutMaps.roughnessMap}
              roughness={0.84}
              metalness={0.16}
            />
          </RoundedBox>
          {/* Matte Obsidian Front Woofer Driver & Flared Port */}
          <mesh position={[0, 0.22, 0.182]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.105, 0.065, 0.012, 28]} />
            <meshStandardMaterial color="#090c14" roughness={0.62} metalness={0.25} />
          </mesh>
          <mesh position={[0, 0.075, 0.183]}>
            <boxGeometry args={[0.2, 0.024, 0.006]} />
            <meshStandardMaterial color="#05070b" roughness={0.95} />
          </mesh>
        </group>

        {/* Brushed Desk Cable Grommet Rings */}
        {[-0.64, 0.64].map((gx) => (
          <mesh key={gx} position={[gx, 0.786, -2.42]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.018, 0.028, 20]} />
            <meshStandardMaterial color="#64748b" roughness={0.3} metalness={0.9} />
          </mesh>
        ))}

        {/* Wesker Modern Desk Neuron Core Hologram */}
        <group position={[-0.56, 0.785, -2.26]}>
          {/* Brushed Titanium Circular Pedestal */}
          <mesh position={[0, 0.008, 0]}>
            <cylinderGeometry args={[0.044, 0.05, 0.016, 24]} />
            <meshStandardMaterial
              color="#cbd5e1"
              map={assets.metalMaps.map}
              roughnessMap={assets.metalMaps.roughnessMap}
              roughness={0.35}
              metalness={0.9}
            />
          </mesh>
          {/* Base Cyan Hologram Emitter Ring */}
          <mesh position={[0, 0.017, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.036, 0.0022, 8, 28]} />
            <meshStandardMaterial
              color="#22d3ee"
              emissive="#22d3ee"
              emissiveIntensity={1.5}
              toneMapped={false}
            />
          </mesh>
          {/* Outer Neural Orbit Ring */}
          <mesh ref={deskGyroOuterRef} position={[0, 0.068, 0]}>
            <torusGeometry args={[0.046, 0.0022, 10, 32]} />
            <meshStandardMaterial
              color="#38bdf8"
              emissive="#38bdf8"
              emissiveIntensity={1.1}
              toneMapped={false}
            />
          </mesh>
          {/* Inner Cross-Synapse Violet Ring */}
          <mesh ref={deskGyroMidRef} position={[0, 0.068, 0]}>
            <torusGeometry args={[0.034, 0.002, 10, 28]} />
            <meshStandardMaterial
              color="#a78bfa"
              emissive="#8b5cf6"
              emissiveIntensity={1.2}
              toneMapped={false}
            />
          </mesh>
          {/* Rotating Central Neuron Sphere + 4 Synaptic Satellite Nodes */}
          <group ref={deskGyroCoreRef} position={[0, 0.068, 0]}>
            <mesh>
              <sphereGeometry args={[0.014, 18, 18]} />
              <meshStandardMaterial
                ref={neuronCoreMatRef}
                color="#67e8f9"
                emissive="#22d3ee"
                emissiveIntensity={1.4}
                toneMapped={false}
              />
            </mesh>
            {[0, 1, 2, 3].map((nIdx) => {
              const ang = (nIdx / 4) * Math.PI * 2;
              return (
                <mesh
                  key={nIdx}
                  position={[
                    Math.cos(ang) * 0.034,
                    Math.sin(ang * 2) * 0.012,
                    Math.sin(ang) * 0.034,
                  ]}
                >
                  <sphereGeometry args={[0.0042, 10, 10]} />
                  <meshStandardMaterial
                    color={nIdx % 2 === 0 ? "#38bdf8" : "#c4b5fd"}
                    emissive={nIdx % 2 === 0 ? "#38bdf8" : "#a78bfa"}
                    emissiveIntensity={1.6}
                    toneMapped={false}
                  />
                </mesh>
              );
            })}
          </group>
        </group>

        {/* Studio Control Surface Tablet with Animated 10-Band 3D EQ Telemetry */}
        <group position={[0.74, 0.785, -2.02]} rotation={[0, -0.22, 0]}>
          <RoundedBox args={[0.14, 0.01, 0.085]} radius={0.003} smoothness={2} position={[0, 0.005, 0]}>
            <meshStandardMaterial color="#161b26" roughness={0.35} metalness={0.85} />
          </RoundedBox>
          <group position={[0, 0.052, -0.005]} rotation={[-0.42, 0, 0]}>
            <RoundedBox args={[0.165, 0.105, 0.008]} radius={0.004} smoothness={3}>
              <meshStandardMaterial
                color="#cbd5e1"
                map={assets.metalMaps.map}
                roughnessMap={assets.metalMaps.roughnessMap}
                roughness={0.42}
                metalness={0.88}
              />
            </RoundedBox>
            <mesh position={[0, 0, 0.0045]}>
              <planeGeometry args={[0.15, 0.09]} />
              <meshStandardMaterial color="#070a12" roughness={0.2} />
            </mesh>
            {Array.from({ length: 10 }).map((_, bIdx) => (
              <mesh
                key={bIdx}
                ref={(el) => {
                  eqBarRefs.current[bIdx] = el;
                }}
                position={[-0.054 + bIdx * 0.012, -0.022, 0.006]}
              >
                <boxGeometry args={[0.0065, 0.045, 0.002]} />
                <meshStandardMaterial
                  color={bIdx % 2 === 0 ? "#22d3ee" : "#a78bfa"}
                  emissive={bIdx % 2 === 0 ? "#22d3ee" : "#a78bfa"}
                  emissiveIntensity={1.35}
                  toneMapped={false}
                />
              </mesh>
            ))}
          </group>
        </group>
      </group>

      {/* ==================== STATION 1: ULTRAWIDE MONITOR + WINDOWS 11 OS ==================== */}
      <group position={[0, 1.32, -2.38]}>
        {/* Rear Ambilight Bias Strip casting glow onto Smoked-Walnut Acoustic Wall */}
        <mesh position={[0, 0, -0.036]}>
          <boxGeometry args={[1.42, 0.44, 0.008]} />
          <meshStandardMaterial
            ref={monitorBiasMatRef}
            color="#22d3ee"
            emissive="#22d3ee"
            emissiveIntensity={0.88}
            toneMapped={false}
          />
        </mesh>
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
            map={assets.monitorStandbyTex}
            emissiveMap={assets.monitorStandbyTex}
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
      <PcTower
        activeSkillCategory={activeSkillCategory}
        isInteractingWithRig={isInteractingWithRig}
        isLowPowerGpu={isLowPowerGpu}
        onEnterRigMode={onEnterRigMode}
      />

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
              map={assets.laptopStandbyTex}
              emissiveMap={assets.laptopStandbyTex}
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

      {/* ==================== WALL SPLIT AC UNIT (BACK RIGHT WALL) ==================== */}
      <group position={[2.05, 2.96, -3.64]}>
        <RoundedBox args={[1.14, 0.29, 0.22]} radius={0.028} smoothness={3}>
          <meshStandardMaterial
            color="#e2e8f0"
            roughness={0.34}
            metalness={0.28}
          />
        </RoundedBox>
        {/* Top Intake Metallic Trim */}
        <mesh position={[0, 0.146, 0]}>
          <boxGeometry args={[1.06, 0.012, 0.16]} />
          <meshStandardMaterial
            color="#94a3b8"
            roughness={0.42}
            metalness={0.82}
          />
        </mesh>
        {/* Dark Lower Airflow Exhaust Slot */}
        <mesh position={[0, -0.125, 0.06]}>
          <boxGeometry args={[1.02, 0.04, 0.08]} />
          <meshStandardMaterial color="#090d16" roughness={0.8} metalness={0.2} />
        </mesh>
        {/* Animated Motorized Swing Louver Blade */}
        <mesh ref={acVaneRef} position={[0, -0.132, 0.095]}>
          <boxGeometry args={[1.0, 0.01, 0.048]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.3} metalness={0.45} />
        </mesh>
        {/* Digital Front LED Temperature Fascia */}
        <mesh position={[0.31, -0.02, 0.112]}>
          <planeGeometry args={[0.31, 0.096]} />
          <meshStandardMaterial
            map={acDisplayTex}
            emissiveMap={acDisplayTex}
            emissive="#ffffff"
            emissiveIntensity={deviceState.acOn ? 1.25 : 0.45}
            roughness={0.18}
          />
        </mesh>
      </group>

      {/* ==================== 5-BLADE MATTE STUDIO CEILING FAN ==================== */}
      <group position={[0, 3.44, 0.25]}>
        {/* Upper Canopy & Titanium Downrod */}
        <mesh position={[0, 0.12, 0]}>
          <cylinderGeometry args={[0.075, 0.09, 0.05, 24]} />
          <meshStandardMaterial
            color="#94a3b8"
            map={assets.metalMaps.map}
            roughnessMap={assets.metalMaps.roughnessMap}
            roughness={0.42}
            metalness={0.88}
          />
        </mesh>
        <mesh position={[0, -0.01, 0]}>
          <cylinderGeometry args={[0.022, 0.022, 0.24, 16]} />
          <meshStandardMaterial color="#475569" roughness={0.35} metalness={0.86} />
        </mesh>

        {/* Rotating Motor Hub & 5 Aerodynamic Pitched Blades */}
        <group ref={ceilingFanRef} position={[0, -0.14, 0]}>
          <mesh>
            <cylinderGeometry args={[0.135, 0.135, 0.075, 28]} />
            <meshStandardMaterial color="#161b26" roughness={0.35} metalness={0.82} />
          </mesh>
          <mesh position={[0, -0.038, 0]}>
            <cylinderGeometry args={[0.065, 0.055, 0.018, 24]} />
            <meshStandardMaterial
              color="#22d3ee"
              emissive="#22d3ee"
              emissiveIntensity={deviceState.fanSpeed > 0 ? 1.1 : 0.22}
              toneMapped={false}
            />
          </mesh>
          {[0, 1, 2, 3, 4].map((bIdx) => {
            const angle = (bIdx / 5) * Math.PI * 2;
            return (
              <group key={bIdx} rotation={[0, angle, 0]}>
                <mesh position={[0.38, 0, 0]} rotation={[0.19, 0, 0]}>
                  <boxGeometry args={[0.56, 0.012, 0.135]} />
                  <meshStandardMaterial
                    color="#1c2333"
                    roughness={0.42}
                    metalness={0.68}
                  />
                </mesh>
              </group>
            );
          })}
        </group>
      </group>

      {/* ==================== STATION 4: WESKER HOLOGRAPHIC GLASS SCREEN & TROPHIES (RIGHT WALL) ==================== */}
      <group position={[3.94, 1.98, -1.35]} rotation={[0, -Math.PI / 2, 0]}>
        {/* Architectural Rear Spine Frame + Titanium Standoff Mounts */}
        <RoundedBox args={[2.38, 1.28, 0.026]} radius={0.01} smoothness={3} position={[0, 0, -0.025]}>
          <meshStandardMaterial color="#0b101b" roughness={0.55} metalness={0.7} />
        </RoundedBox>
        {[
          [-1.08, 0.56],
          [1.08, 0.56],
          [-1.08, -0.56],
          [1.08, -0.56],
        ].map(([sx, sy], sIdx) => (
          <mesh key={sIdx} position={[sx, sy, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.018, 0.02, 0.075, 16]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.3} metalness={0.92} />
          </mesh>
        ))}

        {/* Top & Bottom Edge-Lit Holo Projector Rails */}
        <mesh position={[0, 0.635, 0.058]}>
          <boxGeometry args={[2.32, 0.018, 0.028]} />
          <meshStandardMaterial
            color="#22d3ee"
            emissive="#22d3ee"
            emissiveIntensity={1.6}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0, -0.635, 0.058]}>
          <boxGeometry args={[2.32, 0.018, 0.028]} />
          <meshStandardMaterial
            color="#8b5cf6"
            emissive="#8b5cf6"
            emissiveIntensity={1.4}
            toneMapped={false}
          />
        </mesh>

        {/* Translucent Floating Holographic Glass Sheet (glare-free tinted edge-lit glass) */}
        <mesh position={[0, 0, 0.058]}>
          <boxGeometry args={[2.32, 1.24, 0.014]} />
          <meshStandardMaterial
            color="#071a30"
            transparent
            opacity={0.16}
            roughness={0.68}
            metalness={0.18}
          />
        </mesh>

        {/* Live Projected Wesker Neuron & Paginated Certificates Screen (glare-free unlit holo projection) */}
        <mesh
          position={[0, 0, 0.068]}
          visible={!isInteractingWithGlass}
          onClick={(e) => {
            if (!isInteractingWithGlass) {
              e.stopPropagation();
              onEnterGlassMode();
            }
          }}
          onPointerOver={(e) => {
            if (!isInteractingWithGlass) {
              e.stopPropagation();
              document.body.style.cursor = "pointer";
            }
          }}
          onPointerOut={() => {
            document.body.style.cursor = "auto";
          }}
        >
          <planeGeometry args={[2.24, 1.12]} />
          <meshBasicMaterial
            map={weskerGlassTex}
            transparent
            opacity={0.96}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>

        {/* Interactive DOM Holographic Glass Overlay mounted when focused */}
        <ScreenOsSync
          id="glass"
          active={isInteractingWithGlass}
          distanceFactor={0.8}
          position={[0, 0, 0.072]}
        />

        {/* Right Flanking Hovering Cyan Octahedron Trophy */}
        <group position={[1.34, 0.22, 0.14]}>
          <mesh position={[0, -0.1, 0]}>
            <boxGeometry args={[0.16, 0.04, 0.16]} />
            <meshStandardMaterial color="#1e2638" roughness={0.25} metalness={0.9} />
          </mesh>
          <group
            ref={octaTrophyRef}
            position={[0, 0.05, 0]}
            rotation={[0.2, 0.4, 0.1]}
            onPointerOver={(e) => {
              e.stopPropagation();
              trophyHoverRef.current.octa = true;
              document.body.style.cursor = "pointer";
            }}
            onPointerOut={() => {
              trophyHoverRef.current.octa = false;
              document.body.style.cursor = "auto";
            }}
          >
            <mesh>
              <octahedronGeometry args={[0.11, 0]} />
              <meshStandardMaterial
                ref={octaMatRef}
                color="#67e8f9"
                emissive="#22d3ee"
                emissiveIntensity={1.3}
                roughness={0.12}
                metalness={0.35}
              />
            </mesh>
          </group>
        </group>

        {/* Left Flanking Hovering Violet Dodecahedron Trophy */}
        <group position={[-1.34, 0, 0.14]}>
          <mesh position={[0, -0.54, 0]}>
            <boxGeometry args={[0.16, 0.04, 0.16]} />
            <meshStandardMaterial color="#1e2638" roughness={0.25} metalness={0.9} />
          </mesh>
          <mesh
            ref={dodecTrophyRef}
            position={[0, -0.4, 0]}
            rotation={[0, 0.45, 0]}
            onPointerOver={(e) => {
              e.stopPropagation();
              trophyHoverRef.current.dodec = true;
              document.body.style.cursor = "pointer";
            }}
            onPointerOut={() => {
              trophyHoverRef.current.dodec = false;
              document.body.style.cursor = "auto";
            }}
          >
            <dodecahedronGeometry args={[0.11, 0]} />
            <meshStandardMaterial
              ref={dodecMatRef}
              color="#c4b5fd"
              emissive="#8b5cf6"
              emissiveIntensity={1.2}
              roughness={0.18}
              metalness={0.5}
            />
          </mesh>
        </group>
      </group>

      {/* Atmospheric Floating Motes (disabled on mobile GPUs to save fillrate) */}
      {!isLowPowerGpu && (
        <points ref={dustPointsRef} geometry={assets.dustGeo} material={assets.dustMat} />
      )}
    </>
  );
}
