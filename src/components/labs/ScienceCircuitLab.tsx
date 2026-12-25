import { useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";

interface ScienceCircuitLabProps {
  onAskTutor: (prompt: string) => void;
  onStartQuiz: () => void;
}

export default function ScienceCircuitLab({
  onAskTutor,
  onStartQuiz,
}: ScienceCircuitLabProps) {
  const [voltage, setVoltage] = useState(12);
  const [r1, setR1] = useState(6);
  const [r2, setR2] = useState(6);
  const [mode, setMode] = useState<"series" | "parallel">("series");

  const calc = useMemo(() => {
    const totalR = mode === "series" ? r1 + r2 : (r1 * r2) / (r1 + r2);
    const current = voltage / totalR;
    const power = voltage * current;
    const v1 = mode === "series" ? current * r1 : voltage;
    const v2 = mode === "series" ? current * r2 : voltage;
    const i1 = mode === "series" ? current : voltage / r1;
    const i2 = mode === "series" ? current : voltage / r2;

    const flowDuration = Math.max(0.35, Math.min(3.5, 2.2 / Math.max(current, 0.25)));
    const loadState =
      current > 4.5
        ? { label: "▲ High current", color: "#B91C1C" }
        : current > 2
        ? { label: "● Nominal load", color: "#0284C7" }
        : { label: "● Low current", color: "#047857" };

    return { totalR, current, power, v1, v2, i1, i2, flowDuration, loadState };
  }, [voltage, r1, r2, mode]);

  const handleReset = () => {
    setVoltage(12);
    setR1(6);
    setR2(6);
    setMode("series");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Left Interactive Circuit Stage */}
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <p className="text-xs text-slate-500">
              Live Circuit · {mode === "series" ? "Series Connection" : "Parallel Connection"}
            </p>
            <h3 className="font-mono text-lg font-semibold text-slate-900 tabular-nums mt-0.5">
              V = I × R → I = {calc.current.toFixed(2)} A
            </h3>
          </div>
          <span
            className="text-xs font-semibold tabular-nums"
            style={{ color: calc.loadState.color }}
          >
            {calc.loadState.label}
          </span>
        </div>

        <div className="drafting-grid border border-slate-200 rounded-lg overflow-hidden p-2">
          <svg
            viewBox="0 0 640 360"
            className="w-full h-auto block"
            role="img"
            aria-label={`Interactive ${mode} electrical circuit diagram`}
          >
            {mode === "series" ? (
              <g>
                {/* Main wire loop */}
                <rect
                  x="90"
                  y="70"
                  width="460"
                  height="220"
                  rx="16"
                  fill="none"
                  stroke="#CBD5E1"
                  strokeWidth="6"
                />
                {/* Animated electron pulse */}
                <rect
                  x="90"
                  y="70"
                  width="460"
                  height="220"
                  rx="16"
                  fill="none"
                  stroke="#0284C7"
                  strokeWidth="3"
                  strokeDasharray="10 22"
                  className="animate-flow"
                  style={{ "--flow-duration": `${calc.flowDuration}s` } as React.CSSProperties}
                />

                {/* Battery (Left side) */}
                <rect x="64" y="138" width="52" height="84" rx="8" fill="#FFFFFF" stroke="#334155" strokeWidth="2" />
                <line x1="76" y1="168" x2="104" y2="168" stroke="#0F172A" strokeWidth="3.5" />
                <line x1="82" y1="184" x2="98" y2="184" stroke="#0F172A" strokeWidth="2" />
                <text x="90" y="157" textAnchor="middle" fontSize="11" fill="#0B57D0" fontWeight="700" className="font-mono">
                  +
                </text>
                <text x="90" y="206" textAnchor="middle" fontSize="12" fill="#0F172A" fontWeight="600" className="font-mono tabular-nums">
                  {voltage} V
                </text>

                {/* Resistor 1 (Top left-center) */}
                <g transform="translate(175, 48)">
                  <rect x="0" y="0" width="120" height="44" rx="8" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2" />
                  <path
                    d="M 16 22 L 26 12 L 38 32 L 50 12 L 62 32 L 74 12 L 86 32 L 96 22 L 104 22"
                    fill="none"
                    stroke="#0284C7"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                  />
                  <text x="60" y="-8" textAnchor="middle" fontSize="12" fill="#0F172A" fontWeight="600" className="font-mono tabular-nums">
                    R₁ = {r1} Ω
                  </text>
                  <text x="60" y="64" textAnchor="middle" fontSize="11" fill="#475569" className="font-mono tabular-nums">
                    Drop: {calc.v1.toFixed(1)} V
                  </text>
                </g>

                {/* Resistor 2 (Top right-center) */}
                <g transform="translate(365, 48)">
                  <rect x="0" y="0" width="120" height="44" rx="8" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2" />
                  <path
                    d="M 16 22 L 26 12 L 38 32 L 50 12 L 62 32 L 74 12 L 86 32 L 96 22 L 104 22"
                    fill="none"
                    stroke="#0284C7"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                  />
                  <text x="60" y="-8" textAnchor="middle" fontSize="12" fill="#0F172A" fontWeight="600" className="font-mono tabular-nums">
                    R₂ = {r2} Ω
                  </text>
                  <text x="60" y="64" textAnchor="middle" fontSize="11" fill="#475569" className="font-mono tabular-nums">
                    Drop: {calc.v2.toFixed(1)} V
                  </text>
                </g>

                {/* Ammeter (Bottom center) */}
                <g transform="translate(275, 255)">
                  <circle cx="45" cy="35" r="32" fill="#FFFFFF" stroke="#334155" strokeWidth="2" />
                  <text x="45" y="31" textAnchor="middle" fontSize="11" fill="#64748B" fontWeight="600">
                    Ammeter
                  </text>
                  <text x="45" y="47" textAnchor="middle" fontSize="13" fill="#0F172A" fontWeight="700" className="font-mono tabular-nums">
                    {calc.current.toFixed(2)} A
                  </text>
                </g>

                {/* Lamp Glow indicator on right wire */}
                <g transform="translate(550, 180)">
                  <circle
                    cx="0"
                    cy="0"
                    r={18 + Math.min(24, calc.power * 0.45)}
                    fill="#F59E0B"
                    opacity={Math.min(0.45, calc.power / 110)}
                  />
                  <circle cx="0" cy="0" r="18" fill="#FFFBEB" stroke="#B45309" strokeWidth="2" />
                  <text x="0" y="4" textAnchor="middle" fontSize="10" fill="#92400E" fontWeight="700" className="font-mono tabular-nums">
                    {calc.power.toFixed(0)}W
                  </text>
                </g>
              </g>
            ) : (
              <g>
                {/* Outer parallel rails */}
                <rect x="90" y="60" width="460" height="240" rx="14" fill="none" stroke="#CBD5E1" strokeWidth="6" />
                <rect
                  x="90"
                  y="60"
                  width="460"
                  height="240"
                  rx="14"
                  fill="none"
                  stroke="#0284C7"
                  strokeWidth="3"
                  strokeDasharray="10 22"
                  className="animate-flow"
                  style={{ "--flow-duration": `${calc.flowDuration}s` } as React.CSSProperties}
                />

                {/* Inner branch line for R2 */}
                <line x1="90" y1="180" x2="550" y2="180" stroke="#CBD5E1" strokeWidth="6" />
                <line
                  x1="90"
                  y1="180"
                  x2="550"
                  y2="180"
                  stroke="#0284C7"
                  strokeWidth="3"
                  strokeDasharray="10 22"
                  className="animate-flow"
                  style={{ "--flow-duration": `${Math.max(0.35, calc.flowDuration * (calc.current / Math.max(calc.i2, 0.2)))}s` } as React.CSSProperties}
                />

                {/* Battery left center */}
                <rect x="64" y="138" width="52" height="84" rx="8" fill="#FFFFFF" stroke="#334155" strokeWidth="2" />
                <line x1="76" y1="168" x2="104" y2="168" stroke="#0F172A" strokeWidth="3.5" />
                <line x1="82" y1="184" x2="98" y2="184" stroke="#0F172A" strokeWidth="2" />
                <text x="90" y="206" textAnchor="middle" fontSize="12" fill="#0F172A" fontWeight="600" className="font-mono tabular-nums">
                  {voltage} V
                </text>

                {/* Branch 1 Resistor */}
                <g transform="translate(260, 38)">
                  <rect x="0" y="0" width="120" height="44" rx="8" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2" />
                  <path
                    d="M 16 22 L 26 12 L 38 32 L 50 12 L 62 32 L 74 12 L 86 32 L 96 22 L 104 22"
                    fill="none"
                    stroke="#0284C7"
                    strokeWidth="2.5"
                  />
                  <text x="60" y="-8" textAnchor="middle" fontSize="12" fill="#0F172A" fontWeight="600" className="font-mono tabular-nums">
                    R₁ = {r1} Ω  ({calc.i1.toFixed(2)} A)
                  </text>
                </g>

                {/* Branch 2 Resistor */}
                <g transform="translate(260, 158)">
                  <rect x="0" y="0" width="120" height="44" rx="8" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2" />
                  <path
                    d="M 16 22 L 26 12 L 38 32 L 50 12 L 62 32 L 74 12 L 86 32 L 96 22 L 104 22"
                    fill="none"
                    stroke="#0284C7"
                    strokeWidth="2.5"
                  />
                  <text x="60" y="-8" textAnchor="middle" fontSize="12" fill="#0F172A" fontWeight="600" className="font-mono tabular-nums">
                    R₂ = {r2} Ω  ({calc.i2.toFixed(2)} A)
                  </text>
                </g>

                {/* Ammeter Bottom */}
                <g transform="translate(275, 265)">
                  <circle cx="45" cy="35" r="32" fill="#FFFFFF" stroke="#334155" strokeWidth="2" />
                  <text x="45" y="31" textAnchor="middle" fontSize="10" fill="#64748B" fontWeight="600">
                    Total I
                  </text>
                  <text x="45" y="47" textAnchor="middle" fontSize="13" fill="#0F172A" fontWeight="700" className="font-mono tabular-nums">
                    {calc.current.toFixed(2)} A
                  </text>
                </g>

                {/* Parallel junction nodes */}
                <circle cx="90" cy="180" r="5" fill="#0F172A" />
                <circle cx="550" cy="180" r="5" fill="#0F172A" />
              </g>
            )}
          </svg>
        </div>

        <div className="grid grid-cols-3 gap-4 pt-4 mt-4 border-t border-slate-200">
          <div>
            <p className="text-xs text-slate-500">Equivalent Resistance</p>
            <p className="font-mono text-base font-semibold text-slate-900 tabular-nums mt-0.5">
              {calc.totalR.toFixed(2)} Ω
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Total Current (I)</p>
            <p className="font-mono text-base font-semibold text-slate-900 tabular-nums mt-0.5">
              {calc.current.toFixed(2)} A
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Power (P = V × I)</p>
            <p className="font-mono text-base font-semibold text-slate-900 tabular-nums mt-0.5">
              {calc.power.toFixed(1)} W
            </p>
          </div>
        </div>
      </div>

      {/* Right Control Deck */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-6">
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h4 className="text-base font-semibold text-slate-900">Circuit Controls</h4>
              <p className="text-xs text-slate-500 mt-0.5">Compare series vs parallel behavior</p>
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

          {/* Segmented Mode Control */}
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setMode("series")}
              className={`py-2 px-3 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                mode === "series"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Series (R₁ + R₂)
            </button>
            <button
              type="button"
              onClick={() => setMode("parallel")}
              className={`py-2 px-3 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                mode === "parallel"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Parallel (1/R₁ + 1/R₂)
            </button>
          </div>

          {/* Sliders */}
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between text-sm mb-1.5">
                <label htmlFor="sci-v" className="font-medium text-slate-700">
                  Battery Voltage (V)
                </label>
                <span className="font-mono font-semibold text-[#0284C7] tabular-nums">
                  {voltage} V
                </span>
              </div>
              <input
                id="sci-v"
                type="range"
                min="3"
                max="24"
                step="1"
                value={voltage}
                onChange={(e) => setVoltage(Number(e.target.value))}
                className="lab-slider"
                style={{ "--slider-accent": "#0284C7" } as React.CSSProperties}
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-sm mb-1.5">
                <label htmlFor="sci-r1" className="font-medium text-slate-700">
                  Resistor R₁
                </label>
                <span className="font-mono font-semibold text-[#0284C7] tabular-nums">
                  {r1} Ω
                </span>
              </div>
              <input
                id="sci-r1"
                type="range"
                min="2"
                max="20"
                step="1"
                value={r1}
                onChange={(e) => setR1(Number(e.target.value))}
                className="lab-slider"
                style={{ "--slider-accent": "#0284C7" } as React.CSSProperties}
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-sm mb-1.5">
                <label htmlFor="sci-r2" className="font-medium text-slate-700">
                  Resistor R₂
                </label>
                <span className="font-mono font-semibold text-[#0284C7] tabular-nums">
                  {r2} Ω
                </span>
              </div>
              <input
                id="sci-r2"
                type="range"
                min="2"
                max="20"
                step="1"
                value={r2}
                onChange={(e) => setR2(Number(e.target.value))}
                className="lab-slider"
                style={{ "--slider-accent": "#0284C7" } as React.CSSProperties}
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 space-y-2">
            <p className="text-xs font-medium text-slate-500">Live Circuit Calculation</p>
            {mode === "series" ? (
              <p className="text-sm text-slate-700 leading-relaxed">
                Same current ({calc.current.toFixed(2)} A) passes through both resistors. Voltage splits:
                <span className="block font-mono text-xs text-slate-600 mt-1 tabular-nums">
                  V₁ = {calc.v1.toFixed(1)} V · V₂ = {calc.v2.toFixed(1)} V · Total R = {r1} + {r2} = {calc.totalR.toFixed(1)} Ω
                </span>
              </p>
            ) : (
              <p className="text-sm text-slate-700 leading-relaxed">
                Full {voltage} V appears across both branches. Current splits inversely with resistance:
                <span className="block font-mono text-xs text-slate-600 mt-1 tabular-nums">
                  I₁ = {calc.i1.toFixed(2)} A · I₂ = {calc.i2.toFixed(2)} A · Total R = {calc.totalR.toFixed(2)} Ω
                </span>
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-slate-200">
          <button
            type="button"
            onClick={() =>
              onAskTutor(
                `Explain how to find total resistance, current, and power for a ${voltage} V ${mode} circuit with resistors R₁ = ${r1} Ω and R₂ = ${r2} Ω.`
              )
            }
            className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-[#0B57D0] rounded-lg hover:bg-[#0842A0] transition-colors whitespace-nowrap cursor-pointer"
          >
            Explain in Tutor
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
