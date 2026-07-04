import React, { useState } from 'react';
import { ResumeData } from '../types';
import { 
  Plus, FileText, Trash2, Copy, Edit3, 
  Download, Calendar, BarChart2, Star, 
  ArrowRight, ShieldCheck, RefreshCw, Layers
} from 'lucide-react';

interface DashboardProps {
  resumes: ResumeData[];
  onCreateResume: (useSample: boolean) => void;
  onSelectResume: (id: string) => void;
  onDeleteResume: (id: string) => void;
  onDuplicateResume: (id: string) => void;
  recentDownloads: { name: string; timestamp: string; template: string }[];
}

export default function Dashboard({ 
  resumes, 
  onCreateResume, 
  onSelectResume, 
  onDeleteResume, 
  onDuplicateResume,
  recentDownloads 
}: DashboardProps) {
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Statistics
  const totalResumes = resumes.length;
  const lastUpdated = resumes.length > 0 
    ? new Date(Math.max(...resumes.map(r => new Date(r.updatedAt).getTime()))).toLocaleDateString()
    : 'None';
  
  // Custom estimated ATS scores based on completeness
  const getCompletenessScore = (resume: ResumeData) => {
    let score = 40; // baseline
    if (resume.personalInfo.fullName) score += 5;
    if (resume.personalInfo.summary) score += 10;
    if (resume.personalInfo.objective) score += 5;
    if (resume.personalInfo.linkedin) score += 5;
    if (resume.education.length > 0) score += 10;
    if (resume.experience.length > 0) score += 15;
    if (resume.projects.length > 0) score += 10;
    if (resume.skills.length > 0) score += 10;
    return Math.min(score, 100);
  };

  const avgATSScore = resumes.length > 0
    ? Math.round(resumes.reduce((sum, r) => sum + getCompletenessScore(r), 0) / resumes.length)
    : 0;

  return (
    <div id="dashboard" className="max-w-7xl mx-auto px-6 py-10">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-10">
        <div>
          <h1 className="font-sans font-extrabold text-3xl text-slate-900 tracking-tight">My Resume Dashboard</h1>
          <p className="text-sm text-slate-500 mt-1">Manage, optimize, and customize your professional CV portfolio.</p>
        </div>
        <button 
          onClick={() => setShowCreateModal(true)}
          id="create-new-resume-btn"
          className="flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-md shadow-indigo-600/15 cursor-pointer transition-all duration-300"
        >
          <Plus className="w-5 h-5" /> Create New Resume
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <div className="p-6 bg-white border border-slate-100 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Resumes</span>
            <div className="w-8 h-8 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-slate-900">{totalResumes}</p>
          <p className="text-xs text-slate-500 mt-1.5">Draft CVs in local storage</p>
        </div>

        <div className="p-6 bg-white border border-slate-100 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Average ATS Score</span>
            <div className="w-8 h-8 bg-emerald-50 text-emerald-600 rounded-lg flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-slate-900">{avgATSScore}%</p>
          <div className="flex items-center gap-1 mt-1.5">
            <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500" style={{ width: `${avgATSScore}%` }}></div>
            </div>
            <span className="text-[10px] font-bold text-slate-500 ml-1">Avg alignment</span>
          </div>
        </div>

        <div className="p-6 bg-white border border-slate-100 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Exports</span>
            <div className="w-8 h-8 bg-amber-50 text-amber-600 rounded-lg flex items-center justify-center">
              <Download className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-slate-900">{recentDownloads.length}</p>
          <p className="text-xs text-slate-500 mt-1.5">High-res downloaded PDFs</p>
        </div>

        <div className="p-6 bg-white border border-slate-100 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Last Sync</span>
            <div className="w-8 h-8 bg-purple-50 text-purple-600 rounded-lg flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <p className="text-lg font-bold text-slate-900 truncate mt-2">{lastUpdated}</p>
          <p className="text-xs text-slate-500 mt-2">Auto-save triggers active</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Resumes List */}
        <div className="lg:col-span-2">
          <h2 className="font-sans font-bold text-xl text-slate-900 mb-6 flex items-center gap-2">
            <Layers className="w-5 h-5 text-slate-500" /> My Resumes Portfolio
          </h2>

          {resumes.length === 0 ? (
            <div className="p-10 border border-dashed border-slate-200 bg-white rounded-2xl text-center">
              <div className="w-14 h-14 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <FileText className="w-7 h-7" />
              </div>
              <h3 className="font-sans font-bold text-lg text-slate-900">No resumes built yet</h3>
              <p className="text-sm text-slate-500 mt-1.5 max-w-sm mx-auto">
                Get started by creating a new custom resume. We highly recommend trying the AI Pre-populated demo template!
              </p>
              <button
                onClick={() => setShowCreateModal(true)}
                className="mt-6 inline-flex items-center gap-2 px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl text-sm cursor-pointer transition-all duration-300"
              >
                <Plus className="w-4 h-4" /> Populate My First CV
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {resumes.map((resume) => {
                const completeness = getCompletenessScore(resume);
                return (
                  <div 
                    key={resume.id}
                    className="p-6 bg-white border border-slate-100 hover:border-slate-200 hover:shadow-md rounded-2xl transition-all duration-300 flex flex-col justify-between group relative"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 bg-slate-100 rounded-full text-slate-600">
                          {resume.layoutSettings.fontFamily} Theme
                        </span>
                        <div className="flex items-center gap-1">
                          <ShieldCheck className="w-4 h-4 text-emerald-500" />
                          <span className="text-xs font-bold text-slate-700">{completeness}% ATS</span>
                        </div>
                      </div>

                      <h3 className="font-sans font-bold text-slate-950 group-hover:text-indigo-600 transition-colors text-lg truncate">
                        {resume.name}
                      </h3>
                      <p className="text-xs font-semibold text-slate-400 mt-0.5">{resume.personalInfo.fullName || 'No Name Provided'}</p>
                      
                      <p className="text-xs text-slate-500 mt-4 flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" /> Updated: {new Date(resume.updatedAt).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-50 flex items-center justify-between gap-2">
                      <button 
                        onClick={() => onSelectResume(resume.id)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white rounded-lg font-semibold text-xs transition-colors cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit Resume
                      </button>

                      <div className="flex items-center gap-1">
                        <button 
                          onClick={() => onDuplicateResume(resume.id)}
                          title="Duplicate Resume"
                          className="p-2 hover:bg-slate-50 text-slate-400 hover:text-slate-600 rounded-lg transition-colors cursor-pointer"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => onDeleteResume(resume.id)}
                          title="Delete Resume"
                          className="p-2 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Sidebar: Activity log & helpful guidelines */}
        <div>
          <div className="p-6 bg-slate-900 text-white rounded-2xl mb-8">
            <h3 className="font-sans font-bold text-lg mb-3">AI Expert CV Checklist</h3>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Increase callbacks by keeping headers consistent, using action verbs, and adding specific metrics.
            </p>
            <ul className="space-y-3.5 text-xs text-slate-300">
              <li className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Maintain <strong>A4 standards</strong> with 0.75" custom padding.</span>
              </li>
              <li className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Replace standard phrases with action verbs using <strong>One-Click Improve</strong>.</span>
              </li>
              <li className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Run the <strong>ATS Scanner</strong> to locate missing keywords for your roles.</span>
              </li>
            </ul>
          </div>

          <div className="p-6 bg-white border border-slate-100 rounded-2xl">
            <h3 className="font-sans font-bold text-base text-slate-900 mb-4 flex items-center gap-2">
              <Download className="w-4.5 h-4.5 text-slate-500" /> Recent Downloads
            </h3>

            {recentDownloads.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No recent downloads logged yet. Export a PDF to see it here.</p>
            ) : (
              <div className="space-y-3.5">
                {recentDownloads.map((dl, idx) => (
                  <div key={idx} className="flex items-start justify-between gap-3 text-xs border-b border-slate-50 pb-3 last:border-0 last:pb-0">
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 truncate">{dl.name}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">{dl.template}</p>
                    </div>
                    <span className="text-[10px] text-slate-400 shrink-0">{new Date(dl.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Creation Mode Dialog/Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
            <h3 className="font-sans font-bold text-xl text-slate-950 mb-2">Create New Resume</h3>
            <p className="text-sm text-slate-500 mb-6">Choose how you'd like to initialize your new resume document.</p>

            <div className="space-y-3">
              <button 
                onClick={() => {
                  onCreateResume(true);
                  setShowCreateModal(false);
                }}
                className="w-full text-left p-4 rounded-xl border border-indigo-100 bg-indigo-50/50 hover:bg-indigo-50 hover:border-indigo-300 transition-all cursor-pointer flex items-start gap-3"
              >
                <div className="w-10 h-10 bg-indigo-100 text-indigo-700 rounded-lg flex items-center justify-center shrink-0">
                  <Star className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-indigo-900">Start with AI Demo Resume</h4>
                  <p className="text-xs text-indigo-700/80 mt-1">Pre-populated with rich technical, publication, and patent entries. Highly recommended to test design templates.</p>
                </div>
              </button>

              <button 
                onClick={() => {
                  onCreateResume(false);
                  setShowCreateModal(false);
                }}
                className="w-full text-left p-4 rounded-xl border border-slate-200 hover:bg-slate-50 transition-all cursor-pointer flex items-start gap-3"
              >
                <div className="w-10 h-10 bg-slate-100 text-slate-600 rounded-lg flex items-center justify-center shrink-0">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900">Start with Blank CV</h4>
                  <p className="text-xs text-slate-500 mt-1">Start from scratch with clean, empty fields and customize your design sequentially.</p>
                </div>
              </button>
            </div>

            <button 
              onClick={() => setShowCreateModal(false)}
              className="mt-6 w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-800 font-semibold text-sm rounded-xl cursor-pointer transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
