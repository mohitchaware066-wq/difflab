import React, { useEffect, useRef, useState } from 'react';
import { Calculator, Delete, X } from 'lucide-react';

interface ScientificCalculatorModalProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Safe recursive-descent arithmetic & scientific expression evaluator (no eval / Function).
 */
function evaluateScientificExpression(expr: string): number {
  const sanitized = expr
    .replace(/π/g, 'pi')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .trim();

  if (!sanitized) return 0;

  let pos = 0;

  const peek = () => sanitized[pos] ?? '';
  const skipWs = () => {
    while (pos < sanitized.length && /\s/.test(sanitized[pos])) pos++;
  };

  function parseExpression(): number {
    let val = parseTerm();
    while (true) {
      skipWs();
      const ch = peek();
      if (ch === '+') {
        pos++;
        val += parseTerm();
      } else if (ch === '-') {
        pos++;
        val -= parseTerm();
      } else {
        break;
      }
    }
    return val;
  }

  function parseTerm(): number {
    let val = parsePower();
    while (true) {
      skipWs();
      const ch = peek();
      if (ch === '*') {
        pos++;
        val *= parsePower();
      } else if (ch === '/') {
        pos++;
        const denom = parsePower();
        if (denom === 0) throw new Error('Division by zero');
        val /= denom;
      } else {
        break;
      }
    }
    return val;
  }

  function parsePower(): number {
    const base = parseUnary();
    skipWs();
    if (peek() === '^') {
      pos++;
      const exp = parsePower();
      return Math.pow(base, exp);
    }
    return base;
  }

  function parseUnary(): number {
    skipWs();
    if (peek() === '-') {
      pos++;
      return -parseUnary();
    }
    if (peek() === '+') {
      pos++;
      return parseUnary();
    }
    return parsePrimary();
  }

  function parsePrimary(): number {
    skipWs();
    if (peek() === '(') {
      pos++;
      const val = parseExpression();
      skipWs();
      if (peek() !== ')') throw new Error('Mismatched parenthesis');
      pos++;
      return val;
    }

    // Number literal (supports scientific notation like 1e-3)
    const numMatch = sanitized.slice(pos).match(/^(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/);
    if (numMatch) {
      pos += numMatch[0].length;
      return Number(numMatch[0]);
    }

    // Identifiers (constants or functions)
    const idMatch = sanitized.slice(pos).match(/^[a-zA-Z]+/);
    if (idMatch) {
      const name = idMatch[0].toLowerCase();
      pos += name.length;
      if (name === 'pi') return Math.PI;
      if (name === 'e') return Math.E;

      skipWs();
      if (peek() !== '(') throw new Error(`Expected '(' after ${name}`);
      pos++;
      const arg = parseExpression();
      skipWs();
      if (peek() !== ')') throw new Error(`Expected ')' after ${name}(...)`);
      pos++;

      switch (name) {
        case 'sin':
          return Math.sin(arg);
        case 'cos':
          return Math.cos(arg);
        case 'tan':
          return Math.tan(arg);
        case 'sqrt':
          if (arg < 0) throw new Error('Sqrt of negative number');
          return Math.sqrt(arg);
        case 'abs':
          return Math.abs(arg);
        case 'ln':
          if (arg <= 0) throw new Error('ln requires > 0');
          return Math.log(arg);
        case 'log':
          if (arg <= 0) throw new Error('log requires > 0');
          return Math.log10(arg);
        case 'exp':
          return Math.exp(arg);
        default:
          throw new Error(`Unknown function: ${name}`);
      }
    }

    throw new Error(`Unexpected token near "${sanitized.slice(pos, pos + 8)}"`);
  }

  const result = parseExpression();
  skipWs();
  if (pos < sanitized.length) {
    throw new Error(`Unexpected trailing characters: "${sanitized.slice(pos)}"`);
  }
  return result;
}

export const ScientificCalculatorModal: React.FC<ScientificCalculatorModalProps> = ({
  open,
  onClose,
}) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [expression, setExpression] = useState('pi * 0.05^2 * 2');
  const [result, setResult] = useState<string>('0.0157079633');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleEvaluate = (exprToEval = expression) => {
    try {
      const val = evaluateScientificExpression(exprToEval);
      setResult(Number.isFinite(val) ? Number(val.toPrecision(10)).toString() : 'Error');
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid expression');
    }
  };

  const appendToken = (token: string) => {
    setExpression((prev) => prev + token);
  };

  const keys = [
    ['sin(', 'cos(', 'tan(', 'sqrt('],
    ['ln(', 'log(', 'pi', 'e'],
    ['(', ')', '^', '/'],
    ['7', '8', '9', '*'],
    ['4', '5', '6', '-'],
    ['1', '2', '3', '+'],
    ['0', '.', 'e-3', 'abs('],
  ];

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      aria-label="Scientific Calculator"
      className="m-auto w-full max-w-md rounded-2xl border border-cyan-500/30 bg-[#081022] p-0 text-slate-100 shadow-2xl backdrop:bg-slate-950/75 backdrop:backdrop-blur-sm"
    >
      <div className="p-5">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calculator className="h-5 w-5 text-cyan-400" />
            <h2 className="font-display text-base font-semibold text-white">
              Engineering Scientific Calculator
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close calculator"
            className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:border-cyan-400 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Display */}
        <div className="mb-3 rounded-xl border border-slate-800 bg-slate-950/90 p-3">
          <input
            type="text"
            value={expression}
            onChange={(e) => setExpression(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleEvaluate();
            }}
            placeholder="Type math expression e.g. 2*pi*0.05*2*0.001"
            aria-label="Mathematical expression"
            className="w-full bg-transparent font-mono-tech text-sm text-slate-200 focus:outline-none"
          />
          <div className="mt-2 flex items-center justify-between border-t border-slate-800/80 pt-2">
            <span className="text-[11px] text-slate-500">Radians mode</span>
            <span className="font-mono-tech text-lg font-bold text-cyan-300">
              {error ? <span className="text-xs text-rose-400">{error}</span> : `= ${result}`}
            </span>
          </div>
        </div>

        {/* Keypad */}
        <div className="grid grid-cols-4 gap-2">
          {keys.flat().map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => appendToken(key)}
              className="rounded-lg border border-slate-800 bg-slate-900/90 py-2 font-mono-tech text-xs font-medium text-slate-200 transition hover:border-cyan-500/40 hover:bg-slate-800 cursor-pointer"
            >
              {key}
            </button>
          ))}
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => {
              setExpression('');
              setResult('0');
              setError(null);
            }}
            className="rounded-xl border border-rose-500/30 bg-rose-500/10 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20 cursor-pointer"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={() => setExpression((p) => p.slice(0, -1))}
            className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-700 bg-slate-800/80 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 cursor-pointer"
          >
            <Delete className="h-3.5 w-3.5" /> Back
          </button>
          <button
            type="button"
            onClick={() => handleEvaluate()}
            className="rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 py-2 text-xs font-bold text-slate-950 shadow-lg shadow-cyan-500/20 hover:brightness-110 cursor-pointer"
          >
            Evaluate (=)
          </button>
        </div>
      </div>
    </dialog>
  );
};
