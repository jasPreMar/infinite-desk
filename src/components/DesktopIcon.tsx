'use client';

import { memo } from 'react';

export type IconType =
  | 'folder'
  | 'floppy'
  | 'trash-empty'
  | 'trash-full'
  | 'document'
  | 'calculator'
  | 'text-editor'
  | 'paint'
  | 'notepad'
  | 'puzzle'
  | 'alarm-clock';

interface DesktopIconProps {
  type: IconType;
  label: string;
  selected?: boolean;
  onClick?: () => void;
  onDoubleClick?: () => void;
}

function DesktopIcon({
  type,
  label,
  selected = false,
  onClick,
  onDoubleClick,
}: DesktopIconProps) {
  return (
    <div
      onClick={onClick}
      onDoubleClick={onDoubleClick}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        width: 96,
        cursor: 'inherit',
        userSelect: 'none',
        padding: 4,
      }}
      className="mac-pixel-perfect"
    >
      {/* Icon (32×32 pixel art rendered at 2x = 64×64) */}
      <div
        style={{
          width: 64,
          height: 64,
          imageRendering: 'pixelated',
          filter: selected ? 'invert(1)' : 'none',
        }}
      >
        <PixelIcon type={type} />
      </div>

      {/* Label */}
      <div
        style={{
          marginTop: 4,
          fontFamily: 'var(--font-geneva)',
          fontSize: 18,
          textAlign: 'center',
          color: selected ? '#fff' : '#000',
          backgroundColor: selected ? '#000' : 'transparent',
          padding: '1px 4px',
          maxWidth: 96,
          wordBreak: 'break-word',
          lineHeight: 1.2,
        }}
      >
        {label}
      </div>
    </div>
  );
}

export default memo(DesktopIcon);

/* SVG Pixel Art Icons - Susan Kare style, 32×32 grid */
function PixelIcon({ type }: { type: IconType }) {
  switch (type) {
    case 'folder':
      return <FolderIcon />;
    case 'floppy':
      return <FloppyIcon />;
    case 'trash-empty':
      return <TrashEmptyIcon />;
    case 'trash-full':
      return <TrashFullIcon />;
    case 'document':
      return <DocumentIcon />;
    case 'calculator':
      return <CalculatorIcon />;
    case 'text-editor':
      return <TextEditorIcon />;
    case 'paint':
      return <PaintIcon />;
    case 'notepad':
      return <NotepadIcon />;
    case 'puzzle':
      return <PuzzleIcon />;
    case 'alarm-clock':
      return <AlarmClockIcon />;
    default:
      return <DocumentIcon />;
  }
}

/* Helper: draw filled pixels on a 32x32 grid */
function Pixel({ x, y, w = 1, h = 1 }: { x: number; y: number; w?: number; h?: number }) {
  return <rect x={x} y={y} width={w} height={h} fill="black" />;
}

function FolderIcon() {
  return (
    <svg viewBox="0 0 32 32" width="64" height="64" style={{ imageRendering: 'pixelated' }}>
      {/* Classic Mac folder shape */}
      <rect x="1" y="8" width="30" height="22" fill="white" stroke="black" strokeWidth="1" />
      {/* Tab */}
      <rect x="1" y="5" width="12" height="4" fill="white" stroke="black" strokeWidth="1" />
      <rect x="1" y="8" width="30" height="1" fill="black" />
    </svg>
  );
}

function FloppyIcon() {
  return (
    <svg viewBox="0 0 32 32" width="64" height="64" style={{ imageRendering: 'pixelated' }}>
      {/* Floppy disk body */}
      <rect x="3" y="1" width="26" height="30" fill="white" stroke="black" strokeWidth="1" />
      {/* Metal slider */}
      <rect x="10" y="1" width="12" height="10" fill="white" stroke="black" strokeWidth="1" />
      <rect x="14" y="1" width="4" height="8" fill="black" />
      {/* Label area */}
      <rect x="7" y="18" width="18" height="12" fill="white" stroke="black" strokeWidth="1" />
      <line x1="9" y1="22" x2="23" y2="22" stroke="black" strokeWidth="1" />
      <line x1="9" y1="25" x2="23" y2="25" stroke="black" strokeWidth="1" />
      <line x1="9" y1="28" x2="23" y2="28" stroke="black" strokeWidth="1" />
    </svg>
  );
}

function TrashEmptyIcon() {
  return (
    <svg viewBox="0 0 32 32" width="64" height="64" style={{ imageRendering: 'pixelated' }}>
      {/* Trash can body */}
      <rect x="7" y="8" width="18" height="22" fill="white" stroke="black" strokeWidth="1" />
      {/* Lid */}
      <rect x="5" y="5" width="22" height="4" fill="white" stroke="black" strokeWidth="1" />
      {/* Handle */}
      <rect x="13" y="2" width="6" height="4" fill="white" stroke="black" strokeWidth="1" />
      {/* Vertical lines on body */}
      <line x1="12" y1="11" x2="12" y2="27" stroke="black" strokeWidth="1" />
      <line x1="16" y1="11" x2="16" y2="27" stroke="black" strokeWidth="1" />
      <line x1="20" y1="11" x2="20" y2="27" stroke="black" strokeWidth="1" />
    </svg>
  );
}

function TrashFullIcon() {
  return (
    <svg viewBox="0 0 32 32" width="64" height="64" style={{ imageRendering: 'pixelated' }}>
      {/* Trash can body */}
      <rect x="7" y="8" width="18" height="22" fill="white" stroke="black" strokeWidth="1" />
      {/* Lid - slightly askew */}
      <polygon points="4,8 8,3 27,5 24,9" fill="white" stroke="black" strokeWidth="1" />
      {/* Vertical lines on body */}
      <line x1="12" y1="11" x2="12" y2="27" stroke="black" strokeWidth="1" />
      <line x1="16" y1="11" x2="16" y2="27" stroke="black" strokeWidth="1" />
      <line x1="20" y1="11" x2="20" y2="27" stroke="black" strokeWidth="1" />
      {/* Paper sticking out */}
      <polygon points="10,8 14,3 18,4 15,8" fill="white" stroke="black" strokeWidth="1" />
    </svg>
  );
}

function DocumentIcon() {
  return (
    <svg viewBox="0 0 32 32" width="64" height="64" style={{ imageRendering: 'pixelated' }}>
      {/* Document with folded corner */}
      <polygon
        points="6,1 22,1 26,5 26,31 6,31"
        fill="white"
        stroke="black"
        strokeWidth="1"
      />
      {/* Folded corner */}
      <polygon points="22,1 22,5 26,5" fill="white" stroke="black" strokeWidth="1" />
      {/* Text lines */}
      <line x1="9" y1="10" x2="23" y2="10" stroke="black" strokeWidth="1" />
      <line x1="9" y1="14" x2="23" y2="14" stroke="black" strokeWidth="1" />
      <line x1="9" y1="18" x2="23" y2="18" stroke="black" strokeWidth="1" />
      <line x1="9" y1="22" x2="20" y2="22" stroke="black" strokeWidth="1" />
    </svg>
  );
}

function CalculatorIcon() {
  return (
    <svg viewBox="0 0 32 32" width="64" height="64" style={{ imageRendering: 'pixelated' }}>
      {/* Calculator body */}
      <rect x="6" y="1" width="20" height="30" rx="1" fill="white" stroke="black" strokeWidth="1" />
      {/* Screen */}
      <rect x="8" y="3" width="16" height="7" fill="black" />
      {/* Buttons grid */}
      {[0, 1, 2, 3].map((row) =>
        [0, 1, 2, 3].map((col) => (
          <rect
            key={`${row}-${col}`}
            x={9 + col * 4}
            y={13 + row * 4}
            width={3}
            height={3}
            fill="white"
            stroke="black"
            strokeWidth="0.5"
          />
        ))
      )}
    </svg>
  );
}

function TextEditorIcon() {
  return (
    <svg viewBox="0 0 32 32" width="64" height="64" style={{ imageRendering: 'pixelated' }}>
      {/* Document body */}
      <rect x="4" y="1" width="24" height="30" fill="white" stroke="black" strokeWidth="1" />
      {/* Title area */}
      <rect x="4" y="1" width="24" height="6" fill="white" stroke="black" strokeWidth="1" />
      <text
        x="16"
        y="6"
        textAnchor="middle"
        fontSize="4"
        fontFamily="serif"
        fill="black"
      >
        A
      </text>
      {/* Text lines */}
      <line x1="7" y1="11" x2="25" y2="11" stroke="black" strokeWidth="1" />
      <line x1="7" y1="14" x2="25" y2="14" stroke="black" strokeWidth="1" />
      <line x1="7" y1="17" x2="25" y2="17" stroke="black" strokeWidth="1" />
      <line x1="7" y1="20" x2="25" y2="20" stroke="black" strokeWidth="1" />
      <line x1="7" y1="23" x2="18" y2="23" stroke="black" strokeWidth="1" />
    </svg>
  );
}

function PaintIcon() {
  return (
    <svg viewBox="0 0 32 32" width="64" height="64" style={{ imageRendering: 'pixelated' }}>
      {/* Canvas/easel */}
      <rect x="4" y="1" width="24" height="20" fill="white" stroke="black" strokeWidth="1" />
      {/* Paintbrush */}
      <line x1="8" y1="28" x2="20" y2="16" stroke="black" strokeWidth="2" />
      {/* Brush tip */}
      <rect x="19" y="14" width="4" height="4" fill="black" transform="rotate(45 21 16)" />
      {/* Smiley on canvas (like MacPaint) */}
      <circle cx="16" cy="10" r="6" fill="none" stroke="black" strokeWidth="1" />
      <rect x="13" y="8" width="1" height="1" fill="black" />
      <rect x="18" y="8" width="1" height="1" fill="black" />
      <path d="M13 12 Q16 15 19 12" fill="none" stroke="black" strokeWidth="0.7" />
    </svg>
  );
}

function NotepadIcon() {
  return (
    <svg viewBox="0 0 32 32" width="64" height="64" style={{ imageRendering: 'pixelated' }}>
      {/* Notepad body */}
      <rect x="5" y="3" width="22" height="28" fill="white" stroke="black" strokeWidth="1" />
      {/* Spiral binding */}
      {[6, 10, 14, 18, 22].map((y) => (
        <circle key={y} cx="5" cy={y} r="2" fill="white" stroke="black" strokeWidth="1" />
      ))}
      {/* Lines */}
      <line x1="9" y1="9" x2="24" y2="9" stroke="black" strokeWidth="1" />
      <line x1="9" y1="13" x2="24" y2="13" stroke="black" strokeWidth="1" />
      <line x1="9" y1="17" x2="24" y2="17" stroke="black" strokeWidth="1" />
      <line x1="9" y1="21" x2="24" y2="21" stroke="black" strokeWidth="1" />
      <line x1="9" y1="25" x2="20" y2="25" stroke="black" strokeWidth="1" />
    </svg>
  );
}

function PuzzleIcon() {
  return (
    <svg viewBox="0 0 32 32" width="64" height="64" style={{ imageRendering: 'pixelated' }}>
      {/* Puzzle piece */}
      <rect x="4" y="4" width="24" height="24" fill="white" stroke="black" strokeWidth="1" />
      {/* Cross dividers */}
      <line x1="16" y1="4" x2="16" y2="28" stroke="black" strokeWidth="1" />
      <line x1="4" y1="16" x2="28" y2="16" stroke="black" strokeWidth="1" />
      {/* Knobs */}
      <circle cx="16" cy="10" r="3" fill="white" stroke="black" strokeWidth="1" />
      <circle cx="10" cy="16" r="3" fill="white" stroke="black" strokeWidth="1" />
      {/* Filled quadrant */}
      <rect x="17" y="17" width="11" height="11" fill="black" />
    </svg>
  );
}

function AlarmClockIcon() {
  return (
    <svg viewBox="0 0 32 32" width="64" height="64" style={{ imageRendering: 'pixelated' }}>
      {/* Clock body */}
      <circle cx="16" cy="17" r="12" fill="white" stroke="black" strokeWidth="1" />
      {/* Bell tops */}
      <circle cx="8" cy="6" r="4" fill="white" stroke="black" strokeWidth="1" />
      <circle cx="24" cy="6" r="4" fill="white" stroke="black" strokeWidth="1" />
      {/* Clock face */}
      <circle cx="16" cy="17" r="9" fill="white" stroke="black" strokeWidth="1" />
      {/* Hour markers */}
      <line x1="16" y1="9" x2="16" y2="11" stroke="black" strokeWidth="1" />
      <line x1="16" y1="23" x2="16" y2="25" stroke="black" strokeWidth="1" />
      <line x1="8" y1="17" x2="10" y2="17" stroke="black" strokeWidth="1" />
      <line x1="22" y1="17" x2="24" y2="17" stroke="black" strokeWidth="1" />
      {/* Hands */}
      <line x1="16" y1="17" x2="16" y2="11" stroke="black" strokeWidth="1.5" />
      <line x1="16" y1="17" x2="21" y2="15" stroke="black" strokeWidth="1" />
      {/* Legs */}
      <line x1="10" y1="27" x2="8" y2="31" stroke="black" strokeWidth="1.5" />
      <line x1="22" y1="27" x2="24" y2="31" stroke="black" strokeWidth="1.5" />
    </svg>
  );
}
