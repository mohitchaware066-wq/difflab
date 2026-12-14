import React, { useEffect, useRef } from 'react';
import { Sigma, X } from 'lucide-react';
import { MathBlock } from './MathBlock';

interface FormulaLibraryModalProps {
  open: boolean;
  onClose: () => void;
}

const FORMULA_ENTRIES = [
  {
    domain: 'General Calculus',
    title: 'Total Differential (2 Variables)',
    formula: 'dz = \\frac{\\partial z}{\\partial x}\\,dx + \\frac{\\partial z}{\\partial y}\\,dy',
    note: 'First-order linear approximation: Δz ≈ dz for small dx and dy.',
  },
  {
    domain: 'General Calculus',
    title: 'Total Differential (n Variables)',
    formula: 'df = \\sum_{i=1}^{n} \\frac{\\partial f}{\\partial x_i}\\,dx_i',
    note: 'Generalized sensitivity equation for arbitrary multi-sensor engineering models.',
  },
  {
    domain: 'Error Metrics',
    title: 'Approximation Percentage Error',
    formula: '\\text{Error \\%} = \\frac{|\\Delta z - dz|}{|\\Delta z|} \\times 100\\%',
    note: 'Quantifies the truncation error caused by omitting second-order Taylor terms.',
  },
  {
    domain: 'Fluid Mechanics',
    title: 'Pipe Volumetric Flow Rate',
    formula: 'Q = \\pi r^2 v \\implies dQ = 2\\pi r v\\,dr + \\pi r^2\\,dv',
    note: 'Relative error form: dQ/Q = 2(dr/r) + dv/v. Radius has 2× relative sensitivity.',
  },
  {
    domain: 'Mechanical Engineering',
    title: 'Shaft & Hole Manufacturing Clearance',
    formula: 'C = D - d \\implies dC = dD - dd',
    note: 'Linear relation: estimated dC equals exact ΔC. Worst-case tolerance is |dD| + |dd|.',
  },
  {
    domain: 'Electrical Engineering',
    title: 'DC Resistive Power Dissipation',
    formula: 'P = \\frac{V^2}{R} \\implies dP = \\frac{2V}{R}\\,dV - \\frac{V^2}{R^2}\\,dR',
    note: 'Relative error form: dP/P = 2(dV/V) − dR/R.',
  },
  {
    domain: 'Structural Engineering',
    title: 'Cantilever Beam End Deflection',
    formula:
      '\\delta = \\frac{F L^3}{3 E I} \\implies d\\delta = \\frac{L^3}{3EI}\\,dF + \\frac{FL^2}{EI}\\,dL - \\frac{FL^3}{3E^2I}\\,dE - \\frac{FL^3}{3EI^2}\\,dI',
    note: 'Relative error form: dδ/δ = dF/F + 3(dL/L) − dE/E − dI/I. Length is cubic-sensitive.',
  },
];

export const FormulaLibraryModal: React.FC<FormulaLibraryModalProps> = ({ open, onClose }) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      aria-label="Formula Reference Library"
      className="m-auto max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-cyan-500/30 bg-[#081022] p-0 text-slate-100 shadow-2xl backdrop:bg-slate-950/75 backdrop:backdrop-blur-sm"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-800 bg-[#081022]/95 px-6 py-4 backdrop-blur">
        <div className="flex items-center gap-2.5">
          <Sigma className="h-5 w-5 text-cyan-400" />
          <div>
            <h2 className="font-display text-lg font-semibold text-white">
              Engineering Formula Reference Library
            </h2>
            <p className="text-xs text-slate-400">
              Complete differential equations &amp; sensitivity relations used across DIFFLAB
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close formula library"
          className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:border-cyan-400 hover:text-white cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="space-y-3 p-6">
        {FORMULA_ENTRIES.map((item) => (
          <div
            key={item.title}
            className="rounded-xl border border-slate-800/90 bg-slate-900/65 p-4"
          >
            <div className="mb-1 flex items-center justify-between">
              <span className="text-sm font-semibold text-white">{item.title}</span>
              <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-medium text-cyan-300">
                {item.domain}
              </span>
            </div>
            <div className="my-2 rounded-lg bg-slate-950/80 px-3 py-2">
              <MathBlock latex={item.formula} block />
            </div>
            <p className="text-xs text-slate-400">{item.note}</p>
          </div>
        ))}
      </div>
    </dialog>
  );
};
