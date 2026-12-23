import React, { useState, useEffect } from 'react';
import {
  FileText,
  Printer,
  Download,
  CheckCircle2,
  HelpCircle,
  Sparkles,
  BookOpen,
  RotateCcw,
  Save,
  Check,
  Award,
  AlertCircle,
  Flame,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface ReflectionModuleProps {
  onCompleteReflection?: () => void;
}

const STORAGE_KEY = 'chem_measurement_reflection_data';

export const ReflectionModule: React.FC<ReflectionModuleProps> = () => {
  // Student metadata
  const [studentName, setStudentName] = useState('');
  const [classPeriod, setClassPeriod] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [teacherName, setTeacherName] = useState('');

  // Responses for the 3 questions
  const [q1Response, setQ1Response] = useState('');
  const [q2Response, setQ2Response] = useState('');
  const [q3Response, setQ3Response] = useState('');

  // UI state
  const [showHints, setShowHints] = useState<{ [key: number]: boolean }>({ 1: false, 2: false, 3: false });
  const [savedToast, setSavedToast] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.studentName) setStudentName(parsed.studentName);
        if (parsed.classPeriod) setClassPeriod(parsed.classPeriod);
        if (parsed.date) setDate(parsed.date);
        if (parsed.teacherName) setTeacherName(parsed.teacherName);
        if (parsed.q1Response) setQ1Response(parsed.q1Response);
        if (parsed.q2Response) setQ2Response(parsed.q2Response);
        if (parsed.q3Response) setQ3Response(parsed.q3Response);
      }
    } catch (e) {
      console.error('Error loading reflection from localStorage:', e);
    }
  }, []);

  // Save to localStorage whenever responses change
  useEffect(() => {
    try {
      const data = {
        studentName,
        classPeriod,
        date,
        teacherName,
        q1Response,
        q2Response,
        q3Response,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.error('Error saving reflection to localStorage:', e);
    }
  }, [studentName, classPeriod, date, teacherName, q1Response, q2Response, q3Response]);

  const handleManualSave = () => {
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  };

  const handleResetForm = () => {
    if (window.confirm('Are you sure you want to clear your reflection answers? This cannot be undone.')) {
      setQ1Response('');
      setQ2Response('');
      setQ3Response('');
      setSubmitted(false);
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  const handleToggleHint = (qNum: number) => {
    setShowHints((prev) => ({ ...prev, [qNum]: !prev[qNum] }));
  };

  // Calculate completion percentage
  const wordsQ1 = q1Response.trim() ? q1Response.trim().split(/\s+/).length : 0;
  const wordsQ2 = q2Response.trim() ? q2Response.trim().split(/\s+/).length : 0;
  const wordsQ3 = q3Response.trim() ? q3Response.trim().split(/\s+/).length : 0;

  const q1Done = wordsQ1 >= 10;
  const q2Done = wordsQ2 >= 10;
  const q3Done = wordsQ3 >= 10;
  const completedCount = (q1Done ? 1 : 0) + (q2Done ? 1 : 0) + (q3Done ? 1 : 0);

  // Trigger PDF print dialog
  const handleSaveAsPDF = () => {
    setSubmitted(true);
    handleManualSave();
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.6 },
    });
    // Brief timeout so state updates before print dialog opens
    setTimeout(() => {
      window.print();
    }, 200);
  };

  // Text/HTML download fallback option
  const handleDownloadDoc = () => {
    const content = `
===================================================================
          CHEMISTRY LABORATORY REFLECTION REPORT
      Scientific Measurement, Meniscus Reading & Precision
===================================================================

Student Name:   ${studentName || 'Not specified'}
Class Period:   ${classPeriod || 'Not specified'}
Date:           ${date || 'Not specified'}
Teacher/Course: ${teacherName || 'Not specified'}
Generated:      ${new Date().toLocaleString()}

-------------------------------------------------------------------
QUESTION 1: Certain Digits and the One Estimated Digit
Prompt:
Why do we always write down all the numbers we know for sure (the lines
on the tool) plus ONE estimated guess? How do the lines on a tool (like
a 1 cm ruler vs. a 0.1 cm ruler) decide how many numbers you should write?

Student Response:
${q1Response || '(No response entered)'}

-------------------------------------------------------------------
QUESTION 2: Reading the Meniscus & Buret Numbers
Prompt:
How do you correctly read the water level in glassware? Why must your eyes
be level with the bottom of the curve (meniscus), and why do you count
DOWN on a buret instead of UP?

Student Response:
${q2Response || '(No response entered)'}

-------------------------------------------------------------------
QUESTION 3: Beakers vs. Graduated Cylinders
Prompt:
A student looks at a 250 mL beaker and writes down "125.40 mL". Why is
this wrong? When should you use a beaker, and when should you use a
graduated cylinder or buret?

Student Response:
${q3Response || '(No response entered)'}

===================================================================
Teacher Review & Qualitative Feedback:
[  ] Question 1: Certain and Estimated Digits
[  ] Question 2: Meniscus and Buret Technique
[  ] Question 3: Beaker vs Precision Glassware
Status: [  ] Complete   [  ] Needs Revision
Teacher Comments: _________________________________________________
Teacher Signature: ______________________ Date: ___________________
===================================================================
    `;

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Measurement_Reflection_${(studentName || 'Student').replace(/\s+/g, '_')}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-16">
      {/* Interactive Hero Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm relative overflow-hidden print:hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <BookOpen className="w-3.5 h-3.5 text-emerald-600" />
              Final Synthesis & Scientific Reflection
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Lab Reflection & Mastery Journal
            </h1>
            <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
              Synthesize your understanding of certain digits, estimated uncertain digits, meniscus physics, and glassware precision. When finished, click <strong>&ldquo;Save as PDF&rdquo;</strong> to save or submit your completed lab reflection document.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0 w-full md:w-auto">
            <button
              onClick={handleSaveAsPDF}
              className="px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Save as PDF / Print
            </button>

            <button
              onClick={handleDownloadDoc}
              className="px-4 py-3 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs rounded-xl border border-slate-300 transition-all flex items-center justify-center gap-2 cursor-pointer"
              title="Download text copy"
            >
              <Download className="w-4 h-4 text-slate-500" />
              Download .TXT
            </button>
          </div>
        </div>

        {/* Progress & Status Bar */}
        <div className="mt-6 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-slate-700">Completion Status:</span>
              <span
                className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                  completedCount === 3
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                    : 'bg-amber-100 text-amber-800 border border-amber-200'
                }`}
              >
                {completedCount} of 3 Questions Completed
              </span>
            </div>
            {savedToast && (
              <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1 animate-pulse">
                <Check className="w-3.5 h-3.5" />
                Auto-saved
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleManualSave}
              className="text-xs text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              Save Draft
            </button>
            <div className="w-px h-4 bg-slate-200" />
            <button
              onClick={handleResetForm}
              className="text-xs text-slate-500 hover:text-rose-600 font-medium flex items-center gap-1 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Answers
            </button>
          </div>
        </div>
      </div>

      {/* ============================================================ */}
      {/* PRINTABLE / FORM DOCUMENT CONTAINER */}
      {/* ============================================================ */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 shadow-sm space-y-8 print:p-0 print:border-none print:shadow-none">
        {/* Document Formal Header */}
        <div className="border-b-2 border-slate-900 pb-6 flex flex-col md:flex-row items-start md:items-end justify-between gap-4">
          <div>
            <div className="text-xs uppercase font-extrabold tracking-widest text-slate-500 mb-1">
              Chemistry Laboratory Report & Conceptual Synthesis
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Scientific Measurement & Precision Reflection
            </h2>
            <div className="text-xs text-slate-600 mt-1">
              Standard: Significant Figures, Certain vs. Uncertain Digits, and Quantitative Lab Technique
            </div>
          </div>

          <div className="text-right text-xs font-mono text-slate-600 shrink-0 hidden sm:block">
            <div>CHEM-LAB-MOD-04</div>
            <div>Reflective Journal</div>
          </div>
        </div>

        {/* Student Information Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 sm:p-5 bg-slate-50 rounded-xl border border-slate-200 print:bg-transparent print:border-slate-300">
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
              Student Full Name:
            </label>
            <input
              type="text"
              placeholder="Your Name"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:border-blue-600 print:border-none print:p-0 print:font-bold"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
              Class Period / Section:
            </label>
            <input
              type="text"
              placeholder="e.g. Period 2 / Lab A"
              value={classPeriod}
              onChange={(e) => setClassPeriod(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:border-blue-600 print:border-none print:p-0 print:font-bold"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">Date:</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:border-blue-600 print:border-none print:p-0 print:font-bold"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
              Teacher / Course:
            </label>
            <input
              type="text"
              placeholder="Instructor Name"
              value={teacherName}
              onChange={(e) => setTeacherName(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:border-blue-600 print:border-none print:p-0 print:font-bold"
            />
          </div>
        </div>

        {/* ============================================================ */}
        {/* REFLECTION QUESTION 1 */}
        {/* ============================================================ */}
        <div className="space-y-3 p-5 sm:p-6 rounded-2xl border border-slate-200 bg-white shadow-2xs print:border-slate-400 print:shadow-none">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-blue-600 text-white font-bold text-xs flex items-center justify-center">
                1
              </span>
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                Certain Digits and the One Estimated Digit
              </h3>
            </div>
            <div className="flex items-center gap-2 print:hidden">
              <button
                onClick={() => handleToggleHint(1)}
                className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1 font-semibold cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                {showHints[1] ? 'Hide Key Hints' : 'Helpful Hints'}
              </button>
              <span className="text-[11px] font-mono text-slate-400">
                {wordsQ1} words {q1Done && '✔'}
              </span>
            </div>
          </div>

          {/* Question Prompt */}
          <div className="text-xs sm:text-sm text-slate-800 leading-relaxed font-medium bg-slate-50/70 p-3.5 rounded-xl border border-slate-200/80">
            <strong>Prompt:</strong> Why do we always write down all the numbers we know for sure (the lines on the
            tool) plus <em>exactly one</em> estimated guess? How do the lines on a tool (like a 1 cm ruler vs. a 0.1 cm
            ruler) decide how many decimal places you should write?
          </div>

          {/* Helpful Guidance Hint Box */}
          {showHints[1] && (
            <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-xl text-xs text-blue-900 leading-relaxed space-y-1 print:hidden">
              <div className="font-bold flex items-center gap-1.5 text-blue-800">
                <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                Helpful ideas to include in your answer:
              </div>
              <ul className="list-disc list-inside space-y-0.5 text-[11px] text-blue-800/90 pl-1">
                <li><strong>Certain digits:</strong> The numbers you can read directly from printed markings</li>
                <li><strong>Estimated digit:</strong> Your single visual guess between the two closest lines</li>
                <li>Why a 0.1 cm ruler gives 2 decimal places (e.g., 4.73 cm) while a 1 cm ruler gives 1 decimal place (e.g., 4.7 cm)</li>
                <li>Why writing &ldquo;5.00 cm&rdquo; is different from writing just &ldquo;5 cm&rdquo;</li>
              </ul>
            </div>
          )}

          {/* Student Response Textarea */}
          <div className="space-y-1.5">
            <textarea
              rows={4}
              placeholder="Write your explanation here in simple terms... Explain: 1) What are certain numbers? 2) What is the one estimated number? 3) Why does a ruler with smaller lines let you write more decimal places?"
              value={q1Response}
              onChange={(e) => setQ1Response(e.target.value)}
              className="w-full bg-slate-50/50 border border-slate-300 rounded-xl p-3.5 text-xs sm:text-sm text-slate-900 leading-relaxed focus:bg-white focus:border-blue-600 focus:outline-none transition-colors print:bg-transparent print:border-slate-300 print:text-xs"
            />
          </div>
        </div>

        {/* ============================================================ */}
        {/* REFLECTION QUESTION 2 */}
        {/* ============================================================ */}
        <div className="space-y-3 p-5 sm:p-6 rounded-2xl border border-slate-200 bg-white shadow-2xs print:border-slate-400 print:shadow-none">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-sky-600 text-white font-bold text-xs flex items-center justify-center">
                2
              </span>
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                Reading the Meniscus & Buret Numbers
              </h3>
            </div>
            <div className="flex items-center gap-2 print:hidden">
              <button
                onClick={() => handleToggleHint(2)}
                className="text-xs text-sky-600 hover:text-sky-800 flex items-center gap-1 font-semibold cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                {showHints[2] ? 'Hide Key Hints' : 'Helpful Hints'}
              </button>
              <span className="text-[11px] font-mono text-slate-400">
                {wordsQ2} words {q2Done && '✔'}
              </span>
            </div>
          </div>

          {/* Question Prompt */}
          <div className="text-xs sm:text-sm text-slate-800 leading-relaxed font-medium bg-slate-50/70 p-3.5 rounded-xl border border-slate-200/80">
            <strong>Prompt:</strong> How do you correctly read the water level in glassware? Why must your eyes be level
            with the <em>bottom</em> of the curve (meniscus), and why do you count <em>down</em> on a buret instead of up?
          </div>

          {/* Helpful Guidance Hint Box */}
          {showHints[2] && (
            <div className="p-3 bg-sky-50/70 border border-sky-200 rounded-xl text-xs text-sky-900 leading-relaxed space-y-1 print:hidden">
              <div className="font-bold flex items-center gap-1.5 text-sky-800">
                <Sparkles className="w-3.5 h-3.5 text-sky-600" />
                Helpful ideas to include in your answer:
              </div>
              <ul className="list-disc list-inside space-y-0.5 text-[11px] text-sky-800/90 pl-1">
                <li>Where on the curve to look (the lowest bottom point of the meniscus)</li>
                <li>Why looking from above or below gives the wrong reading (parallax error)</li>
                <li>Graduated cylinders have 0 at the bottom and count upwards</li>
                <li>Burets have 0 at the top and count downwards because liquid drains out the bottom</li>
              </ul>
            </div>
          )}

          {/* Student Response Textarea */}
          <div className="space-y-1.5">
            <textarea
              rows={4}
              placeholder="Write your explanation here... Explain: 1) Why you must look at the bottom of the curved meniscus line, 2) Why eye level matters, and 3) Why a buret is read top-to-bottom."
              value={q2Response}
              onChange={(e) => setQ2Response(e.target.value)}
              className="w-full bg-slate-50/50 border border-slate-300 rounded-xl p-3.5 text-xs sm:text-sm text-slate-900 leading-relaxed focus:bg-white focus:border-sky-600 focus:outline-none transition-colors print:bg-transparent print:border-slate-300 print:text-xs"
            />
          </div>
        </div>

        {/* ============================================================ */}
        {/* REFLECTION QUESTION 3 */}
        {/* ============================================================ */}
        <div className="space-y-3 p-5 sm:p-6 rounded-2xl border border-slate-200 bg-white shadow-2xs print:border-slate-400 print:shadow-none">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-emerald-600 text-white font-bold text-xs flex items-center justify-center">
                3
              </span>
              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                Beakers vs. Graduated Cylinders
              </h3>
            </div>
            <div className="flex items-center gap-2 print:hidden">
              <button
                onClick={() => handleToggleHint(3)}
                className="text-xs text-emerald-600 hover:text-emerald-800 flex items-center gap-1 font-semibold cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                {showHints[3] ? 'Hide Key Hints' : 'Helpful Hints'}
              </button>
              <span className="text-[11px] font-mono text-slate-400">
                {wordsQ3} words {q3Done && '✔'}
              </span>
            </div>
          </div>

          {/* Question Prompt */}
          <div className="text-xs sm:text-sm text-slate-800 leading-relaxed font-medium bg-slate-50/70 p-3.5 rounded-xl border border-slate-200/80">
            <strong>Prompt:</strong> A student looks at a 250 mL beaker and writes down{' '}
            <code className="bg-rose-50 text-rose-700 px-1 py-0.5 rounded border border-rose-200 font-mono">
              125.40 mL
            </code>
            . Why is this wrong? When should you use a beaker, and when should you use a graduated cylinder or buret?
          </div>

          {/* Helpful Guidance Hint Box */}
          {showHints[3] && (
            <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl text-xs text-emerald-900 leading-relaxed space-y-1 print:hidden">
              <div className="font-bold flex items-center gap-1.5 text-emerald-800">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                Helpful ideas to include in your answer:
              </div>
              <ul className="list-disc list-inside space-y-0.5 text-[11px] text-emerald-800/90 pl-1">
                <li>Beakers have lines spaced far apart (like 25 mL) and are only rough estimates</li>
                <li>Why you cannot read decimals like 125.40 mL from a beaker</li>
                <li>What beakers are actually used for (rough mixing, heating, holding liquids)</li>
                <li>What glassware you should use when you need an exact volume (graduated cylinder, buret)</li>
              </ul>
            </div>
          )}

          {/* Student Response Textarea */}
          <div className="space-y-1.5">
            <textarea
              rows={4}
              placeholder="Write your explanation here... Explain: 1) Why a beaker cannot give decimals like 125.40 mL, 2) What beakers are meant for, and 3) What glassware you should pick when you need an exact measurement."
              value={q3Response}
              onChange={(e) => setQ3Response(e.target.value)}
              className="w-full bg-slate-50/50 border border-slate-300 rounded-xl p-3.5 text-xs sm:text-sm text-slate-900 leading-relaxed focus:bg-white focus:border-emerald-600 focus:outline-none transition-colors print:bg-transparent print:border-slate-300 print:text-xs"
            />
          </div>
        </div>

        {/* ============================================================ */}
        {/* TEACHER ASSESSMENT & FEEDBACK SECTION */}
        {/* ============================================================ */}
        <div className="pt-6 border-t-2 border-slate-200 space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <div className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Laboratory Review & Qualitative Feedback
              </div>
              <div className="text-xs text-slate-600">
                Evaluates conceptual synthesis of measurement precision, significant figures, and volumetric techniques.
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs font-mono font-bold text-slate-800 bg-slate-50 p-2.5 rounded-xl border border-slate-200 print:border-slate-400">
              <span>STATUS: [ &nbsp; ] Complete &nbsp;&nbsp; [ &nbsp; ] Needs Revision</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[11px] text-slate-700">
            <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/50 print:bg-transparent">
              <div className="font-bold text-slate-900 mb-1">1. Certain vs Uncertain Digits</div>
              <div className="text-slate-600">Correctly describes all known digits + 1 estimate, smallest divisions, and sig fig formatting.</div>
            </div>

            <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/50 print:bg-transparent">
              <div className="font-bold text-slate-900 mb-1">2. Meniscus & Burets Technique</div>
              <div className="text-slate-600">Explains concave meniscus physics, parallax eye alignment, and downward buret scales.</div>
            </div>

            <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/50 print:bg-transparent">
              <div className="font-bold text-slate-900 mb-1">3. Glassware Accuracy & Use</div>
              <div className="text-slate-600">Critiques improper beaker precision and identifies appropriate quantitative glassware.</div>
            </div>
          </div>

          <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/30 print:bg-transparent text-xs text-slate-600">
            <span className="font-bold text-slate-800">Teacher Comments & Feedback:</span>
            <div className="h-10 mt-1 border-b border-dashed border-slate-300 print:border-slate-400" />
          </div>

          <div className="pt-2 flex flex-col sm:flex-row justify-between items-end gap-6 text-xs text-slate-600 font-mono">
            <div>
              Student Signature: _____________________________________
            </div>
            <div>
              Instructor Signature: ___________________________________
            </div>
          </div>
        </div>
      </div>

      {/* Floating Bottom PDF Export Bar for Convenience */}
      <div className="sticky bottom-6 z-20 bg-slate-900/90 backdrop-blur-md text-white p-4 rounded-2xl border border-slate-800 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-3 text-xs">
          <Award className="w-5 h-5 text-amber-400 shrink-0" />
          <div>
            <span className="font-bold text-white">Ready to Submit?</span>
            <span className="text-slate-300 ml-1.5 hidden sm:inline">
              Save your responses as a PDF to turn in or print for teacher review.
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={handleManualSave}
            className="flex-1 sm:flex-initial px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs rounded-xl border border-slate-700 transition-colors cursor-pointer"
          >
            Save Draft
          </button>
          <button
            onClick={handleSaveAsPDF}
            className="flex-1 sm:flex-initial px-6 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Save as PDF
          </button>
        </div>
      </div>
    </div>
  );
};
