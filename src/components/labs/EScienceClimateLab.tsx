import { useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";

interface EScienceClimateLabProps {
  onAskTutor: (prompt: string) => void;
  onStartQuiz: () => void;
}

export default function EScienceClimateLab({
  onAskTutor,
  onStartQuiz,
}: EScienceClimateLabProps) {
  const [co2, setCo2] = useState(420);
  const [forest, setForest] = useState(50);
  const [cleanEnergy, setCleanEnergy] = useState(35);

  const model = useMemo(() => {
    // Baseline pre-industrial ~280 ppm CO2
    const radiativeForcing = 5.35 * Math.log(co2 / 280);
    // Forest cover absorbs carbon & increases evapotranspiration cooling
    const forestOffset = (forest - 50) * 0.012;
    // Clean energy slightly lowers projected warming trend
    const cleanFactor = (cleanEnergy - 35) * 0.006;
    const tempDelta = Math.max(-0.4, radiativeForcing * 0.62 - forestOffset - cleanFactor);
    const trappedRatio = Math.min(92, Math.max(25, 38 + (co2 - 280) * 0.14 - (forest - 50) * 0.15));
    const equilibrium =
      tempDelta >= 1.8
        ? { label: "▲ Elevated warming", color: "#B91C1C" }
        : tempDelta >= 1.0
        ? { label: "▲ Moderate warming", color: "#B45309" }
        : { label: "● Near baseline", color: "#047857" };

    return { radiativeForcing, tempDelta, trappedRatio, equilibrium };
  }, [co2, forest, cleanEnergy]);

  const handleReset = () => {
    setCo2(420);
    setForest(50);
    setCleanEnergy(35);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Left Interactive Atmosphere Diagram */}
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <p className="text-xs text-slate-500">Live Climate Model · Greenhouse Energy Balance</p>
            <h3 className="font-mono text-lg font-semibold text-slate-900 tabular-nums mt-0.5">
              ΔF = 5.35 × ln({co2}/280) = {model.radiativeForcing >= 0 ? "+" : ""}
              {model.radiativeForcing.toFixed(2)} W/m²
            </h3>
          </div>
          <span
            className="text-xs font-semibold tabular-nums"
            style={{ color: model.equilibrium.color }}
          >
            {model.equilibrium.label}
          </span>
        </div>

        <div className="border border-slate-200 rounded-lg overflow-hidden bg-gradient-to-b from-[#0F172A] via-[#1E3A5F] to-[#BAE6FD]">
          <svg
            viewBox="0 0 640 360"
            className="w-full h-auto block"
            role="img"
            aria-label="Interactive greenhouse effect and carbon balance diagram"
          >
            {/* Sun */}
            <circle cx="92" cy="70" r="32" fill="#FDE047" />
            <circle cx="92" cy="70" r="46" fill="#FDE047" opacity="0.18" />

            {/* Atmospheric Greenhouse Layer (opacity tracks CO2) */}
            <path
              d="M 0 135 Q 320 95 640 135 L 640 250 Q 320 210 0 250 Z"
              fill={co2 > 500 ? "#EF4444" : "#F59E0B"}
              opacity={Math.min(0.42, 0.08 + ((co2 - 280) / 520) * 0.34)}
            />
            <path
              d="M 0 135 Q 320 95 640 135"
              fill="none"
              stroke="rgba(255,255,255,0.45)"
              strokeWidth="1.5"
              strokeDasharray="6 6"
            />
            <text x="530" y="118" textAnchor="middle" fontSize="11" fill="#F8FAFC" fontWeight="500" className="font-mono tabular-nums">
              CO₂ Layer: {co2} ppm
            </text>

            {/* Incoming Solar Radiation Arrows */}
            {[150, 210, 270].map((x, idx) => (
              <g key={`sun-${idx}`} className="animate-ray" style={{ animationDelay: `${idx * 0.4}s` }}>
                <line
                  x1={105 + idx * 18}
                  y1="95"
                  x2={x}
                  y2="275"
                  stroke="#FDE047"
                  strokeWidth="2.5"
                  strokeDasharray="8 6"
                />
                <polygon points={`${x},${282} ${x - 5},${270} ${x + 5},${270}`} fill="#FDE047" />
              </g>
            ))}

            {/* Outgoing / Trapped Infrared Heat Arrows */}
            {[360, 420, 480].map((x, idx) => {
              const trapped = idx < Math.round((model.trappedRatio / 100) * 3);
              return (
                <g key={`ir-${idx}`}>
                  <line
                    x1={x}
                    y1="278"
                    x2={x}
                    y2={trapped ? 148 : 65}
                    stroke="#FB7185"
                    strokeWidth="2.5"
                    strokeDasharray="6 5"
                  />
                  {trapped ? (
                    <>
                      {/* Reflected downward back to Earth */}
                      <line
                        x1={x + 14}
                        y1="148"
                        x2={x + 14}
                        y2="265"
                        stroke="#F43F5E"
                        strokeWidth="2.5"
                      />
                      <polygon
                        points={`${x + 14},274 ${x + 9},262 ${x + 19},262`}
                        fill="#F43F5E"
                      />
                    </>
                  ) : (
                    <polygon points={`${x},56 ${x - 5},68 ${x + 5},68`} fill="#FB7185" />
                  )}
                </g>
              );
            })}

            {/* Earth Surface */}
            <path d="M 0 285 Q 320 262 640 285 L 640 360 L 0 360 Z" fill="#065F46" />
            <path d="M 0 296 Q 210 278 390 294 L 390 360 L 0 360 Z" fill="#047857" />

            {/* Forest Trees proportional to forest% */}
            {Array.from({ length: Math.max(2, Math.round(forest / 10)) }).map((_, i) => {
              const tx = 45 + i * 32;
              return (
                <g key={`tree-${i}`} transform={`translate(${tx}, 268)`}>
                  <rect x="6" y="12" width="4" height="14" fill="#451A03" />
                  <polygon points="8,0 0,16 16,16" fill="#34D399" />
                </g>
              );
            })}

            {/* Clean Energy Solar Panels proportional to cleanEnergy% */}
            {Array.from({ length: Math.max(1, Math.round(cleanEnergy / 20)) }).map((_, i) => {
              const sx = 430 + i * 38;
              return (
                <g key={`panel-${i}`} transform={`translate(${sx}, 270)`}>
                  <line x1="14" y1="14" x2="14" y2="26" stroke="#334155" strokeWidth="2.5" />
                  <polygon points="0,14 8,4 28,4 20,14" fill="#0EA5E9" stroke="#E0F2FE" strokeWidth="1" />
                </g>
              );
            })}

            {/* Legend strip inside bottom ground */}
            <text x="20" y="340" fontSize="11" fill="#ECFDF5" className="font-mono">
              Yellow: Incoming solar light
            </text>
            <text x="240" y="340" fontSize="11" fill="#FFE4E6" className="font-mono">
              Coral: Infrared heat (bouncing = trapped)
            </text>
          </svg>
        </div>

        <div className="grid grid-cols-3 gap-4 pt-4 mt-4 border-t border-slate-200">
          <div>
            <p className="text-xs text-slate-500">Est. Temp Shift (ΔT)</p>
            <p className="font-mono text-base font-semibold text-slate-900 tabular-nums mt-0.5">
              {model.tempDelta >= 0 ? "+" : ""}
              {model.tempDelta.toFixed(2)} °C
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Heat Trapped</p>
            <p className="font-mono text-base font-semibold text-slate-900 tabular-nums mt-0.5">
              {model.trappedRatio.toFixed(0)}%
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">CO₂ vs Baseline</p>
            <p className="font-mono text-base font-semibold text-slate-900 tabular-nums mt-0.5">
              {(co2 / 280).toFixed(2)}×
            </p>
          </div>
        </div>
      </div>

      {/* Right Control Deck */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-6">
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h4 className="text-base font-semibold text-slate-900">Environmental Controls</h4>
              <p className="text-xs text-slate-500 mt-0.5">Simulate emissions and natural sinks</p>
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

          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between text-sm mb-1.5">
                <label htmlFor="es-co2" className="font-medium text-slate-700">
                  Atmospheric CO₂
                </label>
                <span className="font-mono font-semibold text-[#047857] tabular-nums">
                  {co2} ppm
                </span>
              </div>
              <input
                id="es-co2"
                type="range"
                min="280"
                max="800"
                step="10"
                value={co2}
                onChange={(e) => setCo2(Number(e.target.value))}
                className="lab-slider"
                style={{ "--slider-accent": "#047857" } as React.CSSProperties}
              />
              <div className="flex justify-between text-[11px] text-slate-400 font-mono mt-1">
                <span>280 (pre-ind.)</span>
                <span>420 (today)</span>
                <span>800 (high)</span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-sm mb-1.5">
                <label htmlFor="es-forest" className="font-medium text-slate-700">
                  Forest Carbon Sink Cover
                </label>
                <span className="font-mono font-semibold text-[#047857] tabular-nums">
                  {forest}%
                </span>
              </div>
              <input
                id="es-forest"
                type="range"
                min="10"
                max="95"
                step="5"
                value={forest}
                onChange={(e) => setForest(Number(e.target.value))}
                className="lab-slider"
                style={{ "--slider-accent": "#047857" } as React.CSSProperties}
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-sm mb-1.5">
                <label htmlFor="es-clean" className="font-medium text-slate-700">
                  Renewable Energy Share
                </label>
                <span className="font-mono font-semibold text-[#047857] tabular-nums">
                  {cleanEnergy}%
                </span>
              </div>
              <input
                id="es-clean"
                type="range"
                min="5"
                max="100"
                step="5"
                value={cleanEnergy}
                onChange={(e) => setCleanEnergy(Number(e.target.value))}
                className="lab-slider"
                style={{ "--slider-accent": "#047857" } as React.CSSProperties}
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 space-y-2">
            <p className="text-xs font-medium text-slate-500">Science Insight</p>
            <p className="text-sm text-slate-700 leading-relaxed">
              Sunlight passes through the atmosphere to warm the ground, then Earth radiates longer
              infrared waves upward. Higher CO₂ traps more infrared heat ({model.trappedRatio.toFixed(0)}%)
              and pushes radiative forcing to{" "}
              <span className="font-mono font-semibold tabular-nums">
                +{model.radiativeForcing.toFixed(2)} W/m²
              </span>
              .
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-slate-200">
          <button
            type="button"
            onClick={() =>
              onAskTutor(
                `In Environmental Science, explain radiative forcing ΔF = 5.35 × ln(${co2}/280) and how ${forest}% forest cover and ${cleanEnergy}% renewable energy help stabilize global temperature.`
              )
            }
            className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-[#0B57D0] rounded-lg hover:bg-[#0842A0] transition-colors whitespace-nowrap cursor-pointer"
          >
            Explore in Tutor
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
