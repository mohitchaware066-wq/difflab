import React, { useMemo, useState } from 'react';
import { AlertTriangle, Cog } from 'lucide-react';
import { ComparisonPanel } from '../ComparisonPanel';
import { ControlSlider } from '../ControlSlider';
import { MathBlock } from '../MathBlock';
import { ReportActions } from '../ReportActions';
import { calculateMechanicalClearance } from '../../math/differentials';

const DEFAULTS = {
  D: 50.0,
  d: 49.85,
  dD: 0.03,
  dd: -0.02,
};

export const MechanicalToleranceModule: React.FC = () => {
  const [D, setD] = useState(DEFAULTS.D);
  const [d, setShaftD] = useState(DEFAULTS.d);
  const [dD, setDD] = useState(DEFAULTS.dD);
  const [dd, setDd] = useState(DEFAULTS.dd);

  const handleReset = () => {
    setD(DEFAULTS.D);
    setShaftD(DEFAULTS.d);
    setDD(DEFAULTS.dD);
    setDd(DEFAULTS.dd);
  };

  const validationError = useMemo(() => {
    if (D <= 0 || D + dD <= 0) return 'Hole diameter D and (D + dD) must be strictly positive.';
    if (d <= 0 || d + dd <= 0) return 'Shaft diameter d and (d + dd) must be strictly positive.';
    return null;
  }, [D, d, dD, dd]);

  const res = useMemo(() => calculateMechanicalClearance(D, d, dD, dd), [D, d, dD, dd]);

  // SVG Cross-Section Scaling
  const D1 = D + dD;
  const d1 = d + dd;
  const holeRadiusPx = 82;
  const shaftRatio = Math.min(1.12, Math.max(0.45, d1 / D1));
  const shaftRadiusPx = holeRadiusPx * shaftRatio;

  return (
    <div className="space-y-6">
      <div className="glass-card rounded-2xl p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300">
              <Cog className="h-3.5 w-3.5" />
              Mechanical Engineering • Fit &amp; Tolerance
            </div>
            <h2 className="font-display text-2xl font-bold text-white">
              Manufacturing Tolerance &amp; Clearance (<MathBlock latex="C = D - d" />)
            </h2>
            <p className="mt-1 max-w-3xl text-sm text-slate-300">
              Evaluate how CNC machining variations in hole diameter <MathBlock latex="D" /> and
              shaft diameter <MathBlock latex="d" /> alter assembly clearance{' '}
              <MathBlock latex="C" />.
            </p>
          </div>

          <ReportActions
            experimentTitle="Mechanical Engineering – Manufacturing Tolerance"
            formulaText="C = D - d; dC = dD - dd"
            parameters={[
              { label: 'Hole Diameter (D)', value: `${D} mm` },
              { label: 'Shaft Diameter (d)', value: `${d} mm` },
              { label: 'Hole Tolerance (dD)', value: `${dD} mm` },
              { label: 'Shaft Tolerance (dd)', value: `${dd} mm` },
            ]}
            results={[
              { label: 'Initial Clearance (C₀)', value: `${res.C0.toFixed(4)} mm` },
              { label: 'Estimated Change (dC)', value: `${res.dC.toFixed(4)} mm` },
              { label: 'Actual Change (ΔC)', value: `${res.deltaC.toFixed(4)} mm` },
              { label: 'New Clearance (C₁)', value: `${res.C1.toFixed(4)} mm` },
              { label: 'Fit Classification', value: res.fitStatus },
            ]}
            onReset={handleReset}
          />
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-slate-950/80 px-4 py-3">
            <div className="text-[11px] uppercase tracking-wider text-slate-400">
              Clearance Formula
            </div>
            <MathBlock latex="C = D - d" block />
          </div>
          <div className="rounded-xl border border-cyan-500/25 bg-slate-950/80 px-4 py-3">
            <div className="text-[11px] uppercase tracking-wider text-cyan-400">
              Total Differential (Exact Linear)
            </div>
            <MathBlock latex="dC = dD - dd" block />
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="glass-card space-y-3 rounded-2xl p-5 lg:col-span-5">
          <h3 className="font-display text-base font-bold text-white">
            Machining Dimension Controls
          </h3>
          <ControlSlider
            label="Nominal Hole Diameter"
            symbol="D"
            unit="mm"
            value={D}
            min={10}
            max={120}
            step={0.5}
            onChange={setD}
          />
          <ControlSlider
            label="Nominal Shaft Diameter"
            symbol="d"
            unit="mm"
            value={d}
            min={10}
            max={120}
            step={0.5}
            onChange={setShaftD}
          />
          <ControlSlider
            label="Hole Deviation"
            symbol="dD"
            unit="mm"
            value={dD}
            min={-0.5}
            max={0.5}
            step={0.01}
            onChange={setDD}
            accent="blue"
          />
          <ControlSlider
            label="Shaft Deviation"
            symbol="dd"
            unit="mm"
            value={dd}
            min={-0.5}
            max={0.5}
            step={0.01}
            onChange={setDd}
            accent="blue"
          />

          {validationError && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{validationError}</span>
            </div>
          )}
        </div>

        {/* Concentric Cross-Section SVG Illustration */}
        <div className="glass-card flex flex-col justify-between rounded-2xl p-5 lg:col-span-7">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-white">
              Concentric Hole &amp; Shaft Fit Diagram
            </h3>
            <span
              className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                res.fitStatus === 'Clearance Fit'
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                  : res.fitStatus === 'Interference Fit'
                    ? 'border-rose-500/40 bg-rose-500/15 text-rose-300'
                    : 'border-amber-500/40 bg-amber-500/15 text-amber-300'
              }`}
            >
              {res.fitStatus}
            </span>
          </div>

          <div className="flex flex-col items-center justify-center rounded-xl border border-slate-800 bg-[#040814] p-4 sm:flex-row sm:gap-8">
            <svg viewBox="0 0 220 220" className="h-52 w-52 shrink-0" role="img" aria-label="Hole and shaft clearance diagram">
              {/* Outer Housing Block */}
              <rect
                x="14"
                y="14"
                width="192"
                height="192"
                rx="18"
                fill="rgba(30, 41, 59, 0.7)"
                stroke="rgba(56, 189, 248, 0.35)"
                strokeWidth="2"
              />
              {/* Hole Bore */}
              <circle
                cx="110"
                cy="110"
                r={holeRadiusPx}
                fill="#060c1b"
                stroke="#22d3ee"
                strokeWidth="2.5"
              />
              {/* Shaft */}
              <circle
                cx="110"
                cy="110"
                r={shaftRadiusPx}
                fill={
                  res.fitStatus === 'Interference Fit'
                    ? 'rgba(244, 63, 94, 0.35)'
                    : 'rgba(59, 130, 246, 0.35)'
                }
                stroke={res.fitStatus === 'Interference Fit' ? '#fb7185' : '#60a5fa'}
                strokeWidth="2.5"
              />
              {/* Center crosshairs */}
              <line x1="110" y1="22" x2="110" y2="198" stroke="rgba(148,163,184,0.2)" strokeDasharray="4 4" />
              <line x1="22" y1="110" x2="198" y2="110" stroke="rgba(148,163,184,0.2)" strokeDasharray="4 4" />
              <text x="110" y="106" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontFamily="JetBrains Mono">
                d₁={d1.toFixed(2)}
              </text>
              <text x="110" y="122" textAnchor="middle" fill="#67e8f9" fontSize="11" fontFamily="JetBrains Mono">
                D₁={D1.toFixed(2)}
              </text>
            </svg>

            <div className="mt-4 w-full space-y-2.5 text-xs sm:mt-0">
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
                <div className="text-slate-400">Worst-Case Uncertainty Bound</div>
                <div className="mt-0.5 font-mono-tech text-sm font-bold text-amber-300">
                  ±{res.worstCaseTolerance.toFixed(4)} mm
                </div>
                <div className="text-[11px] text-slate-500">|dD| + |dd| maximum spread</div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
                <div className="text-slate-400">Radial Gap (C₁ / 2)</div>
                <div className="mt-0.5 font-mono-tech text-sm font-bold text-cyan-300">
                  {(res.C1 / 2).toFixed(4)} mm
                </div>
              </div>
              <p className="leading-relaxed text-slate-400">
                Because <MathBlock latex="C = D - d" /> is linear, the first-order differential{' '}
                <MathBlock latex="dC" /> equals the exact change <MathBlock latex="\Delta C" /> with{' '}
                <strong className="text-emerald-300">0.00% error</strong>.
              </p>
            </div>
          </div>
        </div>
      </div>

      {!validationError && (
        <ComparisonPanel
          title="Mechanical Engineering: Clearance Comparison"
          outputSymbol="C"
          unit="mm"
          initialValue={res.C0}
          estimatedChange={res.dC}
          actualChange={res.deltaC}
          estimatedNewValue={res.Cest}
          actualNewValue={res.C1}
          absoluteDifference={res.absDiff}
          percentageError={res.errorPct}
          decimals={4}
        />
      )}
    </div>
  );
};
