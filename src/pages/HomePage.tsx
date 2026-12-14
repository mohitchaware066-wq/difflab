import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Cog,
  Droplets,
  FlaskConical,
  Gauge,
  Layers,
  Ruler,
  Sparkles,
  Zap,
} from 'lucide-react';
import { MathBlock } from '../components/MathBlock';
import type { EngineeringModuleId, PageId } from '../types';

interface HomePageProps {
  onNavigate: (page: PageId) => void;
  onOpenModule: (moduleId: EngineeringModuleId) => void;
}

const APP_CARDS: {
  id: EngineeringModuleId;
  title: string;
  discipline: string;
  formulaLatex: string;
  diffLatex: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  featured?: boolean;
  accent: string;
}[] = [
  {
    id: 'fluid',
    title: 'Water Flow Rate Simulator',
    discipline: 'Fluid Mechanics',
    formulaLatex: 'Q = \\pi r^2 v',
    diffLatex: 'dQ = 2\\pi r v\\,dr + \\pi r^2\\,dv',
    description:
      'Live animated pipe flow simulation comparing first-order differential flow estimates against exact continuity calculations.',
    icon: Droplets,
    featured: true,
    accent: 'from-cyan-500/20 to-blue-600/20 border-cyan-400/45',
  },
  {
    id: 'mechanical',
    title: 'Manufacturing Tolerance',
    discipline: 'Mechanical Engineering',
    formulaLatex: 'C = D - d',
    diffLatex: 'dC = dD - dd',
    description:
      'Analyze how machining tolerances on hole and shaft diameters control clearance, transition, or interference fits.',
    icon: Cog,
    accent: 'from-slate-800/70 to-slate-900/90 border-slate-700/80',
  },
  {
    id: 'electrical',
    title: 'Power Sensitivity Analyzer',
    discipline: 'Electrical Engineering',
    formulaLatex: 'P = \\frac{V^2}{R}',
    diffLatex: 'dP = \\frac{2V}{R}dV - \\frac{V^2}{R^2}dR',
    description:
      'Explore how supply voltage drift and resistor manufacturing tolerance propagate into thermal power dissipation.',
    icon: Zap,
    accent: 'from-slate-800/70 to-slate-900/90 border-slate-700/80',
  },
  {
    id: 'structural',
    title: 'Cantilever Beam Deflection',
    discipline: 'Structural Engineering',
    formulaLatex: '\\delta = \\frac{F L^3}{3 E I}',
    diffLatex: 'd\\delta = \\sum \\frac{\\partial \\delta}{\\partial x_i}\\,dx_i',
    description:
      'Visualize 4-variable structural sensitivity across end load, span length, Young’s modulus, and moment of inertia.',
    icon: Ruler,
    accent: 'from-slate-800/70 to-slate-900/90 border-slate-700/80',
  },
];

export const HomePage: React.FC<HomePageProps> = ({ onNavigate, onOpenModule }) => {
  return (
    <div className="space-y-14 pb-12">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-cyan-500/20 bg-[#070f22]/90 px-6 py-12 shadow-2xl sm:px-10 sm:py-16">
        <div className="bg-eng-grid pointer-events-none absolute inset-0 opacity-60" />
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-cyan-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-blue-600/15 blur-3xl" />

        <div className="relative z-10 grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-medium text-cyan-300">
              <Sparkles className="h-3.5 w-3.5" />
              Engineering Mathematics A12 • Interactive Sensitivity Platform
            </div>

            <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-5xl lg:leading-[1.12]">
              DIFFLAB – Discover the Power of{' '}
              <span className="bg-gradient-to-r from-cyan-300 via-sky-300 to-blue-400 bg-clip-text text-transparent">
                Total Differentials
              </span>
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Explore how small changes in engineering measurements affect real-world systems
              through interactive mathematical simulations.
            </p>

            <div className="mt-8 flex flex-wrap gap-3.5">
              <button
                type="button"
                onClick={() => onNavigate('lab')}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-6 py-3 text-sm font-bold text-slate-950 shadow-[0_0_25px_rgba(6,182,212,0.35)] transition hover:brightness-110 cursor-pointer"
              >
                <FlaskConical className="h-4 w-4" />
                Explore Differential Lab
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('learn')}
                className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/40 bg-slate-900/80 px-6 py-3 text-sm font-semibold text-cyan-200 transition hover:border-cyan-300 hover:bg-slate-800/90 cursor-pointer"
              >
                <BookOpen className="h-4 w-4 text-cyan-300" />
                Start Learning
              </button>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-3 border-t border-slate-800/80 pt-6 sm:max-w-lg">
              <div>
                <div className="font-mono-tech text-lg font-bold text-cyan-300 sm:text-xl">3D</div>
                <div className="text-xs text-slate-400">Tangent Plane Plots</div>
              </div>
              <div>
                <div className="font-mono-tech text-lg font-bold text-blue-300 sm:text-xl">4</div>
                <div className="text-xs text-slate-400">Live Eng. Simulators</div>
              </div>
              <div>
                <div className="font-mono-tech text-lg font-bold text-emerald-300 sm:text-xl">
                  22
                </div>
                <div className="text-xs text-slate-400">Quiz Challenges</div>
              </div>
            </div>
          </div>

          {/* Live Equation Showcase Card */}
          <div className="lg:col-span-5">
            <div className="glass-card rounded-2xl p-6">
              <div className="mb-3 flex items-center justify-between">
                <span className="font-mono-tech text-xs font-semibold uppercase tracking-wider text-cyan-400">
                  Core Mathematical Principle
                </span>
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse-glow" />
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-4">
                <MathBlock
                  latex="dz = \frac{\partial z}{\partial x}\,dx + \frac{\partial z}{\partial y}\,dy"
                  block
                />
                <div className="mt-2 border-t border-slate-800/80 pt-2 text-center">
                  <MathBlock latex="\Delta z \approx dz" block />
                </div>
              </div>

              <div className="mt-4 space-y-2.5 text-xs text-slate-300">
                <div className="flex items-center justify-between rounded-lg bg-slate-900/70 px-3 py-2">
                  <span className="text-slate-400">Baseline Fluid Experiment</span>
                  <span className="font-mono-tech text-cyan-300">Q = πr²v</span>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-slate-900/70 px-3 py-2">
                  <span className="text-slate-400">Default Accuracy (dr=1mm, dv=0.1)</span>
                  <span className="font-mono-tech text-emerald-300">2.62% Error</span>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenModule('fluid')}
                  className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/15 py-2.5 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/25 cursor-pointer"
                >
                  <Droplets className="h-4 w-4 text-cyan-300" />
                  Launch Featured Fluid Mechanics Lab
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Total Differentials Matter */}
      <section className="grid gap-4 md:grid-cols-3">
        <div className="glass-card rounded-2xl p-5">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-300">
            <Layers className="h-5 w-5" />
          </div>
          <h2 className="font-display text-base font-semibold text-white">
            Linearize Complex Systems
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
            Replace nonlinear multivariable recalculations with a fast, intuitive tangent-plane
            approximation around any operating point.
          </p>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/15 text-blue-300">
            <Gauge className="h-5 w-5" />
          </div>
          <h2 className="font-display text-base font-semibold text-white">
            Quantify Sensor Sensitivity
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
            Partial derivatives reveal which physical measurement—radius, voltage, span length, or
            clearance—dominates total system uncertainty.
          </p>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-300">
            <FlaskConical className="h-5 w-5" />
          </div>
          <h2 className="font-display text-base font-semibold text-white">
            Compare Estimated vs Actual
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
            Measure exact absolute error <MathBlock latex="|\Delta z - dz|" /> and percentage
            deviation to see when first-order models hold or diverge.
          </p>
        </div>
      </section>

      {/* Four Engineering Application Cards */}
      <section>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="font-mono-tech text-xs font-semibold uppercase tracking-wider text-cyan-400">
              Real-World Engineering Modules
            </span>
            <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
              Four Interactive Engineering Simulators
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('applications')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-cyan-300 hover:text-cyan-200 cursor-pointer"
          >
            Open All Applications <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {APP_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.id}
                className={`glass-card glass-card-hover flex flex-col justify-between rounded-2xl bg-gradient-to-br p-6 ${card.accent}`}
              >
                <div>
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-950/70 text-cyan-300 ring-1 ring-cyan-400/30">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <span className="text-xs font-medium text-cyan-300">{card.discipline}</span>
                        <h3 className="font-display text-lg font-bold text-white">{card.title}</h3>
                      </div>
                    </div>
                    {card.featured && (
                      <span className="rounded-full border border-cyan-400/50 bg-cyan-400/15 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-200">
                        Featured Lab
                      </span>
                    )}
                  </div>

                  <p className="text-sm leading-relaxed text-slate-300">{card.description}</p>

                  <div className="mt-4 rounded-xl border border-slate-800/80 bg-slate-950/75 px-4 py-3">
                    <MathBlock latex={card.formulaLatex} block />
                    <div className="mt-1 border-t border-slate-800/70 pt-1 text-xs">
                      <MathBlock latex={card.diffLatex} block />
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenModule(card.id)}
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-400/35 bg-cyan-500/10 py-2.5 text-sm font-semibold text-cyan-200 transition hover:bg-cyan-500/20 cursor-pointer"
                >
                  Open Simulator <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
