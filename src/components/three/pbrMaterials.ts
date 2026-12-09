import * as THREE from "three";

function seeded(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export interface PbrMapSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  dispose: () => void;
}

function makeTexture(
  canvas: HTMLCanvasElement,
  isSrgb: boolean,
  rx = 1,
  ry = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isSrgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 4;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Smoked dark walnut / carbon-oak PBR grain maps (color + bump + roughness)
 */
export function createSmokedWalnutMaps(rx = 2, ry = 1): PbrMapSet {
  const size = 512;
  const col = document.createElement("canvas");
  const bmp = document.createElement("canvas");
  const rgh = document.createElement("canvas");
  col.width = bmp.width = rgh.width = size;
  col.height = bmp.height = rgh.height = size;

  const cCtx = col.getContext("2d");
  const bCtx = bmp.getContext("2d");
  const rCtx = rgh.getContext("2d");

  if (cCtx && bCtx && rCtx) {
    cCtx.fillStyle = "#1b1e28";
    cCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = "#808080";
    bCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = "#787878";
    rCtx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y += 2) {
      const n = seeded(y * 1.7);
      const tone = Math.sin(y * 0.08 + n * 2.5) * 0.5 + 0.5;
      cCtx.fillStyle = `rgba(${28 + Math.round(tone * 14)}, ${
        31 + Math.round(tone * 14)
      }, ${42 + Math.round(tone * 18)}, 0.45)`;
      cCtx.fillRect(0, y, size, 2);

      const bv = Math.round(115 + tone * 34);
      bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bCtx.fillRect(0, y, size, 2);

      const rv = Math.round(100 + (1 - tone) * 58);
      rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rCtx.fillRect(0, y, size, 2);
    }

    // Fine wood pores
    for (let i = 0; i < 650; i++) {
      const px = seeded(i * 3 + 1) * size;
      const py = seeded(i * 3 + 2) * size;
      const pw = 14 + seeded(i * 3 + 3) * 48;
      cCtx.fillStyle = "rgba(8, 10, 14, 0.32)";
      cCtx.fillRect(px, py, pw, 1.5);
      bCtx.fillStyle = "rgba(65, 65, 65, 0.55)";
      bCtx.fillRect(px, py, pw, 1.5);
      rCtx.fillStyle = "rgba(185, 185, 185, 0.45)";
      rCtx.fillRect(px, py, pw, 1.5);
    }
  }

  const map = makeTexture(col, true, rx, ry);
  const bumpMap = makeTexture(bmp, false, rx, ry);
  const roughnessMap = makeTexture(rgh, false, rx, ry);

  return {
    map,
    bumpMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * Brushed anodized gunmetal / titanium micro-streak maps
 */
export function createBrushedMetalMaps(rx = 2, ry = 2): PbrMapSet {
  const size = 256;
  const col = document.createElement("canvas");
  const bmp = document.createElement("canvas");
  const rgh = document.createElement("canvas");
  col.width = bmp.width = rgh.width = size;
  col.height = bmp.height = rgh.height = size;

  const cCtx = col.getContext("2d");
  const bCtx = bmp.getContext("2d");
  const rCtx = rgh.getContext("2d");

  if (cCtx && bCtx && rCtx) {
    cCtx.fillStyle = "#1d2433";
    cCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = "#808080";
    bCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = "#565656";
    rCtx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y++) {
      const v = seeded(y * 7.3);
      const bright = Math.round(24 + v * 16);
      cCtx.fillStyle = `rgb(${bright}, ${bright + 6}, ${bright + 16})`;
      cCtx.fillRect(0, y, size, 1);

      const bv = Math.round(118 + v * 22);
      bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bCtx.fillRect(0, y, size, 1);

      const rv = Math.round(70 + v * 45);
      rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rCtx.fillRect(0, y, size, 1);
    }
  }

  const map = makeTexture(col, true, rx, ry);
  const bumpMap = makeTexture(bmp, false, rx, ry);
  const roughnessMap = makeTexture(rgh, false, rx, ry);

  return {
    map,
    bumpMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * Woven charcoal upholstery / duvet fabric maps
 */
export function createLinenFabricMaps(rx = 4, ry = 4): PbrMapSet {
  const size = 256;
  const col = document.createElement("canvas");
  const bmp = document.createElement("canvas");
  const rgh = document.createElement("canvas");
  col.width = bmp.width = rgh.width = size;
  col.height = bmp.height = rgh.height = size;

  const cCtx = col.getContext("2d");
  const bCtx = bmp.getContext("2d");
  const rCtx = rgh.getContext("2d");

  if (cCtx && bCtx && rCtx) {
    cCtx.fillStyle = "#22293a";
    cCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = "#7c7c7c";
    bCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = "#dcdcdc";
    rCtx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y += 4) {
      cCtx.fillStyle =
        y % 8 === 0 ? "rgba(255,255,255,0.045)" : "rgba(0,0,0,0.14)";
      cCtx.fillRect(0, y, size, 2);
      bCtx.fillStyle = y % 8 === 0 ? "#9c9c9c" : "#626262";
      bCtx.fillRect(0, y, size, 2);
    }
    for (let x = 0; x < size; x += 4) {
      cCtx.fillStyle =
        x % 8 === 0 ? "rgba(180,198,225,0.035)" : "rgba(0,0,0,0.1)";
      cCtx.fillRect(x, 0, 2, size);
      bCtx.fillStyle = x % 8 === 0 ? "#a4a4a4" : "#686868";
      bCtx.fillRect(x, 0, 2, size);
    }
  }

  const map = makeTexture(col, true, rx, ry);
  const bumpMap = makeTexture(bmp, false, rx, ry);
  const roughnessMap = makeTexture(rgh, false, rx, ry);

  return {
    map,
    bumpMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * Honed architectural slate floor tile maps (micro-stone speckle + tile grout)
 */
export function createSlateTileMaps(rx = 8, ry = 8): PbrMapSet {
  const size = 512;
  const col = document.createElement("canvas");
  const bmp = document.createElement("canvas");
  const rgh = document.createElement("canvas");
  col.width = bmp.width = rgh.width = size;
  col.height = bmp.height = rgh.height = size;

  const cCtx = col.getContext("2d");
  const bCtx = bmp.getContext("2d");
  const rCtx = rgh.getContext("2d");

  if (cCtx && bCtx && rCtx) {
    cCtx.fillStyle = "#121620";
    cCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = "#888888";
    bCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = "#686868";
    rCtx.fillRect(0, 0, size, size);

    // Subtle stone speckles
    for (let i = 0; i < 1600; i++) {
      const px = seeded(i * 5 + 1) * size;
      const py = seeded(i * 5 + 2) * size;
      const r = 1 + seeded(i * 5 + 3) * 3;
      const shade = seeded(i * 5 + 4);
      cCtx.fillStyle =
        shade > 0.5 ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.16)";
      cCtx.fillRect(px, py, r, r);

      const bv = Math.round(120 + shade * 28);
      bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bCtx.fillRect(px, py, r, r);

      const rv = Math.round(78 + shade * 62);
      rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rCtx.fillRect(px, py, r, r);
    }

    // Tile grout seams
    cCtx.strokeStyle = "#080a0f";
    cCtx.lineWidth = 4;
    cCtx.strokeRect(2, 2, size - 4, size - 4);
    cCtx.beginPath();
    cCtx.moveTo(size / 2, 0);
    cCtx.lineTo(size / 2, size);
    cCtx.moveTo(0, size / 2);
    cCtx.lineTo(size, size / 2);
    cCtx.stroke();

    bCtx.strokeStyle = "#363636";
    bCtx.lineWidth = 4;
    bCtx.strokeRect(2, 2, size - 4, size - 4);
    bCtx.beginPath();
    bCtx.moveTo(size / 2, 0);
    bCtx.lineTo(size / 2, size);
    bCtx.moveTo(0, size / 2);
    bCtx.lineTo(size, size / 2);
    bCtx.stroke();

    rCtx.strokeStyle = "#e0e0e0";
    rCtx.lineWidth = 4;
    rCtx.strokeRect(2, 2, size - 4, size - 4);
  }

  const map = makeTexture(col, true, rx, ry);
  const bumpMap = makeTexture(bmp, false, rx, ry);
  const roughnessMap = makeTexture(rgh, false, rx, ry);

  return {
    map,
    bumpMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * Detailed ATX Motherboard PCB silkscreen + traces texture
 */
export function createMotherboardPcbTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#0d111a";
    ctx.fillRect(0, 0, 512, 512);

    // Subtle matte carbon diagonal hatch
    ctx.strokeStyle = "rgba(255,255,255,0.03)";
    ctx.lineWidth = 1;
    for (let i = -512; i < 1024; i += 14) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 512, 512);
      ctx.stroke();
    }

    // Gold/copper PCB traces
    ctx.strokeStyle = "rgba(56, 189, 248, 0.22)";
    ctx.lineWidth = 1.5;
    for (let y = 120; y < 440; y += 16) {
      ctx.beginPath();
      ctx.moveTo(140, y);
      ctx.lineTo(290, y);
      ctx.lineTo(318, y + 18);
      ctx.lineTo(430, y + 18);
      ctx.stroke();
    }

    // Silkscreen markings & PCIe slot lines
    ctx.strokeStyle = "rgba(203, 213, 225, 0.35)";
    ctx.lineWidth = 2;
    ctx.strokeRect(16, 16, 480, 480);

    ctx.fillStyle = "rgba(148, 163, 184, 0.45)";
    ctx.font = "700 18px monospace";
    ctx.fillText("X870E // JAINAM PRO", 36, 466);

    // Audio / VRM capacitor dots
    for (let c = 0; c < 10; c++) {
      ctx.fillStyle = c % 2 === 0 ? "#cbd5e1" : "#f59e0b";
      ctx.beginPath();
      ctx.arc(46, 280 + c * 18, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Shared soft radial ambient occlusion contact shadow texture (zero dynamic shadow-map cost)
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 124);
    grad.addColorStop(0, "rgba(2, 4, 9, 0.72)");
    grad.addColorStop(0.55, "rgba(2, 4, 9, 0.32)");
    grad.addColorStop(1, "rgba(2, 4, 9, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Door smart keypad texture
 */
export function createDoorKeypadTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 192;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#080c14";
    ctx.fillRect(0, 0, 128, 192);
    ctx.fillStyle = "#22d3ee";
    ctx.font = "700 18px monospace";
    ctx.textAlign = "center";
    ctx.fillText("ACCESS", 64, 42);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "600 13px monospace";
    ctx.fillText("STUDIO 01", 64, 62);

    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        ctx.fillStyle = "rgba(34, 211, 238, 0.25)";
        ctx.fillRect(24 + c * 28, 86 + r * 28, 20, 20);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Moody midnight architectural skyline texture for the studio window backdrop
 */
export function createNightSkylineTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    // Deep nocturnal sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, 512);
    sky.addColorStop(0, "#040711");
    sky.addColorStop(0.55, "#091428");
    sky.addColorStop(0.88, "#102344");
    sky.addColorStop(1, "#142c54");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle soft moon glow (upper-left)
    const moonGlow = ctx.createRadialGradient(118, 108, 8, 118, 108, 96);
    moonGlow.addColorStop(0, "rgba(224, 242, 254, 0.52)");
    moonGlow.addColorStop(0.28, "rgba(96, 165, 250, 0.18)");
    moonGlow.addColorStop(1, "rgba(15, 23, 42, 0)");
    ctx.fillStyle = moonGlow;
    ctx.fillRect(0, 0, 240, 240);

    // Subtle starfield
    for (let i = 0; i < 65; i++) {
      const sx = seeded(i * 4 + 1) * 512;
      const sy = seeded(i * 4 + 2) * 260;
      const alpha = 0.18 + seeded(i * 4 + 3) * 0.45;
      ctx.fillStyle = `rgba(226, 232, 240, ${alpha.toFixed(2)})`;
      ctx.fillRect(sx, sy, 1.5, 1.5);
    }

    // Distant mid-ground towers
    const farBuildings = [
      { x: 10, w: 58, h: 175 },
      { x: 74, w: 46, h: 215 },
      { x: 128, w: 68, h: 165 },
      { x: 204, w: 54, h: 245 },
      { x: 266, w: 72, h: 190 },
      { x: 348, w: 48, h: 230 },
      { x: 404, w: 62, h: 185 },
      { x: 472, w: 42, h: 210 },
    ];
    farBuildings.forEach((b, bIdx) => {
      const y = 512 - b.h;
      ctx.fillStyle = "#080f1d";
      ctx.fillRect(b.x, y, b.w, b.h);
      for (let wy = y + 14; wy < 495; wy += 12) {
        for (let wx = b.x + 8; wx < b.x + b.w - 8; wx += 9) {
          const r = seeded(bIdx * 97 + wy * 7 + wx);
          if (r > 0.78) {
            ctx.fillStyle =
              r > 0.91 ? "rgba(251, 191, 36, 0.35)" : "rgba(125, 211, 252, 0.25)";
            ctx.fillRect(wx, wy, 3.5, 5);
          }
        }
      }
    });

    // Darker foreground silhouettes
    const nearBuildings = [
      { x: 0, w: 78, h: 130 },
      { x: 96, w: 84, h: 155 },
      { x: 212, w: 96, h: 145 },
      { x: 332, w: 82, h: 168 },
      { x: 432, w: 80, h: 138 },
    ];
    nearBuildings.forEach((b, bIdx) => {
      const y = 512 - b.h;
      ctx.fillStyle = "#04070e";
      ctx.fillRect(b.x, y, b.w, b.h);
      for (let wy = y + 16; wy < 500; wy += 14) {
        for (let wx = b.x + 10; wx < b.x + b.w - 10; wx += 11) {
          const r = seeded(bIdx * 131 + wy * 11 + wx);
          if (r > 0.72) {
            ctx.fillStyle =
              r > 0.88 ? "rgba(253, 224, 71, 0.42)" : "rgba(56, 189, 248, 0.32)";
            ctx.fillRect(wx, wy, 4, 6);
          }
        }
      }
    });
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Soft radial wispy steam puff sprite texture for coffee mug steam animation
 */
export function createSteamPuffTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
    grad.addColorStop(0, "rgba(226, 232, 240, 0.55)");
    grad.addColorStop(0.45, "rgba(203, 213, 225, 0.22)");
    grad.addColorStop(1, "rgba(203, 213, 225, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
