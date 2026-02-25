'use client';

import { useRef, useState, useCallback, useEffect } from 'react';

type Tool = 'pencil' | 'brush' | 'eraser' | 'line' | 'rectangle' | 'oval' | 'fill' | 'selection';

// Classic Mac 8x8 1-bit patterns
const PATTERNS: boolean[][] = [
  // Solid black
  Array(64).fill(true),
  // Solid white
  Array(64).fill(false),
  // 50% dither (checkerboard)
  Array.from({ length: 64 }, (_, i) => {
    const x = i % 8;
    const y = Math.floor(i / 8);
    return (x + y) % 2 === 0;
  }),
  // Horizontal lines
  Array.from({ length: 64 }, (_, i) => Math.floor(i / 8) % 2 === 0),
  // Vertical lines
  Array.from({ length: 64 }, (_, i) => (i % 8) % 2 === 0),
  // Diagonal lines (top-left to bottom-right)
  Array.from({ length: 64 }, (_, i) => {
    const x = i % 8;
    const y = Math.floor(i / 8);
    return (x + y) % 4 === 0;
  }),
  // Diagonal lines (other direction)
  Array.from({ length: 64 }, (_, i) => {
    const x = i % 8;
    const y = Math.floor(i / 8);
    return (x - y + 8) % 4 === 0;
  }),
  // Heavy dither (75% black)
  Array.from({ length: 64 }, (_, i) => {
    const x = i % 8;
    const y = Math.floor(i / 8);
    return !((x % 2 === 1) && (y % 2 === 1));
  }),
  // Light dither (25% black)
  Array.from({ length: 64 }, (_, i) => {
    const x = i % 8;
    const y = Math.floor(i / 8);
    return (x % 2 === 0) && (y % 2 === 0);
  }),
  // Cross-hatch
  Array.from({ length: 64 }, (_, i) => {
    const x = i % 8;
    const y = Math.floor(i / 8);
    return x % 4 === 0 || y % 4 === 0;
  }),
];

function createPatternCanvas(pattern: boolean[]): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 8;
  c.height = 8;
  const ctx = c.getContext('2d')!;
  const imageData = ctx.createImageData(8, 8);
  for (let i = 0; i < 64; i++) {
    const idx = i * 4;
    const val = pattern[i] ? 0 : 255;
    imageData.data[idx] = val;
    imageData.data[idx + 1] = val;
    imageData.data[idx + 2] = val;
    imageData.data[idx + 3] = 255;
  }
  ctx.putImageData(imageData, 0, 0);
  return c;
}

function floodFill(
  imageData: ImageData,
  startX: number,
  startY: number,
  pattern: boolean[]
) {
  const { width, height, data } = imageData;
  const getPixel = (x: number, y: number) => {
    const idx = (y * width + x) * 4;
    return data[idx]; // just check R channel (0=black, 255=white)
  };
  const setPixel = (x: number, y: number, black: boolean) => {
    const idx = (y * width + x) * 4;
    const val = black ? 0 : 255;
    data[idx] = val;
    data[idx + 1] = val;
    data[idx + 2] = val;
    data[idx + 3] = 255;
  };

  if (startX < 0 || startX >= width || startY < 0 || startY >= height) return;

  const targetColor = getPixel(startX, startY);
  const stack: [number, number][] = [[startX, startY]];
  const visited = new Uint8Array(width * height);

  while (stack.length > 0) {
    const [x, y] = stack.pop()!;
    if (x < 0 || x >= width || y < 0 || y >= height) continue;
    const key = y * width + x;
    if (visited[key]) continue;
    if (getPixel(x, y) !== targetColor) continue;

    visited[key] = 1;
    const patternIdx = (y % 8) * 8 + (x % 8);
    setPixel(x, y, pattern[patternIdx]);

    stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
  }
}

// Tool icons as small SVGs
function ToolIcon({ tool, size = 18 }: { tool: Tool; size?: number }) {
  const s = size;
  switch (tool) {
    case 'pencil':
      return (
        <svg width={s} height={s} viewBox="0 0 16 16">
          <line x1="3" y1="13" x2="12" y2="4" stroke="black" strokeWidth="1.5" />
          <polygon points="12,4 14,2 14,4 12,6" fill="black" />
          <line x1="3" y1="13" x2="5" y2="13" stroke="black" strokeWidth="1" />
        </svg>
      );
    case 'brush':
      return (
        <svg width={s} height={s} viewBox="0 0 16 16">
          <line x1="4" y1="14" x2="10" y2="6" stroke="black" strokeWidth="1.5" />
          <rect x="9" y="2" width="5" height="5" rx="1" fill="black" />
        </svg>
      );
    case 'eraser':
      return (
        <svg width={s} height={s} viewBox="0 0 16 16">
          <rect x="2" y="6" width="12" height="7" rx="1" fill="white" stroke="black" strokeWidth="1" />
          <rect x="2" y="9" width="12" height="4" rx="0" fill="black" stroke="black" strokeWidth="1" />
        </svg>
      );
    case 'line':
      return (
        <svg width={s} height={s} viewBox="0 0 16 16">
          <line x1="2" y1="14" x2="14" y2="2" stroke="black" strokeWidth="1.5" />
        </svg>
      );
    case 'rectangle':
      return (
        <svg width={s} height={s} viewBox="0 0 16 16">
          <rect x="2" y="3" width="12" height="10" fill="none" stroke="black" strokeWidth="1.5" />
        </svg>
      );
    case 'oval':
      return (
        <svg width={s} height={s} viewBox="0 0 16 16">
          <ellipse cx="8" cy="8" rx="6" ry="5" fill="none" stroke="black" strokeWidth="1.5" />
        </svg>
      );
    case 'fill':
      return (
        <svg width={s} height={s} viewBox="0 0 16 16">
          <path d="M4 12 L8 4 L12 12 Z" fill="none" stroke="black" strokeWidth="1" />
          <line x1="5" y1="10" x2="11" y2="10" stroke="black" strokeWidth="1" />
          <rect x="5" y="10" width="6" height="2" fill="black" />
          <circle cx="13" cy="6" r="2" fill="black" />
        </svg>
      );
    case 'selection':
      return (
        <svg width={s} height={s} viewBox="0 0 16 16">
          <rect
            x="2" y="3" width="12" height="10"
            fill="none"
            stroke="black"
            strokeWidth="1"
            strokeDasharray="2 2"
          />
        </svg>
      );
  }
}

const TOOLS: Tool[] = ['selection', 'pencil', 'brush', 'eraser', 'line', 'rectangle', 'oval', 'fill'];

export default function PaintApp() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const [selectedTool, setSelectedTool] = useState<Tool>('pencil');
  const [selectedPattern, setSelectedPattern] = useState(0); // index into PATTERNS
  const drawState = useRef<{
    drawing: boolean;
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    snapshot: ImageData | null;
  }>({
    drawing: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    snapshot: null,
  });
  const [selection, setSelection] = useState<{
    x: number;
    y: number;
    w: number;
    h: number;
  } | null>(null);
  const [canvasReady, setCanvasReady] = useState(false);

  // Initialize canvas to white
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = false;
    setCanvasReady(true);
  }, []);

  const getCanvasCoords = useCallback((e: React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: Math.floor((e.clientX - rect.left) * scaleX),
      y: Math.floor((e.clientY - rect.top) * scaleY),
    };
  }, []);

  const drawPixel = useCallback(
    (ctx: CanvasRenderingContext2D, x: number, y: number, size: number, isEraser: boolean) => {
      if (isEraser) {
        ctx.fillStyle = '#fff';
        ctx.fillRect(x - Math.floor(size / 2), y - Math.floor(size / 2), size, size);
      } else {
        const pattern = PATTERNS[selectedPattern];
        for (let dy = 0; dy < size; dy++) {
          for (let dx = 0; dx < size; dx++) {
            const px = x - Math.floor(size / 2) + dx;
            const py = y - Math.floor(size / 2) + dy;
            const patIdx = ((py % 8) + 8) % 8 * 8 + ((px % 8) + 8) % 8;
            ctx.fillStyle = pattern[patIdx] ? '#000' : '#fff';
            ctx.fillRect(px, py, 1, 1);
          }
        }
      }
    },
    [selectedPattern]
  );

  const drawLinePixels = useCallback(
    (ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, size: number, isEraser: boolean) => {
      // Bresenham's line
      const dx = Math.abs(x1 - x0);
      const dy = Math.abs(y1 - y0);
      const sx = x0 < x1 ? 1 : -1;
      const sy = y0 < y1 ? 1 : -1;
      let err = dx - dy;
      let cx = x0;
      let cy = y0;
      while (true) {
        drawPixel(ctx, cx, cy, size, isEraser);
        if (cx === x1 && cy === y1) break;
        const e2 = 2 * err;
        if (e2 > -dy) { err -= dy; cx += sx; }
        if (e2 < dx) { err += dx; cy += sy; }
      }
    },
    [drawPixel]
  );

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d')!;
      const { x, y } = getCanvasCoords(e);

      drawState.current = {
        drawing: true,
        startX: x,
        startY: y,
        lastX: x,
        lastY: y,
        snapshot: ctx.getImageData(0, 0, canvas.width, canvas.height),
      };

      if (selectedTool === 'pencil') {
        drawPixel(ctx, x, y, 1, false);
      } else if (selectedTool === 'brush') {
        drawPixel(ctx, x, y, 4, false);
      } else if (selectedTool === 'eraser') {
        drawPixel(ctx, x, y, 8, true);
      } else if (selectedTool === 'fill') {
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        floodFill(imageData, x, y, PATTERNS[selectedPattern]);
        ctx.putImageData(imageData, 0, 0);
        drawState.current.drawing = false;
      }
    },
    [selectedTool, selectedPattern, getCanvasCoords, drawPixel]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      const state = drawState.current;
      if (!state.drawing) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d')!;
      const { x, y } = getCanvasCoords(e);

      if (selectedTool === 'pencil') {
        drawLinePixels(ctx, state.lastX, state.lastY, x, y, 1, false);
        state.lastX = x;
        state.lastY = y;
      } else if (selectedTool === 'brush') {
        drawLinePixels(ctx, state.lastX, state.lastY, x, y, 4, false);
        state.lastX = x;
        state.lastY = y;
      } else if (selectedTool === 'eraser') {
        drawLinePixels(ctx, state.lastX, state.lastY, x, y, 8, true);
        state.lastX = x;
        state.lastY = y;
      } else if (selectedTool === 'line' || selectedTool === 'rectangle' || selectedTool === 'oval') {
        // Restore snapshot for preview
        if (state.snapshot) {
          ctx.putImageData(state.snapshot, 0, 0);
        }
        if (selectedTool === 'line') {
          drawLinePixels(ctx, state.startX, state.startY, x, y, 1, false);
        } else if (selectedTool === 'rectangle') {
          drawRectOutline(ctx, state.startX, state.startY, x, y, PATTERNS[selectedPattern]);
        } else if (selectedTool === 'oval') {
          drawOvalOutline(ctx, state.startX, state.startY, x, y, PATTERNS[selectedPattern]);
        }
      } else if (selectedTool === 'selection') {
        // Draw selection marquee on overlay
        const overlay = overlayRef.current;
        if (!overlay) return;
        const octx = overlay.getContext('2d')!;
        octx.clearRect(0, 0, overlay.width, overlay.height);
        const sx = Math.min(state.startX, x);
        const sy = Math.min(state.startY, y);
        const sw = Math.abs(x - state.startX);
        const sh = Math.abs(y - state.startY);
        octx.setLineDash([3, 3]);
        octx.strokeStyle = '#000';
        octx.lineWidth = 1;
        octx.strokeRect(sx + 0.5, sy + 0.5, sw, sh);
        octx.setLineDash([]);
      }
    },
    [selectedTool, selectedPattern, getCanvasCoords, drawLinePixels]
  );

  const handleMouseUp = useCallback(
    (e: React.MouseEvent) => {
      const state = drawState.current;
      if (!state.drawing) return;
      state.drawing = false;

      if (selectedTool === 'selection') {
        const { x, y } = getCanvasCoords(e);
        const sx = Math.min(state.startX, x);
        const sy = Math.min(state.startY, y);
        const sw = Math.abs(x - state.startX);
        const sh = Math.abs(y - state.startY);
        if (sw > 1 && sh > 1) {
          setSelection({ x: sx, y: sy, w: sw, h: sh });
        } else {
          setSelection(null);
          const overlay = overlayRef.current;
          if (overlay) {
            overlay.getContext('2d')!.clearRect(0, 0, overlay.width, overlay.height);
          }
        }
      }
    },
    [selectedTool, getCanvasCoords]
  );

  // Render pattern preview for the palette
  const patternPreviews = PATTERNS.map((pattern, idx) => {
    const key = `pat-${idx}`;
    return (
      <canvas
        key={key}
        width={8}
        height={8}
        style={{
          width: 20,
          height: 20,
          imageRendering: 'pixelated',
          border: selectedPattern === idx ? '2px solid #000' : '1px solid #888',
          cursor: 'pointer',
          boxSizing: 'border-box',
        }}
        ref={(el) => {
          if (el) {
            const ctx = el.getContext('2d')!;
            const imgData = ctx.createImageData(8, 8);
            for (let i = 0; i < 64; i++) {
              const off = i * 4;
              const val = pattern[i] ? 0 : 255;
              imgData.data[off] = val;
              imgData.data[off + 1] = val;
              imgData.data[off + 2] = val;
              imgData.data[off + 3] = 255;
            }
            ctx.putImageData(imgData, 0, 0);
          }
        }}
        onClick={() => setSelectedPattern(idx)}
      />
    );
  });

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        width: 'calc(100% + 16px)',
        height: 'calc(100% + 16px)',
        margin: -8,
        overflow: 'hidden',
        userSelect: 'none',
      }}
    >
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Tool Palette */}
        <div
          style={{
            width: 36,
            minWidth: 36,
            borderRight: '2px solid #000',
            display: 'flex',
            flexDirection: 'column',
            gap: 1,
            padding: 2,
            backgroundColor: '#fff',
          }}
        >
          {TOOLS.map((tool) => (
            <button
              key={tool}
              onClick={() => setSelectedTool(tool)}
              title={tool.charAt(0).toUpperCase() + tool.slice(1)}
              style={{
                width: 30,
                height: 30,
                border: '1px solid #000',
                backgroundColor: selectedTool === tool ? '#000' : '#fff',
                color: selectedTool === tool ? '#fff' : '#000',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 0,
                filter: selectedTool === tool ? 'invert(1)' : 'none',
              }}
            >
              <ToolIcon tool={tool} />
            </button>
          ))}
        </div>

        {/* Canvas Area */}
        <div
          style={{
            flex: 1,
            overflow: 'hidden',
            position: 'relative',
            backgroundColor: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <canvas
            ref={canvasRef}
            width={480}
            height={320}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            style={{
              imageRendering: 'pixelated',
              maxWidth: '100%',
              maxHeight: '100%',
              border: '1px solid #000',
              cursor:
                selectedTool === 'selection'
                  ? 'crosshair'
                  : selectedTool === 'fill'
                  ? 'crosshair'
                  : 'crosshair',
            }}
          />
          <canvas
            ref={overlayRef}
            width={480}
            height={320}
            style={{
              position: 'absolute',
              imageRendering: 'pixelated',
              maxWidth: '100%',
              maxHeight: '100%',
              pointerEvents: 'none',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
            }}
          />
        </div>
      </div>

      {/* Pattern Palette */}
      <div
        style={{
          borderTop: '2px solid #000',
          padding: '3px 4px',
          display: 'flex',
          gap: 3,
          alignItems: 'center',
          backgroundColor: '#fff',
          minHeight: 28,
          flexWrap: 'wrap',
        }}
      >
        {patternPreviews}
      </div>
    </div>
  );
}

function drawRectOutline(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  pattern: boolean[]
) {
  const left = Math.min(x0, x1);
  const top = Math.min(y0, y1);
  const right = Math.max(x0, x1);
  const bottom = Math.max(y0, y1);

  for (let x = left; x <= right; x++) {
    setPatternPixel(ctx, x, top, pattern);
    setPatternPixel(ctx, x, bottom, pattern);
  }
  for (let y = top; y <= bottom; y++) {
    setPatternPixel(ctx, left, y, pattern);
    setPatternPixel(ctx, right, y, pattern);
  }
}

function drawOvalOutline(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  pattern: boolean[]
) {
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  const rx = Math.abs(x1 - x0) / 2;
  const ry = Math.abs(y1 - y0) / 2;
  if (rx < 1 || ry < 1) return;

  // Midpoint ellipse algorithm
  let x = 0;
  let y = ry;
  let d1 = ry * ry - rx * rx * ry + 0.25 * rx * rx;
  let dx = 2 * ry * ry * x;
  let dy = 2 * rx * rx * y;

  const plot = (px: number, py: number) => {
    setPatternPixel(ctx, Math.round(cx + px), Math.round(cy + py), pattern);
    setPatternPixel(ctx, Math.round(cx - px), Math.round(cy + py), pattern);
    setPatternPixel(ctx, Math.round(cx + px), Math.round(cy - py), pattern);
    setPatternPixel(ctx, Math.round(cx - px), Math.round(cy - py), pattern);
  };

  while (dx < dy) {
    plot(x, y);
    x++;
    dx += 2 * ry * ry;
    if (d1 < 0) {
      d1 += dx + ry * ry;
    } else {
      y--;
      dy -= 2 * rx * rx;
      d1 += dx - dy + ry * ry;
    }
  }

  let d2 = ry * ry * (x + 0.5) * (x + 0.5) + rx * rx * (y - 1) * (y - 1) - rx * rx * ry * ry;
  while (y >= 0) {
    plot(x, y);
    y--;
    dy -= 2 * rx * rx;
    if (d2 > 0) {
      d2 += rx * rx - dy;
    } else {
      x++;
      dx += 2 * ry * ry;
      d2 += dx - dy + rx * rx;
    }
  }
}

function setPatternPixel(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  pattern: boolean[]
) {
  const patIdx = ((y % 8) + 8) % 8 * 8 + ((x % 8) + 8) % 8;
  ctx.fillStyle = pattern[patIdx] ? '#000' : '#fff';
  ctx.fillRect(x, y, 1, 1);
}
