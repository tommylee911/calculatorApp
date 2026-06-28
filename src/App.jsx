import { useState, useEffect } from 'react';

// ── Design tokens ──────────────────────────────────────────────
// Palette: deep space navy + electric cyan accent + warm amber highlight
// Type: system mono for display (data feel), Inter-style sans for labels
// Signature element: glowing cyan border on active key with radial keypress pulse

const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Inter:wght@400;500;600&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  body {
    background: #0a0e1a;
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: 'Inter', sans-serif;
  }

  .calc-shell {
    width: 380px;
    background: linear-gradient(160deg, #111827 0%, #0d1120 100%);
    border-radius: 24px;
    border: 1px solid #1e2d4a;
    box-shadow: 0 0 60px rgba(0,200,255,0.07), 0 32px 80px rgba(0,0,0,0.6);
    overflow: hidden;
    user-select: none;
  }

  /* ── Display ── */
  .display {
    padding: 20px 22px 14px;
    background: #080c16;
    border-bottom: 1px solid #1a2540;
    min-height: 120px;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    position: relative;
  }
  .display-mode {
    position: absolute;
    top: 12px; left: 16px;
    font-family: 'Inter', sans-serif;
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: #00c8ff;
    opacity: 0.7;
  }
  .display-history {
    font-family: 'Space Mono', monospace;
    font-size: 13px;
    color: #3d5a8a;
    text-align: right;
    min-height: 20px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    margin-bottom: 4px;
  }
  .display-main {
    font-family: 'Space Mono', monospace;
    font-size: 36px;
    font-weight: 700;
    color: #e8f4ff;
    text-align: right;
    line-height: 1.1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    transition: font-size 0.15s;
  }
  .display-main.small { font-size: 24px; }
  .display-main.xsmall { font-size: 18px; }
  .display-error { color: #ff6b6b !important; }

  /* ── Tab bar ── */
  .tab-bar {
    display: flex;
    background: #0d1120;
    border-bottom: 1px solid #1a2540;
  }
  .tab-btn {
    flex: 1;
    padding: 9px 4px;
    background: none;
    border: none;
    color: #3d5a8a;
    font-family: 'Inter', sans-serif;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.06em;
    cursor: pointer;
    transition: color 0.2s, background 0.2s;
    text-transform: uppercase;
  }
  .tab-btn.active {
    color: #00c8ff;
    background: rgba(0,200,255,0.06);
    border-bottom: 2px solid #00c8ff;
  }
  .tab-btn:hover:not(.active) { color: #7ba8d4; }

  /* ── Button grid ── */
  .btn-grid {
    padding: 12px;
    display: grid;
    gap: 8px;
  }
  .grid-std  { grid-template-columns: repeat(4, 1fr); }
  .grid-sci  { grid-template-columns: repeat(5, 1fr); }
  .grid-mat  { grid-template-columns: repeat(4, 1fr); }
  .grid-stat { grid-template-columns: repeat(4, 1fr); }

  /* ── Keys ── */
  .key {
    position: relative;
    height: 58px;
    border-radius: 12px;
    border: 1px solid transparent;
    background: #131c30;
    color: #c8d8f0;
    font-family: 'Inter', sans-serif;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    flex-direction: column;
    gap: 1px;
    transition: background 0.12s, border-color 0.12s, transform 0.08s;
    overflow: hidden;
  }
  .key:active { transform: scale(0.93); }
  .key .key-sub { font-size: 9px; color: #3d5a8a; font-family: 'Space Mono', monospace; }

  /* Variants */
  .key-num   { background: #161f35; color: #ddeeff; font-size: 18px; font-weight: 700; font-family: 'Space Mono', monospace; }
  .key-op    { background: #0f1e38; color: #5ab0ff; font-size: 16px; }
  .key-fn    { background: #0c1a2e; color: #8ecfff; font-size: 12px; }
  .key-eq    { background: linear-gradient(135deg, #0090d4, #00c8ff); color: #001a28; font-size: 22px; font-weight: 700; border: none; }
  .key-eq:hover { filter: brightness(1.15); }
  .key-clear { background: #1e0a0a; color: #ff6b6b; font-size: 13px; }
  .key-zero  { grid-column: span 2; }
  .key-wide  { grid-column: span 2; }

  .key:hover:not(.key-eq) { background: #1d2d4e; border-color: #1e3560; }
  .key.active-op { border-color: #00c8ff; box-shadow: 0 0 0 1px rgba(0,200,255,0.4); }

  /* Ripple */
  .ripple {
    position: absolute; border-radius: 50%;
    background: rgba(0,200,255,0.25);
    transform: scale(0); animation: ripple-anim 0.35s linear;
    pointer-events: none;
  }
  @keyframes ripple-anim {
    to { transform: scale(4); opacity: 0; }
  }

  /* ── Matrix panel ── */
  .matrix-panel { padding: 10px 12px 12px; }
  .matrix-label { font-size: 11px; color: #3d5a8a; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: 8px; }
  .matrix-size-row { display: flex; gap: 6px; margin-bottom: 10px; }
  .mat-size-btn {
    flex: 1; padding: 6px 0; border-radius: 8px; border: 1px solid #1a2540;
    background: #0f1826; color: #5a8abf; font-size: 12px; cursor: pointer;
    font-family: 'Inter', sans-serif; transition: all 0.15s;
  }
  .mat-size-btn.active { background: #0d2a4a; border-color: #00c8ff; color: #00c8ff; }
  .matrix-inputs { display: grid; gap: 5px; margin-bottom: 8px; }
  .mat-cell {
    width: 100%; padding: 6px; border-radius: 6px;
    border: 1px solid #1a2540; background: #080c16;
    color: #c8d8f0; font-family: 'Space Mono', monospace; font-size: 13px;
    text-align: center; outline: none;
  }
  .mat-cell:focus { border-color: #00c8ff; }
  .mat-ops { display: flex; gap: 6px; flex-wrap: wrap; }
  .mat-op-btn {
    flex: 1; min-width: 70px; padding: 7px 4px; border-radius: 8px;
    border: 1px solid #1a2540; background: #0f1826; color: #8ecfff;
    font-size: 11px; font-weight: 600; cursor: pointer;
    font-family: 'Inter', sans-serif; transition: all 0.15s;
  }
  .mat-op-btn:hover { background: #1d2d4e; border-color: #00c8ff; }
  .mat-result {
    margin-top: 8px; padding: 10px; border-radius: 10px;
    background: #080c16; border: 1px solid #1a2540;
    font-family: 'Space Mono', monospace; font-size: 12px;
    color: #c8d8f0; white-space: pre; overflow-x: auto; line-height: 1.6;
  }

  /* ── Stats panel ── */
  .stat-panel { padding: 10px 12px 12px; }
  .stat-input-row { display: flex; gap: 6px; margin-bottom: 8px; }
  .stat-input {
    flex: 1; padding: 8px 10px; border-radius: 8px;
    border: 1px solid #1a2540; background: #080c16;
    color: #c8d8f0; font-family: 'Space Mono', monospace; font-size: 13px; outline: none;
  }
  .stat-input:focus { border-color: #00c8ff; }
  .stat-add-btn {
    padding: 8px 14px; border-radius: 8px; border: 1px solid #1a2540;
    background: #0f1826; color: #00c8ff; font-size: 13px; cursor: pointer;
    font-family: 'Inter', sans-serif; font-weight: 600; transition: all 0.15s;
  }
  .stat-add-btn:hover { background: #1d2d4e; }
  .stat-data-display {
    font-family: 'Space Mono', monospace; font-size: 11px; color: #3d5a8a;
    background: #080c16; border: 1px solid #1a2540; border-radius: 8px;
    padding: 6px 10px; min-height: 30px; margin-bottom: 8px;
    white-space: nowrap; overflow-x: auto;
  }
  .stat-results { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
  .stat-result-item {
    background: #080c16; border: 1px solid #1a2540; border-radius: 8px;
    padding: 8px 10px;
  }
  .stat-result-label { font-size: 10px; color: #3d5a8a; font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em; }
  .stat-result-val { font-family: 'Space Mono', monospace; font-size: 14px; color: #c8d8f0; margin-top: 2px; }
`;

// ── Matrix utilities ─────────────────────────────────────────
function matDet(m) {
  const n = m.length;
  if (n === 1) return m[0][0];
  if (n === 2) return m[0][0] * m[1][1] - m[0][1] * m[1][0];
  let d = 0;
  for (let c = 0; c < n; c++) {
    const sub = m.slice(1).map((r) => r.filter((_, j) => j !== c));
    d += (c % 2 === 0 ? 1 : -1) * m[0][c] * matDet(sub);
  }
  return d;
}
function matTranspose(m) {
  return m[0].map((_, c) => m.map((r) => r[c]));
}
function matMul(a, b) {
  return a.map((r) =>
    b[0].map((_, c) => r.reduce((s, _, k) => s + r[k] * b[k][c], 0))
  );
}
function matInverse(m) {
  const n = m.length;
  const d = matDet(m);
  if (Math.abs(d) < 1e-10) return null;
  const aug = m.map((r, i) => [
    ...r,
    ...Array(n)
      .fill(0)
      .map((_, j) => (i === j ? 1 : 0)),
  ]);
  for (let c = 0; c < n; c++) {
    let mx = c;
    for (let r = c + 1; r < n; r++)
      if (Math.abs(aug[r][c]) > Math.abs(aug[mx][c])) mx = r;
    [aug[c], aug[mx]] = [aug[mx], aug[c]];
    const piv = aug[c][c];
    for (let j = c; j < 2 * n; j++) aug[c][j] /= piv;
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const f = aug[r][c];
      for (let j = c; j < 2 * n; j++) aug[r][j] -= f * aug[c][j];
    }
  }
  return aug.map((r) => r.slice(n));
}
function fmtNum(x) {
  if (x === undefined || x === null || isNaN(x)) return 'NaN';
  if (!isFinite(x)) return x > 0 ? '∞' : '-∞';
  return parseFloat(x.toPrecision(8)).toString();
}
function fmtMat(m) {
  return m
    .map((r) => '[ ' + r.map((v) => fmtNum(v).padStart(10)).join('  ') + ' ]')
    .join('\n');
}

// ── Stats utilities ──────────────────────────────────────────
function statMean(d) {
  return d.reduce((a, b) => a + b, 0) / d.length;
}
function statMedian(d) {
  const s = [...d].sort((a, b) => a - b),
    n = s.length;
  return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
}
function statVariance(d, pop = true) {
  const m = statMean(d);
  return (
    d.reduce((a, x) => a + (x - m) ** 2, 0) / (pop ? d.length : d.length - 1)
  );
}
function nCr(n, r) {
  if (r < 0 || r > n) return 0;
  if (r === 0 || r === n) return 1;
  r = Math.min(r, n - r);
  let res = 1;
  for (let i = 0; i < r; i++) res = (res * (n - i)) / (i + 1);
  return Math.round(res);
}
function nPr(n, r) {
  if (r < 0 || r > n) return 0;
  let res = 1;
  for (let i = n - r + 1; i <= n; i++) res *= i;
  return res;
}

// ── Main component ───────────────────────────────────────────
function Calculator() {
  const [display, setDisplay] = useState('0');
  const [history, setHistory] = useState('');
  const [operand, setOperand] = useState(null);
  const [operator, setOperator] = useState(null);
  const [waitNext, setWaitNext] = useState(false);
  const [isError, setIsError] = useState(false);
  const [activeOp, setActiveOp] = useState(null);
  const [tab, setTab] = useState('std'); // std | sci | mat | stat
  const [angleMode, setAngleMode] = useState('deg'); // deg | rad
  const [matSize, setMatSize] = useState(2);
  const [matA, setMatA] = useState(
    Array.from({ length: 4 }, () => Array(4).fill(''))
  );
  const [matB, setMatB] = useState(
    Array.from({ length: 4 }, () => Array(4).fill(''))
  );
  const [matResult, setMatResult] = useState('');
  const [statData, setStatData] = useState([]);
  const [statInput, setStatInput] = useState('');

  const toRad = (v) => (angleMode === 'deg' ? (v * Math.PI) / 180 : v);
  const fromRad = (v) => (angleMode === 'deg' ? (v * 180) / Math.PI : v);

  const clearAll = () => {
    setDisplay('0');
    setHistory('');
    setOperand(null);
    setOperator(null);
    setWaitNext(false);
    setIsError(false);
    setActiveOp(null);
  };

  const pushRipple = (e) => {
    const btn = e.currentTarget;
    const r = document.createElement('span');
    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 2;
    r.className = 'ripple';
    r.style.cssText = `width:${size}px;height:${size}px;left:${
      e.clientX - rect.left - size / 2
    }px;top:${e.clientY - rect.top - size / 2}px`;
    btn.appendChild(r);
    setTimeout(() => r.remove(), 400);
  };

  const inputDigit = (d) => {
    if (isError) {
      setDisplay(d);
      setIsError(false);
      return;
    }
    if (waitNext) {
      setDisplay(d);
      setWaitNext(false);
      return;
    }
    setDisplay((prev) =>
      prev === '0' ? d : prev.length < 15 ? prev + d : prev
    );
  };

  const inputDot = () => {
    if (waitNext) {
      setDisplay('0.');
      setWaitNext(false);
      return;
    }
    if (!display.includes('.')) setDisplay((prev) => prev + '.');
  };

  const toggleSign = () =>
    setDisplay((prev) => (prev.startsWith('-') ? prev.slice(1) : '-' + prev));

  const percent = () => setDisplay((prev) => String(parseFloat(prev) / 100));

  const handleOp = (op) => {
    const cur = parseFloat(display);
    if (operand !== null && !waitNext) {
      const res = compute(operand, cur, operator);
      setDisplay(String(fmtNum(res)));
      setHistory(`${fmtNum(res)} ${op}`);
      setOperand(res);
    } else {
      setOperand(cur);
      setHistory(`${display} ${op}`);
    }
    setOperator(op);
    setWaitNext(true);
    setActiveOp(op);
  };

  const compute = (a, b, op) => {
    switch (op) {
      case '+':
        return a + b;
      case '−':
        return a - b;
      case '×':
        return a * b;
      case '÷':
        return b === 0 ? Infinity : a / b;
      case 'xʸ':
        return Math.pow(a, b);
      case 'ʸ√x':
        return Math.pow(b, 1 / a);
      case 'EE':
        return a * Math.pow(10, b);
      default:
        return b;
    }
  };

  const equals = () => {
    if (operand === null || operator === null) return;
    const cur = parseFloat(display);
    const res = compute(operand, cur, operator);
    setHistory(`${operand} ${operator} ${cur} =`);
    const resStr = isFinite(res) ? fmtNum(res) : res > 0 ? '∞' : '-∞';
    setDisplay(resStr);
    if (!isFinite(res)) setIsError(true);
    setOperand(null);
    setOperator(null);
    setWaitNext(true);
    setActiveOp(null);
  };

  const applyFn = (fn) => {
    const x = parseFloat(display);
    let res;
    try {
      switch (fn) {
        case 'sin':
          res = Math.sin(toRad(x));
          break;
        case 'cos':
          res = Math.cos(toRad(x));
          break;
        case 'tan':
          res = Math.tan(toRad(x));
          break;
        case 'asin':
          res = fromRad(Math.asin(x));
          break;
        case 'acos':
          res = fromRad(Math.acos(x));
          break;
        case 'atan':
          res = fromRad(Math.atan(x));
          break;
        case 'sinh':
          res = Math.sinh(x);
          break;
        case 'cosh':
          res = Math.cosh(x);
          break;
        case 'tanh':
          res = Math.tanh(x);
          break;
        case 'asinh':
          res = Math.asinh(x);
          break;
        case 'acosh':
          res = Math.acosh(x);
          break;
        case 'atanh':
          res = Math.atanh(x);
          break;
        case 'log':
          res = Math.log10(x);
          break;
        case 'ln':
          res = Math.log(x);
          break;
        case 'log2':
          res = Math.log2(x);
          break;
        case '√':
          res = Math.sqrt(x);
          break;
        case '∛':
          res = Math.cbrt(x);
          break;
        case 'x²':
          res = x * x;
          break;
        case 'x³':
          res = x * x * x;
          break;
        case '1/x':
          res = 1 / x;
          break;
        case 'x!':
          if (x < 0 || !Number.isInteger(x)) {
            res = NaN;
          } else {
            res = 1;
            for (let i = 2; i <= x; i++) res *= i;
          }
          break;
        case 'eˣ':
          res = Math.exp(x);
          break;
        case '10ˣ':
          res = Math.pow(10, x);
          break;
        case '2ˣ':
          res = Math.pow(2, x);
          break;
        case 'π':
          res = Math.PI;
          break;
        case 'e':
          res = Math.E;
          break;
        case 'rand':
          res = Math.random();
          break;
        case 'abs':
          res = Math.abs(x);
          break;
        case 'ceil':
          res = Math.ceil(x);
          break;
        case 'floor':
          res = Math.floor(x);
          break;
        default:
          res = x;
      }
    } catch {
      res = NaN;
    }
    if (isNaN(res) || !isFinite(res)) {
      setDisplay('Error');
      setIsError(true);
    } else {
      setHistory(`${fn}(${display})`);
      setDisplay(fmtNum(res));
      setWaitNext(true);
    }
  };

  // ── Keyboard ──
  useEffect(() => {
    const h = (e) => {
      if (tab !== 'std' && tab !== 'sci') return;
      const k = e.key;
      if ('0123456789'.includes(k)) inputDigit(k);
      else if (k === '.') inputDot();
      else if (k === '+') handleOp('+');
      else if (k === '-') handleOp('−');
      else if (k === '*') handleOp('×');
      else if (k === '/') {
        e.preventDefault();
        handleOp('÷');
      } else if (k === 'Enter' || k === '=') equals();
      else if (k === 'Escape') clearAll();
      else if (k === 'Backspace')
        setDisplay((prev) => (prev.length > 1 ? prev.slice(0, -1) : '0'));
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  });

  // ── Button factories ─────────────────────────────────────────
  const K = ({ label, sub, cls = '', onClick, span }) => (
    <button
      className={`key ${cls} ${span ? 'key-wide' : ''} ${
        activeOp === label ? 'active-op' : ''
      }`}
      style={span ? { gridColumn: `span ${span}` } : {}}
      onClick={(e) => {
        pushRipple(e);
        onClick && onClick();
      }}
    >
      {label}
      {sub && <span className="key-sub">{sub}</span>}
    </button>
  );

  // ── Matrix panel ─────────────────────────────────────────────
  const getMatrix = (data) =>
    Array.from({ length: matSize }, (_, r) =>
      Array.from({ length: matSize }, (_, c) => {
        const v = parseFloat(data[r][c]);
        return isNaN(v) ? 0 : v;
      })
    );

  const doMatOp = (op) => {
    try {
      const A = getMatrix(matA),
        B = getMatrix(matB);
      let res;
      if (op === 'A+B') res = A.map((r, i) => r.map((v, j) => v + B[i][j]));
      else if (op === 'A-B')
        res = A.map((r, i) => r.map((v, j) => v - B[i][j]));
      else if (op === 'A×B') res = matMul(A, B);
      else if (op === 'Aᵀ') res = matTranspose(A);
      else if (op === 'det(A)') {
        setMatResult(`det(A) = ${fmtNum(matDet(A))}`);
        return;
      } else if (op === 'A⁻¹') {
        const inv = matInverse(A);
        res = inv || null;
        if (!res) {
          setMatResult('Singular — no inverse');
          return;
        }
      }
      setMatResult(fmtMat(res));
    } catch (err) {
      setMatResult('Error: ' + err.message);
    }
  };

  // ── Render ───────────────────────────────────────────────────
  const displayLen = display.length;
  const displayCls =
    displayLen > 14
      ? 'display-main xsmall'
      : displayLen > 10
      ? 'display-main small'
      : 'display-main';

  return (
    <>
      <style>{STYLES}</style>
      <div className="calc-shell">
        {/* Display */}
        <div className="display">
          <div className="display-mode">
            {tab === 'sci'
              ? `Scientific · ${angleMode.toUpperCase()}`
              : tab === 'mat'
              ? 'Matrix'
              : tab === 'stat'
              ? 'Statistics'
              : 'Standard'}
          </div>
          <div className="display-history">{history}</div>
          <div className={`${displayCls}${isError ? ' display-error' : ''}`}>
            {display}
          </div>
        </div>

        {/* Tab bar */}
        <div className="tab-bar">
          {['std', 'sci', 'mat', 'stat'].map((t) => (
            <button
              key={t}
              className={`tab-btn${tab === t ? ' active' : ''}`}
              onClick={() => setTab(t)}
            >
              {t === 'std'
                ? 'Basic'
                : t === 'sci'
                ? 'Scientific'
                : t === 'mat'
                ? 'Matrix'
                : 'Stats'}
            </button>
          ))}
        </div>

        {/* ── STANDARD ── */}
        {tab === 'std' && (
          <div className="btn-grid grid-std">
            <K label="AC" cls="key-clear" onClick={clearAll} />
            <K label="+/−" cls="key-fn" onClick={toggleSign} />
            <K label="%" cls="key-fn" onClick={percent} />
            <K label="÷" cls="key-op" onClick={() => handleOp('÷')} />
            {['7', '8', '9'].map((d) => (
              <K
                key={d}
                label={d}
                cls="key-num"
                onClick={() => inputDigit(d)}
              />
            ))}
            <K label="×" cls="key-op" onClick={() => handleOp('×')} />
            {['4', '5', '6'].map((d) => (
              <K
                key={d}
                label={d}
                cls="key-num"
                onClick={() => inputDigit(d)}
              />
            ))}
            <K label="−" cls="key-op" onClick={() => handleOp('−')} />
            {['1', '2', '3'].map((d) => (
              <K
                key={d}
                label={d}
                cls="key-num"
                onClick={() => inputDigit(d)}
              />
            ))}
            <K label="+" cls="key-op" onClick={() => handleOp('+')} />
            <K
              label="0"
              cls="key-num"
              span={2}
              onClick={() => inputDigit('0')}
            />
            <K label="." cls="key-num" onClick={inputDot} />
            <K label="=" cls="key-eq" onClick={equals} />
          </div>
        )}

        {/* ── SCIENTIFIC ── */}
        {tab === 'sci' && (
          <div className="btn-grid grid-sci">
            {/* Row 0: angle + clear */}
            <K
              label={angleMode === 'deg' ? 'DEG' : 'RAD'}
              cls="key-fn"
              onClick={() => setAngleMode((m) => (m === 'deg' ? 'rad' : 'deg'))}
            />
            <K label="AC" cls="key-clear" onClick={clearAll} />
            <K label="+/−" cls="key-fn" onClick={toggleSign} />
            <K label="%" cls="key-fn" onClick={percent} />
            <K label="÷" cls="key-op" onClick={() => handleOp('÷')} />
            {/* Trig */}
            <K label="sin" cls="key-fn" onClick={() => applyFn('sin')} />
            <K label="cos" cls="key-fn" onClick={() => applyFn('cos')} />
            <K label="tan" cls="key-fn" onClick={() => applyFn('tan')} />
            <K label="7" cls="key-num" onClick={() => inputDigit('7')} />
            <K label="×" cls="key-op" onClick={() => handleOp('×')} />
            <K label="sin⁻¹" cls="key-fn" onClick={() => applyFn('asin')} />
            <K label="cos⁻¹" cls="key-fn" onClick={() => applyFn('acos')} />
            <K label="tan⁻¹" cls="key-fn" onClick={() => applyFn('atan')} />
            <K label="8" cls="key-num" onClick={() => inputDigit('8')} />
            <K label="−" cls="key-op" onClick={() => handleOp('−')} />
            {/* Hyp */}
            <K label="sinh" cls="key-fn" onClick={() => applyFn('sinh')} />
            <K label="cosh" cls="key-fn" onClick={() => applyFn('cosh')} />
            <K label="tanh" cls="key-fn" onClick={() => applyFn('tanh')} />
            <K label="9" cls="key-num" onClick={() => inputDigit('9')} />
            <K label="+" cls="key-op" onClick={() => handleOp('+')} />
            {/* Log / power */}
            <K
              label="log"
              sub="base 10"
              cls="key-fn"
              onClick={() => applyFn('log')}
            />
            <K label="ln" cls="key-fn" onClick={() => applyFn('ln')} />
            <K label="√" cls="key-fn" onClick={() => applyFn('√')} />
            <K label="x²" cls="key-fn" onClick={() => applyFn('x²')} />
            <K label="xʸ" cls="key-op" onClick={() => handleOp('xʸ')} />
            {/* Exp / const */}
            <K label="eˣ" cls="key-fn" onClick={() => applyFn('eˣ')} />
            <K label="10ˣ" cls="key-fn" onClick={() => applyFn('10ˣ')} />
            <K label="x!" cls="key-fn" onClick={() => applyFn('x!')} />
            <K label="1/x" cls="key-fn" onClick={() => applyFn('1/x')} />
            <K label="EE" cls="key-op" onClick={() => handleOp('EE')} />
            {/* Bottom */}
            <K label="π" cls="key-fn" onClick={() => applyFn('π')} />
            <K label="e" cls="key-fn" onClick={() => applyFn('e')} />
            <K label="0" cls="key-num" onClick={() => inputDigit('0')} />
            <K label="." cls="key-num" onClick={inputDot} />
            <K label="=" cls="key-eq" onClick={equals} />
            {/* Extra row */}
            <K label="abs" cls="key-fn" onClick={() => applyFn('abs')} />
            <K label="∛" cls="key-fn" onClick={() => applyFn('∛')} />
            <K label="x³" cls="key-fn" onClick={() => applyFn('x³')} />
            <K label="1" cls="key-num" onClick={() => inputDigit('1')} />
            <K label="2" cls="key-num" onClick={() => inputDigit('2')} />
            <K label="Rnd" cls="key-fn" onClick={() => applyFn('rand')} />
            <K label="⌈x⌉" cls="key-fn" onClick={() => applyFn('ceil')} />
            <K label="⌊x⌋" cls="key-fn" onClick={() => applyFn('floor')} />
            <K label="3" cls="key-num" onClick={() => inputDigit('3')} />
            <K label="4" cls="key-num" onClick={() => inputDigit('4')} />
          </div>
        )}

        {/* ── MATRIX ── */}
        {tab === 'mat' && (
          <div className="matrix-panel">
            <div className="matrix-label">Matrix Size</div>
            <div className="matrix-size-row">
              {[2, 3, 4].map((s) => (
                <button
                  key={s}
                  className={`mat-size-btn${matSize === s ? ' active' : ''}`}
                  onClick={() => setMatSize(s)}
                >
                  {s}×{s}
                </button>
              ))}
            </div>
            {/* Matrix A */}
            <div className="matrix-label">Matrix A</div>
            <div
              className="matrix-inputs"
              style={{ gridTemplateColumns: `repeat(${matSize},1fr)` }}
            >
              {Array.from({ length: matSize }, (_, r) =>
                Array.from({ length: matSize }, (_, c) => (
                  <input
                    key={`a${r}${c}`}
                    className="mat-cell"
                    value={matA[r][c]}
                    onChange={(e) => {
                      const nxt = matA.map((row) => [...row]);
                      nxt[r][c] = e.target.value;
                      setMatA(nxt);
                    }}
                    placeholder="0"
                  />
                ))
              )}
            </div>
            {/* Matrix B */}
            <div className="matrix-label" style={{ marginTop: 8 }}>
              Matrix B
            </div>
            <div
              className="matrix-inputs"
              style={{ gridTemplateColumns: `repeat(${matSize},1fr)` }}
            >
              {Array.from({ length: matSize }, (_, r) =>
                Array.from({ length: matSize }, (_, c) => (
                  <input
                    key={`b${r}${c}`}
                    className="mat-cell"
                    value={matB[r][c]}
                    onChange={(e) => {
                      const nxt = matB.map((row) => [...row]);
                      nxt[r][c] = e.target.value;
                      setMatB(nxt);
                    }}
                    placeholder="0"
                  />
                ))
              )}
            </div>
            <div className="mat-ops" style={{ marginTop: 10 }}>
              {['A+B', 'A-B', 'A×B', 'Aᵀ', 'det(A)', 'A⁻¹'].map((op) => (
                <button
                  key={op}
                  className="mat-op-btn"
                  onClick={() => doMatOp(op)}
                >
                  {op}
                </button>
              ))}
            </div>
            {matResult && <div className="mat-result">{matResult}</div>}
          </div>
        )}

        {/* ── STATISTICS ── */}
        {tab === 'stat' && (
          <div className="stat-panel">
            <div className="matrix-label">Enter Values</div>
            <div className="stat-input-row">
              <input
                className="stat-input"
                value={statInput}
                placeholder="Enter a number…"
                onChange={(e) => setStatInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    const v = parseFloat(statInput);
                    if (!isNaN(v)) {
                      setStatData((d) => [...d, v]);
                      setStatInput('');
                    }
                  }
                }}
              />
              <button
                className="stat-add-btn"
                onClick={() => {
                  const v = parseFloat(statInput);
                  if (!isNaN(v)) {
                    setStatData((d) => [...d, v]);
                    setStatInput('');
                  }
                }}
              >
                Add
              </button>
              <button
                className="stat-add-btn"
                style={{ color: '#ff6b6b' }}
                onClick={() => setStatData([])}
              >
                Clear
              </button>
            </div>
            <div className="stat-data-display">
              {statData.length === 0
                ? 'No data yet'
                : `[${statData.join(', ')}]`}
            </div>
            {/* nPr / nCr calculator */}
            <div className="matrix-label" style={{ marginTop: 8 }}>
              Permutations & Combinations
            </div>
            <PermComb display={display} />
            {/* Stats results */}
            {statData.length > 0 && (
              <>
                <div className="matrix-label" style={{ marginTop: 10 }}>
                  Results ({statData.length} values)
                </div>
                <div className="stat-results">
                  {[
                    ['Sum', statData.reduce((a, b) => a + b, 0)],
                    ['Mean', statMean(statData)],
                    ['Median', statMedian(statData)],
                    ['Min', Math.min(...statData)],
                    ['Max', Math.max(...statData)],
                    ['Range', Math.max(...statData) - Math.min(...statData)],
                    ['Var (pop)', statVariance(statData, true)],
                    ['σ (pop)', Math.sqrt(statVariance(statData, true))],
                    ...(statData.length > 1
                      ? [
                          ['Var (smpl)', statVariance(statData, false)],
                          [
                            's (smpl)',
                            Math.sqrt(statVariance(statData, false)),
                          ],
                        ]
                      : []),
                  ].map(([label, val]) => (
                    <div key={label} className="stat-result-item">
                      <div className="stat-result-label">{label}</div>
                      <div className="stat-result-val">{fmtNum(val)}</div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </>
  );
}

function PermComb({ display }) {
  const [n, setN] = useState('');
  const [r, setR] = useState('');
  const [res, setRes] = useState(null);
  const inp = { className: 'stat-input', style: { flex: 1 } };
  return (
    <div style={{ marginBottom: 8 }}>
      <div style={{ display: 'flex', gap: 6, marginBottom: 6 }}>
        <input
          {...inp}
          placeholder="n"
          value={n}
          onChange={(e) => setN(e.target.value)}
        />
        <input
          {...inp}
          placeholder="r"
          value={r}
          onChange={(e) => setR(e.target.value)}
        />
        <button
          className="stat-add-btn"
          onClick={() => {
            const nv = parseInt(n),
              rv = parseInt(r);
            if (!isNaN(nv) && !isNaN(rv))
              setRes({ p: nPr(nv, rv), c: nCr(nv, rv) });
          }}
        >
          Calc
        </button>
      </div>
      {res && (
        <div style={{ display: 'flex', gap: 6 }}>
          <div className="stat-result-item" style={{ flex: 1 }}>
            <div className="stat-result-label">P(n,r)</div>
            <div className="stat-result-val">{res.p}</div>
          </div>
          <div className="stat-result-item" style={{ flex: 1 }}>
            <div className="stat-result-label">C(n,r)</div>
            <div className="stat-result-val">{res.c}</div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return <Calculator />;
}
