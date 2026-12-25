import { useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";

interface MathsQuadraticLabProps {
  onAskTutor: (prompt: string) => void;
  onStartQuiz: () => void;
}

const PRESETS = [
  { label: "Two Roots", a: 1, b: -2, c: -3 },
  { label: "Repeated Root", a: 1, b: -4, c: 4 },
  { label: "No Real Roots", a: 1, b: 0, c: 2 },
  { label: "Opens Down", a: -1, b: 2, c: 3 },
];

export default function MathsQuadraticLab({
  onAskTutor,
  onStartQuiz,
}: MathsQuadraticLabProps) {
  const [a, setA] = useState(1);
  const [b, setB] = useState(-2);
  const [c, setC] = useState(-3);

  const safeA = Math.abs(a) < 0.05 ? (a >= 0 ? 0.1 : -0.1) : a;

  const math = useMemo(() => {
    const disc = b * b - 4 * safeA * c;
    const vx = -b / (2 * safeA);
    const vy = safeA * vx * vx + b * vx + c;

    let roots: number[] = [];
    let nature = "Two distinct real roots";
    if (disc > 0.001) {
      const s = Math.sqrt(disc);
      const r1 = (-b - s) / (2 * safeA);
      const r2 = (-b + s) / (2 * safeA);
      roots = [Math.min(r1, r2), Math.max(r1, r2)];
      nature = "Two distinct real roots";
    } else if (Math.abs(disc) <= 0.001) {
      roots = [-b / (2 * safeA)];
      nature = "One repeated real root";
    } else {
      nature = "No real roots (complex pair)";
    }

    return { disc, vx, vy, roots, nature };
  }, [safeA, b, c]);

  // SVG Coordinate setup: x in [-8, 8], y in [-8, 8]
  const width = 640;
  const height = 420;
  const pad = 36;
  const xMin = -8;
  const xMax = 8;
  const yMin = -6;
  const yMax = 6;

  const toX = (x: number) => pad + ((x - xMin) / (xMax - xMin)) * (width - pad * 2);
  const toY = (y: number) =>
    height - pad - ((y - yMin) / (yMax - yMin)) * (height - pad * 2);

  const curvePath = useMemo(() => {
    const parts: string[] = [];
    const steps = 160;
    for (let i = 0; i <= steps; i++) {
      const x = xMin + (i / steps) * (xMax - xMin);
      const y = safeA * x * x + b * x + c;
      const sx = toX(x);
      const sy = toY(Math.max(yMin - 3, Math.min(yMax + 3, y)));
      parts.push(`${i === 0 ? "M" : "L"} ${sx.toFixed(1)} ${sy.toFixed(1)}`);
    }
    return parts.join(" ");
  }, [safeA, b, c]);

  const formatNum = (n: number) => {
    const rounded = Math.round(n * 100) / 100;
    return Object.is(rounded, -0) ? "0" : rounded.toString();
  };

  const equationString = (() => {
    const aPart = safeA === 1 ? "x²" : safeA === -1 ? "−x²" : `${formatNum(safeA)}x²`;
    const bPart =
      Math.abs(b) < 0.01
        ? ""
        : ` ${b > 0 ? "+" : "−"} ${Math.abs(b) === 1 ? "" : formatNum(Math.abs(b))}x`;
    const cPart =
      Math.abs(c) < 0.01 ? "" : ` ${c > 0 ? "+" : "−"} ${formatNum(Math.abs(c))}`;
    return `y = ${aPart}${bPart}${cPart}`;
  })();

  const handleReset = () => {
    setA(1);
    setB(-2);
    setC(-3);
  };

  const xTicks = [-6, -4, -2, 2, 4, 6];
  const yTicks = [-4, -2, 2, 4];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Left Interactive Stage */}
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <p className="text-xs text-slate-500">Live Graph · Quadratic Function</p>
            <h3 className="font-mono text-lg font-semibold text-slate-900 tabular-nums mt-0.5">
              {equationString}
            </h3>
          </div>
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
            <span className="inline-block w-2.5 h-0.5 bg-[#0B57D0]" />
            <span>Parabola</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="inline-block w-2 h-2 rounded-full bg-[#B91C1C]" />
            <span>Roots</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="inline-block w-2 h-2 rounded-full bg-[#047857]" />
            <span>Vertex</span>
          </div>
        </div>

        <div className="drafting-grid border border-slate-200 rounded-lg overflow-hidden">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-auto block"
            role="img"
            aria-label={`Quadratic graph of ${equationString}`}
          >
            {/* Axis Gridlines */}
            {[-6, -4, -2, 0, 2, 4, 6].map((tx) => (
              <line
                key={`gx-${tx}`}
                x1={toX(tx)}
                y1={pad}
                x2={toX(tx)}
                y2={height - pad}
                stroke={tx === 0 ? "#334155" : "#E2E8F0"}
                strokeWidth={tx === 0 ? 1.5 : 1}
              />
            ))}
            {[-4, -2, 0, 2, 4].map((ty) => (
              <line
                key={`gy-${ty}`}
                x1={pad}
                y1={toY(ty)}
                x2={width - pad}
                y2={toY(ty)}
                stroke={ty === 0 ? "#334155" : "#E2E8F0"}
                strokeWidth={ty === 0 ? 1.5 : 1}
              />
            ))}

            {/* Axis Labels */}
            {xTicks.map((tx) => (
              <text
                key={`lx-${tx}`}
                x={toX(tx)}
                y={toY(0) + 16}
                textAnchor="middle"
                fontSize="11"
                fill="#64748B"
                className="font-mono tabular-nums"
              >
                {tx}
              </text>
            ))}
            {yTicks.map((ty) => (
              <text
                key={`ly-${ty}`}
                x={toX(0) - 10}
                y={toY(ty) + 4}
                textAnchor="end"
                fontSize="11"
                fill="#64748B"
                className="font-mono tabular-nums"
              >
                {ty}
              </text>
            ))}

            <text x={width - pad + 10} y={toY(0) + 4} fontSize="12" fill="#334155" className="font-mono">
              x
            </text>
            <text x={toX(0) + 8} y={pad - 8} fontSize="12" fill="#334155" className="font-mono">
              y
            </text>

            {/* Axis of symmetry dashed line */}
            {math.vx >= xMin && math.vx <= xMax && (
              <line
                x1={toX(math.vx)}
                y1={pad}
                x2={toX(math.vx)}
                y2={height - pad}
                stroke="#047857"
                strokeWidth="1.25"
                strokeDasharray="5 5"
                opacity="0.65"
              />
            )}

            {/* Clip path for clean parabola rendering */}
            <defs>
              <clipPath id="quad-clip">
                <rect x={pad} y={pad} width={width - pad * 2} height={height - pad * 2} />
              </clipPath>
            </defs>

            {/* Parabola Curve */}
            <path
              d={curvePath}
              fill="none"
              stroke="#0B57D0"
              strokeWidth="2.75"
              clipPath="url(#quad-clip)"
              strokeLinecap="round"
            />

            {/* Y-intercept marker */}
            {c >= yMin && c <= yMax && (
              <circle cx={toX(0)} cy={toY(c)} r="4" fill="#64748B" stroke="#FFFFFF" strokeWidth="1.5" />
            )}

            {/* Vertex marker */}
            {math.vx >= xMin && math.vx <= xMax && math.vy >= yMin && math.vy <= yMax && (
              <g>
                <circle
                  cx={toX(math.vx)}
                  cy={toY(math.vy)}
                  r="6"
                  fill="#047857"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                />
                <text
                  x={toX(math.vx) + 10}
                  y={toY(math.vy) + (safeA > 0 ? 18 : -10)}
                  fontSize="11"
                  fill="#047857"
                  fontWeight="600"
                  className="font-mono tabular-nums"
                >
                  V({formatNum(math.vx)}, {formatNum(math.vy)})
                </text>
              </g>
            )}

            {/* Real Roots markers */}
            {math.roots.map((r, idx) =>
              r >= xMin && r <= xMax ? (
                <g key={idx}>
                  <circle
                    cx={toX(r)}
                    cy={toY(0)}
                    r="6"
                    fill="#B91C1C"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                  <text
                    x={toX(r)}
                    y={toY(0) - 12}
                    textAnchor="middle"
                    fontSize="11"
                    fill="#B91C1C"
                    fontWeight="600"
                    className="font-mono tabular-nums"
                  >
                    x={formatNum(r)}
                  </text>
                </g>
              ) : null
            )}
          </svg>
        </div>

        {/* Bottom quick readouts separated by hairlines */}
        <div className="grid grid-cols-3 gap-4 pt-4 mt-4 border-t border-slate-200">
          <div>
            <p className="text-xs text-slate-500">Discriminant (Δ)</p>
            <p className="font-mono text-base font-semibold text-slate-900 tabular-nums mt-0.5">
              {formatNum(math.disc)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Vertex (h, k)</p>
            <p className="font-mono text-base font-semibold text-slate-900 tabular-nums mt-0.5">
              ({formatNum(math.vx)}, {formatNum(math.vy)})
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Real Roots</p>
            <p className="font-mono text-base font-semibold text-slate-900 tabular-nums mt-0.5 truncate">
              {math.roots.length === 0
                ? "None"
                : math.roots.map((r) => formatNum(r)).join(", ")}
            </p>
          </div>
        </div>
      </div>

      {/* Right Control & Concept Deck */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-6">
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h4 className="text-base font-semibold text-slate-900">Coefficient Controls</h4>
              <p className="text-xs text-slate-500 mt-0.5">Adjust shape, tilt, and vertical shift</p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          {/* Preset Buttons */}
          <div className="grid grid-cols-2 gap-2">
            {PRESETS.map((p) => {
              const active = a === p.a && b === p.b && c === p.c;
              return (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setA(p.a);
                    setB(p.b);
                    setC(p.c);
                  }}
                  className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors text-left whitespace-nowrap cursor-pointer ${
                    active
                      ? "bg-[#EFF6FF] border-[#0B57D0] text-[#0B57D0]"
                      : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>

          {/* Sliders */}
          <div className="space-y-4 pt-1">
            <div>
              <div className="flex items-center justify-between text-sm mb-1.5">
                <label htmlFor="quad-a" className="font-medium text-slate-700">
                  Leading coefficient (a)
                </label>
                <span className="font-mono font-semibold text-[#0B57D0] tabular-nums">
                  {formatNum(safeA)}
                </span>
              </div>
              <input
                id="quad-a"
                type="range"
                min="-3"
                max="3"
                step="0.5"
                value={a}
                onChange={(e) => setA(Number(e.target.value))}
                className="lab-slider"
                style={{ "--slider-accent": "#0B57D0" } as React.CSSProperties}
              />
              <div className="flex justify-between text-[11px] text-slate-400 font-mono mt-1">
                <span>−3 (down)</span>
                <span>+3 (up)</span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-sm mb-1.5">
                <label htmlFor="quad-b" className="font-medium text-slate-700">
                  Linear coefficient (b)
                </label>
                <span className="font-mono font-semibold text-[#0B57D0] tabular-nums">
                  {formatNum(b)}
                </span>
              </div>
              <input
                id="quad-b"
                type="range"
                min="-6"
                max="6"
                step="1"
                value={b}
                onChange={(e) => setB(Number(e.target.value))}
                className="lab-slider"
                style={{ "--slider-accent": "#0B57D0" } as React.CSSProperties}
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-sm mb-1.5">
                <label htmlFor="quad-c" className="font-medium text-slate-700">
                  y-intercept (c)
                </label>
                <span className="font-mono font-semibold text-[#0B57D0] tabular-nums">
                  {formatNum(c)}
                </span>
              </div>
              <input
                id="quad-c"
                type="range"
                min="-5"
                max="5"
                step="1"
                value={c}
                onChange={(e) => setC(Number(e.target.value))}
                className="lab-slider"
                style={{ "--slider-accent": "#0B57D0" } as React.CSSProperties}
              />
            </div>
          </div>

          {/* Live Step Interpretation */}
          <div className="pt-4 border-t border-slate-200 space-y-2">
            <p className="text-xs font-medium text-slate-500">Live Analysis</p>
            <p className="text-sm font-semibold text-slate-900">
              {math.nature} · Opens {safeA > 0 ? "upward (minimum)" : "downward (maximum)"}
            </p>
            <p className="font-mono text-xs text-slate-600 tabular-nums leading-relaxed">
              Δ = ({formatNum(b)})² − 4({formatNum(safeA)})({formatNum(c)}) = {formatNum(math.disc)}
              <br />
              Axis of symmetry: x = −b ÷ 2a = {formatNum(math.vx)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-slate-200">
          <button
            type="button"
            onClick={() =>
              onAskTutor(
                `Solve ${equationString.replace("y = ", "")} = 0 step by step using the quadratic formula, and explain its vertex (${formatNum(math.vx)}, ${formatNum(math.vy)}).`
              )
            }
            className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-[#0B57D0] rounded-lg hover:bg-[#0842A0] transition-colors whitespace-nowrap cursor-pointer"
          >
            Solve in Tutor
          </button>
          <button
            type="button"
            onClick={onStartQuiz}
            className="px-4 py-2.5 text-sm font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
          >
            Practice Quiz
          </button>
        </div>
      </div>
    </div>
  );
}
