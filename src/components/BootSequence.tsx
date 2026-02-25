'use client';

import { useState, useEffect } from 'react';

type BootPhase = 'happy-mac' | 'welcome' | 'done';

export default function BootSequence({ onComplete }: { onComplete: () => void }) {
  const [phase, setPhase] = useState<BootPhase>('happy-mac');
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('welcome'), 1500);
    const t2 = setTimeout(() => setFading(true), 2500);
    const t3 = setTimeout(() => onComplete(), 3000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [onComplete]);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        backgroundColor: '#c0c0c0',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: fading ? 0 : 1,
        transition: 'opacity 0.5s ease-out',
        imageRendering: 'pixelated',
      }}
    >
      {phase === 'happy-mac' && <HappyMac />}
      {phase === 'welcome' && (
        <p
          style={{
            fontFamily: 'var(--font-chicago)',
            fontSize: 24,
            color: '#000',
          }}
        >
          Welcome to Macintosh.
        </p>
      )}
    </div>
  );
}

function HappyMac() {
  return (
    <svg
      width="64"
      height="64"
      viewBox="0 0 32 32"
      style={{ imageRendering: 'pixelated' }}
    >
      {/* Monitor body */}
      <rect x="4" y="2" width="24" height="20" rx="2" fill="#000" />
      <rect x="6" y="4" width="20" height="14" fill="#c0c0c0" />
      {/* Screen content - smiling face */}
      <rect x="10" y="7" width="3" height="3" fill="#000" />
      <rect x="19" y="7" width="3" height="3" fill="#000" />
      <rect x="11" y="12" width="1" height="1" fill="#000" />
      <rect x="20" y="12" width="1" height="1" fill="#000" />
      <rect x="12" y="13" width="8" height="1" fill="#000" />
      {/* Base/stand */}
      <rect x="10" y="22" width="12" height="2" fill="#000" />
      <rect x="8" y="24" width="16" height="2" fill="#000" />
      {/* Floppy slot */}
      <rect x="12" y="19" width="8" height="1" fill="#666" />
    </svg>
  );
}
