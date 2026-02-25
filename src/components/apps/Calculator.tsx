'use client';

import { useState, useEffect, useCallback } from 'react';

export default function Calculator() {
  const [display, setDisplay] = useState('0');
  const [previousValue, setPreviousValue] = useState<number | null>(null);
  const [operator, setOperator] = useState<string | null>(null);
  const [waitingForOperand, setWaitingForOperand] = useState(false);

  const inputDigit = useCallback((digit: string) => {
    if (waitingForOperand) {
      setDisplay(digit);
      setWaitingForOperand(false);
    } else {
      setDisplay(display === '0' ? digit : display + digit);
    }
  }, [display, waitingForOperand]);

  const inputDecimal = useCallback(() => {
    if (waitingForOperand) {
      setDisplay('0.');
      setWaitingForOperand(false);
      return;
    }
    if (!display.includes('.')) {
      setDisplay(display + '.');
    }
  }, [display, waitingForOperand]);

  const clearAll = useCallback(() => {
    setDisplay('0');
    setPreviousValue(null);
    setOperator(null);
    setWaitingForOperand(false);
  }, []);

  const toggleSign = useCallback(() => {
    const value = parseFloat(display);
    if (value !== 0) {
      setDisplay(String(-value));
    }
  }, [display]);

  const inputPercent = useCallback(() => {
    const value = parseFloat(display);
    setDisplay(String(value / 100));
  }, [display]);

  const performOperation = useCallback((nextOperator: string) => {
    const inputValue = parseFloat(display);

    if (nextOperator === '=') {
      if (operator && previousValue !== null) {
        const result = calculate(previousValue, inputValue, operator);
        setDisplay(formatResult(result));
        setPreviousValue(null);
        setOperator(null);
      }
      setWaitingForOperand(true);
      return;
    }

    if (previousValue === null) {
      setPreviousValue(inputValue);
    } else if (operator && !waitingForOperand) {
      const result = calculate(previousValue, inputValue, operator);
      setDisplay(formatResult(result));
      setPreviousValue(result);
    }

    setOperator(nextOperator);
    setWaitingForOperand(true);
  }, [display, operator, previousValue, waitingForOperand]);

  // Keyboard support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        inputDigit(e.key);
      } else if (e.key === '.') {
        inputDecimal();
      } else if (e.key === '+') {
        performOperation('+');
      } else if (e.key === '-') {
        performOperation('-');
      } else if (e.key === '*') {
        performOperation('×');
      } else if (e.key === '/') {
        e.preventDefault();
        performOperation('÷');
      } else if (e.key === 'Enter' || e.key === '=') {
        performOperation('=');
      } else if (e.key === 'Escape') {
        clearAll();
      } else if (e.key === '%') {
        inputPercent();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [inputDigit, inputDecimal, performOperation, clearAll, inputPercent]);

  // Button layout matching Classic Mac Calculator
  const buttons = [
    ['C', '±', '%', '÷'],
    ['7', '8', '9', '×'],
    ['4', '5', '6', '-'],
    ['1', '2', '3', '+'],
    ['0', '.', '='],
  ];

  const handleButton = (label: string) => {
    if (label >= '0' && label <= '9') {
      inputDigit(label);
    } else if (label === '.') {
      inputDecimal();
    } else if (label === 'C') {
      clearAll();
    } else if (label === '±') {
      toggleSign();
    } else if (label === '%') {
      inputPercent();
    } else {
      performOperation(label);
    }
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: 3,
      padding: 6,
      userSelect: 'none',
    }}>
      {/* Display */}
      <div style={{
        border: '2px solid #000',
        backgroundColor: '#fff',
        padding: '4px 8px',
        textAlign: 'right',
        fontFamily: 'var(--font-geneva)',
        fontSize: 28,
        lineHeight: 1.3,
        minHeight: 38,
        overflow: 'hidden',
        whiteSpace: 'nowrap',
      }}>
        {display}
      </div>

      {/* Button grid */}
      {buttons.map((row, rowIndex) => (
        <div key={rowIndex} style={{ display: 'flex', gap: 3 }}>
          {row.map((label) => {
            const isZero = label === '0';
            return (
              <button
                key={label}
                onClick={() => handleButton(label)}
                style={{
                  flex: isZero ? 2.06 : 1,
                  height: 36,
                  border: '2px solid #000',
                  backgroundColor: '#fff',
                  fontFamily: 'var(--font-chicago)',
                  fontSize: 20,
                  cursor: 'pointer',
                  padding: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: 'inset -1px -1px 0 #000, inset 1px 1px 0 #fff',
                }}
                onMouseDown={(e) => {
                  const btn = e.currentTarget;
                  btn.style.boxShadow = 'inset 1px 1px 0 #000, inset -1px -1px 0 #fff';
                  btn.style.backgroundColor = '#000';
                  btn.style.color = '#fff';
                }}
                onMouseUp={(e) => {
                  const btn = e.currentTarget;
                  btn.style.boxShadow = 'inset -1px -1px 0 #000, inset 1px 1px 0 #fff';
                  btn.style.backgroundColor = '#fff';
                  btn.style.color = '#000';
                }}
                onMouseLeave={(e) => {
                  const btn = e.currentTarget;
                  btn.style.boxShadow = 'inset -1px -1px 0 #000, inset 1px 1px 0 #fff';
                  btn.style.backgroundColor = '#fff';
                  btn.style.color = '#000';
                }}
              >
                {label}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function calculate(a: number, b: number, op: string): number {
  switch (op) {
    case '+': return a + b;
    case '-': return a - b;
    case '×': return a * b;
    case '÷': return b !== 0 ? a / b : 0;
    default: return b;
  }
}

function formatResult(value: number): string {
  // Avoid floating point display issues
  const str = String(parseFloat(value.toPrecision(12)));
  return str;
}
