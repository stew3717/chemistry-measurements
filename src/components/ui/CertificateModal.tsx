import React, { useState } from 'react';
import { StudentStats } from '../../types/measurement';
import { Award, Printer, X } from 'lucide-react';

interface CertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  stats: StudentStats;
}

export const CertificateModal: React.FC<CertificateModalProps> = ({ isOpen, onClose, stats }) => {
  const [studentName, setStudentName] = useState('High School Chemistry Scholar');

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const unlockedBadgesCount = stats.badges.filter((b) => b.unlocked).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full p-6 sm:p-8 shadow-xl relative my-8">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 p-1.5 rounded-lg bg-slate-100 border border-slate-200 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Certificate Display Card (Print Target) */}
        <div id="certificate-print-area" className="bg-amber-50/50 text-slate-900 p-8 rounded-2xl border-2 border-amber-500 shadow-xs relative overflow-hidden text-center space-y-4 font-serif">
          {/* Subtle ornate border watermark */}
          <div className="absolute inset-2 border border-amber-300/80 pointer-events-none rounded-xl" />

          <div className="flex justify-center mb-1">
            <div className="w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-xs">
              <Award className="w-6 h-6" />
            </div>
          </div>

          <div className="text-[10px] uppercase tracking-widest text-blue-800 font-sans font-bold">
            Official Chemistry Laboratory Certification
          </div>

          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight font-sans">
            Certificate of Scientific Precision
          </h2>

          <p className="text-xs text-slate-500 italic font-sans">
            This honors certification is awarded to
          </p>

          <div className="my-2">
            <input
              type="text"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              className="text-xl sm:text-2xl font-bold text-slate-900 font-sans border-b-2 border-blue-600 text-center bg-transparent focus:outline-none w-full max-w-md pb-1"
              placeholder="Enter Student Name"
            />
          </div>

          <p className="text-xs text-slate-600 font-sans max-w-lg mx-auto leading-relaxed">
            for demonstrating laboratory mastery of <strong>Certain and Uncertain Digits</strong>, accurately estimating
            measurements on <strong>Rulers</strong>, <strong>Graduated Cylinders</strong> (meniscus), and{' '}
            <strong>Digital Analytical Balances</strong> according to IUPAC scientific measurement standards.
          </p>

          {/* Metrics summary */}
          <div className="grid grid-cols-3 gap-3 py-3 border-t border-b border-amber-200/80 font-sans text-xs max-w-md mx-auto">
            <div>
              <div className="text-slate-500 text-[10px] uppercase font-bold tracking-wider">Total XP</div>
              <div className="text-base font-mono font-bold text-blue-700">{stats.xp}</div>
            </div>
            <div>
              <div className="text-slate-500 text-[10px] uppercase font-bold tracking-wider">Best Streak</div>
              <div className="text-base font-mono font-bold text-orange-600">{stats.bestStreak}x</div>
            </div>
            <div>
              <div className="text-slate-500 text-[10px] uppercase font-bold tracking-wider">Badges Earned</div>
              <div className="text-base font-mono font-bold text-blue-700">
                {unlockedBadgesCount} / {stats.badges.length}
              </div>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-between text-[11px] text-slate-500 font-sans px-4">
            <div>
              Date: <strong>{new Date().toLocaleDateString()}</strong>
            </div>
            <div className="text-right">
              Verified by: <strong>ChemMeasure Scientific Engine</strong>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 mt-6 pt-4 border-t border-slate-200 font-sans">
          <div className="text-xs text-slate-500">
            Type your student name above, then print or save as PDF.
          </div>

          <div className="flex gap-2">
            <button
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 transition-colors shadow-xs"
            >
              <Printer className="w-4 h-4" />
              Print Certificate
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
