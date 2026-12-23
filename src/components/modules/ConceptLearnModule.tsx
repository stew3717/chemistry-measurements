import React, { useState, useEffect } from 'react';
import { RulerInstrument } from '../instruments/RulerInstrument';
import { GraduatedCylinderInstrument } from '../instruments/GraduatedCylinderInstrument';
import { BuretInstrument } from '../instruments/BuretInstrument';
import { BeakerInstrument } from '../instruments/BeakerInstrument';
import { StudentStats } from '../../types/measurement';
import {
  BookOpen,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Eye,
  ArrowRight,
  ArrowLeft,
  Sliders,
  Scale,
  FlaskConical,
  Ruler,
  Droplets,
  ArrowDown,
  Lock,
  Check,
  X,
} from 'lucide-react';

interface ConceptLearnModuleProps {
  stats: StudentStats;
  onUpdateStats: (newStats: StudentStats) => void;
  onStartPractice: () => void;
}

export const ConceptLearnModule: React.FC<ConceptLearnModuleProps> = ({
  stats,
  onUpdateStats,
  onStartPractice,
}) => {
  const [activeTab, setActiveTab] = useState<'concept' | 'meniscus' | 'sandbox' | 'pitfalls'>('concept');

  const ALL_LEARN_TABS = ['concept', 'meniscus', 'sandbox', 'pitfalls'] as const;
  type LearnTabType = (typeof ALL_LEARN_TABS)[number];

  const ALL_GLASSWARE = ['cylinder', 'buret', 'beaker'] as const;
  type GlasswareType = (typeof ALL_GLASSWARE)[number];

  const exploredTabs = stats.exploredLearnTabs || ['concept'];
  const exploredGlassware = stats.exploredGlassware || ['cylinder'];
  const isGlasswareComplete = ALL_GLASSWARE.every((g) => exploredGlassware.includes(g));
  const isPart2Complete = exploredTabs.includes('meniscus') && isGlasswareComplete;
  const isLearnComplete = ALL_LEARN_TABS.every((t) => exploredTabs.includes(t)) && isGlasswareComplete;
  const exploredCount = [
    exploredTabs.includes('concept'),
    isPart2Complete,
    exploredTabs.includes('sandbox'),
    exploredTabs.includes('pitfalls'),
  ].filter(Boolean).length;

  const [glasswareLockedNotice, setGlasswareLockedNotice] = useState(false);

  // Track initial tab and glassware on mount
  useEffect(() => {
    const currentTabs = stats.exploredLearnTabs || [];
    const currentGlass = stats.exploredGlassware || [];
    let updated = false;
    let newTabs = [...currentTabs];
    let newGlass = [...currentGlass];

    if (!newTabs.includes('concept')) {
      newTabs.push('concept');
      updated = true;
    }
    if (!newGlass.includes('cylinder')) {
      newGlass.push('cylinder');
      updated = true;
    }

    if (updated) {
      onUpdateStats({
        ...stats,
        exploredLearnTabs: newTabs,
        exploredGlassware: newGlass,
      });
    }
  }, []);

  const handleTabChange = (tab: LearnTabType) => {
    // If trying to go to sandbox or pitfalls before Part 2 is complete, block and show notice
    if ((tab === 'sandbox' || tab === 'pitfalls') && !isPart2Complete) {
      setGlasswareLockedNotice(true);
      return;
    }

    setActiveTab(tab);
    const current = stats.exploredLearnTabs || [];
    if (!current.includes(tab)) {
      onUpdateStats({ ...stats, exploredLearnTabs: [...current, tab] });
    }
  };

  const handleGlasswareSelect = (gw: GlasswareType) => {
    setMeniscusGlassware(gw);
    const current = stats.exploredGlassware || [];
    if (!current.includes(gw)) {
      const nextGlass = [...current, gw];
      onUpdateStats({
        ...stats,
        exploredGlassware: nextGlass,
      });
    }
  };

  // Sandbox state
  const [sandboxInstrument, setSandboxInstrument] = useState<'ruler' | 'cylinder' | 'buret' | 'beaker'>('ruler');
  const [rulerType, setRulerType] = useState<'fine_1mm' | 'coarse_1cm'>('fine_1mm');
  const [sandboxRulerLength, setSandboxRulerLength] = useState<number>(4.73);

  const [cylinderType, setCylinderType] = useState<'100mL' | '10mL'>('100mL');
  const [sandboxCylinderVolume, setSandboxCylinderVolume] = useState<number>(36.7);

  const [sandboxBuretReading, setSandboxBuretReading] = useState<number>(24.35);
  const [sandboxBeakerVolume, setSandboxBeakerVolume] = useState<number>(135);
  const [sandboxBeakerType, setSandboxBeakerType] = useState<'100mL' | '250mL'>('250mL');

  // Meniscus tab sub-view
  const [meniscusGlassware, setMeniscusGlassware] = useState<'cylinder' | 'buret' | 'beaker'>('cylinder');
  const [parallaxAngle, setParallaxAngle] = useState<'eye_level' | 'from_above' | 'from_below'>('eye_level');

  // Calculation helpers for sandbox
  const getRulerBreakdown = () => {
    const isFine = rulerType === 'fine_1mm';
    const smallestDiv = isFine ? 0.1 : 1.0;
    const formatted = sandboxRulerLength.toFixed(isFine ? 2 : 1);
    const certainPart = formatted.slice(0, -1);
    const uncertainPart = formatted.slice(-1);
    return {
      smallestDiv,
      formatted,
      certainPart,
      uncertainPart,
      unit: 'cm',
      decimalPlaces: isFine ? 2 : 1,
      explanation: isFine
        ? 'Markings are every 0.1 cm (1 mm). The digits in whole cm and tenths are CERTAIN. You estimate the hundredths digit (0.01 cm).'
        : 'Markings are every 1 cm. The whole cm digit is CERTAIN. You estimate the tenths digit (0.1 cm).',
    };
  };

  const getCylinderBreakdown = () => {
    const is10 = cylinderType === '10mL';
    const smallestDiv = is10 ? 0.1 : 1.0;
    const formatted = sandboxCylinderVolume.toFixed(is10 ? 2 : 1);
    const certainPart = formatted.slice(0, -1);
    const uncertainPart = formatted.slice(-1);
    return {
      smallestDiv,
      formatted,
      certainPart,
      uncertainPart,
      unit: 'mL',
      decimalPlaces: is10 ? 2 : 1,
      explanation: is10
        ? 'Smallest lines are 0.1 mL. You are certain of the tenths place and estimate the hundredths place (0.01 mL).'
        : 'Smallest lines are 1 mL. You are certain of whole mL and estimate the tenths place (0.1 mL).',
    };
  };

  const getBuretBreakdown = () => {
    const smallestDiv = 0.1;
    const formatted = sandboxBuretReading.toFixed(2);
    const certainPart = formatted.slice(0, -1);
    const uncertainPart = formatted.slice(-1);
    return {
      smallestDiv,
      formatted,
      certainPart,
      uncertainPart,
      unit: 'mL',
      decimalPlaces: 2,
      explanation:
        'Burets have markings every 0.1 mL and increase downwards. The tenths place is CERTAIN. You estimate the hundredths digit (0.01 mL) at the bottom of the meniscus.',
    };
  };

  const getBeakerBreakdown = () => {
    const smallestDiv = sandboxBeakerType === '100mL' ? 10 : 25;
    const formatted = `${Math.round(sandboxBeakerVolume)}`;
    const certainPart = sandboxBeakerType === '100mL' ? `${Math.floor(sandboxBeakerVolume / 10) * 10}` : `${Math.floor(sandboxBeakerVolume / 25) * 25}`;
    return {
      smallestDiv,
      formatted,
      certainPart,
      uncertainPart: '±5',
      unit: 'mL',
      decimalPlaces: 0,
      explanation:
        `Beakers are approximate volumetric containers with coarse ${smallestDiv} mL lines. You can only roughly estimate the single-digit volume (~±5 mL uncertainty).`,
    };
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Hero Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm relative overflow-hidden space-y-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              High School Chemistry Foundations
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Certain vs. Uncertain Digits & Meniscus Mastery
            </h1>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              In scientific practice, no measurement is an infinite decimal. Every valid measurement consists of{' '}
              <strong className="text-blue-700 font-semibold">all certain digits</strong> read directly from markings plus{' '}
              <strong className="text-orange-600 font-semibold">exactly ONE estimated (uncertain) digit</strong>!
            </p>
          </div>

          {/* Top Action Button */}
          {isLearnComplete ? (
            <button
              onClick={onStartPractice}
              className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider shadow-sm flex items-center gap-2 transition-all shrink-0 cursor-pointer animate-pulse"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Start Practice Lab</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <div className="px-4 py-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 font-medium text-xs shadow-2xs flex items-center gap-2.5 shrink-0">
              <Lock className="w-4 h-4 text-amber-600 shrink-0" />
              <div>
                <span className="font-bold">Practice Lab Locked</span>
                <p className="text-[11px] text-amber-700">Explore all 4 parts ({exploredCount}/4)</p>
              </div>
            </div>
          )}
        </div>

        {/* Pre-Lab Requirement Progress Banner */}
        <div
          className={`p-4 rounded-xl border transition-all ${
            isLearnComplete
              ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
              : 'bg-amber-50/70 border-amber-200 text-amber-950'
          }`}
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5">
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${
                  isLearnComplete
                    ? 'bg-emerald-200 text-emerald-800'
                    : 'bg-amber-200 text-amber-900'
                }`}
              >
                {isLearnComplete ? <Check className="w-4 h-4" /> : <Lock className="w-3.5 h-3.5" />}
              </div>
              <div>
                <div className="font-bold text-xs sm:text-sm flex items-center gap-2">
                  <span>{isLearnComplete ? 'Practice Lab Unlocked!' : 'Pre-Lab Learning Requirement'}</span>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                      isLearnComplete
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : 'bg-amber-100 text-amber-900 border border-amber-300'
                    }`}
                  >
                    {exploredCount} of 4 Parts Explored
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  {isLearnComplete
                    ? '🎉 All 4 learning sections have been reviewed! You can now access the 02 Practice Lab.'
                    : 'Click through each part below to review fundamental measurement rules before beginning the lab.'}
                </p>
              </div>
            </div>

            {/* Mini Progress Bar */}
            <div className="w-full sm:w-36 shrink-0">
              <div className="flex items-center justify-between text-[10px] font-bold text-slate-500 mb-1">
                <span>Progress</span>
                <span>{Math.round((exploredCount / 4) * 100)}%</span>
              </div>
              <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    isLearnComplete ? 'bg-emerald-600' : 'bg-amber-500'
                  }`}
                  style={{ width: `${(exploredCount / 4) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100 bg-slate-50/50 -mx-6 sm:-mx-8 -mb-6 sm:-mb-8 p-3 px-6 sm:px-8">
          {[
            { id: 'concept', num: '1', title: 'The Fundamental Rule', icon: BookOpen, locked: false },
            { id: 'meniscus', num: '2', title: 'Meniscus, Burets & Beakers', icon: Eye, locked: false },
            { id: 'sandbox', num: '3', title: 'Interactive Sandbox', icon: Sliders, locked: !isPart2Complete },
            { id: 'pitfalls', num: '4', title: 'Common Pitfalls & Zeros', icon: AlertCircle, locked: !isPart2Complete },
          ].map((tab) => {
            const isTabActive = activeTab === tab.id;
            const isTabExplored = exploredTabs.includes(tab.id as any);
            const isPartComplete = tab.id === 'meniscus' ? isPart2Complete : isTabExplored;
            const isLocked = tab.locked;
            const Icon = tab.icon;

            return (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id as LearnTabType)}
                title={
                  isLocked
                    ? `Locked: Complete Part 2 (examine all 3 glassware types) first (${exploredGlassware.length}/3 done)`
                    : `${tab.num}. ${tab.title}`
                }
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                  isTabActive
                    ? 'bg-white text-blue-700 shadow-xs border border-slate-200 font-bold ring-1 ring-blue-500/20'
                    : isLocked
                    ? 'text-slate-400 bg-slate-100/60 hover:bg-slate-100 hover:text-slate-600 border border-slate-200/40'
                    : isPartComplete
                    ? 'text-slate-700 bg-white/70 hover:bg-white hover:text-slate-900 border border-slate-200/60'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {isLocked ? (
                  <Lock className="w-3.5 h-3.5 text-amber-500" />
                ) : (
                  <Icon className={`w-3.5 h-3.5 ${isTabActive ? 'text-blue-600' : 'text-slate-400'}`} />
                )}
                <span>
                  {tab.num}. {tab.title}
                </span>
                {isLocked ? (
                  <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-1.5 py-0.2 rounded-full">
                    Locked
                  </span>
                ) : isPartComplete ? (
                  <span className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </span>
                ) : (
                  <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: THE FUNDAMENTAL RULE */}
      {activeTab === 'concept' && (
        <div className="space-y-6">
          {/* Big Visual Equation Card */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2.5">
              <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-blue-50 text-blue-700 text-xs font-bold border border-blue-200">
                ★
              </span>
              The Golden Rule of Scientific Measurement
            </h2>

            <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col md:flex-row items-center justify-center gap-4 text-center my-4">
              <div className="flex-1 bg-white p-5 rounded-xl border border-blue-200 shadow-2xs">
                <div className="text-[10px] uppercase tracking-wider text-blue-600 font-bold mb-1">
                  Step 1: Read All Marks
                </div>
                <div className="text-xl sm:text-2xl font-bold text-blue-900">Certain Digits</div>
                <div className="text-xs text-slate-500 mt-1">
                  Digits read directly with 100% certainty from graduation marks
                </div>
              </div>

              <div className="text-2xl font-bold text-slate-400">+</div>

              <div className="flex-1 bg-white p-5 rounded-xl border border-orange-200 shadow-2xs">
                <div className="text-[10px] uppercase tracking-wider text-orange-600 font-bold mb-1">
                  Step 2: Estimate 1 Place Past
                </div>
                <div className="text-xl sm:text-2xl font-bold text-orange-900">1 Uncertain Digit</div>
                <div className="text-xs text-slate-500 mt-1">
                  Estimated distance fraction (0-9) between the two closest markings
                </div>
              </div>

              <div className="text-2xl font-bold text-slate-400">=</div>

              <div className="flex-1 bg-white p-5 rounded-xl border border-emerald-200 shadow-2xs">
                <div className="text-[10px] uppercase tracking-wider text-emerald-600 font-bold mb-1">
                  Result
                </div>
                <div className="text-xl sm:text-2xl font-bold text-emerald-900">Valid Scientific Value</div>
                <div className="text-xs text-slate-500 mt-1">
                  Contains all significant figures permitted by the instrument
                </div>
              </div>
            </div>

            {/* Side-by-side comparison of 2 rulers with real pictures */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
              {/* Coarse Ruler Example */}
              <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-bold text-slate-800">Instrument A: Coarse Ruler (1 cm marks)</span>
                    <span className="text-xs bg-amber-50 text-amber-800 px-2.5 py-0.5 rounded border border-amber-200 font-medium">
                      Precision: ±0.1 cm
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed mb-3">
                    Smallest marked division is <strong>1 cm</strong>. Since markings are only every whole cm, the{' '}
                    <span className="text-blue-700 font-bold">4</span> is certain. You estimate the tenths place (e.g.{' '}
                    <span className="text-orange-600 font-bold">.7</span>).
                  </p>

                  {/* Visual Picture of Ruler A */}
                  <div className="bg-white rounded-xl p-2.5 border border-slate-200 shadow-2xs overflow-hidden mb-3">
                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 flex items-center justify-between">
                      <span>Visual Scale: Instrument A</span>
                      <span className="font-mono text-blue-700">1 cm spacing</span>
                    </div>
                    <RulerInstrument
                      lengthCm={4.7}
                      rulerType="coarse_1cm"
                      objectName="Specimen Strip A"
                      objectColor="#38bdf8"
                      interactive={false}
                      showGuideLine={true}
                      showZoom={false}
                      maxCm={7}
                    />
                  </div>

                  <div className="p-3 bg-white rounded-lg text-center font-mono text-lg border border-slate-200 shadow-2xs">
                    Recorded Measurement = <span className="text-blue-700 font-bold">4</span>.
                    <span className="text-orange-600 font-bold">7</span> cm
                  </div>
                </div>
                <div className="text-[11px] text-slate-500 pt-2.5 border-t border-slate-200 flex items-center justify-between">
                  <span>Certain: <strong className="text-blue-700">4</strong> | Estimated: <strong className="text-orange-600">0.7</strong></span>
                  <span>Total Sig Figs: <strong className="text-slate-800">2</strong></span>
                </div>
              </div>

              {/* Fine Ruler Example */}
              <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-bold text-slate-800">Instrument B: Metric Ruler (0.1 cm marks)</span>
                    <span className="text-xs bg-blue-50 text-blue-800 px-2.5 py-0.5 rounded border border-blue-200 font-medium">
                      Precision: ±0.01 cm
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed mb-3">
                    Smallest marked division is <strong>0.1 cm</strong> (1 mm). The markings tell you{' '}
                    <span className="text-blue-700 font-bold">4.7</span> with certainty. You estimate the hundredths place (e.g.{' '}
                    <span className="text-orange-600 font-bold">.03</span>).
                  </p>

                  {/* Visual Picture of Ruler B */}
                  <div className="bg-white rounded-xl p-2.5 border border-slate-200 shadow-2xs overflow-hidden mb-3">
                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 flex items-center justify-between">
                      <span>Visual Scale: Instrument B</span>
                      <span className="font-mono text-blue-700">0.1 cm (1 mm) spacing</span>
                    </div>
                    <RulerInstrument
                      lengthCm={4.73}
                      rulerType="fine_1mm"
                      objectName="Specimen Strip B"
                      objectColor="#38bdf8"
                      interactive={false}
                      showGuideLine={true}
                      showZoom={false}
                      maxCm={7}
                    />
                  </div>

                  <div className="p-3 bg-white rounded-lg text-center font-mono text-lg border border-slate-200 shadow-2xs">
                    Recorded Measurement = <span className="text-blue-700 font-bold">4.7</span>
                    <span className="text-orange-600 font-bold">3</span> cm
                  </div>
                </div>
                <div className="text-[11px] text-slate-500 pt-2.5 border-t border-slate-200 flex items-center justify-between">
                  <span>Certain: <strong className="text-blue-700">4.7</strong> | Estimated: <strong className="text-orange-600">0.03</strong></span>
                  <span>Total Sig Figs: <strong className="text-slate-800">3</strong></span>
                </div>
              </div>
            </div>
          </div>

          {/* 3 Steps Guide */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center font-bold text-xs mb-3 border border-blue-200">
                1
              </div>
              <h3 className="text-sm font-bold text-slate-900 mb-1">Determine Smallest Division</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Count the lines between major numbers. Are marks every 1 unit, 0.1 unit, 0.5 unit, 10 units, or 25 units?
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center font-bold text-xs mb-3 border border-blue-200">
                2
              </div>
              <h3 className="text-sm font-bold text-slate-900 mb-1">Read All Certain Marks</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Identify the last marked graduation line that the object, liquid meniscus, or scale has completely reached.
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-orange-200 shadow-sm">
              <div className="w-8 h-8 rounded-xl bg-orange-50 text-orange-700 flex items-center justify-center font-bold text-xs mb-3 border border-orange-200">
                3
              </div>
              <h3 className="text-sm font-bold text-slate-900 mb-1">Estimate Exactly One Digit</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Mentally divide the space between the two closest lines into tenths (0-9) to determine your final uncertain digit.
              </p>
            </div>
          </div>

          {/* Tab 1 Step Footer */}
          <div className="p-4 bg-white rounded-2xl border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xs">
            <div className="text-xs text-slate-600">
              <span className="font-bold text-slate-900">Part 1 of 4 Completed</span> • Ready to learn about liquid glassware?
            </div>
            <button
              onClick={() => handleTabChange('meniscus')}
              className="w-full sm:w-auto px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
            >
              <span>Continue to Part 2: Meniscus, Burets & Beakers</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: THE MENISCUS, BURETS & BEAKERS */}
      {activeTab === 'meniscus' && (
        <div className="space-y-6">
          {/* Glassware Exploration Tracker Banner */}
          <div
            className={`p-4 rounded-2xl border transition-all ${
              isGlasswareComplete
                ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                : 'bg-amber-50/70 border-amber-200 text-amber-950'
            }`}
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${
                    isGlasswareComplete
                      ? 'bg-emerald-200 text-emerald-800'
                      : 'bg-amber-200 text-amber-900'
                  }`}
                >
                  {isGlasswareComplete ? <Check className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                </div>
                <div>
                  <div className="font-bold text-xs sm:text-sm flex items-center gap-2">
                    <span>
                      {isGlasswareComplete
                        ? 'All 3 Glassware Types Explored!'
                        : 'Required: Explore All 3 Glassware Types'}
                    </span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                        isGlasswareComplete
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : 'bg-amber-100 text-amber-900 border border-amber-300'
                      }`}
                    >
                      {exploredGlassware.length} of 3 Viewed
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    {isGlasswareComplete
                      ? 'Great job! You have examined the Graduated Cylinder, Buret, and Beaker. You may now continue to the Interactive Sandbox.'
                      : 'Click each of the 3 glassware tabs below to inspect their scales, meniscus rules, and correct volume measurements.'}
                  </p>
                </div>
              </div>

              {/* Mini Glassware Pills */}
              <div className="flex items-center gap-1.5 shrink-0">
                {[
                  { id: 'cylinder', label: '1. Cylinder' },
                  { id: 'buret', label: '2. Buret' },
                  { id: 'beaker', label: '3. Beaker' },
                ].map((item) => {
                  const done = exploredGlassware.includes(item.id);
                  return (
                    <span
                      key={item.id}
                      className={`text-[10px] px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 border transition-colors ${
                        done
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                          : 'bg-white/80 text-slate-500 border-slate-200'
                      }`}
                    >
                      {done ? <Check className="w-3 h-3 text-emerald-700" /> : <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />}
                      {item.label}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Glassware Selector for Meniscus Learning */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-sm">
            <div className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
              <Eye className="w-4 h-4 text-blue-600" />
              Select Glassware to Examine:
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => handleGlasswareSelect('cylinder')}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                  meniscusGlassware === 'cylinder'
                    ? 'bg-blue-600 text-white shadow-xs font-bold'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <FlaskConical className="w-3.5 h-3.5" />
                <span>1. Graduated Cylinder</span>
                {exploredGlassware.includes('cylinder') && (
                  <span className={`w-4 h-4 rounded-full flex items-center justify-center ${meniscusGlassware === 'cylinder' ? 'bg-blue-800 text-white' : 'bg-emerald-100 text-emerald-700'}`}>
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </span>
                )}
              </button>

              <button
                onClick={() => handleGlasswareSelect('buret')}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                  meniscusGlassware === 'buret'
                    ? 'bg-sky-600 text-white shadow-xs font-bold'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Droplets className="w-3.5 h-3.5" />
                <span>2. Buret (Biuret)</span>
                {exploredGlassware.includes('buret') && (
                  <span className={`w-4 h-4 rounded-full flex items-center justify-center ${meniscusGlassware === 'buret' ? 'bg-sky-800 text-white' : 'bg-emerald-100 text-emerald-700'}`}>
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </span>
                )}
              </button>

              <button
                onClick={() => handleGlasswareSelect('beaker')}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                  meniscusGlassware === 'beaker'
                    ? 'bg-emerald-600 text-white shadow-xs font-bold'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <FlaskConical className="w-3.5 h-3.5" />
                <span>3. Beaker (Approx.)</span>
                {exploredGlassware.includes('beaker') && (
                  <span className={`w-4 h-4 rounded-full flex items-center justify-center ${meniscusGlassware === 'beaker' ? 'bg-emerald-800 text-white' : 'bg-emerald-100 text-emerald-700'}`}>
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* GRADUATED CYLINDER VIEW */}
          {meniscusGlassware === 'cylinder' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200 mb-1">
                    Glassware 1 of 3
                  </div>
                  <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <FlaskConical className="w-5 h-5 text-blue-600" />
                    100 mL Graduated Cylinder: Concave Meniscus & Parallax Angle
                  </h2>
                </div>
                <span className="text-xs bg-blue-50 text-blue-700 px-3 py-1 rounded-full font-semibold border border-blue-200 shrink-0 self-start sm:self-auto">
                  Volumetric Precision: ±0.1 mL
                </span>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Water adheres to glass walls due to capillary adhesion forces, forming a curved concave surface called a{' '}
                <strong className="text-slate-900">meniscus</strong>. Always read at <strong className="text-slate-900">eye level</strong> directly at the{' '}
                <strong className="text-slate-900">very bottom point of the curve</strong>!
              </p>

              <GraduatedCylinderInstrument
                volumeMl={45.6}
                cylinderType="100mL"
                liquidName="Distilled Water with Indicator"
                liquidColor="#0284c7"
                showMeniscusLine={true}
                showParallaxDemo={true}
                parallaxAngle={parallaxAngle}
                onParallaxChange={setParallaxAngle}
                showZoom={true}
              />

              {/* Correct Volume Measurement Breakdown Card (Similar to Rulers) */}
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                  <div>
                    <span className="text-sm font-bold text-slate-800">
                      Instrument Analysis: 100 mL Graduated Cylinder
                    </span>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Smallest marked division is <strong>1 mL</strong>. The bottom of the meniscus is between <strong>45 mL and 46 mL</strong>.
                    </p>
                  </div>
                  <span className="text-xs bg-blue-50 text-blue-800 px-2.5 py-0.5 rounded border border-blue-200 font-medium shrink-0">
                    Graduation Spacing: 1 mL
                  </span>
                </div>

                {/* Big Formula / Measurement Box */}
                <div className="p-3.5 bg-white rounded-xl text-center font-mono text-xl border border-slate-200 shadow-2xs">
                  Recorded Measurement = <span className="text-blue-700 font-bold">45</span>.
                  <span className="text-orange-600 font-bold">6</span> mL
                </div>

                {/* Digit Place Breakdown Row */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
                  <div className="p-2.5 bg-white rounded-lg border border-slate-200 text-center">
                    <div className="text-[10px] uppercase font-bold text-blue-600">Certain Digits</div>
                    <div className="text-base font-bold text-blue-900 font-mono">45 mL</div>
                    <div className="text-[11px] text-slate-500">Read directly from 1 mL marks</div>
                  </div>
                  <div className="p-2.5 bg-white rounded-lg border border-slate-200 text-center">
                    <div className="text-[10px] uppercase font-bold text-orange-600">Uncertain Digit (Tenths)</div>
                    <div className="text-base font-bold text-orange-900 font-mono">.6 mL</div>
                    <div className="text-[11px] text-slate-500">Estimated ~6/10 past line 45</div>
                  </div>
                  <div className="p-2.5 bg-white rounded-lg border border-slate-200 text-center">
                    <div className="text-[10px] uppercase font-bold text-emerald-600">Total Significant Figures</div>
                    <div className="text-base font-bold text-emerald-900 font-mono">3 Sig Figs</div>
                    <div className="text-[11px] text-slate-500">Uncertainty: ±0.1 mL</div>
                  </div>
                </div>
              </div>

              {/* Parallax Demo Feedback */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div
                  className={`p-4 rounded-xl border transition-all ${
                    parallaxAngle === 'from_above'
                      ? 'bg-rose-50 border-rose-300 text-rose-900'
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  <div className="font-bold text-xs uppercase tracking-wider mb-1 text-rose-700">Looking Down (From Above)</div>
                  <div className="text-xs leading-relaxed">
                    Viewing from above makes the bottom of the meniscus project upward against the rear scale, causing a positive reading error!
                  </div>
                </div>

                <div
                  className={`p-4 rounded-xl border transition-all ${
                    parallaxAngle === 'eye_level'
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  <div className="font-bold text-xs uppercase tracking-wider mb-1 text-emerald-700">Eye Level (Correct)</div>
                  <div className="text-xs leading-relaxed">
                    Your line of sight is perfectly horizontal with the bottom of the curve. True scientific reading: <strong>45.6 mL</strong>.
                  </div>
                </div>

                <div
                  className={`p-4 rounded-xl border transition-all ${
                    parallaxAngle === 'from_below'
                      ? 'bg-rose-50 border-rose-300 text-rose-900'
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  <div className="font-bold text-xs uppercase tracking-wider mb-1 text-rose-700">Looking Up (From Below)</div>
                  <div className="text-xs leading-relaxed">
                    Viewing from below makes the curve bottom project downward against the scale, causing a negative reading error!
                  </div>
                </div>
              </div>

              {/* Quick switch to next glassware */}
              <div className="flex justify-end pt-2">
                <button
                  onClick={() => handleGlasswareSelect('buret')}
                  className="px-4 py-2 bg-sky-50 hover:bg-sky-100 text-sky-800 font-bold rounded-xl text-xs border border-sky-200 flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Examine Glassware #2: 50 mL Buret</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* BURET VIEW */}
          {meniscusGlassware === 'buret' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-sky-50 text-sky-700 border border-sky-200 mb-1">
                    Glassware 2 of 3
                  </div>
                  <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <Droplets className="w-5 h-5 text-sky-600" />
                    50 mL Buret (Biuret): Reading Downwards & High Titration Precision
                  </h2>
                </div>
                <span className="text-xs bg-sky-50 text-sky-700 px-3 py-1 rounded-full font-semibold border border-sky-200 shrink-0 self-start sm:self-auto">
                  Analytical Precision: ±0.01 mL
                </span>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                In volumetric titrations, burets dispense liquid from the bottom stopcock tip. As liquid empties, the meniscus level drops. Therefore, the scale is numbered <strong>0.00 mL at the top</strong> and <strong>50.00 mL at the bottom</strong>!
              </p>

              <div className="p-4 bg-sky-50/70 border border-sky-200 rounded-xl flex items-start gap-3 text-xs text-sky-900">
                <ArrowDown className="w-5 h-5 text-sky-700 shrink-0 mt-0.5" />
                <div className="leading-relaxed">
                  <strong>Crucial Chemistry Rule:</strong> On a buret, when the meniscus sits between 24.3 and 24.4 mL, remember that 24 is <em>above</em> and 25 is <em>below</em>. Always count downward! Do not make the inverted error of reading upwards from 25.
                </div>
              </div>

              <BuretInstrument
                volumeMl={24.35}
                maxCapacity={50}
                titrantName="Standardized 0.100 M NaOH Titrant"
                liquidColor="#38bdf8"
                showMeniscusLine={true}
                showParallaxDemo={true}
                parallaxAngle={parallaxAngle}
                onParallaxChange={setParallaxAngle}
                showZoom={true}
              />

              {/* Correct Volume Measurement Breakdown Card for Buret */}
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                  <div>
                    <span className="text-sm font-bold text-slate-800">
                      Instrument Analysis: 50 mL Analytical Buret
                    </span>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Smallest marked division is <strong>0.1 mL (tenths)</strong>. The bottom of the meniscus is halfway between <strong>24.3 mL and 24.4 mL</strong>.
                    </p>
                  </div>
                  <span className="text-xs bg-sky-50 text-sky-800 px-2.5 py-0.5 rounded border border-sky-200 font-medium shrink-0">
                    Graduation Spacing: 0.1 mL
                  </span>
                </div>

                {/* Big Formula / Measurement Box */}
                <div className="p-3.5 bg-white rounded-xl text-center font-mono text-xl border border-slate-200 shadow-2xs">
                  Recorded Measurement = <span className="text-blue-700 font-bold">24.3</span>
                  <span className="text-orange-600 font-bold">5</span> mL
                </div>

                {/* Digit Place Breakdown Row */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
                  <div className="p-2.5 bg-white rounded-lg border border-slate-200 text-center">
                    <div className="text-[10px] uppercase font-bold text-blue-600">Certain Digits</div>
                    <div className="text-base font-bold text-blue-900 font-mono">24.3 mL</div>
                    <div className="text-[11px] text-slate-500">Read directly from 0.1 mL lines</div>
                  </div>
                  <div className="p-2.5 bg-white rounded-lg border border-slate-200 text-center">
                    <div className="text-[10px] uppercase font-bold text-orange-600">Uncertain Digit (Hundredths)</div>
                    <div className="text-base font-bold text-orange-900 font-mono">.05 mL</div>
                    <div className="text-[11px] text-slate-500">Estimated ~5/10 (halfway) past 24.3</div>
                  </div>
                  <div className="p-2.5 bg-white rounded-lg border border-slate-200 text-center">
                    <div className="text-[10px] uppercase font-bold text-emerald-600">Total Significant Figures</div>
                    <div className="text-base font-bold text-emerald-900 font-mono">4 Sig Figs</div>
                    <div className="text-[11px] text-slate-500">Uncertainty: ±0.01 mL</div>
                  </div>
                </div>
              </div>

              {/* Quick switch to next glassware */}
              <div className="flex justify-between items-center pt-2">
                <button
                  onClick={() => handleGlasswareSelect('cylinder')}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Glassware #1: Cylinder</span>
                </button>
                <button
                  onClick={() => handleGlasswareSelect('beaker')}
                  className="px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold rounded-xl text-xs border border-emerald-200 flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Examine Glassware #3: 250 mL Beaker</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* BEAKER VIEW */}
          {meniscusGlassware === 'beaker' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 mb-1">
                    Glassware 3 of 3
                  </div>
                  <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <FlaskConical className="w-5 h-5 text-emerald-600" />
                    250 mL Laboratory Beaker: Wide Meniscus & Approximate Volumes
                  </h2>
                </div>
                <span className="text-xs bg-amber-50 text-amber-800 px-3 py-1 rounded-full font-semibold border border-amber-200 shrink-0 self-start sm:self-auto">
                  Approximate Container: ±5%
                </span>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Beakers have a wide cylindrical diameter, producing a broader, shallower meniscus. Beaker graduations are spaced far apart (10 mL or 25 mL increments) and are intended solely for <strong>approximate estimation</strong> and mixing, not quantitative analytical work!
              </p>

              <BeakerInstrument
                volumeMl={135}
                beakerType="250mL"
                liquidName="Aqueous Buffer Solution"
                liquidColor="#10b981"
                showMeniscusLine={true}
                showParallaxDemo={true}
                parallaxAngle={parallaxAngle}
                onParallaxChange={setParallaxAngle}
                showZoom={true}
              />

              {/* Correct Volume Measurement Breakdown Card for Beaker */}
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                  <div>
                    <span className="text-sm font-bold text-slate-800">
                      Instrument Analysis: 250 mL Griffin Beaker
                    </span>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Smallest marked division is <strong>25 mL</strong> (lines at 50, 75, 100, 125, 150...). The liquid level is between <strong>125 mL and 150 mL</strong>.
                    </p>
                  </div>
                  <span className="text-xs bg-amber-50 text-amber-800 px-2.5 py-0.5 rounded border border-amber-200 font-medium shrink-0">
                    Graduation Spacing: 25 mL
                  </span>
                </div>

                {/* Big Formula / Measurement Box */}
                <div className="p-3.5 bg-white rounded-xl text-center font-mono text-xl border border-slate-200 shadow-2xs">
                  Recorded Measurement ≈ <span className="text-blue-700 font-bold">13</span>
                  <span className="text-orange-600 font-bold">5</span> mL
                </div>

                {/* Digit Place Breakdown Row */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
                  <div className="p-2.5 bg-white rounded-lg border border-slate-200 text-center">
                    <div className="text-[10px] uppercase font-bold text-blue-600">Certain Digits</div>
                    <div className="text-base font-bold text-blue-900 font-mono">125 mL base</div>
                    <div className="text-[11px] text-slate-500">Above marked line 125 mL</div>
                  </div>
                  <div className="p-2.5 bg-white rounded-lg border border-slate-200 text-center">
                    <div className="text-[10px] uppercase font-bold text-orange-600">Uncertain Digit (Units)</div>
                    <div className="text-base font-bold text-orange-900 font-mono">5 mL (Ones place)</div>
                    <div className="text-[11px] text-slate-500">Estimated ~10 mL past 125 mL</div>
                  </div>
                  <div className="p-2.5 bg-white rounded-lg border border-slate-200 text-center">
                    <div className="text-[10px] uppercase font-bold text-emerald-600">Approximate Precision</div>
                    <div className="text-base font-bold text-emerald-900 font-mono">3 Sig Figs (Rough)</div>
                    <div className="text-[11px] text-slate-500">Tolerance: ±5% (~±5 mL)</div>
                  </div>
                </div>
              </div>

              {/* Quick switch to previous glassware */}
              <div className="flex justify-start pt-2">
                <button
                  onClick={() => handleGlasswareSelect('buret')}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Glassware #2: Buret</span>
                </button>
              </div>
            </div>
          )}

          {/* COMPARISON MATRIX CARD */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm overflow-x-auto">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-600" />
              Meniscus & Precision Comparison Matrix
            </h3>
            <table className="w-full text-xs text-left border-collapse font-sans">
              <thead className="bg-slate-50 text-slate-700 uppercase font-mono border-b border-slate-200">
                <tr>
                  <th className="p-3 border-r border-slate-200">Glassware</th>
                  <th className="p-3 border-r border-slate-200">Scale Direction</th>
                  <th className="p-3 border-r border-slate-200">Smallest Marked Line</th>
                  <th className="p-3 border-r border-slate-200">Uncertain Digit Place</th>
                  <th className="p-3 border-r border-slate-200">Analytical Uncertainty</th>
                  <th className="p-3">Appropriate Chemistry Use</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-700">
                <tr className="hover:bg-slate-50/80">
                  <td className="p-3 font-bold text-blue-900 border-r border-slate-200">50 mL Buret</td>
                  <td className="p-3 font-bold text-sky-700 border-r border-slate-200">Top &rarr; Down (0 at top)</td>
                  <td className="p-3 border-r border-slate-200 font-mono">0.1 mL</td>
                  <td className="p-3 text-orange-700 font-bold border-r border-slate-200">Hundredths (0.01 mL)</td>
                  <td className="p-3 font-mono font-bold text-emerald-700 border-r border-slate-200">±0.01 mL</td>
                  <td className="p-3">Quantitative Acid-Base & Redox Titrations</td>
                </tr>
                <tr className="hover:bg-slate-50/80">
                  <td className="p-3 font-bold text-blue-900 border-r border-slate-200">10 mL Grad. Cylinder</td>
                  <td className="p-3 border-r border-slate-200">Bottom &rarr; Up (0 at bottom)</td>
                  <td className="p-3 border-r border-slate-200 font-mono">0.1 mL</td>
                  <td className="p-3 text-orange-700 font-bold border-r border-slate-200">Hundredths (0.01 mL)</td>
                  <td className="p-3 font-mono font-bold text-emerald-700 border-r border-slate-200">±0.01 mL</td>
                  <td className="p-3">High-precision small volume measurements</td>
                </tr>
                <tr className="hover:bg-slate-50/80">
                  <td className="p-3 font-bold text-blue-900 border-r border-slate-200">100 mL Grad. Cylinder</td>
                  <td className="p-3 border-r border-slate-200">Bottom &rarr; Up (0 at bottom)</td>
                  <td className="p-3 border-r border-slate-200 font-mono">1.0 mL</td>
                  <td className="p-3 text-orange-700 font-bold border-r border-slate-200">Tenths (0.1 mL)</td>
                  <td className="p-3 font-mono font-bold text-blue-700 border-r border-slate-200">±0.1 mL</td>
                  <td className="p-3">Standard general lab volume measurement</td>
                </tr>
                <tr className="hover:bg-slate-50/80">
                  <td className="p-3 font-bold text-blue-900 border-r border-slate-200">250 mL Griffin Beaker</td>
                  <td className="p-3 border-r border-slate-200">Bottom &rarr; Up (coarse)</td>
                  <td className="p-3 border-r border-slate-200 font-mono">25 mL</td>
                  <td className="p-3 text-orange-700 font-bold border-r border-slate-200">Single Units (1 mL)</td>
                  <td className="p-3 font-mono font-bold text-amber-700 border-r border-slate-200">±5% (~±5 mL)</td>
                  <td className="p-3">Rough mixing, heating, holding reagents (NOT for precise volume)</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Tab 2 Step Footer with Glassware Gate */}
          <div className="p-5 bg-white rounded-2xl border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs">
            <button
              onClick={() => handleTabChange('concept')}
              className="w-full sm:w-auto px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Previous: 1. The Fundamental Rule</span>
            </button>

            {isGlasswareComplete ? (
              <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
                <div className="text-xs text-emerald-800 font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>All 3 Glassware Types Explored!</span>
                </div>
                <button
                  onClick={() => handleTabChange('sandbox')}
                  className="w-full sm:w-auto px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
                >
                  <span>Continue to Part 3: Interactive Sandbox</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
                <div className="flex items-center gap-2 text-xs text-amber-800 bg-amber-50 px-3.5 py-2 rounded-xl border border-amber-200">
                  <Lock className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>
                    Explore all 3 pieces of glassware ({exploredGlassware.length}/3) to unlock Part 3.
                  </span>
                </div>
                <button
                  onClick={() => setGlasswareLockedNotice(true)}
                  className="w-full sm:w-auto px-4 py-2.5 bg-slate-200 text-slate-500 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-not-allowed opacity-80"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Part 3 Locked</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: INTERACTIVE SANDBOX & DIGIT INSPECTOR */}
      {activeTab === 'sandbox' && (
        !isPart2Complete ? (
          <div className="bg-white border border-amber-200 rounded-2xl p-8 sm:p-12 text-center space-y-5 max-w-lg mx-auto shadow-sm my-6">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto">
              <Lock className="w-7 h-7" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-xl font-bold text-slate-900">Part 3: Sandbox Locked</h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Please complete <strong>Part 2: Meniscus, Burets & Beakers</strong> and explore all 3 pieces of glassware first ({exploredGlassware.length}/3 examined).
              </p>
            </div>
            <button
              onClick={() => {
                setActiveTab('meniscus');
                const nextUnviewed = ALL_GLASSWARE.find((g) => !exploredGlassware.includes(g)) || 'cylinder';
                handleGlasswareSelect(nextUnviewed);
              }}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors shadow-xs cursor-pointer"
            >
              <Eye className="w-4 h-4" />
              <span>Go to Part 2: Meniscus & Glassware</span>
            </button>
          </div>
        ) : (
        <div className="space-y-6">
          {/* Instrument Selector */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-sm">
            <div className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
              <Sliders className="w-4 h-4 text-blue-600" />
              Choose Instrument to Explore:
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSandboxInstrument('ruler')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  sandboxInstrument === 'ruler'
                    ? 'bg-blue-600 text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Ruler className="w-3.5 h-3.5" />
                Ruler
              </button>
              <button
                onClick={() => setSandboxInstrument('cylinder')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  sandboxInstrument === 'cylinder'
                    ? 'bg-blue-600 text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <FlaskConical className="w-3.5 h-3.5" />
                Graduated Cylinder
              </button>
              <button
                onClick={() => setSandboxInstrument('buret')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  sandboxInstrument === 'buret'
                    ? 'bg-blue-600 text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Droplets className="w-3.5 h-3.5" />
                Buret (Biuret)
              </button>
              <button
                onClick={() => setSandboxInstrument('beaker')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  sandboxInstrument === 'beaker'
                    ? 'bg-blue-600 text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <FlaskConical className="w-3.5 h-3.5 text-emerald-600" />
                Beaker (Approx.)
              </button>
            </div>
          </div>

          {/* RULER SANDBOX */}
          {sandboxInstrument === 'ruler' && (
            <div className="space-y-4">
              <div className="flex gap-2">
                <button
                  onClick={() => setRulerType('fine_1mm')}
                  className={`text-xs px-3.5 py-1.5 rounded-lg font-semibold border transition-all cursor-pointer ${
                    rulerType === 'fine_1mm'
                      ? 'bg-blue-50 text-blue-700 border-blue-300'
                      : 'bg-slate-50 text-slate-600 border-slate-200'
                  }`}
                >
                  Standard mm Scale (0.1 cm marks &rarr; 2 decimal places)
                </button>
                <button
                  onClick={() => setRulerType('coarse_1cm')}
                  className={`text-xs px-3.5 py-1.5 rounded-lg font-semibold border transition-all cursor-pointer ${
                    rulerType === 'coarse_1cm'
                      ? 'bg-blue-50 text-blue-700 border-blue-300'
                      : 'bg-slate-50 text-slate-600 border-slate-200'
                  }`}
                >
                  Coarse Scale (1 cm marks &rarr; 1 decimal place)
                </button>
              </div>

              <RulerInstrument
                lengthCm={sandboxRulerLength}
                rulerType={rulerType}
                interactive={true}
                onLengthChange={setSandboxRulerLength}
                showZoom={false}
                highlightZones={true}
              />

              {(() => {
                const b = getRulerBreakdown();
                return (
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                    <div className="text-xs uppercase tracking-wider text-blue-700 font-bold mb-4 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-blue-600" />
                      Live Measurement Anatomy Breakdown
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                        <div className="text-xs text-slate-500 font-medium">Smallest Marked Line:</div>
                        <div className="text-xl font-mono font-bold text-slate-900 mt-0.5">{b.smallestDiv} cm</div>
                      </div>

                      <div className="bg-blue-50/80 p-4 rounded-xl border border-blue-200">
                        <div className="text-xs text-blue-800 font-bold">Certain Digits (Known):</div>
                        <div className="text-2xl font-mono font-bold text-blue-900 mt-0.5">{b.certainPart}</div>
                        <div className="text-[11px] text-blue-600 mt-1">Read directly on ruler marks</div>
                      </div>

                      <div className="bg-orange-50/80 p-4 rounded-xl border border-orange-200">
                        <div className="text-xs text-orange-800 font-bold">Uncertain Digit (Estimated):</div>
                        <div className="text-2xl font-mono font-bold text-orange-900 mt-0.5">.{b.uncertainPart}</div>
                        <div className="text-[11px] text-orange-600 mt-1">Estimated fraction between marks</div>
                      </div>
                    </div>

                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4">
                      <div>
                        <div className="text-xs text-slate-500 font-semibold">Full Chemistry Lab Record:</div>
                        <div className="text-3xl font-mono font-bold text-slate-900 mt-0.5">
                          <span className="text-blue-700">{b.certainPart}</span>
                          <span className="text-orange-600">{b.uncertainPart}</span>{' '}
                          <span className="text-slate-600 text-2xl">{b.unit}</span>
                        </div>
                      </div>
                      <div className="text-xs text-slate-600 max-w-md leading-relaxed">{b.explanation}</div>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* GRADUATED CYLINDER SANDBOX */}
          {sandboxInstrument === 'cylinder' && (
            <div className="space-y-4">
              <div className="flex gap-2">
                <button
                  onClick={() => setCylinderType('100mL')}
                  className={`text-xs px-3.5 py-1.5 rounded-lg font-semibold border transition-all cursor-pointer ${
                    cylinderType === '100mL'
                      ? 'bg-blue-50 text-blue-700 border-blue-300'
                      : 'bg-slate-50 text-slate-600 border-slate-200'
                  }`}
                >
                  100 mL Cylinder (1 mL marks &rarr; Read tenths 0.1 mL)
                </button>
                <button
                  onClick={() => setCylinderType('10mL')}
                  className={`text-xs px-3.5 py-1.5 rounded-lg font-semibold border transition-all cursor-pointer ${
                    cylinderType === '10mL'
                      ? 'bg-blue-50 text-blue-700 border-blue-300'
                      : 'bg-slate-50 text-slate-600 border-slate-200'
                  }`}
                >
                  10 mL Cylinder (0.1 mL marks &rarr; Read hundredths 0.01 mL)
                </button>
              </div>

              <GraduatedCylinderInstrument
                volumeMl={sandboxCylinderVolume}
                cylinderType={cylinderType}
                interactive={true}
                onVolumeChange={setSandboxCylinderVolume}
                showMeniscusLine={true}
                showZoom={true}
              />

              {(() => {
                const b = getCylinderBreakdown();
                return (
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                    <div className="text-xs uppercase tracking-wider text-blue-700 font-bold mb-4 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-blue-600" />
                      Live Meniscus Anatomy Breakdown
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                        <div className="text-xs text-slate-500 font-medium">Smallest Marked Line:</div>
                        <div className="text-xl font-mono font-bold text-slate-900 mt-0.5">{b.smallestDiv} mL</div>
                      </div>

                      <div className="bg-blue-50/80 p-4 rounded-xl border border-blue-200">
                        <div className="text-xs text-blue-800 font-bold">Certain Digits (Known):</div>
                        <div className="text-2xl font-mono font-bold text-blue-900 mt-0.5">{b.certainPart}</div>
                        <div className="text-[11px] text-blue-600 mt-1">Bottom of meniscus has passed these lines</div>
                      </div>

                      <div className="bg-orange-50/80 p-4 rounded-xl border border-orange-200">
                        <div className="text-xs text-orange-800 font-bold">Uncertain Digit (Estimated):</div>
                        <div className="text-2xl font-mono font-bold text-orange-900 mt-0.5">.{b.uncertainPart}</div>
                        <div className="text-[11px] text-orange-600 mt-1">Estimated distance between closest lines</div>
                      </div>
                    </div>

                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4">
                      <div>
                        <div className="text-xs text-slate-500 font-semibold">Full Chemistry Lab Record:</div>
                        <div className="text-3xl font-mono font-bold text-slate-900 mt-0.5">
                          <span className="text-blue-700">{b.certainPart}</span>
                          <span className="text-orange-600">{b.uncertainPart}</span>{' '}
                          <span className="text-slate-600 text-2xl">{b.unit}</span>
                        </div>
                      </div>
                      <div className="text-xs text-slate-600 max-w-md leading-relaxed">{b.explanation}</div>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* BURET SANDBOX */}
          {sandboxInstrument === 'buret' && (
            <div className="space-y-4">
              <BuretInstrument
                volumeMl={sandboxBuretReading}
                maxCapacity={50}
                interactive={true}
                onVolumeChange={setSandboxBuretReading}
                showMeniscusLine={true}
                showZoom={true}
              />

              {(() => {
                const b = getBuretBreakdown();
                return (
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                    <div className="text-xs uppercase tracking-wider text-sky-700 font-bold mb-4 flex items-center gap-1.5">
                      <Droplets className="w-4 h-4 text-sky-600" />
                      Buret Titration Reading Anatomy (Downwards Scale)
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                        <div className="text-xs text-slate-500 font-medium">Smallest Marked Line:</div>
                        <div className="text-xl font-mono font-bold text-slate-900 mt-0.5">0.1 mL</div>
                        <div className="text-[11px] text-slate-500 mt-1">Scale numbers 0.00 &rarr; 50.00 mL downward</div>
                      </div>

                      <div className="bg-sky-50/80 p-4 rounded-xl border border-sky-200">
                        <div className="text-xs text-sky-800 font-bold">Certain Digits (Known):</div>
                        <div className="text-2xl font-mono font-bold text-sky-900 mt-0.5">{b.certainPart}</div>
                        <div className="text-[11px] text-sky-600 mt-1">Read tenths line above the meniscus bottom</div>
                      </div>

                      <div className="bg-orange-50/80 p-4 rounded-xl border border-orange-200">
                        <div className="text-xs text-orange-800 font-bold">Uncertain Digit (Estimated):</div>
                        <div className="text-2xl font-mono font-bold text-orange-900 mt-0.5">.{b.uncertainPart}</div>
                        <div className="text-[11px] text-orange-600 mt-1">Estimated hundredths fraction (0.01 mL)</div>
                      </div>
                    </div>

                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4">
                      <div>
                        <div className="text-xs text-slate-500 font-semibold">Full Chemistry Lab Record:</div>
                        <div className="text-3xl font-mono font-bold text-slate-900 mt-0.5">
                          <span className="text-sky-700">{b.certainPart}</span>
                          <span className="text-orange-600">{b.uncertainPart}</span>{' '}
                          <span className="text-slate-600 text-2xl">{b.unit}</span>
                        </div>
                      </div>
                      <div className="text-xs text-slate-600 max-w-md leading-relaxed">{b.explanation}</div>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* BEAKER SANDBOX */}
          {sandboxInstrument === 'beaker' && (
            <div className="space-y-4">
              <div className="flex gap-2">
                <button
                  onClick={() => setSandboxBeakerType('250mL')}
                  className={`text-xs px-3.5 py-1.5 rounded-lg font-semibold border transition-all cursor-pointer ${
                    sandboxBeakerType === '250mL'
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-300 font-bold'
                      : 'bg-slate-50 text-slate-600 border-slate-200'
                  }`}
                >
                  250 mL Griffin Beaker (25 mL marks)
                </button>
                <button
                  onClick={() => setSandboxBeakerType('100mL')}
                  className={`text-xs px-3.5 py-1.5 rounded-lg font-semibold border transition-all cursor-pointer ${
                    sandboxBeakerType === '100mL'
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-300 font-bold'
                      : 'bg-slate-50 text-slate-600 border-slate-200'
                  }`}
                >
                  100 mL Griffin Beaker (10 mL marks)
                </button>
              </div>

              <BeakerInstrument
                volumeMl={sandboxBeakerVolume}
                beakerType={sandboxBeakerType}
                interactive={true}
                onVolumeChange={setSandboxBeakerVolume}
                showMeniscusLine={true}
                showZoom={true}
              />

              {(() => {
                const b = getBeakerBreakdown();
                return (
                  <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                    <div className="text-xs uppercase tracking-wider text-emerald-700 font-bold mb-4 flex items-center gap-1.5">
                      <FlaskConical className="w-4 h-4 text-emerald-600" />
                      Beaker Approximate Volume Breakdown (Coarse Estimation)
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                        <div className="text-xs text-slate-500 font-medium">Smallest Division:</div>
                        <div className="text-xl font-mono font-bold text-slate-900 mt-0.5">{b.smallestDiv} mL</div>
                        <div className="text-[11px] text-amber-600 font-semibold mt-1">Approximate Container (±5%)</div>
                      </div>

                      <div className="bg-emerald-50/80 p-4 rounded-xl border border-emerald-200">
                        <div className="text-xs text-emerald-800 font-bold">Certain Baseline:</div>
                        <div className="text-2xl font-mono font-bold text-emerald-900 mt-0.5">{b.certainPart} mL</div>
                        <div className="text-[11px] text-emerald-600 mt-1">Nearest lower marked graduation</div>
                      </div>

                      <div className="bg-orange-50/80 p-4 rounded-xl border border-orange-200">
                        <div className="text-xs text-orange-800 font-bold">Estimated Approximate Value:</div>
                        <div className="text-2xl font-mono font-bold text-orange-900 mt-0.5">{b.formatted} mL</div>
                        <div className="text-[11px] text-orange-600 mt-1">Uncertain in single digits (±5 mL)</div>
                      </div>
                    </div>

                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4">
                      <div>
                        <div className="text-xs text-slate-500 font-semibold">Chemistry Lab Record:</div>
                        <div className="text-3xl font-mono font-bold text-slate-900 mt-0.5">
                          <span className="text-emerald-800">{b.formatted}</span>{' '}
                          <span className="text-slate-600 text-2xl">{b.unit}</span>
                        </div>
                      </div>
                      <div className="text-xs text-slate-600 max-w-md leading-relaxed">{b.explanation}</div>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* Tab 3 Step Footer */}
          <div className="p-4 bg-white rounded-2xl border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xs">
            <button
              onClick={() => handleTabChange('meniscus')}
              className="w-full sm:w-auto px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Previous: 2. Meniscus & Burets</span>
            </button>
            <div className="text-xs text-slate-500 font-medium">Part 3 of 4 Completed</div>
            <button
              onClick={() => handleTabChange('pitfalls')}
              className="w-full sm:w-auto px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
            >
              <span>Continue to Part 4: Common Pitfalls & Zeros</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
        )
      )}

      {/* TAB 4: COMMON PITFALLS & ZEROS */}
      {activeTab === 'pitfalls' && (
        !isPart2Complete ? (
          <div className="bg-white border border-amber-200 rounded-2xl p-8 sm:p-12 text-center space-y-5 max-w-lg mx-auto shadow-sm my-6">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto">
              <Lock className="w-7 h-7" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-xl font-bold text-slate-900">Part 4: Pitfalls & Zeros Locked</h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Please complete <strong>Part 2: Meniscus, Burets & Beakers</strong> and explore all 3 pieces of glassware first ({exploredGlassware.length}/3 examined).
              </p>
            </div>
            <button
              onClick={() => {
                setActiveTab('meniscus');
                const nextUnviewed = ALL_GLASSWARE.find((g) => !exploredGlassware.includes(g)) || 'cylinder';
                handleGlasswareSelect(nextUnviewed);
              }}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors shadow-xs cursor-pointer"
            >
              <Eye className="w-4 h-4" />
              <span>Go to Part 2: Meniscus & Glassware</span>
            </button>
          </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-2 text-rose-700 font-bold mb-3">
              <AlertCircle className="w-5 h-5 text-rose-600" />
              Pitfall 1: Dropping the Estimated Zero ("5" vs "5.00")
            </div>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
              If an object lands exactly on the 5 cm mark on a millimeter ruler (0.1 cm markings), students often write{' '}
              <code className="text-rose-700 font-mono bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200">5 cm</code> or{' '}
              <code className="text-rose-700 font-mono bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200">5.0 cm</code>.
            </p>
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs">
              <div className="text-rose-700 flex items-center gap-1.5 font-medium">
                <span className="font-bold">❌ 5 cm</span> &rarr; Implies ruler only had 10 cm marks!
              </div>
              <div className="text-rose-700 flex items-center gap-1.5 font-medium">
                <span className="font-bold">❌ 5.0 cm</span> &rarr; Implies ruler only had 1 cm marks!
              </div>
              <div className="text-emerald-700 flex items-center gap-1.5 font-bold text-xs pt-1.5 border-t border-slate-200">
                <span>✔ 5.00 cm</span> &rarr; Correctly indicates 0.1 cm marks with estimated zero in hundredths!
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-2 text-orange-700 font-bold mb-3">
              <AlertCircle className="w-5 h-5 text-orange-600" />
              Pitfall 2: Fabricating Too Many Digits
            </div>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
              On a 100 mL graduated cylinder with markings every 1 mL, you can only estimate <strong>tenths</strong> (one
              place past the smallest marked graduation).
            </p>
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs">
              <div className="text-rose-700 flex items-center gap-1.5 font-medium">
                <span className="font-bold">❌ 42.63 mL</span> &rarr; You cannot realistically estimate hundredths of a mL by eye!
              </div>
              <div className="text-emerald-700 flex items-center gap-1.5 font-bold text-xs pt-1.5 border-t border-slate-200">
                <span>✔ 42.6 mL</span> &rarr; Exactly 1 estimated uncertain digit.
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-2 text-sky-700 font-bold mb-3">
              <Droplets className="w-5 h-5 text-sky-600" />
              Pitfall 3: Inverting the Buret Scale (Top vs Bottom)
            </div>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
              Because burets count <strong>downward from 0.00 at the top</strong>, students often mistakenly read upward from the lower major number.
            </p>
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs">
              <div className="text-rose-700 flex items-center gap-1.5 font-medium">
                <span className="font-bold">❌ 19.65 mL</span> &rarr; Misread upwards from 20 instead of downwards from 18!
              </div>
              <div className="text-emerald-700 flex items-center gap-1.5 font-bold text-xs pt-1.5 border-t border-slate-200">
                <span>✔ 18.35 mL</span> &rarr; Correctly identified 18 as the upper number and counted downward.
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-2 text-emerald-700 font-bold mb-3">
              <FlaskConical className="w-5 h-5 text-emerald-600" />
              Pitfall 4: Treating Beakers as Precision Glassware
            </div>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
              Beakers are labeled &ldquo;Approximate Volumes&rdquo; (±5%). Recording decimals from a beaker violates scientific standards.
            </p>
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs">
              <div className="text-rose-700 flex items-center gap-1.5 font-medium">
                <span className="font-bold">❌ 125.40 mL from beaker</span> &rarr; Physically impossible precision on coarse 25 mL marks!
              </div>
              <div className="text-emerald-700 flex items-center gap-1.5 font-bold text-xs pt-1.5 border-t border-slate-200">
                <span>✔ ~125 mL</span> &rarr; If precision is needed, transfer to a graduated cylinder or volumetric flask!
              </div>
            </div>
          </div>

          {/* Tab 4 Step Footer / Practice Launcher */}
          <div className="md:col-span-2 p-5 bg-white rounded-2xl border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
            <button
              onClick={() => handleTabChange('sandbox')}
              className="w-full sm:w-auto px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Previous: 3. Interactive Sandbox</span>
            </button>

            {isLearnComplete ? (
              <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
                <div className="text-xs text-emerald-800 font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>All 4 Learning Parts Completed!</span>
                </div>
                <button
                  onClick={onStartPractice}
                  className="w-full sm:w-auto px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer animate-pulse uppercase tracking-wider"
                >
                  <span>Start Practice Lab</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-xs text-amber-800 bg-amber-50 px-3.5 py-2 rounded-xl border border-amber-200">
                <Lock className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  Please explore remaining parts ({exploredCount}/4 completed) to unlock Practice Lab.
                </span>
              </div>
            )}
          </div>
        </div>
        )
      )}

      {/* Glassware Exploration Requirement Modal */}
      {glasswareLockedNotice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 sm:p-7 shadow-xl relative space-y-4 text-slate-800 animate-in fade-in zoom-in duration-200">
            <button
              onClick={() => setGlasswareLockedNotice(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900">
                  Part 2: Glassware Review Required
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  Complete Part 2 to unlock Parts 3 & 4 ({exploredGlassware.length}/3 glassware examined)
                </p>
              </div>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs text-slate-700 leading-relaxed">
              <p>
                Before accessing <strong>Part 3 (Interactive Sandbox)</strong> or <strong>Part 4 (Common Pitfalls)</strong>, you must examine all 3 pieces of glassware in Part 2 to understand their markings, scales, and meniscus rules:
              </p>
              <div className="space-y-1.5 pt-1">
                {[
                  { id: 'cylinder', label: '1. Graduated Cylinder (±0.1 mL)' },
                  { id: 'buret', label: '2. 50 mL Buret (±0.01 mL - Downward)' },
                  { id: 'beaker', label: '3. 250 mL Beaker (Approximate ±5%)' },
                ].map((gw) => {
                  const done = exploredGlassware.includes(gw.id);
                  return (
                    <div
                      key={gw.id}
                      onClick={() => {
                        handleGlasswareSelect(gw.id as GlasswareType);
                        setActiveTab('meniscus');
                        setGlasswareLockedNotice(false);
                      }}
                      className="flex items-center justify-between text-xs py-1.5 px-2.5 rounded-lg bg-white border border-slate-200/80 hover:border-blue-300 cursor-pointer transition-colors"
                    >
                      <span className={done ? 'text-slate-800 font-medium' : 'text-slate-600'}>
                        {gw.label}
                      </span>
                      {done ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-bold text-[11px] bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                          <Check className="w-3 h-3" />
                          Viewed
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-blue-700 font-bold text-[11px] bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
                          Click to View &rarr;
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex gap-2.5 pt-1">
              <button
                onClick={() => {
                  setActiveTab('meniscus');
                  const nextUnviewed = ALL_GLASSWARE.find((g) => !exploredGlassware.includes(g)) || 'cylinder';
                  handleGlasswareSelect(nextUnviewed);
                  setGlasswareLockedNotice(false);
                }}
                className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors shadow-xs cursor-pointer"
              >
                <span>Go to Part 2: Glassware Review</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setGlasswareLockedNotice(false)}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-xs transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
