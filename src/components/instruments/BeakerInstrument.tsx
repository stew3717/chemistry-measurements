import React, { useState } from 'react';
import { ZoomIn, Eye, Sparkles, AlertTriangle } from 'lucide-react';

export type BeakerCapacityType = '100mL' | '250mL';

interface BeakerInstrumentProps {
  volumeMl: number;
  beakerType?: BeakerCapacityType;
  liquidName?: string;
  liquidColor?: string;
  interactive?: boolean;
  onVolumeChange?: (newVolume: number) => void;
  showMeniscusLine?: boolean;
  showParallaxDemo?: boolean;
  parallaxAngle?: 'eye_level' | 'from_above' | 'from_below';
  onParallaxChange?: (angle: 'eye_level' | 'from_above' | 'from_below') => void;
  showZoom?: boolean;
}

export const BeakerInstrument: React.FC<BeakerInstrumentProps> = ({
  volumeMl,
  beakerType = '250mL',
  liquidName = 'Aqueous Nickel(II) Sulfate',
  liquidColor = '#10b981',
  interactive = false,
  onVolumeChange,
  showMeniscusLine = true,
  showParallaxDemo = false,
  parallaxAngle = 'eye_level',
  onParallaxChange,
  showZoom = true,
}) => {
  const [zoomEnabled, setZoomEnabled] = useState(showZoom);
  const [localParallax, setLocalParallax] = useState<'eye_level' | 'from_above' | 'from_below'>(parallaxAngle);

  const activeParallax = onParallaxChange ? parallaxAngle : localParallax;
  const setParallax = (p: 'eye_level' | 'from_above' | 'from_below') => {
    if (onParallaxChange) onParallaxChange(p);
    else setLocalParallax(p);
  };

  const maxVolume = beakerType === '100mL' ? 100 : 250;
  const divisionStep = beakerType === '100mL' ? 10 : 25; // 10 mL marks or 25 mL marks
  const clampedVol = Math.max(0, Math.min(volumeMl, maxVolume));

  // Beaker dimensions
  const svgWidth = 420;
  const svgHeight = 440;
  const beakerX = 110;
  const beakerWidth = 200;
  const beakerTop = 70;
  const beakerBottom = 380;
  const beakerHeight = beakerBottom - beakerTop;

  const volumeFraction = clampedVol / maxVolume;
  const baseMeniscusY = beakerBottom - volumeFraction * (beakerHeight - 40);

  // Parallax distortion
  let apparentMeniscusY = baseMeniscusY;
  if (activeParallax === 'from_above') {
    apparentMeniscusY = baseMeniscusY + 10;
  } else if (activeParallax === 'from_below') {
    apparentMeniscusY = baseMeniscusY - 10;
  }

  // Generate beaker ticks
  const ticks: { y: number; label: string; value: number }[] = [];
  const startVol = beakerType === '100mL' ? 20 : 50; // Beakers don't mark all the way to 0
  for (let v = startVol; v <= (beakerType === '100mL' ? 80 : 200); v += divisionStep) {
    const frac = v / maxVolume;
    const tickY = beakerBottom - frac * (beakerHeight - 40);
    ticks.push({
      y: tickY,
      label: `${v}`,
      value: v,
    });
  }

  const meniscusDepth = 14;

  return (
    <div className="flex flex-col items-center select-none w-full bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
      {/* Header Controls */}
      <div className="flex flex-wrap items-center justify-between w-full mb-3.5 gap-2 px-1">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            Griffin Beaker ({beakerType} &bull; Marked every {divisionStep} mL &bull; Approximate $\pm$5%)
          </span>
          <span className="text-xs text-slate-500 font-sans hidden sm:inline">
            Liquid: <span className="text-slate-800 font-semibold">{liquidName}</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setZoomEnabled(!zoomEnabled)}
            className={`text-xs px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors border font-medium cursor-pointer ${
              zoomEnabled
                ? 'bg-blue-50 text-blue-700 border-blue-300 font-semibold'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <ZoomIn className="w-3.5 h-3.5 text-blue-600" />
            {zoomEnabled ? 'Meniscus Loupe ON' : 'Show Meniscus Loupe'}
          </button>
        </div>
      </div>

      {/* Beaker Teaching Alert */}
      <div className="w-full mb-3 px-3.5 py-2 rounded-xl bg-amber-50/80 border border-amber-200 flex items-center justify-between text-xs text-amber-900">
        <div className="flex items-center gap-2 font-medium">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
          <span>
            <strong>Laboratory Precision Warning:</strong> Beakers are <strong>approximate volumetric containers</strong>. Because lines are spaced {divisionStep} mL apart, you can only estimate to the nearest whole mL (e.g., 135 mL). Never use a beaker when high analytical precision is required!
          </span>
        </div>
      </div>

      {/* Parallax Demo Tabs if enabled */}
      {showParallaxDemo && (
        <div className="w-full mb-3.5 bg-slate-50 p-3 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 text-xs text-slate-700">
            <Eye className="w-4 h-4 text-blue-600" />
            <span className="font-bold">Parallax Angle:</span>
          </div>
          <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-slate-200 text-xs">
            <button
              onClick={() => setParallax('from_above')}
              className={`px-3 py-1 rounded-md transition-colors font-medium cursor-pointer ${
                activeParallax === 'from_above' ? 'bg-rose-100 text-rose-800 font-bold' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              Above (+ Error)
            </button>
            <button
              onClick={() => setParallax('eye_level')}
              className={`px-3 py-1 rounded-md transition-colors font-medium cursor-pointer ${
                activeParallax === 'eye_level' ? 'bg-emerald-100 text-emerald-800 font-bold' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              Eye Level (Correct)
            </button>
            <button
              onClick={() => setParallax('from_below')}
              className={`px-3 py-1 rounded-md transition-colors font-medium cursor-pointer ${
                activeParallax === 'from_below' ? 'bg-rose-100 text-rose-800 font-bold' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              Below (- Error)
            </button>
          </div>
        </div>
      )}

      {/* SVG Workspace */}
      <div className="w-full flex flex-col xl:flex-row items-center justify-center gap-3 bg-slate-50 rounded-2xl p-3 border border-slate-200 relative">
        <div className="relative flex items-center justify-center w-full xl:w-auto">
          <svg
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            className="w-full max-w-[300px] max-h-[380px] h-auto drop-shadow-sm"
          >
            <defs>
              <linearGradient id="beakerGlass" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#cbd5e1" stopOpacity="0.45" />
                <stop offset="10%" stopColor="#ffffff" stopOpacity="0.75" />
                <stop offset="90%" stopColor="#ffffff" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#94a3b8" stopOpacity="0.5" />
              </linearGradient>

              <linearGradient id="beakerLiquid" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={liquidColor} stopOpacity="0.85" />
                <stop offset="50%" stopColor={liquidColor} stopOpacity="0.65" />
                <stop offset="100%" stopColor={liquidColor} stopOpacity="0.9" />
              </linearGradient>

              <clipPath id="beakerClip">
                <rect x={beakerX} y={beakerTop} width={beakerWidth} height={beakerHeight} rx={16} />
              </clipPath>
            </defs>

            {/* Lab Bench Surface */}
            <rect x={30} y={380} width={360} height={16} rx={4} fill="#475569" />

            {/* Beaker Outline with Spout */}
            {/* Spout on top left */}
            <path
              d={`M ${beakerX - 16} ${beakerTop - 8} 
                  L ${beakerX} ${beakerTop} 
                  L ${beakerX} ${beakerBottom - 12} 
                  Q ${beakerX} ${beakerBottom} ${beakerX + 16} ${beakerBottom} 
                  L ${beakerX + beakerWidth - 16} ${beakerBottom} 
                  Q ${beakerX + beakerWidth} ${beakerBottom} ${beakerX + beakerWidth} ${beakerBottom - 12} 
                  L ${beakerX + beakerWidth} ${beakerTop} 
                  L ${beakerX + beakerWidth + 6} ${beakerTop - 4} 
                  L ${beakerX + beakerWidth} ${beakerTop - 6} 
                  L ${beakerX} ${beakerTop - 6} Z`}
              fill="url(#beakerGlass)"
              stroke="#64748b"
              strokeWidth="2.5"
            />

            {/* Liquid inside Beaker */}
            <g clipPath="url(#beakerClip)">
              {/* Main liquid mass */}
              <rect
                x={beakerX}
                y={apparentMeniscusY}
                width={beakerWidth}
                height={beakerBottom - apparentMeniscusY}
                fill="url(#beakerLiquid)"
              />

              {/* Broad Meniscus Curve across beaker width */}
              <path
                d={`M ${beakerX} ${apparentMeniscusY - meniscusDepth} 
                    Q ${beakerX + beakerWidth / 2} ${apparentMeniscusY + meniscusDepth} 
                      ${beakerX + beakerWidth} ${apparentMeniscusY - meniscusDepth} 
                    L ${beakerX + beakerWidth} ${apparentMeniscusY + 5} 
                    L ${beakerX} ${apparentMeniscusY + 5} Z`}
                fill="url(#beakerLiquid)"
              />

              {/* Darkened curved black meniscus line - bottom apex perfectly at apparentMeniscusY */}
              <path
                d={`M ${beakerX + 3} ${apparentMeniscusY - meniscusDepth} 
                    Q ${beakerX + beakerWidth / 2} ${apparentMeniscusY + meniscusDepth} 
                      ${beakerX + beakerWidth - 3} ${apparentMeniscusY - meniscusDepth}`}
                fill="none"
                stroke="#020617"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            </g>

            {/* White Laboratory Markings on Beaker Body */}
            {/* White spot for pencil labeling */}
            <rect
              x={beakerX + 25}
              y={beakerTop + 35}
              width={55}
              height={30}
              rx={4}
              fill="#ffffff"
              fillOpacity="0.75"
              stroke="#cbd5e1"
            />
            <text x={beakerX + 30} y={beakerTop + 54} fontSize="9" fontWeight="bold" fill="#475569" fontFamily="sans-serif">
              APPROX mL
            </text>

            {/* Beaker Ticks & Numbers */}
            {ticks.map((t, idx) => (
              <g key={idx}>
                <line
                  x1={beakerX + 110}
                  y1={t.y}
                  x2={beakerX + 140}
                  y2={t.y}
                  stroke="#ffffff"
                  strokeWidth="2"
                />
                <text
                  x={beakerX + 150}
                  y={t.y + 4}
                  fontSize="12"
                  fontWeight="bold"
                  fontFamily="monospace"
                  fill="#ffffff"
                  stroke="#1e293b"
                  strokeWidth="0.5"
                >
                  {t.label}
                </text>
              </g>
            ))}

            {/* Red Meniscus Reading Guide Line - placed directly at apparentMeniscusY */}
            {showMeniscusLine && (
              <g>
                <line
                  x1={beakerX - 25}
                  y1={apparentMeniscusY}
                  x2={beakerX + beakerWidth + 30}
                  y2={apparentMeniscusY}
                  stroke="#dc2626"
                  strokeWidth="1.5"
                  strokeDasharray="4 3"
                />
                <circle cx={beakerX + beakerWidth / 2} cy={apparentMeniscusY} r={4} fill="#dc2626" />
                <text
                  x={beakerX + beakerWidth + 36}
                  y={apparentMeniscusY + 4}
                  fontSize="11"
                  fontWeight="bold"
                  fill="#dc2626"
                  fontFamily="sans-serif"
                >
                  Bottom of Meniscus
                </text>
              </g>
            )}

            {/* Glass Rim highlight */}
            <line x1={beakerX} y1={beakerTop} x2={beakerX + beakerWidth} y2={beakerTop} stroke="#ffffff" strokeWidth="2" />
          </svg>
        </div>

        {/* Right Column: Zoom Loupe */}
        {zoomEnabled && (
          <div className="w-full max-w-[270px] bg-white rounded-2xl p-3.5 border-2 border-emerald-300 shadow-sm flex flex-col items-center shrink-0">
            <div className="text-[11px] font-bold text-emerald-900 uppercase tracking-wider mb-1.5 flex items-center gap-1.5 self-start">
              <ZoomIn className="w-3.5 h-3.5 text-emerald-600" />
              Meniscus Loupe ({divisionStep} mL)
            </div>

            {/* Loupe Graphic */}
            <div className="w-full bg-slate-50 rounded-xl border border-slate-200 p-1.5 overflow-hidden flex justify-center">
              <svg viewBox="0 0 280 240" className="w-full max-w-[230px] max-h-[210px] h-auto">
                <defs>
                  <linearGradient id="beakerLoupeLiquid" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor={liquidColor} stopOpacity="0.8" />
                    <stop offset="100%" stopColor={liquidColor} stopOpacity="0.95" />
                  </linearGradient>
                </defs>

                {/* Glass walls in loupe */}
                <rect x={40} y={10} width={200} height={220} fill="#f1f5f9" stroke="#94a3b8" strokeWidth="2" rx={4} />

                {(() => {
                  const zoomSpan = beakerType === '100mL' ? 40 : 80;
                  const zoomMin = Math.max(0, clampedVol - zoomSpan / 2);
                  const zoomMax = Math.min(maxVolume, zoomMin + zoomSpan);
                  const range = zoomMax - zoomMin;
                  const loupeHeight = 220;
                  const loupeTop = 10;
                  const loupeMeniscusY =
                    loupeTop + loupeHeight - ((clampedVol - zoomMin) / range) * loupeHeight;
                  const loupeMeniscusDepth = 18;

                  // Find ticks inside loupe range
                  const inRangeTicks: { vol: number; y: number }[] = [];
                  for (let v = 0; v <= maxVolume; v += divisionStep) {
                    if (v >= zoomMin - 5 && v <= zoomMax + 5) {
                      const ty = loupeTop + loupeHeight - ((v - zoomMin) / range) * loupeHeight;
                      inRangeTicks.push({ vol: v, y: ty });
                    }
                  }

                  return (
                    <g>
                      {/* Liquid body */}
                      <rect
                        x={40}
                        y={loupeMeniscusY}
                        width={200}
                        height={230 - loupeMeniscusY}
                        fill="url(#beakerLoupeLiquid)"
                      />

                      {/* Meniscus Curve */}
                      <path
                        d={`M 40 ${loupeMeniscusY - loupeMeniscusDepth}
                            Q 140 ${loupeMeniscusY + loupeMeniscusDepth}
                              240 ${loupeMeniscusY - loupeMeniscusDepth}
                            L 240 ${loupeMeniscusY + 5}
                            L 40 ${loupeMeniscusY + 5} Z`}
                        fill="url(#beakerLoupeLiquid)"
                      />
                      {/* Darkened curved black meniscus line in loupe - apex perfectly at loupeMeniscusY */}
                      <path
                        d={`M 42 ${loupeMeniscusY - loupeMeniscusDepth}
                            Q 140 ${loupeMeniscusY + loupeMeniscusDepth}
                              238 ${loupeMeniscusY - loupeMeniscusDepth}`}
                        fill="none"
                        stroke="#020617"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                      />

                      {/* Ticks */}
                      {inRangeTicks.map((t, i) => {
                        if (t.y < 10 || t.y > 230) return null;
                        return (
                          <g key={i}>
                            <line
                              x1={140}
                              y1={t.y}
                              x2={190}
                              y2={t.y}
                              stroke="#0f172a"
                              strokeWidth="2"
                            />
                            <text
                              x={200}
                              y={t.y + 4}
                              fontSize="12"
                              fontWeight="bold"
                              fontFamily="monospace"
                              fill="#0f172a"
                            >
                              {t.vol} mL
                            </text>
                          </g>
                        );
                      })}

                      {/* Red Target Line */}
                      <line
                        x1={20}
                        y1={loupeMeniscusY}
                        x2={260}
                        y2={loupeMeniscusY}
                        stroke="#dc2626"
                        strokeWidth="2"
                        strokeDasharray="4 3"
                      />
                      <circle cx={140} cy={loupeMeniscusY} r={4} fill="#dc2626" />
                    </g>
                  );
                })()}
              </svg>
            </div>

            <div className="mt-3 text-[11px] text-slate-600 text-center leading-relaxed">
              Notice how spaced out the markings are ({divisionStep} mL increments). You must estimate the distance between lines (e.g. {Math.round(clampedVol)} mL).
            </div>
          </div>
        )}
      </div>

      {/* Interactive Volume Slider */}
      {interactive && (
        <div className="w-full mt-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
          <div className="flex justify-between items-center mb-1.5 text-xs">
            <span className="font-semibold text-slate-700">Adjust Liquid in Beaker:</span>
            <span className="font-mono font-bold text-emerald-800 text-sm">{Math.round(clampedVol)} mL</span>
          </div>
          <input
            type="range"
            min={0}
            max={maxVolume}
            step={1}
            value={clampedVol}
            onChange={(e) => onVolumeChange?.(parseFloat(e.target.value))}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
          />
          <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-1">
            <span>0 mL</span>
            <span>{maxVolume / 2} mL</span>
            <span>{maxVolume} mL</span>
          </div>
        </div>
      )}
    </div>
  );
};
