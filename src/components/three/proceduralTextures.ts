import * as THREE from "three";

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  if (repeatX !== 1 || repeatY !== 1) {
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(repeatX, repeatY);
  }
  texture.needsUpdate = true;
  return texture;
}

export function createUltrawideScreenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 384;
  const ctx = canvas.getContext("2d");
  if (!ctx) return finalizeTexture(canvas);

  // Obsidian display base
  const bg = ctx.createLinearGradient(0, 0, 1024, 384);
  bg.addColorStop(0, "#05070d");
  bg.addColorStop(0.5, "#090d18");
  bg.addColorStop(1, "#080612");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 384);

  // Subtle ambient glow pools
  const cyanPool = ctx.createRadialGradient(340, 190, 10, 340, 190, 260);
  cyanPool.addColorStop(0, "rgba(34, 211, 238, 0.22)");
  cyanPool.addColorStop(1, "rgba(34, 211, 238, 0)");
  ctx.fillStyle = cyanPool;
  ctx.fillRect(0, 0, 1024, 384);

  const violetPool = ctx.createRadialGradient(780, 150, 10, 780, 150, 220);
  violetPool.addColorStop(0, "rgba(139, 92, 246, 0.22)");
  violetPool.addColorStop(1, "rgba(139, 92, 246, 0)");
  ctx.fillStyle = violetPool;
  ctx.fillRect(0, 0, 1024, 384);

  // Subtle grid
  ctx.strokeStyle = "rgba(255, 255, 255, 0.04)";
  ctx.lineWidth = 1;
  for (let x = 0; x <= 1024; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 384);
    ctx.stroke();
  }
  for (let y = 0; y <= 384; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y);
    ctx.stroke();
  }

  // Left pane: shader code editor simulation
  ctx.fillStyle = "rgba(255, 255, 255, 0.035)";
  ctx.fillRect(28, 28, 330, 328);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.09)";
  ctx.strokeRect(28, 28, 330, 328);

  const codeRows = [
    { w: 120, color: "#8b5cf6" },
    { w: 210, color: "#22d3ee" },
    { w: 165, color: "#94a3b8" },
    { w: 250, color: "#e2e8f0" },
    { w: 185, color: "#22d3ee" },
    { w: 140, color: "#64748b" },
    { w: 235, color: "#8b5cf6" },
    { w: 195, color: "#94a3b8" },
    { w: 220, color: "#22d3ee" },
    { w: 130, color: "#cbd5e1" },
    { w: 260, color: "#8b5cf6" },
    { w: 160, color: "#64748b" },
  ];
  codeRows.forEach((row, idx) => {
    const y = 64 + idx * 23;
    const indent = idx % 3 === 0 ? 48 : 66;
    ctx.fillStyle = row.color;
    ctx.globalAlpha = 0.72;
    ctx.fillRect(indent, y, row.w, 6);
  });
  ctx.globalAlpha = 1;

  // Center pane: smooth generative wave viewport
  ctx.fillStyle = "rgba(255, 255, 255, 0.025)";
  ctx.fillRect(380, 28, 390, 328);
  ctx.strokeStyle = "rgba(34, 211, 238, 0.25)";
  ctx.strokeRect(380, 28, 390, 328);

  for (let layer = 0; layer < 4; layer++) {
    ctx.beginPath();
    ctx.strokeStyle =
      layer % 2 === 0
        ? `rgba(34, 211, 238, ${0.8 - layer * 0.16})`
        : `rgba(139, 92, 246, ${0.75 - layer * 0.15})`;
    ctx.lineWidth = layer === 0 ? 2.5 : 1.5;
    for (let x = 398; x <= 752; x += 4) {
      const t = (x - 398) / 354;
      const y =
        192 +
        Math.sin(t * Math.PI * 3.5 + layer * 0.85) * (36 + layer * 10) +
        Math.cos(t * Math.PI * 7 - layer * 0.5) * 14;
      if (x === 398) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Right pane: frame timing & GPU telemetry bars
  ctx.fillStyle = "rgba(255, 255, 255, 0.035)";
  ctx.fillRect(792, 28, 204, 328);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.09)";
  ctx.strokeRect(792, 28, 204, 328);

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "600 15px monospace";
  ctx.fillText("RENDER PIPELINE", 814, 62);
  ctx.fillStyle = "#22d3ee";
  ctx.font = "700 28px monospace";
  ctx.fillText("60.0 FPS", 814, 102);

  for (let b = 0; b < 14; b++) {
    const barH = 18 + Math.round(Math.abs(Math.sin(b * 0.7)) * 54);
    ctx.fillStyle = b > 10 ? "#8b5cf6" : "#22d3ee";
    ctx.globalAlpha = 0.8;
    ctx.fillRect(814 + b * 11.5, 212 - barH, 7, barH);
  }
  ctx.globalAlpha = 1;

  // Status pills bottom-right
  ctx.fillStyle = "rgba(34, 211, 238, 0.18)";
  ctx.fillRect(814, 252, 160, 28);
  ctx.fillStyle = "#22d3ee";
  ctx.font = "500 12px monospace";
  ctx.fillText("SHADERS COMPILED", 826, 270);

  ctx.fillStyle = "rgba(139, 92, 246, 0.18)";
  ctx.fillRect(814, 294, 160, 28);
  ctx.fillStyle = "#c4b5fd";
  ctx.fillText("DPR ADAPTIVE", 826, 312);

  return finalizeTexture(canvas);
}

export function createSideScreenTexture(accentHex = "#22d3ee"): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 768;
  const ctx = canvas.getContext("2d");
  if (!ctx) return finalizeTexture(canvas);

  ctx.fillStyle = "#060810";
  ctx.fillRect(0, 0, 512, 768);

  const glow = ctx.createRadialGradient(256, 260, 20, 256, 260, 250);
  glow.addColorStop(0, `${accentHex}38`);
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 512, 768);

  ctx.strokeStyle = "rgba(255,255,255,0.06)";
  for (let y = 40; y < 740; y += 36) {
    ctx.beginPath();
    ctx.moveTo(32, y);
    ctx.lineTo(480, y);
    ctx.stroke();
  }

  // Concentric radar / module diagram
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 2;
  [70, 125, 175].forEach((r, idx) => {
    ctx.globalAlpha = 0.7 - idx * 0.2;
    ctx.beginPath();
    ctx.arc(256, 270, r, 0, Math.PI * 2);
    ctx.stroke();
  });
  ctx.globalAlpha = 1;

  // Crosshair axes
  ctx.strokeStyle = "rgba(255,255,255,0.16)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(64, 270);
  ctx.lineTo(448, 270);
  ctx.moveTo(256, 78);
  ctx.lineTo(256, 462);
  ctx.stroke();

  // Telemetry blocks
  ctx.fillStyle = accentHex;
  ctx.font = "600 18px monospace";
  ctx.fillText("HOLO DECK // ARCHIVE", 42, 540);

  for (let i = 0; i < 4; i++) {
    const y = 576 + i * 38;
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    ctx.fillRect(42, y, 428, 24);
    ctx.fillStyle = i % 2 === 0 ? accentHex : "#8b5cf6";
    ctx.fillRect(42, y, 180 + ((i * 67) % 210), 24);
  }

  return finalizeTexture(canvas);
}

export function createPlaqueTexture(
  heading: string,
  sub: string,
  accent = "#22d3ee"
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext("2d");
  if (!ctx) return finalizeTexture(canvas);

  ctx.fillStyle = "#080a11";
  ctx.fillRect(0, 0, 512, 320);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  ctx.strokeRect(18, 18, 476, 284);

  const grad = ctx.createLinearGradient(0, 0, 512, 320);
  grad.addColorStop(0, `${accent}26`);
  grad.addColorStop(1, "rgba(139,92,246,0.08)");
  ctx.fillStyle = grad;
  ctx.fillRect(20, 20, 472, 280);

  // Geometric emblem
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(76, 84);
  ctx.lineTo(108, 116);
  ctx.lineTo(76, 148);
  ctx.lineTo(44, 116);
  ctx.closePath();
  ctx.stroke();

  ctx.fillStyle = "#f8fafc";
  ctx.font = "700 30px sans-serif";
  ctx.fillText(heading, 134, 114);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "500 20px monospace";
  ctx.fillText(sub, 134, 152);

  ctx.fillStyle = "rgba(255,255,255,0.14)";
  ctx.fillRect(44, 212, 424, 2);

  ctx.fillStyle = accent;
  ctx.font = "600 16px monospace";
  ctx.fillText("VERIFIED MILESTONE", 44, 256);

  return finalizeTexture(canvas);
}

export function createFloorTileTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) return finalizeTexture(canvas, 8, 8);

  ctx.fillStyle = "#07090e";
  ctx.fillRect(0, 0, 512, 512);

  // Subtle architectural tile seams
  ctx.strokeStyle = "rgba(255, 255, 255, 0.04)";
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, 510, 510);

  ctx.strokeStyle = "rgba(34, 211, 238, 0.025)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(256, 0);
  ctx.lineTo(256, 512);
  ctx.moveTo(0, 256);
  ctx.lineTo(512, 256);
  ctx.stroke();

  return finalizeTexture(canvas, 9, 9);
}
