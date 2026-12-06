"use client";

import { useEffect, useRef } from "react";

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export default function HeroVisual() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = 420;
    const height = 520;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    const w = 0.58;
    const d = 0.36;
    const h = 1.48;
    const bevel = 0.22;

    const vertices: Vec3[] = [
      { x: 0, y: -h - bevel, z: 0 },
      { x: -w, y: -h + 0.15, z: d },
      { x: w, y: -h + 0.15, z: d },
      { x: w, y: -h + 0.15, z: -d },
      { x: -w, y: -h + 0.15, z: -d },
      { x: -w, y: h - 0.15, z: d },
      { x: w, y: h - 0.15, z: d },
      { x: w, y: h - 0.15, z: -d },
      { x: -w, y: h - 0.15, z: -d },
      { x: 0, y: h + bevel, z: 0 },
    ];

    const faces: number[][] = [
      [0, 1, 2],
      [0, 2, 3],
      [0, 3, 4],
      [0, 4, 1],
      [1, 5, 6, 2],
      [2, 6, 7, 3],
      [3, 7, 8, 4],
      [4, 8, 5, 1],
      [9, 6, 5],
      [9, 7, 6],
      [9, 8, 7],
      [9, 5, 8],
    ];

    let angleY = 0.55;
    let angleX = 0.12;
    let angleZ = -0.08;
    let scrollVelocity = 0;
    let lastScrollY = window.scrollY;
    let currentScrollProgress = 0;

    const handleScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastScrollY;
      lastScrollY = currentY;
      scrollVelocity += delta * 0.00035;
      currentScrollProgress = Math.min(1, currentY / window.innerHeight);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    const lightDir = { x: 0.65, y: -0.55, z: 0.75 };
    const lightLen = Math.hypot(lightDir.x, lightDir.y, lightDir.z);
    lightDir.x /= lightLen;
    lightDir.y /= lightLen;
    lightDir.z /= lightLen;

    let animationId: number;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      scrollVelocity *= 0.92;
      angleY += 0.0045 + scrollVelocity;

      const targetAngleZ = -0.06 - currentScrollProgress * 0.38;
      const targetAngleX = 0.12 + currentScrollProgress * 0.25;
      angleZ += (targetAngleZ - angleZ) * 0.06;
      angleX += (targetAngleX - angleX) * 0.06;

      const cx = width / 2;
      const cy = height / 2;
      const scaleFactor = 132;
      const fov = 4.2;

      const bgGlow = ctx.createRadialGradient(cx, cy, 15, cx, cy, 190);
      bgGlow.addColorStop(0, "rgba(168, 85, 247, 0.18)");
      bgGlow.addColorStop(0.6, "rgba(88, 28, 135, 0.05)");
      bgGlow.addColorStop(1, "rgba(9, 9, 11, 0)");
      ctx.fillStyle = bgGlow;
      ctx.fillRect(0, 0, width, height);

      const transformed = vertices.map((v) => {
        const x1 = v.x * Math.cos(angleY) - v.z * Math.sin(angleY);
        const z1 = v.z * Math.cos(angleY) + v.x * Math.sin(angleY);
        const y2 = v.y * Math.cos(angleX) - z1 * Math.sin(angleX);
        const z2 = z1 * Math.cos(angleX) + v.y * Math.sin(angleX);
        const x3 = x1 * Math.cos(angleZ) - y2 * Math.sin(angleZ);
        const y3 = y2 * Math.cos(angleZ) + x1 * Math.sin(angleZ);

        const perspective = fov / (fov + z2);

        return {
          x3,
          y3,
          z3: z2,
          sx: cx + x3 * scaleFactor * perspective,
          sy: cy + y3 * scaleFactor * perspective,
        };
      });

      const renderFaces = faces.map((indices) => {
        const p0 = transformed[indices[0]];
        const p1 = transformed[indices[1]];
        const p2 = transformed[indices[2]];

        const ux = p1.x3 - p0.x3;
        const uy = p1.y3 - p0.y3;
        const uz = p1.z3 - p0.z3;

        const vx = p2.x3 - p0.x3;
        const vy = p2.y3 - p0.y3;
        const vz = p2.z3 - p0.z3;

        let nx = uy * vz - uz * vy;
        let ny = uz * vx - ux * vz;
        let nz = ux * vy - uy * vx;

        const nLen = Math.hypot(nx, ny, nz) || 1;
        nx /= nLen;
        ny /= nLen;
        nz /= nLen;

        const diffuse = Math.max(0, nx * lightDir.x + ny * lightDir.y + nz * lightDir.z);
        const specular = Math.pow(diffuse, 3);

        const avgZ =
          indices.reduce((sum, idx) => sum + transformed[idx].z3, 0) / indices.length;

        return {
          indices,
          nz,
          diffuse,
          specular,
          avgZ,
        };
      });

      renderFaces.sort((a, b) => b.avgZ - a.avgZ);

      renderFaces.forEach(({ indices, nz, diffuse, specular }) => {
        const isFrontFace = nz < 0;

        ctx.beginPath();
        indices.forEach((idx, i) => {
          const pt = transformed[idx];
          if (i === 0) ctx.moveTo(pt.sx, pt.sy);
          else ctx.lineTo(pt.sx, pt.sy);
        });
        ctx.closePath();

        const firstPt = transformed[indices[0]];
        const oppositePt = transformed[indices[Math.floor(indices.length / 2)]];
        const grad = ctx.createLinearGradient(
          firstPt.sx,
          firstPt.sy,
          oppositePt.sx,
          oppositePt.sy
        );

        if (isFrontFace) {
          const baseAlpha = 0.55 + diffuse * 0.25;
          const highlight = Math.round(60 + diffuse * 110 + specular * 85);
          grad.addColorStop(
            0,
            `rgba(${highlight}, ${Math.round(highlight * 0.55)}, ${Math.min(255, highlight + 65)}, ${baseAlpha})`
          );
          grad.addColorStop(1, `rgba(18, 16, 26, ${baseAlpha + 0.15})`);
        } else {
          grad.addColorStop(0, "rgba(88, 28, 135, 0.14)");
          grad.addColorStop(1, "rgba(9, 9, 11, 0.22)");
        }

        ctx.fillStyle = grad;
        ctx.fill();

        ctx.strokeStyle = isFrontFace
          ? `rgba(216, 180, 254, ${0.28 + specular * 0.55})`
          : "rgba(168, 85, 247, 0.12)";
        ctx.lineWidth = isFrontFace ? 1.2 : 0.7;
        ctx.stroke();
      });

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("scroll", handleScroll);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <div className="relative flex items-center justify-center pointer-events-none select-none">
      <canvas
        ref={canvasRef}
        className="w-[340px] h-[420px] sm:w-[380px] sm:h-[480px] lg:w-[420px] lg:h-[520px]"
      />
    </div>
  );
}