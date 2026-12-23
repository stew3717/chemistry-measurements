import React, { useState, useEffect } from 'react';
import { Navbar } from './components/layout/Navbar';
import { ConceptLearnModule } from './components/modules/ConceptLearnModule';
import { GuidedPracticeModule } from './components/modules/GuidedPracticeModule';
import { GameQuestModule } from './components/modules/GameQuestModule';
import { ReflectionModule } from './components/modules/ReflectionModule';
import { CertificateModal } from './components/ui/CertificateModal';
import { StudentStats } from './types/measurement';
import { INITIAL_BADGES } from './data/measurementData';
import { Lock, BookOpen, RotateCcw } from 'lucide-react';

const LOCAL_STORAGE_KEY = 'chem_measure_student_stats_v2';
const LEGACY_STATS_KEY = 'chem_measure_student_stats_v1';
const REFLECTION_STORAGE_KEY = 'chem_measurement_reflection_data';

const createEmptyStats = (): StudentStats => ({
  totalSolved: 0,
  correctFirstTry: 0,
  currentStreak: 0,
  bestStreak: 0,
  xp: 0,
  completedQuests: [],
  badges: INITIAL_BADGES,
  recentMistakes: [],
  exploredLearnTabs: [],
  exploredGlassware: [],
  practiceSolved: 0,
  practiceAttempts: 0,
  practiceFirstTry: 0,
  questSolved: 0,
  questXpEarned: 0,
  blitzSolved: 0,
  blitzBestScore: 0,
  blitzBestStreak: 0,
  blitzRounds: 0,
  spotErrorSolved: 0,
});

const REQUIRED_PRACTICE_PROBLEMS = 5;

export default function App() {
  const [activeModule, setActiveModule] = useState<'learn' | 'practice' | 'game' | 'reflect'>('learn');
  const [certificateOpen, setCertificateOpen] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [confirmReset, setConfirmReset] = useState(false);

  // Student stats with localStorage persistence
  const [stats, setStats] = useState<StudentStats>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {}
      }
    }
    return createEmptyStats();
  });

  const ALL_LEARN_TABS = ['concept', 'meniscus', 'sandbox', 'pitfalls'];
  const ALL_GLASSWARE = ['cylinder', 'buret', 'beaker'];
  const exploredTabs = stats.exploredLearnTabs || [];
  const exploredGlassware = stats.exploredGlassware || [];
  const isGlasswareComplete = ALL_GLASSWARE.every((g) => exploredGlassware.includes(g));
  const isPart2Complete = exploredTabs.includes('meniscus') && isGlasswareComplete;
  const isLearnComplete = ALL_LEARN_TABS.every((t) => exploredTabs.includes(t)) && isGlasswareComplete;
  const completedLearnCount = [
    exploredTabs.includes('concept'),
    isPart2Complete,
    exploredTabs.includes('sandbox'),
    exploredTabs.includes('pitfalls'),
  ].filter(Boolean).length;
  const practiceSolved = stats.practiceSolved || 0;
  const isPracticeComplete = practiceSolved >= REQUIRED_PRACTICE_PROBLEMS;
  const isNextPartsUnlocked = isLearnComplete && isPracticeComplete;

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(stats));
  }, [stats]);

  const handleUpdateStats = (newStats: StudentStats) => {
    setStats(newStats);
  };

  const handleResetAll = () => {
    localStorage.removeItem(LOCAL_STORAGE_KEY);
    localStorage.removeItem(LEGACY_STATS_KEY);
    localStorage.removeItem(REFLECTION_STORAGE_KEY);
    setStats(createEmptyStats());
    setActiveModule('learn');
    setCertificateOpen(false);
    setConfirmReset(false);
    setResetKey((k) => k + 1);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col selection:bg-blue-600 selection:text-white">
      {/* Top Navigation */}
      <Navbar
        activeModule={activeModule}
        setActiveModule={setActiveModule}
        stats={stats}
        onOpenCertificate={() => setCertificateOpen(true)}
      />

      {/* Main Module Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeModule === 'learn' && (
          <ConceptLearnModule
            key={`learn-${resetKey}`}
            stats={stats}
            onUpdateStats={handleUpdateStats}
            onStartPractice={() => setActiveModule('practice')}
          />
        )}

        {activeModule === 'practice' &&
          (isLearnComplete ? (
            <GuidedPracticeModule
              key={`practice-${resetKey}`}
              stats={stats}
              onUpdateStats={handleUpdateStats}
              onGoToQuest={() => setActiveModule('game')}
              onGoToReflection={() => setActiveModule('reflect')}
            />
          ) : (
            <div className="bg-white border border-amber-200 rounded-2xl p-8 sm:p-12 text-center space-y-5 max-w-md mx-auto shadow-sm my-8">
              <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto">
                <Lock className="w-7 h-7" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-xl font-bold text-slate-900">Practice Lab Locked</h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Complete all <strong>4 interactive parts</strong> in <strong>01 Learn</strong> first to unlock the Practice Lab.
                </p>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600">
                <span>Completed: </span>
                <strong className="text-amber-800 font-bold tabular-nums">
                  {completedLearnCount} of 4 parts done
                </strong>
              </div>
              <button
                onClick={() => setActiveModule('learn')}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors shadow-xs cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                <span>Return to 01 Learn</span>
              </button>
            </div>
          ))}

        {activeModule === 'game' &&
          (isNextPartsUnlocked ? (
            <GameQuestModule
              key={`game-${resetKey}`}
              stats={stats}
              onUpdateStats={handleUpdateStats}
              onOpenCertificate={() => setCertificateOpen(true)}
            />
          ) : (
            <div className="bg-white border border-amber-200 rounded-2xl p-8 sm:p-12 text-center space-y-5 max-w-md mx-auto shadow-sm my-8">
              <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto">
                <Lock className="w-7 h-7" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-xl font-bold text-slate-900">Quest &amp; Blitz Locked</h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Complete at least <strong>{REQUIRED_PRACTICE_PROBLEMS} practice problems</strong> in{' '}
                  <strong>02 Practice Lab</strong> to unlock Quest &amp; Blitz and Reflection.
                </p>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600">
                <span>Practice Progress: </span>
                <strong className="text-amber-800 font-bold tabular-nums">
                  {Math.min(practiceSolved, REQUIRED_PRACTICE_PROBLEMS)} of {REQUIRED_PRACTICE_PROBLEMS} problems solved
                </strong>
              </div>
              <button
                onClick={() => setActiveModule(isLearnComplete ? 'practice' : 'learn')}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors shadow-xs cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                <span>{isLearnComplete ? 'Go to 02 Practice Lab' : 'Finish 01 Learn First'}</span>
              </button>
            </div>
          ))}

        {activeModule === 'reflect' &&
          (isNextPartsUnlocked ? (
            <ReflectionModule key={`reflect-${resetKey}`} stats={stats} />
          ) : (
            <div className="bg-white border border-amber-200 rounded-2xl p-8 sm:p-12 text-center space-y-5 max-w-md mx-auto shadow-sm my-8">
              <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto">
                <Lock className="w-7 h-7" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-xl font-bold text-slate-900">Reflection Locked</h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Complete at least <strong>{REQUIRED_PRACTICE_PROBLEMS} practice problems</strong> in{' '}
                  <strong>02 Practice Lab</strong> to unlock your Reflection &amp; Summary page.
                </p>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600">
                <span>Practice Progress: </span>
                <strong className="text-amber-800 font-bold tabular-nums">
                  {Math.min(practiceSolved, REQUIRED_PRACTICE_PROBLEMS)} of {REQUIRED_PRACTICE_PROBLEMS} problems solved
                </strong>
              </div>
              <button
                onClick={() => setActiveModule(isLearnComplete ? 'practice' : 'learn')}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors shadow-xs cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                <span>{isLearnComplete ? 'Go to 02 Practice Lab' : 'Finish 01 Learn First'}</span>
              </button>
            </div>
          ))}
      </main>

      {/* Certificate Modal */}
      <CertificateModal
        isOpen={certificateOpen}
        onClose={() => setCertificateOpen(false)}
        stats={stats}
      />

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-5 text-center text-xs text-slate-500 print:hidden">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-800">ChemMeasure Lab</span>
            <span className="text-slate-300">·</span>
            <span>Certain Digits + 1 Estimated Digit</span>
          </div>

          <div className="flex items-center gap-3 text-xs">
            {confirmReset ? (
              <>
                <span className="text-slate-600">Reset all progress?</span>
                <button
                  onClick={handleResetAll}
                  className="text-rose-700 hover:text-rose-800 font-semibold cursor-pointer"
                >
                  Confirm
                </button>
                <button
                  onClick={() => setConfirmReset(false)}
                  className="text-slate-500 hover:text-slate-800 font-medium cursor-pointer"
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 text-slate-500 hover:text-slate-800 font-medium transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset progress</span>
              </button>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
