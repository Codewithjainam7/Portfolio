---
name: r3f-lusion-standards
description: Enforces Next.js 16, React 19, React Three Fiber v9, Lenis smooth scroll, and 60 FPS WebGL optimization rules for this 3D interactive portfolio.
---

# R3F & Lusion-Grade 3D Portfolio Rules

## Hard Constraints
- Always use `@react-three/fiber@^9` with React 19 and `lenis` (never `@studio-freight/lenis`).
- Never call `next/dynamic(..., { ssr: false })` inside a Server Component; wrap the Canvas in a `'use client'` loader.
- Mount `<Canvas>` in `fixed inset-0 z-0` with a separate `h-[600vh] pointer-events-none` scroll spacer.
- Keep floating HUD containers `pointer-events-none`; apply `pointer-events-auto` only on interactive buttons/cards.
- Add `data-lenis-prevent` to any scrollable modal or project detail drawer.

## Performance & Visuals
- Drive camera movement with `THREE.MathUtils.damp` inside `useFrame`—never raw `scrollY` jumps.
- Pre-compile shaders (`gl.compile(scene, camera)`) before hiding the preloader.
- Use `<PerformanceMonitor>` to dynamically scale `dpr` and toggle post-processing Bloom on low-FPS devices.
- Always dispose geometries, materials, and textures on unmount, and use `THREE.SRGBColorSpace`.
