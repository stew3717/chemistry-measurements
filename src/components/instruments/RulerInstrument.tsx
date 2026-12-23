import React, { useState } from 'react';
import { RulerPrecisionType } from '../../types/measurement';
import { ZoomIn, Eye, HelpCircle } from 'lucide-react';

interface RulerInstrumentProps {
  lengthCm: number;
  rulerType?: RulerPrecisionType;
  objectName?: string;
  objectColor?: string;
  interactive?: boolean;
  onLengthChange?: (newLength: number) => void;
  showGuideLine?: boolean;
  showZoom?: boolean;
  maxCm?: number;
  highlightZones?: boolean;
}

export const RulerInstrument: React.FC<RulerInstrumentProps> = ({
  lengthCm,
  rulerType = 'fine_1mm',
  objectName = 'Metal Specimen Strip',
  objectColor = '#38bdf8',
  interactive = false,
  onLengthChange,
  showGuideLine = true,
  showZoom = false,
  maxCm = 10,
  highlightZones = false,
}) => {
  const [zoomEnabled, setZoomEnabled] = useState(showZoom);
  const [showHelperGrid, setShowHelperGrid] = useState(false);

  // SVG viewBox settings
  const width = 760;
  const height = 240;
  const paddingX = 40;
  const rulerTop = 110;
  const rulerHeight = 85;
  const objectTop = 45;
  const objectHeight = 55;

  const usableWidth = width - paddingX * 2;
  const pixelsPerCm = usableWidth / maxCm;

  const objectWidthPx = Math.max(0, Math.min(lengthCm * pixelsPerCm, usableWidth));
  const objectEndPx = paddingX + objectWidthPx;

  // Smallest division
  const smallestDiv = rulerType === 'fine_1mm' ? 0.1 : rulerType === 'medium_0_5cm' ? 0.5 : 1.0;

  // Calculate ticks
  const ticks: { x: number; height: number; label?: string; isMajor: boolean; isMedium?: boolean }[] = [];

  const totalSteps = Math.round(maxCm / (rulerType === 'fine_1mm' ? 0.1 : rulerType === 'medium_0_5cm' ? 0.1 : 0.5));
  const stepSize = rulerType === 'fine_1mm' ? 0.1 : rulerType === 'medium_0_5cm' ? 0.1 : 0.5;

  for (let cm = 0; cm <= maxCm + 0.001; cm = +(cm + (rulerType === 'fine_1mm' ? 0.1 : rulerType === 'medium_0_5cm' ? 0.5 : 1.0)).toFixed(2)) {
    const x = paddingX + cm * pixelsPerCm;
    const isWhole = Math.abs(cm - Math.round(cm)) < 0.001;
    const isHalf = Math.abs(cm % 1 - 0.5) < 0.001;

    if (rulerType === 'coarse_1cm') {
      if (isWhole) {
        ticks.push({ x, height: 26, label: `${Math.round(cm)}`, isMajor: true });
      }
    } else if (rulerType === 'medium_0_5cm') {
      if (isWhole) {
        ticks.push({ x, height: 26, label: `${Math.round(cm)}`, isMajor: true });
      } else if (isHalf) {
        ticks.push({ x, height: 18, isMajor: false, isMedium: true });
      }
    } else {
      // Fine 1mm
      if (isWhole) {
        ticks.push({ x, height: 28, label: `${Math.round(cm)}`, isMajor: true });
      } else if (isHalf) {
        ticks.push({ x, height: 20, isMajor: false, isMedium: true });
      } else {
        ticks.push({ x, height: 12, isMajor: false });
      }
    }
  }

  // Handle drag if interactive
  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (onLengthChange) {
      onLengthChange(parseFloat(e.target.value));
    }
  };

  // Certain mark calculation
  const floorMark = Math.floor(lengthCm / smallestDiv) * smallestDiv;
  const ceilMark = floorMark + smallestDiv;
  const floorX = paddingX + floorMark * pixelsPerCm;
  const ceilX = paddingX + Math.min(ceilMark, maxCm) * pixelsPerCm;

  return (
    <div className="flex flex-col items-center select-none w-full bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
      {/* Top Header Bar */}
      <div className="flex flex-wrap items-center justify-between w-full mb-3.5 gap-2 px-1">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse" />
            {rulerType === 'coarse_1cm'
              ? 'Coarse Ruler (Markings: 1 cm)'
              : rulerType === 'medium_0_5cm'
              ? 'Half-cm Ruler (Markings: 0.5 cm)'
              : 'Standard Metric Ruler (Markings: 0.1 cm / 1 mm)'}
          </span>
          <span className="text-xs text-slate-500 font-sans hidden sm:inline">
            Specimen: <span className="text-slate-800 font-semibold">{objectName}</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowHelperGrid(!showHelperGrid)}
            className={`text-xs px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors border font-medium ${
              showHelperGrid
                ? 'bg-amber-50 text-amber-800 border-amber-300'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
            }`}
            title="Show tenth-division estimation guide"
          >
            <Eye className="w-3.5 h-3.5 text-slate-500" />
            {showHelperGrid ? 'Hide 10-Part Guide' : 'Show 10-Part Guide'}
          </button>
          <button
            onClick={() => setZoomEnabled(!zoomEnabled)}
            className={`text-xs px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors border font-medium ${
              zoomEnabled
                ? 'bg-blue-50 text-blue-700 border-blue-300 font-semibold'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <ZoomIn className="w-3.5 h-3.5 text-blue-600" />
            {zoomEnabled ? 'Magnifier Active' : 'Magnify Edge'}
          </button>
        </div>
      </div>

      {/* SVG Canvas */}
      <div className="relative w-full overflow-hidden bg-slate-50 rounded-xl border border-slate-200 p-2 flex justify-center shadow-inner">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto max-w-[760px]"
        >
          {/* Definitions */}
          <defs>
            <linearGradient id="rulerWoodGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fef9c3" />
              <stop offset="30%" stopColor="#fef08a" />
              <stop offset="85%" stopColor="#fde047" />
              <stop offset="100%" stopColor="#eab308" />
            </linearGradient>

            <linearGradient id="metalObjectGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#bae6fd" />
              <stop offset="50%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#0284c7" />
            </linearGradient>

            <pattern id="rulerTexture" width="100" height="20" patternUnits="userSpaceOnUse">
              <line x1="0" y1="5" x2="100" y2="5" stroke="#fef08a" strokeWidth="0.5" strokeOpacity="0.4" />
              <line x1="0" y1="12" x2="100" y2="12" stroke="#ca8a04" strokeWidth="0.5" strokeOpacity="0.15" />
            </pattern>
          </defs>

          {/* Background Grid subtle */}
          <line x1={paddingX} y1={0} x2={paddingX} y2={height} stroke="#cbd5e1" strokeWidth="1" strokeDasharray="3,3" />

          {/* Highlight Zone between certain marks */}
          {highlightZones && (
            <rect
              x={floorX}
              y={rulerTop}
              width={Math.max(1, ceilX - floorX)}
              height={rulerHeight}
              fill="rgba(59, 130, 246, 0.15)"
              stroke="#2563eb"
              strokeWidth="1.5"
              strokeDasharray="2,2"
            />
          )}

          {/* Object to be measured */}
          <g>
            {/* Object body */}
            <rect
              x={paddingX}
              y={objectTop}
              width={objectWidthPx}
              height={objectHeight}
              rx={3}
              fill={objectColor.startsWith('#') ? objectColor : 'url(#metalObjectGrad)'}
              stroke="#0369a1"
              strokeWidth="1.5"
            />
            {/* Object bevel highlights */}
            <rect
              x={paddingX + 2}
              y={objectTop + 3}
              width={Math.max(0, objectWidthPx - 4)}
              height={4}
              fill="#ffffff"
              fillOpacity={0.4}
              rx={2}
            />
            {/* Object Label */}
            {objectWidthPx > 80 && (
              <text
                x={paddingX + objectWidthPx / 2}
                y={objectTop + objectHeight / 2 + 5}
                fill="#0f172a"
                fontSize="12"
                fontWeight="700"
                fontFamily="sans-serif"
                textAnchor="middle"
                opacity={0.85}
              >
                {objectName}
              </text>
            )}

            {/* Zero alignment indicator */}
            <line
              x1={paddingX}
              y1={objectTop - 8}
              x2={paddingX}
              y2={objectTop + objectHeight + 5}
              stroke="#e11d48"
              strokeWidth="1.5"
            />
            <polygon
              points={`${paddingX},${objectTop - 12} ${paddingX - 4},${objectTop - 18} ${paddingX + 4},${objectTop - 18}`}
              fill="#e11d48"
            />
            <text x={paddingX} y={objectTop - 22} fill="#e11d48" fontSize="10" fontWeight="bold" textAnchor="middle">
              ALIGN 0
            </text>
          </g>

          {/* Ruler Body */}
          <rect
            x={paddingX - 10}
            y={rulerTop}
            width={usableWidth + 20}
            height={rulerHeight}
            rx={4}
            fill="url(#rulerWoodGrad)"
            stroke="#a16207"
            strokeWidth="1.5"
          />
          <rect
            x={paddingX - 10}
            y={rulerTop}
            width={usableWidth + 20}
            height={rulerHeight}
            rx={4}
            fill="url(#rulerTexture)"
          />

          {/* Unit Label */}
          <text
            x={paddingX + usableWidth + 2}
            y={rulerTop + 45}
            fill="#713f12"
            fontSize="14"
            fontWeight="bold"
            fontFamily="monospace"
          >
            cm
          </text>
          <text
            x={paddingX + 8}
            y={rulerTop + 55}
            fill="#854d0e"
            fontSize="10"
            fontWeight="600"
            fontFamily="sans-serif"
          >
            METRIC
          </text>

          {/* Ruler Ticks and Numbers */}
          {ticks.map((tick, i) => (
            <g key={i}>
              <line
                x1={tick.x}
                y1={rulerTop}
                x2={tick.x}
                y2={rulerTop + tick.height}
                stroke="#1e293b"
                strokeWidth={tick.isMajor ? 1.8 : tick.isMedium ? 1.2 : 0.8}
              />
              {tick.label && (
                <text
                  x={tick.x}
                  y={rulerTop + tick.height + 15}
                  fill="#0f172a"
                  fontSize="13"
                  fontWeight="bold"
                  textAnchor="middle"
                  fontFamily="sans-serif"
                >
                  {tick.label}
                </text>
              )}
            </g>
          ))}

          {/* Helper 10-part estimation grid between floor and ceiling tick */}
          {showHelperGrid && (
            <g>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((fraction) => {
                const subX = floorX + (ceilX - floorX) * (fraction / 10);
                return (
                  <line
                    key={fraction}
                    x1={subX}
                    y1={rulerTop}
                    x2={subX}
                    y2={rulerTop + 6}
                    stroke="#2563eb"
                    strokeWidth="1"
                    strokeDasharray="1,1"
                  />
                );
              })}
            </g>
          )}

          {/* Measurement Guide Line at object end */}
          {showGuideLine && (
            <g>
              <line
                x1={objectEndPx}
                y1={objectTop - 5}
                x2={objectEndPx}
                y2={rulerTop + 35}
                stroke="#e11d48"
                strokeWidth="1.5"
                strokeDasharray="3,2"
              />
              {/* Arrow pointer */}
              <polygon
                points={`${objectEndPx},${rulerTop - 2} ${objectEndPx - 5},${rulerTop - 10} ${objectEndPx + 5},${rulerTop - 10}`}
                fill="#e11d48"
              />
            </g>
          )}
        </svg>

        {/* Magnifier Lens Overlay */}
        {zoomEnabled && (
          <div className="absolute right-4 top-4 bg-white/95 border-2 border-blue-600 rounded-xl shadow-xl p-3 backdrop-blur z-20 flex flex-col items-center">
            <div className="text-[11px] font-bold text-blue-700 flex items-center gap-1 mb-1.5 uppercase tracking-wide">
              <ZoomIn className="w-3.5 h-3.5 text-blue-600" />
              Edge Magnifier (4x)
            </div>
            <div className="relative w-56 h-28 overflow-hidden rounded-lg bg-amber-50 border border-amber-200 shadow-inner">
              {/* Enlarged ruler edge view */}
              <div
                className="absolute top-0 h-full flex"
                style={{
                  width: `${pixelsPerCm * maxCm * 4}px`,
                  left: `calc(50% - ${lengthCm * pixelsPerCm * 4}px)`,
                }}
              >
                {/* Object bar */}
                <div
                  className="h-10 bg-sky-500 border-r-2 border-slate-900"
                  style={{ width: `${lengthCm * pixelsPerCm * 4}px` }}
                />

                {/* Simulated magnified ticks */}
                <svg className="absolute bottom-0 left-0 w-full h-16 pointer-events-none">
                  {ticks.map((t, idx) => {
                    const magnifiedX = (t.x - paddingX) * 4;
                    return (
                      <g key={idx}>
                        <line
                          x1={magnifiedX}
                          y1={0}
                          x2={magnifiedX}
                          y2={t.isMajor ? 26 : t.isMedium ? 18 : 12}
                          stroke="#1e293b"
                          strokeWidth={t.isMajor ? 2.5 : 1.5}
                        />
                        {t.label && (
                          <text
                            x={magnifiedX}
                            y={42}
                            fill="#0f172a"
                            fontSize="14"
                            fontWeight="bold"
                            textAnchor="middle"
                          >
                            {t.label}
                          </text>
                        )}
                      </g>
                    );
                  })}
                  {/* Magnified Red Cursor */}
                  <line
                    x1={lengthCm * pixelsPerCm * 4}
                    y1={0}
                    x2={lengthCm * pixelsPerCm * 4}
                    y2={64}
                    stroke="#e11d48"
                    strokeWidth="2"
                  />
                </svg>
              </div>

              {/* Center Crosshair in Lens */}
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                <div className="w-0.5 h-full bg-rose-600/80 shadow" />
              </div>
            </div>
            <span className="text-[10px] text-slate-500 mt-1.5 font-medium">
              Estimate 1 digit between marks (0 to 9)
            </span>
          </div>
        )}
      </div>

      {/* Interactive Slider if enabled */}
      {interactive && (
        <div className="w-full mt-3.5 px-1 flex flex-col gap-2 bg-slate-50 p-4 rounded-xl border border-slate-200">
          <div className="flex items-center justify-between text-xs text-slate-700">
            <span className="font-semibold text-slate-800">
              Adjust Specimen Length:
            </span>
            <span className="font-mono text-blue-700 font-bold bg-blue-50 px-2.5 py-0.5 rounded border border-blue-200">
              {lengthCm.toFixed(2)} cm (Interactive)
            </span>
          </div>
          <input
            type="range"
            min="0.5"
            max={maxCm - 0.5}
            step="0.01"
            value={lengthCm}
            onChange={handleSliderChange}
            className="w-full accent-blue-600 cursor-pointer h-2 bg-slate-200 rounded-lg"
          />
          <div className="flex justify-between text-[10px] text-slate-400 font-mono font-medium">
            <span>0.50 cm</span>
            <span>{(maxCm / 2).toFixed(2)} cm</span>
            <span>{(maxCm - 0.5).toFixed(2)} cm</span>
          </div>
        </div>
      )}
    </div>
  );
};
