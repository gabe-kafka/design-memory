import { useState } from "react";

const MONO = "'Berkeley Mono', 'SF Mono', 'Fira Code', 'JetBrains Mono', monospace";
const SANS = "'Helvetica Neue', 'Arial', sans-serif";

const colors = {
  bg: "#0a0a0a",
  surface: "#141414",
  surfaceHover: "#1a1a1a",
  border: "#2a2a2a",
  borderActive: "#444",
  text: "#e0e0e0",
  textMuted: "#888",
  textDim: "#555",
  accent: "#c8f7c5",
  accentDim: "#2a5028",
  warn: "#f7d794",
  warnDim: "#5a4a20",
  info: "#94b8f7",
  infoDim: "#203a5a",
  eq: "#fff",
  eqBg: "#111",
  yield: "#4ade80",
  inelastic: "#fbbf24",
  elastic: "#f87171",
};

const Node = ({ children, style, onClick, active, variant = "default" }) => {
  const variants = {
    default: { bg: colors.surface, border: colors.border, text: colors.text },
    active: { bg: colors.surfaceHover, border: colors.borderActive, text: colors.eq },
    yield: { bg: "#0f2a0f", border: colors.yield, text: colors.yield },
    inelastic: { bg: "#2a2000", border: colors.inelastic, text: colors.inelastic },
    elastic: { bg: "#2a0f0f", border: colors.elastic, text: colors.elastic },
    section: { bg: colors.infoDim, border: colors.info, text: colors.info },
  };
  const v = active ? variants.active : variants[variant];
  return (
    <div
      onClick={onClick}
      style={{
        background: v.bg,
        border: `1px solid ${v.border}`,
        color: v.text,
        padding: "10px 16px",
        fontFamily: MONO,
        fontSize: 12,
        lineHeight: 1.5,
        cursor: onClick ? "pointer" : "default",
        transition: "all 0.15s ease",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

const Connector = ({ height = 24, label, horizontal = false }) => {
  if (horizontal) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 0 }}>
        <div style={{ width: 32, height: 1, background: colors.border }} />
        {label && (
          <span style={{ fontFamily: MONO, fontSize: 9, color: colors.textDim, padding: "0 4px" }}>
            {label}
          </span>
        )}
      </div>
    );
  }
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ width: 1, height, background: colors.border }} />
      {label && (
        <span style={{ fontFamily: MONO, fontSize: 9, color: colors.textDim, marginTop: 2 }}>
          {label}
        </span>
      )}
    </div>
  );
};

const EqBlock = ({ children, label, style }) => (
  <div style={{ marginBottom: 8, ...style }}>
    {label && (
      <div style={{ fontFamily: MONO, fontSize: 9, color: colors.textDim, marginBottom: 3, letterSpacing: 1 }}>
        {label}
      </div>
    )}
    <div
      style={{
        background: colors.eqBg,
        border: `1px solid ${colors.border}`,
        padding: "8px 12px",
        fontFamily: MONO,
        fontSize: 12,
        color: colors.eq,
        lineHeight: 1.8,
      }}
    >
      {children}
    </div>
  </div>
);

const SectionRef = ({ section }) => (
  <span style={{ color: colors.info, fontSize: 10, fontFamily: MONO }}>
    §{section}
  </span>
);

const sections = [
  {
    id: "overview",
    title: "F1 — GENERAL REQUIREMENTS",
    content: () => (
      <div>
        <div style={{ marginBottom: 12, color: colors.textMuted, fontSize: 12, fontFamily: MONO, lineHeight: 1.7 }}>
          The available flexural strength shall be the <span style={{ color: colors.warn }}>smallest</span> of:
        </div>
        <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
          {[
            { label: "Mne", desc: "Yielding & LTB", ref: "F2", color: colors.accent },
            { label: "Mnℓ", desc: "Local Buckling", ref: "F3", color: colors.info },
            { label: "Mnd", desc: "Distortional", ref: "F4", color: colors.warn },
          ].map((m) => (
            <div
              key={m.label}
              style={{
                flex: 1,
                background: colors.surface,
                border: `1px solid ${colors.border}`,
                padding: "10px 12px",
                textAlign: "center",
              }}
            >
              <div style={{ fontFamily: MONO, fontSize: 16, color: m.color, fontWeight: 700 }}>{m.label}</div>
              <div style={{ fontFamily: MONO, fontSize: 9, color: colors.textDim, marginTop: 4 }}>{m.desc}</div>
              <div style={{ fontFamily: MONO, fontSize: 9, color: colors.textDim }}>§{m.ref}</div>
            </div>
          ))}
        </div>
        <EqBlock label="GOVERNING CAPACITY">
          φ<sub>b</sub>M<sub>n</sub> = φ<sub>b</sub> × min(M<sub>ne</sub>, M<sub>nℓ</sub>, M<sub>nd</sub>)
        </EqBlock>
        <div style={{ display: "flex", gap: 16, marginTop: 12 }}>
          <div style={{ fontFamily: MONO, fontSize: 10, color: colors.textDim }}>
            Ω<sub>b</sub> = 1.67 <span style={{ color: colors.textDim }}>(ASD)</span>
          </div>
          <div style={{ fontFamily: MONO, fontSize: 10, color: colors.textDim }}>
            φ<sub>b</sub> = 0.90 <span style={{ color: colors.textDim }}>(LRFD)</span>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "f2",
    title: "F2 — YIELDING & GLOBAL (LTB) BUCKLING",
    content: () => (
      <div>
        <EqBlock label="EQ. F2.1-1  —  NOMINAL FLEXURAL STRENGTH">
          M<sub>ne</sub> = S<sub>f</sub> × F<sub>n</sub> ≤ M<sub>y</sub>
        </EqBlock>
        <EqBlock label="EQ. F2.1-2  —  YIELD MOMENT">
          M<sub>y</sub> = S<sub>fy</sub> × F<sub>y</sub>
        </EqBlock>
        <div style={{ fontFamily: MONO, fontSize: 10, color: colors.textMuted, marginTop: 8, lineHeight: 1.7 }}>
          S<sub>f</sub> = Section modulus of full unreduced section (compression fiber)<br />
          S<sub>fy</sub> = Section modulus relative to extreme fiber in first yielding<br />
          F<sub>n</sub> = Nominal stress → determined by F<sub>cre</sub> regime below
        </div>
      </div>
    ),
  },
  {
    id: "fn",
    title: "F2.1 — Fn DETERMINATION (THREE REGIMES)",
    content: () => (
      <div>
        <div style={{ display: "flex", gap: 0, marginBottom: 16 }}>
          {[
            {
              regime: "YIELDING",
              condition: "Fcre ≥ 2.78Fy",
              eq: "Fn = Fy",
              eqRef: "F2.1-3",
              color: colors.yield,
              bg: "#0f2a0f",
              desc: "Full section yields before LTB",
            },
            {
              regime: "INELASTIC LTB",
              condition: "0.56Fy < Fcre < 2.78Fy",
              eq: "Fn = (10/9)Fy[1 − 10Fy/(36Fcre)]",
              eqRef: "F2.1-4",
              color: colors.inelastic,
              bg: "#2a2000",
              desc: "Partial yielding before buckling",
            },
            {
              regime: "ELASTIC LTB",
              condition: "Fcre ≤ 0.56Fy",
              eq: "Fn = Fcre",
              eqRef: "F2.1-5",
              color: colors.elastic,
              bg: "#2a0f0f",
              desc: "Pure elastic LTB governs",
            },
          ].map((r, i) => (
            <div
              key={r.regime}
              style={{
                flex: 1,
                background: r.bg,
                border: `1px solid ${r.color}40`,
                borderLeft: i === 0 ? `1px solid ${r.color}40` : "none",
                padding: "12px",
              }}
            >
              <div style={{ fontFamily: MONO, fontSize: 10, fontWeight: 700, color: r.color, marginBottom: 6, letterSpacing: 1 }}>
                {r.regime}
              </div>
              <div style={{ fontFamily: MONO, fontSize: 10, color: colors.textMuted, marginBottom: 8 }}>
                {r.condition}
              </div>
              <div
                style={{
                  background: "#000",
                  border: `1px solid ${r.color}30`,
                  padding: "6px 8px",
                  fontFamily: MONO,
                  fontSize: 11,
                  color: colors.eq,
                  marginBottom: 6,
                }}
              >
                {r.eq}
              </div>
              <div style={{ fontFamily: MONO, fontSize: 8, color: colors.textDim }}>
                Eq. {r.eqRef}
              </div>
              <div style={{ fontFamily: MONO, fontSize: 9, color: colors.textDim, marginTop: 6, lineHeight: 1.5 }}>
                {r.desc}
              </div>
            </div>
          ))}
        </div>
        <div
          style={{
            fontFamily: MONO,
            fontSize: 10,
            color: colors.textMuted,
            padding: "8px 12px",
            background: colors.surface,
            border: `1px solid ${colors.border}`,
            lineHeight: 1.7,
          }}
        >
          <span style={{ color: colors.accent }}>KEY DIFFERENCE FROM AISC:</span> No L<sub>p</sub>/L<sub>r</sub> branching.
          AISI uses F<sub>cre</sub> directly against F<sub>y</sub> multiples to pick the regime.
          The 2.78 and 0.56 factors define the transition zones.
        </div>
      </div>
    ),
  },
  {
    id: "fcre",
    title: "F2.1.1 — Fcre CALCULATION (SINGLY/DOUBLY SYMMETRIC)",
    content: () => (
      <div>
        <EqBlock label="EQ. F2.1.1-1  —  CRITICAL ELASTIC LTB STRESS">
          F<sub>cre</sub> = C<sub>b</sub> × r<sub>o</sub> × A × √(σ<sub>ey</sub> × σ<sub>t</sub>) / S<sub>f</sub>
        </EqBlock>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 12 }}>
          <EqBlock label="EQ. F2.1.1-2  —  Cb">
            C<sub>b</sub> = 12.5M<sub>max</sub> / (2.5M<sub>max</sub> + 3M<sub>A</sub> + 4M<sub>B</sub> + 3M<sub>C</sub>)
          </EqBlock>
          <EqBlock label="EQ. F2.1.1-3  —  POLAR RADIUS">
            r<sub>o</sub> = √(r<sub>x</sub>² + r<sub>y</sub>² + x<sub>o</sub>²)
          </EqBlock>
          <EqBlock label="EQ. F2.1.1-4  —  EULER STRESS (WEAK AXIS)">
            σ<sub>ey</sub> = π²E / (K<sub>y</sub>L<sub>y</sub>/r<sub>y</sub>)²
          </EqBlock>
          <EqBlock label="EQ. F2.1.1-5  —  TORSIONAL STRESS">
            σ<sub>t</sub> = [GJ + π²EC<sub>w</sub>/(K<sub>t</sub>L<sub>t</sub>)²] / (Ar<sub>o</sub>²)
          </EqBlock>
        </div>

        <div style={{ marginTop: 12, fontFamily: MONO, fontSize: 10, color: colors.textMuted, lineHeight: 1.8 }}>
          <div style={{ color: colors.info, marginBottom: 4, fontSize: 10, letterSpacing: 1 }}>VARIABLE DEFINITIONS</div>
          <div style={{ display: "grid", gridTemplateColumns: "100px 1fr", gap: "2px 12px" }}>
            {[
              ["E", "Modulus of elasticity (29,500 ksi)"],
              ["G", "Shear modulus (11,300 ksi)"],
              ["J", "St. Venant torsion constant"],
              ["Cw", "Torsional warping constant"],
              ["Ky, Kt", "Effective length factors (bending / twisting)"],
              ["Ly, Lt", "Unbraced lengths (bending / twisting)"],
              ["rx, ry", "Radii of gyration about centroidal axes"],
              ["xo", "Centroid-to-shear center distance (x-axis)"],
              ["A", "Full unreduced cross-sectional area"],
              ["Sf", "Section modulus (unreduced, compression fiber)"],
            ].map(([v, d]) => (
              <div key={v} style={{ display: "contents" }}>
                <div style={{ color: colors.accent }}>{v}</div>
                <div>{d}</div>
              </div>
            ))}
          </div>
        </div>

        <EqBlock label="EQ. F2.1.1-6  —  ALTERNATE (DOUBLY-SYMMETRIC I ONLY)" style={{ marginTop: 12 }}>
          F<sub>cre</sub> = C<sub>b</sub>π²EdI<sub>yc</sub> / [S<sub>f</sub>(K<sub>y</sub>L<sub>y</sub>)²]
        </EqBlock>
      </div>
    ),
  },
  {
    id: "fcre_other",
    title: "F2.1.2–F2.1.5 — OTHER SECTION TYPES",
    content: () => (
      <div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <Node variant="section">
            <div style={{ fontWeight: 700, marginBottom: 4 }}>§F2.1.2 — SINGLY-SYMMETRIC BENDING ABOUT NON-SYMMETRIC AXIS</div>
            <EqBlock label="EQ. F2.1.2-1">
              F<sub>cre</sub> = C<sub>s</sub>Aσ<sub>ex</sub> / (C<sub>TF</sub>S<sub>f</sub>) × [j + C<sub>s</sub>√(j² + r<sub>o</sub>²(σ<sub>t</sub>/σ<sub>ex</sub>))]
            </EqBlock>
            <div style={{ fontFamily: MONO, fontSize: 10, color: colors.textMuted, lineHeight: 1.7 }}>
              C<sub>s</sub> = +1 (compression on SC side) or −1 (tension on SC side)<br />
              C<sub>TF</sub> = 0.6 − 0.4(M<sub>1</sub>/M<sub>2</sub>)<br />
              σ<sub>ex</sub> = π²E / (K<sub>x</sub>L<sub>x</sub>/r<sub>x</sub>)²<br />
              j = warping product integral (Eq. F2.1.2-4)
            </div>
          </Node>

          <Node variant="section">
            <div style={{ fontWeight: 700, marginBottom: 4 }}>§F2.1.3 — POINT-SYMMETRIC (Z-SECTIONS)</div>
            <EqBlock label="EQ. F2.1.3-1">
              F<sub>cre</sub> = C<sub>b</sub>r<sub>o</sub>A√(σ<sub>ey</sub>σ<sub>t</sub>) / (2S<sub>f</sub>)
            </EqBlock>
            <div style={{ fontFamily: MONO, fontSize: 10, color: colors.textMuted }}>
              Note the 2S<sub>f</sub> denominator (vs S<sub>f</sub> for C-sections) — accounts for Z asymmetry.
            </div>
          </Node>

          <Node variant="section">
            <div style={{ fontWeight: 700, marginBottom: 4 }}>§F2.1.4 — CLOSED-BOX SECTIONS</div>
            <div style={{ fontFamily: MONO, fontSize: 10, color: colors.textMuted, lineHeight: 1.7 }}>
              If L<sub>b</sub> ≤ L<sub>u</sub> → F<sub>n</sub> = F<sub>y</sub> (no LTB check needed)<br />
              L<sub>u</sub> = (0.36C<sub>b</sub>π / F<sub>y</sub>S<sub>f</sub>) × √(EGJI<sub>y</sub>)<br />
              If L<sub>b</sub> {">"} L<sub>u</sub> → F<sub>cre</sub> = C<sub>b</sub>π × √(EGJI<sub>y</sub>) / (K<sub>y</sub>L<sub>y</sub>S<sub>f</sub>)
            </div>
          </Node>

          <Node variant="section">
            <div style={{ fontWeight: 700, marginBottom: 4 }}>§F2.1.5 — OTHER CROSS-SECTIONS</div>
            <div style={{ fontFamily: MONO, fontSize: 10, color: colors.textMuted }}>
              F<sub>cre</sub> determined per Appendix 2 (numerical / rational analysis).
            </div>
          </Node>
        </div>
      </div>
    ),
  },
  {
    id: "f3",
    title: "F3 — LOCAL BUCKLING INTERACTION",
    content: () => (
      <div>
        <div style={{ fontFamily: MONO, fontSize: 10, color: colors.textMuted, marginBottom: 12, lineHeight: 1.7 }}>
          Local buckling reduces M<sub>ne</sub>. Check via Effective Width (§F3.1) or Direct Strength (§F3.2).
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <div>
            <div style={{ fontFamily: MONO, fontSize: 9, color: colors.info, letterSpacing: 1, marginBottom: 6 }}>
              EFFECTIVE WIDTH — §F3.1
            </div>
            <EqBlock label="EQ. F3.1-1">
              M<sub>nℓ</sub> = S<sub>e</sub>F<sub>n</sub> ≤ S<sub>et</sub>F<sub>y</sub>
            </EqBlock>
            <div style={{ fontFamily: MONO, fontSize: 10, color: colors.textMuted, lineHeight: 1.7 }}>
              S<sub>e</sub> computed at stress F<sub>n</sub> per Appendix 1
            </div>
          </div>

          <div>
            <div style={{ fontFamily: MONO, fontSize: 9, color: colors.info, letterSpacing: 1, marginBottom: 6 }}>
              DIRECT STRENGTH — §F3.2
            </div>
            <EqBlock label="EQ. F3.2.1-1 / F3.2.1-2">
              <div>λ = √(M<sub>ne</sub>/M<sub>crℓ</sub>)</div>
              <div style={{ marginTop: 4 }}>λ ≤ 0.776 → M<sub>nℓ</sub> = M<sub>ne</sub></div>
              <div>λ {">"} 0.776 → M<sub>nℓ</sub> = [1 − 0.15(M<sub>crℓ</sub>/M<sub>ne</sub>)<sup>0.4</sup>](M<sub>crℓ</sub>/M<sub>ne</sub>)<sup>0.4</sup> M<sub>ne</sub></div>
            </EqBlock>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "f4",
    title: "F4 — DISTORTIONAL BUCKLING",
    content: () => (
      <div>
        <div style={{ fontFamily: MONO, fontSize: 10, color: colors.textMuted, marginBottom: 12, lineHeight: 1.7 }}>
          Applies to I-, Z-, C-, and open sections with compression flanges and edge stiffeners.
        </div>
        <EqBlock label="EQ. F4.1-1 / F4.1-2  —  DISTORTIONAL STRENGTH">
          <div>λ<sub>d</sub> = √(M<sub>y</sub>/M<sub>crd</sub>)</div>
          <div style={{ marginTop: 4 }}>λ<sub>d</sub> ≤ 0.673 → M<sub>nd</sub> = M<sub>y</sub></div>
          <div>λ<sub>d</sub> {">"} 0.673 → M<sub>nd</sub> = [1 − 0.22(M<sub>crd</sub>/M<sub>y</sub>)<sup>0.5</sup>](M<sub>crd</sub>/M<sub>y</sub>)<sup>0.5</sup> M<sub>y</sub></div>
        </EqBlock>
        <div style={{ fontFamily: MONO, fontSize: 10, color: colors.textMuted, marginTop: 8, lineHeight: 1.7 }}>
          M<sub>crd</sub> = S<sub>f</sub>F<sub>crd</sub> — elastic distortional buckling moment per Appendix 2<br />
          M<sub>y</sub> = S<sub>fy</sub>F<sub>y</sub>
        </div>
      </div>
    ),
  },
  {
    id: "summary",
    title: "WORKFLOW SUMMARY",
    content: () => (
      <div>
        <div style={{ fontFamily: MONO, fontSize: 10, color: colors.textMuted, lineHeight: 2.2 }}>
          {[
            { step: "01", text: "Determine section type → select Fcre equation (§F2.1.1–F2.1.5)", color: colors.text },
            { step: "02", text: "Calculate Cb, σey, σt, ro → compute Fcre", color: colors.text },
            { step: "03", text: "Compare Fcre to Fy thresholds → determine Fn regime", color: colors.accent },
            { step: "04", text: "Mne = Sf × Fn ≤ My → global/LTB strength (§F2)", color: colors.accent },
            { step: "05", text: "Check local buckling interaction → Mnℓ (§F3)", color: colors.info },
            { step: "06", text: "Check distortional buckling → Mnd (§F4)", color: colors.warn },
            { step: "07", text: "φbMn = φb × min(Mne, Mnℓ, Mnd) → available strength", color: colors.yield },
          ].map((s) => (
            <div key={s.step} style={{ display: "flex", gap: 12, alignItems: "baseline" }}>
              <span style={{ color: colors.textDim, minWidth: 20 }}>{s.step}</span>
              <span style={{ color: s.color }}>{s.text}</span>
            </div>
          ))}
        </div>

        <div
          style={{
            marginTop: 16,
            padding: "10px 12px",
            background: colors.accentDim,
            border: `1px solid ${colors.accent}40`,
            fontFamily: MONO,
            fontSize: 10,
            color: colors.accent,
            lineHeight: 1.7,
          }}
        >
          <div style={{ fontWeight: 700, marginBottom: 4 }}>vs. AISC 360 (HOT-ROLLED)</div>
          <div>• No L<sub>p</sub> / L<sub>r</sub> limit state branching — uses F<sub>cre</sub> directly</div>
          <div>• Unified F<sub>n</sub> determination via 2.78F<sub>y</sub> and 0.56F<sub>y</sub> thresholds</div>
          <div>• Three independent limit states (LTB, local, distortional) vs two in AISC</div>
          <div>• No B<sub>1</sub> amplifier — P-δ handled through H1 interaction equations</div>
          <div>• Warping/torsion properties dominate for open thin-walled CFS sections</div>
          <div>• Distortional buckling (§F4) has no analog in AISC</div>
        </div>
      </div>
    ),
  },
];

export default function CFS_LTB_Workflow() {
  const [activeSection, setActiveSection] = useState("overview");

  return (
    <div style={{ background: colors.bg, minHeight: "100vh", color: colors.text, fontFamily: MONO }}>
      {/* Header */}
      <div
        style={{
          borderBottom: `1px solid ${colors.border}`,
          padding: "16px 24px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
        }}
      >
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: 2, color: colors.eq }}>
            CFS LATERAL-TORSIONAL BUCKLING
          </div>
          <div style={{ fontSize: 10, color: colors.textDim, marginTop: 4 }}>
            AISI S100-16 Chapter F — Members in Flexure
          </div>
        </div>
        <div style={{ fontSize: 9, color: colors.textDim, textAlign: "right" }}>
          <div>AISI S100-16/S240-20</div>
          <div>2020 SUPPLEMENT</div>
        </div>
      </div>

      <div style={{ display: "flex" }}>
        {/* Nav */}
        <div
          style={{
            width: 220,
            minWidth: 220,
            borderRight: `1px solid ${colors.border}`,
            padding: "8px 0",
          }}
        >
          {sections.map((s) => (
            <div
              key={s.id}
              onClick={() => setActiveSection(s.id)}
              style={{
                padding: "8px 16px",
                fontSize: 10,
                cursor: "pointer",
                color: activeSection === s.id ? colors.eq : colors.textDim,
                background: activeSection === s.id ? colors.surface : "transparent",
                borderLeft: activeSection === s.id ? `2px solid ${colors.accent}` : "2px solid transparent",
                transition: "all 0.1s ease",
                lineHeight: 1.5,
              }}
            >
              {s.title}
            </div>
          ))}
        </div>

        {/* Content */}
        <div style={{ flex: 1, padding: "20px 28px", maxWidth: 800 }}>
          {sections
            .filter((s) => s.id === activeSection)
            .map((s) => (
              <div key={s.id}>
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    letterSpacing: 1.5,
                    color: colors.eq,
                    marginBottom: 16,
                    paddingBottom: 8,
                    borderBottom: `1px solid ${colors.border}`,
                  }}
                >
                  {s.title}
                </div>
                {s.content()}
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
