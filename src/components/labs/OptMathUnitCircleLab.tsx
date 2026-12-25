import { useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";

interface OptMathUnitCircleLabProps {
  onAskTutor: (prompt: string) => void;
  onStartQuiz: () => void;
}

const SPECIAL_ANGLES = [0, 30, 45, 60, 90, 120, 150, 180, 225, 270, 315, 360];

const EXACT_VALUES: Record<number, { sin: string; cos: string; rad: string }> = {
  0: { sin: "0", cos: "1", rad: "0" },
  30: { sin: "1/2", cos: "√3/2", rad: "π/6" },
  45: { sin: "√2/2", cos: "√2/2", rad: "π/4" },
  60: { sin: "√3/2", cos: "1/2", rad: "π/3" },
  90: { sin: "1", cos: "0", rad: "π/2" },
  120: { sin: "√3/2", cos: "−1/2", rad: "2π/3" },
  150: { sin: "1/2", cos: "−√3/2", rad: "5π/6" },
  180: { sin: "0", cos: "−1", rad: "π" },
  225: { sin: "−√2/2", cos: "−√2/2", rad: "5π/4" },
  270: { sin: "−1", cos: "0", rad: "3π/2" },
  315: { sin: "−√2/2", cos: "√2/2", rad: "7π/4" },
  360: { sin: "0", cos: "1", rad: "2π" },
};

export default function OptMathUnitCircleLab({
  onAskTutor,
  onStartQuiz,
}: OptMathUnitCircleLabProps) {
  const [angleDeg, setAngleDeg] = useState(45);

  const trig = useMemo(() => {
    const rad = (angleDeg * Math.PI) / 180;
    const sin = Math.sin(rad);
    const cos = Math.cos(rad);
    const tan = Math.abs(cos) < 0.001 ? null : sin / cos;
    const quadrant =
      angleDeg === 0 || angleDeg === 90 || angleDeg === 180 || angleDeg === 270 || angleDeg === 360
        ? "On Axis"
        : angleDeg < 90
        ? "Quadrant I (All +)"
        : angleDeg < 180
        ? "Quadrant II (Sin +)"
        : angleDeg < 270
        ? "Quadrant III (Tan +)"
        : "Quadrant IV (Cos +)";
    const exact = EXACT_VALUES[angleDeg];
    return { rad, sin, cos, tan, quadrant, exact };
  }, [angleDeg]);

  // Unit circle coordinates
  const cx = 140;
  const cy = 155;
  const r = 98;
  const px = cx + r * trig.cos;
  const py = cy - r * trig.sin;

  // Wave graph coordinates
  const wx0 = 295;
  const wWidth = 315;
  const wy0 = 155;
  const wAmp = 76;

  const { sinPath, cosPath } = useMemo(() => {
    const sPts: string[] = [];
    const cPts: string[] = [];
    for (let d = 0; d <= 360; d += 4) {
      const x = wx0 + (d / 360) * wWidth;
      const rr = (d * Math.PI) / 180;
      const sy = wy0 - Math.sin(rr) * wAmp;
      const cyWave = wy0 - Math.cos(rr) * wAmp;
      sPts.push(`${d === 0 ? "M" : "L"} ${x.toFixed(1)} ${sy.toFixed(1)}`);
      cPts.push(`${d === 0 ? "M" : "L"} ${x.toFixed(1)} ${cyWave.toFixed(1)}`);
    }
    return { sinPath: sPts.join(" "), cosPath: cPts.join(" ") };
  }, []);

  const markerX = wx0 + (angleDeg / 360) * wWidth;
  const markerSinY = wy0 - trig.sin * wAmp;
  const markerCosY = wy0 - trig.cos * wAmp;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Left Interactive Stage: Unit Circle + Synchronized Waves */}
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <p className="text-xs text-slate-500">Live Trigonometry · Unit Circle &amp; Waves</p>
            <h3 className="font-mono text-lg font-semibold text-slate-900 tabular-nums mt-0.5">
              θ = {angleDeg}° ({trig.exact ? `${trig.exact.rad} rad` : `${trig.rad.toFixed(2)} rad`})
            </h3>
          </div>
          <span className="text-xs font-semibold text-[#4338CA]">{trig.quadrant}</span>
        </div>

        <div className="drafting-grid border border-slate-200 rounded-lg overflow-hidden p-1">
          <svg
            viewBox="0 0 640 310"
            className="w-full h-auto block"
            role="img"
            aria-label={`Unit circle and sine/cosine waves at ${angleDeg} degrees`}
          >
            {/* Unit Circle Axes */}
            <line x1={cx - 120} y1={cy} x2={cx + 120} y2={cy} stroke="#94A3B8" strokeWidth="1.25" />
            <line x1={cx} y1={cy - 120} x2={cx} y2={cy + 120} stroke="#94A3B8" strokeWidth="1.25" />
            <circle cx={cx} cy={cy} r={r} fill="none" stroke="#CBD5E1" strokeWidth="2" />

            {/* Reference angle wedge */}
            <path
              d={`M ${cx} ${cy} L ${cx + 28} ${cy} A 28 28 0 ${angleDeg > 180 ? 1 : 0} 0 ${
                cx + 28 * trig.cos
              } ${cy - 28 * trig.sin} Z`}
              fill="#4338CA"
              opacity="0.16"
            />

            {/* Cos (horizontal leg) */}
            <line x1={cx} y1={cy} x2={px} y2={cy} stroke="#0B57D0" strokeWidth="3" />
            {/* Sin (vertical leg) */}
            <line x1={px} y1={cy} x2={px} y2={py} stroke="#B91C1C" strokeWidth="3" />
            {/* Radius Vector */}
            <line x1={cx} y1={cy} x2={px} y2={py} stroke="#4338CA" strokeWidth="2.75" />
            <circle cx={px} cy={py} r="6" fill="#4338CA" stroke="#FFFFFF" strokeWidth="2" />

            {/* Labels */}
            <text x={cx} y={cy + 136} textAnchor="middle" fontSize="11" fill="#475569" className="font-mono">
              Unit Circle (r = 1)
            </text>
            <text x={cx + r + 8} y={cy + 4} fontSize="10" fill="#64748B" className="font-mono">
              0°
            </text>
            <text x={cx} y={cy - r - 8} textAnchor="middle" fontSize="10" fill="#64748B" className="font-mono">
              90°
            </text>

            {/* Wave Graph Panel */}
            <line x1={wx0} y1={wy0 - wAmp - 18} x2={wx0} y2={wy0 + wAmp + 18} stroke="#94A3B8" strokeWidth="1.25" />
            <line x1={wx0} y1={wy0} x2={wx0 + wWidth} y2={wy0} stroke="#94A3B8" strokeWidth="1.25" />

            {[90, 180, 270, 360].map((d) => {
              const tx = wx0 + (d / 360) * wWidth;
              return (
                <g key={d}>
                  <line
                    x1={tx}
                    y1={wy0 - wAmp}
                    x2={tx}
                    y2={wy0 + wAmp}
                    stroke="#E2E8F0"
                    strokeDasharray="3 4"
                  />
                  <text
                    x={tx}
                    y={wy0 + wAmp + 18}
                    textAnchor="middle"
                    fontSize="10"
                    fill="#64748B"
                    className="font-mono tabular-nums"
                  >
                    {d}°
                  </text>
                </g>
              );
            })}

            {/* Sin & Cos Curves */}
            <path d={cosPath} fill="none" stroke="#0B57D0" strokeWidth="2" strokeDasharray="5 4" />
            <path d={sinPath} fill="none" stroke="#B91C1C" strokeWidth="2.5" />

            {/* Current θ vertical guide */}
            <line
              x1={markerX}
              y1={wy0 - wAmp - 8}
              x2={markerX}
              y2={wy0 + wAmp + 8}
              stroke="#4338CA"
              strokeWidth="1.25"
              opacity="0.55"
            />
            <circle cx={markerX} cy={markerSinY} r="5" fill="#B91C1C" stroke="#FFFFFF" strokeWidth="1.5" />
            <circle cx={markerX} cy={markerCosY} r="5" fill="#0B57D0" stroke="#FFFFFF" strokeWidth="1.5" />

            {/* Legend */}
            <text x={wx0 + 10} y={wy0 - wAmp - 26} fontSize="11" fill="#B91C1C" fontWeight="600" className="font-mono">
              — sin θ
            </text>
            <text x={wx0 + 82} y={wy0 - wAmp - 26} fontSize="11" fill="#0B57D0" fontWeight="600" className="font-mono">
              -- cos θ
            </text>
          </svg>
        </div>

        <div className="grid grid-cols-3 gap-4 pt-4 mt-4 border-t border-slate-200">
          <div>
            <p className="text-xs text-slate-500">sin θ (vertical)</p>
            <p className="font-mono text-base font-semibold text-[#B91C1C] tabular-nums mt-0.5">
              {trig.sin.toFixed(3)}
              {trig.exact ? ` (${trig.exact.sin})` : ""}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">cos θ (horizontal)</p>
            <p className="font-mono text-base font-semibold text-[#0B57D0] tabular-nums mt-0.5">
              {trig.cos.toFixed(3)}
              {trig.exact ? ` (${trig.exact.cos})` : ""}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">tan θ (slope)</p>
            <p className="font-mono text-base font-semibold text-slate-900 tabular-nums mt-0.5">
              {trig.tan === null ? "Undefined" : trig.tan.toFixed(3)}
            </p>
          </div>
        </div>
      </div>

      {/* Right Control Deck */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-6">
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h4 className="text-base font-semibold text-slate-900">Angle Controls</h4>
              <p className="text-xs text-slate-500 mt-0.5">Sweep θ or snap to exact exam angles</p>
            </div>
            <button
              type="button"
              onClick={() => setAngleDeg(45)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          <div>
            <div className="flex items-center justify-between text-sm mb-1.5">
              <label htmlFor="opt-angle" className="font-medium text-slate-700">
                Angle θ
              </label>
              <span className="font-mono font-semibold text-[#4338CA] tabular-nums">
                {angleDeg}°
              </span>
            </div>
            <input
              id="opt-angle"
              type="range"
              min="0"
              max="360"
              step="5"
              value={angleDeg}
              onChange={(e) => setAngleDeg(Number(e.target.value))}
              className="lab-slider"
              style={{ "--slider-accent": "#4338CA" } as React.CSSProperties}
            />
          </div>

          <div>
            <p className="text-xs text-slate-500 mb-2">Special Angles</p>
            <div className="grid grid-cols-4 gap-2">
              {SPECIAL_ANGLES.map((deg) => (
                <button
                  key={deg}
                  type="button"
                  onClick={() => setAngleDeg(deg)}
                  className={`py-2 text-xs font-mono font-medium rounded-lg border transition-colors tabular-nums cursor-pointer ${
                    angleDeg === deg
                      ? "bg-[#EEF2FF] border-[#4338CA] text-[#4338CA]"
                      : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {deg}°
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 space-y-2">
            <p className="text-xs font-medium text-slate-500">Live Identity Check</p>
            <p className="font-mono text-xs text-slate-700 tabular-nums leading-relaxed">
              sin²({angleDeg}°) + cos²({angleDeg}°)
              <br />= {(trig.sin * trig.sin).toFixed(3)} + {(trig.cos * trig.cos).toFixed(3)} ={" "}
              <strong>1.000</strong>
            </p>
            <p className="text-xs text-slate-500">
              Coordinates on unit circle: ({trig.cos.toFixed(2)}, {trig.sin.toFixed(2)})
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-slate-200">
          <button
            type="button"
            onClick={() =>
              onAskTutor(
                `Show how to find exact values of sin(${angleDeg}°), cos(${angleDeg}°), and tan(${angleDeg}°), plus prove sin²θ + cos²θ = 1 at θ = ${angleDeg}°.`,
              )
            }
            className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-[#0B57D0] rounded-lg hover:bg-[#0842A0] transition-colors whitespace-nowrap cursor-pointer"
          >
            Prove in Tutor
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
