import React, { useState, useRef } from 'react';
import { 
  ResumeData, PersonalInfo, EducationEntry, ExperienceEntry, 
  ProjectEntry, SkillCategory, CertificationEntry, 
  AchievementEntry, PublicationEntry, PatentEntry, 
  InternshipEntry, TrainingEntry, AwardEntry, 
  ReferenceEntry, CustomSection, LanguageProficiency, VolunteerEntry, ResearchEntry
} from '../types';
import { 
  User, GraduationCap, Briefcase, FolderGit2, 
  Settings, Award, ScrollText, BookOpen, 
  Lightbulb, ShieldAlert, ArrowUp, ArrowDown, 
  Trash2, Plus, Globe, HelpCircle, Image, RotateCw, ZoomIn, Sparkles, Heart, FlaskConical
} from 'lucide-react';

interface ResumeFormProps {
  resumeData: ResumeData;
  onChange: (data: ResumeData) => void;
  onRunAIOptimization: (section: string, prompt: string) => void;
}

export default function ResumeForm({ resumeData, onChange, onRunAIOptimization }: ResumeFormProps) {
  const [activeSection, setActiveSection] = useState<string>('personal');
  const [newSkillItem, setNewSkillItem] = useState<{ [catId: string]: string }>({});
  const [newExtraSkill, setNewExtraSkill] = useState<string>('');
  const [photoZoom, setPhotoZoom] = useState<number>(1);
  const [photoRotation, setPhotoRotation] = useState<number>(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Helper: Update partial resume data
  const updateResumeData = (updater: (prev: ResumeData) => ResumeData) => {
    const updated = updater(resumeData);
    updated.updatedAt = new Date().toISOString();
    
    // Auto-append certifications and extraSkills to sectionOrder if they have content and are missing
    let orderChanged = false;
    const currentOrder = [...(updated.layoutSettings.sectionOrder || [])];
    
    if (updated.certifications && updated.certifications.length > 0 && !currentOrder.includes('certifications')) {
      currentOrder.push('certifications');
      orderChanged = true;
    }
    
    if (updated.extraSkills && updated.extraSkills.length > 0 && !currentOrder.includes('extraSkills')) {
      currentOrder.push('extraSkills');
      orderChanged = true;
    }

    if (updated.publications && updated.publications.length > 0 && !currentOrder.includes('publications')) {
      currentOrder.push('publications');
      orderChanged = true;
    }

    if (updated.patents && updated.patents.length > 0 && !currentOrder.includes('patents')) {
      currentOrder.push('patents');
      orderChanged = true;
    }

    if (updated.internships && updated.internships.length > 0 && !currentOrder.includes('internships')) {
      currentOrder.push('internships');
      orderChanged = true;
    }

    if (updated.awards && updated.awards.length > 0 && !currentOrder.includes('awards')) {
      currentOrder.push('awards');
      orderChanged = true;
    }

    if (updated.volunteer && updated.volunteer.length > 0 && !currentOrder.includes('volunteer')) {
      currentOrder.push('volunteer');
      orderChanged = true;
    }

    if (updated.research && updated.research.length > 0 && !currentOrder.includes('research')) {
      currentOrder.push('research');
      orderChanged = true;
    }
    
    if (orderChanged) {
      updated.layoutSettings = {
        ...updated.layoutSettings,
        sectionOrder: currentOrder
      };
    }
    
    onChange(updated);
  };

  // Helper: Personal Info update
  const handlePersonalInfoChange = (field: keyof PersonalInfo, value: any) => {
    updateResumeData(prev => ({
      ...prev,
      personalInfo: {
        ...prev.personalInfo,
        [field]: value
      }
    }));
  };

  // Profile Photo conversion to base64
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("Photo exceeds 2MB limit. Please upload a smaller image file.");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          handlePersonalInfoChange('photoUrl', reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Sections Order Drag-and-Drop or Up/Down Move
  const moveSection = (index: number, direction: 'up' | 'down') => {
    const sections = [...resumeData.layoutSettings.sectionOrder];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex >= 0 && targetIndex < sections.length) {
      const temp = sections[index];
      sections[index] = sections[targetIndex];
      sections[targetIndex] = temp;
      updateResumeData(prev => ({
        ...prev,
        layoutSettings: {
          ...prev.layoutSettings,
          sectionOrder: sections
        }
      }));
    }
  };

  // Reusable list movers
  const moveArrayItem = <T,>(arr: T[], index: number, direction: 'up' | 'down'): T[] => {
    const newArr = [...arr];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex >= 0 && targetIndex < newArr.length) {
      const temp = newArr[index];
      newArr[index] = newArr[targetIndex];
      newArr[targetIndex] = temp;
    }
    return newArr;
  };

  const getSectionTitle = (id: string) => {
    if (id === 'summary') return 'Profile Summary';
    if (id === 'experience') return 'Work Experience';
    if (id === 'education') return 'Education History';
    if (id === 'projects') return 'Core Projects';
    if (id === 'skills') return 'Key Skills';
    if (id === 'extraSkills') return 'Additional Skills';
    if (id === 'certifications') return 'Certifications';
    if (id === 'achievements') return 'Achievements';
    if (id === 'publications') return 'Publications';
    if (id === 'patents') return 'Patents';
    if (id === 'internships') return 'Internships';
    if (id === 'trainings') return 'Trainings & Courses';
    if (id === 'awards') return 'Awards & Honors';
    if (id === 'volunteer') return 'Volunteer Work & Leadership';
    if (id === 'research') return 'Research Experience';
    if (id === 'references') return 'Professional References';
    if (id === 'customSections') return 'Custom Sections';
    return id;
  };

  return (
    <div className="space-y-6 h-full overflow-y-auto pr-2 pb-16">
      
      {/* Accordion Sections Navigation */}
      <div className="flex flex-col gap-2">
        
        {/* Personal Details Section */}
        <div className={`border border-slate-100 bg-white rounded-xl overflow-hidden shadow-xs transition-all ${activeSection === 'personal' ? 'ring-2 ring-indigo-500/10 border-indigo-200' : ''}`}>
          <button 
            type="button"
            onClick={() => setActiveSection(activeSection === 'personal' ? '' : 'personal')}
            className="w-full px-5 py-4 flex items-center justify-between font-sans font-bold text-sm text-slate-800 hover:bg-slate-50 cursor-pointer text-left"
          >
            <span className="flex items-center gap-3">
              <User className="w-5 h-5 text-indigo-500" /> Personal Details
            </span>
            <span className="text-xs text-slate-400 font-medium">{activeSection === 'personal' ? 'Collapse' : 'Expand'}</span>
          </button>

          {activeSection === 'personal' && (
            <div className="p-5 border-t border-slate-100 bg-white space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Full Name *</label>
                  <input 
                    type="text" 
                    value={resumeData.personalInfo.fullName}
                    onChange={(e) => handlePersonalInfoChange('fullName', e.target.value)}
                    placeholder="e.g. Alexander Wright"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-lg text-sm outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Professional Title *</label>
                  <input 
                    type="text" 
                    value={resumeData.personalInfo.title}
                    onChange={(e) => handlePersonalInfoChange('title', e.target.value)}
                    placeholder="e.g. Senior AI Architect"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-lg text-sm outline-none transition-all"
                  />
                </div>
              </div>

              {/* Photo Upload and Controls */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/60 flex flex-col sm:flex-row items-center gap-5">
                <div className="relative w-24 h-24 rounded-xl border border-slate-300/50 bg-white overflow-hidden flex items-center justify-center shrink-0">
                  {resumeData.personalInfo.photoUrl ? (
                    <img 
                      src={resumeData.personalInfo.photoUrl} 
                      alt="Profile preview" 
                      className="object-cover w-full h-full transition-transform"
                      style={{ 
                        transform: `scale(${photoZoom}) rotate(${photoRotation}deg)`
                      }}
                    />
                  ) : (
                    <Image className="w-8 h-8 text-slate-400" />
                  )}
                </div>
                <div className="space-y-2.5 w-full">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold text-xs cursor-pointer transition-colors"
                    >
                      Upload Photo
                    </button>
                    {resumeData.personalInfo.photoUrl && (
                      <button
                        type="button"
                        onClick={() => handlePersonalInfoChange('photoUrl', '')}
                        className="px-3.5 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg font-bold text-xs cursor-pointer transition-colors"
                      >
                        Remove
                      </button>
                    )}
                    <input 
                      ref={fileInputRef} 
                      type="file" 
                      accept="image/png, image/jpeg, image/webp" 
                      onChange={handlePhotoUpload} 
                      className="hidden" 
                    />
                  </div>
                  <p className="text-[10px] text-slate-400">Supports JPG, PNG, WEBP. Max 2MB.</p>
                  
                  {resumeData.personalInfo.photoUrl && (
                    <div className="space-y-1.5 pt-1.5">
                      <div className="flex items-center gap-2">
                        <ZoomIn className="w-3.5 h-3.5 text-slate-400" />
                        <span className="text-[10px] font-bold text-slate-500 uppercase">Zoom</span>
                        <input 
                          type="range" 
                          min="1" 
                          max="2.5" 
                          step="0.05"
                          value={photoZoom}
                          onChange={(e) => setPhotoZoom(parseFloat(e.target.value))}
                          className="grow h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <RotateCw className="w-3.5 h-3.5 text-slate-400" />
                        <span className="text-[10px] font-bold text-slate-500 uppercase">Rotate</span>
                        <input 
                          type="range" 
                          min="0" 
                          max="360" 
                          step="5"
                          value={photoRotation}
                          onChange={(e) => setPhotoRotation(parseInt(e.target.value))}
                          className="grow h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Contact Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Email *</label>
                  <input 
                    type="email" 
                    value={resumeData.personalInfo.email}
                    onChange={(e) => handlePersonalInfoChange('email', e.target.value)}
                    placeholder="alex@techdomain.com"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-lg text-sm outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Phone *</label>
                  <input 
                    type="text" 
                    value={resumeData.personalInfo.phone}
                    onChange={(e) => handlePersonalInfoChange('phone', e.target.value)}
                    placeholder="+1 (555) 019-2834"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-lg text-sm outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Address *</label>
                  <input 
                    type="text" 
                    value={resumeData.personalInfo.address}
                    onChange={(e) => handlePersonalInfoChange('address', e.target.value)}
                    placeholder="San Francisco, CA"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-lg text-sm outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">LinkedIn Profile</label>
                  <input 
                    type="text" 
                    value={resumeData.personalInfo.linkedin}
                    onChange={(e) => handlePersonalInfoChange('linkedin', e.target.value)}
                    placeholder="linkedin.com/in/username"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-lg text-sm outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">GitHub URL</label>
                  <input 
                    type="text" 
                    value={resumeData.personalInfo.github}
                    onChange={(e) => handlePersonalInfoChange('github', e.target.value)}
                    placeholder="github.com/username"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-lg text-sm outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Portfolio or Website</label>
                  <input 
                    type="text" 
                    value={resumeData.personalInfo.website}
                    onChange={(e) => handlePersonalInfoChange('website', e.target.value)}
                    placeholder="https://myportfolio.com"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-lg text-sm outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Date of Birth</label>
                  <input 
                    type="date" 
                    value={resumeData.personalInfo.dateOfBirth}
                    onChange={(e) => handlePersonalInfoChange('dateOfBirth', e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-lg text-sm outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Nationality</label>
                  <input 
                    type="text" 
                    value={resumeData.personalInfo.nationality}
                    onChange={(e) => handlePersonalInfoChange('nationality', e.target.value)}
                    placeholder="e.g. American"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-lg text-sm outline-none transition-all"
                  />
                </div>
              </div>

              {/* Career Objective & Profile Summary */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Career Objective</label>
                  <button
                    type="button"
                    onClick={() => onRunAIOptimization('objective', 'Write a dynamic, high-impact career objective for a ' + resumeData.personalInfo.title)}
                    className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
                  >
                    AI Write Objective
                  </button>
                </div>
                <textarea 
                  value={resumeData.personalInfo.objective}
                  onChange={(e) => handlePersonalInfoChange('objective', e.target.value)}
                  placeholder="Describe your prompt objectives..."
                  rows={2}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-lg text-sm outline-none transition-all resize-y"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Profile Summary</label>
                  <button
                    type="button"
                    onClick={() => onRunAIOptimization('summary', 'Write a highly compelling, professional profile summary for a ' + resumeData.personalInfo.title + ' with skills.')}
                    className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
                  >
                    AI Write Summary
                  </button>
                </div>
                <textarea 
                  value={resumeData.personalInfo.summary}
                  onChange={(e) => handlePersonalInfoChange('summary', e.target.value)}
                  placeholder="Describe your experience at a high level..."
                  rows={4}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-lg text-sm outline-none transition-all resize-y"
                />
              </div>

              {/* Languages List inside Personal Details */}
              <div className="border-t border-slate-100 pt-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">Languages & Proficiencies</span>
                  <button
                    type="button"
                    onClick={() => {
                      const updatedLanguages = [...resumeData.personalInfo.languages, { language: '', proficiency: '' as any }];
                      handlePersonalInfoChange('languages', updatedLanguages);
                    }}
                    className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-0.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Language
                  </button>
                </div>

                {resumeData.personalInfo.languages.map((lang, idx) => (
                  <div key={idx} className="flex gap-3 items-center">
                    <input 
                      type="text"
                      placeholder="Language (e.g. French)"
                      value={lang.language}
                      onChange={(e) => {
                        const copy = [...resumeData.personalInfo.languages];
                        copy[idx].language = e.target.value;
                        handlePersonalInfoChange('languages', copy);
                      }}
                      className="grow px-3 py-1.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-indigo-500 rounded-lg text-xs outline-none"
                    />
                    <select
                      value={lang.proficiency}
                      onChange={(e) => {
                        const copy = [...resumeData.personalInfo.languages];
                        copy[idx].proficiency = e.target.value as any;
                        handlePersonalInfoChange('languages', copy);
                      }}
                      className="px-3 py-1.5 bg-slate-50 border border-slate-200 focus:bg-white focus:border-indigo-500 rounded-lg text-xs outline-none shrink-0"
                    >
                      <option value="">Select Proficiency</option>
                      <option value="Native">Native</option>
                      <option value="Fluent">Fluent</option>
                      <option value="Professional">Professional</option>
                      <option value="Conversational">Conversational</option>
                      <option value="Elementary">Elementary</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        const filtered = resumeData.personalInfo.languages.filter((_, i) => i !== idx);
                        handlePersonalInfoChange('languages', filtered);
                      }}
                      className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-lg transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Work Experience Section */}
        <div className={`border border-slate-100 bg-white rounded-xl overflow-hidden shadow-xs transition-all ${activeSection === 'experience' ? 'ring-2 ring-indigo-500/10 border-indigo-200' : ''}`}>
          <button 
            type="button"
            onClick={() => setActiveSection(activeSection === 'experience' ? '' : 'experience')}
            className="w-full px-5 py-4 flex items-center justify-between font-sans font-bold text-sm text-slate-800 hover:bg-slate-50 cursor-pointer text-left"
          >
            <span className="flex items-center gap-3">
              <Briefcase className="w-5 h-5 text-indigo-500" /> Work Experience
            </span>
            <span className="text-xs text-slate-400 font-medium">{activeSection === 'experience' ? 'Collapse' : 'Expand'}</span>
          </button>

          {activeSection === 'experience' && (
            <div className="p-5 border-t border-slate-100 bg-white space-y-6">
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-400">Add infinite experience blocks</span>
                <button
                  type="button"
                  onClick={() => {
                    const newEntry: ExperienceEntry = {
                      id: 'exp-' + Date.now(),
                      company: '',
                      position: '',
                      location: '',
                      startDate: '',
                      endDate: '',
                      description: '',
                      current: false,
                      highlights: ['']
                    };
                    updateResumeData(prev => ({
                      ...prev,
                      experience: [...prev.experience, newEntry]
                    }));
                  }}
                  className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold rounded-lg text-xs flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Experience
                </button>
              </div>

              {resumeData.experience.map((exp, idx) => (
                <div key={exp.id} className="p-4 bg-slate-50/60 border border-slate-150 rounded-xl space-y-4 relative">
                  
                  {/* Item Reordering & Deletion Toolbar */}
                  <div className="flex items-center justify-between gap-2 bg-slate-100/60 p-1.5 rounded-lg">
                    <span className="text-xs font-bold text-slate-600">Entry #{idx + 1}</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => {
                          const reordered = moveArrayItem(resumeData.experience, idx, 'up');
                          updateResumeData(prev => ({ ...prev, experience: reordered }));
                        }}
                        className="p-1 hover:bg-white text-slate-400 hover:text-slate-700 rounded-md disabled:opacity-30"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === resumeData.experience.length - 1}
                        onClick={() => {
                          const reordered = moveArrayItem(resumeData.experience, idx, 'down');
                          updateResumeData(prev => ({ ...prev, experience: reordered }));
                        }}
                        className="p-1 hover:bg-white text-slate-400 hover:text-slate-700 rounded-md disabled:opacity-30"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const filtered = resumeData.experience.filter(item => item.id !== exp.id);
                          updateResumeData(prev => ({ ...prev, experience: filtered }));
                        }}
                        className="p-1 hover:bg-red-50 text-red-500 rounded-md"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Company *</label>
                      <input 
                        type="text" 
                        value={exp.company}
                        onChange={(e) => {
                          const copy = [...resumeData.experience];
                          copy[idx].company = e.target.value;
                          updateResumeData(prev => ({ ...prev, experience: copy }));
                        }}
                        placeholder="e.g. Synthetix AI"
                        className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Role / Position *</label>
                      <input 
                        type="text" 
                        value={exp.position}
                        onChange={(e) => {
                          const copy = [...resumeData.experience];
                          copy[idx].position = e.target.value;
                          updateResumeData(prev => ({ ...prev, experience: copy }));
                        }}
                        placeholder="e.g. Lead Engineer"
                        className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Location</label>
                      <input 
                        type="text" 
                        value={exp.location}
                        onChange={(e) => {
                          const copy = [...resumeData.experience];
                          copy[idx].location = e.target.value;
                          updateResumeData(prev => ({ ...prev, experience: copy }));
                        }}
                        placeholder="e.g. San Francisco, CA"
                        className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                      />
                    </div>
                    <div className="flex gap-2">
                      <div className="grow">
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Start Date</label>
                        <input 
                          type="month" 
                          value={exp.startDate}
                          onChange={(e) => {
                            const copy = [...resumeData.experience];
                            copy[idx].startDate = e.target.value;
                            updateResumeData(prev => ({ ...prev, experience: copy }));
                          }}
                          className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                        />
                      </div>
                      <div className="grow">
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">End Date</label>
                        <input 
                          type="month" 
                          disabled={exp.current}
                          value={exp.endDate}
                          onChange={(e) => {
                            const copy = [...resumeData.experience];
                            copy[idx].endDate = e.target.value;
                            updateResumeData(prev => ({ ...prev, experience: copy }));
                          }}
                          className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none disabled:bg-slate-100 disabled:opacity-50"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <input 
                      type="checkbox" 
                      id={`current-exp-${exp.id}`}
                      checked={exp.current}
                      onChange={(e) => {
                        const copy = [...resumeData.experience];
                        copy[idx].current = e.target.checked;
                        if (e.target.checked) copy[idx].endDate = '';
                        updateResumeData(prev => ({ ...prev, experience: copy }));
                      }}
                      className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500"
                    />
                    <label htmlFor={`current-exp-${exp.id}`} className="text-xs font-semibold text-slate-600 cursor-pointer">I currently work here</label>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Brief Description</label>
                    <textarea 
                      value={exp.description}
                      onChange={(e) => {
                        const copy = [...resumeData.experience];
                        copy[idx].description = e.target.value;
                        updateResumeData(prev => ({ ...prev, experience: copy }));
                      }}
                      placeholder="e.g. Lead the backend deployment teams..."
                      rows={2}
                      className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                    />
                  </div>

                  {/* Highlights/Bullet Points */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Bullet Achievements *</label>
                      <button
                        type="button"
                        onClick={() => onRunAIOptimization('experience', `Write 3 high-impact executive resume bullet points with action verbs and metrics for the role: ${exp.position} at ${exp.company}`)}
                        className="text-[9px] font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                      >
                        AI Generate Highlights
                      </button>
                    </div>

                    {exp.highlights.map((hl, hIdx) => (
                      <div key={hIdx} className="flex gap-2">
                        <input 
                          type="text" 
                          value={hl}
                          onChange={(e) => {
                            const copy = [...resumeData.experience];
                            copy[idx].highlights[hIdx] = e.target.value;
                            updateResumeData(prev => ({ ...prev, experience: copy }));
                          }}
                          placeholder="e.g. Reduced LLM server latency by 35% through custom Redis caching layers."
                          className="grow px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const copy = [...resumeData.experience];
                            copy[idx].highlights = copy[idx].highlights.filter((_, i) => i !== hIdx);
                            updateResumeData(prev => ({ ...prev, experience: copy }));
                          }}
                          className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={() => {
                        const copy = [...resumeData.experience];
                        copy[idx].highlights.push('');
                        updateResumeData(prev => ({ ...prev, experience: copy }));
                      }}
                      className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-0.5 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Bullet Achievement
                    </button>
                  </div>

                </div>
              ))}
            </div>
          )}
        </div>

        {/* Education History Section */}
        <div className={`border border-slate-100 bg-white rounded-xl overflow-hidden shadow-xs transition-all ${activeSection === 'education' ? 'ring-2 ring-indigo-500/10 border-indigo-200' : ''}`}>
          <button 
            type="button"
            onClick={() => setActiveSection(activeSection === 'education' ? '' : 'education')}
            className="w-full px-5 py-4 flex items-center justify-between font-sans font-bold text-sm text-slate-800 hover:bg-slate-50 cursor-pointer text-left"
          >
            <span className="flex items-center gap-3">
              <GraduationCap className="w-5 h-5 text-indigo-500" /> Education History
            </span>
            <span className="text-xs text-slate-400 font-medium">{activeSection === 'education' ? 'Collapse' : 'Expand'}</span>
          </button>

          {activeSection === 'education' && (
            <div className="p-5 border-t border-slate-100 bg-white space-y-6">
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-400">Add infinite education blocks</span>
                <button
                  type="button"
                  onClick={() => {
                    const newEntry: EducationEntry = {
                      id: 'edu-' + Date.now(),
                      school: '',
                      degree: '',
                      fieldOfStudy: '',
                      startDate: '',
                      endDate: '',
                      grade: '',
                      description: '',
                      current: false
                    };
                    updateResumeData(prev => ({
                      ...prev,
                      education: [...prev.education, newEntry]
                    }));
                  }}
                  className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold rounded-lg text-xs flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Education
                </button>
              </div>

              {resumeData.education.map((edu, idx) => (
                <div key={edu.id} className="p-4 bg-slate-50/60 border border-slate-150 rounded-xl space-y-4">
                  <div className="flex items-center justify-between bg-slate-100/60 p-1.5 rounded-lg">
                    <span className="text-xs font-bold text-slate-600">Entry #{idx + 1}</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => {
                          const reordered = moveArrayItem(resumeData.education, idx, 'up');
                          updateResumeData(prev => ({ ...prev, education: reordered }));
                        }}
                        className="p-1 hover:bg-white text-slate-400 hover:text-slate-700 rounded-md disabled:opacity-30"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === resumeData.education.length - 1}
                        onClick={() => {
                          const reordered = moveArrayItem(resumeData.education, idx, 'down');
                          updateResumeData(prev => ({ ...prev, education: reordered }));
                        }}
                        className="p-1 hover:bg-white text-slate-400 hover:text-slate-700 rounded-md disabled:opacity-30"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const filtered = resumeData.education.filter(item => item.id !== edu.id);
                          updateResumeData(prev => ({ ...prev, education: filtered }));
                        }}
                        className="p-1 hover:bg-red-50 text-red-500 rounded-md"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">School / Institution *</label>
                      <input 
                        type="text" 
                        value={edu.school}
                        onChange={(e) => {
                          const copy = [...resumeData.education];
                          copy[idx].school = e.target.value;
                          updateResumeData(prev => ({ ...prev, education: copy }));
                        }}
                        placeholder="e.g. Stanford University"
                        className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Degree *</label>
                      <input 
                        type="text" 
                        value={edu.degree}
                        onChange={(e) => {
                          const copy = [...resumeData.education];
                          copy[idx].degree = e.target.value;
                          updateResumeData(prev => ({ ...prev, education: copy }));
                        }}
                        placeholder="e.g. Master of Science"
                        className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Field of Study</label>
                      <input 
                        type="text" 
                        value={edu.fieldOfStudy}
                        onChange={(e) => {
                          const copy = [...resumeData.education];
                          copy[idx].fieldOfStudy = e.target.value;
                          updateResumeData(prev => ({ ...prev, education: copy }));
                        }}
                        placeholder="e.g. Computer Science"
                        className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">GPA / Grade</label>
                      <input 
                        type="text" 
                        value={edu.grade}
                        onChange={(e) => {
                          const copy = [...resumeData.education];
                          copy[idx].grade = e.target.value;
                          updateResumeData(prev => ({ ...prev, education: copy }));
                        }}
                        placeholder="e.g. 3.9 / 4.0"
                        className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                      />
                    </div>
                    <div className="flex gap-2">
                      <div className="grow">
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Start Date</label>
                        <input 
                          type="month" 
                          value={edu.startDate}
                          onChange={(e) => {
                            const copy = [...resumeData.education];
                            copy[idx].startDate = e.target.value;
                            updateResumeData(prev => ({ ...prev, education: copy }));
                          }}
                          className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                        />
                      </div>
                      <div className="grow">
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">End Date</label>
                        <input 
                          type="month" 
                          disabled={edu.current}
                          value={edu.endDate}
                          onChange={(e) => {
                            const copy = [...resumeData.education];
                            copy[idx].endDate = e.target.value;
                            updateResumeData(prev => ({ ...prev, education: copy }));
                          }}
                          className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none disabled:bg-slate-100 disabled:opacity-50"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <input 
                      type="checkbox" 
                      id={`current-edu-${edu.id}`}
                      checked={edu.current}
                      onChange={(e) => {
                        const copy = [...resumeData.education];
                        copy[idx].current = e.target.checked;
                        if (e.target.checked) copy[idx].endDate = '';
                        updateResumeData(prev => ({ ...prev, education: copy }));
                      }}
                      className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500"
                    />
                    <label htmlFor={`current-edu-${edu.id}`} className="text-xs font-semibold text-slate-600 cursor-pointer">I currently study here</label>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Achievements / Extracurriculars</label>
                    <textarea 
                      value={edu.description}
                      onChange={(e) => {
                        const copy = [...resumeData.education];
                        copy[idx].description = e.target.value;
                        updateResumeData(prev => ({ ...prev, education: copy }));
                      }}
                      placeholder="e.g. Conducted thesis on Transformer NLP neural pathways, graduated honors."
                      rows={2.5}
                      className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Projects Section */}
        <div className={`border border-slate-100 bg-white rounded-xl overflow-hidden shadow-xs transition-all ${activeSection === 'projects' ? 'ring-2 ring-indigo-500/10 border-indigo-200' : ''}`}>
          <button 
            type="button"
            onClick={() => setActiveSection(activeSection === 'projects' ? '' : 'projects')}
            className="w-full px-5 py-4 flex items-center justify-between font-sans font-bold text-sm text-slate-800 hover:bg-slate-50 cursor-pointer text-left"
          >
            <span className="flex items-center gap-3">
              <FolderGit2 className="w-5 h-5 text-indigo-500" /> Core Projects
            </span>
            <span className="text-xs text-slate-400 font-medium">{activeSection === 'projects' ? 'Collapse' : 'Expand'}</span>
          </button>

          {activeSection === 'projects' && (
            <div className="p-5 border-t border-slate-100 bg-white space-y-6">
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-400">Add infinite projects</span>
                <button
                  type="button"
                  onClick={() => {
                    const newEntry: ProjectEntry = {
                      id: 'proj-' + Date.now(),
                      name: '',
                      description: '',
                      role: '',
                      technologies: [],
                      url: '',
                      highlights: ['']
                    };
                    updateResumeData(prev => ({
                      ...prev,
                      projects: [...prev.projects, newEntry]
                    }));
                  }}
                  className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold rounded-lg text-xs flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Project
                </button>
              </div>

              {resumeData.projects.map((proj, idx) => (
                <div key={proj.id} className="p-4 bg-slate-50/60 border border-slate-150 rounded-xl space-y-4">
                  <div className="flex items-center justify-between bg-slate-100/60 p-1.5 rounded-lg">
                    <span className="text-xs font-bold text-slate-600">Entry #{idx + 1}</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => {
                          const reordered = moveArrayItem(resumeData.projects, idx, 'up');
                          updateResumeData(prev => ({ ...prev, projects: reordered }));
                        }}
                        className="p-1 hover:bg-white text-slate-400 hover:text-slate-700 rounded-md disabled:opacity-30"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === resumeData.projects.length - 1}
                        onClick={() => {
                          const reordered = moveArrayItem(resumeData.projects, idx, 'down');
                          updateResumeData(prev => ({ ...prev, projects: reordered }));
                        }}
                        className="p-1 hover:bg-white text-slate-400 hover:text-slate-700 rounded-md disabled:opacity-30"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const filtered = resumeData.projects.filter(item => item.id !== proj.id);
                          updateResumeData(prev => ({ ...prev, projects: filtered }));
                        }}
                        className="p-1 hover:bg-red-50 text-red-500 rounded-md"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Project Name *</label>
                      <input 
                        type="text" 
                        value={proj.name}
                        onChange={(e) => {
                          const copy = [...resumeData.projects];
                          copy[idx].name = e.target.value;
                          updateResumeData(prev => ({ ...prev, projects: copy }));
                        }}
                        placeholder="e.g. OmniStream platform"
                        className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Your Role</label>
                      <input 
                        type="text" 
                        value={proj.role}
                        onChange={(e) => {
                          const copy = [...resumeData.projects];
                          copy[idx].role = e.target.value;
                          updateResumeData(prev => ({ ...prev, projects: copy }));
                        }}
                        placeholder="e.g. Chief Technical Creator"
                        className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Link / Github URL</label>
                      <input 
                        type="text" 
                        value={proj.url}
                        onChange={(e) => {
                          const copy = [...resumeData.projects];
                          copy[idx].url = e.target.value;
                          updateResumeData(prev => ({ ...prev, projects: copy }));
                        }}
                        placeholder="https://github.com/..."
                        className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Technologies Used (Comma Separated)</label>
                      <input 
                        type="text" 
                        value={proj.technologies.join(', ')}
                        onChange={(e) => {
                          const copy = [...resumeData.projects];
                          copy[idx].technologies = e.target.value.split(',').map(t => t.trim()).filter(Boolean);
                          updateResumeData(prev => ({ ...prev, projects: copy }));
                        }}
                        placeholder="React, TypeScript, Apache Kafka, D3.js"
                        className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Project Description *</label>
                    <textarea 
                      value={proj.description}
                      onChange={(e) => {
                        const copy = [...resumeData.projects];
                        copy[idx].description = e.target.value;
                        updateResumeData(prev => ({ ...prev, projects: copy }));
                      }}
                      placeholder="e.g. A cloud-native real-time telemetry stream analyzer."
                      rows={2}
                      className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                    />
                  </div>

                  {/* Highlights/Bullet Points */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Project Highlights</label>
                      <button
                        type="button"
                        onClick={() => onRunAIOptimization('projects', `Write 2 high-impact technical bullet achievements for a project named ${proj.name} utilizing technologies: ${proj.technologies.join(', ')}`)}
                        className="text-[9px] font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                      >
                        AI Generate Highlights
                      </button>
                    </div>

                    {proj.highlights.map((hl, hIdx) => (
                      <div key={hIdx} className="flex gap-2">
                        <input 
                          type="text" 
                          value={hl}
                          onChange={(e) => {
                            const copy = [...resumeData.projects];
                            copy[idx].highlights[hIdx] = e.target.value;
                            updateResumeData(prev => ({ ...prev, projects: copy }));
                          }}
                          placeholder="e.g. Optimized client Canvas-rendering to graph 50,000 points seamlessly."
                          className="grow px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const copy = [...resumeData.projects];
                            copy[idx].highlights = copy[idx].highlights.filter((_, i) => i !== hIdx);
                            updateResumeData(prev => ({ ...prev, projects: copy }));
                          }}
                          className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={() => {
                        const copy = [...resumeData.projects];
                        copy[idx].highlights.push('');
                        updateResumeData(prev => ({ ...prev, projects: copy }));
                      }}
                      className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-0.5 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Project Bullet
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Key Skills Section */}
        <div className={`border border-slate-100 bg-white rounded-xl overflow-hidden shadow-xs transition-all ${activeSection === 'skills' ? 'ring-2 ring-indigo-500/10 border-indigo-200' : ''}`}>
          <button 
            type="button"
            onClick={() => setActiveSection(activeSection === 'skills' ? '' : 'skills')}
            className="w-full px-5 py-4 flex items-center justify-between font-sans font-bold text-sm text-slate-800 hover:bg-slate-50 cursor-pointer text-left"
          >
            <span className="flex items-center gap-3">
              <Lightbulb className="w-5 h-5 text-indigo-500" /> Key Skills
            </span>
            <span className="text-xs text-slate-400 font-medium">{activeSection === 'skills' ? 'Collapse' : 'Expand'}</span>
          </button>

          {activeSection === 'skills' && (
            <div className="p-5 border-t border-slate-100 bg-white space-y-6">
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-400">Organize skills in custom categories</span>
                <button
                  type="button"
                  onClick={() => {
                    const newCat: SkillCategory = {
                      id: 'sk-' + Date.now(),
                      category: 'New Category',
                      items: []
                    };
                    updateResumeData(prev => ({ ...prev, skills: [...prev.skills, newCat] }));
                  }}
                  className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold rounded-lg text-xs flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Category
                </button>
              </div>

              {resumeData.skills.map((cat, idx) => (
                <div key={cat.id} className="p-4 bg-slate-50/60 border border-slate-150 rounded-xl space-y-3 relative">
                  <div className="flex justify-between items-center bg-slate-100/65 p-2 rounded-lg">
                    <input 
                      type="text" 
                      value={cat.category}
                      onChange={(e) => {
                        const copy = [...resumeData.skills];
                        copy[idx].category = e.target.value;
                        updateResumeData(prev => ({ ...prev, skills: copy }));
                      }}
                      placeholder="Category Name"
                      className="font-bold text-xs bg-transparent border-b border-dashed border-slate-300 focus:border-indigo-600 outline-none w-1/2"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const filtered = resumeData.skills.filter(c => c.id !== cat.id);
                        updateResumeData(prev => ({ ...prev, skills: filtered }));
                      }}
                      className="p-1 text-slate-400 hover:text-red-500 rounded-md cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Skills Pills */}
                  <div className="flex flex-wrap gap-2 pt-2">
                    {cat.items.map((item, itemIdx) => (
                      <span key={itemIdx} className="inline-flex items-center gap-1 px-2.5 py-1 bg-white border border-slate-200 rounded-full text-xs font-medium text-slate-700">
                        {item}
                        <button
                          type="button"
                          onClick={() => {
                            const copy = [...resumeData.skills];
                            copy[idx].items = copy[idx].items.filter((_, i) => i !== itemIdx);
                            updateResumeData(prev => ({ ...prev, skills: copy }));
                          }}
                          className="w-3.5 h-3.5 rounded-full hover:bg-red-50 hover:text-red-500 flex items-center justify-center font-bold text-[9px]"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>

                  {/* Add skill input */}
                  <div className="flex gap-2 pt-1.5">
                    <input 
                      type="text"
                      placeholder="Type skill (e.g. React.js) & press Enter"
                      value={newSkillItem[cat.id] || ''}
                      onChange={(e) => setNewSkillItem({ ...newSkillItem, [cat.id]: e.target.value })}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          const val = newSkillItem[cat.id]?.trim();
                          if (val) {
                            const copy = [...resumeData.skills];
                            copy[idx].items.push(val);
                            updateResumeData(prev => ({ ...prev, skills: copy }));
                            setNewSkillItem({ ...newSkillItem, [cat.id]: '' });
                          }
                        }
                      }}
                      className="grow px-3 py-1.5 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const val = newSkillItem[cat.id]?.trim();
                        if (val) {
                          const copy = [...resumeData.skills];
                          copy[idx].items.push(val);
                          updateResumeData(prev => ({ ...prev, skills: copy }));
                          setNewSkillItem({ ...newSkillItem, [cat.id]: '' });
                        }
                      }}
                      className="px-3.5 py-1.5 bg-slate-900 hover:bg-indigo-600 text-white rounded-lg font-bold text-xs cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Certifications Section */}
        <div className={`border border-slate-100 bg-white rounded-xl overflow-hidden shadow-xs transition-all ${activeSection === 'certifications' ? 'ring-2 ring-indigo-500/10 border-indigo-200' : ''}`}>
          <button 
            type="button"
            onClick={() => setActiveSection(activeSection === 'certifications' ? '' : 'certifications')}
            className="w-full px-5 py-4 flex items-center justify-between font-sans font-bold text-sm text-slate-800 hover:bg-slate-50 cursor-pointer text-left"
          >
            <span className="flex items-center gap-3">
              <ScrollText className="w-5 h-5 text-indigo-500" /> Certifications
            </span>
            <span className="text-xs text-slate-400 font-medium">{activeSection === 'certifications' ? 'Collapse' : 'Expand'}</span>
          </button>

          {activeSection === 'certifications' && (
            <div className="p-5 border-t border-slate-100 bg-white space-y-6">
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-400">Add infinite professional certifications</span>
                <button
                  type="button"
                  onClick={() => {
                    const newEntry: CertificationEntry = {
                      id: 'cert-' + Date.now(),
                      name: '',
                      issuer: '',
                      date: '',
                      url: '',
                      description: ''
                    };
                    updateResumeData(prev => ({
                      ...prev,
                      certifications: [...(prev.certifications || []), newEntry]
                    }));
                  }}
                  className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold rounded-lg text-xs flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Certification
                </button>
              </div>

              {(resumeData.certifications || []).map((cert, idx) => (
                <div key={cert.id} className="p-4 bg-slate-50/60 border border-slate-150 rounded-xl space-y-4">
                  <div className="flex items-center justify-between bg-slate-100/60 p-1.5 rounded-lg">
                    <span className="text-xs font-bold text-slate-600">Entry #{idx + 1}</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => {
                          const reordered = moveArrayItem(resumeData.certifications, idx, 'up');
                          updateResumeData(prev => ({ ...prev, certifications: reordered }));
                        }}
                        className="p-1 hover:bg-white text-slate-400 hover:text-slate-700 rounded-md disabled:opacity-30"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === (resumeData.certifications || []).length - 1}
                        onClick={() => {
                          const reordered = moveArrayItem(resumeData.certifications, idx, 'down');
                          updateResumeData(prev => ({ ...prev, certifications: reordered }));
                        }}
                        className="p-1 hover:bg-white text-slate-400 hover:text-slate-700 rounded-md disabled:opacity-30"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const filtered = resumeData.certifications.filter(item => item.id !== cert.id);
                          updateResumeData(prev => ({ ...prev, certifications: filtered }));
                        }}
                        className="p-1 hover:bg-red-50 text-red-500 rounded-md"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Certification Name *</label>
                      <input 
                        type="text" 
                        value={cert.name}
                        onChange={(e) => {
                          const copy = [...resumeData.certifications];
                          copy[idx].name = e.target.value;
                          updateResumeData(prev => ({ ...prev, certifications: copy }));
                        }}
                        placeholder="e.g. AWS Certified Solutions Architect"
                        className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Issuer / Organization *</label>
                      <input 
                        type="text" 
                        value={cert.issuer}
                        onChange={(e) => {
                          const copy = [...resumeData.certifications];
                          copy[idx].issuer = e.target.value;
                          updateResumeData(prev => ({ ...prev, certifications: copy }));
                        }}
                        placeholder="e.g. Amazon Web Services"
                        className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Date Earned</label>
                      <input 
                        type="month" 
                        value={cert.date}
                        onChange={(e) => {
                          const copy = [...resumeData.certifications];
                          copy[idx].date = e.target.value;
                          updateResumeData(prev => ({ ...prev, certifications: copy }));
                        }}
                        className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Verification / Certificate URL</label>
                      <input 
                        type="text" 
                        value={cert.url}
                        onChange={(e) => {
                          const copy = [...resumeData.certifications];
                          copy[idx].url = e.target.value;
                          updateResumeData(prev => ({ ...prev, certifications: copy }));
                        }}
                        placeholder="https://credly.com/..."
                        className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Description / Skills Covered</label>
                      <button
                        type="button"
                        onClick={() => onRunAIOptimization('certifications', `Write a high-impact technical description listing the core competencies validated by the certification "${cert.name}" issued by "${cert.issuer}"`)}
                        className="text-[9px] font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                      >
                        AI Generate Description
                      </button>
                    </div>
                    <textarea 
                      value={cert.description}
                      onChange={(e) => {
                        const copy = [...resumeData.certifications];
                        copy[idx].description = e.target.value;
                        updateResumeData(prev => ({ ...prev, certifications: copy }));
                      }}
                      placeholder="e.g. Validates expertise in designing and deploying secure and robust applications on AWS technologies."
                      rows={2.5}
                      className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Additional Skills Section */}
        <div className={`border border-slate-100 bg-white rounded-xl overflow-hidden shadow-xs transition-all ${activeSection === 'extraSkills' ? 'ring-2 ring-indigo-500/10 border-indigo-200' : ''}`}>
          <button 
            type="button"
            onClick={() => setActiveSection(activeSection === 'extraSkills' ? '' : 'extraSkills')}
            className="w-full px-5 py-4 flex items-center justify-between font-sans font-bold text-sm text-slate-800 hover:bg-slate-50 cursor-pointer text-left"
          >
            <span className="flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-indigo-500" /> Additional Skills
            </span>
            <span className="text-xs text-slate-400 font-medium">{activeSection === 'extraSkills' ? 'Collapse' : 'Expand'}</span>
          </button>

          {activeSection === 'extraSkills' && (
            <div className="p-5 border-t border-slate-100 bg-white space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-400">Add soft skills, tools, methodologies, or secondary skills</span>
                <button
                  type="button"
                  onClick={() => onRunAIOptimization('extraSkills', `Suggest a list of 5 premium, highly relevant extra/additional skills for a "${resumeData.personalInfo.title || 'Professional'}" context based on their current resume achievements and profile.`)}
                  className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                >
                  AI Suggest Extra Skills
                </button>
              </div>

              {/* Skills Pills */}
              <div className="flex flex-wrap gap-2 pt-2">
                {(resumeData.extraSkills || []).map((item, itemIdx) => (
                  <span key={itemIdx} className="inline-flex items-center gap-1 px-2.5 py-1 bg-indigo-50 border border-indigo-150 rounded-full text-xs font-semibold text-indigo-700">
                    {item}
                    <button
                      type="button"
                      onClick={() => {
                        const copy = [...(resumeData.extraSkills || [])].filter((_, i) => i !== itemIdx);
                        updateResumeData(prev => ({ ...prev, extraSkills: copy }));
                      }}
                      className="w-3.5 h-3.5 rounded-full hover:bg-red-100 hover:text-red-600 flex items-center justify-center font-bold text-[10px] cursor-pointer"
                    >
                      ×
                    </button>
                  </span>
                ))}
                {(!resumeData.extraSkills || resumeData.extraSkills.length === 0) && (
                  <p className="text-xs text-slate-400 italic">No additional skills added yet. Add some below or let AI suggest them.</p>
                )}
              </div>

              {/* Add skill input */}
              <div className="flex gap-2 pt-1.5">
                <input 
                  type="text"
                  placeholder="Type skill (e.g. Public Speaking) & press Enter"
                  value={newExtraSkill}
                  onChange={(e) => setNewExtraSkill(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      const val = newExtraSkill.trim();
                      if (val) {
                        const copy = [...(resumeData.extraSkills || [])];
                        if (!copy.includes(val)) {
                          copy.push(val);
                        }
                        updateResumeData(prev => ({ ...prev, extraSkills: copy }));
                        setNewExtraSkill('');
                      }
                    }
                  }}
                  className="grow px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    const val = newExtraSkill.trim();
                    if (val) {
                      const copy = [...(resumeData.extraSkills || [])];
                      if (!copy.includes(val)) {
                        copy.push(val);
                      }
                      updateResumeData(prev => ({ ...prev, extraSkills: copy }));
                      setNewExtraSkill('');
                    }
                  }}
                  className="px-4 py-2 bg-slate-900 hover:bg-indigo-600 text-white rounded-lg font-bold text-xs cursor-pointer transition-colors"
                >
                  Add
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Internships Section */}
        <div className={`border border-slate-100 bg-white rounded-xl overflow-hidden shadow-xs transition-all ${activeSection === 'internships' ? 'ring-2 ring-indigo-500/10 border-indigo-200' : ''}`}>
          <button 
            type="button"
            onClick={() => setActiveSection(activeSection === 'internships' ? '' : 'internships')}
            className="w-full px-5 py-4 flex items-center justify-between font-sans font-bold text-sm text-slate-800 hover:bg-slate-50 cursor-pointer text-left"
          >
            <span className="flex items-center gap-3">
              <Briefcase className="w-5 h-5 text-indigo-500" /> Internships
            </span>
            <span className="text-xs text-slate-400 font-medium">{activeSection === 'internships' ? 'Collapse' : 'Expand'}</span>
          </button>

          {activeSection === 'internships' && (
            <div className="p-5 border-t border-slate-100 bg-white space-y-6">
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-400">Add internship history</span>
                <button
                  type="button"
                  onClick={() => {
                    const newEntry: InternshipEntry = {
                      id: 'intern-' + Date.now(),
                      company: '',
                      role: '',
                      location: '',
                      startDate: '',
                      endDate: '',
                      current: false,
                      description: '',
                      highlights: ['']
                    };
                    updateResumeData(prev => ({
                      ...prev,
                      internships: [...(prev.internships || []), newEntry]
                    }));
                  }}
                  className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold rounded-lg text-xs flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Internship
                </button>
              </div>

              {(resumeData.internships || []).map((intern, idx) => (
                <div key={intern.id} className="p-4 bg-slate-50/60 border border-slate-150 rounded-xl space-y-4">
                  <div className="flex items-center justify-between bg-slate-100/60 p-1.5 rounded-lg">
                    <span className="text-xs font-bold text-slate-600">Internship #{idx + 1}</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => {
                          const reordered = moveArrayItem(resumeData.internships, idx, 'up');
                          updateResumeData(prev => ({ ...prev, internships: reordered }));
                        }}
                        className="p-1 hover:bg-white text-slate-400 hover:text-slate-700 rounded-md disabled:opacity-30"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === (resumeData.internships || []).length - 1}
                        onClick={() => {
                          const reordered = moveArrayItem(resumeData.internships, idx, 'down');
                          updateResumeData(prev => ({ ...prev, internships: reordered }));
                        }}
                        className="p-1 hover:bg-white text-slate-400 hover:text-slate-700 rounded-md disabled:opacity-30"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const filtered = resumeData.internships.filter(item => item.id !== intern.id);
                          updateResumeData(prev => ({ ...prev, internships: filtered }));
                        }}
                        className="p-1 hover:bg-red-50 text-red-500 rounded-md"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Role / Position *</label>
                      <input 
                        type="text" 
                        value={intern.role}
                        onChange={(e) => {
                          const copy = [...resumeData.internships];
                          copy[idx].role = e.target.value;
                          updateResumeData(prev => ({ ...prev, internships: copy }));
                        }}
                        placeholder="e.g. Frontend Engineering Intern"
                        className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Company / Org *</label>
                      <input 
                        type="text" 
                        value={intern.company}
                        onChange={(e) => {
                          const copy = [...resumeData.internships];
                          copy[idx].company = e.target.value;
                          updateResumeData(prev => ({ ...prev, internships: copy }));
                        }}
                        placeholder="e.g. Google"
                        className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Location</label>
                      <input 
                        type="text" 
                        value={intern.location}
                        onChange={(e) => {
                          const copy = [...resumeData.internships];
                          copy[idx].location = e.target.value;
                          updateResumeData(prev => ({ ...prev, internships: copy }));
                        }}
                        placeholder="e.g. Mountain View, CA"
                        className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Start Date</label>
                      <input 
                        type="month" 
                        value={intern.startDate}
                        onChange={(e) => {
                          const copy = [...resumeData.internships];
                          copy[idx].startDate = e.target.value;
                          updateResumeData(prev => ({ ...prev, internships: copy }));
                        }}
                        className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">End Date</label>
                      <input 
                        type="month" 
                        value={intern.endDate}
                        disabled={intern.current}
                        onChange={(e) => {
                          const copy = [...resumeData.internships];
                          copy[idx].endDate = e.target.value;
                          updateResumeData(prev => ({ ...prev, internships: copy }));
                        }}
                        className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none disabled:bg-slate-100 disabled:opacity-50"
                      />
                    </div>
                    <div className="flex items-center gap-2 pt-5">
                      <input 
                        type="checkbox" 
                        id={`intern-current-${intern.id}`}
                        checked={intern.current}
                        onChange={(e) => {
                          const copy = [...resumeData.internships];
                          copy[idx].current = e.target.checked;
                          if (e.target.checked) copy[idx].endDate = '';
                          updateResumeData(prev => ({ ...prev, internships: copy }));
                        }}
                        className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500 cursor-pointer"
                      />
                      <label htmlFor={`intern-current-${intern.id}`} className="text-xs font-bold text-slate-600 cursor-pointer select-none">Currently Interning Here</label>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Internship Description</label>
                    <textarea 
                      value={intern.description}
                      onChange={(e) => {
                        const copy = [...resumeData.internships];
                        copy[idx].description = e.target.value;
                        updateResumeData(prev => ({ ...prev, internships: copy }));
                      }}
                      placeholder="e.g. Collaborated with the core UX team to design prototype flows."
                      rows={2}
                      className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between items-center mb-1">
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Bullet Achievements</label>
                      <button
                        type="button"
                        onClick={() => onRunAIOptimization('internships', `Write 3 premium, highly professional bullets with metrics for an internship role as "${intern.role}" at "${intern.company}"`)}
                        className="text-[9px] font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                      >
                        AI Generate Highlights
                      </button>
                    </div>

                    {(intern.highlights || []).map((hl, hIdx) => (
                      <div key={hIdx} className="flex gap-2">
                        <input 
                          type="text" 
                          value={hl}
                          onChange={(e) => {
                            const copy = [...resumeData.internships];
                            if (!copy[idx].highlights) copy[idx].highlights = [];
                            copy[idx].highlights[hIdx] = e.target.value;
                            updateResumeData(prev => ({ ...prev, internships: copy }));
                          }}
                          placeholder="e.g. Developed and published 4 reusable React library packages used by internal devs."
                          className="grow px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const copy = [...resumeData.internships];
                            copy[idx].highlights = copy[idx].highlights.filter((_, i) => i !== hIdx);
                            updateResumeData(prev => ({ ...prev, internships: copy }));
                          }}
                          className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={() => {
                        const copy = [...resumeData.internships];
                        if (!copy[idx].highlights) copy[idx].highlights = [];
                        copy[idx].highlights.push('');
                        updateResumeData(prev => ({ ...prev, internships: copy }));
                      }}
                      className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-0.5 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Bullet Achievement
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Publications Section */}
        <div className={`border border-slate-100 bg-white rounded-xl overflow-hidden shadow-xs transition-all ${activeSection === 'publications' ? 'ring-2 ring-indigo-500/10 border-indigo-200' : ''}`}>
          <button 
            type="button"
            onClick={() => setActiveSection(activeSection === 'publications' ? '' : 'publications')}
            className="w-full px-5 py-4 flex items-center justify-between font-sans font-bold text-sm text-slate-800 hover:bg-slate-50 cursor-pointer text-left"
          >
            <span className="flex items-center gap-3">
              <BookOpen className="w-5 h-5 text-indigo-500" /> Publications
            </span>
            <span className="text-xs text-slate-400 font-medium">{activeSection === 'publications' ? 'Collapse' : 'Expand'}</span>
          </button>

          {activeSection === 'publications' && (
            <div className="p-5 border-t border-slate-100 bg-white space-y-6">
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-400">Add published research journals, books, or papers</span>
                <button
                  type="button"
                  onClick={() => {
                    const newEntry: PublicationEntry = {
                      id: 'pub-' + Date.now(),
                      title: '',
                      publisher: '',
                      date: '',
                      url: '',
                      description: ''
                    };
                    updateResumeData(prev => ({
                      ...prev,
                      publications: [...(prev.publications || []), newEntry]
                    }));
                  }}
                  className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold rounded-lg text-xs flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Publication
                </button>
              </div>

              {(resumeData.publications || []).map((pub, idx) => (
                <div key={pub.id} className="p-4 bg-slate-50/60 border border-slate-150 rounded-xl space-y-4">
                  <div className="flex items-center justify-between bg-slate-100/60 p-1.5 rounded-lg">
                    <span className="text-xs font-bold text-slate-600">Publication #{idx + 1}</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => {
                          const reordered = moveArrayItem(resumeData.publications, idx, 'up');
                          updateResumeData(prev => ({ ...prev, publications: reordered }));
                        }}
                        className="p-1 hover:bg-white text-slate-400 hover:text-slate-700 rounded-md disabled:opacity-30"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === (resumeData.publications || []).length - 1}
                        onClick={() => {
                          const reordered = moveArrayItem(resumeData.publications, idx, 'down');
                          updateResumeData(prev => ({ ...prev, publications: reordered }));
                        }}
                        className="p-1 hover:bg-white text-slate-400 hover:text-slate-700 rounded-md disabled:opacity-30"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const filtered = resumeData.publications.filter(item => item.id !== pub.id);
                          updateResumeData(prev => ({ ...prev, publications: filtered }));
                        }}
                        className="p-1 hover:bg-red-50 text-red-500 rounded-md"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Publication Title *</label>
                      <input 
                        type="text" 
                        value={pub.title}
                        onChange={(e) => {
                          const copy = [...resumeData.publications];
                          copy[idx].title = e.target.value;
                          updateResumeData(prev => ({ ...prev, publications: copy }));
                        }}
                        placeholder="e.g. Deep Learning Approaches to Image Classification"
                        className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Publisher / Journal *</label>
                      <input 
                        type="text" 
                        value={pub.publisher}
                        onChange={(e) => {
                          const copy = [...resumeData.publications];
                          copy[idx].publisher = e.target.value;
                          updateResumeData(prev => ({ ...prev, publications: copy }));
                        }}
                        placeholder="e.g. IEEE Journal of Computer Science"
                        className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Date Published</label>
                      <input 
                        type="month" 
                        value={pub.date}
                        onChange={(e) => {
                          const copy = [...resumeData.publications];
                          copy[idx].date = e.target.value;
                          updateResumeData(prev => ({ ...prev, publications: copy }));
                        }}
                        className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Publication URL</label>
                      <input 
                        type="text" 
                        value={pub.url}
                        onChange={(e) => {
                          const copy = [...resumeData.publications];
                          copy[idx].url = e.target.value;
                          updateResumeData(prev => ({ ...prev, publications: copy }));
                        }}
                        placeholder="https://ieeexplore.ieee.org/..."
                        className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Brief Abstract / Description</label>
                    <textarea 
                      value={pub.description}
                      onChange={(e) => {
                        const copy = [...resumeData.publications];
                        copy[idx].description = e.target.value;
                        updateResumeData(prev => ({ ...prev, publications: copy }));
                      }}
                      placeholder="e.g. Outlines novel convolutional network architectures yielding 98.4% accuracy on ImageNet subset."
                      rows={2.5}
                      className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Patents Section */}
        <div className={`border border-slate-100 bg-white rounded-xl overflow-hidden shadow-xs transition-all ${activeSection === 'patents' ? 'ring-2 ring-indigo-500/10 border-indigo-200' : ''}`}>
          <button 
            type="button"
            onClick={() => setActiveSection(activeSection === 'patents' ? '' : 'patents')}
            className="w-full px-5 py-4 flex items-center justify-between font-sans font-bold text-sm text-slate-800 hover:bg-slate-50 cursor-pointer text-left"
          >
            <span className="flex items-center gap-3">
              <Award className="w-5 h-5 text-indigo-500" /> Patents
            </span>
            <span className="text-xs text-slate-400 font-medium">{activeSection === 'patents' ? 'Collapse' : 'Expand'}</span>
          </button>

          {activeSection === 'patents' && (
            <div className="p-5 border-t border-slate-100 bg-white space-y-6">
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-400">Add registered patents or pending patent filings</span>
                <button
                  type="button"
                  onClick={() => {
                    const newEntry: PatentEntry = {
                      id: 'pat-' + Date.now(),
                      title: '',
                      office: '',
                      number: '',
                      date: '',
                      url: '',
                      description: ''
                    };
                    updateResumeData(prev => ({
                      ...prev,
                      patents: [...(prev.patents || []), newEntry]
                    }));
                  }}
                  className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold rounded-lg text-xs flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Patent
                </button>
              </div>

              {(resumeData.patents || []).map((pat, idx) => (
                <div key={pat.id} className="p-4 bg-slate-50/60 border border-slate-150 rounded-xl space-y-4">
                  <div className="flex items-center justify-between bg-slate-100/60 p-1.5 rounded-lg">
                    <span className="text-xs font-bold text-slate-600">Patent #{idx + 1}</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => {
                          const reordered = moveArrayItem(resumeData.patents, idx, 'up');
                          updateResumeData(prev => ({ ...prev, patents: reordered }));
                        }}
                        className="p-1 hover:bg-white text-slate-400 hover:text-slate-700 rounded-md disabled:opacity-30"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === (resumeData.patents || []).length - 1}
                        onClick={() => {
                          const reordered = moveArrayItem(resumeData.patents, idx, 'down');
                          updateResumeData(prev => ({ ...prev, patents: reordered }));
                        }}
                        className="p-1 hover:bg-white text-slate-400 hover:text-slate-700 rounded-md disabled:opacity-30"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const filtered = resumeData.patents.filter(item => item.id !== pat.id);
                          updateResumeData(prev => ({ ...prev, patents: filtered }));
                        }}
                        className="p-1 hover:bg-red-50 text-red-500 rounded-md"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Patent Title / Invention *</label>
                      <input 
                        type="text" 
                        value={pat.title}
                        onChange={(e) => {
                          const copy = [...resumeData.patents];
                          copy[idx].title = e.target.value;
                          updateResumeData(prev => ({ ...prev, patents: copy }));
                        }}
                        placeholder="e.g. Distributed Ledger Data Validation System"
                        className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Patent Office (e.g. USPTO) *</label>
                      <input 
                        type="text" 
                        value={pat.office}
                        onChange={(e) => {
                          const copy = [...resumeData.patents];
                          copy[idx].office = e.target.value;
                          updateResumeData(prev => ({ ...prev, patents: copy }));
                        }}
                        placeholder="e.g. USPTO / European Patent Office"
                        className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Patent Number / ID *</label>
                      <input 
                        type="text" 
                        value={pat.number}
                        onChange={(e) => {
                          const copy = [...resumeData.patents];
                          copy[idx].number = e.target.value;
                          updateResumeData(prev => ({ ...prev, patents: copy }));
                        }}
                        placeholder="e.g. US 10,123,456 B2"
                        className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Date Filed / Issued</label>
                      <input 
                        type="month" 
                        value={pat.date}
                        onChange={(e) => {
                          const copy = [...resumeData.patents];
                          copy[idx].date = e.target.value;
                          updateResumeData(prev => ({ ...prev, patents: copy }));
                        }}
                        className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Patent Web URL</label>
                      <input 
                        type="text" 
                        value={pat.url}
                        onChange={(e) => {
                          const copy = [...resumeData.patents];
                          copy[idx].url = e.target.value;
                          updateResumeData(prev => ({ ...prev, patents: copy }));
                        }}
                        placeholder="https://patents.google.com/patent/..."
                        className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Abstract / Claims Description</label>
                    <textarea 
                      value={pat.description}
                      onChange={(e) => {
                        const copy = [...resumeData.patents];
                        copy[idx].description = e.target.value;
                        updateResumeData(prev => ({ ...prev, patents: copy }));
                      }}
                      placeholder="e.g. Dynamic sharding mechanism for high-performance low-trust distributed networks."
                      rows={2.5}
                      className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Awards & Honors Section */}
        <div className={`border border-slate-100 bg-white rounded-xl overflow-hidden shadow-xs transition-all ${activeSection === 'awards' ? 'ring-2 ring-indigo-500/10 border-indigo-200' : ''}`}>
          <button 
            type="button"
            onClick={() => setActiveSection(activeSection === 'awards' ? '' : 'awards')}
            className="w-full px-5 py-4 flex items-center justify-between font-sans font-bold text-sm text-slate-800 hover:bg-slate-50 cursor-pointer text-left"
          >
            <span className="flex items-center gap-3">
              <Award className="w-5 h-5 text-indigo-500" /> Awards & Honors
            </span>
            <span className="text-xs text-slate-400 font-medium">{activeSection === 'awards' ? 'Collapse' : 'Expand'}</span>
          </button>

          {activeSection === 'awards' && (
            <div className="p-5 border-t border-slate-100 bg-white space-y-6">
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-400">Add awards, accolades, and honors received</span>
                <button
                  type="button"
                  onClick={() => {
                    const newEntry: AwardEntry = {
                      id: 'aw-' + Date.now(),
                      title: '',
                      issuer: '',
                      date: '',
                      description: ''
                    };
                    updateResumeData(prev => ({
                      ...prev,
                      awards: [...(prev.awards || []), newEntry]
                    }));
                  }}
                  className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold rounded-lg text-xs flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Award
                </button>
              </div>

              {(resumeData.awards || []).map((aw, idx) => (
                <div key={aw.id} className="p-4 bg-slate-50/60 border border-slate-150 rounded-xl space-y-4">
                  <div className="flex items-center justify-between bg-slate-100/60 p-1.5 rounded-lg">
                    <span className="text-xs font-bold text-slate-600">Award #{idx + 1}</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => {
                          const reordered = moveArrayItem(resumeData.awards, idx, 'up');
                          updateResumeData(prev => ({ ...prev, awards: reordered }));
                        }}
                        className="p-1 hover:bg-white text-slate-400 hover:text-slate-700 rounded-md disabled:opacity-30"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === (resumeData.awards || []).length - 1}
                        onClick={() => {
                          const reordered = moveArrayItem(resumeData.awards, idx, 'down');
                          updateResumeData(prev => ({ ...prev, awards: reordered }));
                        }}
                        className="p-1 hover:bg-white text-slate-400 hover:text-slate-700 rounded-md disabled:opacity-30"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const filtered = resumeData.awards.filter(item => item.id !== aw.id);
                          updateResumeData(prev => ({ ...prev, awards: filtered }));
                        }}
                        className="p-1 hover:bg-red-50 text-red-500 rounded-md"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Award Title *</label>
                      <input 
                        type="text" 
                        value={aw.title}
                        onChange={(e) => {
                          const copy = [...resumeData.awards];
                          copy[idx].title = e.target.value;
                          updateResumeData(prev => ({ ...prev, awards: copy }));
                        }}
                        placeholder="e.g. Employee of the Year"
                        className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Issuer / Presenter *</label>
                      <input 
                        type="text" 
                        value={aw.issuer}
                        onChange={(e) => {
                          const copy = [...resumeData.awards];
                          copy[idx].issuer = e.target.value;
                          updateResumeData(prev => ({ ...prev, awards: copy }));
                        }}
                        placeholder="e.g. Microsoft Executives"
                        className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Date Received</label>
                      <input 
                        type="month" 
                        value={aw.date}
                        onChange={(e) => {
                          const copy = [...resumeData.awards];
                          copy[idx].date = e.target.value;
                          updateResumeData(prev => ({ ...prev, awards: copy }));
                        }}
                        className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Description / context of the award</label>
                    <textarea 
                      value={aw.description}
                      onChange={(e) => {
                        const copy = [...resumeData.awards];
                        copy[idx].description = e.target.value;
                        updateResumeData(prev => ({ ...prev, awards: copy }));
                      }}
                      placeholder="e.g. Selected from 200 engineers for outstanding engineering architectural support."
                      rows={2.5}
                      className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Volunteer Work & Leadership Section */}
        <div className={`border border-slate-100 bg-white rounded-xl overflow-hidden shadow-xs transition-all ${activeSection === 'volunteer' ? 'ring-2 ring-indigo-500/10 border-indigo-200' : ''}`}>
          <button 
            type="button"
            onClick={() => setActiveSection(activeSection === 'volunteer' ? '' : 'volunteer')}
            className="w-full px-5 py-4 flex items-center justify-between font-sans font-bold text-sm text-slate-800 hover:bg-slate-50 cursor-pointer text-left"
          >
            <span className="flex items-center gap-3">
              <Heart className="w-5 h-5 text-indigo-500" /> Volunteer Work & Leadership
            </span>
            <span className="text-xs text-slate-400 font-medium">{activeSection === 'volunteer' ? 'Collapse' : 'Expand'}</span>
          </button>

          {activeSection === 'volunteer' && (
            <div className="p-5 border-t border-slate-100 bg-white space-y-6">
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-400">Add volunteer work and community leadership</span>
                <button
                  type="button"
                  onClick={() => {
                    const newEntry: VolunteerEntry = {
                      id: 'vol-' + Date.now(),
                      organization: '',
                      role: '',
                      startDate: '',
                      endDate: '',
                      current: false,
                      description: '',
                      highlights: ['']
                    };
                    updateResumeData(prev => ({
                      ...prev,
                      volunteer: [...(prev.volunteer || []), newEntry]
                    }));
                  }}
                  className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold rounded-lg text-xs flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Volunteer Work
                </button>
              </div>

              {(resumeData.volunteer || []).map((vol, idx) => (
                <div key={vol.id} className="p-4 bg-slate-50/60 border border-slate-150 rounded-xl space-y-4">
                  <div className="flex items-center justify-between bg-slate-100/60 p-1.5 rounded-lg">
                    <span className="text-xs font-bold text-slate-600">Entry #{idx + 1}</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => {
                          const reordered = moveArrayItem(resumeData.volunteer, idx, 'up');
                          updateResumeData(prev => ({ ...prev, volunteer: reordered }));
                        }}
                        className="p-1 hover:bg-white text-slate-400 hover:text-slate-700 rounded-md disabled:opacity-30"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === (resumeData.volunteer || []).length - 1}
                        onClick={() => {
                          const reordered = moveArrayItem(resumeData.volunteer, idx, 'down');
                          updateResumeData(prev => ({ ...prev, volunteer: reordered }));
                        }}
                        className="p-1 hover:bg-white text-slate-400 hover:text-slate-700 rounded-md disabled:opacity-30"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const filtered = (resumeData.volunteer || []).filter(item => item.id !== vol.id);
                          updateResumeData(prev => ({ ...prev, volunteer: filtered }));
                        }}
                        className="p-1 hover:bg-red-50 text-red-500 rounded-md"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Role / Leadership Title *</label>
                      <input 
                        type="text" 
                        value={vol.role}
                        onChange={(e) => {
                          const copy = [...(resumeData.volunteer || [])];
                          copy[idx].role = e.target.value;
                          updateResumeData(prev => ({ ...prev, volunteer: copy }));
                        }}
                        placeholder="e.g. Lead Volunteer Organizer"
                        className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Organization *</label>
                      <input 
                        type="text" 
                        value={vol.organization}
                        onChange={(e) => {
                          const copy = [...(resumeData.volunteer || [])];
                          copy[idx].organization = e.target.value;
                          updateResumeData(prev => ({ ...prev, volunteer: copy }));
                        }}
                        placeholder="e.g. Red Cross"
                        className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Start Date</label>
                      <input 
                        type="month" 
                        value={vol.startDate}
                        onChange={(e) => {
                          const copy = [...(resumeData.volunteer || [])];
                          copy[idx].startDate = e.target.value;
                          updateResumeData(prev => ({ ...prev, volunteer: copy }));
                        }}
                        className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">End Date</label>
                      <input 
                        type="month" 
                        value={vol.endDate}
                        disabled={vol.current}
                        onChange={(e) => {
                          const copy = [...(resumeData.volunteer || [])];
                          copy[idx].endDate = e.target.value;
                          updateResumeData(prev => ({ ...prev, volunteer: copy }));
                        }}
                        className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none disabled:bg-slate-100 disabled:opacity-50"
                      />
                    </div>
                    <div className="flex items-center gap-2 pt-5">
                      <input 
                        type="checkbox" 
                        id={`vol-current-${vol.id}`}
                        checked={vol.current}
                        onChange={(e) => {
                          const copy = [...(resumeData.volunteer || [])];
                          copy[idx].current = e.target.checked;
                          if (e.target.checked) copy[idx].endDate = '';
                          updateResumeData(prev => ({ ...prev, volunteer: copy }));
                        }}
                        className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500 cursor-pointer"
                      />
                      <label htmlFor={`vol-current-${vol.id}`} className="text-xs font-bold text-slate-600 cursor-pointer select-none">Currently Volunteer Here</label>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Volunteer Description</label>
                    <textarea 
                      value={vol.description}
                      onChange={(e) => {
                        const copy = [...(resumeData.volunteer || [])];
                        copy[idx].description = e.target.value;
                        updateResumeData(prev => ({ ...prev, volunteer: copy }));
                      }}
                      placeholder="e.g. Spearheaded donation tracking and coordination."
                      rows={2}
                      className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between items-center mb-1">
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Bullet Achievements</label>
                      <button
                        type="button"
                        onClick={() => onRunAIOptimization('volunteer', `Write 2 meaningful, outcome-driven bullet points describing a volunteer role as "${vol.role}" at "${vol.organization}"`)}
                        className="text-[9px] font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                      >
                        AI Generate Highlights
                      </button>
                    </div>

                    {(vol.highlights || []).map((hl, hIdx) => (
                      <div key={hIdx} className="flex gap-2">
                        <input 
                          type="text" 
                          value={hl}
                          onChange={(e) => {
                            const copy = [...(resumeData.volunteer || [])];
                            if (!copy[idx].highlights) copy[idx].highlights = [];
                            copy[idx].highlights[hIdx] = e.target.value;
                            updateResumeData(prev => ({ ...prev, volunteer: copy }));
                          }}
                          placeholder="e.g. Raised $5,000+ in local donations to purchase education materials."
                          className="grow px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const copy = [...(resumeData.volunteer || [])];
                            copy[idx].highlights = copy[idx].highlights.filter((_, i) => i !== hIdx);
                            updateResumeData(prev => ({ ...prev, volunteer: copy }));
                          }}
                          className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={() => {
                        const copy = [...(resumeData.volunteer || [])];
                        if (!copy[idx].highlights) copy[idx].highlights = [];
                        copy[idx].highlights.push('');
                        updateResumeData(prev => ({ ...prev, volunteer: copy }));
                      }}
                      className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-0.5 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Bullet Achievement
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Research Experience Section */}
        <div className={`border border-slate-100 bg-white rounded-xl overflow-hidden shadow-xs transition-all ${activeSection === 'research' ? 'ring-2 ring-indigo-500/10 border-indigo-200' : ''}`}>
          <button 
            type="button"
            onClick={() => setActiveSection(activeSection === 'research' ? '' : 'research')}
            className="w-full px-5 py-4 flex items-center justify-between font-sans font-bold text-sm text-slate-800 hover:bg-slate-50 cursor-pointer text-left"
          >
            <span className="flex items-center gap-3">
              <FlaskConical className="w-5 h-5 text-indigo-500" /> Research Experience
            </span>
            <span className="text-xs text-slate-400 font-medium">{activeSection === 'research' ? 'Collapse' : 'Expand'}</span>
          </button>

          {activeSection === 'research' && (
            <div className="p-5 border-t border-slate-100 bg-white space-y-6">
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-400">Add academic or professional research projects</span>
                <button
                  type="button"
                  onClick={() => {
                    const newEntry: ResearchEntry = {
                      id: 'res-' + Date.now(),
                      title: '',
                      institution: '',
                      role: '',
                      location: '',
                      startDate: '',
                      endDate: '',
                      current: false,
                      description: '',
                      highlights: ['']
                    };
                    updateResumeData(prev => ({
                      ...prev,
                      research: [...(prev.research || []), newEntry]
                    }));
                  }}
                  className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold rounded-lg text-xs flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Research
                </button>
              </div>

              {(resumeData.research || []).map((res, idx) => (
                <div key={res.id} className="p-4 bg-slate-50/60 border border-slate-150 rounded-xl space-y-4">
                  <div className="flex items-center justify-between bg-slate-100/60 p-1.5 rounded-lg">
                    <span className="text-xs font-bold text-slate-600">Research Entry #{idx + 1}</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => {
                          const reordered = moveArrayItem(resumeData.research || [], idx, 'up');
                          updateResumeData(prev => ({ ...prev, research: reordered }));
                        }}
                        className="p-1 hover:bg-white text-slate-400 hover:text-slate-700 rounded-md disabled:opacity-30"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === (resumeData.research || []).length - 1}
                        onClick={() => {
                          const reordered = moveArrayItem(resumeData.research || [], idx, 'down');
                          updateResumeData(prev => ({ ...prev, research: reordered }));
                        }}
                        className="p-1 hover:bg-white text-slate-400 hover:text-slate-700 rounded-md disabled:opacity-30"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const filtered = (resumeData.research || []).filter(item => item.id !== res.id);
                          updateResumeData(prev => ({ ...prev, research: filtered }));
                        }}
                        className="p-1 hover:bg-red-50 text-red-500 rounded-md"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Research Project Title *</label>
                      <input 
                        type="text" 
                        value={res.title}
                        onChange={(e) => {
                          const copy = [...(resumeData.research || [])];
                          copy[idx].title = e.target.value;
                          updateResumeData(prev => ({ ...prev, research: copy }));
                        }}
                        placeholder="e.g. Distributed Consensus in High-Throughput Blockchains"
                        className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Institution / Lab *</label>
                      <input 
                        type="text" 
                        value={res.institution}
                        onChange={(e) => {
                          const copy = [...(resumeData.research || [])];
                          copy[idx].institution = e.target.value;
                          updateResumeData(prev => ({ ...prev, research: copy }));
                        }}
                        placeholder="e.g. MIT Computer Science & AI Lab"
                        className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Role / Position *</label>
                      <input 
                        type="text" 
                        value={res.role}
                        onChange={(e) => {
                          const copy = [...(resumeData.research || [])];
                          copy[idx].role = e.target.value;
                          updateResumeData(prev => ({ ...prev, research: copy }));
                        }}
                        placeholder="e.g. Lead Research Assistant"
                        className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Location</label>
                      <input 
                        type="text" 
                        value={res.location}
                        onChange={(e) => {
                          const copy = [...(resumeData.research || [])];
                          copy[idx].location = e.target.value;
                          updateResumeData(prev => ({ ...prev, research: copy }));
                        }}
                        placeholder="e.g. Cambridge, MA"
                        className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Start Date</label>
                      <input 
                        type="month" 
                        value={res.startDate}
                        onChange={(e) => {
                          const copy = [...(resumeData.research || [])];
                          copy[idx].startDate = e.target.value;
                          updateResumeData(prev => ({ ...prev, research: copy }));
                        }}
                        className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">End Date</label>
                      <input 
                        type="month" 
                        value={res.endDate}
                        disabled={res.current}
                        onChange={(e) => {
                          const copy = [...(resumeData.research || [])];
                          copy[idx].endDate = e.target.value;
                          updateResumeData(prev => ({ ...prev, research: copy }));
                        }}
                        className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none disabled:bg-slate-100 disabled:opacity-50"
                      />
                    </div>
                    <div className="flex items-center gap-2 pt-5">
                      <input 
                        type="checkbox" 
                        id={`res-current-${res.id}`}
                        checked={res.current}
                        onChange={(e) => {
                          const copy = [...(resumeData.research || [])];
                          copy[idx].current = e.target.checked;
                          if (e.target.checked) copy[idx].endDate = '';
                          updateResumeData(prev => ({ ...prev, research: copy }));
                        }}
                        className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500 cursor-pointer"
                      />
                      <label htmlFor={`res-current-${res.id}`} className="text-xs font-bold text-slate-600 cursor-pointer select-none">Currently Researching Here</label>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Research Description / abstract</label>
                    <textarea 
                      value={res.description}
                      onChange={(e) => {
                        const copy = [...(resumeData.research || [])];
                        copy[idx].description = e.target.value;
                        updateResumeData(prev => ({ ...prev, research: copy }));
                      }}
                      placeholder="e.g. Conducted a comprehensive study on peer-to-peer consensus latency."
                      rows={2.5}
                      className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between items-center mb-1">
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Bullet Achievements</label>
                      <button
                        type="button"
                        onClick={() => onRunAIOptimization('research', `Write 3 premium, highly professional bullets with metrics for research on "${res.title}" at "${res.institution}"`)}
                        className="text-[9px] font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                      >
                        AI Generate Highlights
                      </button>
                    </div>

                    {(res.highlights || []).map((hl, hIdx) => (
                      <div key={hIdx} className="flex gap-2">
                        <input 
                          type="text" 
                          value={hl}
                          onChange={(e) => {
                            const copy = [...(resumeData.research || [])];
                            if (!copy[idx].highlights) copy[idx].highlights = [];
                            copy[idx].highlights[hIdx] = e.target.value;
                            updateResumeData(prev => ({ ...prev, research: copy }));
                          }}
                          placeholder="e.g. Authored section 3 on latency scaling, leading to publication acceptance."
                          className="grow px-3 py-2 bg-white border border-slate-200 focus:border-indigo-500 rounded-lg text-xs outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const copy = [...(resumeData.research || [])];
                            copy[idx].highlights = copy[idx].highlights.filter((_, i) => i !== hIdx);
                            updateResumeData(prev => ({ ...prev, research: copy }));
                          }}
                          className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={() => {
                        const copy = [...(resumeData.research || [])];
                        if (!copy[idx].highlights) copy[idx].highlights = [];
                        copy[idx].highlights.push('');
                        updateResumeData(prev => ({ ...prev, research: copy }));
                      }}
                      className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-0.5 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Bullet Achievement
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Section Reordering tool */}
        <div className="border border-slate-100 bg-white rounded-xl overflow-hidden shadow-xs">
          <button 
            type="button"
            onClick={() => setActiveSection(activeSection === 'sections-order' ? '' : 'sections-order')}
            className="w-full px-5 py-4 flex items-center justify-between font-sans font-bold text-sm text-slate-800 hover:bg-slate-50 cursor-pointer text-left"
          >
            <span className="flex items-center gap-3">
              <Settings className="w-5 h-5 text-indigo-500" /> Page Layout & Section Order
            </span>
            <span className="text-xs text-slate-400 font-medium">{activeSection === 'sections-order' ? 'Collapse' : 'Expand'}</span>
          </button>

          {activeSection === 'sections-order' && (
            <div className="p-5 border-t border-slate-100 bg-white space-y-4">
              <div className="flex items-center gap-2 mb-3">
                <input 
                  type="checkbox"
                  id="show-photo-cb"
                  checked={resumeData.layoutSettings.showPhoto}
                  onChange={(e) => updateResumeData(prev => ({
                    ...prev,
                    layoutSettings: {
                      ...prev.layoutSettings,
                      showPhoto: e.target.checked
                    }
                  }))}
                  className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500"
                />
                <label htmlFor="show-photo-cb" className="text-xs font-bold text-slate-700 cursor-pointer">Display Profile Photo on Resume</label>
              </div>

              <p className="text-[11px] text-slate-500 leading-relaxed mb-4">
                Arrange sections using the Up and Down keys to structure your perfect single or multi-page layout sequence.
              </p>

              <div className="space-y-2">
                {resumeData.layoutSettings.sectionOrder.map((sectionId, idx) => (
                  <div key={sectionId} className="flex items-center justify-between p-3 bg-slate-50 border border-slate-150 rounded-lg">
                    <span className="text-xs font-bold text-slate-700">{getSectionTitle(sectionId)}</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveSection(idx, 'up')}
                        className="p-1 bg-white hover:bg-slate-100 rounded-md border border-slate-200 text-slate-500 disabled:opacity-30 disabled:pointer-events-none"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === resumeData.layoutSettings.sectionOrder.length - 1}
                        onClick={() => moveSection(idx, 'down')}
                        className="p-1 bg-white hover:bg-slate-100 rounded-md border border-slate-200 text-slate-500 disabled:opacity-30 disabled:pointer-events-none"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
