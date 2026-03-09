import { WorkflowDef } from '../../../schema/types';

export const cfsLtbWorkflow: WorkflowDef = {
  id: 'cfs-ltb',
  title: 'CFS Lateral-Torsional Buckling',
  standard: 'AISI S100-16',
  chapter: 'Chapter F — Members in Flexure',
  version: '1.0.0',
  entryNodeId: 'f1_general',
  safetyFactors: {
    LRFD: { phi_b: 0.90 },
    ASD: { Omega_b: 1.67 },
  },
  nodes: [
    // ═══════════════════════════════════════════════════
    // F1 — GENERAL REQUIREMENTS
    // ═══════════════════════════════════════════════════
    {
      id: 'f1_general',
      title: 'General Requirements',
      sectionRef: 'F1',
      description:
        'The available flexural strength shall be the smallest of Mne (yielding & LTB), Mnl (local buckling), and Mnd (distortional buckling).',
      variables: [
        { symbol: 'phi_b', name: 'Resistance factor (LRFD)', unit: '', source: 'constant', defaultValue: 0.90 },
        { symbol: 'Omega_b', name: 'Safety factor (ASD)', unit: '', source: 'constant', defaultValue: 1.67 },
        { symbol: 'Mne', name: 'Nominal strength for yielding & LTB', unit: 'kip-in', source: 'computed' },
        { symbol: 'Mnl', name: 'Nominal strength for local buckling', unit: 'kip-in', source: 'computed' },
        { symbol: 'Mnd', name: 'Nominal strength for distortional buckling', unit: 'kip-in', source: 'computed' },
      ],
      equations: [
        {
          id: 'F1-1',
          label: 'Governing Capacity',
          latex: '\\phi_b M_n = \\phi_b \\times \\min(M_{ne},\\, M_{n\\ell},\\, M_{nd})',
          plain: 'phi_b * Mn = phi_b * min(Mne, Mnl, Mnd)',
          compute: 'phi_b * Math.min(Mne, Mnl, Mnd)',
          inputs: ['phi_b', 'Mne', 'Mnl', 'Mnd'],
          output: 'phi_b_Mn',
        },
      ],
      edges: [
        { targetId: 'f2_yielding_ltb', type: 'requires', label: 'need Mne' },
        { targetId: 'f3_local_buckling', type: 'requires', label: 'need Mnl' },
        { targetId: 'f4_distortional', type: 'requires', label: 'need Mnd' },
        { targetId: 'f2_yielding_ltb', type: 'feeds_into', label: 'compute Mne' },
        { targetId: 'f3_local_buckling', type: 'feeds_into', label: 'compute Mnl' },
        { targetId: 'f4_distortional', type: 'feeds_into', label: 'compute Mnd' },
      ],
      display: { variant: 'default', graphPosition: { x: 400, y: 0 } },
      notes: [
        'φb = 0.90 (LRFD)',
        'Ωb = 1.67 (ASD)',
      ],
    },

    // ═══════════════════════════════════════════════════
    // F2 — YIELDING & GLOBAL (LTB) BUCKLING
    // ═══════════════════════════════════════════════════
    {
      id: 'f2_yielding_ltb',
      title: 'Yielding & Global (LTB) Buckling',
      sectionRef: 'F2',
      description: 'Nominal flexural strength for yielding and lateral-torsional buckling.',
      variables: [
        { symbol: 'Sf', name: 'Section modulus of full unreduced section (compression fiber)', unit: 'in³', source: 'input' },
        { symbol: 'Sfy', name: 'Section modulus relative to extreme fiber in first yielding', unit: 'in³', source: 'input' },
        { symbol: 'Fy', name: 'Yield stress', unit: 'ksi', source: 'input' },
        { symbol: 'Fn', name: 'Nominal stress (from Fcre regime)', unit: 'ksi', source: 'computed' },
      ],
      equations: [
        {
          id: 'F2.1-1',
          label: 'Nominal Flexural Strength',
          latex: 'M_{ne} = S_f \\times F_n \\leq M_y',
          plain: 'Mne = Sf * Fn, capped at My',
          compute: 'Math.min(Sf * Fn, My)',
          inputs: ['Sf', 'Fn', 'My'],
          output: 'Mne',
        },
        {
          id: 'F2.1-2',
          label: 'Yield Moment',
          latex: 'M_y = S_{fy} \\times F_y',
          plain: 'My = Sfy * Fy',
          compute: 'Sfy * Fy',
          inputs: ['Sfy', 'Fy'],
          output: 'My',
        },
      ],
      edges: [
        { targetId: 'f2_1_fn_regimes', type: 'requires', label: 'need Fn' },
        { targetId: 'f1_general', type: 'feeds_into', label: 'Mne' },
      ],
      display: { variant: 'default', graphPosition: { x: 150, y: 150 } },
      notes: [
        'Sf = Section modulus of full unreduced section (compression fiber)',
        'Sfy = Section modulus relative to extreme fiber in first yielding',
        'Fn = Nominal stress determined by Fcre regime',
      ],
    },

    // ═══════════════════════════════════════════════════
    // F2.1 — Fn DETERMINATION (THREE REGIMES)
    // ═══════════════════════════════════════════════════
    {
      id: 'f2_1_fn_regimes',
      title: 'Fn Determination (Three Regimes)',
      sectionRef: 'F2.1',
      description:
        'Fn is determined by comparing Fcre to Fy thresholds. Three regimes: yielding, inelastic LTB, elastic LTB.',
      variables: [
        { symbol: 'Fcre', name: 'Critical elastic LTB stress', unit: 'ksi', source: 'computed' },
        { symbol: 'Fy', name: 'Yield stress', unit: 'ksi', source: 'input' },
      ],
      equations: [
        {
          id: 'F2.1-3',
          label: 'Yielding',
          latex: 'F_n = F_y',
          plain: 'Fn = Fy',
          compute: 'Fy',
          inputs: ['Fy'],
          output: 'Fn',
        },
        {
          id: 'F2.1-4',
          label: 'Inelastic LTB',
          latex: 'F_n = \\frac{10}{9} F_y \\left[1 - \\frac{10 F_y}{36 F_{cre}}\\right]',
          plain: 'Fn = (10/9)*Fy*(1 - 10*Fy/(36*Fcre))',
          compute: '(10/9) * Fy * (1 - 10 * Fy / (36 * Fcre))',
          inputs: ['Fy', 'Fcre'],
          output: 'Fn',
        },
        {
          id: 'F2.1-5',
          label: 'Elastic LTB',
          latex: 'F_n = F_{cre}',
          plain: 'Fn = Fcre',
          compute: 'Fcre',
          inputs: ['Fcre'],
          output: 'Fn',
        },
      ],
      decision: {
        parameter: 'Fcre',
        branches: [
          {
            condition: 'Fcre >= 2.78 * Fy',
            conditionLabel: 'Fcre ≥ 2.78Fy',
            targetNodeId: 'f2_yielding_ltb',
            resultLabel: 'YIELDING',
            equationId: 'F2.1-3',
          },
          {
            condition: 'Fcre > 0.56 * Fy && Fcre < 2.78 * Fy',
            conditionLabel: '0.56Fy < Fcre < 2.78Fy',
            targetNodeId: 'f2_yielding_ltb',
            resultLabel: 'INELASTIC LTB',
            equationId: 'F2.1-4',
          },
          {
            condition: 'Fcre <= 0.56 * Fy',
            conditionLabel: 'Fcre ≤ 0.56Fy',
            targetNodeId: 'f2_yielding_ltb',
            resultLabel: 'ELASTIC LTB',
            equationId: 'F2.1-5',
          },
        ],
      },
      edges: [
        { targetId: 'f2_1_1_fcre', type: 'requires', label: 'need Fcre' },
        { targetId: 'f2_yielding_ltb', type: 'feeds_into', label: 'Fn' },
      ],
      display: { variant: 'default', graphPosition: { x: 150, y: 300 } },
      notes: [
        'KEY DIFFERENCE FROM AISC: No Lp/Lr branching. AISI uses Fcre directly against Fy multiples.',
        'The 2.78 and 0.56 factors define the transition zones.',
      ],
    },

    // ═══════════════════════════════════════════════════
    // F2.1.1 — Fcre (SINGLY/DOUBLY SYMMETRIC)
    // ═══════════════════════════════════════════════════
    {
      id: 'f2_1_1_fcre',
      title: 'Fcre — Singly/Doubly Symmetric Sections',
      sectionRef: 'F2.1.1',
      description: 'Critical elastic lateral-torsional buckling stress for singly or doubly symmetric sections.',
      variables: [
        { symbol: 'E', name: 'Modulus of elasticity', unit: 'ksi', source: 'constant', defaultValue: 29500 },
        { symbol: 'G', name: 'Shear modulus', unit: 'ksi', source: 'constant', defaultValue: 11300 },
        { symbol: 'Cb', name: 'Moment gradient coefficient', unit: '', source: 'computed' },
        { symbol: 'ro', name: 'Polar radius of gyration about shear center', unit: 'in', source: 'computed' },
        { symbol: 'A', name: 'Full unreduced cross-sectional area', unit: 'in²', source: 'input' },
        { symbol: 'Sf', name: 'Section modulus (unreduced, compression fiber)', unit: 'in³', source: 'input' },
        { symbol: 'sigma_ey', name: 'Euler stress (weak axis)', unit: 'ksi', source: 'computed' },
        { symbol: 'sigma_t', name: 'Torsional buckling stress', unit: 'ksi', source: 'computed' },
        { symbol: 'J', name: 'St. Venant torsion constant', unit: 'in⁴', source: 'input' },
        { symbol: 'Cw', name: 'Torsional warping constant', unit: 'in⁶', source: 'input' },
        { symbol: 'Ky', name: 'Effective length factor (bending)', unit: '', source: 'input', defaultValue: 1.0 },
        { symbol: 'Kt', name: 'Effective length factor (twisting)', unit: '', source: 'input', defaultValue: 1.0 },
        { symbol: 'Ly', name: 'Unbraced length (bending)', unit: 'in', source: 'input' },
        { symbol: 'Lt', name: 'Unbraced length (twisting)', unit: 'in', source: 'input' },
        { symbol: 'rx', name: 'Radius of gyration about x-axis', unit: 'in', source: 'input' },
        { symbol: 'ry', name: 'Radius of gyration about y-axis', unit: 'in', source: 'input' },
        { symbol: 'xo', name: 'Centroid-to-shear center distance (x-axis)', unit: 'in', source: 'input' },
        { symbol: 'Mmax', name: 'Maximum moment in unbraced segment', unit: 'kip-in', source: 'input' },
        { symbol: 'MA', name: 'Moment at quarter point', unit: 'kip-in', source: 'input' },
        { symbol: 'MB', name: 'Moment at midpoint', unit: 'kip-in', source: 'input' },
        { symbol: 'MC', name: 'Moment at three-quarter point', unit: 'kip-in', source: 'input' },
      ],
      equations: [
        {
          id: 'F2.1.1-1',
          label: 'Critical Elastic LTB Stress',
          latex: 'F_{cre} = \\frac{C_b \\, r_o \\, A \\, \\sqrt{\\sigma_{ey} \\cdot \\sigma_t}}{S_f}',
          plain: 'Fcre = Cb * ro * A * sqrt(sigma_ey * sigma_t) / Sf',
          compute: 'Cb * ro * A * Math.sqrt(sigma_ey * sigma_t) / Sf',
          inputs: ['Cb', 'ro', 'A', 'sigma_ey', 'sigma_t', 'Sf'],
          output: 'Fcre',
        },
        {
          id: 'F2.1.1-2',
          label: 'Moment Gradient Coefficient',
          latex: 'C_b = \\frac{12.5 M_{max}}{2.5 M_{max} + 3 M_A + 4 M_B + 3 M_C}',
          plain: 'Cb = 12.5*Mmax / (2.5*Mmax + 3*MA + 4*MB + 3*MC)',
          compute:
            '(Mmax === 0 && MA === 0 && MB === 0 && MC === 0) ? 1 : 12.5 * Mmax / (2.5 * Mmax + 3 * MA + 4 * MB + 3 * MC)',
          inputs: ['Mmax', 'MA', 'MB', 'MC'],
          output: 'Cb',
        },
        {
          id: 'F2.1.1-3',
          label: 'Polar Radius of Gyration',
          latex: 'r_o = \\sqrt{r_x^2 + r_y^2 + x_o^2}',
          plain: 'ro = sqrt(rx^2 + ry^2 + xo^2)',
          compute: 'Math.sqrt(rx * rx + ry * ry + xo * xo)',
          inputs: ['rx', 'ry', 'xo'],
          output: 'ro',
        },
        {
          id: 'F2.1.1-4',
          label: 'Euler Stress (Weak Axis)',
          latex: '\\sigma_{ey} = \\frac{\\pi^2 E}{\\left(\\frac{K_y L_y}{r_y}\\right)^2}',
          plain: 'sigma_ey = pi^2 * E / (Ky*Ly/ry)^2',
          compute: 'Math.PI * Math.PI * E / Math.pow(Ky * Ly / ry, 2)',
          inputs: ['E', 'Ky', 'Ly', 'ry'],
          output: 'sigma_ey',
        },
        {
          id: 'F2.1.1-5',
          label: 'Torsional Buckling Stress',
          latex: '\\sigma_t = \\frac{1}{A \\, r_o^2} \\left[ G J + \\frac{\\pi^2 E \\, C_w}{(K_t L_t)^2} \\right]',
          plain: 'sigma_t = (G*J + pi^2*E*Cw/(Kt*Lt)^2) / (A*ro^2)',
          compute: '(G * J + Math.PI * Math.PI * E * Cw / Math.pow(Kt * Lt, 2)) / (A * ro * ro)',
          inputs: ['G', 'J', 'E', 'Cw', 'Kt', 'Lt', 'A', 'ro'],
          output: 'sigma_t',
        },
      ],
      edges: [
        { targetId: 'f2_1_fn_regimes', type: 'feeds_into', label: 'Fcre' },
      ],
      display: { variant: 'default', graphPosition: { x: 150, y: 450 } },
      notes: [
        'E = 29,500 ksi (steel)',
        'G = 11,300 ksi (steel)',
      ],
    },

    // ═══════════════════════════════════════════════════
    // F2.1.2 — SINGLY-SYMMETRIC (NON-SYMMETRIC AXIS)
    // ═══════════════════════════════════════════════════
    {
      id: 'f2_1_2_singly_sym',
      title: 'Fcre — Singly-Symmetric (Non-Symmetric Axis)',
      sectionRef: 'F2.1.2',
      description: 'Fcre for singly-symmetric sections bending about the non-symmetric axis.',
      variables: [
        { symbol: 'Cs', name: 'Sign factor (+1 compression on SC side, -1 tension)', unit: '', source: 'input' },
        { symbol: 'CTF', name: 'Moment gradient factor', unit: '', source: 'computed' },
        { symbol: 'sigma_ex', name: 'Euler stress (strong axis)', unit: 'ksi', source: 'computed' },
        { symbol: 'j', name: 'Warping product integral', unit: 'in', source: 'input' },
        { symbol: 'M1', name: 'Smaller end moment', unit: 'kip-in', source: 'input' },
        { symbol: 'M2', name: 'Larger end moment', unit: 'kip-in', source: 'input' },
      ],
      equations: [
        {
          id: 'F2.1.2-1',
          label: 'Fcre — Non-Symmetric Axis',
          latex: 'F_{cre} = \\frac{C_s A \\sigma_{ex}}{C_{TF} S_f} \\left[ j + C_s \\sqrt{j^2 + r_o^2 \\frac{\\sigma_t}{\\sigma_{ex}}} \\right]',
          plain: 'Fcre = Cs*A*sigma_ex / (CTF*Sf) * [j + Cs*sqrt(j^2 + ro^2 * sigma_t/sigma_ex)]',
          compute: 'Cs * A * sigma_ex / (CTF * Sf) * (j + Cs * Math.sqrt(j * j + ro * ro * sigma_t / sigma_ex))',
          inputs: ['Cs', 'A', 'sigma_ex', 'CTF', 'Sf', 'j', 'ro', 'sigma_t'],
          output: 'Fcre',
        },
        {
          id: 'F2.1.2-2',
          label: 'CTF Factor',
          latex: 'C_{TF} = 0.6 - 0.4 \\left(\\frac{M_1}{M_2}\\right)',
          plain: 'CTF = 0.6 - 0.4*(M1/M2)',
          compute: '0.6 - 0.4 * (M1 / M2)',
          inputs: ['M1', 'M2'],
          output: 'CTF',
        },
        {
          id: 'F2.1.2-3',
          label: 'Euler Stress (Strong Axis)',
          latex: '\\sigma_{ex} = \\frac{\\pi^2 E}{\\left(\\frac{K_x L_x}{r_x}\\right)^2}',
          plain: 'sigma_ex = pi^2 * E / (Kx*Lx/rx)^2',
          compute: 'Math.PI * Math.PI * E / Math.pow(Kx * Lx / rx, 2)',
          inputs: ['E', 'Kx', 'Lx', 'rx'],
          output: 'sigma_ex',
        },
      ],
      edges: [
        { targetId: 'f2_1_fn_regimes', type: 'feeds_into', label: 'Fcre' },
      ],
      display: { variant: 'section', graphPosition: { x: 0, y: 600 } },
      notes: [
        'Cs = +1 when compression flange is on shear center side',
        'Cs = -1 when tension flange is on shear center side',
      ],
    },

    // ═══════════════════════════════════════════════════
    // F2.1.3 — POINT-SYMMETRIC (Z-SECTIONS)
    // ═══════════════════════════════════════════════════
    {
      id: 'f2_1_3_point_sym',
      title: 'Fcre — Point-Symmetric (Z-Sections)',
      sectionRef: 'F2.1.3',
      description: 'Fcre for point-symmetric Z-sections.',
      variables: [],
      equations: [
        {
          id: 'F2.1.3-1',
          label: 'Fcre — Z-Sections',
          latex: 'F_{cre} = \\frac{C_b \\, r_o \\, A \\, \\sqrt{\\sigma_{ey} \\cdot \\sigma_t}}{2 S_f}',
          plain: 'Fcre = Cb * ro * A * sqrt(sigma_ey * sigma_t) / (2*Sf)',
          compute: 'Cb * ro * A * Math.sqrt(sigma_ey * sigma_t) / (2 * Sf)',
          inputs: ['Cb', 'ro', 'A', 'sigma_ey', 'sigma_t', 'Sf'],
          output: 'Fcre',
        },
      ],
      edges: [
        { targetId: 'f2_1_fn_regimes', type: 'feeds_into', label: 'Fcre' },
      ],
      display: { variant: 'section', graphPosition: { x: 150, y: 600 } },
      notes: ['Note the 2Sf denominator (vs Sf for C-sections) — accounts for Z asymmetry.'],
    },

    // ═══════════════════════════════════════════════════
    // F2.1.4 — CLOSED-BOX SECTIONS
    // ═══════════════════════════════════════════════════
    {
      id: 'f2_1_4_closed_box',
      title: 'Fcre — Closed-Box Sections',
      sectionRef: 'F2.1.4',
      description: 'Fcre for closed-box sections. If Lb ≤ Lu, no LTB check needed.',
      variables: [
        { symbol: 'Lb', name: 'Unbraced length', unit: 'in', source: 'input' },
        { symbol: 'Lu', name: 'Limiting unbraced length', unit: 'in', source: 'computed' },
        { symbol: 'Iy', name: 'Moment of inertia about weak axis', unit: 'in⁴', source: 'input' },
      ],
      equations: [
        {
          id: 'F2.1.4-1',
          label: 'Limiting Unbraced Length',
          latex: 'L_u = \\frac{0.36 C_b \\pi}{F_y S_f} \\sqrt{E G J I_y}',
          plain: 'Lu = 0.36*Cb*pi / (Fy*Sf) * sqrt(E*G*J*Iy)',
          compute: '0.36 * Cb * Math.PI / (Fy * Sf) * Math.sqrt(E * G * J * Iy)',
          inputs: ['Cb', 'Fy', 'Sf', 'E', 'G', 'J', 'Iy'],
          output: 'Lu',
        },
        {
          id: 'F2.1.4-2',
          label: 'Fcre — Closed Box (Lb > Lu)',
          latex: 'F_{cre} = \\frac{C_b \\pi \\sqrt{E G J I_y}}{K_y L_y S_f}',
          plain: 'Fcre = Cb*pi*sqrt(E*G*J*Iy) / (Ky*Ly*Sf)',
          compute: 'Cb * Math.PI * Math.sqrt(E * G * J * Iy) / (Ky * Ly * Sf)',
          inputs: ['Cb', 'E', 'G', 'J', 'Iy', 'Ky', 'Ly', 'Sf'],
          output: 'Fcre',
        },
      ],
      edges: [
        { targetId: 'f2_1_fn_regimes', type: 'feeds_into', label: 'Fcre' },
      ],
      display: { variant: 'section', graphPosition: { x: 300, y: 600 } },
      notes: ['If Lb ≤ Lu → Fn = Fy (no LTB check needed)'],
    },

    // ═══════════════════════════════════════════════════
    // F3 — LOCAL BUCKLING INTERACTION
    // ═══════════════════════════════════════════════════
    {
      id: 'f3_local_buckling',
      title: 'Local Buckling Interaction',
      sectionRef: 'F3',
      description: 'Local buckling reduces Mne. Check via Effective Width (§F3.1) or Direct Strength (§F3.2).',
      variables: [
        { symbol: 'Se', name: 'Effective section modulus at stress Fn', unit: 'in³', source: 'computed' },
        { symbol: 'Set', name: 'Effective section modulus at stress Fy (tension)', unit: 'in³', source: 'computed' },
        { symbol: 'Mcrl', name: 'Critical elastic local buckling moment', unit: 'kip-in', source: 'input' },
        { symbol: 'lambda_l', name: 'Local slenderness ratio', unit: '', source: 'computed' },
      ],
      equations: [
        {
          id: 'F3.1-1',
          label: 'Effective Width Method',
          latex: 'M_{n\\ell} = S_e F_n \\leq S_{et} F_y',
          plain: 'Mnl = Se*Fn, capped at Set*Fy',
          compute: 'Math.min(Se * Fn, Set * Fy)',
          inputs: ['Se', 'Fn', 'Set', 'Fy'],
          output: 'Mnl',
        },
        {
          id: 'F3.2.1-1',
          label: 'Local Slenderness (DSM)',
          latex: '\\lambda_\\ell = \\sqrt{\\frac{M_{ne}}{M_{cr\\ell}}}',
          plain: 'lambda_l = sqrt(Mne / Mcrl)',
          compute: 'Math.sqrt(Mne / Mcrl)',
          inputs: ['Mne', 'Mcrl'],
          output: 'lambda_l',
        },
        {
          id: 'F3.2.1-2',
          label: 'Direct Strength — Local (λ ≤ 0.776)',
          latex: 'M_{n\\ell} = M_{ne} \\quad (\\lambda_\\ell \\leq 0.776)',
          plain: 'Mnl = Mne (when lambda_l <= 0.776)',
          compute: 'Mne',
          inputs: ['Mne'],
          output: 'Mnl',
        },
        {
          id: 'F3.2.1-3',
          label: 'Direct Strength — Local (λ > 0.776)',
          latex: 'M_{n\\ell} = \\left[1 - 0.15 \\left(\\frac{M_{cr\\ell}}{M_{ne}}\\right)^{0.4}\\right] \\left(\\frac{M_{cr\\ell}}{M_{ne}}\\right)^{0.4} M_{ne}',
          plain: 'Mnl = (1 - 0.15*(Mcrl/Mne)^0.4) * (Mcrl/Mne)^0.4 * Mne',
          compute: '(1 - 0.15 * Math.pow(Mcrl / Mne, 0.4)) * Math.pow(Mcrl / Mne, 0.4) * Mne',
          inputs: ['Mcrl', 'Mne'],
          output: 'Mnl',
        },
      ],
      decision: {
        parameter: 'lambda_l',
        branches: [
          {
            condition: 'lambda_l <= 0.776',
            conditionLabel: 'λℓ ≤ 0.776',
            targetNodeId: 'f1_general',
            resultLabel: 'NO LOCAL REDUCTION',
            equationId: 'F3.2.1-2',
          },
          {
            condition: 'lambda_l > 0.776',
            conditionLabel: 'λℓ > 0.776',
            targetNodeId: 'f1_general',
            resultLabel: 'LOCAL REDUCTION APPLIES',
            equationId: 'F3.2.1-3',
          },
        ],
      },
      edges: [
        { targetId: 'f2_yielding_ltb', type: 'requires', label: 'need Mne' },
        { targetId: 'f1_general', type: 'feeds_into', label: 'Mnl' },
      ],
      display: { variant: 'default', graphPosition: { x: 400, y: 150 } },
      notes: [
        'Se computed at stress Fn per Appendix 1 (Effective Width)',
        'Mcrl from finite strip analysis or Appendix 2 (Direct Strength)',
      ],
    },

    // ═══════════════════════════════════════════════════
    // F4 — DISTORTIONAL BUCKLING
    // ═══════════════════════════════════════════════════
    {
      id: 'f4_distortional',
      title: 'Distortional Buckling',
      sectionRef: 'F4',
      description:
        'Applies to I-, Z-, C-, and open sections with compression flanges and edge stiffeners.',
      variables: [
        { symbol: 'Mcrd', name: 'Critical elastic distortional buckling moment', unit: 'kip-in', source: 'input' },
        { symbol: 'lambda_d', name: 'Distortional slenderness ratio', unit: '', source: 'computed' },
      ],
      equations: [
        {
          id: 'F4.1-1',
          label: 'Distortional Slenderness',
          latex: '\\lambda_d = \\sqrt{\\frac{M_y}{M_{crd}}}',
          plain: 'lambda_d = sqrt(My / Mcrd)',
          compute: 'Math.sqrt(My / Mcrd)',
          inputs: ['My', 'Mcrd'],
          output: 'lambda_d',
        },
        {
          id: 'F4.1-2',
          label: 'Distortional Strength (λd ≤ 0.673)',
          latex: 'M_{nd} = M_y \\quad (\\lambda_d \\leq 0.673)',
          plain: 'Mnd = My (when lambda_d <= 0.673)',
          compute: 'My',
          inputs: ['My'],
          output: 'Mnd',
        },
        {
          id: 'F4.1-3',
          label: 'Distortional Strength (λd > 0.673)',
          latex: 'M_{nd} = \\left[1 - 0.22 \\left(\\frac{M_{crd}}{M_y}\\right)^{0.5}\\right] \\left(\\frac{M_{crd}}{M_y}\\right)^{0.5} M_y',
          plain: 'Mnd = (1 - 0.22*(Mcrd/My)^0.5) * (Mcrd/My)^0.5 * My',
          compute: '(1 - 0.22 * Math.pow(Mcrd / My, 0.5)) * Math.pow(Mcrd / My, 0.5) * My',
          inputs: ['Mcrd', 'My'],
          output: 'Mnd',
        },
      ],
      decision: {
        parameter: 'lambda_d',
        branches: [
          {
            condition: 'lambda_d <= 0.673',
            conditionLabel: 'λd ≤ 0.673',
            targetNodeId: 'f1_general',
            resultLabel: 'NO DISTORTIONAL REDUCTION',
            equationId: 'F4.1-2',
          },
          {
            condition: 'lambda_d > 0.673',
            conditionLabel: 'λd > 0.673',
            targetNodeId: 'f1_general',
            resultLabel: 'DISTORTIONAL REDUCTION APPLIES',
            equationId: 'F4.1-3',
          },
        ],
      },
      edges: [
        { targetId: 'f2_yielding_ltb', type: 'requires', label: 'need My' },
        { targetId: 'f1_general', type: 'feeds_into', label: 'Mnd' },
      ],
      display: { variant: 'default', graphPosition: { x: 650, y: 150 } },
      notes: [
        'Mcrd = Sf × Fcrd — elastic distortional buckling moment per Appendix 2',
        'My = Sfy × Fy',
      ],
    },
  ],
};
