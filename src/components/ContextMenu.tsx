'use client';

import { useState, useEffect, useRef } from 'react';

export interface ContextMenuItem {
  label: string;
  divider?: boolean;
  disabled?: boolean;
  action?: () => void;
}

interface ContextMenuProps {
  x: number;
  y: number;
  items: ContextMenuItem[];
  onClose: () => void;
}

export default function ContextMenu({ x, y, items, onClose }: ContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      onClose();
    };
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('contextmenu', handleContextMenu);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('contextmenu', handleContextMenu);
    };
  }, [onClose]);

  return (
    <div
      ref={menuRef}
      style={{
        position: 'fixed',
        left: x,
        top: y,
        minWidth: 220,
        backgroundColor: '#fff',
        border: '2px solid #000',
        boxShadow: '4px 4px 0 #000',
        zIndex: 20000,
        padding: '2px 0',
        fontFamily: 'var(--font-chicago)',
        fontSize: 24,
      }}
    >
      {items.map((item, i) =>
        item.divider ? (
          <div
            key={i}
            style={{
              borderTop: '2px solid #000',
              margin: '2px 0',
            }}
          />
        ) : (
          <ContextMenuRow key={i} item={item} onClose={onClose} />
        )
      )}
    </div>
  );
}

function ContextMenuRow({ item, onClose }: { item: ContextMenuItem; onClose: () => void }) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => {
        if (item.disabled) return;
        item.action?.();
        onClose();
      }}
      style={{
        padding: '4px 24px',
        cursor: item.disabled ? 'default' : 'inherit',
        backgroundColor: hovered && !item.disabled ? '#000' : '#fff',
        color: item.disabled ? '#888' : hovered ? '#fff' : '#000',
      }}
    >
      {item.label}
    </div>
  );
}
