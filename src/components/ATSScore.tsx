import React, { useState } from 'react';
import { ResumeData, ATSAnalysis } from '../types';
import { 
  ShieldCheck, AlertTriangle, BadgeAlert, 
  CheckCircle, Sparkles, RefreshCw, BookOpen, 
  FileText, ArrowRight, Loader2
} from 'lucide-react';

interface ATSScoreProps {
  resumeData: ResumeData;
  onUpdateResume: (updated: ResumeData) => void;
  onAddHistoryLog: (description: string) => void;
}

export default function ATSScore({ resumeData, onUpdateResume, onAddHistoryLog }: ATSScoreProps) {
  const [analysis, setAnalysis] = useState<ATSAnalysis | null>(null);
  const [scanning, setScanning] = useState(false);
  const [targetJD, setTargetJD] = useState('');
  const [tailoring, setTailoring] = useState(false);
  const [matchingReport, setMatchingReport] = useState<string | null>(null);

  // Dynamic score calculator to prevent empty stats
  const calculateEstimateScore = () => {
    let score = 35;
    if (resumeData.personalInfo.fullName) score += 5;
    if (resumeData.personalInfo.summary) score += 10;
    if (resumeData.personalInfo.objective) score += 5;
    if (resumeData.education.length > 0) score += 10;
    if (resumeData.experience.length > 0) score += 15;
    if (resumeData.projects.length > 0) score += 10;
    if (resumeData.skills.length > 0) score += 15;
    return Math.min(score, 100);
  };

  const currentScore = analysis ? analysis.score : calculateEstimateScore();

  // Run Real Gemini ATS Scan
  const handleATSScan = async () => {
    setScanning(true);
    setAnalysis(null);
    try {
      const response = await fetch('/api/gemini/analyze-ats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resumeData })
      });
      if (!response.ok) throw new Error("ATS scan endpoint failed.");
      const data = await response.json();
      setAnalysis(data);
    } catch (e: any) {
      alert("Error scanning resume: " + e.message);
    } finally {
      setScanning(false);
    }
  };

  // Run Role Tailoring
  const handleOptimizeRole = async () => {
    if (!targetJD.trim()) {
      alert("Please paste a job description first.");
      return;
    }
    setTailoring(true);
    setMatchingReport(null);
    try {
      const response = await fetch('/api/gemini/optimize-role', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resumeData, jobDescription: targetJD })
      });
      if (!response.ok) throw new Error("Role optimization failed.");
      const data = await response.json();
      onUpdateResume(data.optimizedResumeData);
      setMatchingReport(data.matchingReport);
      onAddHistoryLog("AI Tailored to Target Role");
    } catch (e: any) {
      alert("Optimization error: " + e.message);
    } finally {
      setTailoring(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-600 border-emerald-500 bg-emerald-50';
    if (score >= 60) return 'text-amber-600 border-amber-500 bg-amber-50';
    return 'text-red-600 border-red-500 bg-red-50';
  };

  return (
    <div id="ats-optimization-tab" className="p-6 bg-white border border-slate-100 rounded-2xl shadow-xs space-y-8 h-full overflow-y-auto max-h-[85vh]">
      
      {/* Overview Block */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-6 border-b border-slate-100">
        <div className="space-y-1 md:max-w-md">
          <h2 className="font-sans font-extrabold text-xl text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-indigo-600" /> ATS Compatibility Scanner
          </h2>
          <p className="text-xs text-slate-500">
            Let Gemini analyze your technical vocabulary density, syntax formatting, and section completeness against parsing algorithms.
          </p>
        </div>
        <button
          onClick={handleATSScan}
          disabled={scanning}
          className="px-6 py-3 bg-slate-900 hover:bg-indigo-600 disabled:bg-slate-300 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer transition-colors flex items-center gap-2"
        >
          {scanning ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
          {scanning ? 'Scanning Document...' : 'Run Deep ATS Audit'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Score Wheel */}
        <div className="p-6 bg-slate-50 rounded-2xl flex flex-col items-center text-center justify-center border border-slate-200/50">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Calculated ATS Rating</span>
          <div className={`w-28 h-28 rounded-full border-4 flex flex-col items-center justify-center ${getScoreColor(currentScore)}`}>
            <span className="text-3xl font-black">{currentScore}</span>
            <span className="text-[10px] font-bold uppercase tracking-wider mt-0.5">Score</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-4 font-medium leading-relaxed">
            {currentScore >= 80 ? 'Excellent! Highly optimized for automated screening filters.' :
             currentScore >= 60 ? 'Good progress. Add a few missing technical keywords to increase callbacks.' :
             'Action required. Complete your summaries and highlights using metrics.'}
          </p>
        </div>

        {/* Dynamic Scan Results */}
        <div className="md:col-span-2 space-y-4">
          <h3 className="font-sans font-bold text-sm text-slate-900">Immediate Recruiter Insights</h3>

          {!analysis ? (
            <div className="p-8 border border-dashed border-slate-200 rounded-xl text-center text-xs text-slate-500 space-y-2">
              <ShieldCheck className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="font-semibold text-slate-700">Audit report not compiled yet</p>
              <p className="max-w-xs mx-auto text-[11px]">Click 'Run Deep ATS Audit' above to scan grammar, verify email formulas, and discover hidden target keywords.</p>
            </div>
          ) : (
            <div className="space-y-4 max-h-60 overflow-y-auto pr-1">
              {/* Overall Feedback */}
              <div className="p-3.5 bg-indigo-50/50 border border-indigo-100/60 rounded-xl">
                <p className="text-xs font-semibold text-indigo-900 leading-relaxed italic">"{analysis.overallFeedback}"</p>
              </div>

              {/* Missing Keywords */}
              {analysis.missingKeywords.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" /> Recommended Keywords (Missing)
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {analysis.missingKeywords.map((kw, i) => (
                      <span key={i} className="px-2 py-0.5 bg-amber-50 border border-amber-200 rounded-md text-[10.5px] text-amber-800 font-semibold">{kw}</span>
                    ))}
                  </div>
                </div>
              )}

              {/* Weak sections */}
              {analysis.weakSections.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-slate-50">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-red-500 flex items-center gap-1">
                    <BadgeAlert className="w-3.5 h-3.5" /> Weak Areas & Suggestions
                  </span>
                  <div className="space-y-2.5">
                    {analysis.weakSections.map((wk, idx) => (
                      <div key={idx} className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-xs">
                        <p className="font-bold text-slate-800 uppercase text-[9.5px]">{wk.section}</p>
                        <p className="text-slate-500 mt-1"><strong>Reason:</strong> {wk.reason}</p>
                        <p className="text-slate-700 font-medium mt-1"><strong>Fix:</strong> {wk.suggestion}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Format warnings */}
              {analysis.formattingProblems.length > 0 && (
                <div className="space-y-1.5 pt-2 border-t border-slate-50">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                    Formatting warnings
                  </span>
                  <ul className="list-disc list-inside text-xs text-slate-600 space-y-1 pl-1">
                    {analysis.formattingProblems.map((pr, i) => (
                      <li key={i}>{pr}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Target Role Tailoring block */}
      <div className="p-6 bg-slate-50 border border-slate-200/50 rounded-2xl space-y-4">
        <div className="space-y-1">
          <h3 className="font-sans font-bold text-sm text-slate-900 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-indigo-600" /> Optimize Resume for Target Role
          </h3>
          <p className="text-xs text-slate-500 leading-normal">
            Paste the job description of your dream role below. Gemini will automatically rewrite objective highlights and realign skills to match requirements.
          </p>
        </div>

        <textarea
          placeholder="Paste Job Description here (e.g. 'We are looking for a Senior React Engineer with experience in cloud environments...')"
          rows={4}
          value={targetJD}
          onChange={(e) => setTargetJD(e.target.value)}
          className="w-full p-3.5 bg-white border border-slate-200 text-xs rounded-xl outline-none focus:border-indigo-500 resize-y"
        />

        <div className="flex justify-end">
          <button
            onClick={handleOptimizeRole}
            disabled={tailoring}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-bold text-xs rounded-lg shadow-md cursor-pointer transition-colors flex items-center gap-1.5"
          >
            {tailoring ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            {tailoring ? 'Tailoring Document...' : 'Align Resume to Role'}
          </button>
        </div>

        {matchingReport && (
          <div className="bg-white p-4 rounded-xl border border-indigo-100 text-xs leading-relaxed max-h-64 overflow-y-auto select-text space-y-2">
            <div className="flex items-center gap-1.5 border-b border-indigo-50 pb-2 mb-2">
              <CheckCircle className="w-4.5 h-4.5 text-emerald-500" />
              <span className="font-sans font-bold text-indigo-950">AI Alignment Matching Report</span>
            </div>
            <p className="whitespace-pre-wrap text-slate-700">{matchingReport}</p>
          </div>
        )}
      </div>

    </div>
  );
}
