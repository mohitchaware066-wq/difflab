import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Droplets, Info, Layers } from 'lucide-react';
import { ComparisonPanel } from '../ComparisonPanel';
import { ControlSlider } from '../ControlSlider';
import { MathBlock } from '../MathBlock';
import { PlotlyChart } from '../PlotlyChart';
import { ReportActions } from '../ReportActions';
import { calculateFluidFlow, formatNumber } from '../../math/differentials';

const DEFAULTS = {
  r: 0.05,
  v: 2,
  dr: 0.001,
  dv: 0.1,
};

export const FluidMechanicsModule: React.FC = () => {
  const [r, setR] = useState(DEFAULTS.r);
  const [v, setV] = useState(DEFAULTS.v);
  const [dr, setDr] = useState(DEFAULTS.dr);
  const [dv, setDv] = useState(DEFAULTS.dv);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const handleReset = () => {
    setR(DEFAULTS.r);
    setV(DEFAULTS.v);
    setDr(DEFAULTS.dr);
    setDv(DEFAULTS.dv);
  };

  const validationError = useMemo(() => {
    if (r <= 0) return 'Initial pipe radius r must be greater than 0 m.';
    if (r + dr <= 0) return 'Perturbed pipe radius (r + dr) must remain greater than 0 m.';
    if (v < 0 || v + dv < 0) return 'Water velocity cannot be negative.';
    return null;
  }, [r, v, dr, dv]);

  const res = useMemo(() => calculateFluidFlow(r, v, dr, dv), [r, v, dr, dv]);

  // Live Animated Water Pipe Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    const particles = Array.from({ length: 65 }, (_, idx) => ({
      x: Math.random(),
      yNorm: ((idx % 13) - 6) / 6.8 + (Math.random() - 0.5) * 0.08,
      size: 1.8 + (idx % 3) * 0.9,
      alpha: 0.45 + (idx % 4) * 0.14,
    }));

    let lastTime = performance.now();

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      const centerY = h / 2;
      const pipeLeft = 28;
      const pipeRight = w - 28;
      const pipeLen = pipeRight - pipeLeft;

      // Map physical radius (0.01..0.15) to pixel half-height (22..78)
      const rNorm = Math.min(1, Math.max(0.08, r / 0.12));
      const halfH0 = 22 + rNorm * 52;
      const r1 = Math.max(0.001, r + dr);
      const halfH1 = Math.min(h / 2 - 14, Math.max(12, halfH0 * (r1 / r)));

      // Background subtle grid
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.07)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < w; gx += 32) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }

      // Water stream fill (perturbed radius)
      const grad = ctx.createLinearGradient(0, centerY - halfH1, 0, centerY + halfH1);
      grad.addColorStop(0, 'rgba(8, 145, 178, 0.35)');
      grad.addColorStop(0.5, 'rgba(34, 211, 238, 0.25)');
      grad.addColorStop(1, 'rgba(37, 99, 235, 0.38)');
      ctx.fillStyle = grad;
      ctx.fillRect(pipeLeft, centerY - halfH1, pipeLen, halfH1 * 2);

      // Dashed reference lines for initial radius r0
      ctx.save();
      ctx.setLineDash([6, 5]);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.6)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(pipeLeft, centerY - halfH0);
      ctx.lineTo(pipeRight, centerY - halfH0);
      ctx.moveTo(pipeLeft, centerY + halfH0);
      ctx.lineTo(pipeRight, centerY + halfH0);
      ctx.stroke();
      ctx.restore();

      // Solid pipe walls for new radius r + dr
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(pipeLeft, centerY - halfH1);
      ctx.lineTo(pipeRight, centerY - halfH1);
      ctx.moveTo(pipeLeft, centerY + halfH1);
      ctx.lineTo(pipeRight, centerY + halfH1);
      ctx.stroke();

      // Centerline axis
      ctx.save();
      ctx.setLineDash([10, 6]);
      ctx.strokeStyle = 'rgba(255,255,255,0.18)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pipeLeft, centerY);
      ctx.lineTo(pipeRight, centerY);
      ctx.stroke();
      ctx.restore();

      // Animate uniform velocity water particles
      const effectiveV = Math.max(0.05, v + dv);
      const speedPx = Math.min(360, 45 + effectiveV * 45);
      for (const p of particles) {
        p.x += (speedPx * dt) / pipeLen;
        if (p.x > 1) p.x -= 1;

        const px = pipeLeft + p.x * pipeLen;
        const py = centerY + p.yNorm * (halfH1 - 6);

        // Streamline trail
        ctx.strokeStyle = `rgba(103, 232, 249, ${p.alpha * 0.65})`;
        ctx.lineWidth = p.size * 0.8;
        ctx.beginPath();
        ctx.moveTo(px - Math.min(26, effectiveV * 5), py);
        ctx.lineTo(px, py);
        ctx.stroke();

        // Droplet head
        ctx.fillStyle = `rgba(224, 242, 254, ${p.alpha})`;
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // Uniform velocity profile arrows on left inlet
      const arrowX = pipeLeft + 26;
      ctx.strokeStyle = '#22d3ee';
      ctx.fillStyle = '#22d3ee';
      ctx.lineWidth = 1.6;
      const arrowLen = Math.min(48, 16 + effectiveV * 6);
      [-0.55, 0, 0.55].forEach((frac) => {
        const ay = centerY + frac * (halfH1 - 6);
        ctx.beginPath();
        ctx.moveTo(arrowX, ay);
        ctx.lineTo(arrowX + arrowLen, ay);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(arrowX + arrowLen, ay);
        ctx.lineTo(arrowX + arrowLen - 6, ay - 3.5);
        ctx.lineTo(arrowX + arrowLen - 6, ay + 3.5);
        ctx.closePath();
        ctx.fill();
      });

      // Labels
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillText(`r₀ = ${r.toFixed(4)} m`, pipeLeft + 8, centerY - halfH1 - 8);
      ctx.fillStyle = '#22d3ee';
      ctx.fillText(
        `r₁ = ${(r + dr).toFixed(4)} m | v₁ = ${(v + dv).toFixed(2)} m/s`,
        pipeRight - 220,
        centerY - halfH1 - 8
      );
      ctx.fillStyle = '#94a3b8';
      ctx.fillText('Uniform Average Velocity Profile', pipeLeft + 8, centerY + halfH1 + 16);

      ctx.restore();
      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animId);
  }, [r, v, dr, dv]);

  const contributionChartData = useMemo<Plotly.Data[]>(
    () => [
      {
        type: 'bar',
        orientation: 'h',
        y: ['Velocity Term (πr² dv)', 'Radius Term (2πrv dr)'],
        x: [res.dQv, res.dQr],
        text: [`${formatNumber(res.dQv, 6)} m³/s`, `${formatNumber(res.dQr, 6)} m³/s`],
        textposition: 'auto',
        marker: {
          color: ['rgba(59, 130, 246, 0.85)', 'rgba(6, 182, 212, 0.85)'],
          line: { color: ['#60a5fa', '#22d3ee'], width: 1.5 },
        },
      },
    ],
    [res.dQr, res.dQv]
  );

  return (
    <div className="space-y-6">
      {/* Banner & Report Controls */}
      <div className="glass-card rounded-2xl p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-500/15 px-3 py-1 text-xs font-semibold text-cyan-200">
              <Droplets className="h-3.5 w-3.5 text-cyan-300" />
              Featured Engineering Experiment • Fluid Mechanics
            </div>
            <h2 className="font-display text-2xl font-bold text-white">
              Water Flow Rate Simulator (<MathBlock latex="Q = \pi r^2 v" />)
            </h2>
            <p className="mt-1 max-w-3xl text-sm text-slate-300">
              Analyze how small changes in pipe radius <MathBlock latex="dr" /> and average fluid
              velocity <MathBlock latex="dv" /> perturb volumetric discharge{' '}
              <MathBlock latex="Q" />. Assumes steady, incompressible flow with uniform average
              velocity across the pipe cross-section.
            </p>
          </div>

          <ReportActions
            experimentTitle="Fluid Mechanics – Water Flow Rate Simulator"
            formulaText="Q = pi * r^2 * v; dQ = 2*pi*r*v*dr + pi*r^2*dv"
            parameters={[
              { label: 'Initial Radius (r)', value: `${r} m` },
              { label: 'Initial Velocity (v)', value: `${v} m/s` },
              { label: 'Radius Change (dr)', value: `${dr} m` },
              { label: 'Velocity Change (dv)', value: `${dv} m/s` },
            ]}
            results={[
              { label: 'Initial Flow (Q₀)', value: `${formatNumber(res.Q0, 9)} m³/s` },
              { label: 'Estimated Change (dQ)', value: `${formatNumber(res.dQ, 9)} m³/s` },
              { label: 'New Actual Flow (Q₁)', value: `${formatNumber(res.Q1, 9)} m³/s` },
              { label: 'Actual Change (ΔQ)', value: `${formatNumber(res.deltaQ, 9)} m³/s` },
              { label: 'Absolute Difference |ΔQ−dQ|', value: `${formatNumber(res.absDiff, 9)} m³/s` },
              {
                label: 'Error Percentage',
                value: res.errorPct === null ? 'N/A' : `${res.errorPct.toFixed(2)}%`,
              },
            ]}
            notes="Total differentials use a first-order linear tangent approximation, omitting second-order cross and quadratic terms π(2r·dr·dv + v·dr² + dr²·dv)."
            onReset={handleReset}
          />
        </div>

        {/* Formula Summary Strip */}
        <div className="mt-5 grid gap-3 md:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-slate-950/80 px-4 py-3">
            <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
              Volumetric Continuity Formula
            </div>
            <MathBlock latex="Q = \pi r^2 v" block />
          </div>
          <div className="rounded-xl border border-cyan-500/25 bg-slate-950/80 px-4 py-3">
            <div className="text-[11px] font-medium uppercase tracking-wider text-cyan-400">
              Total Differential Formula
            </div>
            <MathBlock latex="dQ = 2\pi r v\,dr + \pi r^2\,dv" block />
          </div>
        </div>
      </div>

      {/* Live Pipe Animation + Parameter Controls */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Controls */}
        <div className="glass-card space-y-3 rounded-2xl p-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-white">Pipe &amp; Flow Controls</h3>
            <span className="font-mono-tech text-[11px] text-slate-400">SI Units (m, m/s)</span>
          </div>

          <ControlSlider
            label="Initial Pipe Radius"
            symbol="r"
            unit="m"
            value={r}
            min={0.01}
            max={0.15}
            step={0.005}
            onChange={setR}
            tooltip="Internal circular radius of the pipe (default 0.05 m = 50 mm)."
          />
          <ControlSlider
            label="Initial Water Velocity"
            symbol="v"
            unit="m/s"
            value={v}
            min={0.2}
            max={8}
            step={0.1}
            onChange={setV}
            tooltip="Average uniform axial flow speed across the cross-section (default 2 m/s)."
          />
          <ControlSlider
            label="Radius Change"
            symbol="dr"
            unit="m"
            value={dr}
            min={-0.01}
            max={0.01}
            step={0.0005}
            onChange={setDr}
            accent="blue"
            tooltip="Small change or machining/corrosion delta in pipe radius (default 0.001 m = 1 mm)."
          />
          <ControlSlider
            label="Velocity Change"
            symbol="dv"
            unit="m/s"
            value={dv}
            min={-1}
            max={1}
            step={0.05}
            onChange={setDv}
            accent="blue"
            tooltip="Small change in flow speed due to pressure or pump drift (default 0.1 m/s)."
          />

          {validationError && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{validationError}</span>
            </div>
          )}
        </div>

        {/* Animated Water Pipe Canvas + Sensitivity Breakdown */}
        <div className="space-y-4 lg:col-span-7">
          <div className="glass-card rounded-2xl p-5">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold text-white">
                Live Water Pipe Cross-Section Simulation
              </h3>
              <span className="rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 font-mono-tech text-xs text-cyan-300">
                Q₁ = {(res.Q1 * 1000).toFixed(3)} L/s
              </span>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#040814]">
              <canvas ref={canvasRef} className="h-56 w-full block" />
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4 text-xs">
              <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-2.5">
                <div className="text-[11px] text-slate-400">∂Q/∂r = 2πrv</div>
                <div className="font-mono-tech font-bold text-cyan-300">
                  {formatNumber(res.partialR, 6)}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-2.5">
                <div className="text-[11px] text-slate-400">∂Q/∂v = πr²</div>
                <div className="font-mono-tech font-bold text-blue-300">
                  {formatNumber(res.partialV, 6)}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-2.5">
                <div className="text-[11px] text-slate-400">Radius Term dQᵣ</div>
                <div className="font-mono-tech font-bold text-cyan-200">
                  {formatNumber(res.dQr, 7)}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-2.5">
                <div className="text-[11px] text-slate-400">Velocity Term dQᵥ</div>
                <div className="font-mono-tech font-bold text-blue-200">
                  {formatNumber(res.dQv, 7)}
                </div>
              </div>
            </div>
          </div>

          {/* Contribution Bar Chart */}
          <div className="glass-card rounded-2xl p-4">
            <div className="mb-1 flex items-center justify-between px-2">
              <span className="text-xs font-semibold text-slate-200">
                Sensitivity Attribution: Radius vs Velocity Contribution to dQ
              </span>
              <span className="font-mono-tech text-[11px] text-slate-400">m³/s</span>
            </div>
            <PlotlyChart
              data={contributionChartData}
              layout={{
                height: 155,
                margin: { t: 10, r: 24, b: 28, l: 145 },
                xaxis: {
                  gridcolor: 'rgba(148, 163, 184, 0.12)',
                  zerolinecolor: 'rgba(148, 163, 184, 0.35)',
                },
                yaxis: { gridcolor: 'rgba(148, 163, 184, 0.05)' },
              }}
            />
          </div>
        </div>
      </div>

      {/* Exact Precision Breakdown Table (9 decimals to match verification standards) */}
      {!validationError && (
        <section className="glass-card rounded-2xl p-5">
          <div className="mb-3 flex items-center gap-2">
            <Layers className="h-4 w-4 text-cyan-400" />
            <h3 className="font-display text-base font-bold text-white">
              High-Precision Flow Calculation Breakdown
            </h3>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5">
              <div className="text-xs text-slate-400">1. Initial Flow (Q₀ = πr²v)</div>
              <div className="mt-1 font-mono-tech text-base font-bold text-white">
                {res.Q0.toFixed(9)} m³/s
              </div>
              <div className="text-[11px] text-slate-500">{(res.Q0 * 1000).toFixed(4)} L/s</div>
            </div>
            <div className="rounded-xl border border-cyan-500/30 bg-slate-950/80 p-3.5">
              <div className="text-xs text-slate-400">2. Estimated Change (dQ)</div>
              <div className="mt-1 font-mono-tech text-base font-bold text-cyan-300">
                {res.dQ.toFixed(9)} m³/s
              </div>
              <div className="text-[11px] text-slate-500">
                {res.relChangeEstPct !== null ? `${res.relChangeEstPct.toFixed(2)}% of Q₀` : ''}
              </div>
            </div>
            <div className="rounded-xl border border-emerald-500/30 bg-slate-950/80 p-3.5">
              <div className="text-xs text-slate-400">3. New Actual Flow (Q₁)</div>
              <div className="mt-1 font-mono-tech text-base font-bold text-emerald-300">
                {res.Q1.toFixed(9)} m³/s
              </div>
              <div className="text-[11px] text-slate-500">{(res.Q1 * 1000).toFixed(4)} L/s</div>
            </div>
            <div className="rounded-xl border border-blue-500/30 bg-slate-950/80 p-3.5">
              <div className="text-xs text-slate-400">4. Actual Change (ΔQ = Q₁ − Q₀)</div>
              <div className="mt-1 font-mono-tech text-base font-bold text-blue-300">
                {res.deltaQ.toFixed(9)} m³/s
              </div>
              <div className="text-[11px] text-slate-500">
                {res.relChangeActualPct !== null
                  ? `${res.relChangeActualPct.toFixed(2)}% of Q₀`
                  : ''}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5">
              <div className="text-xs text-slate-400">5. Absolute Difference |ΔQ − dQ|</div>
              <div className="mt-1 font-mono-tech text-base font-bold text-amber-300">
                {res.absDiff.toFixed(9)} m³/s
              </div>
              <div className="text-[11px] text-slate-500">Higher-order remainder</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5">
              <div className="text-xs text-slate-400">6. Approximation Error %</div>
              <div className="mt-1 font-mono-tech text-base font-bold text-cyan-200">
                {res.errorPct === null ? 'N/A' : `${res.errorPct.toFixed(2)}%`}
              </div>
              <div className="text-[11px] text-slate-500">(|ΔQ − dQ| / |ΔQ|) × 100</div>
            </div>
          </div>

          {/* Why do dQ and ΔQ differ? */}
          <div className="mt-4 rounded-xl border border-blue-500/25 bg-blue-950/20 p-4 text-xs leading-relaxed text-slate-300 sm:text-sm">
            <div className="mb-1.5 flex items-center gap-2 font-semibold text-blue-200">
              <Info className="h-4 w-4 text-blue-400" />
              Why do Estimated (dQ) and Actual (ΔQ) Differ?
            </div>
            <p>
              The total differential <MathBlock latex="dQ = 2\pi r v\,dr + \pi r^2\,dv" /> is a{' '}
              <strong>first-order Taylor approximation</strong> along the tangent plane. Expanding
              the exact difference <MathBlock latex="\Delta Q = \pi(r+dr)^2(v+dv) - \pi r^2 v" />{' '}
              leaves behind second- and third-order product terms:
            </p>
            <div className="my-2">
              <MathBlock
                latex="\Delta Q - dQ = \pi\left(2r\,dr\,dv + v\,(dr)^2 + (dr)^2\,dv\right)"
                block
              />
            </div>
            <p className="text-slate-400">
              At your current parameters, that exact neglected remainder equals{' '}
              <span className="font-mono-tech text-amber-300">
                {res.secondOrderExactRemainder.toFixed(9)} m³/s
              </span>
              , assuming average uniform velocity across the pipe cross-section.
            </p>
          </div>
        </section>
      )}

      {/* Full Comparison Dashboard */}
      {!validationError && (
        <ComparisonPanel
          title="Fluid Mechanics: Estimated vs Actual Flow Comparison"
          outputSymbol="Q"
          unit="m³/s"
          initialValue={res.Q0}
          estimatedChange={res.dQ}
          actualChange={res.deltaQ}
          estimatedNewValue={res.Qest}
          actualNewValue={res.Q1}
          absoluteDifference={res.absDiff}
          percentageError={res.errorPct}
          decimals={9}
        />
      )}
    </div>
  );
};
