import React, { useMemo, useState } from 'react';
import { AlertTriangle, Zap } from 'lucide-react';
import { ComparisonPanel } from '../ComparisonPanel';
import { ControlSlider } from '../ControlSlider';
import { MathBlock } from '../MathBlock';
import { ReportActions } from '../ReportActions';
import { calculateElectricalPower, formatNumber } from '../../math/differentials';

const DEFAULTS = {
  V: 12,
  R: 10,
  dV: 0.5,
  dR: 0.2,
};

export const ElectricalPowerModule: React.FC = () => {
  const [V, setV] = useState(DEFAULTS.V);
  const [R, setR] = useState(DEFAULTS.R);
  const [dV, setDV] = useState(DEFAULTS.dV);
  const [dR, setDR] = useState(DEFAULTS.dR);

  const handleReset = () => {
    setV(DEFAULTS.V);
    setR(DEFAULTS.R);
    setDV(DEFAULTS.dV);
    setDR(DEFAULTS.dR);
  };

  const validationError = useMemo(() => {
    if (R <= 0 || R + dR <= 0) return 'Resistance R and (R + dR) must be strictly positive (> 0 Ω).';
    return null;
  }, [R, dR]);

  const res = useMemo(() => calculateElectricalPower(V, R, dV, dR), [V, R, dV, dR]);
  const glowIntensity = Math.min(1, Math.max(0.1, res.P1 / 80));

  return (
    <div className="space-y-6">
      <div className="glass-card rounded-2xl p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300">
              <Zap className="h-3.5 w-3.5" />
              Electrical Engineering • Thermal &amp; Load Sensitivity
            </div>
            <h2 className="font-display text-2xl font-bold text-white">
              Power Sensitivity Simulator (<MathBlock latex="P = V^2 / R" />)
            </h2>
            <p className="mt-1 max-w-3xl text-sm text-slate-300">
              Observe how supply voltage fluctuations <MathBlock latex="dV" /> and resistor
              tolerance drift <MathBlock latex="dR" /> affect resistive power dissipation{' '}
              <MathBlock latex="P" />.
            </p>
          </div>

          <ReportActions
            experimentTitle="Electrical Engineering – Power Sensitivity"
            formulaText="P = V^2 / R; dP = (2V/R)dV - (V^2/R^2)dR"
            parameters={[
              { label: 'Voltage (V)', value: `${V} V` },
              { label: 'Resistance (R)', value: `${R} Ω` },
              { label: 'Voltage Change (dV)', value: `${dV} V` },
              { label: 'Resistance Change (dR)', value: `${dR} Ω` },
            ]}
            results={[
              { label: 'Initial Power (P₀)', value: `${formatNumber(res.P0, 5)} W` },
              { label: 'Estimated Change (dP)', value: `${formatNumber(res.dP, 5)} W` },
              { label: 'Actual Change (ΔP)', value: `${formatNumber(res.deltaP, 5)} W` },
              { label: 'New Power (P₁)', value: `${formatNumber(res.P1, 5)} W` },
              {
                label: 'Error Percentage',
                value: res.errorPct === null ? 'N/A' : `${res.errorPct.toFixed(2)}%`,
              },
            ]}
            onReset={handleReset}
          />
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-slate-950/80 px-4 py-3">
            <div className="text-[11px] uppercase tracking-wider text-slate-400">
              Joule Heating Power Formula
            </div>
            <MathBlock latex="P = \frac{V^2}{R}" block />
          </div>
          <div className="rounded-xl border border-cyan-500/25 bg-slate-950/80 px-4 py-3">
            <div className="text-[11px] uppercase tracking-wider text-cyan-400">
              Total Differential Formula
            </div>
            <MathBlock latex="dP = \frac{2V}{R}\,dV - \frac{V^2}{R^2}\,dR" block />
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="glass-card space-y-3 rounded-2xl p-5 lg:col-span-5">
          <h3 className="font-display text-base font-bold text-white">Circuit Parameters</h3>
          <ControlSlider label="Supply Voltage" symbol="V" unit="V" value={V} min={1} max={50} step={0.5} onChange={setV} />
          <ControlSlider label="Load Resistance" symbol="R" unit="Ω" value={R} min={1} max={50} step={0.5} onChange={setR} />
          <ControlSlider label="Voltage Drift" symbol="dV" unit="V" value={dV} min={-5} max={5} step={0.1} onChange={setDV} accent="blue" />
          <ControlSlider label="Resistance Drift" symbol="dR" unit="Ω" value={dR} min={-5} max={5} step={0.1} onChange={setDR} accent="blue" />

          {validationError && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{validationError}</span>
            </div>
          )}
        </div>

        {/* Circuit Schematic SVG */}
        <div className="glass-card flex flex-col justify-between rounded-2xl p-5 lg:col-span-7">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-white">
              Interactive DC Circuit &amp; Sensitivity Telemetry
            </h3>
            <span className="font-mono-tech text-xs text-cyan-300">
              I₁ = {formatNumber(res.I1, 3)} A
            </span>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#040814] p-4">
            <svg viewBox="0 0 420 190" className="h-48 w-full" role="img" aria-label="DC resistive circuit diagram">
              <defs>
                <radialGradient id="heatGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor={`rgba(245, 158, 11, ${glowIntensity})`} />
                  <stop offset="100%" stopColor="rgba(245, 158, 11, 0)" />
                </radialGradient>
              </defs>

              {/* Wire loop */}
              <rect
                x="55"
                y="38"
                width="310"
                height="114"
                rx="12"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="2.5"
              />

              {/* Voltage source on left */}
              <circle cx="55" cy="95" r="22" fill="#071022" stroke="#22d3ee" strokeWidth="2.5" />
              <text x="55" y="92" textAnchor="middle" fill="#67e8f9" fontSize="11" fontWeight="bold" fontFamily="JetBrains Mono">
                {(V + dV).toFixed(1)}V
              </text>
              <text x="55" y="106" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="JetBrains Mono">
                + / −
              </text>

              {/* Thermal glow behind resistor */}
              <circle cx="365" cy="95" r="46" fill="url(#heatGlow)" />

              {/* Resistor zigzag on right */}
              <rect x="352" y="58" width="26" height="74" fill="#040814" />
              <polyline
                points="365,56 355,64 375,74 355,84 375,94 355,104 375,114 355,124 365,134"
                fill="none"
                stroke="#fbbf24"
                strokeWidth="2.8"
                strokeLinejoin="round"
              />
              <text x="322" y="98" textAnchor="end" fill="#fde68a" fontSize="11" fontFamily="JetBrains Mono">
                {(R + dR).toFixed(1)} Ω
              </text>

              {/* Power badge on top wire */}
              <rect x="148" y="22" width="124" height="30" rx="8" fill="#0b1730" stroke="#3b82f6" strokeWidth="1.5" />
              <text x="210" y="41" textAnchor="middle" fill="#93c5fd" fontSize="12" fontWeight="bold" fontFamily="JetBrains Mono">
                P₁ = {res.P1.toFixed(2)} W
              </text>

              {/* Current arrow */}
              <text x="210" y="172" textAnchor="middle" fill="#67e8f9" fontSize="11" fontFamily="JetBrains Mono">
                Current I₀ = {res.I0.toFixed(2)} A → I₁ = {res.I1.toFixed(2)} A
              </text>
            </svg>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
            <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-2.5">
              <div className="text-[11px] text-slate-400">∂P/∂V = 2V/R</div>
              <div className="font-mono-tech font-bold text-cyan-300">
                {formatNumber(res.partialV, 4)} W/V
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-2.5">
              <div className="text-[11px] text-slate-400">∂P/∂R = −V²/R²</div>
              <div className="font-mono-tech font-bold text-amber-300">
                {formatNumber(res.partialR, 4)} W/Ω
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-2.5">
              <div className="text-[11px] text-slate-400">Voltage Term dPᵥ</div>
              <div className="font-mono-tech font-bold text-cyan-200">
                {formatNumber(res.dPV, 4)} W
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-2.5">
              <div className="text-[11px] text-slate-400">Resistance Term dPᵣ</div>
              <div className="font-mono-tech font-bold text-blue-200">
                {formatNumber(res.dPR, 4)} W
              </div>
            </div>
          </div>
        </div>
      </div>

      {!validationError && (
        <ComparisonPanel
          title="Electrical Engineering: Power Dissipation Comparison"
          outputSymbol="P"
          unit="W"
          initialValue={res.P0}
          estimatedChange={res.dP}
          actualChange={res.deltaP}
          estimatedNewValue={res.Pest}
          actualNewValue={res.P1}
          absoluteDifference={res.absDiff}
          percentageError={res.errorPct}
          decimals={5}
        />
      )}
    </div>
  );
};
