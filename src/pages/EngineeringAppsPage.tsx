import React from 'react';
import { Cog, Droplets, Ruler, Zap } from 'lucide-react';
import type { EngineeringModuleId } from '../types';
import { ElectricalPowerModule } from '../components/apps/ElectricalPowerModule';
import { FluidMechanicsModule } from '../components/apps/FluidMechanicsModule';
import { MechanicalToleranceModule } from '../components/apps/MechanicalToleranceModule';
import { StructuralBeamModule } from '../components/apps/StructuralBeamModule';

interface EngineeringAppsPageProps {
  activeModule: EngineeringModuleId;
  onSelectModule: (id: EngineeringModuleId) => void;
}

const MODULES: {
  id: EngineeringModuleId;
  label: string;
  discipline: string;
  formula: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}[] = [
  {
    id: 'fluid',
    label: 'Water Flow Rate',
    discipline: 'Fluid Mechanics',
    formula: 'Q = πr²v',
    icon: Droplets,
    badge: 'Featured',
  },
  {
    id: 'mechanical',
    label: 'Manufacturing Tolerance',
    discipline: 'Mechanical',
    formula: 'C = D − d',
    icon: Cog,
  },
  {
    id: 'electrical',
    label: 'Power Sensitivity',
    discipline: 'Electrical',
    formula: 'P = V²/R',
    icon: Zap,
  },
  {
    id: 'structural',
    label: 'Beam Deflection',
    discipline: 'Structural',
    formula: 'δ = FL³/(3EI)',
    icon: Ruler,
  },
];

export const EngineeringAppsPage: React.FC<EngineeringAppsPageProps> = ({
  activeModule,
  onSelectModule,
}) => {
  return (
    <div className="space-y-6 pb-12">
      {/* Module Switcher */}
      <div className="no-print grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {MODULES.map((mod) => {
          const Icon = mod.icon;
          const active = activeModule === mod.id;
          return (
            <button
              key={mod.id}
              type="button"
              onClick={() => onSelectModule(mod.id)}
              className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition cursor-pointer ${
                active
                  ? 'border-cyan-400/60 bg-gradient-to-br from-cyan-500/20 to-blue-600/15 shadow-[0_0_24px_rgba(6,182,212,0.2)]'
                  : 'border-slate-800 bg-slate-900/60 hover:border-slate-600 hover:bg-slate-900/90'
              }`}
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  active ? 'bg-cyan-400/20 text-cyan-300' : 'bg-slate-800 text-slate-400'
                }`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] font-medium text-cyan-400">{mod.discipline}</span>
                  {mod.badge && (
                    <span className="rounded-full bg-cyan-400/20 px-2 py-0.5 text-[10px] font-semibold text-cyan-200">
                      {mod.badge}
                    </span>
                  )}
                </div>
                <div className="truncate font-display text-sm font-bold text-white">
                  {mod.label}
                </div>
                <div className="font-mono-tech text-[11px] text-slate-400">{mod.formula}</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Engineering Simulator */}
      {activeModule === 'fluid' && <FluidMechanicsModule />}
      {activeModule === 'mechanical' && <MechanicalToleranceModule />}
      {activeModule === 'electrical' && <ElectricalPowerModule />}
      {activeModule === 'structural' && <StructuralBeamModule />}
    </div>
  );
};
