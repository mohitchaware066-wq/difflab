import React, { useMemo, useState } from 'react';
import { AlertTriangle, FlaskConical, Sparkles } from 'lucide-react';
import { ComparisonPanel } from '../components/ComparisonPanel';
import { ControlSlider } from '../components/ControlSlider';
import { MathBlock } from '../components/MathBlock';
import { PlotlyChart } from '../components/PlotlyChart';
import { ReportActions } from '../components/ReportActions';
import {
  LAB_FUNCTIONS,
  evaluateLabFunction,
  formatNumber,
  type LabFunctionSpec,
} from '../math/differentials';

export const DifferentialLabPage: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>(LAB_FUNCTIONS[0].id);

  const activeFn: LabFunctionSpec = useMemo(
    () => LAB_FUNCTIONS.find((f) => f.id === selectedId) ?? LAB_FUNCTIONS[0],
    [selectedId]
  );

  const [x, setX] = useState<number>(LAB_FUNCTIONS[0].vars[0].defaultInitial);
  const [y, setY] = useState<number>(LAB_FUNCTIONS[0].vars[1].defaultInitial);
  const [dx, setDx] = useState<number>(LAB_FUNCTIONS[0].vars[0].defaultDelta);
  const [dy, setDy] = useState<number>(LAB_FUNCTIONS[0].vars[1].defaultDelta);

  const handleSelectFunction = (fn: LabFunctionSpec) => {
    setSelectedId(fn.id);
    setX(fn.vars[0].defaultInitial);
    setY(fn.vars[1].defaultInitial);
    setDx(fn.vars[0].defaultDelta);
    setDy(fn.vars[1].defaultDelta);
  };

  const handleReset = () => {
    setX(activeFn.vars[0].defaultInitial);
    setY(activeFn.vars[1].defaultInitial);
    setDx(activeFn.vars[0].defaultDelta);
    setDy(activeFn.vars[1].defaultDelta);
  };

  const validationError = useMemo(
    () => (activeFn.validate ? activeFn.validate(x, y, dx, dy) : null),
    [activeFn, x, y, dx, dy]
  );

  const result = useMemo(
    () => evaluateLabFunction(activeFn, x, y, dx, dy),
    [activeFn, x, y, dx, dy]
  );

  // Build 3D Surface + Tangent Plane + Points for Plotly.js
  const plot3DData = useMemo<Plotly.Data[]>(() => {
    if (validationError) return [];

    const gridN = 25;
    const spanX = Math.max(Math.abs(dx) * 3.2, Math.abs(activeFn.vars[0].max - activeFn.vars[0].min) * 0.16, 0.01);
    const spanY = Math.max(Math.abs(dy) * 3.2, Math.abs(activeFn.vars[1].max - activeFn.vars[1].min) * 0.16, 0.01);

    const minXLimit = activeFn.id === 'flow-rate' || activeFn.id === 'cylinder-volume' || activeFn.id === 'electrical-power' ? 0.002 : -Infinity;
    const minYLimit = activeFn.id === 'electrical-power' ? 0.2 : activeFn.id === 'flow-rate' || activeFn.id === 'cylinder-volume' ? 0.01 : -Infinity;

    const xMin = Math.max(minXLimit, x - spanX);
    const xMax = x + spanX;
    const yMin = Math.max(minYLimit, y - spanY);
    const yMax = y + spanY;

    const xVals: number[] = [];
    const yVals: number[] = [];
    for (let i = 0; i < gridN; i++) {
      xVals.push(xMin + ((xMax - xMin) * i) / (gridN - 1));
      yVals.push(yMin + ((yMax - yMin) * i) / (gridN - 1));
    }

    const zSurface: number[][] = [];
    const zTangent: number[][] = [];
    const fx0 = result.partials[0].value;
    const fy0 = result.partials[1].value;
    const z0 = result.initialValue;

    for (let j = 0; j < gridN; j++) {
      const rowSurf: number[] = [];
      const rowTan: number[] = [];
      for (let i = 0; i < gridN; i++) {
        const xi = xVals[i];
        const yj = yVals[j];
        rowSurf.push(activeFn.evaluate(xi, yj));
        rowTan.push(z0 + fx0 * (xi - x) + fy0 * (yj - y));
      }
      zSurface.push(rowSurf);
      zTangent.push(rowTan);
    }

    const x1 = x + dx;
    const y1 = y + dy;

    return [
      {
        type: 'surface',
        x: xVals,
        y: yVals,
        z: zSurface,
        name: 'Actual Surface f(x,y)',
        colorscale: [
          [0, '#0c4a6e'],
          [0.5, '#0284c7'],
          [1, '#22d3ee'],
        ],
        opacity: 0.86,
        showscale: false,
        contours: {
          z: { show: true, usecolormap: true, highlightcolor: '#67e8f9', project: { z: false } },
        },
      },
      {
        type: 'surface',
        x: xVals,
        y: yVals,
        z: zTangent,
        name: 'Tangent Plane',
        colorscale: [
          [0, 'rgba(245, 158, 11, 0.55)'],
          [1, 'rgba(251, 191, 36, 0.55)'],
        ],
        opacity: 0.5,
        showscale: false,
      },
      {
        type: 'scatter3d',
        mode: 'markers+text',
        x: [x, x1, x1],
        y: [y, y1, y1],
        z: [z0, result.estimatedNewValue, result.actualNewValue],
        text: [
          `P₀ (${activeFn.outputSymbol}₀)`,
          `Est (${activeFn.outputSymbol}₀+d${activeFn.outputSymbol})`,
          `Actual (${activeFn.outputSymbol}₁)`,
        ],
        textposition: 'top center',
        textfont: { color: '#f8fafc', size: 11 },
        marker: {
          size: 6,
          color: ['#ffffff', '#fbbf24', '#34d399'],
          line: { color: '#020617', width: 1.5 },
        },
        name: 'Operating & Perturbed Points',
      },
      {
        type: 'scatter3d',
        mode: 'lines',
        x: [x1, x1],
        y: [y1, y1],
        z: [result.estimatedNewValue, result.actualNewValue],
        line: { color: '#fb7185', width: 6 },
        name: `Error |Δ${activeFn.outputSymbol} − d${activeFn.outputSymbol}|`,
      },
    ] as unknown as Plotly.Data[];
  }, [activeFn, x, y, dx, dy, result, validationError]);

  const decimals = activeFn.id === 'flow-rate' ? 7 : 5;

  return (
    <div className="space-y-6 pb-12">
      {/* Header & Function Selector */}
      <section className="glass-card rounded-2xl p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300">
              <FlaskConical className="h-3.5 w-3.5" />
              Core Mathematical Workbench
            </div>
            <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
              Interactive Total Differential Lab
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-300">
              Select a multivariable function, adjust initial values and perturbations, and compare
              the 3D tangent-plane estimate against exact nonlinear evaluation in real time.
            </p>
          </div>

          <ReportActions
            experimentTitle={`Differential Lab – ${activeFn.name}`}
            formulaText={activeFn.formulaLatex}
            parameters={[
              {
                label: `${activeFn.vars[0].label} (${activeFn.vars[0].symbol})`,
                value: `${x} ${activeFn.vars[0].unit}`,
              },
              {
                label: `${activeFn.vars[1].label} (${activeFn.vars[1].symbol})`,
                value: `${y} ${activeFn.vars[1].unit}`,
              },
              { label: `d${activeFn.vars[0].symbol}`, value: `${dx} ${activeFn.vars[0].unit}` },
              { label: `d${activeFn.vars[1].symbol}`, value: `${dy} ${activeFn.vars[1].unit}` },
            ]}
            results={[
              {
                label: `Initial ${activeFn.outputSymbol}₀`,
                value: `${formatNumber(result.initialValue, decimals)} ${activeFn.outputUnit}`,
              },
              {
                label: `Estimated d${activeFn.outputSymbol}`,
                value: `${formatNumber(result.estimatedChange, decimals)} ${activeFn.outputUnit}`,
              },
              {
                label: `Actual Δ${activeFn.outputSymbol}`,
                value: `${formatNumber(result.actualChange, decimals)} ${activeFn.outputUnit}`,
              },
              {
                label: `Absolute Difference`,
                value: `${formatNumber(result.absoluteDifference, decimals)} ${activeFn.outputUnit}`,
              },
              {
                label: `Error Percentage`,
                value:
                  result.percentageError === null
                    ? 'N/A'
                    : `${result.percentageError.toFixed(2)}%`,
              },
            ]}
            onReset={handleReset}
          />
        </div>

        {/* Function Pill Selector */}
        <div className="mt-5 flex flex-wrap gap-2">
          {LAB_FUNCTIONS.map((fn) => {
            const active = fn.id === activeFn.id;
            return (
              <button
                key={fn.id}
                type="button"
                onClick={() => handleSelectFunction(fn)}
                className={`rounded-xl border px-3.5 py-2 text-left transition cursor-pointer ${
                  active
                    ? 'border-cyan-400/60 bg-cyan-500/15 text-cyan-100 shadow-[0_0_20px_rgba(6,182,212,0.18)]'
                    : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-600'
                }`}
              >
                <div className="text-[10px] font-medium uppercase tracking-wider text-cyan-400">
                  {fn.category}
                </div>
                <div className="text-xs font-semibold">{fn.name}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Split: Inputs + Symbolic Calculus | 3D Plotly Visualization */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Controls & Derivatives */}
        <div className="space-y-4 lg:col-span-5">
          <div className="glass-card rounded-2xl p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-white">
                Governing Equations
              </h2>
              <span className="rounded-lg bg-slate-800 px-2 py-0.5 font-mono-tech text-[11px] text-cyan-300">
                {activeFn.outputUnit}
              </span>
            </div>

            <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/80 p-3.5">
              <MathBlock latex={activeFn.formulaLatex} block />
              <div className="border-t border-slate-800/80 pt-2">
                <MathBlock latex={activeFn.differentialLatex} block />
              </div>
            </div>
            <p className="mt-2.5 text-xs text-slate-400">{activeFn.description}</p>
          </div>

          <div className="glass-card space-y-3 rounded-2xl p-5">
            <h2 className="font-display text-base font-bold text-white">
              Input Parameters &amp; Small Changes
            </h2>

            <ControlSlider
              label={activeFn.vars[0].label}
              symbol={activeFn.vars[0].symbol}
              unit={activeFn.vars[0].unit}
              value={x}
              min={activeFn.vars[0].min}
              max={activeFn.vars[0].max}
              step={activeFn.vars[0].step}
              onChange={setX}
              tooltip={`Initial operating value of ${activeFn.vars[0].symbol}`}
            />

            <ControlSlider
              label={activeFn.vars[1].label}
              symbol={activeFn.vars[1].symbol}
              unit={activeFn.vars[1].unit}
              value={y}
              min={activeFn.vars[1].min}
              max={activeFn.vars[1].max}
              step={activeFn.vars[1].step}
              onChange={setY}
              tooltip={`Initial operating value of ${activeFn.vars[1].symbol}`}
            />

            <ControlSlider
              label={`Change in ${activeFn.vars[0].symbol}`}
              symbol={`d${activeFn.vars[0].symbol}`}
              unit={activeFn.vars[0].unit}
              value={dx}
              min={activeFn.vars[0].deltaMin}
              max={activeFn.vars[0].deltaMax}
              step={activeFn.vars[0].deltaStep}
              onChange={setDx}
              accent="blue"
              tooltip={`Small measurement change or tolerance in ${activeFn.vars[0].symbol}`}
            />

            <ControlSlider
              label={`Change in ${activeFn.vars[1].symbol}`}
              symbol={`d${activeFn.vars[1].symbol}`}
              unit={activeFn.vars[1].unit}
              value={dy}
              min={activeFn.vars[1].deltaMin}
              max={activeFn.vars[1].deltaMax}
              step={activeFn.vars[1].deltaStep}
              onChange={setDy}
              accent="blue"
              tooltip={`Small measurement change or tolerance in ${activeFn.vars[1].symbol}`}
            />

            {validationError && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <span>{validationError}</span>
              </div>
            )}
          </div>

          {/* Partial Derivative Breakdown */}
          {!validationError && (
            <div className="glass-card rounded-2xl p-5">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
                <Sparkles className="h-4 w-4 text-cyan-400" />
                Partial Derivatives &amp; Contributions
              </div>
              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/75 px-3.5 py-2.5">
                  <div>
                    <MathBlock latex={activeFn.partialXFormulaLatex} />
                    <div className="mt-0.5 text-slate-400">
                      Contribution: {formatNumber(result.partials[0].contribution, decimals)}{' '}
                      {activeFn.outputUnit}
                    </div>
                  </div>
                  <div className="font-mono-tech text-sm font-bold text-cyan-300">
                    {formatNumber(result.partials[0].value, 5)}
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/75 px-3.5 py-2.5">
                  <div>
                    <MathBlock latex={activeFn.partialYFormulaLatex} />
                    <div className="mt-0.5 text-slate-400">
                      Contribution: {formatNumber(result.partials[1].contribution, decimals)}{' '}
                      {activeFn.outputUnit}
                    </div>
                  </div>
                  <div className="font-mono-tech text-sm font-bold text-blue-300">
                    {formatNumber(result.partials[1].value, 5)}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right 3D Surface + Tangent Plane */}
        <div className="glass-card flex flex-col rounded-2xl p-5 lg:col-span-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-white">
                3D Surface &amp; Tangent Plane Visualization
              </h2>
              <p className="text-xs text-slate-400">
                Drag to rotate • Scroll to zoom • Cyan = f(x,y) surface • Gold = tangent plane •
                Red line = discrepancy
              </p>
            </div>
          </div>

          {validationError ? (
            <div className="flex h-[460px] items-center justify-center rounded-xl border border-rose-500/30 bg-slate-950/70 p-6 text-center text-sm text-rose-300">
              Resolve the parameter validation error on the left to render the 3D surface.
            </div>
          ) : (
            <div className="flex-1 rounded-xl border border-slate-800/90 bg-slate-950/70 p-2">
              <PlotlyChart
                data={plot3DData}
                layout={{
                  height: 490,
                  margin: { t: 16, r: 10, b: 10, l: 10 },
                  legend: {
                    x: 0.02,
                    y: 0.98,
                    bgcolor: 'rgba(5, 9, 20, 0.75)',
                    bordercolor: 'rgba(56, 189, 248, 0.25)',
                    borderwidth: 1,
                    font: { size: 11 },
                  },
                  scene: {
                    xaxis: {
                      title: { text: `${activeFn.vars[0].symbol} (${activeFn.vars[0].unit})` },
                      gridcolor: 'rgba(148, 163, 184, 0.2)',
                      backgroundcolor: 'rgba(10, 18, 36, 0.5)',
                    },
                    yaxis: {
                      title: { text: `${activeFn.vars[1].symbol} (${activeFn.vars[1].unit})` },
                      gridcolor: 'rgba(148, 163, 184, 0.2)',
                      backgroundcolor: 'rgba(10, 18, 36, 0.5)',
                    },
                    zaxis: {
                      title: { text: `${activeFn.outputSymbol} (${activeFn.outputUnit})` },
                      gridcolor: 'rgba(148, 163, 184, 0.2)',
                      backgroundcolor: 'rgba(10, 18, 36, 0.5)',
                    },
                    camera: { eye: { x: 1.45, y: 1.45, z: 1.15 } },
                  },
                }}
              />
            </div>
          )}
        </div>
      </div>

      {/* Estimated vs Actual Comparison Dashboard */}
      {!validationError && (
        <ComparisonPanel
          outputSymbol={activeFn.outputSymbol}
          unit={activeFn.outputUnit}
          initialValue={result.initialValue}
          estimatedChange={result.estimatedChange}
          actualChange={result.actualChange}
          estimatedNewValue={result.estimatedNewValue}
          actualNewValue={result.actualNewValue}
          absoluteDifference={result.absoluteDifference}
          percentageError={result.percentageError}
          decimals={decimals}
          extraNotes={`Estimated New Value: ${formatNumber(result.estimatedNewValue, decimals)} ${activeFn.outputUnit} vs Actual New Value: ${formatNumber(result.actualNewValue, decimals)} ${activeFn.outputUnit}.`}
        />
      )}
    </div>
  );
};
