'use client';

import { useState, useRef, useCallback, memo, ReactNode } from 'react';

interface WindowProps {
  title: string;
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex?: number;
  active?: boolean;
  children?: ReactNode;
  onClose?: () => void;
  onFocus?: () => void;
  onMove?: (x: number, y: number) => void;
  onResize?: (width: number, height: number) => void;
  canvasOffsetRef?: React.RefObject<{ x: number; y: number }>;
  scrollable?: boolean;
}

function Window({
  title,
  x,
  y,
  width,
  height,
  zIndex = 1,
  active = true,
  children,
  onClose,
  onFocus,
  onMove,
  onResize,
  canvasOffsetRef,
  scrollable = true,
}: WindowProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const dragOffset = useRef({ x: 0, y: 0 });
  const windowRef = useRef<HTMLDivElement>(null);

  const handleTitleBarMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if ((e.target as HTMLElement).closest('[data-close-box]')) return;
      e.stopPropagation();
      onFocus?.();
      setIsDragging(true);

      const canvasOffset = canvasOffsetRef?.current ?? { x: 0, y: 0 };
      dragOffset.current = {
        x: e.clientX - canvasOffset.x - x,
        y: e.clientY - canvasOffset.y - y,
      };

      const handleMouseMove = (e: MouseEvent) => {
        const co = canvasOffsetRef?.current ?? { x: 0, y: 0 };
        const newX = e.clientX - co.x - dragOffset.current.x;
        const newY = e.clientY - co.y - dragOffset.current.y;
        onMove?.(newX, newY);
      };

      const handleMouseUp = () => {
        setIsDragging(false);
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };

      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    },
    [x, y, onFocus, onMove, canvasOffsetRef]
  );

  const handleTitleBarTouchStart = useCallback(
    (e: React.TouchEvent) => {
      if ((e.target as HTMLElement).closest('[data-close-box]')) return;
      e.stopPropagation();
      onFocus?.();
      setIsDragging(true);

      const touch = e.touches[0];
      const canvasOffset = canvasOffsetRef?.current ?? { x: 0, y: 0 };
      dragOffset.current = {
        x: touch.clientX - canvasOffset.x - x,
        y: touch.clientY - canvasOffset.y - y,
      };

      const handleTouchMove = (e: TouchEvent) => {
        e.preventDefault();
        const touch = e.touches[0];
        const co = canvasOffsetRef?.current ?? { x: 0, y: 0 };
        const newX = touch.clientX - co.x - dragOffset.current.x;
        const newY = touch.clientY - co.y - dragOffset.current.y;
        onMove?.(newX, newY);
      };

      const handleTouchEnd = () => {
        setIsDragging(false);
        document.removeEventListener('touchmove', handleTouchMove);
        document.removeEventListener('touchend', handleTouchEnd);
        document.removeEventListener('touchcancel', handleTouchEnd);
      };

      document.addEventListener('touchmove', handleTouchMove, { passive: false });
      document.addEventListener('touchend', handleTouchEnd);
      document.addEventListener('touchcancel', handleTouchEnd);
    },
    [x, y, onFocus, onMove, canvasOffsetRef]
  );

  const handleResizeMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      onFocus?.();
      setIsResizing(true);
      const startX = e.clientX;
      const startY = e.clientY;
      const startWidth = width;
      const startHeight = height;

      const handleMouseMove = (e: MouseEvent) => {
        const newWidth = Math.max(200, startWidth + (e.clientX - startX));
        const newHeight = Math.max(100, startHeight + (e.clientY - startY));
        onResize?.(newWidth, newHeight);
      };

      const handleMouseUp = () => {
        setIsResizing(false);
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };

      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    },
    [width, height, onFocus, onResize]
  );

  const handleResizeTouchStart = useCallback(
    (e: React.TouchEvent) => {
      e.stopPropagation();
      onFocus?.();
      setIsResizing(true);
      const touch = e.touches[0];
      const startX = touch.clientX;
      const startY = touch.clientY;
      const startWidth = width;
      const startHeight = height;

      const handleTouchMove = (e: TouchEvent) => {
        e.preventDefault();
        const touch = e.touches[0];
        const newWidth = Math.max(200, startWidth + (touch.clientX - startX));
        const newHeight = Math.max(100, startHeight + (touch.clientY - startY));
        onResize?.(newWidth, newHeight);
      };

      const handleTouchEnd = () => {
        setIsResizing(false);
        document.removeEventListener('touchmove', handleTouchMove);
        document.removeEventListener('touchend', handleTouchEnd);
        document.removeEventListener('touchcancel', handleTouchEnd);
      };

      document.addEventListener('touchmove', handleTouchMove, { passive: false });
      document.addEventListener('touchend', handleTouchEnd);
      document.addEventListener('touchcancel', handleTouchEnd);
    },
    [width, height, onFocus, onResize]
  );

  const handleWindowMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      onFocus?.();
    },
    [onFocus]
  );

  // Scrollbar state
  const [scrollY, setScrollY] = useState(0);
  const [scrollX, setScrollX] = useState(0);
  const contentRef = useRef<HTMLDivElement>(null);

  const SCROLLBAR_SIZE = 30;
  const TITLE_BAR_HEIGHT = 40;

  const handleScroll = () => {
    if (!contentRef.current) return;
    const el = contentRef.current;
    const maxScrollY = el.scrollHeight - el.clientHeight;
    const maxScrollX = el.scrollWidth - el.clientWidth;
    setScrollY(maxScrollY > 0 ? el.scrollTop / maxScrollY : 0);
    setScrollX(maxScrollX > 0 ? el.scrollLeft / maxScrollX : 0);
  };

  const scrollBy = (dx: number, dy: number) => {
    if (!contentRef.current) return;
    contentRef.current.scrollBy({ left: dx, top: dy });
  };

  return (
    <div
      ref={windowRef}
      onMouseDown={handleWindowMouseDown}
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: width,
        height: height,
        zIndex: zIndex,
        border: '2px solid #000',
        backgroundColor: '#fff',
        display: 'flex',
        flexDirection: 'column',
        fontFamily: 'var(--font-geneva)',
        fontSize: 20,
      }}
      className="mac-pixel-perfect"
    >
      {/* Title Bar */}
      <div
        onMouseDown={handleTitleBarMouseDown}
        onTouchStart={handleTitleBarTouchStart}
        style={{
          height: TITLE_BAR_HEIGHT,
          minHeight: TITLE_BAR_HEIGHT,
          display: 'flex',
          alignItems: 'center',
          borderBottom: '2px solid #000',
          cursor: isDragging ? 'grabbing' : 'grab',
          position: 'relative',
          overflow: 'hidden',
          touchAction: 'none',
        }}
      >
        {/* Horizontal line pattern background — only for active window */}
        {active && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage:
                'repeating-linear-gradient(to bottom, #000 0px, #000 2px, #fff 2px, #fff 4px)',
            }}
          />
        )}

        {/* Close Box */}
        <div
          data-close-box
          onClick={(e) => {
            e.stopPropagation();
            onClose?.();
          }}
          style={{
            position: 'relative',
            zIndex: 1,
            width: 24,
            height: 24,
            border: '2px solid #000',
            backgroundColor: '#fff',
            marginLeft: 8,
            cursor: 'pointer',
            flexShrink: 0,
          }}
        />

        {/* Title */}
        <div
          style={{
            position: 'relative',
            zIndex: 1,
            flex: 1,
            textAlign: 'center',
          }}
        >
          <span
            style={{
              backgroundColor: '#fff',
              padding: '0 16px',
              fontFamily: 'var(--font-chicago)',
              fontSize: 24,
              fontWeight: 'bold',
            }}
          >
            {title}
          </span>
        </div>

        {/* Spacer for symmetry */}
        <div style={{ width: 40, flexShrink: 0 }} />
      </div>

      {/* Content Area with Scrollbars */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden', position: 'relative' }}>
        {/* Main Content */}
        <div
          ref={contentRef}
          onScroll={handleScroll}
          style={{
            flex: 1,
            overflow: scrollable ? 'auto' : 'hidden',
            scrollbarWidth: 'none',
            padding: 8,
          }}
        >
          <style>{`div::-webkit-scrollbar { display: none; }`}</style>
          {children}
        </div>

        {/* Vertical Scrollbar */}
        {scrollable && (
          <div
            style={{
              width: SCROLLBAR_SIZE,
              borderLeft: '2px solid #000',
              display: 'flex',
              flexDirection: 'column',
              backgroundColor: '#fff',
            }}
          >
            {/* Up Arrow */}
            <button
              onClick={() => scrollBy(0, -40)}
              style={{
                width: SCROLLBAR_SIZE,
                height: SCROLLBAR_SIZE,
                border: 'none',
                borderBottom: '2px solid #000',
                backgroundColor: '#fff',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 0,
              }}
            >
              <ScrollArrow direction="up" />
            </button>

            {/* Track */}
            <div
              className="mac-scrollbar-track"
              style={{
                flex: 1,
                position: 'relative',
              }}
            >
              {/* Thumb */}
              <div
                style={{
                  position: 'absolute',
                  top: `${scrollY * 70}%`,
                  left: 2,
                  right: 2,
                  height: '30%',
                  minHeight: 20,
                  backgroundColor: '#fff',
                  border: '2px solid #000',
                }}
              />
            </div>

            {/* Down Arrow */}
            <button
              onClick={() => scrollBy(0, 40)}
              style={{
                width: SCROLLBAR_SIZE,
                height: SCROLLBAR_SIZE,
                border: 'none',
                borderTop: '2px solid #000',
                backgroundColor: '#fff',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 0,
              }}
            >
              <ScrollArrow direction="down" />
            </button>
          </div>
        )}
      </div>

      {/* Bottom Bar (horizontal scrollbar + resize handle) */}
      {scrollable && (
        <div
          style={{
            height: SCROLLBAR_SIZE,
            borderTop: '2px solid #000',
            display: 'flex',
          }}
        >
          {/* Left Arrow */}
          <button
            onClick={() => scrollBy(-40, 0)}
            style={{
              width: SCROLLBAR_SIZE,
              height: SCROLLBAR_SIZE,
              border: 'none',
              borderRight: '2px solid #000',
              backgroundColor: '#fff',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 0,
            }}
          >
            <ScrollArrow direction="left" />
          </button>

          {/* Horizontal Track */}
          <div
            className="mac-scrollbar-track"
            style={{
              flex: 1,
              position: 'relative',
            }}
          >
            {/* Thumb */}
            <div
              style={{
                position: 'absolute',
                left: `${scrollX * 70}%`,
                top: 2,
                bottom: 2,
                width: '30%',
                minWidth: 20,
                backgroundColor: '#fff',
                border: '2px solid #000',
              }}
            />
          </div>

          {/* Right Arrow */}
          <button
            onClick={() => scrollBy(40, 0)}
            style={{
              width: SCROLLBAR_SIZE,
              height: SCROLLBAR_SIZE,
              border: 'none',
              borderLeft: '2px solid #000',
              backgroundColor: '#fff',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 0,
            }}
          >
            <ScrollArrow direction="right" />
          </button>

          {/* Resize Handle */}
          <div
            onMouseDown={handleResizeMouseDown}
            onTouchStart={handleResizeTouchStart}
            style={{
              width: SCROLLBAR_SIZE,
              height: SCROLLBAR_SIZE,
              borderLeft: '2px solid #000',
              cursor: 'nwse-resize',
              position: 'relative',
              backgroundColor: '#fff',
              touchAction: 'none',
            }}
          >
            {/* Diagonal lines for resize grip */}
            <svg
              width={SCROLLBAR_SIZE}
              height={SCROLLBAR_SIZE}
              viewBox="0 0 16 16"
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
            >
              <line x1="4" y1="14" x2="14" y2="4" stroke="black" strokeWidth="1.5" />
              <line x1="8" y1="14" x2="14" y2="8" stroke="black" strokeWidth="1.5" />
              <line x1="12" y1="14" x2="14" y2="12" stroke="black" strokeWidth="1.5" />
            </svg>
          </div>
        </div>
      )}
    </div>
  );
}

export default memo(Window);

function ScrollArrow({ direction }: { direction: 'up' | 'down' | 'left' | 'right' }) {
  const rotation = {
    up: 0,
    right: 90,
    down: 180,
    left: 270,
  }[direction];

  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      style={{ transform: `rotate(${rotation}deg)` }}
    >
      <polygon points="7,2 2,12 12,12" fill="black" />
    </svg>
  );
}
