import React from 'react';
import { motion } from 'motion/react';
import { 
  FileText, Sparkles, ShieldCheck, Download, 
  Layers, Zap, Award, Globe, HelpCircle, ArrowRight,
  TrendingUp, Star, CheckCircle, RefreshCw
} from 'lucide-react';

interface LandingPageProps {
  onStartBuilding: () => void;
}

export default function LandingPage({ onStartBuilding }: LandingPageProps) {
  const features = [
    {
      icon: <Sparkles className="w-6 h-6 text-indigo-500" />,
      title: 'AI Resume Assistant',
      description: 'Generate objectives, summaries, experience bullet points, and translate resumes into 5+ languages instantly.'
    },
    {
      icon: <ShieldCheck className="w-6 h-6 text-emerald-500" />,
      title: 'ATS Scanner & Score',
      description: 'Get an instant ATS score, identify missing keywords, weak phrases, and formatting issues with click-to-fix optimization.'
    },
    {
      icon: <Layers className="w-6 h-6 text-sky-500" />,
      title: '15+ Premium Templates',
      description: 'Expert-designed templates suitable for Harvard standards, Google technical reviews, executive roles, and freshers.'
    },
    {
      icon: <Download className="w-6 h-6 text-amber-500" />,
      title: 'Pixel-Perfect PDF Export',
      description: 'Download print-ready, high-resolution A4 PDFs with customized margins, spacing, and photo integration.'
    },
    {
      icon: <Zap className="w-6 h-6 text-purple-500" />,
      title: 'One-Click Improvement',
      description: 'Let our advanced AI rewrite weak sentences, correct grammar, and replace passive verbs with high-impact action verbs.'
    },
    {
      icon: <Globe className="w-6 h-6 text-teal-500" />,
      title: 'Multi-Language Support',
      description: 'Translate your complete resume seamlessly while protecting technical jargon and proper nouns.'
    }
  ];

  const templatesPreview = [
    { name: 'Executive Elite', type: 'Professional/Serif', color: 'from-amber-700 to-slate-900', rating: 4.9 },
    { name: 'Google Tech', type: 'Sleek/Modern Tech', color: 'from-blue-600 to-indigo-900', rating: 4.8 },
    { name: 'Harvard Academic', type: 'Classic/Ivy League', color: 'from-red-800 to-neutral-900', rating: 5.0 },
    { name: 'Minimalist Chic', type: 'Clean/Aesthetic', color: 'from-zinc-700 to-zinc-900', rating: 4.7 }
  ];

  const faqs = [
    {
      q: "What is an ATS, and why is an ATS-friendly resume important?",
      a: "ATS stands for Applicant Tracking System, which is software recruiters use to filter resumes. An ATS-friendly resume uses standard section headers, clear layout structures, and high-impact keywords so that your experience is parsed and scored highly."
    },
    {
      q: "Can the AI write experience description bullet points for me?",
      a: "Yes! Simply input your job title, and our built-in AI assistant will generate high-impact, results-driven bullet points complete with active action verbs (like 'spearheaded', 'automated', and 'designed')."
    },
    {
      q: "Will my photo appear in the exported PDF?",
      a: "Absolutely. You can upload any JPG, PNG, or WEBP photo, adjust the zoom and rotation inside the app, and it will render beautifully inside your selected template and PDF output. You can also hide it in one click."
    },
    {
      q: "Are my resumes saved securely?",
      a: "Yes. All your resumes, customization settings, and version histories are stored locally on your device in Local Storage, ensuring total privacy and instantaneous auto-saving as you type."
    }
  ];

  return (
    <div id="landing-page" className="min-h-screen bg-slate-50 text-slate-900 selection:bg-indigo-500 selection:text-white">
      {/* Top Banner / Navbar */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-600/30">
              <FileText className="w-5.5 h-5.5" />
            </div>
            <div>
              <span className="font-sans font-bold text-lg tracking-tight bg-gradient-to-r from-slate-900 to-indigo-950 bg-clip-text text-transparent">ResuAI</span>
              <span className="text-xs font-semibold text-indigo-600 ml-1.5 px-2 py-0.5 bg-indigo-50 rounded-full">Pro</span>
            </div>
          </div>
          <button 
            onClick={onStartBuilding}
            id="nav-cta-btn"
            className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 hover:bg-indigo-600 text-white rounded-lg font-medium text-sm transition-all duration-300 shadow-md cursor-pointer hover:shadow-indigo-600/20"
          >
            Create Your Resume <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-16 pb-24 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full pointer-events-none">
          <div className="absolute top-20 left-10 w-72 h-72 bg-indigo-400/20 rounded-full blur-3xl" />
          <div className="absolute top-40 right-10 w-96 h-96 bg-purple-400/10 rounded-full blur-3xl" />
        </div>

        <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-50 border border-indigo-100 rounded-full text-indigo-700 text-xs font-semibold mb-6"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-500 animate-pulse" /> Integrated with Google Gemini 3.5
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="font-sans font-extrabold text-4xl sm:text-6xl tracking-tight text-slate-900 leading-tight mb-6"
          >
            Build an ATS-Approved Resume <br />
            <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">Powered by Advanced AI</span>
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="text-lg text-slate-600 max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            Generate professional summaries, tailor your bullets using action verbs, scan for hidden ATS keywords, and download stunning templates in minutes. HR-approved and recruiter-friendly.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <button 
              onClick={onStartBuilding}
              id="hero-start-btn"
              className="w-full sm:w-auto px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-lg shadow-indigo-600/30 transition-all duration-300 cursor-pointer flex items-center justify-center gap-2 group"
            >
              Start Building Now
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <a 
              href="#features-section"
              className="w-full sm:w-auto px-8 py-4 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-xl border border-slate-200 transition-all duration-300 text-center"
            >
              Explore Features
            </a>
          </motion.div>
        </div>
      </section>

      {/* Stats Board */}
      <section className="bg-white py-10 border-y border-slate-200/60">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <p className="text-3xl font-extrabold text-slate-900">15+</p>
            <p className="text-sm font-medium text-slate-500 mt-1">Premium Templates</p>
          </div>
          <div>
            <p className="text-3xl font-extrabold text-indigo-600">98%</p>
            <p className="text-sm font-medium text-slate-500 mt-1">ATS Acceptance Rate</p>
          </div>
          <div>
            <p className="text-3xl font-extrabold text-slate-900">&lt; 5m</p>
            <p className="text-sm font-medium text-slate-500 mt-1">Average Build Time</p>
          </div>
          <div>
            <p className="text-3xl font-extrabold text-indigo-600">100%</p>
            <p className="text-sm font-medium text-slate-500 mt-1">Private & Saved Offline</p>
          </div>
        </div>
      </section>

      {/* Feature Section */}
      <section id="features-section" className="py-24 max-w-7xl mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="font-sans font-bold text-3xl sm:text-4xl text-slate-900 tracking-tight">
            An Enterprise Suite for Job Seekers
          </h2>
          <p className="text-slate-500 mt-3 text-base">
            Engineered with recruiter guidelines, standard layout hierarchies, and cutting-edge Gemini LLMs.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((feat, index) => (
            <motion.div 
              key={index}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="p-8 bg-white border border-slate-100 rounded-2xl shadow-xs hover:shadow-md transition-all duration-300 group"
            >
              <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                {feat.icon}
              </div>
              <h3 className="font-sans font-semibold text-lg text-slate-900 mb-2">{feat.title}</h3>
              <p className="text-sm text-slate-500 leading-relaxed">{feat.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Templates Preview Section */}
      <section className="bg-slate-900 text-white py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-16">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">Perfectly Configured</span>
              <h2 className="font-sans font-bold text-3xl sm:text-4xl tracking-tight mt-2">
                15 Recruiters-Approved Layouts
              </h2>
            </div>
            <p className="text-slate-400 max-w-md mt-4 md:mt-0 text-sm leading-relaxed">
              Every template is structured sequentially to let parsing spiders read your education, certifications, and projects effortlessly. 
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {templatesPreview.map((tp, idx) => (
              <div key={idx} className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-5 hover:border-indigo-500/50 transition-all duration-300">
                <div className={`aspect-[3/4] rounded-xl bg-gradient-to-br ${tp.color} mb-4 flex items-center justify-center p-6 text-center border border-slate-600/20`}>
                  <div>
                    <span className="font-mono text-[10px] tracking-widest text-indigo-300 uppercase block mb-1">A4 Standard</span>
                    <span className="font-sans font-bold text-lg">{tp.name}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-sans font-semibold text-sm">{tp.name}</h4>
                    <p className="text-xs text-slate-400 mt-0.5">{tp.type}</p>
                  </div>
                  <div className="flex items-center gap-1 bg-slate-700/50 px-2 py-1 rounded-md">
                    <Star className="w-3.5 h-3.5 fill-amber-400 stroke-amber-400" />
                    <span className="text-xs font-bold text-amber-400">{tp.rating}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonial Section */}
      <section className="py-24 max-w-7xl mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Success Stories</span>
          <h2 className="font-sans font-bold text-3xl sm:text-4xl text-slate-900 tracking-tight mt-1">
            Landed Roles at Top Tech & Finance Companies
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-8 bg-indigo-50/50 border border-indigo-100/50 rounded-2xl">
            <div className="flex items-center gap-1 mb-4">
              {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-indigo-500 stroke-indigo-500" />)}
            </div>
            <p className="text-sm text-slate-600 italic leading-relaxed">
              "The ATS checker alone is worth gold. It identified that my previous resume lacked keywords like Kubernetes and PyTorch. I optimized them, got a 92% score, and got interview callbacks from Amazon!"
            </p>
            <div className="mt-6 flex items-center gap-3">
              <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center font-bold text-sm text-slate-700">MS</div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">Marcus Sterling</h4>
                <p className="text-xs text-slate-500">Cloud Operations Engineer</p>
              </div>
            </div>
          </div>

          <div className="p-8 bg-purple-50/50 border border-purple-100/50 rounded-2xl">
            <div className="flex items-center gap-1 mb-4">
              {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-purple-500 stroke-purple-500" />)}
            </div>
            <p className="text-sm text-slate-600 italic leading-relaxed">
              "Creating standard academic CVs can be tedious. Using the Harvard Academic style template on ResuAI, I compiled my thesis references and publications in one hour. Exceptional quality!"
            </p>
            <div className="mt-6 flex items-center gap-3">
              <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center font-bold text-sm text-slate-700">AL</div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">Dr. Anna Linhart</h4>
                <p className="text-xs text-slate-500">Biochemistry Researcher</p>
              </div>
            </div>
          </div>

          <div className="p-8 bg-teal-50/50 border border-teal-100/50 rounded-2xl">
            <div className="flex items-center gap-1 mb-4">
              {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-teal-500 stroke-teal-500" />)}
            </div>
            <p className="text-sm text-slate-600 italic leading-relaxed">
              "I love the Gemini integrated chat assistant! I typed 'rewrite my experience in McKinsey style', and it generated bullet points with clear metric frameworks. Truly next-level tool."
            </p>
            <div className="mt-6 flex items-center gap-3">
              <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center font-bold text-sm text-slate-700">KD</div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">Kabir Das</h4>
                <p className="text-xs text-slate-500">Business Analyst</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="bg-white border-t border-slate-200/80 py-24">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="font-sans font-bold text-3xl text-slate-900 tracking-tight">Frequently Asked Questions</h2>
            <p className="text-slate-500 mt-2">Everything you need to know about ATS standards and our builder</p>
          </div>

          <div className="space-y-6">
            {faqs.map((faq, idx) => (
              <div key={idx} className="p-6 bg-slate-50 rounded-xl border border-slate-100">
                <h3 className="font-sans font-semibold text-base text-slate-900 flex items-start gap-2.5">
                  <HelpCircle className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
                  {faq.q}
                </h3>
                <p className="text-sm text-slate-600 mt-2.5 ml-7.5 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 py-12">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
              <FileText className="w-4 h-4" />
            </div>
            <span className="font-sans font-bold text-white tracking-tight">ResuAI Pro</span>
          </div>
          <p className="text-xs text-slate-500">
            © 2026 ResuAI Pro Corporation. All rights reserved. Built with advanced privacy & local storage.
          </p>
          <div className="flex items-center gap-4 text-xs">
            <span className="hover:text-white transition-colors cursor-pointer">Terms of Service</span>
            <span className="hover:text-white transition-colors cursor-pointer">Privacy Policy</span>
            <span className="hover:text-white transition-colors cursor-pointer" onClick={onStartBuilding}>Open App</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
