import React, { useState, useRef, useEffect } from 'react';
import { ResumeData } from '../types';
import { 
  Sparkles, Send, Bot, User, Trash2, 
  HelpCircle, RefreshCw, FileText, Globe, 
  Award, Key, BadgeAlert, CheckCircle, Languages, Loader2
} from 'lucide-react';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface AIAssistantProps {
  resumeData: ResumeData;
  onUpdateResume: (updatedData: ResumeData) => void;
  onAddHistoryLog: (description: string) => void;
}

export default function AIAssistant({ resumeData, onUpdateResume, onAddHistoryLog }: AIAssistantProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: "Hello! I am your AI Career Architect. I can write summaries, translate sections, calculate ATS improvements, and design cover letters. Ask me: *'Rewrite my summary professionally'* or *'Add a new react project about telemetry'* and I will modify your resume instantly!"
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [targetLang, setTargetLang] = useState('Spanish');
  const [translating, setTranslating] = useState(false);
  const [letterPrompt, setLetterPrompt] = useState('');
  const [coverLetter, setCoverLetter] = useState<string | null>(null);
  const [generatingLetter, setGeneratingLetter] = useState(false);
  const [interviewPrep, setInterviewPrep] = useState<{ question: string; competency: string; modelAnswer: string }[] | null>(null);
  const [generatingPrep, setGeneratingPrep] = useState(false);
  
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Standard chat fetch
  const handleSend = async (textToSend?: string) => {
    const text = textToSend || input;
    if (!text.trim()) return;

    if (!textToSend) setInput('');
    setIsLoading(true);

    const userMessage: Message = { role: 'user', content: text };
    setMessages(prev => [...prev, userMessage]);

    try {
      const response = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          resumeData,
          history: messages.map(m => ({
            role: m.role === 'assistant' ? 'model' : 'user',
            content: m.content
          }))
        })
      });

      if (!response.ok) {
        throw new Error("Failed to communicate with AI server. Please check your Gemini API key.");
      }

      const data = await response.json();
      
      // Update resume instantly if the AI provided updated JSON
      if (data.updatedResumeData) {
        onUpdateResume(data.updatedResumeData);
        onAddHistoryLog(`AI Update: ${text.substring(0, 30)}...`);
        setMessages(prev => [...prev, { 
          role: 'assistant', 
          content: data.reply + "\n\n*(✨ I have updated your resume with these modifications!)*" 
        }]);
      } else {
        setMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
      }
    } catch (error: any) {
      console.error(error);
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: `⚠️ **Error:** ${error.message || 'The AI service could not respond. Please configure your API secret in settings.'}` 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  // One-Click Improve
  const handleOneClickImprove = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/gemini/one-click-improve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resumeData })
      });
      if (!response.ok) throw new Error("Improvement endpoint failed.");
      
      const data = await response.json();
      onUpdateResume(data.improvedResumeData);
      onAddHistoryLog("AI One-Click Auto Improve");
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `### ✨ Auto-Improvement Successful!\nI have polished your overall document. Here is a summary of changes made:\n\n${data.summaryOfImprovements}`
      }]);
    } catch (e: any) {
      alert("Error improving: " + e.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Translate Resume
  const handleTranslate = async () => {
    setTranslating(true);
    try {
      const response = await fetch('/api/gemini/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resumeData, targetLanguage: targetLang })
      });
      if (!response.ok) throw new Error("Translation failed.");
      const data = await response.json();
      onUpdateResume(data.translatedResumeData);
      onAddHistoryLog(`Translated to ${targetLang}`);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `✨ I have successfully translated your resume into **${targetLang}** while maintaining all industry-standard technical keywords and formatting!`
      }]);
    } catch (e: any) {
      alert("Translation error: " + e.message);
    } finally {
      setTranslating(false);
    }
  };

  // Generate Cover Letter
  const handleGenerateCoverLetter = async () => {
    setGeneratingLetter(true);
    setCoverLetter(null);
    try {
      const response = await fetch('/api/gemini/generate-cover-letter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resumeData, jobDescription: letterPrompt })
      });
      if (!response.ok) throw new Error("Cover letter generation failed.");
      const data = await response.json();
      setCoverLetter(data.coverLetter);
    } catch (e: any) {
      alert("Error: " + e.message);
    } finally {
      setGeneratingLetter(false);
    }
  };

  // Generate Interview Questions
  const handleGenerateInterviewPrep = async () => {
    setGeneratingPrep(true);
    setInterviewPrep(null);
    try {
      const response = await fetch('/api/gemini/generate-interview-prep', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resumeData })
      });
      if (!response.ok) throw new Error("Interview prep failed.");
      const data = await response.json();
      setInterviewPrep(data.questions);
    } catch (e: any) {
      alert("Error: " + e.message);
    } finally {
      setGeneratingPrep(false);
    }
  };

  const quickPrompts = [
    "Write a career objective for my title",
    "Rewrite my summary to sound like McKinsey",
    "Fix grammar and add action verbs to experience",
    "Optimize skills for Google Software Engineer"
  ];

  return (
    <div id="ai-assistant-panel" className="flex flex-col h-full bg-slate-900 border-l border-slate-800 text-slate-100 p-5 rounded-2xl shadow-xl">
      
      {/* Title */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <h3 className="font-sans font-bold text-sm">Gemini AI Assistant</h3>
            <p className="text-[10px] text-slate-400">ATS Expert & Consultant</p>
          </div>
        </div>
        <button 
          onClick={handleOneClickImprove}
          id="one-click-improve-btn"
          className="px-3 py-1.5 bg-indigo-600/30 hover:bg-indigo-600 border border-indigo-500/30 text-indigo-300 hover:text-white rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5 animate-pulse" /> One-Click Improve
        </button>
      </div>

      {/* Tabs / Services selector */}
      <div className="grow overflow-y-auto space-y-5 py-4 scrollbar-thin">
        
        {/* Languages block */}
        <div className="bg-slate-800/40 p-3.5 border border-slate-800 rounded-xl space-y-3">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-300">
            <Globe className="w-4 h-4 text-indigo-400" /> Translate Document
          </div>
          <div className="flex gap-2">
            <select
              value={targetLang}
              onChange={(e) => setTargetLang(e.target.value)}
              className="grow bg-slate-900 border border-slate-700 text-xs px-3 py-2 rounded-lg text-slate-200 outline-none"
            >
              <option value="Spanish">Spanish (Español)</option>
              <option value="French">French (Français)</option>
              <option value="German">German (Deutsch)</option>
              <option value="Japanese">Japanese (日本語)</option>
              <option value="Hindi">Hindi (हिन्दी)</option>
              <option value="Portuguese">Portuguese (Português)</option>
            </select>
            <button
              onClick={handleTranslate}
              disabled={translating}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold text-xs rounded-lg cursor-pointer transition-colors flex items-center gap-1"
            >
              {translating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Translate'}
            </button>
          </div>
        </div>

        {/* Chat window */}
        <div className="bg-slate-950/80 rounded-xl border border-slate-800/80 p-4 h-64 flex flex-col justify-between">
          <div className="overflow-y-auto space-y-3.5 h-48 scrollbar-thin text-xs">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex items-start gap-2.5 ${m.role === 'user' ? 'justify-end' : ''}`}>
                {m.role === 'assistant' && (
                  <div className="w-6 h-6 bg-indigo-900/50 rounded-md flex items-center justify-center shrink-0">
                    <Bot className="w-3.5 h-3.5 text-indigo-400" />
                  </div>
                )}
                <div className={`p-2.5 rounded-xl max-w-[85%] whitespace-pre-wrap leading-relaxed ${m.role === 'user' ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-slate-800/80 text-slate-300 rounded-tl-none'}`}>
                  {m.content}
                </div>
                {m.role === 'user' && (
                  <div className="w-6 h-6 bg-slate-800 rounded-md flex items-center justify-center shrink-0">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                )}
              </div>
            ))}
            {isLoading && (
              <div className="flex items-center gap-2 text-slate-500">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" />
                <span>AI is thinking and re-architecting...</span>
              </div>
            )}
            <div ref={chatEndRef}></div>
          </div>

          <div className="flex gap-1.5 mt-2.5 border-t border-slate-800/60 pt-2">
            <input 
              type="text"
              placeholder="Ask AI to write summaries or rewrite..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              className="grow bg-slate-900 border border-slate-800 px-3 py-2 rounded-lg text-xs outline-none focus:border-indigo-500"
            />
            <button
              onClick={() => handleSend()}
              className="p-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg cursor-pointer transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Quick actions bubbles */}
        <div className="space-y-1.5">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Quick Actions</span>
          <div className="flex flex-wrap gap-1.5">
            {quickPrompts.map((p, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(p)}
                className="text-[10.5px] font-medium text-left px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg cursor-pointer transition-colors max-w-full truncate"
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* Cover Letter Panel */}
        <div className="bg-slate-800/40 p-4 border border-slate-800 rounded-xl space-y-3">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-300">
            <FileText className="w-4 h-4 text-emerald-400" /> Tailored Cover Letter
          </div>
          <textarea
            placeholder="Paste target job role description for better results (optional)"
            rows={2}
            value={letterPrompt}
            onChange={(e) => setLetterPrompt(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 text-[11px] p-2 rounded-lg text-slate-200 outline-none"
          />
          <button
            onClick={handleGenerateCoverLetter}
            disabled={generatingLetter}
            className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg cursor-pointer transition-colors flex items-center justify-center gap-1"
          >
            {generatingLetter ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Generate Custom Cover Letter'}
          </button>

          {coverLetter && (
            <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 max-h-48 overflow-y-auto text-[11px] leading-relaxed select-text space-y-2">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="font-bold text-[9px] uppercase text-slate-400">Ready to Copy Letter</span>
                <button 
                  onClick={() => {
                    navigator.clipboard.writeText(coverLetter);
                    alert("Cover letter copied to clipboard!");
                  }}
                  className="text-[9px] font-bold text-indigo-400 hover:text-indigo-300"
                >
                  Copy All
                </button>
              </div>
              <p className="whitespace-pre-wrap">{coverLetter}</p>
            </div>
          )}
        </div>

        {/* Interview Prep Panel */}
        <div className="bg-slate-800/40 p-4 border border-slate-800 rounded-xl space-y-3">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-300">
            <Award className="w-4 h-4 text-purple-400" /> Practice Mock Interviews
          </div>
          <button
            onClick={handleGenerateInterviewPrep}
            disabled={generatingPrep}
            className="w-full py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-lg cursor-pointer transition-colors flex items-center justify-center gap-1"
          >
            {generatingPrep ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Generate Custom Questions'}
          </button>

          {interviewPrep && (
            <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
              {interviewPrep.map((q, qIdx) => (
                <div key={qIdx} className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-[11px] space-y-1.5">
                  <p className="font-bold text-slate-200">Q{qIdx + 1}: {q.question}</p>
                  <p className="text-[10px] font-semibold text-purple-400 uppercase">Focus: {q.competency}</p>
                  <details className="mt-1">
                    <summary className="cursor-pointer text-[10px] font-bold text-indigo-400 select-none">Show Model STAR Answer</summary>
                    <p className="text-slate-400 mt-1 pl-1 border-l border-slate-700">{q.modelAnswer}</p>
                  </details>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
