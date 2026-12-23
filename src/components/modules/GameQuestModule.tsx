import React, { useState, useEffect, useRef } from 'react';
import { StudentStats, PracticeProblem, SpotErrorProblem } from '../../types/measurement';
import { SPOT_THE_ERROR_PROBLEMS, generateRandomProblem } from '../../data/measurementData';
import { RulerInstrument } from '../instruments/RulerInstrument';
import { GraduatedCylinderInstrument } from '../instruments/GraduatedCylinderInstrument';
import { BuretInstrument } from '../instruments/BuretInstrument';
import { BeakerInstrument } from '../instruments/BeakerInstrument';
import { sounds } from '../../utils/audio';
import {
  Gamepad2,
  Trophy,
  Flame,
  Clock,
  Sparkles,
  Zap,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  ArrowRight,
  ChevronRight,
  Award,
  Play,
  RotateCcw,
  Lightbulb,
  AlertCircle,
  FastForward,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface GameQuestModuleProps {
  stats: StudentStats;
  onUpdateStats: (newStats: StudentStats) => void;
  onOpenCertificate: () => void;
}

export const GameQuestModule: React.FC<GameQuestModuleProps> = ({ stats, onUpdateStats, onOpenCertificate }) => {
  const [activeGameMode, setActiveGameMode] = useState<'campaign' | 'blitz' | 'spot_error'>('campaign');

  // =====================
  // CAMPAIGN / QUEST STATE
  // =====================
  const [campaignLevel, setCampaignLevel] = useState<number>(1);
  const [campaignProblem, setCampaignProblem] = useState<PracticeProblem>(() => generateRandomProblem('ruler'));
  const [campaignInput, setCampaignInput] = useState('');
  const [campaignFeedback, setCampaignFeedback] = useState<{
    status: 'none' | 'correct' | 'wrong' | 'empty';
    msg: string;
    hint?: string;
  }>({
    status: 'none',
    msg: '',
  });

  // =====================
  // SPEED BLITZ 60s STATE
  // =====================
  const [blitzActive, setBlitzActive] = useState<boolean>(false);
  const [blitzTimeLeft, setBlitzTimeLeft] = useState<number>(60);
  const [blitzProblem, setBlitzProblem] = useState<PracticeProblem | null>(null);
  const [blitzInput, setBlitzInput] = useState('');
  const [blitzScore, setBlitzScore] = useState(0);
  const [blitzStreak, setBlitzStreak] = useState(0);
  const [blitzMultiplier, setBlitzMultiplier] = useState(1);
  const [blitzFeedback, setBlitzFeedback] = useState<{
    type: 'correct' | 'wrong' | 'warning';
    msg: string;
  } | null>(null);
  const [blitzSummary, setBlitzSummary] = useState<{ score: number; solved: number; bestStreak: number } | null>(null);
  const [blitzRoundSolved, setBlitzRoundSolved] = useState(0);
  const [blitzRoundBestStreak, setBlitzRoundBestStreak] = useState(0);

  const statsRef = useRef(stats);
  const blitzScoreRef = useRef(0);
  const blitzSolvedRef = useRef(0);
  const blitzRoundBestStreakRef = useRef(0);

  useEffect(() => {
    statsRef.current = stats;
  }, [stats]);

  // =====================
  // SPOT THE ERROR STATE
  // =====================
  const [errorIndex, setErrorIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [wrongOptions, setWrongOptions] = useState<string[]>([]);
  const [errorFeedback, setErrorFeedback] = useState<{
    isCorrect: boolean;
    msg: string;
    hint?: string;
    explanation: string;
  } | null>(null);

  // Level Progression definitions
  const CAMPAIGN_LEVELS = [
    { level: 1, name: 'The Rookie Ruler', instrument: 'ruler' as const, targetXP: 100, desc: 'Master mm rulers and estimate uncertain hundredths.' },
    { level: 2, name: 'Meniscus Master', instrument: 'cylinder' as const, targetXP: 250, desc: 'Read aqueous liquids at bottom curve in cylinders.' },
    { level: 3, name: 'Buret Titration Ace', instrument: 'buret' as const, targetXP: 400, desc: 'Master downward reading scales and hundredths-place precision.' },
    { level: 4, name: 'Glassware Guru', instrument: 'beaker' as const, targetXP: 600, desc: 'Understand beaker approximations vs precision glassware.' },
    { level: 5, name: 'Lab Grandmaster', instrument: undefined, targetXP: 850, desc: 'Rapid mixed scientific instruments under high accuracy demand!' },
  ];

  const currentLevelConfig = CAMPAIGN_LEVELS[campaignLevel - 1] || CAMPAIGN_LEVELS[0];

  // Blitz Timer Effect
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (blitzActive && blitzTimeLeft > 0) {
      timer = setInterval(() => {
        setBlitzTimeLeft((prev) => {
          if (prev <= 1) {
            handleEndBlitz();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [blitzActive, blitzTimeLeft]);

  const handleStartBlitz = () => {
    setBlitzActive(true);
    setBlitzTimeLeft(60);
    setBlitzScore(0);
    setBlitzStreak(0);
    setBlitzMultiplier(1);
    setBlitzRoundSolved(0);
    setBlitzRoundBestStreak(0);
    blitzScoreRef.current = 0;
    blitzSolvedRef.current = 0;
    blitzRoundBestStreakRef.current = 0;
    setBlitzSummary(null);
    setBlitzFeedback(null);
    setBlitzInput('');
    setBlitzProblem(generateRandomProblem());
  };

  const handleEndBlitz = () => {
    setBlitzActive(false);
    sounds.playLevelUp();
    confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
    const finalScore = blitzScoreRef.current;
    const finalSolved = blitzSolvedRef.current;
    const finalBestStreak = blitzRoundBestStreakRef.current;
    setBlitzSummary({
      score: finalScore,
      solved: finalSolved,
      bestStreak: finalBestStreak,
    });
    const current = statsRef.current;
    onUpdateStats({
      ...current,
      blitzRounds: (current.blitzRounds || 0) + 1,
      blitzBestScore: Math.max(current.blitzBestScore || 0, finalScore),
      blitzBestStreak: Math.max(current.blitzBestStreak || 0, finalBestStreak),
    });
  };

  // Submit Blitz Answer
  const handleBlitzSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!blitzProblem) return;

    const trimmed = blitzInput.trim();
    // RULE: No points given if enter is pressed but there is no answer typed!
    if (!trimmed) {
      setBlitzFeedback({
        type: 'warning',
        msg: 'Please type an answer before submitting! (No points awarded)',
      });
      return;
    }

    const val = parseFloat(trimmed);
    const expected = blitzProblem.expectedValue;
    const decPlaces = blitzProblem.decimalPlaces;

    const parts = trimmed.split('.');
    const enteredDec = parts.length > 1 ? parts[1].length : 0;

    const tolerance = decPlaces === 3 ? 0.005 : decPlaces === 2 ? 0.04 : decPlaces === 1 ? 0.25 : 5.1;
    const diff = Math.abs(val - expected);

    if (!isNaN(val) && enteredDec === decPlaces && diff <= tolerance) {
      sounds.playCorrect();
      const points = 50 * blitzMultiplier;
      const nextScore = blitzScore + points;
      const nextSolved = blitzRoundSolved + 1;
      setBlitzScore(nextScore);
      setBlitzRoundSolved(nextSolved);
      blitzScoreRef.current = nextScore;
      blitzSolvedRef.current = nextSolved;

      const newStreak = blitzStreak + 1;
      const nextRoundBestStreak = Math.max(blitzRoundBestStreak, newStreak);
      setBlitzStreak(newStreak);
      setBlitzRoundBestStreak(nextRoundBestStreak);
      blitzRoundBestStreakRef.current = nextRoundBestStreak;

      const nextMult = newStreak >= 6 ? 4 : newStreak >= 3 ? 2 : 1;
      setBlitzMultiplier(nextMult);
      setBlitzFeedback({
        type: 'correct',
        msg: `+${points} pts! Streak x${nextMult}`,
      });

      onUpdateStats({
        ...stats,
        totalSolved: stats.totalSolved + 1,
        xp: stats.xp + 30,
        currentStreak: stats.currentStreak + 1,
        bestStreak: Math.max(stats.bestStreak, stats.currentStreak + 1),
        blitzSolved: (stats.blitzSolved || 0) + 1,
        blitzBestScore: Math.max(stats.blitzBestScore || 0, nextScore),
        blitzBestStreak: Math.max(stats.blitzBestStreak || 0, nextRoundBestStreak),
      });

      setBlitzInput('');
      setBlitzProblem(generateRandomProblem());
    } else {
      sounds.playIncorrect();
      setBlitzStreak(0);
      setBlitzMultiplier(1);

      // Do NOT give the correct answer right away. Give a hint and let them try again!
      let hint = '';
      if (isNaN(val) || enteredDec !== decPlaces) {
        hint = `Hint: Requires exactly ${decPlaces} decimal place${decPlaces > 1 ? 's' : ''}. Try again!`;
      } else if (val > expected) {
        hint = `Hint: Estimate is too high (${val}). Check the markings and try again!`;
      } else {
        hint = `Hint: Estimate is too low (${val}). Check the markings and try again!`;
      }

      setBlitzFeedback({
        type: 'wrong',
        msg: hint,
      });
      // User stays on problem to try again with the hint!
    }
  };

  const handleSkipBlitzProblem = () => {
    setBlitzStreak(0);
    setBlitzMultiplier(1);
    setBlitzFeedback({
      type: 'warning',
      msg: 'Skipped target.',
    });
    setBlitzInput('');
    setBlitzProblem(generateRandomProblem());
  };

  // Submit Campaign Level Answer
  const handleCampaignSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // If already correct, pressing Enter simply advances to next target!
    if (campaignFeedback.status === 'correct') {
      handleNextCampaignTarget();
      return;
    }

    const trimmed = campaignInput.trim();

    // RULE: No points are given if enter is pressed but there is no answer typed!
    if (!trimmed) {
      setCampaignFeedback({
        status: 'empty',
        msg: 'Please type your scientific measurement before submitting.',
      });
      return;
    }

    const val = parseFloat(trimmed);
    const expected = campaignProblem.expectedValue;
    const decPlaces = campaignProblem.decimalPlaces;

    const parts = trimmed.split('.');
    const enteredDec = parts.length > 1 ? parts[1].length : 0;

    const tolerance = decPlaces === 3 ? 0.005 : decPlaces === 2 ? 0.035 : decPlaces === 1 ? 0.25 : 5.1;
    const diff = Math.abs(val - expected);

    if (isNaN(val) || enteredDec !== decPlaces) {
      sounds.playIncorrect();
      let hint = '';
      if (enteredDec < decPlaces) {
        hint = `Your measurement is missing an estimated decimal place! Scientific rules require all certain marked digits PLUS exactly one estimated uncertain digit between markings (${decPlaces} decimal place${decPlaces > 1 ? 's' : ''}).`;
      } else {
        hint = `Too many decimal places entered! An instrument only allows ONE estimated uncertain digit beyond marked lines (${decPlaces} decimal place${decPlaces > 1 ? 's' : ''}).`;
      }

      // Do NOT reveal the correct answer right away!
      setCampaignFeedback({
        status: 'wrong',
        msg: `Precision / Sig Fig Error: Check your decimal places. Review the hint below, adjust your value, and try again!`,
        hint: hint,
      });
      return;
    }

    if (diff <= tolerance) {
      sounds.playLevelUp();
      setCampaignFeedback({
        status: 'correct',
        msg: `Spot on! ${campaignInput} ${campaignProblem.unit} is scientifically accurate. +40 XP earned!`,
      });

      confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });

      const newXP = stats.xp + 40;
      const updatedStreak = stats.currentStreak + 1;
      const updatedBestStreak = Math.max(updatedStreak, stats.bestStreak);

      // Check level unlock
      let nextLvl = campaignLevel;
      if (newXP >= currentLevelConfig.targetXP && campaignLevel < CAMPAIGN_LEVELS.length) {
        nextLvl = campaignLevel + 1;
      }

      onUpdateStats({
        ...stats,
        totalSolved: stats.totalSolved + 1,
        xp: newXP,
        currentStreak: updatedStreak,
        bestStreak: updatedBestStreak,
        questSolved: (stats.questSolved || 0) + 1,
        questXpEarned: (stats.questXpEarned || 0) + 40,
      });

      setCampaignLevel(nextLvl);
    } else {
      sounds.playIncorrect();

      // Do NOT reveal the correct answer right away! Provide a hint and let them try again!
      let hint = '';
      if (campaignProblem.instrumentType === 'buret') {
        hint = 'Buret Reading Technique: Buret scales count DOWNWARDS (0.00 mL at the top to 50.00 mL at the bottom). Check that you read downwards from the number above the meniscus!';
      } else if (val > expected) {
        hint = `Your reading (${val} ${campaignProblem.unit}) is too high. Look carefully at the bottom of the meniscus (or specimen end) and check the graduation marks just below it.`;
      } else {
        hint = `Your reading (${val} ${campaignProblem.unit}) is too low. Look carefully at the bottom of the meniscus (or specimen end) and check the graduation marks just above it.`;
      }

      setCampaignFeedback({
        status: 'wrong',
        msg: `Estimated value is off. Review the hint below, adjust your numbers, and try again!`,
        hint: hint,
      });
    }
  };

  const handleNextCampaignTarget = () => {
    setCampaignInput('');
    setCampaignFeedback({ status: 'none', msg: '' });
    setCampaignProblem(generateRandomProblem(currentLevelConfig.instrument));
  };

  // Spot the Error Submit
  const handleSelectErrorChoice = (optionId: string) => {
    setSelectedOption(optionId);
    const prob = SPOT_THE_ERROR_PROBLEMS[errorIndex];
    const chosen = prob.options.find((o) => o.id === optionId);

    if (chosen?.isCorrect) {
      sounds.playCorrect();
      setErrorFeedback({
        isCorrect: true,
        msg: 'Bulls-eye! You correctly identified the lab error!',
        explanation: prob.explanation,
      });
      confetti({ particleCount: 45, spread: 50, origin: { y: 0.7 } });

      const newBadges = [...stats.badges];
      const inspectorBadge = newBadges.find((b) => b.id === 'inspector_ace');
      if (inspectorBadge) inspectorBadge.unlocked = true;

      onUpdateStats({
        ...stats,
        totalSolved: stats.totalSolved + 1,
        xp: stats.xp + 35,
        badges: newBadges,
        spotErrorSolved: (stats.spotErrorSolved || 0) + 1,
      });
    } else {
      sounds.playIncorrect();
      // Track wrong options so user can try another option without giving the answer away!
      setWrongOptions((prev) => (prev.includes(optionId) ? prev : [...prev, optionId]));
      setErrorFeedback({
        isCorrect: false,
        msg: 'Not quite. Review the hint below and select another option to try again!',
        hint: `Hint: Examine the recorded value (${prob.studentClaim.recordedValue}) versus the ${prob.instrumentType}'s scale markings. Does the student record too many or too few decimal places, mistake the meniscus curve, or misread scale orientation?`,
        explanation: '',
      });
    }
  };

  const handleNextSpotError = () => {
    setSelectedOption(null);
    setWrongOptions([]);
    setErrorFeedback(null);
    setErrorIndex((prev) => (prev + 1) % SPOT_THE_ERROR_PROBLEMS.length);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Gamified Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
              <Gamepad2 className="w-3.5 h-3.5 text-blue-600" />
              Chemist Precision Arcade
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">The Precision Quest</h1>
            <p className="text-slate-600 text-xs sm:text-sm">
              Sharpen your measurement reflexes, accumulate XP, build accuracy streaks, and unlock official Chemist Badges!
            </p>
          </div>

          {/* Player Stats HUD */}
          <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-2xl border border-slate-200 shrink-0 shadow-2xs">
            <div className="text-center px-2">
              <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Total XP</div>
              <div className="text-lg font-mono font-bold text-blue-700 flex items-center gap-1 justify-center">
                <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                {stats.xp}
              </div>
            </div>
            <div className="w-px h-8 bg-slate-200" />
            <div className="text-center px-2">
              <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Streak</div>
              <div className="text-lg font-mono font-bold text-orange-600 flex items-center gap-1 justify-center">
                <Flame className="w-3.5 h-3.5 text-orange-500" />
                {stats.currentStreak}
              </div>
            </div>
            <div className="w-px h-8 bg-slate-200" />
            <button
              onClick={onOpenCertificate}
              className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
            >
              <Award className="w-4 h-4" />
              Certificate
            </button>
          </div>
        </div>

        {/* Game Mode Selector Tabs */}
        <div className="flex flex-wrap gap-1.5 mt-6 pt-6 border-t border-slate-100 bg-slate-50/50 -mx-6 sm:-mx-8 -mb-6 sm:-mb-8 p-3 px-6 sm:px-8">
          <button
            onClick={() => setActiveGameMode('campaign')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer ${
              activeGameMode === 'campaign'
                ? 'bg-white text-blue-700 shadow-xs border border-slate-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Trophy className="w-4 h-4 text-amber-500" />
            1. Campaign Levels (Level {campaignLevel})
          </button>
          <button
            onClick={() => setActiveGameMode('blitz')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer ${
              activeGameMode === 'blitz'
                ? 'bg-white text-blue-700 shadow-xs border border-slate-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Zap className="w-4 h-4 text-amber-500" />
            2. 60s Speed Blitz
          </button>
          <button
            onClick={() => setActiveGameMode('spot_error')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer ${
              activeGameMode === 'spot_error'
                ? 'bg-white text-blue-700 shadow-xs border border-slate-200'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            3. "Spot the Error" Mystery Lab
          </button>
        </div>
      </div>

      {/* =========================================
          MODE 1: CAMPAIGN / LEVEL QUEST
          ========================================= */}
      {activeGameMode === 'campaign' && (
        <div className="space-y-6">
          {/* Level Progress Map Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {CAMPAIGN_LEVELS.map((lvl) => (
              <button
                key={lvl.level}
                onClick={() => {
                  setCampaignLevel(lvl.level);
                  setCampaignInput('');
                  setCampaignFeedback({ status: 'none', msg: '' });
                  setCampaignProblem(generateRandomProblem(lvl.instrument));
                }}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                  campaignLevel === lvl.level
                    ? 'bg-white border-blue-600 shadow-xs ring-1 ring-blue-600'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700">Level {lvl.level}</span>
                  {stats.xp >= lvl.targetXP && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                </div>
                <div className="text-xs font-bold text-slate-900 truncate">{lvl.name}</div>
                <div className="text-[10px] text-slate-500 mt-0.5 truncate">{lvl.desc}</div>
              </button>
            ))}
          </div>

          {/* Campaign Question Stage */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7">
              {campaignProblem.instrumentType === 'ruler' && (
                <RulerInstrument
                  lengthCm={campaignProblem.instrumentConfig.objectLength || 5.0}
                  rulerType={campaignProblem.instrumentConfig.rulerType || 'fine_1mm'}
                  objectName={campaignProblem.instrumentConfig.objectName}
                  objectColor={campaignProblem.instrumentConfig.objectColor}
                  showZoom={false}
                />
              )}

              {campaignProblem.instrumentType === 'cylinder' && (
                <GraduatedCylinderInstrument
                  volumeMl={campaignProblem.instrumentConfig.liquidVolume || 25.0}
                  cylinderType={campaignProblem.instrumentConfig.cylinderType || '100mL'}
                  liquidName={campaignProblem.instrumentConfig.liquidName}
                  liquidColor={campaignProblem.instrumentConfig.liquidColor}
                  showMeniscusLine={true}
                  showZoom={false}
                />
              )}

              {campaignProblem.instrumentType === 'buret' && (
                <BuretInstrument
                  volumeMl={campaignProblem.instrumentConfig.buretReading || 15.0}
                  maxCapacity={campaignProblem.instrumentConfig.buretCapacity || 50}
                  titrantName={campaignProblem.instrumentConfig.titrantName}
                  liquidColor={campaignProblem.instrumentConfig.liquidColor}
                  showMeniscusLine={true}
                  showZoom={false}
                />
              )}

              {campaignProblem.instrumentType === 'beaker' && (
                <BeakerInstrument
                  volumeMl={campaignProblem.instrumentConfig.beakerVolume || 120}
                  beakerType={campaignProblem.instrumentConfig.beakerType || '250mL'}
                  liquidName={campaignProblem.instrumentConfig.liquidName}
                  liquidColor={campaignProblem.instrumentConfig.liquidColor}
                  showMeniscusLine={true}
                  showZoom={false}
                />
              )}
            </div>

            <div className="lg:col-span-5 lg:sticky lg:top-20 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
              <div>
                <div className="text-xs font-bold text-blue-700 uppercase tracking-wider mb-1">
                  Level {campaignLevel}: {currentLevelConfig.name}
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">{campaignProblem.title}</h3>
                <p className="text-xs text-slate-600 mb-6">{campaignProblem.description}</p>

                <form onSubmit={handleCampaignSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
                      <span>Enter Scientific Measurement:</span>
                      <span className="text-xs font-mono text-blue-700">
                        {campaignProblem.decimalPlaces} decimal place{campaignProblem.decimalPlaces > 1 ? 's' : ''}
                      </span>
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder={campaignProblem.decimalPlaces === 2 ? 'e.g. 5.43' : campaignProblem.decimalPlaces === 1 ? 'e.g. 36.7' : 'e.g. 135'}
                        value={campaignInput}
                        onChange={(e) => setCampaignInput(e.target.value)}
                        className="w-full bg-white border border-slate-300 focus:border-blue-600 rounded-xl px-4 py-2.5 text-xl text-slate-900 font-mono font-bold focus:outline-none shadow-2xs"
                      />
                      <span className="text-sm text-slate-700 font-mono font-bold px-3 py-2 bg-slate-100 rounded-xl border border-slate-200">
                        {campaignProblem.unit}
                      </span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className={`w-full py-3 text-white font-bold rounded-xl text-xs uppercase tracking-wider shadow-xs transition-all cursor-pointer ${
                      campaignFeedback.status === 'correct'
                        ? 'bg-emerald-600 hover:bg-emerald-700'
                        : campaignFeedback.status === 'wrong'
                        ? 'bg-amber-600 hover:bg-amber-700'
                        : 'bg-blue-600 hover:bg-blue-700'
                    }`}
                  >
                    {campaignFeedback.status === 'correct'
                      ? 'Next Target (Press Enter)'
                      : campaignFeedback.status === 'wrong'
                      ? 'Try Again / Re-check (Enter)'
                      : 'Check & Earn XP'}
                  </button>
                </form>

                {campaignFeedback.status !== 'none' && (
                  <div
                    className={`mt-4 p-4 rounded-xl border text-xs leading-relaxed ${
                      campaignFeedback.status === 'correct'
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                        : campaignFeedback.status === 'empty'
                        ? 'bg-amber-50 border-amber-300 text-amber-900'
                        : 'bg-rose-50 border-rose-300 text-rose-900'
                    }`}
                  >
                    <div className="font-bold flex items-center gap-1.5 mb-1 text-sm">
                      {campaignFeedback.status === 'correct' ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      ) : campaignFeedback.status === 'empty' ? (
                        <AlertCircle className="w-4 h-4 text-amber-600" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-600" />
                      )}
                      <span>
                        {campaignFeedback.status === 'correct'
                          ? 'Correct!'
                          : campaignFeedback.status === 'empty'
                          ? 'No Measurement Entered'
                          : 'Incorrect'}
                      </span>
                    </div>
                    <div>{campaignFeedback.msg}</div>

                    {campaignFeedback.status === 'wrong' && campaignFeedback.hint && (
                      <div className="mt-2.5 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-950">
                        <div className="font-bold flex items-center gap-1.5 mb-1 text-amber-900">
                          <Lightbulb className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          <span>Try Again with This Hint:</span>
                        </div>
                        <p className="leading-relaxed">{campaignFeedback.hint}</p>
                        <p className="text-slate-500 font-medium mt-1.5 text-[11px]">
                          Edit your measurement in the box above, then click <strong>&ldquo;Try Again&rdquo;</strong> (or press Enter) to re-check.
                        </p>
                      </div>
                    )}

                    {campaignFeedback.status === 'correct' && (
                      <button
                        onClick={handleNextCampaignTarget}
                        className="mt-3 w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                      >
                        <span>Next Target</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================
          MODE 2: 60-SECOND SPEED BLITZ
          ========================================= */}
      {activeGameMode === 'blitz' && (
        <div className="space-y-6">
          {!blitzActive && !blitzSummary && (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center max-w-2xl mx-auto shadow-sm space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-2 border border-amber-200">
                <Clock className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900">60-Second Precision Blitz</h2>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                Read as many scientific instruments as accurately as possible in 60 seconds. Build streaks to unlock massive score multipliers!
              </p>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 max-w-sm mx-auto flex justify-around text-xs text-slate-600">
                <div>
                  <div className="font-bold text-slate-900 text-base">60s</div>
                  <div>Time Limit</div>
                </div>
                <div className="w-px h-8 bg-slate-200" />
                <div>
                  <div className="font-bold text-amber-600 text-base">4x</div>
                  <div>Max Combo</div>
                </div>
                <div className="w-px h-8 bg-slate-200" />
                <div>
                  <div className="font-bold text-blue-700 text-base">+30 XP</div>
                  <div>Per Target</div>
                </div>
              </div>

              <button
                onClick={handleStartBlitz}
                className="px-8 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-xs transition-all flex items-center gap-2 mx-auto cursor-pointer"
              >
                <Play className="w-4 h-4 fill-white" />
                Start Blitz Round
              </button>
            </div>
          )}

          {blitzActive && blitzProblem && (
            <div className="space-y-4">
              {/* Blitz HUD Bar */}
              <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between gap-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center font-mono font-bold text-xl border border-amber-200">
                    {blitzTimeLeft}s
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Current Score</div>
                    <div className="text-xl font-mono font-bold text-slate-900">{blitzScore} pts</div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Streak Multiplier</div>
                    <div className="text-lg font-mono font-bold text-orange-600 flex items-center gap-1 justify-end">
                      <Flame className="w-4 h-4 text-orange-500" />
                      {blitzStreak}x ({blitzMultiplier}x bonus)
                    </div>
                  </div>
                </div>
              </div>

              {/* Instrument + Rapid Answer Form */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-7">
                  {blitzProblem.instrumentType === 'ruler' && (
                    <RulerInstrument
                      lengthCm={blitzProblem.instrumentConfig.objectLength || 5.0}
                      rulerType={blitzProblem.instrumentConfig.rulerType || 'fine_1mm'}
                      objectName={blitzProblem.instrumentConfig.objectName}
                      showZoom={false}
                    />
                  )}

                  {blitzProblem.instrumentType === 'cylinder' && (
                    <GraduatedCylinderInstrument
                      volumeMl={blitzProblem.instrumentConfig.liquidVolume || 25.0}
                      cylinderType={blitzProblem.instrumentConfig.cylinderType || '100mL'}
                      liquidName={blitzProblem.instrumentConfig.liquidName}
                      liquidColor={blitzProblem.instrumentConfig.liquidColor}
                      showMeniscusLine={true}
                      showZoom={false}
                    />
                  )}

                  {blitzProblem.instrumentType === 'buret' && (
                    <BuretInstrument
                      volumeMl={blitzProblem.instrumentConfig.buretReading || 15.0}
                      maxCapacity={blitzProblem.instrumentConfig.buretCapacity || 50}
                      titrantName={blitzProblem.instrumentConfig.titrantName}
                      liquidColor={blitzProblem.instrumentConfig.liquidColor}
                      showMeniscusLine={true}
                      showZoom={false}
                    />
                  )}

                  {blitzProblem.instrumentType === 'beaker' && (
                    <BeakerInstrument
                      volumeMl={blitzProblem.instrumentConfig.beakerVolume || 120}
                      beakerType={blitzProblem.instrumentConfig.beakerType || '250mL'}
                      liquidName={blitzProblem.instrumentConfig.liquidName}
                      liquidColor={blitzProblem.instrumentConfig.liquidColor}
                      showMeniscusLine={true}
                      showZoom={false}
                    />
                  )}
                </div>

                <div className="lg:col-span-5 lg:sticky lg:top-20 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                  <form onSubmit={handleBlitzSubmit} className="space-y-4">
                    <div className="text-xs font-bold text-blue-700 uppercase tracking-wider">
                      Target: {blitzProblem.title}
                    </div>
                    <div className="text-xs text-slate-600">{blitzProblem.description}</div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-700 flex justify-between">
                        <span>Enter Value:</span>
                        <span className="font-mono text-blue-700">
                          {blitzProblem.decimalPlaces} decimal place{blitzProblem.decimalPlaces > 1 ? 's' : ''}
                        </span>
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          autoFocus
                          placeholder={blitzProblem.decimalPlaces === 2 ? 'e.g. 5.43' : blitzProblem.decimalPlaces === 1 ? 'e.g. 36.7' : 'e.g. 135'}
                          value={blitzInput}
                          onChange={(e) => setBlitzInput(e.target.value)}
                          className="w-full bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-xl text-slate-900 font-mono font-bold focus:border-blue-600 focus:outline-none shadow-2xs"
                        />
                        <span className="text-sm text-slate-700 font-mono font-bold px-3 py-2 bg-slate-100 rounded-xl border border-slate-200">
                          {blitzProblem.unit}
                        </span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className={`flex-1 py-3 text-white font-bold rounded-xl text-xs uppercase tracking-wider shadow-xs transition-all cursor-pointer ${
                          blitzFeedback?.type === 'wrong'
                            ? 'bg-amber-600 hover:bg-amber-700'
                            : 'bg-blue-600 hover:bg-blue-700'
                        }`}
                      >
                        {blitzFeedback?.type === 'wrong' ? 'Try Again (Enter)' : 'Submit'}
                      </button>
                      <button
                        type="button"
                        onClick={handleSkipBlitzProblem}
                        className="px-3.5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1 shrink-0"
                        title="Skip this target"
                      >
                        <span>Skip</span>
                        <FastForward className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </form>

                  {blitzFeedback && (
                    <div
                      className={`mt-2 text-center text-xs font-mono font-bold p-2.5 rounded-lg border ${
                        blitzFeedback.type === 'correct'
                          ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                          : blitzFeedback.type === 'warning'
                          ? 'bg-amber-50 text-amber-900 border-amber-200'
                          : 'bg-rose-50 text-rose-900 border-rose-200'
                      }`}
                    >
                      {blitzFeedback.msg}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {blitzSummary && (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center max-w-md mx-auto shadow-sm space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200">
                <Trophy className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900">Blitz Round Complete!</h2>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-600">Total Score:</span>
                  <span className="font-mono font-bold text-blue-700">{blitzSummary.score} pts</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Targets Solved:</span>
                  <span className="font-mono font-bold text-slate-900">{blitzSummary.solved}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Best Streak:</span>
                  <span className="font-mono font-bold text-orange-600">{blitzSummary.bestStreak}x</span>
                </div>
              </div>

              <button
                onClick={handleStartBlitz}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs uppercase tracking-wider shadow-xs cursor-pointer"
              >
                Play Again
              </button>
            </div>
          )}
        </div>
      )}

      {/* =========================================
          MODE 3: SPOT THE ERROR MYSTERY LAB
          ========================================= */}
      {activeGameMode === 'spot_error' && (
        <div className="space-y-6">
          {(() => {
            const prob = SPOT_THE_ERROR_PROBLEMS[errorIndex];
            return (
              <div className="space-y-6">
                <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between shadow-sm">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
                      Inspector Case #{errorIndex + 1} of {SPOT_THE_ERROR_PROBLEMS.length}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500">
                    A chemistry student turned in the lab notebook entry shown below. Evaluate their claim!
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  {/* Left Column: Visual Instrument */}
                  <div className="lg:col-span-7">
                    {prob.instrumentType === 'ruler' && (
                      <RulerInstrument
                        lengthCm={prob.instrumentConfig.objectLength}
                        rulerType={prob.instrumentConfig.rulerType}
                        objectName={prob.instrumentConfig.objectName}
                        showZoom={false}
                      />
                    )}

                    {prob.instrumentType === 'cylinder' && (
                      <GraduatedCylinderInstrument
                        volumeMl={prob.instrumentConfig.liquidVolume}
                        cylinderType={prob.instrumentConfig.cylinderType}
                        liquidName={prob.instrumentConfig.liquidName}
                        liquidColor={prob.instrumentConfig.liquidColor}
                        showMeniscusLine={true}
                        showZoom={false}
                      />
                    )}

                    {prob.instrumentType === 'buret' && (
                      <BuretInstrument
                        volumeMl={prob.instrumentConfig.buretReading || 18.35}
                        maxCapacity={prob.instrumentConfig.buretCapacity || 50}
                        titrantName={prob.instrumentConfig.titrantName}
                        liquidColor={prob.instrumentConfig.liquidColor}
                        showMeniscusLine={true}
                        showZoom={false}
                      />
                    )}

                    {prob.instrumentType === 'beaker' && (
                      <BeakerInstrument
                        volumeMl={prob.instrumentConfig.beakerVolume || 120}
                        beakerType={prob.instrumentConfig.beakerType || '250mL'}
                        liquidName={prob.instrumentConfig.liquidName}
                        liquidColor={prob.instrumentConfig.liquidColor}
                        showMeniscusLine={true}
                        showZoom={false}
                      />
                    )}
                  </div>

                  {/* Right Column: Student Claim & Evaluation Choices */}
                  <div className="lg:col-span-5 lg:sticky lg:top-20 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                    <div className="space-y-4">
                      {/* Notebook Card */}
                      <div className="bg-amber-50/70 text-slate-900 p-4 rounded-xl border border-amber-200 font-mono text-xs shadow-2xs">
                        <div className="font-bold border-b border-amber-200 pb-1.5 text-slate-800 flex justify-between">
                          <span>LAB NOTEBOOK ENTRY</span>
                          <span>CASE #{errorIndex + 1}</span>
                        </div>
                        <div className="mt-2.5 space-y-1 text-slate-700">
                          <div>
                            Recorded Measurement: <strong className="text-slate-900">{prob.studentClaim.recordedValue}</strong>
                          </div>
                          <div>
                            Claimed Certain Digits: <strong className="text-slate-900">{prob.studentClaim.certainDigitsClaimed}</strong>
                          </div>
                          <div>
                            Claimed Uncertain Digit: <strong className="text-slate-900">{prob.studentClaim.uncertainDigitClaimed}</strong>
                          </div>
                        </div>
                      </div>

                      {/* Multiple Choice Options */}
                      <div className="space-y-2">
                        <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                          Select Scientific Evaluation:
                        </div>
                        {prob.options.map((opt) => {
                          const isSelected = selectedOption === opt.id;
                          const isWrong = wrongOptions.includes(opt.id);
                          const isCorrect = errorFeedback?.isCorrect && isSelected;
                          const isLocked = errorFeedback?.isCorrect === true || isWrong;

                          return (
                            <button
                              key={opt.id}
                              disabled={isLocked}
                              onClick={() => handleSelectErrorChoice(opt.id)}
                              className={`w-full p-3 rounded-xl text-left text-xs font-medium border transition-all cursor-pointer ${
                                isCorrect
                                  ? 'bg-emerald-50 border-emerald-400 text-emerald-900 font-bold'
                                  : isWrong
                                  ? 'bg-rose-50/70 border-rose-300 text-rose-800 line-through opacity-70 cursor-not-allowed'
                                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span>{opt.label}</span>
                                {isWrong && (
                                  <span className="text-[10px] font-bold text-rose-600 uppercase shrink-0">Incorrect</span>
                                )}
                                {isCorrect && (
                                  <span className="text-[10px] font-bold text-emerald-600 uppercase shrink-0">Correct</span>
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Feedback Explanation */}
                    {errorFeedback && (
                      <div
                        className={`mt-4 p-4 rounded-xl border text-xs leading-relaxed ${
                          errorFeedback.isCorrect
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                            : 'bg-amber-50 border-amber-300 text-amber-900'
                        }`}
                      >
                        <div className="font-bold mb-1 flex items-center gap-1.5">
                          {errorFeedback.isCorrect ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          ) : (
                            <Lightbulb className="w-4 h-4 text-amber-600" />
                          )}
                          <span>{errorFeedback.msg}</span>
                        </div>

                        {!errorFeedback.isCorrect && errorFeedback.hint && (
                          <div className="mt-2 text-slate-800 bg-white/80 p-2.5 rounded-lg border border-amber-200 leading-relaxed">
                            <span className="font-bold text-amber-900 block mb-0.5">Try Again Hint:</span>
                            {errorFeedback.hint}
                          </div>
                        )}

                        {errorFeedback.isCorrect && (
                          <>
                            <div className="mt-2 text-emerald-950 bg-emerald-100/60 p-2.5 rounded-lg border border-emerald-200 leading-relaxed">
                              <span className="font-bold text-emerald-900">Lab Analysis: </span>
                              {errorFeedback.explanation}
                            </div>

                            <button
                              onClick={handleNextSpotError}
                              className="mt-3 w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                            >
                              <span>Next Mystery Case</span>
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
};
