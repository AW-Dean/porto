'use client';

import { useEffect, useRef } from 'react';

interface MatrixBackgroundProps {
  dark: boolean;
}

export function MatrixBackground({ dark }: MatrixBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!dark) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const glyphs = '01アイウエオカキクケコΣΔλπ><{}[]';
    const fontSize = 13;
    let animationId = 0;
    let columns = 0;
    let drops: number[] = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      columns = Math.floor(canvas.width / fontSize);
      drops = Array.from({ length: columns }, () => Math.random() * -40);
    };

    resize();
    window.addEventListener('resize', resize);

    let lastTime = 0;
    const draw = (time: number) => {
      animationId = requestAnimationFrame(draw);
      if (time - lastTime < 75) return;
      lastTime = time;

      ctx.fillStyle = 'rgba(5, 10, 14, 0.14)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.font = `${fontSize}px monospace`;
      for (let i = 0; i < drops.length; i++) {
        const char = glyphs[Math.floor(Math.random() * glyphs.length)];
        ctx.fillStyle = i % 3 === 0 ? 'rgba(6, 182, 212, 0.22)' : 'rgba(16, 185, 129, 0.20)';
        ctx.fillText(char, i * fontSize, drops[i] * fontSize);

        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i] += 0.65;
      }
    };

    animationId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
    };
  }, [dark]);

  return (
    <div className="no-print pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div
        className={`absolute inset-0 ${
          dark ? 'bg-[#050a0e] cyber-grid-dark' : 'bg-slate-50 cyber-grid-light'
        }`}
      />
      {dark && (
        <>
          <canvas ref={canvasRef} className="absolute inset-0 opacity-75" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.12),transparent_55%),radial-gradient(ellipse_at_bottom_right,rgba(6,182,212,0.10),transparent_50%)]" />
        </>
      )}
    </div>
  );
}
