'use client';

import { useState, useEffect } from 'react';

export default function ScrollHint() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), 4000);
    const dismiss = () => setVisible(false);
    window.addEventListener('wheel', dismiss, { once: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener('wheel', dismiss);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 32,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 1000,
        backgroundColor: '#fff',
        border: '2px solid #000',
        padding: '8px 16px',
        fontFamily: 'var(--font-geneva)',
        fontSize: 18,
        animation: 'fadeInOut 4s ease-in-out forwards',
        pointerEvents: 'none',
      }}
    >
      Scroll to explore the infinite desktop
      <style>{`
        @keyframes fadeInOut {
          0% { opacity: 0; }
          10% { opacity: 1; }
          75% { opacity: 1; }
          100% { opacity: 0; }
        }
      `}</style>
    </div>
  );
}
