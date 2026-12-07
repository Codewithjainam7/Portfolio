import * as THREE from "three";
import {
  ExperienceItem,
  PORTFOLIO_DATA,
  ProjectItem,
  SkillCategory,
} from "@/data/portfolio";

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  if (repeatX !== 1 || repeatY !== 1) {
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(repeatX, repeatY);
  }
  texture.needsUpdate = true;
  return texture;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 6
): number {
  const words = text.split(" ");
  let line = "";
  let currentY = y;
  let linesDrawn = 0;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      currentY += lineHeight;
      linesDrawn++;
      line = words[i];
      if (linesDrawn >= maxLines - 1) break;
    } else {
      line = testLine;
    }
  }
  if (line && linesDrawn < maxLines) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

/**
 * Station 1: Main Ultrawide Monitor (2048 x 768) — Real Hero & Intro Content
 */
export function createUltrawideIntroTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 768;
  const ctx = canvas.getContext("2d");
  if (!ctx) return finalizeTexture(canvas);

  const { profile } = PORTFOLIO_DATA;

  // Deep slate-obsidian screen base
  const bg = ctx.createLinearGradient(0, 0, 2048, 768);
  bg.addColorStop(0, "#0a0e18");
  bg.addColorStop(0.55, "#0e1320");
  bg.addColorStop(1, "#121024");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 2048, 768);

  // Soft cyan & violet studio glow pools
  const cyanGlow = ctx.createRadialGradient(480, 240, 20, 480, 240, 560);
  cyanGlow.addColorStop(0, "rgba(34, 211, 238, 0.14)");
  cyanGlow.addColorStop(1, "rgba(34, 211, 238, 0)");
  ctx.fillStyle = cyanGlow;
  ctx.fillRect(0, 0, 2048, 768);

  const violetGlow = ctx.createRadialGradient(1680, 520, 20, 1680, 520, 520);
  violetGlow.addColorStop(0, "rgba(139, 92, 246, 0.16)");
  violetGlow.addColorStop(1, "rgba(139, 92, 246, 0)");
  ctx.fillStyle = violetGlow;
  ctx.fillRect(0, 0, 2048, 768);

  // Subtle architectural frame
  ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 44, 44, 1960, 680, 28);
  ctx.stroke();

  // Top bar inside ultrawide OS
  ctx.fillStyle = "rgba(255, 255, 255, 0.035)";
  drawRoundedRect(ctx, 76, 72, 1896, 68, 16);
  ctx.fill();

  ctx.fillStyle = "#22d3ee";
  ctx.beginPath();
  ctx.arc(114, 106, 8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#f5f7fa";
  ctx.font = "600 24px system-ui, -apple-system, sans-serif";
  ctx.fillText(profile.brand, 140, 114);

  ctx.fillStyle = "#9ca3b2";
  ctx.font = "500 22px system-ui, -apple-system, sans-serif";
  ctx.fillText(profile.location, 1780, 114);

  // Availability pill
  ctx.fillStyle = "rgba(34, 211, 238, 0.12)";
  drawRoundedRect(ctx, 84, 182, 660, 48, 24);
  ctx.fill();
  ctx.strokeStyle = "rgba(34, 211, 238, 0.35)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = "#22d3ee";
  ctx.beginPath();
  ctx.arc(114, 206, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#cffafe";
  ctx.font = "500 21px system-ui, -apple-system, sans-serif";
  ctx.fillText(profile.availability, 134, 214);

  // Hero Name
  ctx.fillStyle = "#f8fafc";
  ctx.font = "700 94px system-ui, -apple-system, sans-serif";
  ctx.fillText(profile.name, 84, 336);

  // Role subtitle
  ctx.fillStyle = "#c4b5fd";
  ctx.font = "600 36px system-ui, -apple-system, sans-serif";
  ctx.fillText(profile.role, 84, 398);

  // Bio copy
  ctx.fillStyle = "#cbd5e1";
  ctx.font = "400 27px system-ui, -apple-system, sans-serif";
  drawWrappedText(ctx, profile.bio, 84, 470, 1130, 42, 4);

  // Bottom hint
  ctx.fillStyle = "#64748b";
  ctx.font = "500 22px system-ui, -apple-system, sans-serif";
  ctx.fillText("Scroll down to inspect PC Rig, Laptop Projects, and Archive", 84, 676);

  // Right column: 3 Glass Spec Cards
  profile.specs.forEach((spec, idx) => {
    const cardY = 182 + idx * 170;
    ctx.fillStyle = "rgba(255, 255, 255, 0.045)";
    drawRoundedRect(ctx, 1320, cardY, 646, 142, 22);
    ctx.fill();
    ctx.strokeStyle =
      idx === 0 ? "rgba(34, 211, 238, 0.35)" : "rgba(255, 255, 255, 0.12)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#94a3b8";
    ctx.font = "500 22px system-ui, -apple-system, sans-serif";
    ctx.fillText(spec.label, 1356, cardY + 52);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "600 32px system-ui, -apple-system, sans-serif";
    ctx.fillText(spec.value, 1356, cardY + 104);
  });

  return finalizeTexture(canvas);
}

/**
 * Station 2: PC Tower Internal CPU/GPU LCD Screen (1024 x 768) — Skills & Tech Stack
 */
export function createPcLcdSkillsTexture(
  category: SkillCategory
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 768;
  const ctx = canvas.getContext("2d");
  if (!ctx) return finalizeTexture(canvas);

  const bg = ctx.createLinearGradient(0, 0, 1024, 768);
  bg.addColorStop(0, "#080d17");
  bg.addColorStop(1, "#110f24");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 768);

  const glow = ctx.createRadialGradient(840, 140, 10, 840, 140, 420);
  glow.addColorStop(0, "rgba(34, 211, 238, 0.18)");
  glow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1024, 768);

  // Header
  ctx.fillStyle = "#22d3ee";
  ctx.font = "600 24px system-ui, -apple-system, sans-serif";
  ctx.fillText("Skills & Tech Stack", 48, 66);

  ctx.fillStyle = "#f8fafc";
  ctx.font = "700 48px system-ui, -apple-system, sans-serif";
  ctx.fillText(category.label, 48, 124);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "400 22px system-ui, -apple-system, sans-serif";
  ctx.fillText(category.description, 48, 166);

  // Category indicator pills
  let pillX = 48;
  PORTFOLIO_DATA.skills.forEach((cat) => {
    const active = cat.id === category.id;
    const width = ctx.measureText(cat.label).width + 44;
    ctx.fillStyle = active ? "rgba(34, 211, 238, 0.18)" : "rgba(255, 255, 255, 0.05)";
    drawRoundedRect(ctx, pillX, 198, width, 42, 21);
    ctx.fill();
    ctx.strokeStyle = active ? "#22d3ee" : "rgba(255, 255, 255, 0.14)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = active ? "#f8fafc" : "#94a3b8";
    ctx.font = "600 18px system-ui, -apple-system, sans-serif";
    ctx.fillText(cat.label, pillX + 20, 225);
    pillX += width + 14;
  });

  // Skill cards
  const items = category.items.slice(0, 4);
  items.forEach((skill, idx) => {
    const cardY = 268 + idx * 118;
    ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
    drawRoundedRect(ctx, 48, cardY, 928, 102, 18);
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = "#f8fafc";
    ctx.font = "600 26px system-ui, -apple-system, sans-serif";
    ctx.fillText(skill.name, 74, cardY + 38);

    ctx.fillStyle = "#22d3ee";
    ctx.font = "700 24px monospace";
    ctx.fillText(`${skill.proficiency}%`, 890, cardY + 38);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "400 19px system-ui, -apple-system, sans-serif";
    ctx.fillText(skill.context, 74, cardY + 68);

    // Progress bar track
    ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
    drawRoundedRect(ctx, 74, cardY + 82, 876, 8, 4);
    ctx.fill();

    // Progress fill
    const grad = ctx.createLinearGradient(74, 0, 950, 0);
    grad.addColorStop(0, "#22d3ee");
    grad.addColorStop(1, "#8b5cf6");
    ctx.fillStyle = grad;
    drawRoundedRect(
      ctx,
      74,
      cardY + 82,
      Math.max(24, (876 * skill.proficiency) / 100),
      8,
      4
    );
    ctx.fill();
  });

  return finalizeTexture(canvas);
}

/**
 * Station 3: Sleek Laptop Screen (1536 x 960) — Active Project Showcase
 */
export function createLaptopProjectsTexture(
  project: ProjectItem,
  index: number,
  total: number
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1536;
  canvas.height = 960;
  const ctx = canvas.getContext("2d");
  if (!ctx) return finalizeTexture(canvas);

  const bg = ctx.createLinearGradient(0, 0, 1536, 960);
  bg.addColorStop(0, "#090d16");
  bg.addColorStop(1, "#121324");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1536, 960);

  const accentGlow = ctx.createRadialGradient(1250, 220, 20, 1250, 220, 620);
  accentGlow.addColorStop(0, `${project.accentColor}2e`);
  accentGlow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = accentGlow;
  ctx.fillRect(0, 0, 1536, 960);

  // Window header bar
  ctx.fillStyle = "rgba(255,255,255,0.04)";
  drawRoundedRect(ctx, 56, 48, 1424, 64, 16);
  ctx.fill();

  ctx.fillStyle = project.accentColor;
  ctx.beginPath();
  ctx.arc(96, 80, 9, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "600 24px system-ui, -apple-system, sans-serif";
  ctx.fillText(
    `Selected Project ${index + 1} of ${total}`,
    124,
    88
  );

  ctx.fillStyle = "#94a3b8";
  ctx.font = "500 24px monospace";
  ctx.fillText(project.year, 1380, 88);

  // Category tag
  ctx.fillStyle = `${project.accentColor}24`;
  const catWidth = ctx.measureText(project.category).width + 44;
  drawRoundedRect(ctx, 56, 156, catWidth, 46, 23);
  ctx.fill();
  ctx.strokeStyle = project.accentColor;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = project.accentColor;
  ctx.font = "600 22px system-ui, -apple-system, sans-serif";
  ctx.fillText(project.category, 78, 186);

  // Project Title
  ctx.fillStyle = "#f8fafc";
  ctx.font = "700 74px system-ui, -apple-system, sans-serif";
  ctx.fillText(project.title, 56, 290);

  // Summary + Details
  ctx.fillStyle = "#e2e8f0";
  ctx.font = "400 30px system-ui, -apple-system, sans-serif";
  const nextY = drawWrappedText(ctx, project.summary, 56, 362, 1380, 44, 3);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "400 25px system-ui, -apple-system, sans-serif";
  drawWrappedText(ctx, project.details, 56, nextY + 18, 1380, 38, 3);

  // Highlights panel
  ctx.fillStyle = "rgba(255,255,255,0.04)";
  drawRoundedRect(ctx, 56, 592, 1424, 210, 22);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.1)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = "#f8fafc";
  ctx.font = "600 22px system-ui, -apple-system, sans-serif";
  ctx.fillText("Architecture Highlights", 88, 636);

  project.highlights.slice(0, 3).forEach((hl, i) => {
    const rowY = 682 + i * 44;
    ctx.fillStyle = project.accentColor;
    ctx.beginPath();
    ctx.arc(96, rowY - 7, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "400 22px system-ui, -apple-system, sans-serif";
    ctx.fillText(hl, 118, rowY);
  });

  // Bottom tech pills
  let tagX = 56;
  project.tags.forEach((tag) => {
    ctx.font = "600 22px system-ui, -apple-system, sans-serif";
    const w = ctx.measureText(tag).width + 44;
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    drawRoundedRect(ctx, tagX, 846, w, 48, 12);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.14)";
    ctx.stroke();

    ctx.fillStyle = "#e2e8f0";
    ctx.fillText(tag, tagX + 22, 878);
    tagX += w + 16;
  });

  return finalizeTexture(canvas);
}

/**
 * Station 4: Backlit Wall Frame Plaques (1024 x 640) — Experience & Milestones
 */
export function createExperiencePlaqueTexture(
  item: ExperienceItem
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext("2d");
  if (!ctx) return finalizeTexture(canvas);

  const accent = item.type === "award" ? "#a78bfa" : "#22d3ee";

  const bg = ctx.createLinearGradient(0, 0, 1024, 640);
  bg.addColorStop(0, "#0b101b");
  bg.addColorStop(1, "#141628");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 640);

  ctx.strokeStyle = `${accent}70`;
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 24, 24, 976, 592, 20);
  ctx.stroke();

  // Editorial corner calibration ticks
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  [
    [40, 56, 40, 40, 56, 40],
    [984, 56, 984, 40, 968, 40],
    [40, 584, 40, 600, 56, 600],
    [984, 584, 984, 600, 968, 600],
  ].forEach(([x1, y1, x2, y2, x3, y3]) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x3, y3);
    ctx.stroke();
  });

  // Kind + Period header
  ctx.fillStyle = accent;
  ctx.font = "600 22px monospace";
  ctx.fillText(
    `${item.type === "award" ? "RECOGNITION" : "MILESTONE"} // ${item.period}`,
    64,
    94
  );

  if (item.metric) {
    ctx.font = "600 24px monospace";
    const mw = ctx.measureText(item.metric).width + 40;
    ctx.fillStyle = `${accent}22`;
    drawRoundedRect(ctx, 960 - mw, 60, mw, 50, 14);
    ctx.fill();
    ctx.fillStyle = "#f8fafc";
    ctx.fillText(item.metric, 980 - mw, 94);
  }

  // Role & Org
  ctx.fillStyle = "#f8fafc";
  ctx.font = "700 44px system-ui, -apple-system, sans-serif";
  const afterRoleY = drawWrappedText(ctx, item.role, 64, 184, 890, 56, 2);

  ctx.fillStyle = "#c4b5fd";
  ctx.font = "600 30px system-ui, -apple-system, sans-serif";
  ctx.fillText(item.organization, 64, afterRoleY + 14);

  // Divider
  ctx.fillStyle = "rgba(255,255,255,0.14)";
  ctx.fillRect(64, afterRoleY + 46, 896, 2);

  // Summary
  ctx.fillStyle = "#cbd5e1";
  ctx.font = "400 28px system-ui, -apple-system, sans-serif";
  drawWrappedText(ctx, item.summary, 64, afterRoleY + 104, 896, 44, 4);

  return finalizeTexture(canvas);
}

/**
 * Station 5: Desk Terminal Front Strip (1024 x 256)
 */
export function createTerminalContactTexture(
  email: string,
  availability: string
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return finalizeTexture(canvas);

  ctx.fillStyle = "#080c15";
  ctx.fillRect(0, 0, 1024, 256);

  ctx.strokeStyle = "rgba(34, 211, 238, 0.35)";
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 14, 14, 996, 228, 22);
  ctx.stroke();

  ctx.fillStyle = "#22d3ee";
  ctx.beginPath();
  ctx.arc(64, 82, 9, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#94a3b8";
  ctx.font = "600 21px monospace";
  ctx.fillText(availability.toUpperCase(), 90, 90);

  ctx.fillStyle = "#f8fafc";
  ctx.font = "700 46px system-ui, -apple-system, sans-serif";
  ctx.fillText(email, 64, 174);

  return finalizeTexture(canvas);
}

/**
 * Framed Exhibition Wall Art on Left Wall (512 x 768)
 */
export function createWallArtTexture(variant: 0 | 1): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 768;
  const ctx = canvas.getContext("2d");
  if (!ctx) return finalizeTexture(canvas);

  const bg = ctx.createLinearGradient(0, 0, 0, 768);
  bg.addColorStop(0, "#090d16");
  bg.addColorStop(1, "#121726");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 768);

  const accent = variant === 0 ? "#22d3ee" : "#a78bfa";
  const grad = ctx.createRadialGradient(
    256,
    variant === 0 ? 330 : 350,
    18,
    256,
    360,
    260
  );
  grad.addColorStop(
    0,
    variant === 0 ? "rgba(34,211,238,0.22)" : "rgba(139,92,246,0.24)"
  );
  grad.addColorStop(1, "rgba(12,16,26,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 768);

  // Subtle architectural drafting grid
  ctx.strokeStyle = "rgba(148, 163, 184, 0.07)";
  ctx.lineWidth = 1;
  for (let gx = 48; gx < 512; gx += 48) {
    ctx.beginPath();
    ctx.moveTo(gx, 48);
    ctx.lineTo(gx, 660);
    ctx.stroke();
  }
  for (let gy = 48; gy < 680; gy += 48) {
    ctx.beginPath();
    ctx.moveTo(48, gy);
    ctx.lineTo(464, gy);
    ctx.stroke();
  }

  ctx.strokeStyle = accent;

  if (variant === 0) {
    // Harmonic shader-field wave rings + meridional ticks
    for (let r = 46; r <= 186; r += 28) {
      ctx.globalAlpha = 0.88 - (r - 46) / 210;
      ctx.lineWidth = r === 102 ? 2.5 : 1.5;
      ctx.beginPath();
      ctx.arc(256, 344, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(56, 344);
    ctx.lineTo(456, 344);
    ctx.moveTo(256, 130);
    ctx.lineTo(256, 560);
    ctx.stroke();
  } else {
    // Architectural stepped raymarch prism monoliths
    for (let i = 0; i < 8; i++) {
      ctx.globalAlpha = 0.85 - i * 0.085;
      ctx.lineWidth = i === 0 ? 2.4 : 1.4;
      ctx.strokeRect(92 + i * 16, 148 + i * 24, 328 - i * 32, 392 - i * 48);
    }
    ctx.globalAlpha = 0.45;
    ctx.beginPath();
    ctx.moveTo(92, 148);
    ctx.lineTo(204, 316);
    ctx.moveTo(420, 148);
    ctx.lineTo(308, 316);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Exhibition gallery metadata footer
  ctx.fillStyle = "rgba(255,255,255,0.14)";
  ctx.fillRect(48, 646, 416, 1.5);
  ctx.fillStyle = accent;
  ctx.font = "600 15px monospace";
  ctx.fillText(variant === 0 ? "FIG. 01 // WAVEFORM TOPOLOGY" : "FIG. 02 // MONOLITH PRISM", 48, 678);
  ctx.fillStyle = "#94a3b8";
  ctx.font = "400 14px monospace";
  ctx.fillText("DEVON KAEL STUDIO ARCHIVE", 48, 704);

  return finalizeTexture(canvas);
}

/**
 * Laptop Backlit Chiclet Keyboard Grid (512 x 256)
 */
export function createLaptopKeyboardTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return finalizeTexture(canvas);

  ctx.fillStyle = "#16202e";
  ctx.fillRect(0, 0, 512, 256);

  const rows = 5;
  const cols = 14;
  const padX = 16;
  const padY = 14;
  const gap = 5;
  const keyW = (512 - padX * 2 - gap * (cols - 1)) / cols;
  const keyH = (256 - padY * 2 - gap * (rows - 1)) / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (r === rows - 1 && c >= 5 && c <= 8) {
        if (c > 5) continue;
        const spaceW = keyW * 4 + gap * 3;
        const x = padX + c * (keyW + gap);
        const y = padY + r * (keyH + gap);
        ctx.fillStyle = "#0e131e";
        drawRoundedRect(ctx, x, y, spaceW, keyH, 4);
        ctx.fill();
        ctx.strokeStyle = "rgba(34, 211, 238, 0.35)";
        ctx.lineWidth = 1.2;
        ctx.stroke();
        continue;
      }
      const x = padX + c * (keyW + gap);
      const y = padY + r * (keyH + gap);
      ctx.fillStyle = "#0e131e";
      drawRoundedRect(ctx, x, y, keyW, keyH, 4);
      ctx.fill();
      ctx.strokeStyle = "rgba(34, 211, 238, 0.28)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  return finalizeTexture(canvas);
}

/**
 * Architectural Slate Floor Tiles (512 x 512)
 */
export function createFloorTileTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) return finalizeTexture(canvas, 8, 8);

  ctx.fillStyle = "#10131c";
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = "rgba(255, 255, 255, 0.055)";
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, 510, 510);

  ctx.strokeStyle = "rgba(148, 163, 184, 0.035)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(256, 0);
  ctx.lineTo(256, 512);
  ctx.moveTo(0, 256);
  ctx.lineTo(512, 256);
  ctx.stroke();

  return finalizeTexture(canvas, 9, 9);
}
