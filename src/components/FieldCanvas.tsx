import { useRef, useEffect, useCallback } from 'react';
import type { Charge } from '../types';
import { getAllFieldLines } from '../physics/fieldLines';

interface Props {
  charges: Charge[];
  pendingCharge: number;
  onAddCharge: (x: number, y: number) => void;
}

const CHARGE_RADIUS = 13;
const GRID_SIZE = 50;

function drawArrow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number
) {
  const size = 7;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-size, -size * 0.45);
  ctx.lineTo(-size, size * 0.45);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawBackground(ctx: CanvasRenderingContext2D, w: number, h: number) {
  // Deep space background
  ctx.fillStyle = '#080818';
  ctx.fillRect(0, 0, w, h);

  // Subtle grid
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= w; x += GRID_SIZE) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y <= h; y += GRID_SIZE) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
}

function drawFieldLines(
  ctx: CanvasRenderingContext2D,
  lines: [number, number][][]
) {
  ctx.strokeStyle = 'rgba(190, 215, 255, 0.65)';
  ctx.fillStyle = 'rgba(190, 215, 255, 0.65)';
  ctx.lineWidth = 1.3;

  for (const line of lines) {
    if (line.length < 2) continue;

    ctx.beginPath();
    ctx.moveTo(line[0][0], line[0][1]);
    for (let i = 1; i < line.length; i++) {
      ctx.lineTo(line[i][0], line[i][1]);
    }
    ctx.stroke();

    // Arrow at ~60% along the line to show direction
    const arrowIdx = Math.floor(line.length * 0.6);
    if (arrowIdx > 0) {
      const [ax, ay] = line[arrowIdx];
      const [bx, by] = line[arrowIdx - 1];
      const angle = Math.atan2(ay - by, ax - bx);
      drawArrow(ctx, ax, ay, angle);
    }
  }
}

function drawCharge(ctx: CanvasRenderingContext2D, charge: Charge, index: number) {
  const isPositive = charge.q > 0;
  const color = isPositive ? '#ff4455' : '#4488ff';
  const colorRgb = isPositive ? '255, 68, 85' : '68, 136, 255';

  // Outer glow
  const glow = ctx.createRadialGradient(
    charge.x, charge.y, 0,
    charge.x, charge.y, CHARGE_RADIUS * 3
  );
  glow.addColorStop(0, `rgba(${colorRgb}, 0.35)`);
  glow.addColorStop(1, `rgba(${colorRgb}, 0)`);
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(charge.x, charge.y, CHARGE_RADIUS * 3, 0, Math.PI * 2);
  ctx.fill();

  // Main circle
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(charge.x, charge.y, CHARGE_RADIUS, 0, Math.PI * 2);
  ctx.fill();

  // Border
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // +/− symbol
  ctx.fillStyle = 'white';
  ctx.font = `bold ${CHARGE_RADIUS * 1.3}px monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(isPositive ? '+' : '−', charge.x, charge.y);

  // Value label below
  ctx.font = '11px sans-serif';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
  const label = `#${index + 1}  q=${charge.q > 0 ? '+' : ''}${charge.q}`;
  ctx.fillText(label, charge.x, charge.y + CHARGE_RADIUS + 13);
}

// ---------------------------------------------------------------------------

export function FieldCanvas({ charges, pendingCharge, onAddCharge }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    drawBackground(ctx, w, h);

    if (charges.length > 0) {
      const lines = getAllFieldLines(charges, w, h);
      drawFieldLines(ctx, lines);
      charges.forEach((c, i) => drawCharge(ctx, c, i));
    }

    // Status hint
    const sign = pendingCharge >= 0 ? '+' : '';
    ctx.font = '12px sans-serif';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText(
      `Click to place charge  q = ${sign}${pendingCharge}`,
      12,
      h - 10
    );
  }, [charges, pendingCharge]);

  // Keep canvas sized to its container
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const observer = new ResizeObserver(() => {
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight;
      draw();
    });

    observer.observe(container);
    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight;
    draw();

    return () => observer.disconnect();
  }, [draw]);

  // Redraw when charges / pendingCharge change
  useEffect(() => {
    draw();
  }, [draw]);

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      onAddCharge(e.clientX - rect.left, e.clientY - rect.top);
    },
    [onAddCharge]
  );

  return (
    <div ref={containerRef} style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
      <canvas
        ref={canvasRef}
        onClick={handleClick}
        style={{ display: 'block', cursor: 'crosshair' }}
      />
    </div>
  );
}
