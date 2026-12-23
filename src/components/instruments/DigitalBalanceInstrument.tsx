import React, { useState, useEffect } from 'react';
import { Scale, RotateCcw, Cpu } from 'lucide-react';

interface DigitalBalanceInstrumentProps {
  mass: number;
  precisionDecimals?: number; // 1, 2, or 3
  sampleName?: string;
  sampleColor?: string;
  allowTare?: boolean;
  interactive?: boolean;
  showAnalysis?: boolean;
  onMassChange?: (newMass: number) => void;
}

export const DigitalBalanceInstrument: React.FC<DigitalBalanceInstrumentProps> = ({
  mass,
  precisionDecimals = 2,
  sampleName = 'Chemical Sample in Weighing Boat',
  sampleColor = '#ffffff',
  allowTare = true,
  interactive = false,
  showAnalysis = false,
  onMassChange,
}) => {
  const [tareOffset, setTareOffset] = useState(0);
  const [jitter, setJitter] = useState(0);

  // Simulate slight electronic sensor noise on the least significant place
  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() < 0.25) {
        const delta = (Math.random() > 0.5 ? 1 : -1) * Math.pow(10, -precisionDecimals);
        setJitter(delta);
      } else {
        setJitter(0);
      }
    }, 2200);
    return () => clearInterval(interval);
  }, [precisionDecimals]);

  const displayedMass = Math.max(0, mass - tareOffset + jitter);
  const formattedMass = displayedMass.toFixed(precisionDecimals);

  const certainPart = formattedMass.slice(0, formattedMass.length - 1);
  const uncertainPart = formattedMass.slice(-1);

  return (
    <div className="flex flex-col items-center select-none w-full bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
      <div className="flex flex-wrap items-center justify-between w-full mb-3.5 gap-2 px-1">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
            <Cpu className="w-3.5 h-3.5 text-blue-600" />
            Digital Balance ({precisionDecimals === 1 ? '±0.1 g Precision' : precisionDecimals === 2 ? '±0.01 g Precision' : '±0.001 g Analytical'})
          </span>
          <span className="text-xs text-slate-500 font-sans hidden sm:inline">
            Sample: <span className="text-slate-800 font-semibold">{sampleName}</span>
          </span>
        </div>

        {allowTare && (
          <button
            onClick={() => setTareOffset(mass)}
            className="text-xs px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-lg border border-slate-200 flex items-center gap-1.5 transition-colors font-medium cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-blue-600" />
            Zero / Tare
          </button>
        )}
      </div>

      {/* Visual Balance Housing */}
      <div className="w-full max-w-[520px] bg-slate-50 rounded-2xl border border-slate-200 p-6 flex flex-col items-center shadow-inner relative">
        {/* Metal Weighing Pan */}
        <div className="relative w-64 h-24 mb-4 flex items-center justify-center">
          <div className="w-56 h-12 bg-gradient-to-r from-slate-200 via-slate-100 to-slate-300 rounded-full border-2 border-slate-300 shadow-sm flex items-center justify-center relative">
            {/* Weighing boat on pan */}
            <div className="w-28 h-7 bg-white rounded-sm border border-slate-300 shadow flex items-center justify-center">
              <div
                className="w-16 h-3 rounded-full"
                style={{ backgroundColor: sampleColor, opacity: 0.9 }}
              />
            </div>
          </div>
          {/* Pan pedestal stem */}
          <div className="absolute -bottom-2 w-12 h-3 bg-slate-400 rounded-b" />
        </div>

        {/* LCD Digital Display Panel */}
        <div className="w-full max-w-[380px] bg-slate-900 rounded-xl p-5 border border-slate-800 shadow-md flex flex-col items-center">
          <div className="w-full flex justify-between text-[11px] text-emerald-400/80 font-mono uppercase mb-1">
            <span>STABLE [●]</span>
            <span>UNITS: GRAMS</span>
          </div>

          <div className="font-mono text-4xl sm:text-5xl font-bold tracking-wider flex items-baseline text-emerald-400">
            {showAnalysis ? (
              <>
                <span>{certainPart}</span>
                <span className="text-amber-400 relative">
                  {uncertainPart}
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-[9px] font-sans bg-amber-500/20 text-amber-300 px-1 rounded border border-amber-500/40 uppercase tracking-normal">
                    Uncertain
                  </span>
                </span>
              </>
            ) : (
              <span>{formattedMass}</span>
            )}
            <span className="text-2xl text-emerald-400 ml-2">g</span>
          </div>

          {showAnalysis && (
            <div className="w-full mt-3 pt-2 border-t border-slate-800 flex justify-between text-[10px] text-slate-400 font-mono">
              <span className="text-blue-400">Certain: {certainPart}</span>
              <span className="text-amber-400">Uncertain: {uncertainPart} (±{Math.pow(10, -precisionDecimals)})</span>
            </div>
          )}
        </div>

        <div className="mt-4 text-xs text-slate-600 text-center max-w-sm font-medium">
          💡 On digital balances, the <strong>last displayed digit</strong> is estimated by the internal sensor circuit and contains instrument uncertainty (±1 in the least significant place).
        </div>
      </div>

      {interactive && (
        <div className="w-full mt-3.5 px-1 flex flex-col gap-2 bg-slate-50 p-4 rounded-xl border border-slate-200">
          <div className="flex items-center justify-between text-xs text-slate-700">
            <span className="font-semibold text-slate-800">Adjust True Specimen Mass:</span>
            <span className="font-mono text-blue-700 font-bold bg-blue-50 px-2.5 py-0.5 rounded border border-blue-200">
              {mass.toFixed(precisionDecimals)} g
            </span>
          </div>
          <input
            type="range"
            min="0.1"
            max="150"
            step={Math.pow(10, -precisionDecimals)}
            value={mass}
            onChange={(e) => onMassChange && onMassChange(parseFloat(e.target.value))}
            className="w-full accent-blue-600 cursor-pointer h-2 bg-slate-200 rounded-lg"
          />
        </div>
      )}
    </div>
  );
};

