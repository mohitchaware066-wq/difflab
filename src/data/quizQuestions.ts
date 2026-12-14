export type QuestionCategory = 'Formula' | 'Numerical' | 'Engineering' | 'Conceptual';

export interface QuizQuestion {
  id: number;
  category: QuestionCategory;
  question: string;
  formulaLatex?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    category: 'Formula',
    question: 'For a differentiable multivariable function z = f(x, y), what is the correct expression for the total differential dz?',
    formulaLatex: 'z = f(x, y)',
    options: [
      'dz = (∂z/∂x)dx + (∂z/∂y)dy',
      'dz = (∂z/∂x)dy + (∂z/∂y)dx',
      'dz = (∂²z/∂x²)dx + (∂²z/∂y²)dy',
      'dz = (∂z/∂x) · (∂z/∂y) · dx · dy',
    ],
    correctIndex: 0,
    explanation:
      'By definition, the total differential sums the linear change due to each independent variable weighted by its corresponding partial derivative: dz = (∂z/∂x)dx + (∂z/∂y)dy.',
  },
  {
    id: 2,
    category: 'Conceptual',
    question: 'Geometrically, what does the total differential dz represent for a surface z = f(x, y) at point (x₀, y₀)?',
    options: [
      'The vertical change along the tangent plane to the surface',
      'The exact curved arc length along the surface',
      'The Gaussian curvature of the surface at (x₀, y₀)',
      'The second-order Taylor remainder Δz − dz',
    ],
    correctIndex: 0,
    explanation:
      'The total differential dz is the exact change in z along the tangent plane at (x₀, y₀), which approximates the true surface change Δz for small dx and dy.',
  },
  {
    id: 3,
    category: 'Numerical',
    question: 'Given z = x² + y² at (x, y) = (3, 4) with small changes dx = 0.1 and dy = 0.05, what is the total differential dz?',
    formulaLatex: 'z = x^2 + y^2,\\quad x=3,\\; y=4,\\; dx=0.1,\\; dy=0.05',
    options: ['1.00', '1.0125', '0.70', '0.50'],
    correctIndex: 0,
    explanation:
      '∂z/∂x = 2x = 6 and ∂z/∂y = 2y = 8. Thus dz = 6(0.1) + 8(0.05) = 0.6 + 0.4 = 1.00. (Note: Δz = 1.0125 is the actual change.)',
  },
  {
    id: 4,
    category: 'Numerical',
    question: 'For z = x² + y² at (3, 4) with dx = 0.1 and dy = 0.05, what is the absolute approximation error |Δz − dz|?',
    options: ['0.0125', '0.0250', '0.0025', '0.1000'],
    correctIndex: 0,
    explanation:
      'z₀ = 25, z₁ = 3.1² + 4.05² = 9.61 + 16.4025 = 26.0125, so Δz = 1.0125. With dz = 1.00, |Δz − dz| = |1.0125 − 1.00| = 0.0125 = dx² + dy².',
  },
  {
    id: 5,
    category: 'Formula',
    question: 'What is the total differential of z = xy + x²?',
    formulaLatex: 'z = xy + x^2',
    options: [
      'dz = (y + 2x)dx + x dy',
      'dz = (x + 2y)dx + y dy',
      'dz = y dx + (x + 2x)dy',
      'dz = 2x dx + y dy',
    ],
    correctIndex: 0,
    explanation:
      'Treating y as constant gives ∂z/∂x = y + 2x. Treating x as constant gives ∂z/∂y = x. Therefore dz = (y + 2x)dx + x dy.',
  },
  {
    id: 6,
    category: 'Engineering',
    question: 'In Fluid Mechanics, for pipe flow Q = πr²v, what is the total differential dQ?',
    formulaLatex: 'Q = \\pi r^2 v',
    options: [
      'dQ = 2πrv dr + πr² dv',
      'dQ = πr² dr + 2πrv dv',
      'dQ = 2πr dr + πv dv',
      'dQ = πr²v (dr + dv)',
    ],
    correctIndex: 0,
    explanation:
      '∂Q/∂r = 2πrv and ∂Q/∂v = πr². Summing the differential terms yields dQ = 2πrv dr + πr² dv.',
  },
  {
    id: 7,
    category: 'Engineering',
    question: 'In the flow formula Q = πr²v, a 1% error in measuring radius r and a 1% error in velocity v cause at most what approximate percentage error in Q?',
    options: ['3%', '2%', '1%', '4%'],
    correctIndex: 0,
    explanation:
      'Taking logarithmic differentials: dQ/Q = 2(dr/r) + (dv/v). Thus 2(1%) + 1% = 3%. Radius has twice the relative sensitivity of velocity.',
  },
  {
    id: 8,
    category: 'Numerical',
    question: 'In the DIFFLAB baseline pipe test (r = 0.05 m, v = 2 m/s, dr = 0.001 m, dv = 0.1 m/s), what is the initial flow rate Q₀?',
    formulaLatex: 'Q_0 = \\pi (0.05)^2 (2)',
    options: ['0.015708 m³/s', '0.031416 m³/s', '0.007854 m³/s', '0.017160 m³/s'],
    correctIndex: 0,
    explanation:
      'Q₀ = π × 0.0025 × 2 = 0.005π ≈ 0.015707963 m³/s (about 15.71 L/s).',
  },
  {
    id: 9,
    category: 'Numerical',
    question: 'Using r = 0.05 m, v = 2 m/s, dr = 0.001 m, dv = 0.1 m/s in Q = πr²v, which contributes more to dQ: the radius change or velocity change?',
    options: [
      'Velocity change (0.000785 m³/s) contributes more than radius change (0.000628 m³/s)',
      'Radius change contributes more than velocity change',
      'Both contribute identically',
      'Neither affects dQ because Q₀ is constant',
    ],
    correctIndex: 0,
    explanation:
      'dQ_r = 2π(0.05)(2)(0.001) = 0.0002π ≈ 0.0006283 m³/s (2% of Q₀), while dQ_v = π(0.05)²(0.1) = 0.00025π ≈ 0.0007854 m³/s (5% of Q₀).',
  },
  {
    id: 10,
    category: 'Conceptual',
    question: 'Why does the total differential dQ = 0.001414 m³/s differ slightly from actual ΔQ = 0.001452 m³/s in the pipe simulator?',
    options: [
      'Total differential drops second-order and higher-order terms like π(2r dr dv + v dr² + dr² dv)',
      'Pi changes value when radius increases',
      'The pipe velocity profile becomes turbulent automatically',
      'Floating-point rounding in calculators accounts for the 2.62% gap',
    ],
    correctIndex: 0,
    explanation:
      'Expanding π(r + dr)²(v + dv) − πr²v yields dQ + π(2r·dr·dv + v·dr² + dr²·dv). First-order differentials omit the non-linear product terms.',
  },
  {
    id: 11,
    category: 'Engineering',
    question: 'For mechanical manufacturing clearance C = D − d, what is the relation between estimated change dC and actual change ΔC?',
    formulaLatex: 'C = D - d',
    options: [
      'dC is always identical to ΔC because C is linear in D and d',
      'dC always underestimates ΔC by dD · dd',
      'dC equals dD + dd regardless of sign',
      'dC is only valid when D > 10d',
    ],
    correctIndex: 0,
    explanation:
      'All second and higher partial derivatives of C = D − d are identically zero, so the first-order total differential dC = dD − dd equals the exact change ΔC.',
  },
  {
    id: 12,
    category: 'Numerical',
    question: 'A hole of nominal diameter D = 50.00 mm has tolerance dD = +0.04 mm, and a shaft of d = 49.80 mm has tolerance dd = +0.06 mm. What is the change in clearance dC?',
    options: ['−0.02 mm', '+0.10 mm', '+0.02 mm', '−0.10 mm'],
    correctIndex: 0,
    explanation:
      'dC = dD − dd = 0.04 − 0.06 = −0.02 mm. Because the shaft grew more than the hole, the clearance decreases by 0.02 mm.',
  },
  {
    id: 13,
    category: 'Formula',
    question: 'For electrical power P = V²/R, what is the partial derivative ∂P/∂R?',
    formulaLatex: 'P = \\frac{V^2}{R}',
    options: ['−V² / R²', '2V / R', 'V² / R²', '−2V / R²'],
    correctIndex: 0,
    explanation:
      'Holding V constant and differentiating R⁻¹ gives −R⁻², so ∂P/∂R = −V²/R². Increasing resistance lowers power for a fixed voltage.',
  },
  {
    id: 14,
    category: 'Numerical',
    question: 'A 10 Ω resistor operates at V = 10 V (P₀ = 10 W). If V increases by dV = +0.5 V and R stays constant (dR = 0), what is the estimated power increase dP?',
    options: ['+1.00 W', '+1.025 W', '+0.50 W', '+2.00 W'],
    correctIndex: 0,
    explanation:
      '∂P/∂V = 2V/R = 2(10)/10 = 2 W/V. Thus dP = 2 × 0.5 = 1.00 W. (Actual ΔP = 10.5²/10 − 10 = 1.025 W.)',
  },
  {
    id: 15,
    category: 'Engineering',
    question: 'In electrical power P = V²/R, if voltage rises by +2% and resistance rises by +2%, what is the approximate percentage change in power P?',
    options: ['+2%', '+4%', '0%', '−2%'],
    correctIndex: 0,
    explanation:
      'dP/P = 2(dV/V) − (dR/R) = 2(+2%) − (+2%) = +2%.',
  },
  {
    id: 16,
    category: 'Formula',
    question: 'For cantilever end deflection δ = FL³/(3EI), which parameter has the highest relative sensitivity (exponent magnitude)?',
    formulaLatex: '\\delta = \\frac{F L^3}{3 E I}',
    options: [
      'Beam length L (sensitivity factor 3)',
      'Applied load F (sensitivity factor 1)',
      'Young’s modulus E (sensitivity factor −1)',
      'Second moment of area I (sensitivity factor −1)',
    ],
    correctIndex: 0,
    explanation:
      'Logarithmic differentiation gives dδ/δ = dF/F + 3(dL/L) − dE/E − dI/I. A 1% change in length L shifts deflection by ~3%.',
  },
  {
    id: 17,
    category: 'Numerical',
    question: 'For a cantilever beam δ = FL³/(3EI) with initial deflection δ₀ = 12 mm, if L increases by 1% and F, E, I are unchanged, what is the estimated deflection change dδ?',
    options: ['+0.36 mm', '+0.12 mm', '+0.24 mm', '−0.36 mm'],
    correctIndex: 0,
    explanation:
      'dδ/δ₀ = 3(dL/L) = 3(0.01) = 0.03. Therefore dδ = 0.03 × 12 mm = +0.36 mm.',
  },
  {
    id: 18,
    category: 'Conceptual',
    question: 'How is the percentage approximation error between total differential dz and actual change Δz defined in DIFFLAB?',
    options: [
      '(|Δz − dz| / |Δz|) × 100%',
      '(|Δz + dz| / |z₀|) × 100%',
      '(dz / z₀) × 100%',
      '(|dx| + |dy|) × 100%',
    ],
    correctIndex: 0,
    explanation:
      'Approximation accuracy compares the discrepancy |Δz − dz| against the magnitude of the true change |Δz|, expressed as a percentage.',
  },
  {
    id: 19,
    category: 'Numerical',
    question: 'Estimate √(3.02² + 3.97²) using the total differential of z = √(x² + y²) at (3, 4).',
    formulaLatex: 'z = \\sqrt{x^2 + y^2},\\quad x=3,\\; y=4,\\; dx=0.02,\\; dy=-0.03',
    options: ['4.988', '5.012', '4.950', '5.036'],
    correctIndex: 0,
    explanation:
      'z₀ = 5. ∂z/∂x = x/z = 3/5 = 0.6; ∂z/∂y = y/z = 4/5 = 0.8. dz = 0.6(0.02) + 0.8(−0.03) = 0.012 − 0.024 = −0.012. Estimate: 5 − 0.012 = 4.988.',
  },
  {
    id: 20,
    category: 'Engineering',
    question: 'A cylindrical tank V = πr²h has r = 2 m and h = 5 m. If fabrication causes dr = +0.01 m and dh = −0.02 m, what is dV?',
    formulaLatex: 'V = \\pi r^2 h',
    options: ['0.12π m³ (≈ 0.377 m³)', '0.20π m³ (≈ 0.628 m³)', '0.08π m³ (≈ 0.251 m³)', '−0.04π m³ (≈ −0.126 m³)'],
    correctIndex: 0,
    explanation:
      'dV = 2πrh dr + πr² dh = 2π(2)(5)(0.01) + π(4)(−0.02) = 0.20π − 0.08π = 0.12π ≈ 0.377 m³.',
  },
  {
    id: 21,
    category: 'Conceptual',
    question: 'When can total differential estimation Δz ≈ dz fail to be accurate?',
    options: [
      'When perturbations dx, dy are large relative to operating values or near points where f is non-differentiable',
      'Whenever one partial derivative is negative',
      'Whenever the function depends on more than two variables',
      'Whenever the units of x and y are different',
    ],
    correctIndex: 0,
    explanation:
      'Total differentials rely on local linearity; large step sizes expose curvature (second-order terms), and non-differentiable corners lack a unique tangent plane.',
  },
  {
    id: 22,
    category: 'Numerical',
    question: 'For a rectangular plate Area A = L × W with L = 10 cm (±0.1 cm) and W = 5 cm (±0.05 cm), what is the maximum estimated error dA_max?',
    options: ['1.00 cm²', '0.50 cm²', '0.75 cm²', '0.25 cm²'],
    correctIndex: 0,
    explanation:
      'dA_max = |∂A/∂L||dL| + |∂A/∂W||dW| = W|dL| + L|dW| = 5(0.1) + 10(0.05) = 0.5 + 0.5 = 1.00 cm².',
  },
];
