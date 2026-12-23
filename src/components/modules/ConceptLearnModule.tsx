import React, { useState } from 'react';
import { RulerInstrument } from '../instruments/RulerInstrument';
import { GraduatedCylinderInstrument } from '../instruments/GraduatedCylinderInstrument';
import { BuretInstrument } from '../instruments/BuretInstrument';
import { BeakerInstrument } from '../instruments/BeakerInstrument';
import { StudentStats } from '../../types/measurement';
import { sounds } from '../../utils/audio';
import { ArrowRight, ArrowLeft, Lock, Check, ChevronDown, ChevronUp } from 'lucide-react';

interface ConceptLearnModuleProps {
  stats: StudentStats;
  onUpdateStats: (newStats: StudentStats) => void;
  onStartPractice: () => void;
}

const ALL_LEARN_TABS = ['concept', 'meniscus', 'sandbox', 'pitfalls'] as const;
type LearnTabType = (typeof ALL_LEARN_TABS)[number];

const ALL_GLASSWARE = ['cylinder', 'buret', 'beaker'] as const;
type GlasswareType = (typeof ALL_GLASSWARE)[number];

const GLASSWARE_LABELS: Record<GlasswareType, string> = {
  cylinder: 'Cylinder',
  buret: 'Buret',
  beaker: 'Beaker',
};

const GLASSWARE_QUIZ: Record<
  GlasswareType,
  {
    prompt: string;
    options: { value: string; correct: boolean; hint: string }[];
  }
> = {
  cylinder: {
    prompt: 'The bottom of the curve is between 45 and 46 mL. Which reading follows the rule?',
    options: [
      { value: '45 mL', correct: false, hint: 'Don’t stop at the line—add 1 estimated digit.' },
      { value: '45.6 mL', correct: true, hint: '' },
      { value: '45.62 mL', correct: false, hint: '1 mL marks only allow 1 decimal place (tenths).' },
    ],
  },
  buret: {
    prompt: 'The curve sits halfway between 24.3 and 24.4 mL. Count down from the top:',
    options: [
      { value: '25.65 mL', correct: false, hint: 'Too far—remember 24 is above and 25 is below.' },
      { value: '24.3 mL', correct: false, hint: 'Add 1 estimated digit (hundredths place).' },
      { value: '24.35 mL', correct: true, hint: '' },
    ],
  },
  beaker: {
    prompt: 'The water is past 125 mL toward 150 mL. Which reading fits a beaker?',
    options: [
      { value: '135.00 mL', correct: false, hint: 'Beakers cannot be read to hundredths.' },
      { value: '≈ 135 mL', correct: true, hint: '' },
      { value: '135.4 mL', correct: false, hint: 'Wide 25 mL marks don’t allow decimal places.' },
    ],
  },
};

const PITFALLS = [
  {
    id: 'zero',
    title: 'Ends right on 5 (0.1 cm marks)',
    options: ['5 cm', '5.00 cm'] as const,
    answer: '5.00 cm',
    hint: '0.1 cm marks still need hundredths—keep the trailing zeros.',
    takeaway: 'Keep trailing zeros to show precision.',
  },
  {
    id: 'digits',
    title: 'Between 42 and 43 (1 mL marks)',
    options: ['42.63 mL', '42.6 mL'] as const,
    answer: '42.6 mL',
    hint: 'Only estimate one digit past the smallest line.',
    takeaway: 'Stop at one estimated digit.',
  },
  {
    id: 'buret',
    title: 'Buret between 18 and 19',
    options: ['19.65 mL', '18.35 mL'] as const,
    answer: '18.35 mL',
    hint: 'Burets count down from 0 at the top—start at 18.',
    takeaway: 'Count downward on a buret.',
  },
  {
    id: 'beaker',
    title: 'Beaker with 25 mL marks',
    options: ['125.40 mL', '≈ 125 mL'] as const,
    answer: '≈ 125 mL',
    hint: 'Wide marks only give rough whole-number estimates.',
    takeaway: 'Beakers are approximate only (±5%).',
  },
];

export const ConceptLearnModule: React.FC<ConceptLearnModuleProps> = ({
  stats,
  onUpdateStats,
  onStartPractice,
}) => {
  const exploredTabs = stats.exploredLearnTabs || [];
  const exploredGlassware = stats.exploredGlassware || [];

  const isPart1Done = exploredTabs.includes('concept');
  const isGlasswareDone = ALL_GLASSWARE.every((g) => exploredGlassware.includes(g));
  const isPart2Done = exploredTabs.includes('meniscus') && isGlasswareDone;
  const isPart3Done = exploredTabs.includes('sandbox');
  const isPart4Done = exploredTabs.includes('pitfalls');
  const isLearnComplete = isPart1Done && isPart2Done && isPart3Done && isPart4Done;

  const completedCount = [isPart1Done, isPart2Done, isPart3Done, isPart4Done].filter(Boolean).length;

  const initialTab: LearnTabType = !isPart1Done
    ? 'concept'
    : !isPart2Done
    ? 'meniscus'
    : !isPart3Done
    ? 'sandbox'
    : 'pitfalls';

  const [activeTab, setActiveTab] = useState<LearnTabType>(initialTab);
  const [lockMessage, setLockMessage] = useState<string>('');

  // Part 1 interactive state
  const [p1DigitDone, setP1DigitDone] = useState<boolean>(isPart1Done);
  const [p1DigitHint, setP1DigitHint] = useState<string>('');
  const [p1RulerDone, setP1RulerDone] = useState<boolean>(isPart1Done);
  const [p1RulerHint, setP1RulerHint] = useState<string>('');

  // Part 2 interactive state (starts off eye level so students actually align it)
  const initialGlassware: GlasswareType =
    ALL_GLASSWARE.find((g) => !exploredGlassware.includes(g)) || 'cylinder';
  const [meniscusGlassware, setMeniscusGlassware] = useState<GlasswareType>(initialGlassware);
  const [parallaxAngle, setParallaxAngle] = useState<'eye_level' | 'from_above' | 'from_below'>(
    exploredGlassware.includes('cylinder') ? 'eye_level' : 'from_above'
  );
  const [glasswareHint, setGlasswareHint] = useState<string>('');
  const [showCompareTable, setShowCompareTable] = useState<boolean>(false);

  // Part 3 interactive state
  const [sandboxInstrument, setSandboxInstrument] = useState<'ruler' | 'cylinder' | 'buret' | 'beaker'>('ruler');
  const [rulerType, setRulerType] = useState<'fine_1mm' | 'coarse_1cm'>('fine_1mm');
  const [sandboxRulerLength, setSandboxRulerLength] = useState<number>(4.73);
  const [cylinderType, setCylinderType] = useState<'100mL' | '10mL'>('100mL');
  const [sandboxCylinderVolume, setSandboxCylinderVolume] = useState<number>(36.7);
  const [sandboxBuretReading, setSandboxBuretReading] = useState<number>(24.35);
  const [sandboxBeakerVolume, setSandboxBeakerVolume] = useState<number>(135);
  const [sandboxBeakerType, setSandboxBeakerType] = useState<'100mL' | '250mL'>('250mL');
  const [sbRulerGoal, setSbRulerGoal] = useState<boolean>(isPart3Done);
  const [sbBuretGoal, setSbBuretGoal] = useState<boolean>(isPart3Done);

  // Part 4 interactive state
  const [pitfallSolved, setPitfallSolved] = useState<Record<string, boolean>>(() =>
    isPart4Done ? Object.fromEntries(PITFALLS.map((p) => [p.id, true])) : {}
  );
  const [pitfallHints, setPitfallHints] = useState<Record<string, string>>({});

  const markTabComplete = (tab: LearnTabType, extraGlassware?: GlasswareType) => {
    const currentTabs = stats.exploredLearnTabs || [];
    const currentGlass = stats.exploredGlassware || [];
    const nextTabs = currentTabs.includes(tab) ? currentTabs : [...currentTabs, tab];
    const nextGlass =
      extraGlassware && !currentGlass.includes(extraGlassware)
        ? [...currentGlass, extraGlassware]
        : currentGlass;

    onUpdateStats({
      ...stats,
      exploredLearnTabs: nextTabs,
      exploredGlassware: nextGlass,
    });
  };

  const markGlasswareComplete = (gw: GlasswareType) => {
    const currentGlass = stats.exploredGlassware || [];
    const nextGlass = currentGlass.includes(gw) ? currentGlass : [...currentGlass, gw];
    const currentTabs = stats.exploredLearnTabs || [];
    const allDone = ALL_GLASSWARE.every((g) => nextGlass.includes(g));
    const nextTabs = allDone && !currentTabs.includes('meniscus') ? [...currentTabs, 'meniscus'] : currentTabs;

    onUpdateStats({
      ...stats,
      exploredLearnTabs: nextTabs,
      exploredGlassware: nextGlass,
    });
  };

  const isTabUnlocked = (tab: LearnTabType): boolean => {
    if (tab === 'concept') return true;
    if (tab === 'meniscus') return isPart1Done;
    if (tab === 'sandbox') return isPart1Done && isPart2Done;
    return isPart1Done && isPart2Done && isPart3Done;
  };

  const handleTabClick = (tab: LearnTabType) => {
    if (!isTabUnlocked(tab)) {
      const needed =
        tab === 'meniscus' ? 'Part 1' : tab === 'sandbox' ? 'Part 2 (all 3 glassware)' : 'Part 3';
      setLockMessage(`Finish ${needed} first to unlock this step.`);
      return;
    }
    setLockMessage('');
    setActiveTab(tab);
  };

  // Part 1 handlers
  const handleP1DigitPick = (digit: '4' | '7' | '3') => {
    if (p1DigitDone) return;
    if (digit === '3') {
      sounds.playCorrect();
      setP1DigitDone(true);
      setP1DigitHint('');
      if (p1RulerDone) markTabComplete('concept');
    } else {
      sounds.playIncorrect();
      setP1DigitHint(
        digit === '4'
          ? '4 is marked directly on the ruler. Look for the digit between lines.'
          : '7 is also marked on the 0.1 cm line. Look at the last digit.'
      );
    }
  };

  const handleP1RulerPick = (choice: '4 cm' | '4.7 cm' | '4.73 cm') => {
    if (p1RulerDone) return;
    if (choice === '4.7 cm') {
      sounds.playCorrect();
      setP1RulerDone(true);
      setP1RulerHint('');
      if (p1DigitDone) markTabComplete('concept');
    } else {
      sounds.playIncorrect();
      setP1RulerHint(
        choice === '4 cm'
          ? 'Too few digits—add 1 estimated digit past the 1 cm marks.'
          : 'Too many digits—1 cm marks only allow 1 decimal place.'
      );
    }
  };

  // Part 2 handlers
  const handleGlasswareTab = (gw: GlasswareType) => {
    setMeniscusGlassware(gw);
    setGlasswareHint('');
  };

  const handleGlasswareQuiz = (gw: GlasswareType, value: string, correct: boolean, hint: string) => {
    if (exploredGlassware.includes(gw)) return;
    if (gw === 'cylinder' && parallaxAngle !== 'eye_level') {
      sounds.playIncorrect();
      setGlasswareHint('First switch the view above to Eye Level.');
      return;
    }
    if (correct) {
      sounds.playCorrect();
      setGlasswareHint('');
      markGlasswareComplete(gw);
    } else {
      sounds.playIncorrect();
      setGlasswareHint(hint);
    }
  };

  // Part 3 handlers
  const handleRulerChange = (val: number) => {
    setSandboxRulerLength(val);
    if (!sbRulerGoal && val >= 6.0 && val <= 6.5) {
      sounds.playCorrect();
      setSbRulerGoal(true);
      if (sbBuretGoal) markTabComplete('sandbox');
    }
  };

  const handleBuretChange = (val: number) => {
    setSandboxBuretReading(val);
    if (!sbBuretGoal && val >= 30.0) {
      sounds.playCorrect();
      setSbBuretGoal(true);
      if (sbRulerGoal) markTabComplete('sandbox');
    }
  };

  // Part 4 handler
  const handlePitfallPick = (id: string, chosen: string, answer: string, hint: string) => {
    if (pitfallSolved[id]) return;
    if (chosen === answer) {
      sounds.playCorrect();
      const next = { ...pitfallSolved, [id]: true };
      setPitfallSolved(next);
      setPitfallHints((prev) => ({ ...prev, [id]: '' }));
      if (PITFALLS.every((p) => next[p.id])) {
        markTabComplete('pitfalls');
      }
    } else {
      sounds.playIncorrect();
      setPitfallHints((prev) => ({ ...prev, [id]: hint }));
    }
  };

  const getSandboxBreakdown = () => {
    if (sandboxInstrument === 'ruler') {
      const isFine = rulerType === 'fine_1mm';
      const formatted = sandboxRulerLength.toFixed(isFine ? 2 : 1);
      return {
        smallestMark: isFine ? '0.1 cm' : '1 cm',
        prefix: '',
        certainDisplay: formatted.slice(0, -1),
        uncertainDisplay: formatted.slice(-1),
        unit: 'cm',
      };
    }
    if (sandboxInstrument === 'cylinder') {
      const is10 = cylinderType === '10mL';
      const formatted = sandboxCylinderVolume.toFixed(is10 ? 2 : 1);
      return {
        smallestMark: is10 ? '0.1 mL' : '1 mL',
        prefix: '',
        certainDisplay: formatted.slice(0, -1),
        uncertainDisplay: formatted.slice(-1),
        unit: 'mL',
      };
    }
    if (sandboxInstrument === 'buret') {
      const formatted = sandboxBuretReading.toFixed(2);
      return {
        smallestMark: '0.1 mL',
        prefix: '',
        certainDisplay: formatted.slice(0, -1),
        uncertainDisplay: formatted.slice(-1),
        unit: 'mL',
      };
    }
    const step = sandboxBeakerType === '100mL' ? 10 : 25;
    const rounded = `${Math.round(sandboxBeakerVolume)}`;
    return {
      smallestMark: `${step} mL`,
      prefix: '≈ ',
      certainDisplay: rounded.slice(0, -1),
      uncertainDisplay: rounded.slice(-1),
      unit: 'mL',
    };
  };

  const tabs: { id: LearnTabType; label: string; done: boolean }[] = [
    { id: 'concept', label: '1. Rule', done: isPart1Done },
    { id: 'meniscus', label: '2. Glassware', done: isPart2Done },
    { id: 'sandbox', label: '3. Sandbox', done: isPart3Done },
    { id: 'pitfalls', label: '4. Pitfalls', done: isPart4Done },
  ];

  const sandbox = getSandboxBreakdown();
  const currentGwDone = exploredGlassware.includes(meniscusGlassware);
  const currentGwQuiz = GLASSWARE_QUIZ[meniscusGlassware];
  const nextUnviewedGw = ALL_GLASSWARE.find((g) => !exploredGlassware.includes(g));
  const pitfallCount = PITFALLS.filter((p) => pitfallSolved[p.id]).length;

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Compact Header + 4-Step Nav */}
      <header className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Learn to Read Measurements
            </h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Complete each quick check to unlock the next step.
            </p>
          </div>

          {isLearnComplete ? (
            <button
              onClick={onStartPractice}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              <span>Start Practice Lab</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <span className="text-xs font-medium text-slate-500 tabular-nums shrink-0">
              {completedCount} of 4 done
            </span>
          )}
        </div>

        <nav aria-label="Learn steps" className="flex items-center gap-1 border-b border-slate-200 overflow-x-auto">
          {tabs.map((tab) => {
            const unlocked = isTabUnlocked(tab.id);
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => handleTabClick(tab.id)}
                className={`px-4 py-2.5 text-sm font-medium inline-flex items-center gap-1.5 border-b-2 -mb-px transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'border-blue-600 text-blue-700 font-semibold'
                    : unlocked
                    ? 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                    : 'border-transparent text-slate-400 hover:text-slate-500'
                }`}
              >
                {!unlocked && <Lock className="w-3.5 h-3.5" />}
                <span>{tab.label}</span>
                {tab.done && <Check className="w-3.5 h-3.5 text-emerald-600" aria-label="Done" />}
              </button>
            );
          })}
        </nav>

        {lockMessage && (
          <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3.5 py-2">
            {lockMessage}
          </p>
        )}
      </header>

      {/* STEP 1: FUNDAMENTAL RULE */}
      {activeTab === 'concept' && (
        <section className="space-y-6">
          <div className="max-w-3xl space-y-1.5">
            <p className="text-sm leading-relaxed text-slate-700">
              In science, a measuring tool&apos;s printed lines determine how exact your number can be. Below are two
              rulers measuring similar blue strips: one has lines every <strong>1 cm</strong>, and the other has finer
              lines every <strong>0.1 cm</strong> (1 mm). You record every digit you know for sure from the lines, then
              add one final digit estimated between them.
            </p>
            <p className="text-sm leading-relaxed text-slate-600">
              <strong className="text-slate-900">What to do:</strong> Compare both rulers below and notice where the{' '}
              <strong className="text-blue-700">certain</strong> and{' '}
              <strong className="text-orange-600">estimated</strong> digits sit, then finish the two quick checks at the
              bottom to unlock Part 2.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl px-5 py-4 text-center text-sm sm:text-base font-medium text-slate-700">
            <strong className="text-blue-700">Certain digits</strong> (on the lines)
            <span className="mx-2 text-slate-300">+</span>
            <strong className="text-orange-600">1 estimated digit</strong> (between lines)
            <span className="mx-2 text-slate-300">=</span>
            <strong className="text-slate-900">Recorded value</strong>
          </div>

          <div className="space-y-4">
            <article className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
              <div className="lg:col-span-8 space-y-2">
                <h2 className="text-sm font-bold text-slate-900">Instrument A — 1 cm marks</h2>
                <RulerInstrument
                  lengthCm={4.7}
                  rulerType="coarse_1cm"
                  objectName="Strip A"
                  objectColor="#38bdf8"
                  interactive={false}
                  showGuideLine={true}
                  showZoom={false}
                  maxCm={7}
                />
              </div>
              <div className="lg:col-span-4 lg:border-l lg:border-slate-100 lg:pl-5 space-y-2">
                <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">Recorded Measurement</div>
                <div className="font-mono tabular-nums text-3xl font-bold text-slate-900">
                  <span className="text-blue-700">4</span>.<span className="text-orange-600">7</span>{' '}
                  <span className="text-xl text-slate-500">cm</span>
                </div>
                <div className="text-xs text-slate-600 space-y-1">
                  <div>
                    Certain: <strong className="font-mono text-blue-700">4</strong> (1 cm mark)
                  </div>
                  <div>
                    Estimated: <strong className="font-mono text-orange-600">.7</strong> (between 4 and 5)
                  </div>
                </div>
              </div>
            </article>

            <article className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
              <div className="lg:col-span-8 space-y-2">
                <h2 className="text-sm font-bold text-slate-900">Instrument B — 0.1 cm marks</h2>
                <RulerInstrument
                  lengthCm={4.73}
                  rulerType="fine_1mm"
                  objectName="Strip B"
                  objectColor="#38bdf8"
                  interactive={false}
                  showGuideLine={true}
                  showZoom={false}
                  maxCm={7}
                />
              </div>
              <div className="lg:col-span-4 lg:border-l lg:border-slate-100 lg:pl-5 space-y-2">
                <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">Recorded Measurement</div>
                <div className="font-mono tabular-nums text-3xl font-bold text-slate-900">
                  <span className="text-blue-700">4.7</span>
                  <span className="text-orange-600">3</span>{' '}
                  <span className="text-xl text-slate-500">cm</span>
                </div>
                <div className="text-xs text-slate-600 space-y-1">
                  <div>
                    Certain: <strong className="font-mono text-blue-700">4.7</strong> (0.1 cm mark)
                  </div>
                  <div>
                    Estimated: <strong className="font-mono text-orange-600">.03</strong> (between 4.7 and 4.8)
                  </div>
                </div>
              </div>
            </article>
          </div>

          {/* Interactive Check for Step 1 */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">Quick Check</h3>
              <span className={`text-xs font-medium tabular-nums ${isPart1Done ? 'text-emerald-700' : 'text-slate-500'}`}>
                {(p1DigitDone ? 1 : 0) + (p1RulerDone ? 1 : 0)} of 2 done
              </span>
            </div>

            {/* Micro-check 1 */}
            <div className="space-y-2">
              <p className="text-sm text-slate-700">
                1. In <strong className="font-mono">4.73 cm</strong>, tap the <strong className="text-orange-600">estimated</strong> digit:
              </p>
              <div className="flex items-center gap-2 font-mono">
                {(['4', '7', '3'] as const).map((digit, i) => {
                  const isCorrectPick = p1DigitDone && digit === '3';
                  return (
                    <React.Fragment key={digit}>
                      {i === 1 && <span className="text-xl font-bold text-slate-400">.</span>}
                      <button
                        onClick={() => handleP1DigitPick(digit)}
                        disabled={p1DigitDone}
                        className={`w-11 h-11 rounded-lg border text-lg font-bold transition-colors cursor-pointer ${
                          isCorrectPick
                            ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                            : p1DigitDone
                            ? 'bg-slate-50 border-slate-200 text-slate-400 cursor-default'
                            : 'bg-slate-50 border-slate-300 text-slate-900 hover:border-blue-500 hover:bg-blue-50'
                        }`}
                      >
                        {digit}
                      </button>
                    </React.Fragment>
                  );
                })}
                <span className="text-sm text-slate-500 ml-1">cm</span>
                {p1DigitDone && <Check className="w-4 h-4 text-emerald-600 ml-2" aria-label="Correct" />}
              </div>
              {p1DigitHint && <p className="text-xs text-amber-800">{p1DigitHint}</p>}
            </div>

            {/* Micro-check 2 */}
            <div className="space-y-2 pt-4 border-t border-slate-100">
              <p className="text-sm text-slate-700">
                2. A ruler has marks every <strong>1 cm</strong>. Which reading follows the rule?
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {(['4 cm', '4.7 cm', '4.73 cm'] as const).map((choice) => {
                  const isCorrectPick = p1RulerDone && choice === '4.7 cm';
                  return (
                    <button
                      key={choice}
                      onClick={() => handleP1RulerPick(choice)}
                      disabled={p1RulerDone}
                      className={`px-4 py-2 rounded-lg border font-mono text-sm font-semibold transition-colors cursor-pointer ${
                        isCorrectPick
                          ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                          : p1RulerDone
                          ? 'bg-slate-50 border-slate-200 text-slate-400 cursor-default'
                          : 'bg-slate-50 border-slate-300 text-slate-900 hover:border-blue-500 hover:bg-blue-50'
                      }`}
                    >
                      {choice}
                    </button>
                  );
                })}
                {p1RulerDone && <Check className="w-4 h-4 text-emerald-600 ml-1" aria-label="Correct" />}
              </div>
              {p1RulerHint && <p className="text-xs text-amber-800">{p1RulerHint}</p>}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-4">
            <span className="text-xs text-slate-500">Step 1 of 4</span>
            <button
              onClick={() => handleTabClick('meniscus')}
              disabled={!isPart1Done}
              className={`px-5 py-2.5 text-sm font-semibold rounded-lg inline-flex items-center gap-2 transition-colors whitespace-nowrap ${
                isPart1Done
                  ? 'bg-blue-600 hover:bg-blue-700 text-white cursor-pointer'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <span>Next: Glassware</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {/* STEP 2: MENISCUS & GLASSWARE */}
      {activeTab === 'meniscus' && (
        <section className="space-y-5">
          <div className="max-w-3xl space-y-1.5">
            <p className="text-sm leading-relaxed text-slate-700">
              Water-based liquids stick slightly to glass walls, creating a curved surface called a{' '}
              <strong>meniscus</strong>. Always read the <em>bottom</em> of the curve from straight across — looking
              from above or below shifts the apparent level (<em>parallax error</em>). Lab glassware also varies in how
              close the lines are and whether numbers count upward or downward.
            </p>
            <p className="text-sm leading-relaxed text-slate-600">
              <strong className="text-slate-900">What to do:</strong> Explore all three pieces of glassware below
              (Cylinder, Buret, and Beaker). On the cylinder, switch to <strong>Eye Level</strong> first, then pick the
              correct reading for each piece to unlock Parts 3 and 4.
            </p>
          </div>

          {/* Sub-stepper for 3 glassware types */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
              {ALL_GLASSWARE.map((gw, i) => {
                const active = meniscusGlassware === gw;
                const done = exploredGlassware.includes(gw);
                return (
                  <button
                    key={gw}
                    onClick={() => handleGlasswareTab(gw)}
                    className={`px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                      active ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <span>
                      {i + 1}. {GLASSWARE_LABELS[gw]}
                    </span>
                    {done && <Check className="w-3.5 h-3.5 text-emerald-600" aria-label="Done" />}
                  </button>
                );
              })}
            </div>

            <span className={`text-xs font-medium tabular-nums ${isGlasswareDone ? 'text-emerald-700' : 'text-slate-500'}`}>
              {exploredGlassware.length} of 3 complete
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left: Glassware visual */}
            <article className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-3">
              {meniscusGlassware === 'cylinder' && (
                <>
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                    <h2 className="text-base font-bold text-slate-900">100 mL Graduated Cylinder</h2>
                    <span className="text-xs text-slate-500">1 mL marks · ±0.1 mL · Bottom-up</span>
                  </div>
                  <p className="text-sm text-slate-600">
                    Switch to <strong>Eye Level</strong> and read the <strong>bottom of the curve</strong>.
                  </p>
                  <GraduatedCylinderInstrument
                    volumeMl={45.6}
                    cylinderType="100mL"
                    liquidName="Distilled Water"
                    liquidColor="#0284c7"
                    showMeniscusLine={true}
                    showParallaxDemo={true}
                    parallaxAngle={parallaxAngle}
                    onParallaxChange={(angle) => {
                      setParallaxAngle(angle);
                      if (angle === 'eye_level') setGlasswareHint('');
                    }}
                    showZoom={true}
                  />
                </>
              )}

              {meniscusGlassware === 'buret' && (
                <>
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                    <h2 className="text-base font-bold text-slate-900">50 mL Buret</h2>
                    <span className="text-xs text-slate-500">0.1 mL marks · ±0.01 mL · Top-down</span>
                  </div>
                  <p className="text-sm text-slate-600">
                    Burets count <strong>downward</strong> from 0.00 at the top to 50.00 at the bottom.
                  </p>
                  <BuretInstrument
                    volumeMl={24.35}
                    maxCapacity={50}
                    titrantName="0.100 M NaOH"
                    liquidColor="#38bdf8"
                    showMeniscusLine={true}
                    showParallaxDemo={true}
                    parallaxAngle={parallaxAngle}
                    onParallaxChange={setParallaxAngle}
                    showZoom={true}
                  />
                </>
              )}

              {meniscusGlassware === 'beaker' && (
                <>
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                    <h2 className="text-base font-bold text-slate-900">250 mL Beaker</h2>
                    <span className="text-xs text-slate-500">25 mL marks · ±5% · Approximate</span>
                  </div>
                  <p className="text-sm text-slate-600">
                    Wide marks mean beakers are for <strong>rough estimates only</strong>, not decimals.
                  </p>
                  <BeakerInstrument
                    volumeMl={135}
                    beakerType="250mL"
                    liquidName="Buffer Solution"
                    liquidColor="#10b981"
                    showMeniscusLine={true}
                    showParallaxDemo={true}
                    parallaxAngle={parallaxAngle}
                    onParallaxChange={setParallaxAngle}
                    showZoom={true}
                  />
                </>
              )}
            </article>

            {/* Right: Recorded Volume / Interactive Check */}
            <aside className="lg:col-span-4 lg:sticky lg:top-20 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                {currentGwDone ? 'Recorded Volume' : 'Check Your Reading'}
              </div>

              {meniscusGlassware === 'cylinder' && !currentGwDone && (
                <div className="flex items-center gap-2 text-xs font-medium">
                  {parallaxAngle === 'eye_level' ? (
                    <span className="text-emerald-700 inline-flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" />
                      Step A: Eye level set
                    </span>
                  ) : (
                    <span className="text-amber-800">
                      Step A: Click <strong>Eye Level</strong> on the cylinder first.
                    </span>
                  )}
                </div>
              )}

              {currentGwDone ? (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <div className="text-xs text-emerald-700 font-medium inline-flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" />
                      Verified
                    </div>
                    <div className="font-mono tabular-nums text-4xl font-bold text-slate-900">
                      {meniscusGlassware === 'cylinder' && (
                        <>
                          <span className="text-blue-700">45</span>.<span className="text-orange-600">6</span>{' '}
                          <span className="text-2xl text-slate-500">mL</span>
                        </>
                      )}
                      {meniscusGlassware === 'buret' && (
                        <>
                          <span className="text-blue-700">24.3</span>
                          <span className="text-orange-600">5</span>{' '}
                          <span className="text-2xl text-slate-500">mL</span>
                        </>
                      )}
                      {meniscusGlassware === 'beaker' && (
                        <>
                          ≈ <span className="text-blue-700">13</span>
                          <span className="text-orange-600">5</span>{' '}
                          <span className="text-2xl text-slate-500">mL</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 text-xs text-slate-600 space-y-1.5 tabular-nums">
                    {meniscusGlassware === 'cylinder' && (
                      <>
                        <div>
                          Certain: <strong className="text-blue-700 font-mono">45</strong> (1 mL marks)
                        </div>
                        <div>
                          Estimated: <strong className="text-orange-600 font-mono">.6</strong> (tenths place)
                        </div>
                        <div className="text-slate-500">3 significant figures</div>
                      </>
                    )}
                    {meniscusGlassware === 'buret' && (
                      <>
                        <div>
                          Certain: <strong className="text-blue-700 font-mono">24.3</strong> (0.1 mL marks)
                        </div>
                        <div>
                          Estimated: <strong className="text-orange-600 font-mono">.05</strong> (hundredths place)
                        </div>
                        <div className="text-slate-500">4 significant figures · top-down scale</div>
                      </>
                    )}
                    {meniscusGlassware === 'beaker' && (
                      <>
                        <div>
                          Nearest line: <strong className="text-blue-700 font-mono">125 mL</strong>
                        </div>
                        <div>
                          Estimated: <strong className="text-orange-600 font-mono">ones place</strong> (±5%)
                        </div>
                        <div className="text-slate-500">Approximate container only</div>
                      </>
                    )}
                  </div>

                  {nextUnviewedGw && !isPart2Done && (
                    <button
                      onClick={() => handleGlasswareTab(nextUnviewedGw)}
                      className="w-full px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>Next: {GLASSWARE_LABELS[nextUnviewedGw]}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-sm font-medium text-slate-800 leading-relaxed">{currentGwQuiz.prompt}</p>
                  <div className="flex flex-col gap-2">
                    {currentGwQuiz.options.map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => handleGlasswareQuiz(meniscusGlassware, opt.value, opt.correct, opt.hint)}
                        className="w-full px-4 py-2.5 rounded-lg border border-slate-300 bg-slate-50 hover:border-blue-500 hover:bg-blue-50 font-mono text-sm font-semibold text-slate-900 text-left transition-colors cursor-pointer"
                      >
                        {opt.value}
                      </button>
                    ))}
                  </div>
                  {glasswareHint && <p className="text-xs text-amber-800 leading-relaxed">{glasswareHint}</p>}
                </div>
              )}
            </aside>
          </div>

          {/* Optional collapsible quick comparison */}
          <div>
            <button
              onClick={() => setShowCompareTable((v) => !v)}
              className="text-xs font-medium text-slate-600 hover:text-slate-900 inline-flex items-center gap-1 cursor-pointer"
            >
              <span>{showCompareTable ? 'Hide' : 'Show'} quick comparison table</span>
              {showCompareTable ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
            {showCompareTable && (
              <div className="mt-2 bg-white border border-slate-200 rounded-xl overflow-x-auto">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 font-semibold">
                      <th className="py-2.5 px-4">Glassware</th>
                      <th className="py-2.5 px-4">Direction</th>
                      <th className="py-2.5 px-4">Marks</th>
                      <th className="py-2.5 px-4">Precision</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700 tabular-nums">
                    <tr>
                      <td className="py-2 px-4 font-medium text-slate-900">100 mL Cylinder</td>
                      <td className="py-2 px-4">Bottom-up</td>
                      <td className="py-2 px-4 font-mono">1 mL</td>
                      <td className="py-2 px-4 font-mono">±0.1 mL</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-4 font-medium text-slate-900">50 mL Buret</td>
                      <td className="py-2 px-4">Top-down</td>
                      <td className="py-2 px-4 font-mono">0.1 mL</td>
                      <td className="py-2 px-4 font-mono">±0.01 mL</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-4 font-medium text-slate-900">250 mL Beaker</td>
                      <td className="py-2 px-4">Bottom-up</td>
                      <td className="py-2 px-4 font-mono">25 mL</td>
                      <td className="py-2 px-4 font-mono">±5%</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-4">
            <button
              onClick={() => handleTabClick('concept')}
              className="px-4 py-2 text-slate-600 hover:text-slate-900 text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            {isPart2Done ? (
              <button
                onClick={() => handleTabClick('sandbox')}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <span>Next: Sandbox</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : currentGwDone && nextUnviewedGw ? (
              <button
                onClick={() => handleGlasswareTab(nextUnviewedGw)}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <span>Next: {GLASSWARE_LABELS[nextUnviewedGw]}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <span className="text-xs text-slate-500">
                Answer the check on the right ({exploredGlassware.length}/3 done)
              </span>
            )}
          </div>
        </section>
      )}

      {/* STEP 3: INTERACTIVE SANDBOX */}
      {activeTab === 'sandbox' && (
        <section className="space-y-5">
          <div className="max-w-3xl space-y-1.5">
            <p className="text-sm leading-relaxed text-slate-700">
              This interactive sandbox puts all four lab tools in one place so you can practice reading scales freely.
              As you drag a strip or liquid level, the reading panel beside it updates live, showing{' '}
              <strong className="text-blue-700">certain digits</strong> from the lines and the{' '}
              <strong className="text-orange-600">estimated digit</strong> between them.
            </p>
            <p className="text-sm leading-relaxed text-slate-600">
              <strong className="text-slate-900">What to do:</strong> Complete the two slider goals next to the
              instrument (set the <strong>Ruler</strong> between 6.0 and 6.5 cm, and the <strong>Buret</strong> to
              30.00 mL or higher) to unlock Part 4. You can also switch between fine and coarse scales to see how
              decimal places change.
            </p>
          </div>

          {/* Instrument switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(['ruler', 'cylinder', 'buret', 'beaker'] as const).map((id) => (
                <button
                  key={id}
                  onClick={() => setSandboxInstrument(id)}
                  className={`px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-medium capitalize transition-colors cursor-pointer ${
                    sandboxInstrument === id
                      ? 'bg-white text-slate-900 shadow-xs font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {id}
                </button>
              ))}
            </div>

            {sandboxInstrument === 'ruler' && (
              <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                <button
                  onClick={() => setRulerType('fine_1mm')}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                    rulerType === 'fine_1mm' ? 'bg-white text-blue-700 shadow-xs font-semibold' : 'text-slate-600'
                  }`}
                >
                  0.1 cm marks
                </button>
                <button
                  onClick={() => setRulerType('coarse_1cm')}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                    rulerType === 'coarse_1cm' ? 'bg-white text-blue-700 shadow-xs font-semibold' : 'text-slate-600'
                  }`}
                >
                  1 cm marks
                </button>
              </div>
            )}

            {sandboxInstrument === 'cylinder' && (
              <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                <button
                  onClick={() => setCylinderType('100mL')}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                    cylinderType === '100mL' ? 'bg-white text-blue-700 shadow-xs font-semibold' : 'text-slate-600'
                  }`}
                >
                  100 mL
                </button>
                <button
                  onClick={() => setCylinderType('10mL')}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                    cylinderType === '10mL' ? 'bg-white text-blue-700 shadow-xs font-semibold' : 'text-slate-600'
                  }`}
                >
                  10 mL
                </button>
              </div>
            )}

            {sandboxInstrument === 'beaker' && (
              <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                <button
                  onClick={() => setSandboxBeakerType('250mL')}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                    sandboxBeakerType === '250mL' ? 'bg-white text-blue-700 shadow-xs font-semibold' : 'text-slate-600'
                  }`}
                >
                  250 mL
                </button>
                <button
                  onClick={() => setSandboxBeakerType('100mL')}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                    sandboxBeakerType === '100mL' ? 'bg-white text-blue-700 shadow-xs font-semibold' : 'text-slate-600'
                  }`}
                >
                  100 mL
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left: Interactive Instrument */}
            <div className="lg:col-span-8">
              {sandboxInstrument === 'ruler' && (
                <RulerInstrument
                  lengthCm={sandboxRulerLength}
                  rulerType={rulerType}
                  interactive={true}
                  onLengthChange={handleRulerChange}
                  showZoom={false}
                  highlightZones={true}
                />
              )}
              {sandboxInstrument === 'cylinder' && (
                <GraduatedCylinderInstrument
                  volumeMl={sandboxCylinderVolume}
                  cylinderType={cylinderType}
                  interactive={true}
                  onVolumeChange={setSandboxCylinderVolume}
                  showMeniscusLine={true}
                  showZoom={true}
                />
              )}
              {sandboxInstrument === 'buret' && (
                <BuretInstrument
                  volumeMl={sandboxBuretReading}
                  maxCapacity={50}
                  interactive={true}
                  onVolumeChange={handleBuretChange}
                  showMeniscusLine={true}
                  showZoom={true}
                />
              )}
              {sandboxInstrument === 'beaker' && (
                <BeakerInstrument
                  volumeMl={sandboxBeakerVolume}
                  beakerType={sandboxBeakerType}
                  interactive={true}
                  onVolumeChange={setSandboxBeakerVolume}
                  showMeniscusLine={true}
                  showZoom={true}
                />
              )}
            </div>

            {/* Right: Live Recorded Measurement + Slider Goals */}
            <aside className="lg:col-span-4 lg:sticky lg:top-20 bg-white border border-slate-200 rounded-xl p-5 space-y-5">
              <div className="space-y-1.5">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Recorded Measurement
                </div>
                <div className="font-mono tabular-nums text-4xl font-bold text-slate-900">
                  {sandbox.prefix}
                  <span className="text-blue-700">{sandbox.certainDisplay}</span>
                  <span className="text-orange-600">{sandbox.uncertainDisplay}</span>{' '}
                  <span className="text-slate-500 text-2xl">{sandbox.unit}</span>
                </div>
                <div className="text-xs text-slate-600 tabular-nums space-y-0.5">
                  <div>
                    Marks: <strong className="font-mono text-slate-800">{sandbox.smallestMark}</strong>
                  </div>
                  <div>
                    <strong className="text-blue-700">Blue</strong> = certain ·{' '}
                    <strong className="text-orange-600">Orange</strong> = estimated
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Checklist</span>
                  <span className={`text-xs font-medium tabular-nums ${isPart3Done ? 'text-emerald-700' : 'text-slate-500'}`}>
                    {(sbRulerGoal ? 1 : 0) + (sbBuretGoal ? 1 : 0)} of 2 done
                  </span>
                </div>

                <div className="flex flex-col gap-2.5 text-sm">
                  <button
                    onClick={() => setSandboxInstrument('ruler')}
                    className={`inline-flex items-start gap-2.5 text-left cursor-pointer ${
                      sbRulerGoal ? 'text-emerald-700 font-medium' : 'text-slate-700 hover:text-blue-700'
                    }`}
                  >
                    <span
                      className={`w-5 h-5 mt-0.5 rounded-full border inline-flex items-center justify-center shrink-0 ${
                        sbRulerGoal
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'border-slate-300 text-transparent'
                      }`}
                    >
                      <Check className="w-3 h-3" />
                    </span>
                    <span>Drag the <strong>Ruler</strong> between 6.0 and 6.5 cm</span>
                  </button>

                  <button
                    onClick={() => setSandboxInstrument('buret')}
                    className={`inline-flex items-start gap-2.5 text-left cursor-pointer ${
                      sbBuretGoal ? 'text-emerald-700 font-medium' : 'text-slate-700 hover:text-blue-700'
                    }`}
                  >
                    <span
                      className={`w-5 h-5 mt-0.5 rounded-full border inline-flex items-center justify-center shrink-0 ${
                        sbBuretGoal
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'border-slate-300 text-transparent'
                      }`}
                    >
                      <Check className="w-3 h-3" />
                    </span>
                    <span>Drag the <strong>Buret</strong> to 30.00 mL or higher</span>
                  </button>
                </div>
              </div>
            </aside>
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-4">
            <button
              onClick={() => handleTabClick('meniscus')}
              className="px-4 py-2 text-slate-600 hover:text-slate-900 text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            <button
              onClick={() => handleTabClick('pitfalls')}
              disabled={!isPart3Done}
              className={`px-5 py-2.5 text-sm font-semibold rounded-lg inline-flex items-center gap-2 transition-colors whitespace-nowrap ${
                isPart3Done
                  ? 'bg-blue-600 hover:bg-blue-700 text-white cursor-pointer'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <span>Next: Pitfalls</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {/* STEP 4: COMMON PITFALLS */}
      {activeTab === 'pitfalls' && (
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div className="max-w-3xl space-y-1.5">
              <p className="text-sm leading-relaxed text-slate-700">
                Even after learning the rule, four common mistakes come up often in chemistry labs: dropping a trailing
                zero when a value lands right on a line, reporting extra digits a tool cannot measure, reading a buret
                upward instead of downward, and treating wide beaker marks like exact decimals.
              </p>
              <p className="text-sm leading-relaxed text-slate-600">
                <strong className="text-slate-900">What to do:</strong> Look at each scenario below and choose the
                correct scientific reading for all four cards to unlock <strong>02 Practice Lab</strong>.
              </p>
            </div>
            <span className={`text-xs font-medium tabular-nums shrink-0 ${isPart4Done ? 'text-emerald-700' : 'text-slate-500'}`}>
              {pitfallCount} of 4 done
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {PITFALLS.map((p) => {
              const solved = !!pitfallSolved[p.id];
              const hint = pitfallHints[p.id];
              return (
                <article key={p.id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-bold text-slate-900">{p.title}</h2>
                    {solved && <Check className="w-4 h-4 text-emerald-600 shrink-0" aria-label="Correct" />}
                  </div>

                  <div className="flex gap-2">
                    {p.options.map((opt) => {
                      const isCorrectPick = solved && opt === p.answer;
                      return (
                        <button
                          key={opt}
                          onClick={() => handlePitfallPick(p.id, opt, p.answer, p.hint)}
                          disabled={solved}
                          className={`flex-1 py-2.5 rounded-lg border font-mono text-sm font-semibold transition-colors cursor-pointer ${
                            isCorrectPick
                              ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                              : solved
                              ? 'bg-slate-50 border-slate-200 text-slate-400 cursor-default'
                              : 'bg-slate-50 border-slate-300 text-slate-900 hover:border-blue-500 hover:bg-blue-50'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {solved ? (
                    <p className="text-xs text-emerald-700">{p.takeaway}</p>
                  ) : hint ? (
                    <p className="text-xs text-amber-800">{hint}</p>
                  ) : null}
                </article>
              );
            })}
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-4">
            <button
              onClick={() => handleTabClick('sandbox')}
              className="px-4 py-2 text-slate-600 hover:text-slate-900 text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            {isLearnComplete ? (
              <button
                onClick={onStartPractice}
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <span>Start Practice Lab</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <span className="text-xs text-slate-500">
                Solve all 4 ({pitfallCount}/4) to unlock Practice Lab
              </span>
            )}
          </div>
        </section>
      )}
    </div>
  );
};
