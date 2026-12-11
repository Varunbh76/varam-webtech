import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

export function AnimatedTechBackdrop() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canvas = canvasRef.current;
    if (!canvas || prefersReduced) return;

    const ctx = canvas.getContext('2d');
    let animId;
    let width = 0;
    let height = 0;
    const mouse = { x: -9999, y: -9999 };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = canvas.width = parent.clientWidth;
      height = canvas.height = parent.clientHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const onMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };
    const onMouseLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };

    const parentEl = canvas.parentElement;
    parentEl?.addEventListener('mousemove', onMouseMove);
    parentEl?.addEventListener('mouseleave', onMouseLeave);

    const particleCount = Math.min(48, Math.max(22, Math.floor(width / 32)));
    const particles = Array.from({ length: particleCount }).map(() => ({
      x: Math.random() * (width || 1200),
      y: Math.random() * (height || 700),
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      r: Math.random() * 1.8 + 1,
      hue: Math.random() > 0.5 ? '59, 130, 246' : '6, 182, 212',
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        // Subtle mouse attraction
        const dxM = mouse.x - p.x;
        const dyM = mouse.y - p.y;
        const distM = Math.hypot(dxM, dyM);
        if (distM < 160 && distM > 1) {
          p.x += (dxM / distM) * 0.35;
          p.y += (dyM / distM) * 0.35;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.hue}, 0.65)`;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dist = Math.hypot(p.x - q.x, p.y - q.y);
          if (dist < 130) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(96, 165, 250, ${(1 - dist / 130) * 0.2})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      animId = requestAnimationFrame(render);
    };
    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      parentEl?.removeEventListener('mousemove', onMouseMove);
      parentEl?.removeEventListener('mouseleave', onMouseLeave);
    };
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full opacity-80" />

      {/* Drifting Aurora Orbs */}
      <motion.div
        animate={{
          x: [0, 45, -25, 0],
          y: [0, -30, 20, 0],
          scale: [1, 1.12, 0.96, 1],
        }}
        transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-32 -left-32 w-[26rem] h-[26rem] bg-blue-600/25 rounded-full blur-[120px]"
      />
      <motion.div
        animate={{
          x: [0, -50, 30, 0],
          y: [0, 35, -25, 0],
          scale: [1, 0.94, 1.1, 1],
        }}
        transition={{ duration: 19, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-16 right-0 w-[30rem] h-[30rem] bg-violet-600/22 rounded-full blur-[130px]"
      />
      <motion.div
        animate={{
          x: [0, 35, -35, 0],
          y: [0, -25, 15, 0],
        }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-0 left-1/3 w-80 h-80 bg-cyan-500/18 rounded-full blur-[110px]"
      />
    </div>
  );
}
