import React, { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import { MathBlock } from '../components/MathBlock';
import { ControlSlider } from '../components/ControlSlider';
import { formatNumber } from '../math/differentials';
import type { PageId } from '../types';

interface LearnMathPageProps {
  onNavigate: (page: PageId) => void;
}

const SOLVED_PROBLEMS = [
  {
    id: 'p1',
    title: 'Problem 1: Quadratic Surface Estimation',
    prompt: 'Estimate the change in z = x² + y² as (x, y) moves from (3, 4) to (3.1, 4.05), and find the approximation error.',
    steps: [
      {
        label: 'Step 1 — Initial Value',
        latex: 'z_0 = 3^2 + 4^2 = 9 + 16 = 25',
      },
      {
        label: 'Step 2 — Partial Derivatives',
        latex: '\\frac{\\partial z}{\\partial x} = 2x = 6,\\qquad \\frac{\\partial z}{\\partial y} = 2y = 8',
      },
      {
        label: 'Step 3 — Total Differential Estimate',
        latex: 'dz = 6(0.1) + 8(0.05) = 0.6 + 0.4 = 1.00',
      },
      {
        label: 'Step 4 — Actual Change & Error',
        latex:
          'z_1 = 3.1^2 + 4.05^2 = 26.0125 \\implies \\Delta z = 1.0125,\\quad |\\Delta z - dz| = 0.0125\\; (1.23\\%)',
      },
    ],
  },
  {
    id: 'p2',
    title: 'Problem 2: Radical Linear Approximation',
    prompt: 'Use total differentials to approximate √(3.02² + 3.97²) without a calculator.',
    steps: [
      {
        label: 'Step 1 — Define Function & Operating Point',
        latex: 'z = \\sqrt{x^2 + y^2},\\quad (x_0, y_0) = (3, 4),\\quad dx = 0.02,\\; dy = -0.03',
      },
      {
        label: 'Step 2 — Evaluate Base Value & Partials',
        latex:
          'z_0 = \\sqrt{3^2 + 4^2} = 5,\\quad \\frac{\\partial z}{\\partial x} = \\frac{3}{5} = 0.6,\\quad \\frac{\\partial z}{\\partial y} = \\frac{4}{5} = 0.8',
      },
      {
        label: 'Step 3 — Compute Total Differential',
        latex: 'dz = 0.6(0.02) + 0.8(-0.03) = 0.012 - 0.024 = -0.012',
      },
      {
        label: 'Step 4 — Estimated Value vs Exact',
        latex: 'z_{\\text{est}} = 5 - 0.012 = 4.988 \\quad (\\text{Exact } \\approx 4.988116)',
      },
    ],
  },
  {
    id: 'p3',
    title: 'Problem 3: Pipe Flow Sensitivity',
    prompt: 'A pipe with r = 0.05 m and v = 2 m/s undergoes dr = 0.001 m and dv = 0.1 m/s. Estimate dQ.',
    steps: [
      {
        label: 'Step 1 — Continuity Equation & Initial Flow',
        latex: 'Q_0 = \\pi r^2 v = \\pi(0.05)^2(2) = 0.005\\pi \\approx 0.015708\\text{ m}^3/\\text{s}',
      },
      {
        label: 'Step 2 — Partial Sensitivities',
        latex:
          '\\frac{\\partial Q}{\\partial r} = 2\\pi r v = 0.2\\pi \\approx 0.628319,\\qquad \\frac{\\partial Q}{\\partial v} = \\pi r^2 = 0.0025\\pi \\approx 0.007854',
      },
      {
        label: 'Step 3 — Total Differential dQ',
        latex: 'dQ = (0.2\\pi)(0.001) + (0.0025\\pi)(0.1) = 0.00045\\pi \\approx 0.001414\\text{ m}^3/\\text{s}',
      },
      {
        label: 'Step 4 — Compare with Exact ΔQ',
        latex: '\\Delta Q = 0.001452\\text{ m}^3/\\text{s} \\implies \\text{Error} \\approx 2.62\\%',
      },
    ],
  },
];

export const LearnMathPage: React.FC<LearnMathPageProps> = ({ onNavigate }) => {
  // Interactive mini-calculator 1: z = x^2 + y^2
  const [miniX, setMiniX] = useState(3);
  const [miniY, setMiniY] = useState(4);
  const [miniDx, setMiniDx] = useState(0.1);
  const [miniDy, setMiniDy] = useState(0.05);

  const miniResult = useMemo(() => {
    const z0 = miniX * miniX + miniY * miniY;
    const fx = 2 * miniX;
    const fy = 2 * miniY;
    const dz = fx * miniDx + fy * miniDy;
    const z1 = Math.pow(miniX + miniDx, 2) + Math.pow(miniY + miniDy, 2);
    const deltaZ = z1 - z0;
    const absErr = Math.abs(deltaZ - dz);
    const pctErr = Math.abs(deltaZ) > 1e-12 ? (absErr / Math.abs(deltaZ)) * 100 : 0;
    return { z0, fx, fy, dz, z1, deltaZ, absErr, pctErr };
  }, [miniX, miniY, miniDx, miniDy]);

  // Interactive mini-calculator 2: Relative & Percentage Error Explorer for Q = pi r^2 v
  const [relDrPct, setRelDrPct] = useState(2.0);
  const [relDvPct, setRelDvPct] = useState(5.0);
  const relDqPct = 2 * relDrPct + relDvPct;

  const [openProblemId, setOpenProblemId] = useState<string>('p1');

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="glass-card rounded-2xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300">
              <BookOpen className="h-3.5 w-3.5" />
              Structured Calculus Curriculum
            </div>
            <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
              Learn Mathematics: Total Differentials &amp; Error Estimation
            </h1>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-300">
              Master how multivariable calculus connects partial slopes, tangent planes, and real
              measurement tolerances step by step.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('lab')}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-2.5 text-xs font-bold text-slate-950 transition hover:brightness-110 cursor-pointer"
          >
            Try Full 3D Lab <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* 5 Core Lesson Modules */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Lesson 1: Multivariable Functions */}
        <article className="glass-card rounded-2xl p-6">
          <div className="mb-3 flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-500/20 font-mono-tech text-xs font-bold text-cyan-300">
              01
            </span>
            <h2 className="font-display text-lg font-bold text-white">Multivariable Functions</h2>
          </div>
          <p className="text-sm leading-relaxed text-slate-300">
            In real engineering systems, an output rarely depends on a single input. A quantity{' '}
            <MathBlock latex="z" /> is a multivariable function when it depends on two or more
            independent inputs <MathBlock latex="x" /> and <MathBlock latex="y" />:
          </p>
          <div className="my-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3">
            <MathBlock latex="z = f(x, y)" block />
          </div>
          <p className="text-xs leading-relaxed text-slate-400">
            Examples: Pipe flow <MathBlock latex="Q = \pi r^2 v" /> depends on radius{' '}
            <MathBlock latex="r" /> and velocity <MathBlock latex="v" />; electrical power{' '}
            <MathBlock latex="P = V^2 / R" /> depends on voltage <MathBlock latex="V" /> and
            resistance <MathBlock latex="R" />. Geometrically, <MathBlock latex="z = f(x, y)" />{' '}
            forms a 3D surface.
          </p>
        </article>

        {/* Lesson 2: Partial Derivatives */}
        <article className="glass-card rounded-2xl p-6">
          <div className="mb-3 flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-500/20 font-mono-tech text-xs font-bold text-cyan-300">
              02
            </span>
            <h2 className="font-display text-lg font-bold text-white">Partial Derivatives</h2>
          </div>
          <p className="text-sm leading-relaxed text-slate-300">
            A partial derivative measures the instantaneous rate of change of{' '}
            <MathBlock latex="z" /> when <strong>only one</strong> variable changes while all other
            variables are held constant:
          </p>
          <div className="my-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3">
            <MathBlock
              latex="\frac{\partial z}{\partial x} = \lim_{h \to 0}\frac{f(x+h,y)-f(x,y)}{h},\qquad \frac{\partial z}{\partial y} = \lim_{k \to 0}\frac{f(x,y+k)-f(x,y)}{k}"
              block
            />
          </div>
          <p className="text-xs leading-relaxed text-slate-400">
            In engineering sensitivity analysis, partial derivatives are{' '}
            <strong className="text-cyan-300">sensitivity coefficients</strong>—they tell you how
            strongly a sensor error in one input perturbs the system output.
          </p>
        </article>
      </div>

      {/* Lesson 3 & 4: Total Differentials & Small Change Estimation + Live Mini Calculator */}
      <section className="glass-card rounded-2xl p-6">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-500/20 font-mono-tech text-xs font-bold text-cyan-300">
                03
              </span>
              <h2 className="font-display text-xl font-bold text-white">
                Total Differentials &amp; Estimation of Small Changes
              </h2>
            </div>

            <p className="text-sm leading-relaxed text-slate-300">
              When both <MathBlock latex="x" /> and <MathBlock latex="y" /> undergo small changes{' '}
              <MathBlock latex="dx = \Delta x" /> and <MathBlock latex="dy = \Delta y" />, the{' '}
              <strong>total differential</strong> <MathBlock latex="dz" /> combines both partial
              changes linearly:
            </p>

            <div className="rounded-xl border border-cyan-500/30 bg-slate-950/85 p-4">
              <MathBlock
                latex="dz = \frac{\partial z}{\partial x}\,dx + \frac{\partial z}{\partial y}\,dy"
                block
              />
              <div className="mt-2 border-t border-slate-800 pt-2 text-center">
                <MathBlock latex="\Delta z = f(x+dx, y+dy) - f(x, y) \approx dz" block />
              </div>
            </div>

            <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-xs leading-relaxed text-slate-300">
              <div className="flex items-center gap-2 font-semibold text-cyan-300">
                <Sparkles className="h-4 w-4" /> Lesson 04 &amp; 05: Absolute &amp; Percentage Error
              </div>
              <p>
                Because <MathBlock latex="dz" /> follows the <strong>tangent plane</strong> rather
                than the curved surface, there is a small discrepancy for nonlinear functions:
              </p>
              <MathBlock
                latex="\text{Absolute Difference} = |\Delta z - dz|, \qquad \text{Error \%} = \frac{|\Delta z - dz|}{|\Delta z|} \times 100\%"
                block
              />
            </div>
          </div>

          {/* Interactive Mini-Calculator */}
          <div className="rounded-2xl border border-cyan-500/25 bg-slate-950/70 p-5 lg:col-span-6">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h3 className="font-display text-base font-bold text-white">
                  Interactive Mini-Calculator: <MathBlock latex="z = x^2 + y^2" />
                </h3>
                <p className="text-xs text-slate-400">
                  Drag sliders to watch <MathBlock latex="dz" /> track <MathBlock latex="\Delta z" />
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMiniX(3);
                  setMiniY(4);
                  setMiniDx(0.1);
                  setMiniDy(0.05);
                }}
                className="rounded-lg border border-slate-700 px-2.5 py-1 text-xs text-slate-300 hover:border-cyan-400 cursor-pointer"
              >
                Reset
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <ControlSlider
                label="Initial x"
                symbol="x"
                value={miniX}
                min={-5}
                max={5}
                step={0.5}
                onChange={setMiniX}
              />
              <ControlSlider
                label="Initial y"
                symbol="y"
                value={miniY}
                min={-5}
                max={5}
                step={0.5}
                onChange={setMiniY}
              />
              <ControlSlider
                label="Change dx"
                symbol="dx"
                value={miniDx}
                min={-0.5}
                max={0.5}
                step={0.01}
                onChange={setMiniDx}
                accent="blue"
              />
              <ControlSlider
                label="Change dy"
                symbol="dy"
                value={miniDy}
                min={-0.5}
                max={0.5}
                step={0.01}
                onChange={setMiniDy}
                accent="blue"
              />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-2.5">
                <div className="text-[11px] text-slate-400">∂z/∂x = 2x</div>
                <div className="font-mono-tech text-sm font-bold text-cyan-300">
                  {formatNumber(miniResult.fx, 3)}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-2.5">
                <div className="text-[11px] text-slate-400">∂z/∂y = 2y</div>
                <div className="font-mono-tech text-sm font-bold text-cyan-300">
                  {formatNumber(miniResult.fy, 3)}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-2.5">
                <div className="text-[11px] text-slate-400">Estimated dz</div>
                <div className="font-mono-tech text-sm font-bold text-emerald-300">
                  {formatNumber(miniResult.dz, 4)}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-2.5">
                <div className="text-[11px] text-slate-400">Actual Δz</div>
                <div className="font-mono-tech text-sm font-bold text-blue-300">
                  {formatNumber(miniResult.deltaZ, 4)}
                </div>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/50 px-3.5 py-2.5 text-xs">
              <span>
                Abs. Error <MathBlock latex="|\Delta z - dz|" /> ={' '}
                <strong className="font-mono-tech text-amber-300">
                  {formatNumber(miniResult.absErr, 5)}
                </strong>
              </span>
              <span>
                Approx. Error % ={' '}
                <strong className="font-mono-tech text-cyan-300">
                  {miniResult.pctErr.toFixed(2)}%
                </strong>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Relative Sensitivity Mini-Explorer */}
      <section className="glass-card rounded-2xl p-6">
        <div className="grid items-center gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h2 className="font-display text-lg font-bold text-white">
              Lesson 05 Deep Dive: Percentage Sensitivity Propagation
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Dividing the total differential by the nominal output converts absolute differentials
              into dimensionless <strong>percentage tolerances</strong>. For pipe flow{' '}
              <MathBlock latex="Q = \pi r^2 v" />:
            </p>
            <div className="my-3 rounded-xl border border-slate-800 bg-slate-950/80 p-3">
              <MathBlock
                latex="\frac{dQ}{Q} = 2\left(\frac{dr}{r}\right) + \left(\frac{dv}{v}\right)"
                block
              />
            </div>
            <p className="text-xs text-slate-400">
              Notice the exponent <MathBlock latex="2" /> on <MathBlock latex="r" /> becomes a
              multiplier <MathBlock latex="2\times" /> in percentage error!
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 lg:col-span-6">
            <div className="grid gap-3 sm:grid-cols-2">
              <ControlSlider
                label="Radius Error (dr/r)"
                unit="%"
                value={relDrPct}
                min={-10}
                max={10}
                step={0.5}
                onChange={setRelDrPct}
              />
              <ControlSlider
                label="Velocity Error (dv/v)"
                unit="%"
                value={relDvPct}
                min={-10}
                max={10}
                step={0.5}
                onChange={setRelDvPct}
                accent="blue"
              />
            </div>
            <div className="mt-3 flex items-center justify-between rounded-xl border border-cyan-500/25 bg-cyan-500/10 px-4 py-3">
              <span className="text-xs font-medium text-cyan-200">
                Estimated Percentage Flow Change (dQ/Q)
              </span>
              <span className="font-mono-tech text-lg font-bold text-cyan-300">
                {relDqPct >= 0 ? `+${relDqPct.toFixed(1)}%` : `${relDqPct.toFixed(1)}%`}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Step-by-Step Solved Problems */}
      <section className="space-y-4">
        <div>
          <span className="font-mono-tech text-xs font-semibold uppercase tracking-wider text-cyan-400">
            Worked Examples
          </span>
          <h2 className="font-display text-2xl font-bold text-white">
            Step-by-Step Solved Engineering Problems
          </h2>
        </div>

        <div className="space-y-3">
          {SOLVED_PROBLEMS.map((prob) => {
            const isOpen = openProblemId === prob.id;
            return (
              <div key={prob.id} className="glass-card overflow-hidden rounded-2xl">
                <button
                  type="button"
                  onClick={() => setOpenProblemId(isOpen ? '' : prob.id)}
                  className="flex w-full items-center justify-between gap-4 p-5 text-left transition hover:bg-slate-800/40 cursor-pointer"
                >
                  <div>
                    <h3 className="font-display text-base font-bold text-white">{prob.title}</h3>
                    <p className="mt-1 text-sm text-slate-300">{prob.prompt}</p>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="h-5 w-5 shrink-0 text-cyan-400" />
                  ) : (
                    <ChevronDown className="h-5 w-5 shrink-0 text-slate-400" />
                  )}
                </button>

                {isOpen && (
                  <div className="border-t border-slate-800/80 bg-slate-950/50 p-5">
                    <div className="grid gap-3 md:grid-cols-2">
                      {prob.steps.map((step) => (
                        <div
                          key={step.label}
                          className="rounded-xl border border-slate-800 bg-slate-900/70 p-4"
                        >
                          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {step.label}
                          </div>
                          <MathBlock latex={step.latex} block />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
