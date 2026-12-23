import React, { useState } from 'react';
import { ZoomIn, Eye, Sparkles, AlertTriangle, ArrowDown } from 'lucide-react';

interface BuretInstrumentProps {
  volumeMl: number; // Reading in mL (0.00 to 50.00)
  maxCapacity?: 25 | 50;
  titrantName?: string;
  liquidColor?: string;
  interactive?: boolean;
  onVolumeChange?: (newVolume: number) => void;
  showMeniscusLine?: boolean;
  showParallaxDemo?: boolean;
  parallaxAngle?: 'eye_level' | 'from_above' | 'from_below';
  onParallaxChange?: (angle: 'eye_level' | 'from_above' | 'from_below') => void;
  showZoom?: boolean;
}

export const BuretInstrument: React.FC<BuretInstrumentProps> = ({
  volumeMl,
  maxCapacity = 50,
  titrantName = 'Standardized 0.100 M NaOH Titrant',
  liquidColor = '#38bdf8',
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

  const clampedVol = Math.max(0, Math.min(volumeMl, maxCapacity));

  // Buret dimensions in SVG
  const svgWidth = 420;
  const svgHeight = 540;
  const buretX = 175;
  const buretWidth = 50;
  const buretTop = 60;
  const buretBottom = 420;
  const buretHeight = buretBottom - buretTop;

  // IMPORTANT: On a buret, 0.00 mL is at the TOP and maxCapacity (50.00 mL) is at the BOTTOM!
  // Volume fraction from top to bottom:
  const fractionFromTop = clampedVol / maxCapacity;
  const baseMeniscusY = buretTop + fractionFromTop * buretHeight;

  // Parallax distortion
  let apparentMeniscusY = baseMeniscusY;
  if (activeParallax === 'from_above') {
    apparentMeniscusY = baseMeniscusY + 8;
  } else if (activeParallax === 'from_below') {
    apparentMeniscusY = baseMeniscusY - 8;
  }

  // Generate full-scale ticks
  const ticks: { y: number; label?: string; isMajor: boolean; isMedium?: boolean; value: number }[] = [];
  const minorStep = 0.1;
  const majorStep = 1.0;
  const mediumStep = 0.5;

  // For visual clarity on full view, we render major (1.0 mL) and medium (0.5 mL) ticks along the barrel
  const fullTickCount = Math.round(maxCapacity / 0.5);
  for (let i = 0; i <= fullTickCount; i++) {
    const val = +(i * 0.5).toFixed(1);
    const tickY = buretTop + (val / maxCapacity) * buretHeight;
    const isMajor = Math.abs(val % majorStep) < 0.001;
    const isMedium = !isMajor;

    ticks.push({
      y: tickY,
      label: isMajor ? `${val.toFixed(0)}` : undefined,
      isMajor,
      isMedium,
      value: val,
    });
  }

  // High-magnification zoom window calculation around current liquid level
  // Loupe spans ± 1.2 mL around current clampedVol
  const zoomSpan = 1.4; // mL total shown in loupe
  const zoomMinVol = Math.max(0, clampedVol - zoomSpan / 2);
  const zoomMaxVol = Math.min(maxCapacity, zoomMinVol + zoomSpan);

  // Generate 0.1 mL micro-ticks for the loupe
  const loupeTicks: { vol: number; isMajor: boolean; isMedium: boolean; label?: string }[] = [];
  const startTick = Math.floor(zoomMinVol * 10) / 10;
  const endTick = Math.ceil(zoomMaxVol * 10) / 10;

  for (let v = startTick; v <= endTick + 0.01; v += 0.1) {
    const rounded = +v.toFixed(1);
    const isMajor = Math.abs(rounded % 1.0) < 0.001;
    const isMedium = !isMajor && Math.abs(rounded % 0.5) < 0.001;
    loupeTicks.push({
      vol: rounded,
      isMajor,
      isMedium,
      label: isMajor ? `${rounded.toFixed(0)}` : undefined,
    });
  }

  const meniscusDepth = 12;

  return (
    <div className="flex flex-col items-center select-none w-full bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
      {/* Top Controls */}
      <div className="flex flex-wrap items-center justify-between w-full mb-3.5 gap-2 px-1">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-sky-50 text-sky-800 border border-sky-200">
            <Sparkles className="w-3.5 h-3.5 text-sky-600" />
            Buret ({maxCapacity} mL &bull; Marked every 0.1 mL &bull; ±0.01 mL Precision)
          </span>
          <span className="text-xs text-slate-500 font-sans hidden sm:inline">
            Titrant: <span className="text-slate-800 font-semibold">{titrantName}</span>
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

      {/* Buret Key Rule Banner */}
      <div className="w-full mb-3 px-3.5 py-2 rounded-xl bg-amber-50/80 border border-amber-200 flex items-center justify-between text-xs text-amber-900">
        <div className="flex items-center gap-2 font-medium">
          <ArrowDown className="w-4 h-4 text-amber-600 shrink-0" />
          <span>
            <strong>Buret Rule:</strong> Scale reads <strong>DOWNWARDS</strong> (0.00 mL at top, {maxCapacity}.00 mL at bottom). Always estimate to the hundredths place (0.01 mL)!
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

      {/* Main Visual Workspace */}
      <div className="w-full flex flex-col xl:flex-row items-center justify-center gap-3 bg-slate-50 rounded-2xl p-3 border border-slate-200 relative">
        {/* Left/Center: Buret Stand & Glassware */}
        <div className="relative flex items-center justify-center w-full xl:w-auto">
          <svg
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            className="w-full max-w-[290px] max-h-[420px] h-auto drop-shadow-sm"
          >
            <defs>
              <linearGradient id="buretGlass" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#cbd5e1" stopOpacity="0.4" />
                <stop offset="15%" stopColor="#ffffff" stopOpacity="0.8" />
                <stop offset="85%" stopColor="#ffffff" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#94a3b8" stopOpacity="0.5" />
              </linearGradient>

              <linearGradient id="buretLiquid" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={liquidColor} stopOpacity="0.85" />
                <stop offset="60%" stopColor={liquidColor} stopOpacity="0.70" />
                <stop offset="100%" stopColor={liquidColor} stopOpacity="0.95" />
              </linearGradient>

              <clipPath id="buretTubeClip">
                <rect x={buretX} y={buretTop} width={buretWidth} height={buretHeight + 40} rx={0} />
              </clipPath>
            </defs>

            {/* Stand Base & Pole */}
            <rect x={40} y={510} width={260} height={16} rx={4} fill="#334155" />
            <rect x={70} y={20} width={10} height={500} fill="#64748b" />
            {/* Clamp holding Buret */}
            <rect x={75} y={160} width={105} height={10} fill="#475569" />
            <circle cx={175} cy={165} r={8} fill="#334155" />
            <rect x={75} y={320} width={105} height={10} fill="#475569" />
            <circle cx={175} cy={325} r={8} fill="#334155" />

            {/* Top Funnel opening */}
            <path
              d={`M ${buretX - 8} ${buretTop - 20} L ${buretX + buretWidth + 8} ${buretTop - 20} L ${buretX + buretWidth} ${buretTop} L ${buretX} ${buretTop} Z`}
              fill="url(#buretGlass)"
              stroke="#64748b"
              strokeWidth="1.5"
            />

            {/* Buret Glass Tube Body */}
            <rect
              x={buretX}
              y={buretTop}
              width={buretWidth}
              height={buretHeight}
              fill="url(#buretGlass)"
              stroke="#64748b"
              strokeWidth="2"
            />

            {/* Stopcock valve assembly below 50mL */}
            <rect x={buretX + 15} y={buretBottom} width={20} height={40} fill="url(#buretGlass)" stroke="#64748b" strokeWidth="1.5" />
            {/* Stopcock housing */}
            <circle cx={buretX + 25} cy={buretBottom + 20} r={12} fill="#ef4444" stroke="#991b1b" strokeWidth="1.5" />
            <rect x={buretX + 10} y={buretBottom + 16} width={30} height={8} rx={2} fill="#ffffff" />
            {/* Dispensing Tip */}
            <path
              d={`M ${buretX + 20} ${buretBottom + 40} L ${buretX + 30} ${buretBottom + 40} L ${buretX + 26} ${buretBottom + 70} L ${buretX + 24} ${buretBottom + 70} Z`}
              fill="url(#buretGlass)"
              stroke="#64748b"
              strokeWidth="1"
            />

            {/* Liquid inside Buret (from meniscus down to tip) */}
            <g clipPath="url(#buretTubeClip)">
              {/* Liquid Body */}
              <rect
                x={buretX}
                y={apparentMeniscusY}
                width={buretWidth}
                height={buretHeight + 40 - (apparentMeniscusY - buretTop)}
                fill="url(#buretLiquid)"
              />

              {/* Concave Meniscus Curve */}
              <path
                d={`M ${buretX} ${apparentMeniscusY - meniscusDepth} 
                    Q ${buretX + buretWidth / 2} ${apparentMeniscusY + meniscusDepth} 
                      ${buretX + buretWidth} ${apparentMeniscusY - meniscusDepth} 
                    L ${buretX + buretWidth} ${apparentMeniscusY + 5} 
                    L ${buretX} ${apparentMeniscusY + 5} Z`}
                fill="url(#buretLiquid)"
              />

              {/* Darkened curved black meniscus line - bottom apex perfectly at apparentMeniscusY */}
              <path
                d={`M ${buretX + 2} ${apparentMeniscusY - meniscusDepth} 
                    Q ${buretX + buretWidth / 2} ${apparentMeniscusY + meniscusDepth} 
                      ${buretX + buretWidth - 2} ${apparentMeniscusY - meniscusDepth}`}
                fill="none"
                stroke="#020617"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </g>

            {/* Scale Markings and Numbers (read from 0 at top down to 50) */}
            {ticks.map((t, idx) => {
              const tickLength = t.isMajor ? 16 : t.isMedium ? 10 : 6;
              return (
                <g key={idx}>
                  <line
                    x1={buretX}
                    y1={t.y}
                    x2={buretX + tickLength}
                    y2={t.y}
                    stroke="#1e293b"
                    strokeWidth={t.isMajor ? 1.5 : 1}
                  />
                  {t.label && (
                    <text
                      x={buretX - 8}
                      y={t.y + 4}
                      textAnchor="end"
                      fontSize="10"
                      fontWeight="bold"
                      fontFamily="monospace"
                      fill="#1e293b"
                    >
                      {t.label}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Zero Label indicator */}
            <text
              x={buretX - 8}
              y={buretTop + 4}
              textAnchor="end"
              fontSize="10"
              fontWeight="bold"
              fontFamily="monospace"
              fill="#0369a1"
            >
              0 mL
            </text>

            {/* Meniscus measurement alignment indicator */}
            {showMeniscusLine && (
              <g>
                <line
                  x1={buretX - 25}
                  y1={apparentMeniscusY}
                  x2={buretX + buretWidth + 30}
                  y2={apparentMeniscusY}
                  stroke="#dc2626"
                  strokeWidth="1.5"
                  strokeDasharray="4 3"
                />
                <circle cx={buretX + buretWidth / 2} cy={apparentMeniscusY} r={3.5} fill="#dc2626" />
                <text
                  x={buretX + buretWidth + 36}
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

            {/* Erlenmeyer receiver flask at bottom */}
            <path
              d={`M 175 490 L 195 490 L 225 535 L 145 535 Z`}
              fill="#e2e8f0"
              fillOpacity="0.5"
              stroke="#64748b"
              strokeWidth="1.5"
            />
          </svg>
        </div>

        {/* Right Column: High-Magnification Precision Loupe */}
        {zoomEnabled && (
          <div className="w-full max-w-[270px] bg-white rounded-2xl p-3.5 border-2 border-blue-300 shadow-sm flex flex-col items-center shrink-0">
            <div className="text-[11px] font-bold text-blue-900 uppercase tracking-wider mb-1.5 flex items-center gap-1.5 self-start">
              <ZoomIn className="w-3.5 h-3.5 text-blue-600" />
              Meniscus Loupe (0.1 mL)
            </div>

            {/* Zoomed SVG Section */}
            <div className="w-full bg-slate-50 rounded-xl border border-slate-200 p-1.5 overflow-hidden flex justify-center">
              <svg viewBox="0 0 280 260" className="w-full max-w-[230px] max-h-[220px] h-auto">
                <defs>
                  <linearGradient id="loupeLiquid" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor={liquidColor} stopOpacity="0.8" />
                    <stop offset="100%" stopColor={liquidColor} stopOpacity="0.95" />
                  </linearGradient>
                </defs>

                {/* Glass barrel background */}
                <rect x={80} y={10} width={120} height={240} fill="#f1f5f9" stroke="#94a3b8" strokeWidth="2" rx={4} />

                {/* Calculate pixel position of meniscus bottom in loupe */}
                {(() => {
                  const loupeHeight = 240;
                  const loupeTopY = 10;
                  const volRange = zoomMaxVol - zoomMinVol;
                  const loupeMeniscusBottomY =
                    loupeTopY + ((clampedVol - zoomMinVol) / volRange) * loupeHeight;
                  const loupeMeniscusDepth = 20;

                  return (
                    <g>
                      {/* Liquid in loupe */}
                      <rect
                        x={80}
                        y={loupeMeniscusBottomY}
                        width={120}
                        height={240 - (loupeMeniscusBottomY - loupeTopY)}
                        fill="url(#loupeLiquid)"
                      />
                      {/* Loupe Meniscus Curve */}
                      <path
                        d={`M 80 ${loupeMeniscusBottomY - loupeMeniscusDepth}
                            Q 140 ${loupeMeniscusBottomY + loupeMeniscusDepth}
                              200 ${loupeMeniscusBottomY - loupeMeniscusDepth}
                            L 200 ${loupeMeniscusBottomY + 5}
                            L 80 ${loupeMeniscusBottomY + 5} Z`}
                        fill="url(#loupeLiquid)"
                      />
                      {/* Darkened curved black meniscus line in loupe - apex perfectly at loupeMeniscusBottomY */}
                      <path
                        d={`M 82 ${loupeMeniscusBottomY - loupeMeniscusDepth}
                            Q 140 ${loupeMeniscusBottomY + loupeMeniscusDepth}
                              198 ${loupeMeniscusBottomY - loupeMeniscusDepth}`}
                        fill="none"
                        stroke="#020617"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                      />

                      {/* Loupe Ticks (marked every 0.1 mL, scale goes DOWNWARDS) */}
                      {loupeTicks.map((t, i) => {
                        const tickY =
                          loupeTopY + ((t.vol - zoomMinVol) / volRange) * loupeHeight;
                        if (tickY < 10 || tickY > 250) return null;
                        const len = t.isMajor ? 28 : t.isMedium ? 18 : 10;
                        return (
                          <g key={i}>
                            <line
                              x1={80}
                              y1={tickY}
                              x2={80 + len}
                              y2={tickY}
                              stroke="#0f172a"
                              strokeWidth={t.isMajor ? 2 : 1.2}
                            />
                            {/* Tick value text (e.g. 24, 24.5, 25) */}
                            {t.isMajor && (
                              <text
                                x={72}
                                y={tickY + 4}
                                textAnchor="end"
                                fontSize="12"
                                fontWeight="bold"
                                fontFamily="monospace"
                                fill="#0f172a"
                              >
                                {t.vol.toFixed(0)}
                              </text>
                            )}
                            {t.isMedium && (
                              <text
                                x={72}
                                y={tickY + 3}
                                textAnchor="end"
                                fontSize="9"
                                fontFamily="monospace"
                                fill="#475569"
                              >
                                {t.vol.toFixed(1)}
                              </text>
                            )}
                          </g>
                        );
                      })}

                      {/* Red Target reading line at the bottom of the meniscus */}
                      <line
                        x1={40}
                        y1={loupeMeniscusBottomY}
                        x2={240}
                        y2={loupeMeniscusBottomY}
                        stroke="#dc2626"
                        strokeWidth="2"
                        strokeDasharray="4 3"
                      />
                      <circle cx={140} cy={loupeMeniscusBottomY} r={4} fill="#dc2626" />
                    </g>
                  );
                })()}
              </svg>
            </div>

            <div className="mt-3 text-[11px] text-slate-600 text-center leading-relaxed">
              🔍 Notice the numbers <strong>increase downwards</strong>. Read the marked tenths line above the curve, then estimate the hundredths digit!
            </div>
          </div>
        )}
      </div>

      {/* Interactive Volume Slider */}
      {interactive && (
        <div className="w-full mt-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
          <div className="flex justify-between items-center mb-1.5 text-xs">
            <span className="font-semibold text-slate-700">Adjust Titrant Dispensed:</span>
            <span className="font-mono font-bold text-sky-800 text-sm">{clampedVol.toFixed(2)} mL</span>
          </div>
          <input
            type="range"
            min={0}
            max={maxCapacity}
            step={0.01}
            value={clampedVol}
            onChange={(e) => onVolumeChange?.(parseFloat(e.target.value))}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-sky-600"
          />
          <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-1">
            <span>0.00 mL (Top)</span>
            <span>{(maxCapacity / 2).toFixed(2)} mL</span>
            <span>{maxCapacity}.00 mL (Bottom)</span>
          </div>
        </div>
      )}
    </div>
  );
};
