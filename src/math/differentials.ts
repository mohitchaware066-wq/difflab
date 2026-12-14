export interface DifferentialEvaluation {
  initialValue: number;
  partials: { symbol: string; latex: string; value: number; contribution: number; unit?: string }[];
  estimatedChange: number;
  estimatedNewValue: number;
  actualNewValue: number;
  actualChange: number;
  absoluteDifference: number;
  percentageError: number | null; // |Δz - dz| / |Δz| * 100
  relativeChangeEstPct: number | null; // dz / z0 * 100
  relativeChangeActualPct: number | null; // Δz / z0 * 100
}

export interface LabVariableSpec {
  id: 'x' | 'y';
  symbol: string;
  label: string;
  unit: string;
  defaultInitial: number;
  defaultDelta: number;
  min: number;
  max: number;
  step: number;
  deltaMin: number;
  deltaMax: number;
  deltaStep: number;
}

export interface LabFunctionSpec {
  id: string;
  name: string;
  category: string;
  formulaLatex: string;
  differentialLatex: string;
  partialXFormulaLatex: string;
  partialYFormulaLatex: string;
  outputSymbol: string;
  outputUnit: string;
  description: string;
  vars: [LabVariableSpec, LabVariableSpec];
  evaluate: (x: number, y: number) => number;
  partialX: (x: number, y: number) => number;
  partialY: (x: number, y: number) => number;
  validate?: (x: number, y: number, dx: number, dy: number) => string | null;
}

export function computeErrorMetrics(
  initialValue: number,
  estimatedChange: number,
  actualNewValue: number
): {
  estimatedNewValue: number;
  actualChange: number;
  absoluteDifference: number;
  percentageError: number | null;
  relativeChangeEstPct: number | null;
  relativeChangeActualPct: number | null;
} {
  const estimatedNewValue = initialValue + estimatedChange;
  const actualChange = actualNewValue - initialValue;
  const absoluteDifference = Math.abs(actualChange - estimatedChange);

  let percentageError: number | null = null;
  if (Math.abs(actualChange) > 1e-15) {
    percentageError = (absoluteDifference / Math.abs(actualChange)) * 100;
  } else if (Math.abs(estimatedChange) <= 1e-15) {
    percentageError = 0;
  }

  const relativeChangeEstPct =
    Math.abs(initialValue) > 1e-15 ? (estimatedChange / Math.abs(initialValue)) * 100 : null;
  const relativeChangeActualPct =
    Math.abs(initialValue) > 1e-15 ? (actualChange / Math.abs(initialValue)) * 100 : null;

  return {
    estimatedNewValue,
    actualChange,
    absoluteDifference,
    percentageError,
    relativeChangeEstPct,
    relativeChangeActualPct,
  };
}

export function evaluateLabFunction(
  fn: LabFunctionSpec,
  x: number,
  y: number,
  dx: number,
  dy: number
): DifferentialEvaluation {
  const z0 = fn.evaluate(x, y);
  const fx = fn.partialX(x, y);
  const fy = fn.partialY(x, y);
  const contribX = fx * dx;
  const contribY = fy * dy;
  const dz = contribX + contribY;
  const z1 = fn.evaluate(x + dx, y + dy);
  const metrics = computeErrorMetrics(z0, dz, z1);

  return {
    initialValue: z0,
    partials: [
      {
        symbol: fn.vars[0].symbol,
        latex: `\\frac{\\partial ${fn.outputSymbol}}{\\partial ${fn.vars[0].symbol}}`,
        value: fx,
        contribution: contribX,
        unit: fn.vars[0].unit,
      },
      {
        symbol: fn.vars[1].symbol,
        latex: `\\frac{\\partial ${fn.outputSymbol}}{\\partial ${fn.vars[1].symbol}}`,
        value: fy,
        contribution: contribY,
        unit: fn.vars[1].unit,
      },
    ],
    estimatedChange: dz,
    ...metrics,
    actualNewValue: z1,
  };
}

export const LAB_FUNCTIONS: LabFunctionSpec[] = [
  {
    id: 'paraboloid',
    name: 'Quadratic Paraboloid',
    category: 'Pure Mathematics',
    formulaLatex: 'z = x^2 + y^2',
    differentialLatex: 'dz = 2x\\,dx + 2y\\,dy',
    partialXFormulaLatex: '\\frac{\\partial z}{\\partial x} = 2x',
    partialYFormulaLatex: '\\frac{\\partial z}{\\partial y} = 2y',
    outputSymbol: 'z',
    outputUnit: 'units',
    description: 'Classic convex surface illustrating how curvature causes tangent-plane underestimation.',
    vars: [
      {
        id: 'x',
        symbol: 'x',
        label: 'Variable x',
        unit: 'units',
        defaultInitial: 3,
        defaultDelta: 0.1,
        min: -10,
        max: 10,
        step: 0.1,
        deltaMin: -1,
        deltaMax: 1,
        deltaStep: 0.01,
      },
      {
        id: 'y',
        symbol: 'y',
        label: 'Variable y',
        unit: 'units',
        defaultInitial: 4,
        defaultDelta: 0.05,
        min: -10,
        max: 10,
        step: 0.1,
        deltaMin: -1,
        deltaMax: 1,
        deltaStep: 0.01,
      },
    ],
    evaluate: (x, y) => x * x + y * y,
    partialX: (x) => 2 * x,
    partialY: (_x, y) => 2 * y,
  },
  {
    id: 'mixed-quadratic',
    name: 'Coupled Quadratic Surface',
    category: 'Multivariable Calculus',
    formulaLatex: 'z = xy + x^2',
    differentialLatex: 'dz = (y + 2x)\\,dx + x\\,dy',
    partialXFormulaLatex: '\\frac{\\partial z}{\\partial x} = y + 2x',
    partialYFormulaLatex: '\\frac{\\partial z}{\\partial y} = x',
    outputSymbol: 'z',
    outputUnit: 'units',
    description: 'Cross-term xy couples variable perturbations via mixed second-order term dx·dy.',
    vars: [
      {
        id: 'x',
        symbol: 'x',
        label: 'Variable x',
        unit: 'units',
        defaultInitial: 2,
        defaultDelta: 0.08,
        min: -10,
        max: 10,
        step: 0.1,
        deltaMin: -1,
        deltaMax: 1,
        deltaStep: 0.01,
      },
      {
        id: 'y',
        symbol: 'y',
        label: 'Variable y',
        unit: 'units',
        defaultInitial: 3,
        defaultDelta: -0.05,
        min: -10,
        max: 10,
        step: 0.1,
        deltaMin: -1,
        deltaMax: 1,
        deltaStep: 0.01,
      },
    ],
    evaluate: (x, y) => x * y + x * x,
    partialX: (x, y) => y + 2 * x,
    partialY: (x) => x,
  },
  {
    id: 'flow-rate',
    name: 'Pipe Volumetric Flow Rate',
    category: 'Fluid Mechanics',
    formulaLatex: 'Q = \\pi r^2 v',
    differentialLatex: 'dQ = 2\\pi r v\\,dr + \\pi r^2\\,dv',
    partialXFormulaLatex: '\\frac{\\partial Q}{\\partial r} = 2\\pi r v',
    partialYFormulaLatex: '\\frac{\\partial Q}{\\partial v} = \\pi r^2',
    outputSymbol: 'Q',
    outputUnit: 'm³/s',
    description: 'Circular pipe continuity equation showing quadratic sensitivity to pipe radius r.',
    vars: [
      {
        id: 'x',
        symbol: 'r',
        label: 'Pipe Radius (r)',
        unit: 'm',
        defaultInitial: 0.05,
        defaultDelta: 0.001,
        min: 0.01,
        max: 0.25,
        step: 0.005,
        deltaMin: -0.01,
        deltaMax: 0.01,
        deltaStep: 0.0005,
      },
      {
        id: 'y',
        symbol: 'v',
        label: 'Flow Velocity (v)',
        unit: 'm/s',
        defaultInitial: 2,
        defaultDelta: 0.1,
        min: 0.2,
        max: 10,
        step: 0.1,
        deltaMin: -1,
        deltaMax: 1,
        deltaStep: 0.05,
      },
    ],
    evaluate: (r, v) => Math.PI * r * r * v,
    partialX: (r, v) => 2 * Math.PI * r * v,
    partialY: (r) => Math.PI * r * r,
    validate: (r, v, dr, dv) => {
      if (r <= 0) return 'Pipe radius r must be strictly positive (> 0 m).';
      if (r + dr <= 0) return 'New pipe radius (r + dr) must remain positive (> 0 m).';
      if (v < 0 || v + dv < 0) return 'Velocity values should be non-negative (>= 0 m/s).';
      return null;
    },
  },
  {
    id: 'electrical-power',
    name: 'DC Resistive Power',
    category: 'Electrical Engineering',
    formulaLatex: 'P = \\frac{V^2}{R}',
    differentialLatex: 'dP = \\frac{2V}{R}\\,dV - \\frac{V^2}{R^2}\\,dR',
    partialXFormulaLatex: '\\frac{\\partial P}{\\partial V} = \\frac{2V}{R}',
    partialYFormulaLatex: '\\frac{\\partial P}{\\partial R} = -\\frac{V^2}{R^2}',
    outputSymbol: 'P',
    outputUnit: 'W',
    description: 'Power dissipation sensitivity to supply voltage fluctuations and resistor tolerance.',
    vars: [
      {
        id: 'x',
        symbol: 'V',
        label: 'Voltage (V)',
        unit: 'V',
        defaultInitial: 12,
        defaultDelta: 0.5,
        min: 1,
        max: 100,
        step: 0.5,
        deltaMin: -5,
        deltaMax: 5,
        deltaStep: 0.1,
      },
      {
        id: 'y',
        symbol: 'R',
        label: 'Resistance (R)',
        unit: 'Ω',
        defaultInitial: 10,
        defaultDelta: 0.2,
        min: 1,
        max: 100,
        step: 0.5,
        deltaMin: -2,
        deltaMax: 2,
        deltaStep: 0.1,
      },
    ],
    evaluate: (v, r) => (v * v) / r,
    partialX: (v, r) => (2 * v) / r,
    partialY: (v, r) => -(v * v) / (r * r),
    validate: (_v, r, _dv, dr) => {
      if (r <= 0) return 'Resistance R must be greater than 0 Ω.';
      if (r + dr <= 0) return 'New resistance (R + dR) must remain greater than 0 Ω.';
      return null;
    },
  },
  {
    id: 'cylinder-volume',
    name: 'Cylindrical Tank Volume',
    category: 'Process Engineering',
    formulaLatex: 'V = \\pi r^2 h',
    differentialLatex: 'dV = 2\\pi r h\\,dr + \\pi r^2\\,dh',
    partialXFormulaLatex: '\\frac{\\partial V}{\\partial r} = 2\\pi r h',
    partialYFormulaLatex: '\\frac{\\partial V}{\\partial h} = \\pi r^2',
    outputSymbol: 'V',
    outputUnit: 'm³',
    description: 'Storage tank capacity error estimation under radius fabrication and level tolerances.',
    vars: [
      {
        id: 'x',
        symbol: 'r',
        label: 'Tank Radius (r)',
        unit: 'm',
        defaultInitial: 1.5,
        defaultDelta: 0.02,
        min: 0.2,
        max: 10,
        step: 0.1,
        deltaMin: -0.2,
        deltaMax: 0.2,
        deltaStep: 0.005,
      },
      {
        id: 'y',
        symbol: 'h',
        label: 'Fill Height (h)',
        unit: 'm',
        defaultInitial: 4,
        defaultDelta: 0.05,
        min: 0.5,
        max: 15,
        step: 0.1,
        deltaMin: -0.5,
        deltaMax: 0.5,
        deltaStep: 0.01,
      },
    ],
    evaluate: (r, h) => Math.PI * r * r * h,
    partialX: (r, h) => 2 * Math.PI * r * h,
    partialY: (r) => Math.PI * r * r,
    validate: (r, h, dr, dh) => {
      if (r <= 0 || r + dr <= 0) return 'Radius must remain strictly positive (> 0 m).';
      if (h < 0 || h + dh < 0) return 'Height must remain non-negative (>= 0 m).';
      return null;
    },
  },
];

// ============================================================
// Dedicated Engineering Application Models
// ============================================================

export interface FluidMechanicsResult {
  Q0: number;
  dQr: number;
  dQv: number;
  dQ: number;
  Qest: number;
  Q1: number;
  deltaQ: number;
  absDiff: number;
  errorPct: number | null;
  relChangeEstPct: number | null;
  relChangeActualPct: number | null;
  partialR: number;
  partialV: number;
  secondOrderExactRemainder: number;
}

export function calculateFluidFlow(
  r: number,
  v: number,
  dr: number,
  dv: number
): FluidMechanicsResult {
  const Q0 = Math.PI * r * r * v;
  const partialR = 2 * Math.PI * r * v;
  const partialV = Math.PI * r * r;
  const dQr = partialR * dr;
  const dQv = partialV * dv;
  const dQ = dQr + dQv;
  const Q1 = Math.PI * Math.pow(r + dr, 2) * (v + dv);
  const metrics = computeErrorMetrics(Q0, dQ, Q1);
  // Exact Taylor remainder: ΔQ - dQ = π(2r·dr·dv + v·dr² + dr²·dv)
  const secondOrderExactRemainder =
    Math.PI * (2 * r * dr * dv + v * dr * dr + dr * dr * dv);

  return {
    Q0,
    dQr,
    dQv,
    dQ,
    Qest: metrics.estimatedNewValue,
    Q1,
    deltaQ: metrics.actualChange,
    absDiff: metrics.absoluteDifference,
    errorPct: metrics.percentageError,
    relChangeEstPct: metrics.relativeChangeEstPct,
    relChangeActualPct: metrics.relativeChangeActualPct,
    partialR,
    partialV,
    secondOrderExactRemainder,
  };
}

export interface MechanicalClearanceResult {
  C0: number;
  dC: number;
  Cest: number;
  C1: number;
  deltaC: number;
  absDiff: number;
  errorPct: number | null;
  worstCaseTolerance: number;
  fitStatus: 'Clearance Fit' | 'Transition / Line-to-Line' | 'Interference Fit';
}

export function calculateMechanicalClearance(
  D: number,
  d: number,
  dD: number,
  dd: number
): MechanicalClearanceResult {
  const C0 = D - d;
  const dC = dD - dd;
  const C1 = D + dD - (d + dd);
  const metrics = computeErrorMetrics(C0, dC, C1);
  const worstCaseTolerance = Math.abs(dD) + Math.abs(dd);

  let fitStatus: MechanicalClearanceResult['fitStatus'] = 'Clearance Fit';
  if (C1 < -1e-9) {
    fitStatus = 'Interference Fit';
  } else if (Math.abs(C1) <= 1e-9) {
    fitStatus = 'Transition / Line-to-Line';
  }

  return {
    C0,
    dC,
    Cest: metrics.estimatedNewValue,
    C1,
    deltaC: metrics.actualChange,
    absDiff: metrics.absoluteDifference,
    errorPct: metrics.percentageError,
    worstCaseTolerance,
    fitStatus,
  };
}

export interface ElectricalPowerResult {
  P0: number;
  partialV: number;
  partialR: number;
  dPV: number;
  dPR: number;
  dP: number;
  Pest: number;
  P1: number;
  deltaP: number;
  absDiff: number;
  errorPct: number | null;
  I0: number;
  I1: number;
}

export function calculateElectricalPower(
  V: number,
  R: number,
  dV: number,
  dR: number
): ElectricalPowerResult {
  const P0 = (V * V) / R;
  const partialV = (2 * V) / R;
  const partialR = -(V * V) / (R * R);
  const dPV = partialV * dV;
  const dPR = partialR * dR;
  const dP = dPV + dPR;
  const P1 = Math.pow(V + dV, 2) / (R + dR);
  const metrics = computeErrorMetrics(P0, dP, P1);

  return {
    P0,
    partialV,
    partialR,
    dPV,
    dPR,
    dP,
    Pest: metrics.estimatedNewValue,
    P1,
    deltaP: metrics.actualChange,
    absDiff: metrics.absoluteDifference,
    errorPct: metrics.percentageError,
    I0: V / R,
    I1: (V + dV) / (R + dR),
  };
}

export interface BeamDeflectionInput {
  F: number; // N
  L: number; // m
  E_GPa: number; // GPa (1e9 N/m^2)
  I_cm4: number; // cm^4 (1e-8 m^4) or we can use 10^-4 m^4 — let's use cm^4 (1e-8 m^4) or 1e-6 m^4!
  dF: number; // N
  dL: number; // m
  dE_GPa: number; // GPa
  dI_cm4: number; // cm^4
}

export interface BeamDeflectionResult {
  delta0_m: number;
  delta0_mm: number;
  dDelta_m: number;
  dDelta_mm: number;
  deltaEst_m: number;
  deltaEst_mm: number;
  delta1_m: number;
  delta1_mm: number;
  actualChange_m: number;
  actualChange_mm: number;
  absDiff_m: number;
  absDiff_mm: number;
  errorPct: number | null;
  contributions_mm: {
    dF: number;
    dL: number;
    dE: number;
    dI: number;
  };
  partials_SI: {
    dDelta_dF: number;
    dDelta_dL: number;
    dDelta_dE: number;
    dDelta_dI: number;
  };
}

/**
 * Computes cantilever end deflection δ = F L³ / (3 E I) and its 4-variable total differential.
 * E_GPa is converted via 1e9 Pa/GPa; I_cm4 is converted via 1e-8 m⁴/cm⁴.
 */
export function calculateBeamDeflection(input: BeamDeflectionInput): BeamDeflectionResult {
  const E = input.E_GPa * 1e9;
  const dE = input.dE_GPa * 1e9;
  const I = input.I_cm4 * 1e-8;
  const dI = input.dI_cm4 * 1e-8;
  const { F, L, dF, dL } = input;

  const delta0_m = (F * Math.pow(L, 3)) / (3 * E * I);

  const dDelta_dF = Math.pow(L, 3) / (3 * E * I);
  const dDelta_dL = (F * Math.pow(L, 2)) / (E * I);
  const dDelta_dE = -(F * Math.pow(L, 3)) / (3 * E * E * I);
  const dDelta_dI = -(F * Math.pow(L, 3)) / (3 * E * I * I);

  const cF = dDelta_dF * dF;
  const cL = dDelta_dL * dL;
  const cE = dDelta_dE * dE;
  const cI = dDelta_dI * dI;

  const dDelta_m = cF + cL + cE + cI;
  const delta1_m = ((F + dF) * Math.pow(L + dL, 3)) / (3 * (E + dE) * (I + dI));
  const metrics = computeErrorMetrics(delta0_m, dDelta_m, delta1_m);

  return {
    delta0_m,
    delta0_mm: delta0_m * 1000,
    dDelta_m,
    dDelta_mm: dDelta_m * 1000,
    deltaEst_m: metrics.estimatedNewValue,
    deltaEst_mm: metrics.estimatedNewValue * 1000,
    delta1_m,
    delta1_mm: delta1_m * 1000,
    actualChange_m: metrics.actualChange,
    actualChange_mm: metrics.actualChange * 1000,
    absDiff_m: metrics.absoluteDifference,
    absDiff_mm: metrics.absoluteDifference * 1000,
    errorPct: metrics.percentageError,
    contributions_mm: {
      dF: cF * 1000,
      dL: cL * 1000,
      dE: cE * 1000,
      dI: cI * 1000,
    },
    partials_SI: {
      dDelta_dF,
      dDelta_dL,
      dDelta_dE,
      dDelta_dI,
    },
  };
}

export function formatNumber(val: number, decimals = 6): string {
  if (!Number.isFinite(val)) return '—';
  if (val === 0) return (0).toFixed(decimals);
  const abs = Math.abs(val);
  if (abs > 0 && abs < 1e-6) {
    return val.toExponential(4);
  }
  if (abs >= 1e7) {
    return val.toExponential(4);
  }
  return val.toFixed(decimals);
}
