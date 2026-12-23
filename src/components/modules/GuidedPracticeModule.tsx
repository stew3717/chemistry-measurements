import React, { useState } from 'react';
import { PracticeProblem, StudentStats } from '../../types/measurement';
import { GUIDED_PRACTICE_PROBLEMS, generateRandomProblem } from '../../data/measurementData';
import { RulerInstrument } from '../instruments/RulerInstrument';
import { GraduatedCylinderInstrument } from '../instruments/GraduatedCylinderInstrument';
import { BuretInstrument } from '../instruments/BuretInstrument';
import { BeakerInstrument } from '../instruments/BeakerInstrument';
import { sounds } from '../../utils/audio';
import {
  CheckCircle2,
  XCircle,
  RotateCcw,
  ChevronRight,
  Lightbulb,
  Award,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface GuidedPracticeModuleProps {
  stats: StudentStats;
  onUpdateStats: (newStats: StudentStats) => void;
  onGoToQuest?: () => void;
  onGoToReflection?: () => void;
}

const REQUIRED_PRACTICE_PROBLEMS = 5;

export const GuidedPracticeModule: React.FC<GuidedPracticeModuleProps> = ({
  stats,
  onUpdateStats,
  onGoToQuest,
  onGoToReflection,
}) => {
  const [problemIndex, setProblemIndex] = useState(0);
  const [problems, setProblems] = useState<PracticeProblem[]>(GUIDED_PRACTICE_PROBLEMS);
  const [solvedIds, setSolvedIds] = useState<string[]>([]);
  const [currentAttempts, setCurrentAttempts] = useState<number>(0);

  // Student inputs: Just smallest marked division & full scientific measurement!
  const [userSmallestDiv, setUserSmallestDiv] = useState('');
  const [userFullValue, setUserFullValue] = useState('');

  const [showHint, setShowHint] = useState<boolean>(false);
  const [submissionState, setSubmissionState] = useState<'unsubmitted' | 'correct' | 'incorrect'>('unsubmitted');
  const [feedbackMessage, setFeedbackMessage] = useState<string>('');
  const [emptyWarning, setEmptyWarning] = useState<string>('');
  const [activeHint, setActiveHint] = useState<string>('');
  const [subFeedback, setSubFeedback] = useState<{ divOk: boolean; valOk: boolean; divMsg?: string; valMsg?: string }>({
    divOk: true,
    valOk: true,
  });

  const currentProblem = problems[problemIndex] || problems[0];
  const practiceSolved = stats.practiceSolved || 0;
  const isPracticeGoalMet = practiceSolved >= REQUIRED_PRACTICE_PROBLEMS;
  const goalPercent = Math.min(100, Math.round((practiceSolved / REQUIRED_PRACTICE_PROBLEMS) * 100));

  const handleResetForm = () => {
    setUserSmallestDiv('');
    setUserFullValue('');
    setSubmissionState('unsubmitted');
    setFeedbackMessage('');
    setEmptyWarning('');
    setActiveHint('');
    setSubFeedback({ divOk: true, valOk: true });
    setShowHint(false);
    setCurrentAttempts(0);
  };

  const handleSelectProblem = (idx: number) => {
    setProblemIndex(idx);
    handleResetForm();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // If already correct, pressing Enter simply advances to the next problem!
    if (submissionState === 'correct') {
      handleNextProblem();
      return;
    }

    const expectedVal = currentProblem.expectedValue;
    const expectedDiv = currentProblem.smallestDivision;
    const decPlaces = currentProblem.decimalPlaces;

    const divInput = userSmallestDiv.trim();
    const valInput = userFullValue.trim();

    // RULE 1: No points are given if enter is pressed but there is no answer typed!
    if (!divInput && !valInput) {
      setEmptyWarning('Please enter both the smallest marked division and your full scientific measurement before submitting.');
      return;
    }

    if (!divInput) {
      setEmptyWarning('Please enter the smallest marked division before submitting.');
      return;
    }

    if (!valInput) {
      setEmptyWarning('Please enter your full scientific measurement before submitting.');
      return;
    }

    setEmptyWarning('');

    const parsedDiv = parseFloat(divInput);
    const parsedVal = parseFloat(valInput);

    if (isNaN(parsedDiv) || isNaN(parsedVal)) {
      setFeedbackMessage('Please enter valid numeric values for both fields.');
      setSubmissionState('incorrect');
      setActiveHint('Enter standard decimal or integer numbers (e.g. 0.1, 1, 4.73).');
      sounds.playIncorrect();
      return;
    }

    // 1. Check Smallest Marked Division
    const isDivCorrect = Math.abs(parsedDiv - expectedDiv) < 0.001;

    // 2. Check decimal places of the full measurement
    const decimalMatch = valInput.split('.');
    const enteredDecimals = decimalMatch.length > 1 ? decimalMatch[1].length : 0;
    const isDecimalCountCorrect = enteredDecimals === decPlaces;

    // 3. Check value tolerance
    const allowedDiff = decPlaces === 2 ? 0.04 : decPlaces === 1 ? 0.25 : 5.1;
    const isValNear = Math.abs(parsedVal - expectedVal) <= allowedDiff;

    // RULE 2: If incorrect, do NOT give the correct answer right away. Give a hint and let them try again!
    const nextAttemptCount = currentAttempts + 1;
    const isAlreadySolved = solvedIds.includes(currentProblem.id);

    if (!isDivCorrect) {
      sounds.playIncorrect();
      setSubmissionState('incorrect');
      setCurrentAttempts(nextAttemptCount);
      if (!isAlreadySolved) {
        onUpdateStats({ ...stats, practiceAttempts: (stats.practiceAttempts || 0) + 1 });
      }

      let divHint = '';
      if (currentProblem.instrumentType === 'ruler') {
        divHint = expectedDiv === 0.1
          ? 'Count the small spaces between 0 and 1 cm. There are 10 tick marks, meaning each line is 0.1 cm (1 mm).'
          : 'Look at the ruler markings. There are no intermediate subdivisions between whole cm numbers, so each line is 1 cm.';
      } else if (currentProblem.instrumentType === 'cylinder') {
        divHint = 'Look at two consecutive numbered marks (e.g. 30 and 40 mL). Count how many tick intervals divide that range to find the value of each mark.';
      } else if (currentProblem.instrumentType === 'buret') {
        divHint = 'On a buret, look at the graduations between whole mL numbers (e.g. between 24 and 25 mL). There are 10 tick subdivisions between each 1 mL.';
      } else if (currentProblem.instrumentType === 'beaker') {
        divHint = 'On a beaker, graduation lines are spaced far apart. Note the difference between consecutive lines (e.g. 25 mL or 50 mL steps).';
      } else {
        divHint = 'Examine the smallest tick intervals between numbered lines.';
      }

      setSubFeedback({
        divOk: false,
        valOk: isDecimalCountCorrect && isValNear,
        divMsg: `Hint: ${divHint}`,
      });
      setActiveHint(divHint);
      setFeedbackMessage(`Smallest division (${divInput} ${currentProblem.unit}) is incorrect. Review the hint, adjust your value, and try again!`);
      return;
    }

    if (!isDecimalCountCorrect) {
      sounds.playIncorrect();
      setSubmissionState('incorrect');
      setCurrentAttempts(nextAttemptCount);
      if (!isAlreadySolved) {
        onUpdateStats({ ...stats, practiceAttempts: (stats.practiceAttempts || 0) + 1 });
      }

      let decimalHint = '';
      if (enteredDecimals < decPlaces) {
        decimalHint = `Your measurement (${valInput}) is missing an estimated decimal place! Record all certain digits from markings PLUS exactly ONE estimated uncertain digit between marks (${decPlaces} decimal place${decPlaces > 1 ? 's' : ''}).`;
      } else {
        decimalHint = `Your measurement (${valInput}) has too many decimal places for this instrument. An instrument only allows ONE estimated uncertain digit beyond marked lines.`;
      }

      setSubFeedback({
        divOk: true,
        valOk: false,
        valMsg: `Hint on Precision: ${decimalHint}`,
      });
      setActiveHint(decimalHint);
      setFeedbackMessage(`Precision / Sig Fig Error. Review the hint, adjust your decimal places, and try again!`);
      return;
    }

    if (!isValNear) {
      sounds.playIncorrect();
      setSubmissionState('incorrect');
      setCurrentAttempts(nextAttemptCount);
      if (!isAlreadySolved) {
        onUpdateStats({ ...stats, practiceAttempts: (stats.practiceAttempts || 0) + 1 });
      }

      let valHint = '';
      if (currentProblem.instrumentType === 'buret') {
        valHint = 'Special Buret Reminder: Buret scales read downwards from 0.00 mL at the top to 50.00 mL at the bottom. Make sure you read downwards from the number above the meniscus!';
      } else if (parsedVal > expectedVal) {
        valHint = `Your reading (${valInput} ${currentProblem.unit}) is too high. Look carefully at the bottom of the meniscus (or specimen end) and locate the nearest graduation mark just below it.`;
      } else {
        valHint = `Your reading (${valInput} ${currentProblem.unit}) is too low. Look carefully at the bottom of the meniscus (or specimen end) and locate the nearest graduation mark just above it.`;
      }

      setSubFeedback({
        divOk: true,
        valOk: false,
        valMsg: `Hint: ${valHint}`,
      });
      setActiveHint(valHint);
      setFeedbackMessage(`Measurement estimate is off. Read the hint below, adjust your value, and try again!`);
      return;
    }

    // Both are completely correct!
    sounds.playCorrect();
    setSubmissionState('correct');
    setActiveHint('');
    setSubFeedback({ divOk: true, valOk: true });
    setFeedbackMessage(
      `Perfect! Smallest division = ${expectedDiv} ${currentProblem.unit}, and measurement = ${valInput} ${currentProblem.unit} (${decPlaces} decimal place${
        decPlaces > 1 ? 's' : ''
      }).`
    );

    // Update XP & Stats (only count a problem once toward practiceSolved / attempts)
    if (!isAlreadySolved) {
      const wasFirstTry = currentAttempts === 0;
      setSolvedIds((prev) => [...prev, currentProblem.id]);

      const newBadges = [...stats.badges];
      const firstDigitBadge = newBadges.find((b) => b.id === 'first_digit');
      if (firstDigitBadge && !firstDigitBadge.unlocked) {
        firstDigitBadge.unlocked = true;
      }

      const updatedStreak = stats.currentStreak + 1;
      const updatedBestStreak = Math.max(updatedStreak, stats.bestStreak);

      onUpdateStats({
        ...stats,
        totalSolved: stats.totalSolved + 1,
        correctFirstTry: stats.correctFirstTry + (wasFirstTry ? 1 : 0),
        xp: stats.xp + 25,
        currentStreak: updatedStreak,
        bestStreak: updatedBestStreak,
        badges: newBadges,
        practiceSolved: (stats.practiceSolved || 0) + 1,
        practiceAttempts: (stats.practiceAttempts || 0) + 1,
        practiceFirstTry: (stats.practiceFirstTry || 0) + (wasFirstTry ? 1 : 0),
      });
    }

    confetti({
      particleCount: 40,
      spread: 60,
      origin: { y: 0.7 },
    });
  };

  const handleNextProblem = () => {
    if (problemIndex < problems.length - 1) {
      setProblemIndex(problemIndex + 1);
    } else {
      const newProb = generateRandomProblem();
      setProblems([...problems, newProb]);
      setProblemIndex(problems.length);
    }
    handleResetForm();
  };

  const handleGenerateCustom = () => {
    const newProb = generateRandomProblem();
    setProblems([...problems, newProb]);
    setProblemIndex(problems.length);
    handleResetForm();
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Header & Problem Selector Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="text-xs uppercase tracking-wider text-blue-700 font-bold flex items-center gap-1.5 mb-1">
            <Award className="w-4 h-4 text-blue-600" />
            Guided Practice Lab • Problem {problemIndex + 1} of {problems.length}
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">{currentProblem.title}</h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">{currentProblem.description}</p>
        </div>

        {/* Quick Problem Selector Buttons */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-50 p-2 rounded-xl border border-slate-200">
          {problems.map((prob, idx) => (
            <button
              key={prob.id}
              onClick={() => handleSelectProblem(idx)}
              className={`w-7 h-7 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                problemIndex === idx
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {idx + 1}
            </button>
          ))}
          <button
            onClick={() => handleGenerateCustom()}
            className="text-[11px] font-semibold px-2.5 py-1 bg-white hover:bg-slate-100 text-slate-700 rounded-md border border-slate-200 ml-1 transition-colors cursor-pointer"
            title="Generate a new randomized chemistry problem"
          >
            + Random
          </button>
        </div>
      </div>

      {/* Practice Unlock Progress / Move-On Choice Bar */}
      {isPracticeGoalMet ? (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2 text-sm font-bold text-emerald-900">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                Practice goal complete ({practiceSolved} solved) — you&apos;ve unlocked the next parts!
              </span>
            </div>
            <p className="text-xs text-emerald-800">
              Do more practice problems here if you want, or move on to <strong>03 Quest &amp; Blitz</strong> or{' '}
              <strong>04 Reflection</strong>.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={handleGenerateCustom}
              className="px-3.5 py-2 bg-white hover:bg-emerald-100/60 text-emerald-900 border border-emerald-300 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              More Practice
            </button>
            {onGoToQuest && (
              <button
                onClick={onGoToQuest}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Move On: Quest &amp; Blitz</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
            {onGoToReflection && (
              <button
                onClick={onGoToReflection}
                className="px-3.5 py-2 text-emerald-800 hover:text-emerald-950 text-xs font-semibold underline underline-offset-2 cursor-pointer whitespace-nowrap"
              >
                Skip to Reflection
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs sm:text-sm text-slate-700">
            Solve <strong className="text-slate-900">{REQUIRED_PRACTICE_PROBLEMS - practiceSolved} more</strong>{' '}
            practice problem{REQUIRED_PRACTICE_PROBLEMS - practiceSolved === 1 ? '' : 's'} to unlock{' '}
            <strong>03 Quest &amp; Blitz</strong> and <strong>04 Reflection</strong>.
          </div>
          <div className="flex items-center gap-3 shrink-0 min-w-[180px]">
            <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 rounded-full transition-all duration-300"
                style={{ width: `${goalPercent}%` }}
              />
            </div>
            <span className="text-xs font-mono font-bold text-slate-700 tabular-nums">
              {practiceSolved}/{REQUIRED_PRACTICE_PROBLEMS}
            </span>
          </div>
        </div>
      )}

      {/* Main Grid: Instrument on Left, Interactive Question Input on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Visual Instrument */}
        <div className="lg:col-span-7 space-y-4">
          {currentProblem.instrumentType === 'ruler' && (
            <RulerInstrument
              lengthCm={currentProblem.instrumentConfig.objectLength || 5.0}
              rulerType={currentProblem.instrumentConfig.rulerType || 'fine_1mm'}
              objectName={currentProblem.instrumentConfig.objectName}
              objectColor={currentProblem.instrumentConfig.objectColor}
              showZoom={false}
              highlightZones={false}
            />
          )}

          {currentProblem.instrumentType === 'cylinder' && (
            <GraduatedCylinderInstrument
              volumeMl={currentProblem.instrumentConfig.liquidVolume || 25.0}
              cylinderType={currentProblem.instrumentConfig.cylinderType || '100mL'}
              liquidName={currentProblem.instrumentConfig.liquidName}
              liquidColor={currentProblem.instrumentConfig.liquidColor}
              showMeniscusLine={true}
              showZoom={false}
            />
          )}

          {currentProblem.instrumentType === 'buret' && (
            <BuretInstrument
              volumeMl={currentProblem.instrumentConfig.buretReading || 15.0}
              maxCapacity={currentProblem.instrumentConfig.buretCapacity || 50}
              titrantName={currentProblem.instrumentConfig.titrantName}
              liquidColor={currentProblem.instrumentConfig.liquidColor}
              showMeniscusLine={true}
              showZoom={false}
            />
          )}

          {currentProblem.instrumentType === 'beaker' && (
            <BeakerInstrument
              volumeMl={currentProblem.instrumentConfig.beakerVolume || 120}
              beakerType={currentProblem.instrumentConfig.beakerType || '250mL'}
              liquidName={currentProblem.instrumentConfig.liquidName}
              liquidColor={currentProblem.instrumentConfig.liquidColor}
              showMeniscusLine={true}
              showZoom={false}
            />
          )}
        </div>

        {/* Right Column: Clean 2-Question Form */}
        <div className="lg:col-span-5 lg:sticky lg:top-20 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm flex flex-col justify-between">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="border-b border-slate-100 pb-3">
              <span className="text-xs uppercase tracking-wider font-bold text-slate-500">Laboratory Data Entry</span>
              <p className="text-xs text-slate-600 mt-0.5">
                Examine the instrument markings carefully to answer both questions.
              </p>
            </div>

            {/* Question 1: Smallest Marked Division */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-800 flex items-center justify-between">
                <span>1. Smallest Marked Division:</span>
                <span className="text-[11px] text-slate-500 font-normal">Spacing between lines</span>
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="e.g. 0.1, 1, or 25"
                  value={userSmallestDiv}
                  onChange={(e) => setUserSmallestDiv(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-base text-slate-900 font-mono font-bold focus:bg-white focus:border-blue-600 focus:outline-none transition-colors"
                />
                <span className="text-xs text-slate-700 font-mono font-bold px-3 py-2.5 bg-slate-100 rounded-xl border border-slate-200 shrink-0">
                  {currentProblem.unit}
                </span>
              </div>
              {subFeedback.divMsg && (
                <p className="text-xs text-rose-600 mt-1 font-medium">{subFeedback.divMsg}</p>
              )}
            </div>

            {/* Question 2: Full Scientific Measurement */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-800 flex items-center justify-between">
                <span>2. Full Scientific Measurement:</span>
                <span className="text-[11px] text-blue-700 font-medium">All certain + 1 uncertain digit</span>
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder={
                    currentProblem.decimalPlaces === 2
                      ? 'e.g. 4.73'
                      : currentProblem.decimalPlaces === 1
                      ? 'e.g. 36.6'
                      : 'e.g. 135'
                  }
                  value={userFullValue}
                  onChange={(e) => setUserFullValue(e.target.value)}
                  className="w-full bg-blue-50/40 border border-blue-300 rounded-xl px-3.5 py-2.5 text-lg text-blue-950 font-mono font-bold focus:bg-white focus:border-blue-600 focus:outline-none transition-colors shadow-2xs"
                />
                <span className="text-xs text-blue-800 font-mono font-bold px-3 py-2.5 bg-blue-50 rounded-xl border border-blue-200 shrink-0">
                  {currentProblem.unit}
                </span>
              </div>
              {subFeedback.valMsg && (
                <p className="text-xs text-rose-600 mt-1 font-medium">{subFeedback.valMsg}</p>
              )}
            </div>

            {/* Hint & Helper Controls */}
            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => setShowHint(!showHint)}
                className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1 font-semibold transition-colors cursor-pointer"
              >
                <Lightbulb className="w-3.5 h-3.5" />
                {showHint ? 'Hide Hint' : 'Need a Hint?'}
              </button>

              <button
                type="button"
                onClick={handleResetForm}
                className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1 transition-colors font-medium cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Clear Inputs
              </button>
            </div>

            {showHint && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 leading-relaxed flex items-start gap-2">
                <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>{currentProblem.hint}</span>
              </div>
            )}

            {emptyWarning && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>{emptyWarning}</span>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              className={`w-full py-3 rounded-xl text-white font-bold text-xs uppercase tracking-wider shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer ${
                submissionState === 'incorrect'
                  ? 'bg-amber-600 hover:bg-amber-700'
                  : submissionState === 'correct'
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              {submissionState === 'incorrect' ? (
                <>
                  <RotateCcw className="w-4 h-4" />
                  <span>Try Again &bull; Re-check Measurement</span>
                </>
              ) : submissionState === 'correct' ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Correct! Press Enter for Next Problem</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Check Scientific Measurement</span>
                </>
              )}
            </button>
          </form>

          {/* Feedback & Explanation Box */}
          {submissionState !== 'unsubmitted' && (
            <div
              className={`mt-4 p-4 rounded-xl border transition-all ${
                submissionState === 'correct'
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                  : 'bg-rose-50 border-rose-300 text-rose-900'
              }`}
            >
              <div className="flex items-start gap-2 font-bold text-sm mb-1.5">
                {submissionState === 'correct' ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                )}
                <span>{feedbackMessage}</span>
              </div>

              {/* In the incorrect state, give a hint and prompt to try again without showing the answer */}
              {submissionState === 'incorrect' ? (
                <div className="text-xs text-slate-700 mt-2.5 pt-2.5 border-t border-rose-200 leading-relaxed bg-amber-50/80 p-3 rounded-lg border border-amber-200">
                  <div className="flex items-center gap-1.5 font-bold text-amber-900 mb-1">
                    <Lightbulb className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>Try Again with This Hint:</span>
                  </div>
                  <p className="text-slate-800">
                    {activeHint || currentProblem.hint}
                  </p>
                  <p className="text-slate-500 font-medium mt-1.5 text-[11px]">
                    Adjust your values in the boxes above, then click <strong>&ldquo;Try Again&rdquo;</strong> (or press Enter) to re-test your measurement.
                  </p>
                </div>
              ) : (
                <>
                  <div className="text-xs text-slate-600 mt-2 pt-2 border-t border-slate-200 leading-relaxed">
                    <span className="font-semibold text-slate-900">Lab Analysis: </span>
                    {currentProblem.explanation}
                  </div>

                  <div className="mt-3 flex flex-col sm:flex-row gap-2">
                    <button
                      onClick={handleNextProblem}
                      className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-xs cursor-pointer"
                    >
                      <span>{isPracticeGoalMet ? 'More Practice' : 'Continue to Next Problem'}</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    {isPracticeGoalMet && onGoToQuest && (
                      <button
                        onClick={onGoToQuest}
                        className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-xs cursor-pointer"
                      >
                        <span>Move On: Quest &amp; Blitz</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
