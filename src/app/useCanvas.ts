"use client";

import { useRef, useEffect, useState, useCallback } from "react";

interface CanvasOffset {
  x: number;
  y: number;
}

export function useCanvas() {
  const [offset, setOffset] = useState<CanvasOffset>({ x: 0, y: 0 });
  const offsetRef = useRef<CanvasOffset>({ x: 0, y: 0 });
  const velocityRef = useRef<CanvasOffset>({ x: 0, y: 0 });
  const lastScrollTime = useRef<number>(0);
  const momentumFrame = useRef<number>(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const applyOffset = useCallback((x: number, y: number) => {
    offsetRef.current = { x, y };
    if (containerRef.current) {
      containerRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    }
  }, []);

  const startMomentum = useCallback(() => {
    cancelAnimationFrame(momentumFrame.current);

    const decay = 0.95;
    const minVelocity = 0.5;

    const animate = () => {
      const vx = velocityRef.current.x * decay;
      const vy = velocityRef.current.y * decay;
      velocityRef.current = { x: vx, y: vy };

      if (Math.abs(vx) < minVelocity && Math.abs(vy) < minVelocity) {
        velocityRef.current = { x: 0, y: 0 };
        setOffset({ ...offsetRef.current });
        return;
      }

      const newX = offsetRef.current.x - vx;
      const newY = offsetRef.current.y - vy;
      applyOffset(newX, newY);

      momentumFrame.current = requestAnimationFrame(animate);
    };

    momentumFrame.current = requestAnimationFrame(animate);
  }, [applyOffset]);

  useEffect(() => {
    let scrollEndTimer: ReturnType<typeof setTimeout>;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      cancelAnimationFrame(momentumFrame.current);

      const now = performance.now();
      const dt = now - lastScrollTime.current;
      lastScrollTime.current = now;

      // Firefox reports deltaMode=1 (lines) instead of 0 (pixels)
      const multiplier = e.deltaMode === 1 ? 20 : 1;
      const deltaX = e.deltaX * multiplier;
      const deltaY = e.deltaY * multiplier;

      // Smooth velocity tracking
      if (dt > 0 && dt < 100) {
        velocityRef.current = {
          x: deltaX,
          y: deltaY,
        };
      }

      const newX = offsetRef.current.x - deltaX;
      const newY = offsetRef.current.y - deltaY;
      applyOffset(newX, newY);

      // Detect scroll end and start momentum
      clearTimeout(scrollEndTimer);
      scrollEndTimer = setTimeout(() => {
        startMomentum();
      }, 50);
    };

    // --- Touch panning ---
    let touchActive = false;
    let lastTouchX = 0;
    let lastTouchY = 0;
    let lastTouchTime = 0;

    const isTouchOnBackground = (e: TouchEvent): boolean => {
      const target = e.target as HTMLElement;
      // Only pan when touching the desktop background directly —
      // the container div (which has the transform) or the outer .mac-desktop div.
      // Do NOT pan if touch is on an icon, window, menu bar, or other interactive element.
      if (target === containerRef.current) return true;
      if (target.classList.contains("mac-desktop")) return true;
      return false;
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      if (!isTouchOnBackground(e)) return;

      e.preventDefault();
      cancelAnimationFrame(momentumFrame.current);
      touchActive = true;

      const touch = e.touches[0];
      lastTouchX = touch.clientX;
      lastTouchY = touch.clientY;
      lastTouchTime = performance.now();
      velocityRef.current = { x: 0, y: 0 };
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!touchActive || e.touches.length !== 1) return;
      e.preventDefault();

      const touch = e.touches[0];
      const now = performance.now();
      const dt = now - lastTouchTime;

      const dx = touch.clientX - lastTouchX;
      const dy = touch.clientY - lastTouchY;

      // Track velocity for momentum
      if (dt > 0 && dt < 100) {
        velocityRef.current = {
          x: -dx,
          y: -dy,
        };
      }

      const newX = offsetRef.current.x + dx;
      const newY = offsetRef.current.y + dy;
      applyOffset(newX, newY);

      lastTouchX = touch.clientX;
      lastTouchY = touch.clientY;
      lastTouchTime = now;
    };

    const handleTouchEnd = () => {
      if (!touchActive) return;
      touchActive = false;
      startMomentum();
    };

    window.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("touchstart", handleTouchStart, { passive: false });
    window.addEventListener("touchmove", handleTouchMove, { passive: false });
    window.addEventListener("touchend", handleTouchEnd);
    window.addEventListener("touchcancel", handleTouchEnd);

    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleTouchEnd);
      window.removeEventListener("touchcancel", handleTouchEnd);
      cancelAnimationFrame(momentumFrame.current);
      clearTimeout(scrollEndTimer);
    };
  }, [applyOffset, startMomentum]);

  return { offset, offsetRef, containerRef };
}
