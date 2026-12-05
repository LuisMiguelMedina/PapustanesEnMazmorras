import { FC, useEffect, useRef } from 'react';
import './ChristmasEffects.scss';

interface ChristmasEffectsProps {
  enabled: boolean;
}

interface Particle {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  speedX: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  opacity: number;
  kind: 'snow' | 'ember';
}

const GARLAND_BULBS = [
  { color: 'red', delay: '0s' },
  { color: 'gold', delay: '0.45s' },
  { color: 'emerald', delay: '0.9s' },
  { color: 'ice', delay: '1.35s' },
  { color: 'red', delay: '0.3s' },
  { color: 'gold', delay: '0.75s' },
  { color: 'emerald', delay: '1.2s' },
  { color: 'ice', delay: '1.65s' },
  { color: 'red', delay: '0.15s' },
  { color: 'gold', delay: '0.6s' },
  { color: 'emerald', delay: '1.05s' },
  { color: 'ice', delay: '1.5s' },
  { color: 'red', delay: '0.4s' },
  { color: 'gold', delay: '0.85s' },
  { color: 'emerald', delay: '1.3s' },
  { color: 'ice', delay: '1.75s' },
];

export const ChristmasEffects: FC<ChristmasEffectsProps> = ({ enabled }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!enabled) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let animationFrameId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let particles: Particle[] = [];

    const initParticles = () => {
      const snowCount = Math.min(85, Math.max(36, Math.floor(width / 18)));
      const emberCount = Math.min(20, Math.max(8, Math.floor(width / 80)));

      particles = [];

      for (let i = 0; i < snowCount; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          radius: 1.2 + Math.random() * 2.8,
          speedY: 0.45 + Math.random() * 1.15,
          speedX: (Math.random() - 0.5) * 0.25,
          swayAmp: 0.35 + Math.random() * 0.85,
          swayFreq: 0.008 + Math.random() * 0.015,
          phase: Math.random() * Math.PI * 2,
          opacity: 0.35 + Math.random() * 0.55,
          kind: 'snow',
        });
      }

      for (let i = 0; i < emberCount; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          radius: 1 + Math.random() * 1.8,
          speedY: -(0.18 + Math.random() * 0.35),
          speedX: (Math.random() - 0.5) * 0.2,
          swayAmp: 0.25 + Math.random() * 0.5,
          swayFreq: 0.01 + Math.random() * 0.02,
          phase: Math.random() * Math.PI * 2,
          opacity: 0.3 + Math.random() * 0.5,
          kind: 'ember',
        });
      }
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initParticles();
    };

    resize();
    window.addEventListener('resize', resize);

    let tick = 0;

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);
      tick += 1;

      for (const p of particles) {
        if (!prefersReducedMotion) {
          p.y += p.speedY;
          p.x += p.speedX + Math.sin(tick * p.swayFreq + p.phase) * p.swayAmp;

          if (p.kind === 'snow' && p.y > height + 8) {
            p.y = -8;
            p.x = Math.random() * width;
          } else if (p.kind === 'ember' && p.y < -8) {
            p.y = height + 8;
            p.x = Math.random() * width;
          }

          if (p.x > width + 10) p.x = -10;
          if (p.x < -10) p.x = width + 10;
        }

        if (p.kind === 'snow') {
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * 1.6);
          grad.addColorStop(0, `rgba(248, 250, 252, ${p.opacity})`);
          grad.addColorStop(0.55, `rgba(224, 242, 254, ${p.opacity * 0.65})`);
          grad.addColorStop(1, 'rgba(224, 242, 254, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius * 1.6, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const twinkle = 0.55 + 0.45 * Math.sin(tick * 0.05 + p.phase);
          const alpha = p.opacity * twinkle;
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * 2.4);
          grad.addColorStop(0, `rgba(253, 224, 71, ${alpha})`);
          grad.addColorStop(0.5, `rgba(245, 158, 11, ${alpha * 0.5})`);
          grad.addColorStop(1, 'rgba(245, 158, 11, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius * 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (!prefersReducedMotion) {
        animationFrameId = window.requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    return () => {
      window.removeEventListener('resize', resize);
      if (animationFrameId) {
        window.cancelAnimationFrame(animationFrameId);
      }
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      {/* Full-viewport snowfall & solstice embers canvas */}
      <canvas
        ref={canvasRef}
        className="christmas-snow-canvas"
        aria-hidden="true"
      />

      {/* Festive Fairy Lights Garland along top of main page */}
      <div className="christmas-garland-bar" aria-hidden="true">
        <div className="garland-wire" />
        <div className="garland-bulbs">
          {GARLAND_BULBS.map((bulb, idx) => (
            <span
              key={idx}
              className={`garland-bulb garland-bulb--${bulb.color}`}
              style={{ animationDelay: bulb.delay }}
            />
          ))}
        </div>
      </div>
    </>
  );
};
