'use client';

import React, { useEffect, useRef } from 'react';
import { SpatialCoordinates } from '@/types/audio';

interface CranialCanvas3DProps {
  position: SpatialCoordinates;
  beatIntensity: number;
  onPositionChange: (newPos: SpatialCoordinates) => void;
}

export function CranialCanvas3D({
  position,
  beatIntensity,
  onPositionChange,
}: CranialCanvas3DProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const anglesRef = useRef({ x: 0.22, y: 0.0 });
  const isDraggingPointRef = useRef(false);
  const isRotatingSkullRef = useRef(false);
  const lastMousePosRef = useRef({ x: 0, y: 0 });

  const positionRef = useRef(position);
  const beatIntensityRef = useRef(beatIntensity);

  useEffect(() => {
    positionRef.current = position;
    beatIntensityRef.current = beatIntensity;
  }, [position, beatIntensity]);

  const isPulsing = beatIntensity > 0.25;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = canvas.clientWidth * (window.devicePixelRatio || 1);
      canvas.height = canvas.clientHeight * (window.devicePixelRatio || 1);
    };
    resize();
    window.addEventListener('resize', resize);

    function project3D(
      x: number,
      y: number,
      z: number,
      cx: number,
      cy: number,
      scale: number,
      angleX: number,
      angleY: number
    ) {
      const cosY = Math.cos(angleY);
      const sinY = Math.sin(angleY);
      const x1 = x * cosY - z * sinY;
      const z1 = z * cosY + x * sinY;

      const cosX = Math.cos(angleX);
      const sinX = Math.sin(angleX);
      const y2 = y * cosX - z1 * sinX;
      const z2 = z1 * cosX + y * sinX;

      const fov = 8;
      const p = fov / (fov + z2 * 0.4);

      return {
        x: cx + x1 * scale * p,
        y: cy - y2 * scale * p,
        scale: p,
        zDepth: z2,
      };
    }

    const skullNodes = [
      { x: 0, y: 1.3, z: 0 },
      { x: 0, y: 0.1, z: 1.1 },
      { x: 0, y: -0.6, z: 0.8 },
      { x: 0, y: -1.2, z: 0.5 },
      { x: -0.9, y: 0.2, z: 0 },
      { x: 0.9, y: 0.2, z: 0 },
      { x: 0, y: 0.3, z: -1.0 },
      { x: -0.4, y: 0.3, z: 0.9 },
      { x: 0.4, y: 0.3, z: 0.9 },
    ];

    const skullEdges = [
      [0, 4], [0, 5], [0, 6], [0, 1],
      [1, 7], [1, 8], [7, 4], [8, 5],
      [1, 2], [2, 3], [4, 6], [5, 6],
      [3, 4], [3, 5],
    ];

    let animFrame: number;

    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h / 2;
      const scale = Math.min(w, h) / 8.5;
      const curPos = positionRef.current;
      const curBeat = beatIntensityRef.current;
      const { x: angleX, y: angleY } = anglesRef.current;

      ctx.clearRect(0, 0, w, h);

      // Orbital guide rings
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.08)';
      ctx.lineWidth = 1;
      [1.5, 3.0].forEach((r) => {
        ctx.beginPath();
        for (let a = 0; a <= Math.PI * 2; a += 0.2) {
          const pt = project3D(
            Math.sin(a) * r,
            -1.4,
            Math.cos(a) * r,
            cx,
            cy,
            scale,
            angleX,
            angleY
          );
          if (a === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.closePath();
        ctx.stroke();
      });

      // Skull wireframe projected nodes
      const projectedNodes = skullNodes.map((n) =>
        project3D(n.x, n.y, n.z, cx, cy, scale, angleX, angleY)
      );

      ctx.strokeStyle =
        curBeat > 0.2
          ? 'rgba(239, 68, 68, 0.7)'
          : 'rgba(239, 68, 68, 0.35)';
      ctx.lineWidth = curBeat > 0.2 ? 2.2 : 1.5;

      skullEdges.forEach(([i, j]) => {
        ctx.beginPath();
        ctx.moveTo(projectedNodes[i].x, projectedNodes[i].y);
        ctx.lineTo(projectedNodes[j].x, projectedNodes[j].y);
        ctx.stroke();
      });

      // Anatomical landmark dots
      projectedNodes.forEach((pt, idx) => {
        ctx.fillStyle =
          idx === 1 ? '#ef4444' : idx === 0 ? '#f87171' : '#71717a';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, idx === 1 ? 4 : 2.5, 0, Math.PI * 2);
        ctx.fill();
      });

      // Audio position node
      const audioPt = project3D(
        curPos.x,
        curPos.y,
        curPos.z,
        cx,
        cy,
        scale,
        angleX,
        angleY
      );
      const isBehind = curPos.z < 0;

      ctx.shadowBlur = 24 + curBeat * 20;
      ctx.shadowColor = isBehind ? '#fda4af' : '#ef4444';
      ctx.fillStyle = isBehind ? '#fda4af' : '#ef4444';

      ctx.beginPath();
      ctx.arc(audioPt.x, audioPt.y, 8 + curBeat * 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Coordinate ray connecting nose bridge to audio position
      ctx.strokeStyle = isBehind
        ? 'rgba(253, 164, 175, 0.4)'
        : 'rgba(239, 68, 68, 0.5)';
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.moveTo(projectedNodes[1].x, projectedNodes[1].y);
      ctx.lineTo(audioPt.x, audioPt.y);
      ctx.stroke();
      ctx.setLineDash([]);

      animFrame = requestAnimationFrame(render);
    };

    render();

    const getCanvasCoords = (e: MouseEvent | TouchEvent) => {
      const rect = canvas.getBoundingClientRect();
      const clientX = 'clientX' in e ? e.clientX : e.touches[0].clientX;
      const clientY = 'clientY' in e ? e.clientY : e.touches[0].clientY;
      return {
        x: (clientX - rect.left) * (canvas.width / rect.width),
        y: (clientY - rect.top) * (canvas.height / rect.height),
        rawX: clientX,
        rawY: clientY,
      };
    };

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      if (e.cancelable) e.preventDefault();
      const { x, y, rawX, rawY } = getCanvasCoords(e);
      lastMousePosRef.current = { x: rawX, y: rawY };

      const scale = Math.min(canvas.width, canvas.height) / 8.5;
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      const curPos = positionRef.current;
      const { x: angleX, y: angleY } = anglesRef.current;

      const pt = project3D(
        curPos.x,
        curPos.y,
        curPos.z,
        cx,
        cy,
        scale,
        angleX,
        angleY
      );
      const dist = Math.hypot(x - pt.x, y - pt.y);

      if (dist < 32) {
        isDraggingPointRef.current = true;
      } else {
        isRotatingSkullRef.current = true;
      }
    };

    const handlePointerMove = (e: MouseEvent | TouchEvent) => {
      if (!isDraggingPointRef.current && !isRotatingSkullRef.current) return;
      if (e.cancelable) e.preventDefault();

      const { x, y, rawX, rawY } = getCanvasCoords(e);
      const dx = rawX - lastMousePosRef.current.x;
      const dy = rawY - lastMousePosRef.current.y;
      lastMousePosRef.current = { x: rawX, y: rawY };

      const scale = Math.min(canvas.width, canvas.height) / 8.5;
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;

      if (isDraggingPointRef.current) {
        let newX = (x - cx) / scale;
        let newZ = -(y - cy) / scale;
        newX = Math.max(-4.5, Math.min(4.5, newX));
        newZ = Math.max(-4.5, Math.min(4.5, newZ));

        onPositionChange({
          x: newX,
          y: positionRef.current.y,
          z: newZ,
        });
      } else if (isRotatingSkullRef.current) {
        anglesRef.current.y += dx * 0.012;
        anglesRef.current.x += dy * 0.012;
        anglesRef.current.x = Math.max(
          -0.8,
          Math.min(0.8, anglesRef.current.x)
        );
      }
    };

    const handlePointerUp = () => {
      isDraggingPointRef.current = false;
      isRotatingSkullRef.current = false;
    };

    canvas.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('mousemove', handlePointerMove, { passive: false });
    window.addEventListener('mouseup', handlePointerUp);

    canvas.addEventListener('touchstart', handlePointerDown, { passive: false });
    window.addEventListener('touchmove', handlePointerMove, { passive: false });
    window.addEventListener('touchend', handlePointerUp);

    return () => {
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('mouseup', handlePointerUp);
      canvas.removeEventListener('touchstart', handlePointerDown);
      window.removeEventListener('touchmove', handlePointerMove);
      window.removeEventListener('touchend', handlePointerUp);
      cancelAnimationFrame(animFrame);
    };
  }, [onPositionChange]);

  return (
    <div
      className={`glass stage-box transition-all duration-300 ${
        isPulsing
          ? 'border-red-500/60 shadow-[0_0_35px_rgba(239,68,68,0.25)]'
          : 'border-red-500/20 hover:border-red-500/35'
      }`}
    >
      <div className="section-title" style={{ justifyContent: 'space-between' }}>
        <span className="flex items-center gap-2">
          <span>Interactive 3D Cranial Space</span>
          {isPulsing && (
            <span className="inline-block w-2 h-2 rounded-full bg-red-500 animate-ping" />
          )}
        </span>
        <span style={{ fontSize: '0.68rem', color: 'var(--red)' }} className="tracking-wider">
          DRAG SOUND OR HEAD
        </span>
      </div>
      <div
        className={`canvas-container transition-all duration-300 ${
          isPulsing ? 'border-red-500/50 shadow-inner' : 'border-red-500/15'
        }`}
      >
        <canvas id="skull-canvas" ref={canvasRef} />
      </div>
      <div className="radar-hint">
        <span className="transition-colors hover:text-white">LEFT EAR</span>
        <span style={{ color: 'var(--red)' }} className="font-semibold">
          ▲ NOSE BRIDGE (FRONT)
        </span>
        <span className="transition-colors hover:text-white">RIGHT EAR</span>
        <span style={{ color: '#fda4af' }} className="font-semibold">
          ▼ OCCIPITAL (BACK)
        </span>
      </div>
    </div>
  );
}
