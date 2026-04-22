import { useEffect, useRef } from 'react';

const PriceChart = ({ currentPrice, triggerPrice, isTriggered, executedPrice }) => {
  const canvasRef = useRef(null);
  const priceHistoryRef = useRef([]);

  useEffect(() => {
    priceHistoryRef.current.push(currentPrice);
    if (priceHistoryRef.current.length > 120) {
      priceHistoryRef.current.shift();
    }
  }, [currentPrice]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(200, rect.width);
    const height = Math.max(120, rect.height);

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const padding = 12;
    const graphWidth = width - padding * 2;
    const graphHeight = height - padding * 2;

    ctx.fillStyle = 'rgba(6, 9, 16, 0.6)';
    ctx.fillRect(0, 0, width, height);

    const minPrice = Math.min(70000, ...priceHistoryRef.current, triggerPrice);
    const maxPrice = Math.max(90000, ...priceHistoryRef.current, triggerPrice);
    const priceRange = maxPrice - minPrice || 1;

    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i += 1) {
      const y = padding + (graphHeight / 4) * i;
      ctx.beginPath();
      ctx.moveTo(padding, y);
      ctx.lineTo(width - padding, y);
      ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(0,255,170,0.2)';
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 2]);
    const triggerY = padding + graphHeight - ((triggerPrice - minPrice) / priceRange) * graphHeight;
    ctx.beginPath();
    ctx.moveTo(padding, triggerY);
    ctx.lineTo(width - padding, triggerY);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = isTriggered ? 'rgba(255,68,68,0.8)' : 'rgba(0,255,170,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();

    priceHistoryRef.current.forEach((price, index) => {
      const x = padding + (index / Math.max(1, priceHistoryRef.current.length - 1)) * graphWidth;
      const y = padding + graphHeight - ((price - minPrice) / priceRange) * graphHeight;

      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });

    ctx.stroke();

    if (priceHistoryRef.current.length > 0) {
      const lastPrice = priceHistoryRef.current[priceHistoryRef.current.length - 1];
      const lastX = padding + graphWidth;
      const lastY = padding + graphHeight - ((lastPrice - minPrice) / priceRange) * graphHeight;

      ctx.fillStyle = isTriggered ? 'rgba(255,68,68,0.9)' : 'rgba(0,255,170,0.9)';
      ctx.beginPath();
      ctx.arc(lastX, lastY, 3, 0, Math.PI * 2);
      ctx.fill();

      if (isTriggered) {
        ctx.strokeStyle = 'rgba(255,68,68,0.4)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(lastX, lastY, 6, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.font = '10px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`$${Math.round(currentPrice).toLocaleString()}`, width - 4, 12);
  }, [currentPrice, triggerPrice, isTriggered]);

  return (
    <div className="glass-card rounded-xl border border-white/10 bg-black/30 p-3">
      <div className="mb-2 flex items-center justify-between">
        <p className="text-xs font-semibold text-slate-300">Price Movement</p>
        <p className={`text-xs font-bold ${isTriggered ? 'text-rialo-danger' : 'text-rialo-accent'}`}>
          {isTriggered ? '✓ TRIGGERED' : 'Tracking'}
        </p>
      </div>
      <canvas ref={canvasRef} className="h-28 w-full" />
      <div className="mt-2 flex justify-between text-[10px] text-slate-400">
        <span>Trigger: ${triggerPrice.toLocaleString()}</span>
        <span>Current: ${currentPrice.toLocaleString()}</span>
      </div>
    </div>
  );
};

export default PriceChart;
