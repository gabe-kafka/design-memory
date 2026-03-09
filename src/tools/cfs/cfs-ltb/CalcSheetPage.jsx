import React, { useState, useMemo, useCallback } from 'react';
import { colors, MONO, SANS } from '../../../components/shared/theme';
import { cfsLtbWorkflow } from './workflow.ts';
import { getRequiredInputs } from '../../../engine/validate';
import { generateCalcSheet } from '../../../engine/compute';
import CalcSheetView from '../../../components/calc-sheet/CalcSheetView';

// ─── Input field groups (logical ordering for a structural engineer) ───

const INPUT_GROUPS = [
  {
    label: 'Section Properties',
    fields: ['Sf', 'Sfy', 'A', 'Fy'],
  },
  {
    label: 'Torsion Properties',
    fields: ['J', 'Cw'],
  },
  {
    label: 'Geometry',
    fields: ['rx', 'ry', 'xo', 'Ky', 'Kt', 'Ly', 'Lt'],
  },
  {
    label: 'Moment Diagram',
    fields: ['Mmax', 'MA', 'MB', 'MC'],
  },
];

const CALC_NODE_IDS = [
  'f2_yielding_ltb',
  'f2_1_fn_regimes',
  'f2_1_1_fcre',
  'f2_1_3_point_sym',
];

// ─── Default values for quick demo ───

const DEMO_DEFAULTS = {
  Sf: 3.45,
  Sfy: 3.45,
  A: 1.23,
  Fy: 50,
  J: 0.00356,
  Cw: 5.82,
  rx: 3.12,
  ry: 1.05,
  xo: 0,
  Ky: 1.0,
  Kt: 1.0,
  Ly: 60,
  Lt: 60,
  Mmax: 100,
  MA: 75,
  MB: 100,
  MC: 75,
};

// ─── Styles ───

const styles = {
  page: {
    display: 'flex',
    minHeight: '100vh',
    background: colors.bg,
    fontFamily: SANS,
    color: colors.text,
  },
  leftPanel: {
    width: 380,
    minWidth: 380,
    background: colors.surface,
    borderRight: `1px solid ${colors.border}`,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  leftHeader: {
    padding: '16px 20px',
    borderBottom: `1px solid ${colors.border}`,
    background: colors.bg,
  },
  leftTitle: {
    fontSize: 15,
    fontWeight: 700,
    color: colors.eq,
    marginBottom: 2,
  },
  leftSubtitle: {
    fontFamily: MONO,
    fontSize: 11,
    color: colors.accent,
  },
  leftScroll: {
    flex: 1,
    overflowY: 'auto',
    padding: '12px 16px',
  },
  groupTitle: {
    fontFamily: MONO,
    fontSize: 10,
    fontWeight: 600,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    color: colors.textMuted,
    marginTop: 16,
    marginBottom: 8,
    paddingBottom: 4,
    borderBottom: `1px solid ${colors.border}`,
  },
  fieldRow: {
    display: 'flex',
    alignItems: 'center',
    marginBottom: 6,
    gap: 8,
  },
  fieldLabel: {
    fontFamily: MONO,
    fontSize: 12,
    color: colors.info,
    fontWeight: 600,
    minWidth: 65,
    textAlign: 'right',
  },
  fieldInput: {
    flex: 1,
    fontFamily: MONO,
    fontSize: 13,
    padding: '6px 10px',
    background: colors.bg,
    border: `1px solid ${colors.border}`,
    borderRadius: 4,
    color: colors.eq,
    outline: 'none',
    transition: 'border-color 0.15s',
  },
  fieldUnit: {
    fontFamily: MONO,
    fontSize: 10,
    color: colors.textDim,
    minWidth: 40,
  },
  fieldName: {
    fontFamily: SANS,
    fontSize: 10,
    color: colors.textDim,
    marginLeft: 73,
    marginBottom: 4,
    marginTop: -2,
  },
  missingField: {
    borderColor: colors.elastic,
  },
  optionalSection: {
    marginTop: 20,
    paddingTop: 12,
    borderTop: `1px solid ${colors.border}`,
  },
  optionalTitle: {
    fontFamily: MONO,
    fontSize: 10,
    fontWeight: 600,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    color: colors.textDim,
    marginBottom: 10,
  },
  selectInput: {
    fontFamily: MONO,
    fontSize: 12,
    padding: '6px 10px',
    background: colors.bg,
    border: `1px solid ${colors.border}`,
    borderRadius: 4,
    color: colors.eq,
    outline: 'none',
    width: '100%',
  },
  buttonRow: {
    padding: '12px 16px',
    borderTop: `1px solid ${colors.border}`,
    display: 'flex',
    gap: 8,
  },
  calcButton: {
    flex: 1,
    fontFamily: MONO,
    fontSize: 13,
    fontWeight: 700,
    letterSpacing: 0.5,
    padding: '10px 16px',
    background: colors.accentDim,
    border: `1px solid ${colors.accent}`,
    borderRadius: 6,
    color: colors.accent,
    cursor: 'pointer',
    transition: 'all 0.15s',
  },
  loadButton: {
    fontFamily: MONO,
    fontSize: 11,
    padding: '10px 12px',
    background: colors.bg,
    border: `1px solid ${colors.border}`,
    borderRadius: 6,
    color: colors.textMuted,
    cursor: 'pointer',
    transition: 'all 0.15s',
  },
  rightPanel: {
    flex: 1,
    overflowY: 'auto',
    padding: 24,
  },
  placeholder: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '60vh',
    color: colors.textDim,
    textAlign: 'center',
  },
  placeholderIcon: {
    fontSize: 48,
    marginBottom: 16,
    opacity: 0.3,
  },
  placeholderText: {
    fontFamily: MONO,
    fontSize: 13,
    maxWidth: 300,
    lineHeight: 1.6,
  },
  errorBox: {
    background: '#2a0f0f',
    border: `1px solid ${colors.elastic}`,
    borderRadius: 6,
    padding: 16,
    marginBottom: 16,
  },
  errorTitle: {
    fontFamily: MONO,
    fontSize: 12,
    fontWeight: 700,
    color: colors.elastic,
    marginBottom: 8,
  },
  errorItem: {
    fontFamily: MONO,
    fontSize: 11,
    color: colors.text,
    padding: '2px 0',
  },
};

// ─── Component ───

export default function CalcSheetPage() {
  const requiredInputs = useMemo(
    () => getRequiredInputs(cfsLtbWorkflow, CALC_NODE_IDS),
    [],
  );

  // Build a lookup: symbol -> VariableDef
  const varDefs = useMemo(() => {
    const map = {};
    for (const v of requiredInputs) {
      map[v.symbol] = v;
    }
    return map;
  }, [requiredInputs]);

  const [inputValues, setInputValues] = useState(() => {
    const init = {};
    for (const v of requiredInputs) {
      if (v.defaultValue !== undefined) {
        init[v.symbol] = v.defaultValue.toString();
      } else {
        init[v.symbol] = '';
      }
    }
    return init;
  });

  const [demandMoment, setDemandMoment] = useState('');
  const [designMethod, setDesignMethod] = useState('LRFD');
  const [projectName, setProjectName] = useState('');
  const [member, setMember] = useState('');
  const [loadCase, setLoadCase] = useState('');
  const [engineer, setEngineer] = useState('');

  const [calcSheet, setCalcSheet] = useState(null);
  const [error, setError] = useState(null);
  const [missingFields, setMissingFields] = useState([]);

  const handleInputChange = useCallback((symbol, value) => {
    setInputValues(prev => ({ ...prev, [symbol]: value }));
  }, []);

  const loadDefaults = useCallback(() => {
    setInputValues(prev => {
      const next = { ...prev };
      for (const [sym, val] of Object.entries(DEMO_DEFAULTS)) {
        next[sym] = val.toString();
      }
      return next;
    });
    setDemandMoment('120');
    setProjectName('Demo Project');
    setMember('C6x2 @ 60 in span');
    setLoadCase('Gravity + Wind');
    setEngineer('Auto');
  }, []);

  const handleCalculate = useCallback(() => {
    setError(null);
    setMissingFields([]);

    // Parse numeric inputs
    const parsed = {};
    const missing = [];

    for (const group of INPUT_GROUPS) {
      for (const sym of group.fields) {
        const raw = inputValues[sym];
        if (raw === undefined || raw === '') {
          const def = varDefs[sym];
          if (def && def.defaultValue !== undefined) {
            parsed[sym] = def.defaultValue;
          } else {
            missing.push(sym);
          }
        } else {
          const num = parseFloat(raw);
          if (isNaN(num)) {
            missing.push(sym);
          } else {
            parsed[sym] = num;
          }
        }
      }
    }

    if (missing.length > 0) {
      setMissingFields(missing);
      setError({
        title: 'Missing or Invalid Inputs',
        items: missing.map(s => {
          const def = varDefs[s];
          return `${s} -- ${def ? def.name : 'Unknown variable'}`;
        }),
      });
      return;
    }

    const invalidFields = [];
    const invalidItems = [];

    if (parsed.Mmax <= 0) {
      invalidFields.push('Mmax');
      invalidItems.push('Mmax must be greater than 0 for the Cb moment-gradient calculation.');
    }

    const cbDenominator = 2.5 * parsed.Mmax + 3 * parsed.MA + 4 * parsed.MB + 3 * parsed.MC;
    if (!isFinite(cbDenominator) || Math.abs(cbDenominator) < 1e-9) {
      invalidFields.push('Mmax', 'MA', 'MB', 'MC');
      invalidItems.push(
        'Moment diagram is invalid: 2.5*Mmax + 3*MA + 4*MB + 3*MC cannot equal 0.',
      );
    }

    if (invalidItems.length > 0) {
      setMissingFields([...new Set(invalidFields)]);
      setError({
        title: 'Invalid Moment Diagram',
        items: invalidItems,
      });
      return;
    }

    // Build options
    const options = {};
    const dm = parseFloat(demandMoment);
    if (!isNaN(dm) && dm > 0) {
      options.demandMoment = dm;
      options.designMethod = designMethod;
    }

    const pi = {};
    if (projectName) pi.projectName = projectName;
    if (member) pi.member = member;
    if (loadCase) pi.loadCase = loadCase;
    if (engineer) pi.engineer = engineer;
    if (Object.keys(pi).length > 0) options.projectInfo = pi;

    try {
      const sheet = generateCalcSheet(cfsLtbWorkflow, parsed, options);
      setCalcSheet(sheet);
      setError(null);
    } catch (err) {
      setError({
        title: 'Calculation Error',
        items: [err.message || 'Unknown error during computation'],
      });
    }
  }, [inputValues, demandMoment, designMethod, projectName, member, loadCase, engineer, varDefs]);

  // Render an input group
  const renderGroup = (group) => {
    return (
      <div key={group.label}>
        <div style={styles.groupTitle}>{group.label}</div>
        {group.fields.map(sym => {
          const def = varDefs[sym];
          if (!def) return null;
          const isMissing = missingFields.includes(sym);

          return (
            <div key={sym}>
              <div style={styles.fieldRow}>
                <label style={styles.fieldLabel}>{sym}</label>
                <input
                  type="number"
                  step="any"
                  style={{
                    ...styles.fieldInput,
                    ...(isMissing ? styles.missingField : {}),
                  }}
                  value={inputValues[sym] || ''}
                  onChange={e => handleInputChange(sym, e.target.value)}
                  placeholder={def.defaultValue !== undefined ? `${def.defaultValue}` : '---'}
                  onFocus={e => { e.target.style.borderColor = colors.accent; }}
                  onBlur={e => { e.target.style.borderColor = isMissing ? colors.elastic : colors.border; }}
                />
                <span style={styles.fieldUnit}>{def.unit}</span>
              </div>
              <div style={styles.fieldName}>{def.name}</div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div style={styles.page}>
      {/* Left Panel: Inputs */}
      <div style={styles.leftPanel}>
        <div style={styles.leftHeader}>
          <div style={styles.leftTitle}>CFS Lateral-Torsional Buckling</div>
          <div style={styles.leftSubtitle}>AISI S100-16 Chapter F</div>
        </div>

        <div style={styles.leftScroll}>
          {INPUT_GROUPS.map(renderGroup)}

          {/* Optional: demand, design method, project info */}
          <div style={styles.optionalSection}>
            <div style={styles.optionalTitle}>Optional: Demand Check</div>

            <div style={styles.fieldRow}>
              <label style={styles.fieldLabel}>Mu</label>
              <input
                type="number"
                step="any"
                style={styles.fieldInput}
                value={demandMoment}
                onChange={e => setDemandMoment(e.target.value)}
                placeholder="Demand moment"
                onFocus={e => { e.target.style.borderColor = colors.accent; }}
                onBlur={e => { e.target.style.borderColor = colors.border; }}
              />
              <span style={styles.fieldUnit}>kip-in</span>
            </div>

            <div style={styles.fieldRow}>
              <label style={styles.fieldLabel}>Method</label>
              <select
                style={styles.selectInput}
                value={designMethod}
                onChange={e => setDesignMethod(e.target.value)}
              >
                <option value="LRFD">LRFD</option>
                <option value="ASD">ASD</option>
              </select>
            </div>
          </div>

          <div style={styles.optionalSection}>
            <div style={styles.optionalTitle}>Optional: Project Info</div>

            <div style={styles.fieldRow}>
              <label style={{ ...styles.fieldLabel, minWidth: 65 }}>Project</label>
              <input
                type="text"
                style={styles.fieldInput}
                value={projectName}
                onChange={e => setProjectName(e.target.value)}
                placeholder="Project name"
                onFocus={e => { e.target.style.borderColor = colors.accent; }}
                onBlur={e => { e.target.style.borderColor = colors.border; }}
              />
            </div>
            <div style={styles.fieldRow}>
              <label style={{ ...styles.fieldLabel, minWidth: 65 }}>Member</label>
              <input
                type="text"
                style={styles.fieldInput}
                value={member}
                onChange={e => setMember(e.target.value)}
                placeholder="e.g., W12x26"
                onFocus={e => { e.target.style.borderColor = colors.accent; }}
                onBlur={e => { e.target.style.borderColor = colors.border; }}
              />
            </div>
            <div style={styles.fieldRow}>
              <label style={{ ...styles.fieldLabel, minWidth: 65 }}>Load</label>
              <input
                type="text"
                style={styles.fieldInput}
                value={loadCase}
                onChange={e => setLoadCase(e.target.value)}
                placeholder="e.g., 1.2D + 1.6L"
                onFocus={e => { e.target.style.borderColor = colors.accent; }}
                onBlur={e => { e.target.style.borderColor = colors.border; }}
              />
            </div>
            <div style={styles.fieldRow}>
              <label style={{ ...styles.fieldLabel, minWidth: 65 }}>Engineer</label>
              <input
                type="text"
                style={styles.fieldInput}
                value={engineer}
                onChange={e => setEngineer(e.target.value)}
                placeholder="Your name"
                onFocus={e => { e.target.style.borderColor = colors.accent; }}
                onBlur={e => { e.target.style.borderColor = colors.border; }}
              />
            </div>
          </div>
        </div>

        <div style={styles.buttonRow}>
          <button
            style={styles.loadButton}
            onClick={loadDefaults}
            onMouseEnter={e => { e.target.style.borderColor = colors.info; e.target.style.color = colors.info; }}
            onMouseLeave={e => { e.target.style.borderColor = colors.border; e.target.style.color = colors.textMuted; }}
          >
            Load Demo
          </button>
          <button
            style={styles.calcButton}
            onClick={handleCalculate}
            onMouseEnter={e => { e.target.style.background = colors.accent; e.target.style.color = colors.bg; }}
            onMouseLeave={e => { e.target.style.background = colors.accentDim; e.target.style.color = colors.accent; }}
          >
            Calculate
          </button>
        </div>
      </div>

      {/* Right Panel: Calc Sheet */}
      <div style={styles.rightPanel}>
        {error && (
          <div style={styles.errorBox}>
            <div style={styles.errorTitle}>{error.title}</div>
            {error.items.map((item, i) => (
              <div key={i} style={styles.errorItem}>{item}</div>
            ))}
          </div>
        )}

        {calcSheet ? (
          <CalcSheetView calcSheet={calcSheet} />
        ) : (
          <div style={styles.placeholder}>
            <div style={styles.placeholderIcon}>{'\u2261'}</div>
            <div style={styles.placeholderText}>
              Enter section properties and geometry in the left panel, then press Calculate to generate a full calc sheet.
              <br /><br />
              Or press "Load Demo" to populate with sample values.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
