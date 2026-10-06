'use client';

import React, { useEffect, useRef } from 'react';

class WaterRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  speed: number;

  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
    this.radius = 2;
    this.maxRadius = Math.random() * 80 + 90;
    this.alpha = 0.55;
    this.speed = Math.random() * 2 + 2.5;
  }

  update() {
    this.radius += this.speed;
    this.alpha -= 0.009;
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(239, 68, 68, ${Math.max(0, this.alpha * 0.4)})`;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(this.x, this.y, Math.max(0, this.radius - 8), 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255, 255, 255, ${Math.max(0, this.alpha * 0.2)})`;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }
}

export function WaterRippleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const ripples: WaterRipple[] = [];
    let animationFrameId: number;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const addRipple = (x: number, y: number) => {
      if (ripples.length < 25) {
        ripples.push(new WaterRipple(x, y));
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      addRipple(e.clientX, e.clientY);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (Math.random() < 0.08) {
        addRipple(e.clientX, e.clientY);
      }
    };

    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove);

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = ripples.length - 1; i >= 0; i--) {
        ripples[i].update();
        ripples[i].draw(ctx);
        if (ripples[i].alpha <= 0 || ripples[i].radius >= ripples[i].maxRadius) {
          ripples.splice(i, 1);
        }
      }
      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return <canvas id="ripple-canvas" ref={canvasRef} />;
}
