import React, { useState, useEffect } from 'react';
import { Navbar } from './components/layout/Navbar';
import { ConceptLearnModule } from './components/modules/ConceptLearnModule';
import { GuidedPracticeModule } from './components/modules/GuidedPracticeModule';
import { GameQuestModule } from './components/modules/GameQuestModule';
import { ReflectionModule } from './components/modules/ReflectionModule';
import { CertificateModal } from './components/ui/CertificateModal';
import { StudentStats } from './types/measurement';
import { INITIAL_BADGES } from './data/measurementData';
import { Lock, BookOpen } from 'lucide-react';

const LOCAL_STORAGE_KEY = 'chem_measure_student_stats_v1';

export default function App() {
  const [activeModule, setActiveModule] = useState<'learn' | 'practice' | 'game' | 'reflect'>('learn');
  const [certificateOpen, setCertificateOpen] = useState(false);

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
    return {
      totalSolved: 0,
      correctFirstTry: 0,
      currentStreak: 0,
      bestStreak: 0,
      xp: 0,
      completedQuests: [],
      badges: INITIAL_BADGES,
      recentMistakes: [],
      exploredLearnTabs: ['concept'],
      exploredGlassware: ['cylinder'],
    };
  });

  const ALL_LEARN_TABS = ['concept', 'meniscus', 'sandbox', 'pitfalls'];
  const ALL_GLASSWARE = ['cylinder', 'buret', 'beaker'];
  const exploredTabs = stats.exploredLearnTabs || ['concept'];
  const exploredGlassware = stats.exploredGlassware || ['cylinder'];
  const isGlasswareComplete = ALL_GLASSWARE.every((g) => exploredGlassware.includes(g));
  const isLearnComplete = ALL_LEARN_TABS.every((t) => exploredTabs.includes(t)) && isGlasswareComplete;

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(stats));
  }, [stats]);

  const handleUpdateStats = (newStats: StudentStats) => {
    setStats(newStats);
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
            stats={stats}
            onUpdateStats={handleUpdateStats}
            onStartPractice={() => setActiveModule('practice')}
          />
        )}

        {activeModule === 'practice' &&
          (isLearnComplete ? (
            <GuidedPracticeModule stats={stats} onUpdateStats={handleUpdateStats} />
          ) : (
            <div className="bg-white border border-amber-200 rounded-2xl p-8 sm:p-12 text-center space-y-5 max-w-md mx-auto shadow-sm my-8">
              <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto">
                <Lock className="w-7 h-7" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-xl font-bold text-slate-900">Practice Lab Locked</h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  To ensure you have full mastery of scientific estimation and meniscus technique, please look through all <strong>4 parts</strong> in <strong>01 Learn</strong> first.
                </p>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600">
                <span>Completed: </span>
                <strong className="text-amber-800 font-bold">
                  {ALL_LEARN_TABS.filter((t) => exploredTabs.includes(t)).length} of 4 parts explored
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

        {activeModule === 'game' && (
          <GameQuestModule
            stats={stats}
            onUpdateStats={handleUpdateStats}
            onOpenCertificate={() => setCertificateOpen(true)}
          />
        )}

        {activeModule === 'reflect' && <ReflectionModule />}
      </main>

      {/* Certificate Modal */}
      <CertificateModal
        isOpen={certificateOpen}
        onClose={() => setCertificateOpen(false)}
        stats={stats}
      />

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500 print:hidden">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-800">ChemMeasure Lab</span>
            <span className="text-slate-300">•</span>
            <span>Unit 1: The Art of Scientific Precision</span>
          </div>
          <div className="flex items-center gap-4 text-[11px] text-slate-400 font-medium">
            <span>Certain Digits (Graduations) + 1 Estimated Digit</span>
            <span className="text-slate-200">|</span>
            <span>IUPAC Standard</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
