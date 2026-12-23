import React, { useState } from 'react';
import { StudentStats } from '../../types/measurement';
import { sounds } from '../../utils/audio';
import {
  FlaskConical,
  BookOpen,
  CheckCircle2,
  Gamepad2,
  FileText,
  Volume2,
  VolumeX,
  Award,
  Flame,
  HelpCircle,
  Menu,
  X,
  Lock,
  ArrowRight,
} from 'lucide-react';

interface NavbarProps {
  activeModule: 'learn' | 'practice' | 'game' | 'reflect';
  setActiveModule: (mod: 'learn' | 'practice' | 'game' | 'reflect') => void;
  stats: StudentStats;
  onOpenCertificate: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeModule,
  setActiveModule,
  stats,
  onOpenCertificate,
}) => {
  const [isMuted, setIsMuted] = useState<boolean>(sounds.isMuted());
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [showQuickHelp, setShowQuickHelp] = useState<boolean>(false);
  const [showLockedNotice, setShowLockedNotice] = useState<'learn' | 'practice' | null>(null);

  const ALL_LEARN_TABS = ['concept', 'meniscus', 'sandbox', 'pitfalls'];
  const ALL_GLASSWARE = ['cylinder', 'buret', 'beaker'];
  const REQUIRED_PRACTICE_PROBLEMS = 5;
  const exploredTabs = stats.exploredLearnTabs || [];
  const exploredGlassware = stats.exploredGlassware || [];
  const isGlasswareComplete = ALL_GLASSWARE.every((g) => exploredGlassware.includes(g));
  const isPart2Complete = exploredTabs.includes('meniscus') && isGlasswareComplete;
  const isLearnComplete = ALL_LEARN_TABS.every((t) => exploredTabs.includes(t)) && isGlasswareComplete;
  const exploredCount = [
    exploredTabs.includes('concept'),
    isPart2Complete,
    exploredTabs.includes('sandbox'),
    exploredTabs.includes('pitfalls'),
  ].filter(Boolean).length;
  const practiceSolved = stats.practiceSolved || 0;
  const isPracticeComplete = practiceSolved >= REQUIRED_PRACTICE_PROBLEMS;
  const isNextPartsUnlocked = isLearnComplete && isPracticeComplete;

  const toggleMute = () => {
    const nextMute = !isMuted;
    sounds.setMuted(nextMute);
    setIsMuted(nextMute);
  };

  const handlePracticeClick = () => {
    if (!isLearnComplete) {
      setShowLockedNotice('learn');
    } else {
      setActiveModule('practice');
    }
  };

  const handleNextPartClick = (target: 'game' | 'reflect') => {
    if (!isLearnComplete) {
      setShowLockedNotice('learn');
    } else if (!isPracticeComplete) {
      setShowLockedNotice('practice');
    } else {
      setActiveModule(target);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
          {/* Brand Logo & Name */}
          <div
            onClick={() => setActiveModule('learn')}
            className="flex items-center gap-3.5 cursor-pointer group shrink-0"
          >
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-xs group-hover:bg-blue-700 transition-colors">
              <FlaskConical className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-1 font-bold text-lg tracking-tight text-slate-900 font-sans">
                <span>ChemMeasure</span>
                <span className="text-blue-600 font-semibold">Lab</span>
              </div>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">
                Unit 1: The Art of Precision
              </p>
            </div>
          </div>

          {/* Desktop Nav Items */}
          <nav className="hidden lg:flex items-center gap-1 bg-slate-100/90 p-1 rounded-xl border border-slate-200/80">
            <button
              onClick={() => setActiveModule('learn')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeModule === 'learn'
                  ? 'bg-white text-blue-700 shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 text-blue-600" />
              01 Learn
            </button>

            <button
              onClick={handlePracticeClick}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeModule === 'practice'
                  ? 'bg-white text-blue-700 shadow-xs font-bold'
                  : !isLearnComplete
                  ? 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
              title={!isLearnComplete ? `Locked: Complete all 4 parts of 01 Learn (${exploredCount}/4 done)` : '02 Practice Lab'}
            >
              {isLearnComplete ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Lock className="w-3.5 h-3.5 text-amber-500" />
              )}
              <span>02 Practice Lab</span>
              {!isLearnComplete && (
                <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-1.5 py-0.2 rounded-full ml-0.5">
                  {exploredCount}/4
                </span>
              )}
            </button>

            <button
              onClick={() => handleNextPartClick('game')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeModule === 'game'
                  ? 'bg-white text-blue-700 shadow-xs font-bold'
                  : !isNextPartsUnlocked
                  ? 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
              title={!isNextPartsUnlocked ? `Locked: Solve ${REQUIRED_PRACTICE_PROBLEMS} practice problems (${Math.min(practiceSolved, REQUIRED_PRACTICE_PROBLEMS)}/${REQUIRED_PRACTICE_PROBLEMS})` : '03 Quest & Blitz'}
            >
              {isNextPartsUnlocked ? (
                <Gamepad2 className="w-3.5 h-3.5 text-purple-600" />
              ) : (
                <Lock className="w-3.5 h-3.5 text-amber-500" />
              )}
              <span>03 Quest &amp; Blitz</span>
              {!isNextPartsUnlocked && (
                <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-1.5 py-0.2 rounded-full ml-0.5 tabular-nums">
                  {Math.min(practiceSolved, REQUIRED_PRACTICE_PROBLEMS)}/{REQUIRED_PRACTICE_PROBLEMS}
                </span>
              )}
            </button>

            <button
              onClick={() => handleNextPartClick('reflect')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeModule === 'reflect'
                  ? 'bg-white text-emerald-700 shadow-xs font-bold'
                  : !isNextPartsUnlocked
                  ? 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
              title={!isNextPartsUnlocked ? `Locked: Solve ${REQUIRED_PRACTICE_PROBLEMS} practice problems (${Math.min(practiceSolved, REQUIRED_PRACTICE_PROBLEMS)}/${REQUIRED_PRACTICE_PROBLEMS})` : '04 Reflection & PDF'}
            >
              {isNextPartsUnlocked ? (
                <FileText className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Lock className="w-3.5 h-3.5 text-amber-500" />
              )}
              <span>04 Reflection &amp; PDF</span>
            </button>
          </nav>

          {/* Right Header Badges / Stats */}
          <div className="flex items-center gap-3">
            {/* Precision Points Stats */}
            <div className="hidden sm:flex items-center gap-2 pl-2">
              <div className="text-right">
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider leading-none">
                  Points
                </p>
                <p className="text-sm font-mono font-bold text-blue-600 leading-tight">
                  {stats.xp}
                </p>
              </div>
            </div>

            {/* Streak Pill */}
            {stats.currentStreak > 0 && (
              <div className="hidden sm:flex items-center gap-1 px-2.5 py-1 bg-rose-50 border border-rose-200 rounded-lg text-xs font-bold text-rose-700 font-mono">
                <Flame className="w-3.5 h-3.5 text-rose-500" />
                <span>{stats.currentStreak}x</span>
              </div>
            )}

            {/* Certificate Button */}
            <button
              onClick={onOpenCertificate}
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-xl text-xs font-bold transition-all shadow-2xs cursor-pointer"
              title="View your Chemistry Precision Certificate"
            >
              <Award className="w-3.5 h-3.5 text-amber-600" />
              Certificate
            </button>

            {/* Audio Toggle */}
            <button
              onClick={toggleMute}
              className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-900 transition-colors shadow-2xs cursor-pointer"
              title={isMuted ? 'Unmute audio effects' : 'Mute audio effects'}
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4 text-blue-600" />}
            </button>

            {/* Help Quick Modal Toggle */}
            <button
              onClick={() => setShowQuickHelp(true)}
              className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-900 transition-colors shadow-2xs cursor-pointer"
              title="Quick Measurement Rules"
            >
              <HelpCircle className="w-4 h-4" />
            </button>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-3 space-y-2 shadow-sm">
            <button
              onClick={() => {
                setActiveModule('learn');
                setMobileMenuOpen(false);
              }}
              className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 cursor-pointer ${
                activeModule === 'learn' ? 'bg-blue-600 text-white font-bold' : 'text-slate-700 bg-slate-50 border border-slate-200'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              01. Learn Concept
            </button>

            <button
              onClick={() => {
                if (!isLearnComplete) {
                  setShowLockedNotice('learn');
                } else {
                  setActiveModule('practice');
                }
                setMobileMenuOpen(false);
              }}
              className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-between cursor-pointer ${
                activeModule === 'practice'
                  ? 'bg-blue-600 text-white font-bold'
                  : !isLearnComplete
                  ? 'text-slate-500 bg-slate-50 border border-slate-200'
                  : 'text-slate-700 bg-slate-50 border border-slate-200'
              }`}
            >
              <div className="flex items-center gap-2">
                {isLearnComplete ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <Lock className="w-4 h-4 text-amber-500" />}
                <span>02. Practice Lab</span>
              </div>
              {!isLearnComplete && (
                <span className="text-[11px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full">
                  {exploredCount}/4 Explored
                </span>
              )}
            </button>

            <button
              onClick={() => {
                handleNextPartClick('game');
                setMobileMenuOpen(false);
              }}
              className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-between cursor-pointer ${
                activeModule === 'game'
                  ? 'bg-blue-600 text-white font-bold'
                  : !isNextPartsUnlocked
                  ? 'text-slate-500 bg-slate-50 border border-slate-200'
                  : 'text-slate-700 bg-slate-50 border border-slate-200'
              }`}
            >
              <div className="flex items-center gap-2">
                {isNextPartsUnlocked ? <Gamepad2 className="w-4 h-4" /> : <Lock className="w-4 h-4 text-amber-500" />}
                <span>03. Quest &amp; Blitz</span>
              </div>
              {!isNextPartsUnlocked && (
                <span className="text-[11px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full tabular-nums">
                  {Math.min(practiceSolved, REQUIRED_PRACTICE_PROBLEMS)}/{REQUIRED_PRACTICE_PROBLEMS}
                </span>
              )}
            </button>

            <button
              onClick={() => {
                handleNextPartClick('reflect');
                setMobileMenuOpen(false);
              }}
              className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-between cursor-pointer ${
                activeModule === 'reflect'
                  ? 'bg-emerald-600 text-white font-bold'
                  : !isNextPartsUnlocked
                  ? 'text-slate-500 bg-slate-50 border border-slate-200'
                  : 'text-slate-700 bg-slate-50 border border-slate-200'
              }`}
            >
              <div className="flex items-center gap-2">
                {isNextPartsUnlocked ? <FileText className="w-4 h-4" /> : <Lock className="w-4 h-4 text-amber-500" />}
                <span>04. Reflection &amp; PDF</span>
              </div>
              {!isNextPartsUnlocked && (
                <span className="text-[11px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full tabular-nums">
                  {Math.min(practiceSolved, REQUIRED_PRACTICE_PROBLEMS)}/{REQUIRED_PRACTICE_PROBLEMS}
                </span>
              )}
            </button>

            <div className="pt-2 flex items-center justify-between border-t border-slate-100 text-xs">
              <span className="text-slate-500">Points: <strong className="text-blue-600 font-mono">{stats.xp}</strong></span>
              <button
                onClick={() => {
                  onOpenCertificate();
                  setMobileMenuOpen(false);
                }}
                className="text-blue-600 font-bold hover:underline cursor-pointer"
              >
                View Certificate
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Quick Help Modal */}
      {showQuickHelp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-xl relative space-y-5 text-slate-800">
            <button
              onClick={() => setShowQuickHelp(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                <FlaskConical className="w-4 h-4" />
              </div>
              <h3 className="font-bold text-lg text-slate-900">
                Chemistry Measurement Rules
              </h3>
            </div>

            <div className="space-y-4 text-xs sm:text-sm text-slate-600 leading-relaxed">
              <div className="p-4 bg-blue-50/80 rounded-xl border border-blue-100 space-y-1">
                <div className="font-bold text-blue-900 text-xs uppercase tracking-wide">The Fundamental Rule:</div>
                <p className="text-blue-950">
                  Every measurement has <strong>all certain digits</strong> read directly from graduation marks +{' '}
                  <strong className="text-orange-600">exactly ONE estimated (uncertain) digit</strong> between marks.
                </p>
              </div>

              <div className="space-y-2">
                <div className="font-bold text-slate-800 text-xs uppercase tracking-wider">Instrument Precision Guide:</div>
                <ul className="space-y-2 text-slate-600">
                  <li className="flex items-start gap-2 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                    <span className="font-bold text-slate-900 shrink-0">0.1 cm (mm) Ruler:</span>
                    <span>Read whole cm and tenths, estimate hundredths (<code className="text-blue-700 font-mono font-bold bg-white px-1.5 py-0.5 rounded border border-slate-200">4.73 cm</code>)</span>
                  </li>
                  <li className="flex items-start gap-2 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                    <span className="font-bold text-slate-900 shrink-0">100 mL Cylinder:</span>
                    <span>Read bottom of meniscus at eye level, estimate tenths (<code className="text-blue-700 font-mono font-bold bg-white px-1.5 py-0.5 rounded border border-slate-200">36.5 mL</code>)</span>
                  </li>
                  <li className="flex items-start gap-2 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                    <span className="font-bold text-slate-900 shrink-0">50 mL Buret:</span>
                    <span>Counts DOWNWARDS from 0 at top, estimate hundredths (<code className="text-blue-700 font-mono font-bold bg-white px-1.5 py-0.5 rounded border border-slate-200">24.35 mL</code>)</span>
                  </li>
                  <li className="flex items-start gap-2 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                    <span className="font-bold text-slate-900 shrink-0">250 mL Beaker:</span>
                    <span>Coarse approximate lines (±5%), estimate whole mL only (<code className="text-blue-700 font-mono font-bold bg-white px-1.5 py-0.5 rounded border border-slate-200">~125 mL</code>)</span>
                  </li>
                </ul>
              </div>
            </div>

            <button
              onClick={() => setShowQuickHelp(false)}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs uppercase tracking-wider transition-colors shadow-xs cursor-pointer"
            >
              Got it, continue lab
            </button>
          </div>
        </div>
      )}

      {/* Locked Notice Modal */}
      {showLockedNotice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 sm:p-7 shadow-xl relative space-y-4 text-slate-800 animate-in fade-in zoom-in duration-200">
            <button
              onClick={() => setShowLockedNotice(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {showLockedNotice === 'learn' ? (
              <>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center shrink-0">
                    <Lock className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-slate-900">Practice Lab is Locked</h3>
                    <p className="text-xs text-slate-500 font-medium">
                      Review the 4 core concepts in 01 Learn first
                    </p>
                  </div>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs text-slate-700 leading-relaxed">
                  <p>
                    Complete all <strong>4 interactive parts</strong> in <strong>01 Learn</strong> to unlock the Practice Lab:
                  </p>
                  <div className="space-y-1.5 pt-1">
                    {[
                      { id: 'concept', label: '1. Fundamental Rule', done: exploredTabs.includes('concept') },
                      {
                        id: 'meniscus',
                        label: `2. Meniscus & Glassware (${exploredGlassware.length}/3 done)`,
                        done: exploredTabs.includes('meniscus') && isGlasswareComplete,
                      },
                      { id: 'sandbox', label: '3. Interactive Sandbox', done: exploredTabs.includes('sandbox') },
                      { id: 'pitfalls', label: '4. Common Pitfalls', done: exploredTabs.includes('pitfalls') },
                    ].map((part) => (
                      <div key={part.id} className="flex items-center justify-between text-xs py-0.5">
                        <span className={part.done ? 'text-slate-800 font-medium' : 'text-slate-500'}>
                          {part.label}
                        </span>
                        {part.done ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-bold text-[11px] bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3" />
                            Done
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-amber-700 font-semibold text-[11px] bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                            Pending
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2.5 pt-1">
                  <button
                    onClick={() => {
                      setShowLockedNotice(null);
                      setActiveModule('learn');
                    }}
                    className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors shadow-xs cursor-pointer"
                  >
                    <span>Go to 01 Learn ({exploredCount}/4)</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setShowLockedNotice(null)}
                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-xs transition-colors cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center shrink-0">
                    <Lock className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-slate-900">Complete 5 Practice Problems First</h3>
                    <p className="text-xs text-slate-500 font-medium">
                      Unlocks 03 Quest &amp; Blitz and 04 Reflection
                    </p>
                  </div>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs text-slate-700 leading-relaxed">
                  <p>
                    Solve <strong>{REQUIRED_PRACTICE_PROBLEMS} problems</strong> correctly in{' '}
                    <strong>02 Practice Lab</strong> to unlock the next sections. You can continue practicing for as
                    long as you like after that!
                  </p>
                  <div className="pt-1 flex items-center justify-between font-medium">
                    <span className="text-slate-600">Progress:</span>
                    <span className="font-mono tabular-nums font-bold text-amber-800">
                      {Math.min(practiceSolved, REQUIRED_PRACTICE_PROBLEMS)} of {REQUIRED_PRACTICE_PROBLEMS} solved
                    </span>
                  </div>
                </div>

                <div className="flex gap-2.5 pt-1">
                  <button
                    onClick={() => {
                      setShowLockedNotice(null);
                      setActiveModule('practice');
                    }}
                    className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors shadow-xs cursor-pointer"
                  >
                    <span>Go to 02 Practice Lab</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setShowLockedNotice(null)}
                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-xs transition-colors cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
};
