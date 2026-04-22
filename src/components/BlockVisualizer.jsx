import { useEffect, useRef } from 'react';

const PARTICLE_COUNT = 500;
const CONGESTED_SUCCESS_RATE = 0.25;

const pickOutcome = (mode) => {
  if (mode === 'normal') {
    return 'success';
  }

  return Math.random() < CONGESTED_SUCCESS_RATE ? 'success' : 'fail';
};

const createParticle = (width, height, mode) => {
  const radius = 1 + Math.random() * 1.7;
  const baseVx = 0.9 + Math.random() * 2.1;

  return {
    x: -Math.random() * width,
    y: 8 + Math.random() * Math.max(16, height - 16),
    vx: baseVx,
    baseVx,
    vy: 0,
    blockedAtGate: false,
    radius,
    opacity: 0.45 + Math.random() * 0.4,
    reacted: false,
    outcome: pickOutcome(mode)
  };
};

const resetParticle = (particle, width, height, mode) => {
  particle.x = -Math.random() * (width * 0.35) - 6;
  particle.y = 8 + Math.random() * Math.max(16, height - 16);
  particle.baseVx = 0.9 + Math.random() * 2.1;
  particle.vx = particle.baseVx;
  particle.vy = 0;
  particle.blockedAtGate = false;
  particle.radius = 1 + Math.random() * 1.7;
  particle.opacity = 0.45 + Math.random() * 0.4;
  particle.reacted = false;
  particle.outcome = pickOutcome(mode);
};

const BlockVisualizer = ({
  startBlock,
  count,
  currentBlock,
  reservedSlot,
  isCongested,
  executedBlock,
  simulationMode,
  currentScenario,
  executionPulse
}) => {
  const canvasRef = useRef(null);
  const particlesRef = useRef([]);
  const modeRef = useRef(simulationMode);
  const rafRef = useRef(null);
  const highlightedRef = useRef(null);

  const activateHighlightedDot = (height) => {
    const behavior =
      currentScenario === 1 ? 'pass' : currentScenario === 3 && reservedSlot ? 'pass' : 'fail';

    highlightedRef.current = {
      x: -24,
      y: Math.max(34, Math.min(height - 34, height * 0.48)),
      vx: 2.4,
      vy: 0,
      radius: 4.6,
      phase: 'approach',
      behavior,
      statusText: behavior === 'pass' ? 'EXECUTING' : 'FAILED'
    };
  };

  useEffect(() => {
    modeRef.current = simulationMode;

    if (!particlesRef.current.length) {
      return;
    }

    if (simulationMode === 'normal') {
      particlesRef.current.forEach((particle) => {
        particle.outcome = 'success';
        particle.opacity = Math.max(particle.opacity, 0.65);
        particle.vx = Math.max(particle.vx, particle.baseVx);
      });
      return;
    }

    particlesRef.current.forEach((particle) => {
      particle.outcome = Math.random() < CONGESTED_SUCCESS_RATE ? 'success' : 'fail';
      particle.reacted = false;
      particle.opacity = Math.max(0.35, particle.opacity);
      particle.vx = particle.baseVx;
      particle.vy = 0;
      particle.blockedAtGate = false;
    });
  }, [simulationMode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !executionPulse) {
      return;
    }

    const rect = canvas.getBoundingClientRect();
    const height = Math.max(180, rect.height);
    activateHighlightedDot(height);
  }, [executionPulse, currentScenario, reservedSlot]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return undefined;
    }

    const ctx = canvas.getContext('2d');
    const dpr = Math.max(1, window.devicePixelRatio || 1);

    let width = 0;
    let height = 0;

    const setupCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(320, rect.width);
      height = Math.max(180, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (particlesRef.current.length !== PARTICLE_COUNT) {
        particlesRef.current = Array.from({ length: PARTICLE_COUNT }, () =>
          createParticle(width, height, modeRef.current)
        );
      }
    };

    setupCanvas();

    const draw = () => {
      const centerX = width * 0.5;
      const hasReservedGate = currentScenario === 3 && Boolean(reservedSlot);
      const gateGapY = highlightedRef.current ? highlightedRef.current.y : height * 0.5;
      const gateGapHalf = hasReservedGate ? 13 : 0;
      ctx.clearRect(0, 0, width, height);

      ctx.fillStyle = 'rgba(6, 9, 16, 0.82)';
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = 'rgba(255,255,255,0.10)';
      ctx.lineWidth = 1;
      if (hasReservedGate) {
        ctx.beginPath();
        ctx.moveTo(centerX, 0);
        ctx.lineTo(centerX, Math.max(0, gateGapY - gateGapHalf));
        ctx.moveTo(centerX, Math.min(height, gateGapY + gateGapHalf));
        ctx.lineTo(centerX, height);
        ctx.stroke();

        ctx.fillStyle = 'rgba(255, 215, 0, 0.25)';
        ctx.fillRect(centerX - 2, gateGapY - gateGapHalf, 4, gateGapHalf * 2);
      } else {
        ctx.beginPath();
        ctx.moveTo(centerX, 0);
        ctx.lineTo(centerX, height);
        ctx.stroke();
      }

      particlesRef.current.forEach((particle) => {
        if (!particle.reacted && particle.x + particle.vx >= centerX) {
          particle.reacted = true;

          if (particle.outcome === 'fail') {
            particle.blockedAtGate = true;
            particle.x = centerX - 1.5;
            particle.vx = 0;
            particle.vy = 0.55 + Math.random() * 0.65;
          }
        }

        if (particle.reacted && particle.outcome === 'fail') {
          particle.opacity -= 0.11;
          particle.x += (Math.random() - 0.5) * 0.5;
          particle.y += particle.vy;
        } else {
          particle.vx = particle.baseVx;
          particle.opacity = Math.min(1, particle.opacity + 0.01);
          particle.x += particle.vx;
        }

        if (particle.opacity <= 0.02 || particle.x > width + 8 || particle.y > height + 8) {
          resetParticle(particle, width, height, modeRef.current);
        }

        const color = particle.reacted
          ? particle.outcome === 'success'
            ? '0,255,170'
            : '255,68,68'
          : modeRef.current === 'congested'
            ? '255,190,190'
            : '170,255,235';

        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${color}, ${particle.opacity})`;
        ctx.fill();
      });

      const highlighted = highlightedRef.current;
      if (highlighted) {
        if (highlighted.phase === 'approach') {
          highlighted.x += highlighted.vx;

          if (highlighted.x + highlighted.radius >= centerX) {
            if (highlighted.behavior === 'fail') {
              highlighted.phase = 'stuck';
              highlighted.x = centerX - highlighted.radius - 0.8;
              highlighted.vx = 0;
              highlighted.vy = 0;
              highlighted.statusText = 'FAILED AT GATE';
            } else {
              highlighted.phase = 'pass';
              highlighted.statusText = 'EXECUTING';
            }
          }
        } else if (highlighted.phase === 'pass') {
          highlighted.vx = 2.8;
          highlighted.x += highlighted.vx;
          if (highlighted.x > width + 28) {
            highlightedRef.current = null;
          }
        } else {
          highlighted.x = centerX - highlighted.radius - 0.8;
        }

        ctx.beginPath();
        ctx.arc(highlighted.x, highlighted.y, highlighted.radius, 0, Math.PI * 2);
        ctx.fillStyle = highlighted.phase === 'stuck' ? 'rgba(255, 77, 77, 0.98)' : 'rgba(255, 215, 0, 0.98)';
        ctx.shadowColor = highlighted.phase === 'stuck' ? 'rgba(255, 68, 68, 0.9)' : 'rgba(255, 215, 0, 0.95)';
        ctx.shadowBlur = 14;
        ctx.fill();
        ctx.shadowBlur = 0;

        ctx.fillStyle = highlighted.phase === 'stuck' ? 'rgba(255, 120, 120, 0.95)' : 'rgba(255, 230, 120, 0.95)';
        ctx.font = '600 11px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
        ctx.textAlign = highlighted.phase === 'stuck' ? 'right' : 'left';
        const labelX = highlighted.phase === 'stuck' ? highlighted.x - 10 : highlighted.x + 10;
        ctx.fillText(highlighted.statusText, labelX, highlighted.y - 8);
      }

      if (hasReservedGate && reservedSlot) {
        ctx.fillStyle = 'rgba(255, 220, 120, 0.95)';
        ctx.font = '600 10px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`RESERVED BLOCK #${reservedSlot}`, centerX, Math.min(height - 8, gateGapY + 24));
      }

      rafRef.current = window.requestAnimationFrame(draw);
    };

    rafRef.current = window.requestAnimationFrame(draw);

    const observer = new ResizeObserver(() => {
      setupCanvas();
    });

    observer.observe(canvas);

    return () => {
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
      }
      observer.disconnect();
    };
  }, []);

  return (
    <div className="glass-card rounded-2xl bg-rialo-card p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-lg font-semibold">Congestion Flow Simulator</h3>
        <span className="text-xs text-slate-400">{PARTICLE_COUNT} active particles</span>
      </div>

      <p className="mb-4 text-sm text-slate-400">
        Center gate behavior: in congestion mode, 25% continue neon-green and 75% are blocked at the gate, turn red, and fade out. In normal mode, every dot passes.
      </p>

      <div className="relative overflow-hidden rounded-xl border border-white/10 bg-black/30">
        <canvas ref={canvasRef} className="h-56 w-full sm:h-64" />
        <div className="pointer-events-none absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-white/20" />
        <div className="pointer-events-none absolute left-1/2 top-2 -translate-x-1/2 rounded bg-black/60 px-2 py-1 text-[10px] uppercase tracking-wider text-slate-300">
          Decision Gate
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-slate-300 sm:grid-cols-4">
        <span className="inline-flex items-center gap-2 rounded border border-white/10 bg-black/20 px-2 py-1">
          <span className="h-2.5 w-2.5 rounded-full bg-[#00FFAA]" /> Success Stream
        </span>
        <span className="inline-flex items-center gap-2 rounded border border-white/10 bg-black/20 px-2 py-1">
          <span className="h-2.5 w-2.5 rounded-full bg-[#FF4444]" /> Failed Under Load
        </span>
        <span className="inline-flex items-center gap-2 rounded border border-white/10 bg-black/20 px-2 py-1">
          Mode: {simulationMode === 'normal' ? 'NORMAL' : 'CONGESTED'}
        </span>
        <span className="inline-flex items-center gap-2 rounded border border-white/10 bg-black/20 px-2 py-1">
          Block #{currentBlock}
        </span>
      </div>

      <p className="mt-3 text-xs text-slate-500">
        Reserved slot #{reservedSlot ?? 'None'} | Executed block #{executedBlock ?? 'Pending'} | Window {startBlock} to {startBlock + count - 1}
      </p>
    </div>
  );
};

export default BlockVisualizer;
