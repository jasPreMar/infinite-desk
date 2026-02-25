'use client';

import { useState, useEffect } from 'react';

export default function AlarmClock() {
  const [now, setNow] = useState<Date>(new Date());
  const [showDate, setShowDate] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const hours = now.getHours();
  const hours12 = hours % 12 || 12;
  const minutes = now.getMinutes().toString().padStart(2, '0');
  const seconds = now.getSeconds().toString().padStart(2, '0');
  const ampm = hours < 12 ? 'AM' : 'PM';

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthNames = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];

  return (
    <div
      onClick={() => setShowDate((s) => !s)}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
        cursor: 'pointer',
        userSelect: 'none',
        padding: 16,
        gap: 12,
      }}
    >
      {/* Flag / clock icons row */}
      <div
        style={{
          display: 'flex',
          gap: 16,
          justifyContent: 'center',
          marginBottom: 4,
        }}
      >
        <svg width="24" height="24" viewBox="0 0 16 16">
          {/* Flag icon */}
          <line x1="3" y1="2" x2="3" y2="14" stroke="black" strokeWidth="1.5" />
          <polygon points="4,2 13,5 4,8" fill="black" />
        </svg>
        <svg width="24" height="24" viewBox="0 0 16 16">
          {/* Clock icon */}
          <circle cx="8" cy="8" r="6" fill="none" stroke="black" strokeWidth="1.5" />
          <line x1="8" y1="8" x2="8" y2="4" stroke="black" strokeWidth="1.5" />
          <line x1="8" y1="8" x2="11" y2="10" stroke="black" strokeWidth="1" />
        </svg>
      </div>

      {/* Digital time display */}
      <div
        style={{
          fontFamily: 'var(--font-chicago)',
          fontSize: 40,
          fontWeight: 'bold',
          letterSpacing: 2,
          lineHeight: 1,
        }}
      >
        {hours12}:{minutes}:{seconds} {ampm}
      </div>

      {/* Date display */}
      {showDate && (
        <div
          style={{
            fontFamily: 'var(--font-chicago)',
            fontSize: 20,
            borderTop: '2px solid #000',
            paddingTop: 8,
          }}
        >
          {dayNames[now.getDay()]}, {monthNames[now.getMonth()]} {now.getDate()}, {now.getFullYear()}
        </div>
      )}
    </div>
  );
}
