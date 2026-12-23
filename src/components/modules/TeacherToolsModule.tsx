import React, { useState } from 'react';
import { RulerInstrument } from '../instruments/RulerInstrument';
import { GraduatedCylinderInstrument } from '../instruments/GraduatedCylinderInstrument';
import { BuretInstrument } from '../instruments/BuretInstrument';
import { BeakerInstrument } from '../instruments/BeakerInstrument';
import {
  Presentation,
  FileSpreadsheet,
  BookMarked,
  Eye,
  EyeOff,
  Printer,
  Sparkles,
  Sliders,
  Ruler,
  FlaskConical,
  Droplets,
} from 'lucide-react';

export const TeacherToolsModule: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'projector' | 'worksheet' | 'reference'>('projector');

  // Projector Demo State
  const [instrument, setInstrument] = useState<'ruler' | 'cylinder' | 'buret' | 'beaker'>('ruler');
  const [demoRulerType, setDemoRulerType] = useState<'fine_1mm' | 'coarse_1cm'>('fine_1mm');
  const [demoLength, setDemoLength] = useState<number>(6.38);

  const [demoCylinderType, setDemoCylinderType] = useState<'100mL' | '10mL'>('100mL');
  const [demoVolume, setDemoVolume] = useState<number>(47.3);

  const [demoBuretReading, setDemoBuretReading] = useState<number>(14.65);
  const [demoBeakerVolume, setDemoBeakerVolume] = useState<number>(125);
  const [demoBeakerType, setDemoBeakerType] = useState<'100mL' | '250mL'>('250mL');

  const [revealAnswer, setRevealAnswer] = useState<boolean>(false);

  // Print worksheet
  const handlePrintWorksheet = () => {
    window.print();
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
              <Presentation className="w-3.5 h-3.5 text-blue-600" />
              Educator & Classroom Presentation Suite
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Teacher Toolkit & Worksheet Generator
            </h1>
            <p className="text-slate-600 text-xs sm:text-sm">
              Project live interactive instruments to your smartboard for class discussion, generate printable quizzes, or review chemistry standards.
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-1.5 mt-6 pt-6 border-t border-slate-100 bg-slate-50/50 -mx-6 sm:-mx-8 -mb-6 sm:-mb-8 p-3 px-6 sm:px-8">
          <button
            onClick={() => setActiveTab('projector')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'projector'
                ? 'bg-white text-blue-700 shadow-xs border border-slate-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Presentation className="w-4 h-4 text-blue-600" />
            1. Smartboard / Projector Mode
          </button>
          <button
            onClick={() => setActiveTab('worksheet')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'worksheet'
                ? 'bg-white text-blue-700 shadow-xs border border-slate-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4 text-blue-600" />
            2. Printable Measurement Worksheet
          </button>
          <button
            onClick={() => setActiveTab('reference')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'reference'
                ? 'bg-white text-blue-700 shadow-xs border border-slate-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <BookMarked className="w-4 h-4 text-blue-600" />
            3. Glassware & Sig Fig Reference Guide
          </button>
        </div>
      </div>

      {/* TAB 1: PROJECTOR MODE */}
      {activeTab === 'projector' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase font-bold text-slate-500 tracking-wider">Select Instrument:</span>
              <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
                <button
                  onClick={() => setInstrument('ruler')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    instrument === 'ruler' ? 'bg-blue-600 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Ruler
                </button>
                <button
                  onClick={() => setInstrument('cylinder')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    instrument === 'cylinder' ? 'bg-blue-600 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Cylinder
                </button>
                <button
                  onClick={() => setInstrument('buret')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    instrument === 'buret' ? 'bg-blue-600 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Buret
                </button>
                <button
                  onClick={() => setInstrument('beaker')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    instrument === 'beaker' ? 'bg-blue-600 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Beaker
                </button>
              </div>
            </div>

            <button
              onClick={() => setRevealAnswer(!revealAnswer)}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                revealAnswer
                  ? 'bg-amber-50 text-amber-800 border border-amber-300 shadow-xs'
                  : 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-300'
              }`}
            >
              {revealAnswer ? <EyeOff className="w-4 h-4 text-amber-600" /> : <Eye className="w-4 h-4 text-blue-600" />}
              {revealAnswer ? 'Hide Class Answer' : 'Reveal Answer to Class'}
            </button>
          </div>

          {/* Instrument Display */}
          <div className="space-y-4">
            {instrument === 'ruler' && (
              <>
                <div className="flex gap-2">
                  <button
                    onClick={() => setDemoRulerType('fine_1mm')}
                    className={`text-xs px-3.5 py-1.5 rounded-lg font-semibold border transition-all cursor-pointer ${
                      demoRulerType === 'fine_1mm' ? 'bg-blue-50 border-blue-300 text-blue-700' : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    0.1 cm (1 mm) Markings
                  </button>
                  <button
                    onClick={() => setDemoRulerType('coarse_1cm')}
                    className={`text-xs px-3.5 py-1.5 rounded-lg font-semibold border transition-all cursor-pointer ${
                      demoRulerType === 'coarse_1cm' ? 'bg-blue-50 border-blue-300 text-blue-700' : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    1 cm Markings
                  </button>
                </div>
                <RulerInstrument
                  lengthCm={demoLength}
                  rulerType={demoRulerType}
                  interactive={true}
                  onLengthChange={setDemoLength}
                  showZoom={false}
                />
              </>
            )}

            {instrument === 'cylinder' && (
              <>
                <div className="flex gap-2">
                  <button
                    onClick={() => setDemoCylinderType('100mL')}
                    className={`text-xs px-3.5 py-1.5 rounded-lg font-semibold border transition-all cursor-pointer ${
                      demoCylinderType === '100mL' ? 'bg-blue-50 border-blue-300 text-blue-700' : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    100 mL Cylinder (1 mL marks)
                  </button>
                  <button
                    onClick={() => setDemoCylinderType('10mL')}
                    className={`text-xs px-3.5 py-1.5 rounded-lg font-semibold border transition-all cursor-pointer ${
                      demoCylinderType === '10mL' ? 'bg-blue-50 border-blue-300 text-blue-700' : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    10 mL Cylinder (0.1 mL marks)
                  </button>
                </div>
                <GraduatedCylinderInstrument
                  volumeMl={demoVolume}
                  cylinderType={demoCylinderType}
                  interactive={true}
                  onVolumeChange={setDemoVolume}
                  showMeniscusLine={true}
                  showZoom={false}
                />
              </>
            )}

            {instrument === 'buret' && (
              <BuretInstrument
                volumeMl={demoBuretReading}
                maxCapacity={50}
                interactive={true}
                onVolumeChange={setDemoBuretReading}
                showMeniscusLine={true}
                showZoom={false}
              />
            )}

            {instrument === 'beaker' && (
              <>
                <div className="flex gap-2">
                  <button
                    onClick={() => setDemoBeakerType('250mL')}
                    className={`text-xs px-3.5 py-1.5 rounded-lg font-semibold border transition-all cursor-pointer ${
                      demoBeakerType === '250mL' ? 'bg-blue-50 border-blue-300 text-blue-700' : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    250 mL Griffin Beaker (25 mL marks)
                  </button>
                  <button
                    onClick={() => setDemoBeakerType('100mL')}
                    className={`text-xs px-3.5 py-1.5 rounded-lg font-semibold border transition-all cursor-pointer ${
                      demoBeakerType === '100mL' ? 'bg-blue-50 border-blue-300 text-blue-700' : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    100 mL Beaker (10 mL marks)
                  </button>
                </div>
                <BeakerInstrument
                  volumeMl={demoBeakerVolume}
                  beakerType={demoBeakerType}
                  interactive={true}
                  onVolumeChange={setDemoBeakerVolume}
                  showMeniscusLine={true}
                  showZoom={false}
                />
              </>
            )}

            {/* Answer Display for Smartboard */}
            {revealAnswer && (
              <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-6 text-center shadow-sm">
                <div className="text-xs uppercase tracking-widest text-emerald-700 font-bold mb-1">
                  Correct Scientific Reading
                </div>
                <div className="text-4xl sm:text-5xl font-mono font-black text-emerald-950">
                  {instrument === 'ruler' && `${demoLength.toFixed(demoRulerType === 'fine_1mm' ? 2 : 1)} cm`}
                  {instrument === 'cylinder' && `${demoVolume.toFixed(demoCylinderType === '10mL' ? 2 : 1)} mL`}
                  {instrument === 'buret' && `${demoBuretReading.toFixed(2)} mL`}
                  {instrument === 'beaker' && `~${Math.round(demoBeakerVolume)} mL`}
                </div>
                <div className="text-xs text-emerald-800 mt-2 max-w-md mx-auto">
                  {instrument === 'buret'
                    ? 'Burets count DOWNWARDS from 0 at the top. The tenths place is certain and the hundredths place is estimated.'
                    : instrument === 'beaker'
                    ? 'Beakers are coarse, approximate volumetric vessels (±5%). Report only to nearest whole mL.'
                    : 'All leading digits represent certain divisions; the final digit is the estimated uncertain place value.'}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: PRINTABLE MEASUREMENT WORKSHEET */}
      {activeTab === 'worksheet' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <div className="text-xs text-slate-600">
              Print-ready formatted worksheet for in-class laboratory quizzes or homework.
            </div>
            <button
              onClick={handlePrintWorksheet}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Print Worksheet
            </button>
          </div>

          {/* Printable Worksheet Card */}
          <div className="bg-white text-slate-900 p-8 rounded-2xl border border-slate-300 shadow-sm font-sans space-y-6">
            <div className="border-b-2 border-slate-900 pb-4 flex justify-between items-end">
              <div>
                <div className="text-xs uppercase font-bold tracking-wider text-slate-600">Chemistry Laboratory Practice</div>
                <h2 className="text-2xl font-bold text-slate-900">
                  Certain & Uncertain Digits Worksheet
                </h2>
              </div>
              <div className="text-right text-xs space-y-1 font-mono">
                <div>Name: ______________________</div>
                <div>Date: _________ Period: _____</div>
              </div>
            </div>

            <p className="text-xs text-slate-700 leading-relaxed italic">
              <strong>Directions:</strong> For each measurement instrument below, identify the smallest marked division,
              state the certain digits, estimate the ONE uncertain digit, and record the complete scientific measurement
              with appropriate units.
            </p>

            <div className="space-y-6">
              {/* Question 1 */}
              <div className="p-4 rounded-xl border border-slate-300 space-y-2">
                <div className="flex justify-between text-xs font-bold text-slate-800">
                  <span>1. Millimeter Metric Ruler (Smallest mark = 0.1 cm)</span>
                  <span>[Object: Magnesium Ribbon, ends at ~5.74 cm]</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-2">
                  <div className="border-b border-dotted border-slate-400 pb-1">Smallest Division: ________</div>
                  <div className="border-b border-dotted border-slate-400 pb-1">Uncertain Digit: _______</div>
                  <div className="border-b border-dotted border-slate-400 pb-1 font-bold">Final Measurement: _______ cm</div>
                </div>
              </div>

              {/* Question 2 */}
              <div className="p-4 rounded-xl border border-slate-300 space-y-2">
                <div className="flex justify-between text-xs font-bold text-slate-800">
                  <span>2. 100 mL Graduated Cylinder (Smallest mark = 1 mL)</span>
                  <span>[Bottom of Meniscus curve is between 43 mL and 44 mL, ~43.7 mL]</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-2">
                  <div className="border-b border-dotted border-slate-400 pb-1">Smallest Division: ________</div>
                  <div className="border-b border-dotted border-slate-400 pb-1">Uncertain Digit: _______</div>
                  <div className="border-b border-dotted border-slate-400 pb-1 font-bold">Final Measurement: _______ mL</div>
                </div>
              </div>

              {/* Question 3 */}
              <div className="p-4 rounded-xl border border-slate-300 space-y-2">
                <div className="flex justify-between text-xs font-bold text-slate-800">
                  <span>3. 50 mL Titration Buret (Smallest mark = 0.1 mL, scale counts DOWNWARDS)</span>
                  <span>[Meniscus bottom is between 14.6 mL and 14.7 mL, ~14.65 mL]</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-2">
                  <div className="border-b border-dotted border-slate-400 pb-1">Smallest Division: ________</div>
                  <div className="border-b border-dotted border-slate-400 pb-1">Uncertain Digit (hundredths): _______</div>
                  <div className="border-b border-dotted border-slate-400 pb-1 font-bold">Final Measurement: _______ mL</div>
                </div>
              </div>

              {/* Question 4 */}
              <div className="p-4 rounded-xl border border-slate-300 space-y-2">
                <div className="flex justify-between text-xs font-bold text-slate-800">
                  <span>4. 250 mL Griffin Beaker (Coarse graduations = 25 mL, ±5% tolerance)</span>
                  <span>[Liquid level is approximately at the 125 mL line]</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-2">
                  <div className="border-b border-dotted border-slate-400 pb-1">Instrument Type: Approximate</div>
                  <div className="border-b border-dotted border-slate-400 pb-1">Smallest Marked Division: 25 mL</div>
                  <div className="border-b border-dotted border-slate-400 pb-1 font-bold">Approximate Volume: ~_______ mL</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: REFERENCE TABLE */}
      {activeTab === 'reference' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <h2 className="text-xl font-bold text-slate-900 mb-2">High School Chemistry Measurement Reference Guide</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border border-slate-200">
              <thead className="bg-slate-50 text-slate-700 uppercase font-mono border-b border-slate-200">
                <tr>
                  <th className="p-3 border-r border-slate-200">Instrument</th>
                  <th className="p-3 border-r border-slate-200">Smallest Marked Division</th>
                  <th className="p-3 border-r border-slate-200">Estimated Uncertain Digit</th>
                  <th className="p-3 border-r border-slate-200">Example Record</th>
                  <th className="p-3">Precision Uncertainty</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-700 font-mono">
                <tr>
                  <td className="p-3 font-sans font-bold text-slate-900 border-r border-slate-200">50 mL Buret</td>
                  <td className="p-3 text-blue-700 border-r border-slate-200">0.1 mL (counts downward)</td>
                  <td className="p-3 text-orange-700 border-r border-slate-200">Hundredths place (0.01 mL)</td>
                  <td className="p-3 text-emerald-700 font-bold border-r border-slate-200">18.35 mL</td>
                  <td className="p-3">±0.01 mL</td>
                </tr>
                <tr>
                  <td className="p-3 font-sans font-bold text-slate-900 border-r border-slate-200">10 mL Graduated Cylinder</td>
                  <td className="p-3 text-blue-700 border-r border-slate-200">0.1 mL</td>
                  <td className="p-3 text-orange-700 border-r border-slate-200">Hundredths place (0.01 mL)</td>
                  <td className="p-3 text-emerald-700 font-bold border-r border-slate-200">7.28 mL</td>
                  <td className="p-3">±0.01 mL</td>
                </tr>
                <tr>
                  <td className="p-3 font-sans font-bold text-slate-900 border-r border-slate-200">100 mL Graduated Cylinder</td>
                  <td className="p-3 text-blue-700 border-r border-slate-200">1 mL</td>
                  <td className="p-3 text-orange-700 border-r border-slate-200">Tenths place (0.1 mL)</td>
                  <td className="p-3 text-emerald-700 font-bold border-r border-slate-200">46.3 mL</td>
                  <td className="p-3">±0.1 mL</td>
                </tr>
                <tr>
                  <td className="p-3 font-sans font-bold text-slate-900 border-r border-slate-200">Millimeter Metric Ruler</td>
                  <td className="p-3 text-blue-700 border-r border-slate-200">0.1 cm (1 mm)</td>
                  <td className="p-3 text-orange-700 border-r border-slate-200">Hundredths place (0.01 cm)</td>
                  <td className="p-3 text-emerald-700 font-bold border-r border-slate-200">5.42 cm</td>
                  <td className="p-3">±0.01 cm</td>
                </tr>
                <tr>
                  <td className="p-3 font-sans font-bold text-slate-900 border-r border-slate-200">Coarse Ruler</td>
                  <td className="p-3 text-blue-700 border-r border-slate-200">1 cm</td>
                  <td className="p-3 text-orange-700 border-r border-slate-200">Tenths place (0.1 cm)</td>
                  <td className="p-3 text-emerald-700 font-bold border-r border-slate-200">6.4 cm</td>
                  <td className="p-3">±0.1 cm</td>
                </tr>
                <tr>
                  <td className="p-3 font-sans font-bold text-slate-900 border-r border-slate-200">250 mL Griffin Beaker</td>
                  <td className="p-3 text-blue-700 border-r border-slate-200">25 mL (approximate lines)</td>
                  <td className="p-3 text-orange-700 border-r border-slate-200">Coarse visual estimate (~5 mL)</td>
                  <td className="p-3 text-emerald-700 font-bold border-r border-slate-200">~125 mL</td>
                  <td className="p-3">±5% (approximate)</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
