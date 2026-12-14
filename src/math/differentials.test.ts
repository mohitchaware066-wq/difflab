import { describe, expect, it } from 'vitest';
import {
  LAB_FUNCTIONS,
  calculateBeamDeflection,
  calculateElectricalPower,
  calculateFluidFlow,
  calculateMechanicalClearance,
  evaluateLabFunction,
} from './differentials';

describe('DIFFLAB Mathematical Engine', () => {
  it('computes exact fluid mechanics defaults matching A12 specification', () => {
    const res = calculateFluidFlow(0.05, 2, 0.001, 0.1);
    expect(res.Q0).toBeCloseTo(0.015707963, 9);
    expect(res.dQ).toBeCloseTo(0.001413717, 9);
    expect(res.Q1).toBeCloseTo(0.017159693, 9);
    expect(res.deltaQ).toBeCloseTo(0.001451730, 9);
    expect(res.absDiff).toBeCloseTo(0.000038013, 9);
    expect(res.errorPct).not.toBeNull();
    expect(res.errorPct!).toBeCloseTo(2.61848, 2);
    expect(res.absDiff).toBeCloseTo(res.secondOrderExactRemainder, 12);
  });

  it('evaluates z = x^2 + y^2 accurately', () => {
    const fn = LAB_FUNCTIONS.find((f) => f.id === 'paraboloid')!;
    // At (3, 4), dx = 0.1, dy = 0.05:
    // z0 = 25, dz = 6(0.1) + 8(0.05) = 0.6 + 0.4 = 1.0
    // z1 = 3.1^2 + 4.05^2 = 9.61 + 16.4025 = 26.0125
    // Δz = 1.0125, |Δz - dz| = 0.0125
    const res = evaluateLabFunction(fn, 3, 4, 0.1, 0.05);
    expect(res.initialValue).toBeCloseTo(25, 10);
    expect(res.estimatedChange).toBeCloseTo(1.0, 10);
    expect(res.actualNewValue).toBeCloseTo(26.0125, 10);
    expect(res.actualChange).toBeCloseTo(1.0125, 10);
    expect(res.absoluteDifference).toBeCloseTo(0.0125, 10);
  });

  it('evaluates z = xy + x^2 accurately', () => {
    const fn = LAB_FUNCTIONS.find((f) => f.id === 'mixed-quadratic')!;
    // At (2, 3), dx = 0.1, dy = -0.2:
    // z0 = 6 + 4 = 10
    // ∂z/∂x = 3 + 4 = 7, ∂z/∂y = 2
    // dz = 7(0.1) + 2(-0.2) = 0.7 - 0.4 = 0.3
    // z1 = 2.1*2.8 + 2.1^2 = 5.88 + 4.41 = 10.29
    // Δz = 0.29, |Δz - dz| = 0.01
    const res = evaluateLabFunction(fn, 2, 3, 0.1, -0.2);
    expect(res.initialValue).toBeCloseTo(10, 10);
    expect(res.estimatedChange).toBeCloseTo(0.3, 10);
    expect(res.actualNewValue).toBeCloseTo(10.29, 10);
    expect(res.actualChange).toBeCloseTo(0.29, 10);
    expect(res.absoluteDifference).toBeCloseTo(0.01, 10);
  });

  it('evaluates mechanical clearance C = D - d with zero linearization error', () => {
    const res = calculateMechanicalClearance(50.0, 49.85, 0.03, -0.02);
    expect(res.C0).toBeCloseTo(0.15, 10);
    expect(res.dC).toBeCloseTo(0.05, 10);
    expect(res.deltaC).toBeCloseTo(0.05, 10);
    expect(res.absDiff).toBeCloseTo(0, 12);
    expect(res.errorPct).toBeCloseTo(0, 10);
    expect(res.fitStatus).toBe('Clearance Fit');
  });

  it('evaluates electrical power sensitivity P = V^2 / R', () => {
    // V=12, R=10, dV=0.5, dR=0.2
    // P0 = 14.4 W, ∂P/∂V = 2.4, ∂P/∂R = -1.44
    // dP = 2.4(0.5) - 1.44(0.2) = 1.2 - 0.288 = 0.912 W
    // P1 = 12.5^2 / 10.2 = 156.25 / 10.2 = 15.318627451 W
    const res = calculateElectricalPower(12, 10, 0.5, 0.2);
    expect(res.P0).toBeCloseTo(14.4, 10);
    expect(res.dP).toBeCloseTo(0.912, 10);
    expect(res.P1).toBeCloseTo(156.25 / 10.2, 8);
    expect(res.deltaP).toBeCloseTo(156.25 / 10.2 - 14.4, 8);
  });

  it('evaluates structural cantilever deflection δ = F L^3 / (3 E I)', () => {
    // F=1000 N, L=2 m, E=200 GPa (2e11 Pa), I=500 cm^4 (5e-6 m^4)
    // δ0 = 1000 * 8 / (3 * 2e11 * 5e-6) = 8000 / 3e6 = 0.002666667 m = 2.666667 mm
    const res = calculateBeamDeflection({
      F: 1000,
      L: 2,
      E_GPa: 200,
      I_cm4: 500,
      dF: 50,
      dL: 0.02,
      dE_GPa: -5,
      dI_cm4: 10,
    });
    expect(res.delta0_mm).toBeCloseTo(8 / 3, 6);
    // Relative contributions: dF/F = 0.05, 3*dL/L = 0.03, -dE/E = +0.025, -dI/I = -0.02
    // Sum of relative sensitivities = 0.085 -> dDelta = 0.085 * (8/3) mm = 0.226667 mm
    expect(res.dDelta_mm).toBeCloseTo(0.085 * (8 / 3), 6);
  });
});
