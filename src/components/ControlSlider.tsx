import React, { useEffect, useId, useRef } from 'react';
import { HelpCircle } from 'lucide-react';

interface ControlSliderProps {
  label: string;
  symbol?: string;
  unit?: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (val: number) => void;
  tooltip?: string;
  accent?: 'cyan' | 'blue' | 'amber' | 'emerald';
  allowOutOfRangeNumeric?: boolean;
  error?: string | null;
}

export const ControlSlider: React.FC<ControlSliderProps> = ({
  label,
  symbol,
  unit,
  value,
  min,
  max,
  step,
  onChange,
  tooltip,
  accent = 'cyan',
  allowOutOfRangeNumeric = true,
  error,
}) => {
  const id = useId();
  const sliderRef = useRef<HTMLInputElement | null>(null);

  const clampedForSlider = Math.min(max, Math.max(min, Number.isFinite(value) ? value : min));

  useEffect(() => {
    const el = sliderRef.current;
    if (!el) return;
    el.style.setProperty('--attr-min', String(min));
    el.style.setProperty('--attr-max', String(max));
    el.style.setProperty('--control-value', String(clampedForSlider));
  }, [min, max, clampedForSlider]);

  const accentHex =
    accent === 'blue'
      ? '#3b82f6'
      : accent === 'amber'
        ? '#f59e0b'
        : accent === 'emerald'
          ? '#10b981'
          : '#06b6d4';

  const handleNumericChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    if (raw === '' || raw === '-') return;
    const parsed = Number(raw);
    if (Number.isFinite(parsed)) {
      if (!allowOutOfRangeNumeric) {
        onChange(Math.min(max, Math.max(min, parsed)));
      } else {
        onChange(parsed);
      }
    }
  };

  return (
    <div className="rounded-xl border border-slate-800/80 bg-slate-900/55 p-3.5 transition-colors hover:border-cyan-500/30">
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label htmlFor={id} className="flex items-center gap-1.5 text-xs font-medium text-slate-200">
          <span>{label}</span>
          {symbol && (
            <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono-tech text-[11px] text-cyan-300">
              {symbol}
            </span>
          )}
          {tooltip && (
            <span className="group relative inline-flex items-center">
              <HelpCircle className="h-3.5 w-3.5 text-slate-400 transition-colors group-hover:text-cyan-400" />
              <span className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-2 w-52 -translate-x-1/2 rounded-lg border border-cyan-500/30 bg-slate-950/95 p-2 text-[11px] leading-relaxed text-slate-200 opacity-0 shadow-xl transition-opacity group-hover:opacity-100">
                {tooltip}
              </span>
            </span>
          )}
        </label>

        <div className="flex items-center gap-1.5">
          <input
            type="number"
            aria-label={`${label} numeric input`}
            value={Number.isFinite(value) ? value : 0}
            step={step}
            min={allowOutOfRangeNumeric ? undefined : min}
            max={allowOutOfRangeNumeric ? undefined : max}
            onChange={handleNumericChange}
            className="w-24 rounded-lg border border-slate-700/90 bg-slate-950/90 px-2 py-1 text-right font-mono-tech text-xs text-cyan-200 focus:border-cyan-400 focus:outline-none"
          />
          {unit && <span className="min-w-[2.2rem] text-[11px] text-slate-400">{unit}</span>}
        </div>
      </div>

      <input
        ref={sliderRef}
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={clampedForSlider}
        aria-valuetext={`${value} ${unit ?? ''}`.trim()}
        onChange={(e) => onChange(Number(e.target.value))}
        style={
          {
            '--slider-fill-color': accentHex,
            '--slider-thumb-color': accentHex,
          } as React.CSSProperties
        }
        className="difflab-slider"
      />

      <div className="flex justify-between text-[10px] font-mono-tech text-slate-500">
        <span>{min}</span>
        <span>{max}</span>
      </div>

      {error && <p className="mt-1.5 text-xs text-rose-400">{error}</p>}
    </div>
  );
};
