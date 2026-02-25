'use client';

import { useState } from 'react';

const TOTAL_PAGES = 8;

export default function NotePad() {
  const [pages, setPages] = useState<string[]>(() => Array(TOTAL_PAGES).fill(''));
  const [currentPage, setCurrentPage] = useState(0);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setPages((prev) => {
      const next = [...prev];
      next[currentPage] = e.target.value;
      return next;
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Torn paper edge */}
      <div
        style={{
          height: 12,
          background:
            'repeating-linear-gradient(90deg, transparent 0px, transparent 6px, #fff 6px, #fff 8px), repeating-linear-gradient(90deg, #000 0px, #000 6px, transparent 6px, transparent 8px)',
          backgroundSize: '8px 6px, 8px 6px',
          backgroundPosition: '0 0, 0 6px',
          borderBottom: '2px solid #000',
          flexShrink: 0,
        }}
      />

      {/* Text area */}
      <textarea
        value={pages[currentPage]}
        onChange={handleChange}
        placeholder="Write your notes here..."
        style={{
          flex: 1,
          border: 'none',
          outline: 'none',
          resize: 'none',
          fontFamily: 'var(--font-geneva)',
          fontSize: 18,
          lineHeight: 1.5,
          padding: 8,
          backgroundColor: '#fff',
        }}
      />

      {/* Page navigation */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderTop: '2px solid #000',
          padding: '4px 8px',
          fontFamily: 'var(--font-geneva)',
          fontSize: 16,
          flexShrink: 0,
        }}
      >
        {/* Dog-ear page turn */}
        <button
          onClick={() => setCurrentPage((p) => (p > 0 ? p - 1 : TOTAL_PAGES - 1))}
          style={{
            width: 28,
            height: 28,
            border: '2px solid #000',
            backgroundColor: '#fff',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: 'var(--font-chicago)',
            fontSize: 16,
            padding: 0,
          }}
        >
          ◀
        </button>

        <span style={{ fontFamily: 'var(--font-chicago)', fontSize: 16 }}>
          Page {currentPage + 1} of {TOTAL_PAGES}
        </span>

        <button
          onClick={() => setCurrentPage((p) => (p < TOTAL_PAGES - 1 ? p + 1 : 0))}
          style={{
            width: 28,
            height: 28,
            border: '2px solid #000',
            backgroundColor: '#fff',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: 'var(--font-chicago)',
            fontSize: 16,
            padding: 0,
          }}
        >
          ▶
        </button>
      </div>
    </div>
  );
}
