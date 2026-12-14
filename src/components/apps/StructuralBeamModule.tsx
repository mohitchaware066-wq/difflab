import React, { useMemo, useState } from 'react';
import { AlertTriangle, Ruler } from 'lucide-react';
import { ComparisonPanel } from '../ComparisonPanel';
import { ControlSlider } from '../ControlSlider';
import { MathBlock } from '../MathBlock';
import { ReportActions } from '../ReportActions';
import { calculateBeamDeflection, formatNumber } from '../../math/differentials';

const DEFAULTS = {
  F: 1000,
  L: 2.0,
  E_GPa: 200,
  I_cm4: 500,
  dF: 50,
  dL: 0.02,
  dE_GPa: -5,
  dI_cm4: 10,
};

export const StructuralBeamModule: React.FC = () => {
  const [F, setF] = useState(DEFAULTS.F);
  const [L, setL] = useState(DEFAULTS.L);
  const [E_GPa, setEGPa] = useState(DEFAULTS.E_GPa);
  const [I_cm4, setICm4] = useState(DEFAULTS.I_cm4);

  const [dF, setDF] = useState(DEFAULTS.dF);
  const [dL, setDL] = useState(DEFAULTS.dL);
  const [dE_GPa, setDEGPa] = useState(DEFAULTS.dE_GPa);
  const [dI_cm4, setDICm4] = useState(DEFAULTS.dI_cm4);

  const handleReset = () => {
    setF(DEFAULTS.F);
    setL(DEFAULTS.L);
    setEGPa(DEFAULTS.E_GPa);
    setICm4(DEFAULTS.I_cm4);
    setDF(DEFAULTS.dF);
    setDL(DEFAULTS.dL);
    setDEGPa(DEFAULTS.dE_GPa);
    setDICm4(DEFAULTS.dI_cm4);
  };

  const validationError = useMemo(() => {
    if (L <= 0 || L + dL <= 0) return 'Beam length L and (L + dL) must be positive (> 0 m).';
    if (E_GPa <= 0 || E_GPa + dE_GPa <= 0)
      return "Young's modulus E and (E + dE) must be positive (> 0 GPa).";
    if (I_cm4 <= 0 || I_cm4 + dI_cm4 <= 0)
      return 'Second moment of area I and (I + dI) must be positive (> 0 cm⁴).';
    return null;
  }, [L, dL, E_GPa, dE_GPa, I_cm4, dI_cm4]);

  const res = useMemo(
    () =>
      calculateBeamDeflection({
        F,
        L,
        E_GPa,
        I_cm4,
        dF,
        dL,
        dE_GPa,
        dI_cm4,
      }),
    [F, L, E_GPa, I_cm4, dF, dL, dE_GPa, dI_cm4]
  );

  // Cantilever beam curve SVG points (clamped at x=48, y=56)
  const tipX0 = 48 + Math.min(310, Math.max(120, L * 85));
  const tipX1 = 48 + Math.min(325, Math.max(120, (L + dL) * 85));
  const deflPx0 = Math.min(82, Math.max(-40, res.delta0_mm * 4.5));
  const deflPxEst = Math.min(92, Math.max(-45, res.deltaEst_mm * 4.5));
  const deflPx1 = Math.min(92, Math.max(-45, res.delta1_mm * 4.5));

  const buildBeamPath = (tipX: number, tipDefl: number) =>
    `M 48 56 Q ${(48 + tipX) * 0.55} ${56 + tipDefl * 0.28}, ${tipX} ${56 + tipDefl}`;

  return (
    <div className="space-y-6">
      <div className="glass-card rounded-2xl p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300">
              <Ruler className="h-3.5 w-3.5" />
              Structural Engineering • 4-Variable Sensitivity
            </div>
            <h2 className="font-display text-2xl font-bold text-white">
              Cantilever Beam Deflection (<MathBlock latex="\delta = \frac{FL^3}{3EI}" />)
            </h2>
            <p className="mt-1 max-w-3xl text-sm text-slate-300">
              Simulate an idealized cantilever beam with an end load <MathBlock latex="F" />.
              Notice how cubic span sensitivity <MathBlock latex="L^3" /> amplifies length errors
              three times as strongly as load or stiffness tolerances.
            </p>
          </div>

          <ReportActions
            experimentTitle="Structural Engineering – Cantilever Beam Deflection"
            formulaText="delta = F*L^3 / (3*E*I)"
            parameters={[
              { label: 'Load (F, dF)', value: `${F} N, dF = ${dF} N` },
              { label: 'Length (L, dL)', value: `${L} m, dL = ${dL} m` },
              { label: "Young's Modulus (E, dE)", value: `${E_GPa} GPa, dE = ${dE_GPa} GPa` },
              { label: 'Moment of Inertia (I, dI)', value: `${I_cm4} cm⁴, dI = ${dI_cm4} cm⁴` },
            ]}
            results={[
              { label: 'Initial Deflection (δ₀)', value: `${res.delta0_mm.toFixed(5)} mm` },
              { label: 'Estimated Change (dδ)', value: `${res.dDelta_mm.toFixed(5)} mm` },
              { label: 'Actual Change (Δδ)', value: `${res.actualChange_mm.toFixed(5)} mm` },
              { label: 'New Deflection (δ₁)', value: `${res.delta1_mm.toFixed(5)} mm` },
              {
                label: 'Error Percentage',
                value: res.errorPct === null ? 'N/A' : `${res.errorPct.toFixed(2)}%`,
              },
            ]}
            onReset={handleReset}
          />
        </div>

        <div className="mt-5 grid gap-3 lg:grid-cols-12">
          <div className="rounded-xl border border-slate-800 bg-slate-950/80 px-4 py-3 lg:col-span-4">
            <div className="text-[11px] uppercase tracking-wider text-slate-400">
              Euler-Bernoulli Tip Deflection
            </div>
            <MathBlock latex="\delta = \frac{F L^3}{3 E I}" block />
          </div>
          <div className="rounded-xl border border-cyan-500/25 bg-slate-950/80 px-4 py-3 lg:col-span-8">
            <div className="text-[11px] uppercase tracking-wider text-cyan-400">
              4-Variable Total Differential
            </div>
            <MathBlock
              latex="d\delta = \frac{L^3}{3EI}\,dF + \frac{FL^2}{EI}\,dL - \frac{FL^3}{3E^2I}\,dE - \frac{FL^3}{3EI^2}\,dI"
              block
            />
          </div>
        </div>
      </div>

      {/* Controls & Animated Cantilever Diagram */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="glass-card space-y-4 rounded-2xl p-5 lg:col-span-6">
          <h3 className="font-display text-base font-bold text-white">
            Nominal Structural Parameters
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <ControlSlider label="End Load" symbol="F" unit="N" value={F} min={100} max={5000} step={50} onChange={setF} />
            <ControlSlider label="Beam Span" symbol="L" unit="m" value={L} min={0.5} max={4.0} step={0.1} onChange={setL} />
            <ControlSlider label="Young's Modulus" symbol="E" unit="GPa" value={E_GPa} min={50} max={400} step={5} onChange={setEGPa} />
            <ControlSlider label="Moment of Inertia" symbol="I" unit="cm⁴" value={I_cm4} min={100} max={2000} step={25} onChange={setICm4} />
          </div>

          <h3 className="pt-2 font-display text-base font-bold text-white">
            Parameter Variations (dF, dL, dE, dI)
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <ControlSlider label="Load Delta" symbol="dF" unit="N" value={dF} min={-500} max={500} step={10} onChange={setDF} accent="blue" />
            <ControlSlider label="Length Delta" symbol="dL" unit="m" value={dL} min={-0.2} max={0.2} step={0.005} onChange={setDL} accent="blue" />
            <ControlSlider label="Modulus Delta" symbol="dE" unit="GPa" value={dE_GPa} min={-30} max={30} step={1} onChange={setDEGPa} accent="blue" />
            <ControlSlider label="Inertia Delta" symbol="dI" unit="cm⁴" value={dI_cm4} min={-100} max={100} step={5} onChange={setDICm4} accent="blue" />
          </div>

          {validationError && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{validationError}</span>
            </div>
          )}
        </div>

        <div className="space-y-4 lg:col-span-6">
          {/* Animated Beam Deflection SVG */}
          <div className="glass-card rounded-2xl p-5">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold text-white">
                Cantilever Deflection Visualizer
              </h3>
              <span className="font-mono-tech text-xs text-emerald-300">
                δ₁ = {res.delta1_mm.toFixed(3)} mm
              </span>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#040814] p-3">
              <svg viewBox="0 0 420 190" className="h-52 w-full" role="img" aria-label="Cantilever beam deflection schematic">
                {/* Fixed Wall Support */}
                <rect x="24" y="20" width="24" height="148" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
                {[30, 50, 70, 90, 110, 130, 150].map((yPos) => (
                  <line key={yPos} x1="24" y1={yPos} x2="40" y2={yPos - 10} stroke="#64748b" strokeWidth="1.2" />
                ))}

                {/* Undeformed neutral axis */}
                <line x1="48" y1="56" x2={Math.max(tipX0, tipX1)} y2="56" stroke="rgba(148,163,184,0.35)" strokeDasharray="5 5" strokeWidth="1.5" />

                {/* Initial beam curve δ0 */}
                <path
                  d={buildBeamPath(tipX0, deflPx0)}
                  fill="none"
                  stroke="#94a3b8"
                  strokeWidth="2.5"
                  strokeDasharray="6 4"
                />

                {/* Estimated beam curve (dδ) */}
                <path
                  d={buildBeamPath(tipX1, deflPxEst)}
                  fill="none"
                  stroke="#22d3ee"
                  strokeWidth="3"
                  opacity="0.7"
                />

                {/* Actual perturbed beam curve δ1 */}
                <path
                  d={buildBeamPath(tipX1, deflPx1)}
                  fill="none"
                  stroke="#34d399"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  className="transition-all duration-300"
                />

                {/* End Load Force Arrow */}
                <line
                  x1={tipX1}
                  y1={24 + deflPx1}
                  x2={tipX1}
                  y2={50 + deflPx1}
                  stroke="#f59e0b"
                  strokeWidth="2.5"
                />
                <polygon
                  points={`${tipX1},${54 + deflPx1} ${tipX1 - 5},${44 + deflPx1} ${tipX1 + 5},${44 + deflPx1}`}
                  fill="#f59e0b"
                />
                <text x={tipX1} y={18 + deflPx1} textAnchor="middle" fill="#fbbf24" fontSize="11" fontFamily="JetBrains Mono">
                  F₁={F + dF} N
                </text>

                {/* Legend */}
                <text x="58" y="175" fill="#94a3b8" fontSize="10" fontFamily="JetBrains Mono">
                  --- δ₀ ({res.delta0_mm.toFixed(2)} mm)
                </text>
                <text x="175" y="175" fill="#22d3ee" fontSize="10" fontFamily="JetBrains Mono">
                  — Est ({res.deltaEst_mm.toFixed(2)} mm)
                </text>
                <text x="295" y="175" fill="#34d399" fontSize="10" fontFamily="JetBrains Mono">
                  — Actual ({res.delta1_mm.toFixed(2)} mm)
                </text>
              </svg>
            </div>
          </div>

          {/* 4-Variable Contribution Breakdown */}
          <div className="glass-card rounded-2xl p-5">
            <h3 className="mb-3 font-display text-sm font-bold text-white">
              Individual Differential Contributions (mm)
            </h3>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3">
                <div className="text-slate-400">Load Term (∂δ/∂F)·dF</div>
                <div className="mt-0.5 font-mono-tech text-sm font-bold text-cyan-300">
                  {formatNumber(res.contributions_mm.dF, 5)} mm
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3">
                <div className="text-slate-400">Length Term (∂δ/∂L)·dL</div>
                <div className="mt-0.5 font-mono-tech text-sm font-bold text-blue-300">
                  {formatNumber(res.contributions_mm.dL, 5)} mm
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3">
                <div className="text-slate-400">Modulus Term (∂δ/∂E)·dE</div>
                <div className="mt-0.5 font-mono-tech text-sm font-bold text-amber-300">
                  {formatNumber(res.contributions_mm.dE, 5)} mm
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3">
                <div className="text-slate-400">Inertia Term (∂δ/∂I)·dI</div>
                <div className="mt-0.5 font-mono-tech text-sm font-bold text-emerald-300">
                  {formatNumber(res.contributions_mm.dI, 5)} mm
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {!validationError && (
        <ComparisonPanel
          title="Structural Engineering: Beam Deflection Comparison"
          outputSymbol="δ"
          unit="mm"
          initialValue={res.delta0_mm}
          estimatedChange={res.dDelta_mm}
          actualChange={res.actualChange_mm}
          estimatedNewValue={res.deltaEst_mm}
          actualNewValue={res.delta1_mm}
          absoluteDifference={res.absDiff_mm}
          percentageError={res.errorPct}
          decimals={5}
          extraNotes={`In SI meters: δ₀ = ${res.delta0_m.toExponential(4)} m, dδ = ${res.dDelta_m.toExponential(4)} m, Δδ = ${res.actualChange_m.toExponential(4)} m.`}
        />
      )}
    </div>
  );
};
