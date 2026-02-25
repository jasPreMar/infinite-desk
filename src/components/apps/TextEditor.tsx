'use client';

import { useState, useRef, useEffect } from 'react';

const SAMPLE_TEXT = `Welcome to MacWrite

The Macintosh way of writing. MacWrite lets you create, edit, and format documents with ease.

This is a simple text editor for the Infinite Desk. You can type freely, select text with click and drag or Shift+arrow keys, and use standard keyboard shortcuts:

  ⌘X  Cut
  ⌘C  Copy
  ⌘V  Paste
  ⌘A  Select All

Try it out — click anywhere in this document and start typing!

"The best way to predict the future is to invent it."
— Alan Kay, 1971`;

export default function TextEditor() {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState(SAMPLE_TEXT);

  // Focus the textarea when the component mounts
  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  // Auto-size textarea to content so the Window's Mac scrollbars work
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = el.scrollHeight + 'px';
  }, [text]);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100%',
        margin: -8, // counteract the Window padding
        fontFamily: 'var(--font-geneva)',
      }}
    >
      {/* Ruler / Toolbar */}
      <div
        style={{
          height: 32,
          minHeight: 32,
          borderBottom: '2px solid #000',
          display: 'flex',
          alignItems: 'center',
          backgroundColor: '#fff',
          paddingLeft: 8,
          paddingRight: 8,
          gap: 16,
          fontSize: 14,
          fontFamily: 'var(--font-geneva)',
          overflow: 'hidden',
          position: 'sticky',
          top: -8, // offset for Window padding
          zIndex: 1,
        }}
      >
        {/* Font name indicator */}
        <span
          style={{
            border: '1px solid #000',
            padding: '1px 6px',
            fontSize: 14,
            whiteSpace: 'nowrap',
          }}
        >
          Geneva
        </span>

        {/* Font size indicator */}
        <span
          style={{
            border: '1px solid #000',
            padding: '1px 6px',
            fontSize: 14,
            whiteSpace: 'nowrap',
          }}
        >
          12
        </span>

        {/* Ruler tick marks */}
        <div
          style={{
            flex: 1,
            height: '100%',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <svg
            width="100%"
            height="32"
            preserveAspectRatio="none"
            style={{ position: 'absolute', top: 0, left: 0 }}
          >
            {Array.from({ length: 20 }, (_, i) => (
              <g key={i}>
                <line x1={i * 48} y1={20} x2={i * 48} y2={30} stroke="black" strokeWidth="1" />
                <line x1={i * 48 + 24} y1={24} x2={i * 48 + 24} y2={30} stroke="black" strokeWidth="1" />
                <line x1={i * 48 + 12} y1={26} x2={i * 48 + 12} y2={30} stroke="black" strokeWidth="1" />
                <line x1={i * 48 + 36} y1={26} x2={i * 48 + 36} y2={30} stroke="black" strokeWidth="1" />
                <text x={i * 48} y={16} fontSize="11" fontFamily="var(--font-geneva)" textAnchor="middle" fill="black">
                  {i}
                </text>
              </g>
            ))}
            <line x1="0" y1="30" x2="100%" y2="30" stroke="black" strokeWidth="1" />
          </svg>
        </div>
      </div>

      {/* Text editing area */}
      <textarea
        ref={textareaRef}
        value={text}
        onChange={(e) => setText(e.target.value)}
        spellCheck={false}
        style={{
          width: '100%',
          minHeight: 200,
          border: 'none',
          outline: 'none',
          resize: 'none',
          padding: 12,
          fontFamily: 'var(--font-geneva)',
          fontSize: 18,
          lineHeight: 1.5,
          color: '#000',
          backgroundColor: '#fff',
          caretColor: '#000',
          overflow: 'hidden',
          display: 'block',
          flex: 1,
        }}
      />
    </div>
  );
}
