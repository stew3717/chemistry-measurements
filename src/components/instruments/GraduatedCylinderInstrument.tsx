import React, { useState } from 'react';
import { CylinderCapacityType } from '../../types/measurement';
import { ZoomIn, Eye, Sparkles, AlertTriangle } from 'lucide-react';

interface GraduatedCylinderInstrumentProps {
  volumeMl: number;
  cylinderType?: CylinderCapacityType;
  liquidName?: string;
  liquidColor?: string;
  interactive?: boolean;
  onVolumeChange?: (newVolume: number) => void;
  showMeniscusLine?: boolean;
  showParallaxDemo?: boolean;
  parallaxAngle?: 'eye_level' | 'from_above' | 'from_below';
  onParallaxChange?: (angle: 'eye_level' | 'from_above' | 'from_below') => void;
  showZoom?: boolean;
  highlightMarks?: boolean;
}

export const GraduatedCylinderInstrument: React.FC<GraduatedCylinderInstrumentProps> = ({
  volumeMl,
  cylinderType = '100mL',
  liquidName = 'Aqueous Copper Sulfate',
  liquidColor = '#0284c7',
  interactive = false,
  onVolumeChange,
  showMeniscusLine = true,
  showParallaxDemo = false,
  parallaxAngle = 'eye_level',
  onParallaxChange,
  showZoom = false,
  highlightMarks = false,
}) => {
  const [zoomEnabled, setZoomEnabled] = useState(showZoom);
  const [localParallax, setLocalParallax] = useState<'eye_level' | 'from_above' | 'from_below'>(parallaxAngle);

  const activeParallax = onParallaxChange ? parallaxAngle : localParallax;
  const setParallax = (p: 'eye_level' | 'from_above' | 'from_below') => {
    if (onParallaxChange) onParallaxChange(p);
    else setLocalParallax(p);
  };

  // Cylinder properties
  let maxVolume = 100;
  let minorStep = 1.0; // graduation step
  let majorStep = 10;
  let mediumStep = 5;

  if (cylinderType === '10mL') {
    maxVolume = 10;
    minorStep = 0.1;
    majorStep = 1.0;
    mediumStep = 0.5;
  } else if (cylinderType === '50mL') {
    maxVolume = 50;
    minorStep = 1.0;
    majorStep = 10;
    mediumStep = 5;
  } else if (cylinderType === '25mL') {
    maxVolume = 25;
    minorStep = 0.5;
    majorStep = 5;
    mediumStep = 1;
  } else {
    maxVolume = 100;
    minorStep = 1.0;
    majorStep = 10;
    mediumStep = 5;
  }

  // SVG Geometry
  const svgWidth = 420;
  const svgHeight = 520;
  const cylinderX = 140;
  const cylinderWidth = 140;
  const cylinderTop = 50;
  const cylinderBottom = 460;
  const cylinderHeight = cylinderBottom - cylinderTop;

  // Fraction of volume
  const clampedVol = Math.max(0, Math.min(volumeMl, maxVolume));
  const volumeFraction = clampedVol / maxVolume;

  // Visual meniscus position (Y coordinate)
  // baseMeniscusY is the exact Y position on the cylinder scale corresponding to volumeMl.
  // In laboratory chemistry, the volume value is read at the BOTTOM of the meniscus curve.
  const baseMeniscusY = cylinderBottom - volumeFraction * cylinderHeight;

  // Parallax distortion
  let apparentMeniscusY = baseMeniscusY;
  if (activeParallax === 'from_above') {
    // Looking down makes the meniscus curve appear higher against back scale
    apparentMeniscusY = baseMeniscusY + 12;
  } else if (activeParallax === 'from_below') {
    // Looking up makes it appear lower
    apparentMeniscusY = baseMeniscusY - 12;
  }

  // Generate scale ticks
  const ticks: { y: number; label?: string; isMajor: boolean; isMedium?: boolean; value: number }[] = [];
  const count = Math.round(maxVolume / minorStep);

  for (let i = 0; i <= count; i++) {
    const val = +(i * minorStep).toFixed(2);
    const tickY = cylinderBottom - (val / maxVolume) * cylinderHeight;
    const isMajor = Math.abs(val % majorStep) < 0.001 || Math.abs(val % majorStep - majorStep) < 0.001;
    const isMedium = !isMajor && (Math.abs(val % mediumStep) < 0.001 || Math.abs(val % mediumStep - mediumStep) < 0.001);

    ticks.push({
      y: tickY,
      label: isMajor ? `${val}` : undefined,
      isMajor,
      isMedium,
      value: val,
    });
  }

  // Calculate meniscus curve depth
  const meniscusDepth = cylinderType === '10mL' ? 14 : 20;

  return (
    <div className="flex flex-col items-center select-none w-full bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
      {/* Top Controls */}
      <div className="flex flex-wrap items-center justify-between w-full mb-3.5 gap-2 px-1">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            {cylinderType} Cylinder (Smallest Division: {minorStep} mL)
          </span>
          <span className="text-xs text-slate-500 font-sans hidden sm:inline">
            Liquid: <span className="text-slate-800 font-semibold">{liquidName}</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setZoomEnabled(!zoomEnabled)}
            className={`text-xs px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors border font-medium ${
              zoomEnabled
                ? 'bg-blue-50 text-blue-700 border-blue-300 font-semibold'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <ZoomIn className="w-3.5 h-3.5 text-blue-600" />
            {zoomEnabled ? 'Loupe Active' : 'Meniscus Loupe'}
          </button>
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
              className={`px-3 py-1 rounded-md transition-colors font-medium ${
                activeParallax === 'from_above'
                  ? 'bg-rose-50 text-rose-700 font-bold border border-rose-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Above Eye Level (Error!)
            </button>
            <button
              onClick={() => setParallax('eye_level')}
              className={`px-3 py-1 rounded-md transition-colors font-medium ${
                activeParallax === 'eye_level'
                  ? 'bg-emerald-50 text-emerald-700 font-bold border border-emerald-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              At Eye Level (Correct)
            </button>
            <button
              onClick={() => setParallax('from_below')}
              className={`px-3 py-1 rounded-md transition-colors font-medium ${
                activeParallax === 'from_below'
                  ? 'bg-rose-50 text-rose-700 font-bold border border-rose-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Below Eye Level (Error!)
            </button>
          </div>
        </div>
      )}

      {/* SVG Canvas Area */}
      <div className="relative w-full overflow-hidden bg-slate-50 rounded-xl border border-slate-200 p-2 flex justify-center items-center shadow-inner">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full max-w-[300px] max-h-[420px] h-auto"
        >
          <defs>
            {/* Glass Cylinder Gradient */}
            <linearGradient id="glassGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.35" />
              <stop offset="10%" stopColor="#ffffff" stopOpacity="0.1" />
              <stop offset="35%" stopColor="#ffffff" stopOpacity="0.03" />
              <stop offset="85%" stopColor="#ffffff" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.4" />
            </linearGradient>

            {/* Liquid Gradient */}
            <linearGradient id="liquidGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={liquidColor} stopOpacity="0.9" />
              <stop offset="50%" stopColor={liquidColor} stopOpacity="0.75" />
              <stop offset="100%" stopColor={liquidColor} stopOpacity="0.9" />
            </linearGradient>

            {/* Meniscus surface gradient */}
            <radialGradient id="meniscusSurface" cx="50%" cy="50%" r="50%" fx="50%" fy="30%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.5" />
              <stop offset="80%" stopColor={liquidColor} stopOpacity="0.9" />
              <stop offset="100%" stopColor="#0f172a" stopOpacity="0.8" />
            </radialGradient>
          </defs>

          {/* Heavy Hexagonal Base of Cylinder */}
          <polygon
            points={`${cylinderX - 35},${cylinderBottom + 40} ${cylinderX + cylinderWidth + 35},${cylinderBottom + 40} ${cylinderX + cylinderWidth + 20},${cylinderBottom + 15} ${cylinderX - 20},${cylinderBottom + 15}`}
            fill="#334155"
            stroke="#64748b"
            strokeWidth="2"
          />
          <rect
            x={cylinderX - 10}
            y={cylinderBottom}
            width={cylinderWidth + 20}
            height={20}
            rx={4}
            fill="#475569"
            stroke="#94a3b8"
            strokeWidth="1.5"
          />

          {/* Liquid Column */}
          {clampedVol > 0 && (
            <g>
              {/* Main Liquid Body - curve down to bottom apex at apparentMeniscusY */}
              <path
                d={`
                  M ${cylinderX + 3} ${cylinderBottom}
                  L ${cylinderX + 3} ${apparentMeniscusY - meniscusDepth}
                  Q ${cylinderX + cylinderWidth / 2} ${apparentMeniscusY + meniscusDepth} ${cylinderX + cylinderWidth - 3} ${apparentMeniscusY - meniscusDepth}
                  L ${cylinderX + cylinderWidth - 3} ${cylinderBottom}
                  Z
                `}
                fill="url(#liquidGrad)"
              />

              {/* Realistic Curved Meniscus Surface (Water curves down in center) */}
              <ellipse
                cx={cylinderX + cylinderWidth / 2}
                cy={apparentMeniscusY - meniscusDepth / 2}
                rx={cylinderWidth / 2 - 3}
                ry={meniscusDepth / 2}
                fill="none"
                stroke="#082f49"
                strokeWidth="2"
                strokeOpacity="0.5"
              />

              {/* Darkened curved black bottom boundary of concave meniscus - apex perfectly at apparentMeniscusY */}
              <path
                d={`
                  M ${cylinderX + 8} ${apparentMeniscusY - meniscusDepth}
                  Q ${cylinderX + cylinderWidth / 2} ${apparentMeniscusY + meniscusDepth} ${cylinderX + cylinderWidth - 8} ${apparentMeniscusY - meniscusDepth}
                `}
                fill="none"
                stroke="#020617"
                strokeWidth="3.5"
                strokeLinecap="round"
              />

              {/* Subtle water surface reflection */}
              <ellipse
                cx={cylinderX + cylinderWidth / 2}
                cy={apparentMeniscusY - meniscusDepth * 0.4}
                rx={cylinderWidth / 2 - 20}
                ry={2.5}
                fill="#ffffff"
                fillOpacity="0.4"
              />
            </g>
          )}

          {/* Glass Cylinder Outer Tube */}
          <rect
            x={cylinderX}
            y={cylinderTop}
            width={cylinderWidth}
            height={cylinderHeight}
            rx={6}
            fill="url(#glassGrad)"
            stroke="#94a3b8"
            strokeWidth="2.5"
          />

          {/* Glass Spout / Lip at Top */}
          <path
            d={`M ${cylinderX - 12} ${cylinderTop + 5} Q ${cylinderX} ${cylinderTop - 10} ${cylinderX + 15} ${cylinderTop} L ${cylinderX + cylinderWidth} ${cylinderTop} Q ${cylinderX + cylinderWidth + 6} ${cylinderTop - 6} ${cylinderX + cylinderWidth + 10} ${cylinderTop + 5}`}
            fill="none"
            stroke="#cbd5e1"
            strokeWidth="2.5"
          />

          {/* Scale Markings and Numbers */}
          {ticks.map((tick, i) => {
            const tickLength = tick.isMajor ? 28 : tick.isMedium ? 18 : 10;
            return (
              <g key={i}>
                {/* Left side tick marks */}
                <line
                  x1={cylinderX}
                  y1={tick.y}
                  x2={cylinderX + tickLength}
                  y2={tick.y}
                  stroke="#f1f5f9"
                  strokeWidth={tick.isMajor ? 2 : tick.isMedium ? 1.5 : 1}
                  strokeOpacity="0.9"
                />

                {/* Right side tick marks for symmetric lab cylinder */}
                <line
                  x1={cylinderX + cylinderWidth}
                  y1={tick.y}
                  x2={cylinderX + cylinderWidth - tickLength * 0.6}
                  y2={tick.y}
                  stroke="#f1f5f9"
                  strokeWidth={tick.isMajor ? 1.5 : 1}
                  strokeOpacity="0.5"
                />

                {/* Numbers */}
                {tick.label && (
                  <text
                    x={cylinderX + tickLength + 6}
                    y={tick.y + 4}
                    fill="#f8fafc"
                    fontSize="12"
                    fontWeight="700"
                    fontFamily="monospace"
                    alignmentBaseline="middle"
                  >
                    {tick.label}
                  </text>
                )}
              </g>
            );
          })}

          {/* Unit Label on Cylinder */}
          <text
            x={cylinderX + cylinderWidth / 2}
            y={cylinderTop + 25}
            fill="#e2e8f0"
            fontSize="12"
            fontWeight="bold"
            textAnchor="middle"
            fontFamily="monospace"
          >
            mL (20°C)
          </text>

          {/* Bottom of Meniscus Read Line Indicator (Placed directly at apparentMeniscusY) */}
          {showMeniscusLine && clampedVol > 0 && (
            <g>
              {/* True Bottom of Meniscus Line */}
              <line
                x1={cylinderX - 40}
                y1={apparentMeniscusY}
                x2={cylinderX + cylinderWidth + 40}
                y2={apparentMeniscusY}
                stroke="#ef4444"
                strokeWidth="1.5"
                strokeDasharray="4,2"
              />

              {/* Eye icon / indicator */}
              <g transform={`translate(${cylinderX - 55}, ${apparentMeniscusY - 8})`}>
                <polygon points="0,8 10,4 10,12" fill="#ef4444" />
                <text x="-5" y="11" fill="#ef4444" fontSize="10" fontWeight="bold" textAnchor="end">
                  READ BOTTOM
                </text>
              </g>
            </g>
          )}

          {/* Parallax Visual Demonstration Line */}
          {activeParallax !== 'eye_level' && (
            <g>
              <line
                x1={cylinderX - 25}
                y1={apparentMeniscusY}
                x2={cylinderX + cylinderWidth + 25}
                y2={apparentMeniscusY}
                stroke="#f59e0b"
                strokeWidth="2"
                strokeDasharray="2,2"
              />
              <text
                x={cylinderX + cylinderWidth + 30}
                y={apparentMeniscusY + 4}
                fill="#f59e0b"
                fontSize="11"
                fontWeight="bold"
              >
                Parallax Error!
              </text>
            </g>
          )}
        </svg>

        {/* Magnifier Loupe Overlay */}
        {zoomEnabled && clampedVol > 0 && (
          <div className="absolute right-3 top-3 bg-white/95 border-2 border-blue-600 rounded-xl shadow-xl p-3 backdrop-blur z-20 flex flex-col items-center">
            <div className="text-[11px] font-bold text-blue-700 flex items-center gap-1 mb-1.5 uppercase tracking-wide">
              <ZoomIn className="w-3.5 h-3.5 text-blue-600" />
              Meniscus Loupe (3.5x)
            </div>

            <div className="relative w-56 h-36 overflow-hidden rounded-lg bg-slate-900 border border-slate-300 shadow-inner">
              {/* Scaled-up SVG centered at meniscus */}
              <svg
                viewBox={`100 ${baseMeniscusY - 30} 220 60`}
                className="w-full h-full"
              >
                {/* Scaled Liquid */}
                <path
                  d={`
                    M ${cylinderX + 3} ${baseMeniscusY + 80}
                    L ${cylinderX + 3} ${baseMeniscusY - meniscusDepth}
                    Q ${cylinderX + cylinderWidth / 2} ${baseMeniscusY + meniscusDepth} ${cylinderX + cylinderWidth - 3} ${baseMeniscusY - meniscusDepth}
                    L ${cylinderX + cylinderWidth - 3} ${baseMeniscusY + 80}
                    Z
                  `}
                  fill="url(#liquidGrad)"
                />

                {/* Dark bottom curve - apex exactly at baseMeniscusY */}
                <path
                  d={`
                    M ${cylinderX + 8} ${baseMeniscusY - meniscusDepth}
                    Q ${cylinderX + cylinderWidth / 2} ${baseMeniscusY + meniscusDepth} ${cylinderX + cylinderWidth - 8} ${baseMeniscusY - meniscusDepth}
                  `}
                  fill="none"
                  stroke="#020617"
                  strokeWidth="4"
                  strokeLinecap="round"
                />

                {/* Glass wall */}
                <rect
                  x={cylinderX}
                  y={baseMeniscusY - 40}
                  width={cylinderWidth}
                  height={80}
                  fill="url(#glassGrad)"
                  stroke="#94a3b8"
                  strokeWidth="2"
                />

                {/* Visible Ticks */}
                {ticks.map((t, idx) => {
                  if (Math.abs(t.y - baseMeniscusY) > 35) return null;
                  return (
                    <g key={idx}>
                      <line
                        x1={cylinderX}
                        y1={t.y}
                        x2={cylinderX + (t.isMajor ? 28 : t.isMedium ? 18 : 10)}
                        y2={t.y}
                        stroke="#f8fafc"
                        strokeWidth={t.isMajor ? 2.5 : 1.5}
                      />
                      {t.label && (
                        <text
                          x={cylinderX + 32}
                          y={t.y + 4}
                          fill="#38bdf8"
                          fontSize="11"
                          fontWeight="bold"
                          fontFamily="monospace"
                        >
                          {t.label}
                        </text>
                      )}
                    </g>
                  );
                })}

                {/* Red Target Line at bottom of meniscus */}
                <line
                  x1={cylinderX - 10}
                  y1={baseMeniscusY}
                  x2={cylinderX + cylinderWidth + 10}
                  y2={baseMeniscusY}
                  stroke="#e11d48"
                  strokeWidth="1.5"
                  strokeDasharray="2,2"
                />
              </svg>

              {/* Crosshair indicator */}
              <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-none">
                <div className="w-full h-px bg-rose-500/40" />
              </div>
            </div>

            <div className="text-[10px] text-slate-500 mt-1.5 flex items-center gap-1 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 inline-block" />
              Always read at the lowest point of curve
            </div>
          </div>
        )}
      </div>

      {/* Interactive Slider if enabled */}
      {interactive && (
        <div className="w-full mt-3.5 px-1 flex flex-col gap-2 bg-slate-50 p-4 rounded-xl border border-slate-200">
          <div className="flex items-center justify-between text-xs text-slate-700">
            <span className="font-semibold text-slate-800">Adjust Liquid Volume:</span>
            <span className="font-mono text-blue-700 font-bold bg-blue-50 px-2.5 py-0.5 rounded border border-blue-200">
              {volumeMl.toFixed(cylinderType === '10mL' ? 2 : 1)} mL
            </span>
          </div>
          <input
            type="range"
            min={minorStep}
            max={maxVolume}
            step={minorStep / 10}
            value={volumeMl}
            onChange={(e) => onVolumeChange && onVolumeChange(parseFloat(e.target.value))}
            className="w-full accent-blue-600 cursor-pointer h-2 bg-slate-200 rounded-lg"
          />
          <div className="flex justify-between text-[10px] text-slate-400 font-mono font-medium">
            <span>0.0 mL</span>
            <span>{(maxVolume / 2).toFixed(1)} mL</span>
            <span>{maxVolume.toFixed(1)} mL</span>
          </div>
        </div>
      )}
    </div>
  );
};
