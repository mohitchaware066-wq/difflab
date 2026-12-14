import React from 'react';
import { Activity, AlertCircle, CheckCircle2, TrendingUp } from 'lucide-react';
import { PlotlyChart } from './PlotlyChart';
import { formatNumber } from '../math/differentials';

interface ComparisonPanelProps {
  title?: string;
  outputSymbol: string;
  unit: string;
  initialValue: number;
  estimatedChange: number;
  actualChange: number;
  estimatedNewValue: number;
  actualNewValue: number;
  absoluteDifference: number;
  percentageError: number | null;
  decimals?: number;
  extraNotes?: string;
}

export const ComparisonPanel: React.FC<ComparisonPanelProps> = ({
  title = 'Estimated vs Actual Change Comparison Dashboard',
  outputSymbol,
  unit,
  initialValue,
  estimatedChange,
  actualChange,
  estimatedNewValue,
  actualNewValue,
  absoluteDifference,
  percentageError,
  decimals = 6,
  extraNotes,
}) => {
  const getInterpretation = () => {
    if (absoluteDifference < 1e-12) {
      return {
        badge: 'Exact Linear Match',
        tone: 'emerald',
        text: `The total differential d${outputSymbol} matches the actual change Δ${outputSymbol} identically because the governing equation is linear in the perturbed variables (zero higher-order curvature).`,
      };
    }

    const direction =
      estimatedChange < actualChange
        ? `underestimates`
        : estimatedChange > actualChange
          ? `overestimates`
          : `equals`;

    if (percentageError !== null && percentageError <= 1) {
      return {
        badge: 'High Precision (< 1% Error)',
        tone: 'emerald',
        text: `First-order differential d${outputSymbol} ${direction} the actual change Δ${outputSymbol} by ${formatNumber(absoluteDifference, decimals)} ${unit} (${percentageError.toFixed(2)}%). The tangent-plane approximation is highly accurate at this perturbation scale.`,
      };
    }
    if (percentageError !== null && percentageError <= 5) {
      return {
        badge: 'Good Engineering Accuracy (≤ 5%)',
        tone: 'cyan',
        text: `Total differential d${outputSymbol} ${direction} Δ${outputSymbol} with ${percentageError.toFixed(2)}% relative approximation error. Second-order Taylor terms account for the ${formatNumber(absoluteDifference, decimals)} ${unit} gap.`,
      };
    }
    return {
      badge: 'Large Perturbation Regime (> 5%)',
      tone: 'amber',
      text: `Relative approximation error is ${percentageError !== null ? percentageError.toFixed(2) + '%' : 'elevated'} because the step size is large enough for non-linear curvature (second-order terms) to become significant.`,
    };
  };

  const interp = getInterpretation();

  const barData: Plotly.Data[] = [
    {
      type: 'bar',
      x: [`Estimated (d${outputSymbol})`, `Actual (Δ${outputSymbol})`],
      y: [estimatedChange, actualChange],
      text: [
        `${formatNumber(estimatedChange, decimals)} ${unit}`,
        `${formatNumber(actualChange, decimals)} ${unit}`,
      ],
      textposition: 'auto',
      marker: {
        color: ['rgba(6, 182, 212, 0.85)', 'rgba(59, 130, 246, 0.88)'],
        line: {
          color: ['#22d3ee', '#60a5fa'],
          width: 1.5,
        },
      },
      name: 'Change Magnitude',
    },
  ];

  const totalBarData: Plotly.Data[] = [
    {
      type: 'bar',
      x: [`Initial (${outputSymbol}₀)`, `Estimated (${outputSymbol}₀+d${outputSymbol})`, `Actual (${outputSymbol}₁)`],
      y: [initialValue, estimatedNewValue, actualNewValue],
      text: [
        formatNumber(initialValue, decimals),
        formatNumber(estimatedNewValue, decimals),
        formatNumber(actualNewValue, decimals),
      ],
      textposition: 'auto',
      marker: {
        color: [
          'rgba(100, 116, 139, 0.8)',
          'rgba(6, 182, 212, 0.85)',
          'rgba(16, 185, 129, 0.85)',
        ],
        line: {
          color: ['#94a3b8', '#22d3ee', '#34d399'],
          width: 1.5,
        },
      },
    },
  ];

  return (
    <section className="glass-card rounded-2xl p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-400">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-display text-lg font-semibold text-white">{title}</h3>
            <p className="text-xs text-slate-400">
              Comparing first-order tangent estimate against exact multivariable evaluation
            </p>
          </div>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
            interp.tone === 'emerald'
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
              : interp.tone === 'cyan'
                ? 'border-cyan-500/40 bg-cyan-500/10 text-cyan-300'
                : 'border-amber-500/40 bg-amber-500/10 text-amber-300'
          }`}
        >
          {interp.tone === 'amber' ? (
            <AlertCircle className="h-3.5 w-3.5" />
          ) : (
            <CheckCircle2 className="h-3.5 w-3.5" />
          )}
          {interp.badge}
        </span>
      </div>

      {/* Key Metrics Grid */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <MetricTile label={`Initial ${outputSymbol}₀`} value={formatNumber(initialValue, decimals)} unit={unit} />
        <MetricTile
          label={`Estimated d${outputSymbol}`}
          value={formatNumber(estimatedChange, decimals)}
          unit={unit}
          highlight="cyan"
        />
        <MetricTile
          label={`Actual Δ${outputSymbol}`}
          value={formatNumber(actualChange, decimals)}
          unit={unit}
          highlight="blue"
        />
        <MetricTile
          label={`New Actual ${outputSymbol}₁`}
          value={formatNumber(actualNewValue, decimals)}
          unit={unit}
          highlight="emerald"
        />
        <MetricTile
          label={`Abs. Diff |Δ${outputSymbol}−d${outputSymbol}|`}
          value={formatNumber(absoluteDifference, decimals)}
          unit={unit}
        />
        <MetricTile
          label="Error %"
          value={percentageError === null ? 'N/A' : `${percentageError.toFixed(2)}%`}
          unit="vs |Δ|"
          highlight={percentageError !== null && percentageError > 5 ? 'amber' : 'emerald'}
        />
      </div>

      {/* Live Plotly Comparison Charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-800/90 bg-slate-950/60 p-3">
          <div className="mb-1 flex items-center justify-between px-2">
            <span className="text-xs font-semibold text-slate-300">
              Change Comparison (d{outputSymbol} vs Δ{outputSymbol})
            </span>
            <span className="font-mono-tech text-[11px] text-slate-400">{unit}</span>
          </div>
          <PlotlyChart
            data={barData}
            layout={{
              height: 245,
              margin: { t: 18, r: 16, b: 36, l: 58 },
              yaxis: {
                title: { text: `Change (${unit})`, font: { size: 11 } },
                gridcolor: 'rgba(148, 163, 184, 0.12)',
                zerolinecolor: 'rgba(148, 163, 184, 0.35)',
              },
              xaxis: { gridcolor: 'rgba(148, 163, 184, 0.08)' },
            }}
          />
        </div>

        <div className="rounded-xl border border-slate-800/90 bg-slate-950/60 p-3">
          <div className="mb-1 flex items-center justify-between px-2">
            <span className="text-xs font-semibold text-slate-300">
              State Progression ({outputSymbol}₀ → Est → Actual)
            </span>
            <span className="font-mono-tech text-[11px] text-slate-400">{unit}</span>
          </div>
          <PlotlyChart
            data={totalBarData}
            layout={{
              height: 245,
              margin: { t: 18, r: 16, b: 36, l: 58 },
              yaxis: {
                title: { text: `${outputSymbol} (${unit})`, font: { size: 11 } },
                gridcolor: 'rgba(148, 163, 184, 0.12)',
                zerolinecolor: 'rgba(148, 163, 184, 0.35)',
              },
              xaxis: { gridcolor: 'rgba(148, 163, 184, 0.08)' },
            }}
          />
        </div>
      </div>

      {/* Automatic Result Interpretation */}
      <div className="mt-4 rounded-xl border border-cyan-500/20 bg-cyan-950/20 p-4">
        <div className="flex items-start gap-2.5">
          <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
          <div className="space-y-1 text-xs leading-relaxed text-slate-300 sm:text-sm">
            <p className="font-medium text-cyan-200">Automatic Engineering Interpretation</p>
            <p>{interp.text}</p>
            {extraNotes && <p className="text-slate-400">{extraNotes}</p>}
          </div>
        </div>
      </div>
    </section>
  );
};

interface MetricTileProps {
  label: string;
  value: string;
  unit?: string;
  highlight?: 'cyan' | 'blue' | 'emerald' | 'amber';
}

const MetricTile: React.FC<MetricTileProps> = ({ label, value, unit, highlight }) => {
  const valueClass =
    highlight === 'cyan'
      ? 'text-cyan-300'
      : highlight === 'blue'
        ? 'text-blue-300'
        : highlight === 'emerald'
          ? 'text-emerald-300'
          : highlight === 'amber'
            ? 'text-amber-300'
            : 'text-slate-100';

  return (
    <div className="rounded-xl border border-slate-800/90 bg-slate-950/65 p-3">
      <div className="truncate text-[11px] font-medium text-slate-400">{label}</div>
      <div className={`mt-1 font-mono-tech text-sm font-semibold sm:text-base ${valueClass}`}>
        {value}
      </div>
      {unit && <div className="mt-0.5 text-[10px] text-slate-500">{unit}</div>}
    </div>
  );
};
