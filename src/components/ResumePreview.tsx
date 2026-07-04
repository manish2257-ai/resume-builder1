import React from 'react';
import { ResumeData } from '../types';
import { 
  Globe, Mail, Phone, MapPin, 
  Linkedin, Github, FileText, Calendar 
} from 'lucide-react';

const ensureAbsoluteUrl = (url: string) => {
  if (!url) return '';
  const cleaned = url.trim().replace(/\s+/g, '');
  if (cleaned.startsWith('http://') || cleaned.startsWith('https://')) {
    return cleaned;
  }
  return `https://${cleaned}`;
};

const cleanDisplayUrl = (url: string) => {
  if (!url) return '';
  return url
    .trim()
    .replace(/\s+/g, '')
    .replace(/^https?:\/\/(www\.)?/, '');
};

interface ResumePreviewProps {
  resumeData: ResumeData;
  selectedTemplate: string;
  zoom: number; // e.g. 0.8
}

export default function ResumePreview({ resumeData, selectedTemplate, zoom }: ResumePreviewProps) {
  const { personalInfo, education, experience, projects, skills, certifications, extraSkills = [], achievements, publications, patents, internships, trainings, awards, volunteer = [], research = [], references, customSections, layoutSettings } = resumeData;

  // Custom theme coloring
  const themeColor = layoutSettings.themeColor || '#4f46e5';

  // Font family selector mapping
  const getFontFamilyClass = (font: string) => {
    switch (font) {
      case 'Space Grotesk': return 'font-["Space_Grotesk",sans-serif]';
      case 'Playfair Display': return 'font-["Playfair_Display",serif]';
      case 'JetBrains Mono': return 'font-["JetBrains_Mono",monospace] text-xs';
      case 'Outfit': return 'font-["Outfit",sans-serif]';
      case 'Times New Roman': return 'font-["PT_Serif",Georgia,serif]';
      case 'Calibri': return 'font-sans tracking-wide';
      case 'Inter':
      default:
        return 'font-["Inter",sans-serif]';
    }
  };

  // Font size mapping
  const getFontSizeClass = (size: string) => {
    switch (size) {
      case 'sm': return 'text-[11px] leading-relaxed';
      case 'lg': return 'text-[14px] leading-relaxed';
      case 'base':
      default:
        return 'text-[12.5px] leading-relaxed';
    }
  };

  // Spacing helper mapping
  const getLineSpacingClass = (spacing: string) => {
    switch (spacing) {
      case 'snug': return 'space-y-2';
      case 'relaxed': return 'space-y-4.5';
      case 'normal':
      default:
        return 'space-y-3.5';
    }
  };

  // Entry-level spacing helper
  const getEntrySpacingClass = (spacing: string) => {
    switch (spacing) {
      case 'snug': return 'space-y-1.5';
      case 'relaxed': return 'space-y-4';
      case 'normal':
      default:
        return 'space-y-2.5';
    }
  };

  // Grid/Flex Gap helper
  const getGapClass = (spacing: string) => {
    switch (spacing) {
      case 'snug': return 'gap-2';
      case 'relaxed': return 'gap-4';
      case 'normal':
      default:
        return 'gap-3';
    }
  };

  // Header bottom and top margins helper
  const getHeaderMarginClass = (margin: string) => {
    switch (margin) {
      case 'compact': return 'mb-1.5 mt-2.5';
      case 'wide': return 'mb-4.5 mt-6';
      case 'normal':
      default:
        return 'mb-3 mt-4';
    }
  };

  // Margin spacing mapping
  const getMarginClass = (margin: string) => {
    switch (margin) {
      case 'compact': return 'p-6 gap-4';
      case 'wide': return 'p-12 gap-8';
      case 'normal':
      default:
        return 'p-10 gap-6';
    }
  };

  // Helper to format dates cleanly
  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    try {
      const parts = dateStr.split('-');
      if (parts.length === 2) {
        const date = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1);
        return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      }
      return dateStr;
    } catch {
      return dateStr;
    }
  };

  // Rendering individual section elements based on section ID
  const renderSection = (id: string) => {
    switch (id) {
      case 'summary':
        if (!personalInfo.summary) return null;
        return (
          <div key={id} className="section-block">
            {renderSectionHeader('Professional Summary')}
            <p className="text-slate-700 font-normal leading-relaxed whitespace-pre-wrap">{personalInfo.summary}</p>
          </div>
        );

      case 'experience':
        if (experience.length === 0) return null;
        return (
          <div key={id} className="section-block">
            {renderSectionHeader('Work Experience')}
            <div className={getEntrySpacingClass(layoutSettings.lineSpacing)}>
              {experience.map((exp) => (
                <div key={exp.id} className="flex flex-col entry-block">
                  <div className="flex justify-between items-start flex-wrap gap-1">
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">{exp.position}</h4>
                      <p className="font-semibold text-xs text-slate-500">{exp.company} {exp.location ? `• ${exp.location}` : ''}</p>
                    </div>
                    <span className="text-xs font-semibold text-slate-400">
                      {formatDate(exp.startDate)} — {exp.current ? 'Present' : formatDate(exp.endDate)}
                    </span>
                  </div>
                  {exp.description && <p className="text-slate-600 text-xs mt-1.5 leading-relaxed">{exp.description}</p>}
                  {exp.highlights && exp.highlights.length > 0 && (
                    <ul className="list-disc list-outside pl-4 mt-2 space-y-1 text-slate-700">
                      {exp.highlights.filter(Boolean).map((hl, i) => (
                        <li key={i} className="text-xs leading-relaxed">{hl}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>
        );

      case 'education':
        if (education.length === 0) return null;
        return (
          <div key={id} className="section-block">
            {renderSectionHeader('Education')}
            <div className={getEntrySpacingClass(layoutSettings.lineSpacing)}>
              {education.map((edu) => (
                <div key={edu.id} className="flex flex-col entry-block">
                  <div className="flex justify-between items-start flex-wrap gap-1">
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">{edu.degree} {edu.fieldOfStudy ? `in ${edu.fieldOfStudy}` : ''}</h4>
                      <p className="font-semibold text-xs text-slate-500">{edu.school} {edu.grade ? `(${edu.grade})` : ''}</p>
                    </div>
                    <span className="text-xs font-semibold text-slate-400">
                      {formatDate(edu.startDate)} — {edu.current ? 'Present' : formatDate(edu.endDate)}
                    </span>
                  </div>
                  {edu.description && <p className="text-slate-600 text-xs mt-1.5 whitespace-pre-wrap leading-relaxed">{edu.description}</p>}
                </div>
              ))}
            </div>
          </div>
        );

      case 'projects':
        if (projects.length === 0) return null;
        return (
          <div key={id} className="section-block">
            {renderSectionHeader('Core Projects')}
            <div className={getEntrySpacingClass(layoutSettings.lineSpacing)}>
              {projects.map((proj) => (
                <div key={proj.id} className="flex flex-col entry-block">
                  <div className="flex justify-between items-start flex-wrap gap-1">
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">
                        {proj.name} {proj.role ? `(${proj.role})` : ''}
                      </h4>
                      {proj.url && (
                        <a href={ensureAbsoluteUrl(proj.url)} target="_blank" rel="noreferrer" className="text-xs text-indigo-600 hover:underline inline-flex items-center gap-0.5 font-medium">
                          {cleanDisplayUrl(proj.url)}
                        </a>
                      )}
                    </div>
                    {proj.technologies && proj.technologies.length > 0 && (
                      <div className="flex flex-wrap gap-1 max-w-xs justify-end">
                        {proj.technologies.map((t, idx) => (
                          <span key={idx} className="px-2 py-0.5 bg-slate-100 rounded text-[9px] font-semibold text-slate-600 border border-slate-200/50">{t}</span>
                        ))}
                      </div>
                    )}
                  </div>
                  {proj.description && <p className="text-slate-600 text-xs mt-1.5 leading-relaxed">{proj.description}</p>}
                  {proj.highlights && proj.highlights.length > 0 && (
                    <ul className="list-disc list-outside pl-4 mt-2 space-y-1 text-slate-700">
                      {proj.highlights.filter(Boolean).map((hl, i) => (
                        <li key={i} className="text-xs leading-relaxed">{hl}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>
        );

      case 'skills':
        if (skills.length === 0) return null;
        return (
          <div key={id} className="section-block">
            {renderSectionHeader('Key Skills')}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {skills.map((cat) => (
                <div key={cat.id} className="flex flex-col">
                  <h5 className="font-bold text-xs text-slate-900 uppercase tracking-wider mb-1.5" style={{ color: themeColor }}>{cat.category}</h5>
                  <p className="text-xs text-slate-700 leading-relaxed font-medium">{cat.items.join(', ')}</p>
                </div>
              ))}
            </div>
          </div>
        );

      case 'extraSkills':
        if (!extraSkills || extraSkills.length === 0) return null;
        return (
          <div key={id} className="section-block">
            {renderSectionHeader('Additional Skills')}
            <div className="flex flex-wrap gap-2 mt-2">
              {extraSkills.map((item, idx) => (
                <span 
                  key={idx} 
                  className="px-2.5 py-1 bg-slate-50 border border-slate-200/60 rounded-lg text-xs font-semibold text-slate-700 inline-block shadow-2xs"
                  style={{ borderLeft: `3px solid ${themeColor}` }}
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        );

      case 'certifications':
        if (certifications.length === 0) return null;
        return (
          <div key={id} className="section-block">
            {renderSectionHeader('Certifications')}
            <div className={`grid grid-cols-1 sm:grid-cols-2 ${getGapClass(layoutSettings.lineSpacing)}`}>
              {certifications.map((cert) => (
                <div key={cert.id} className="flex flex-col entry-block">
                  <div className="flex justify-between items-start gap-2">
                    <h4 className="font-bold text-slate-900 text-xs">{cert.name}</h4>
                    <span className="text-[10px] font-semibold text-slate-400 shrink-0">{formatDate(cert.date)}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-2 text-[11px] font-semibold text-slate-500 mt-0.5">
                    <span>{cert.issuer}</span>
                    {cert.url && (
                      <>
                        <span className="text-slate-300">•</span>
                        <a 
                          href={ensureAbsoluteUrl(cert.url)} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="text-indigo-600 hover:underline hover:text-indigo-800 transition-colors inline-flex items-center"
                        >
                          {cleanDisplayUrl(cert.url)}
                        </a>
                      </>
                    )}
                  </div>
                  {cert.description && <p className="text-slate-600 text-[11px] mt-1 leading-relaxed whitespace-pre-wrap">{cert.description}</p>}
                </div>
              ))}
            </div>
          </div>
        );

      case 'achievements':
        if (achievements.length === 0) return null;
        return (
          <div key={id} className="section-block">
            {renderSectionHeader('Achievements')}
            <div className={getEntrySpacingClass(layoutSettings.lineSpacing)}>
              {achievements.map((ach) => (
                <div key={ach.id} className="flex flex-col entry-block">
                  <div className="flex justify-between items-start gap-1">
                    <h4 className="font-bold text-slate-900 text-xs">{ach.title}</h4>
                    <span className="text-[10px] font-semibold text-slate-400 shrink-0">{formatDate(ach.date)}</span>
                  </div>
                  {ach.description && <p className="text-slate-600 text-[11px] mt-1 leading-relaxed">{ach.description}</p>}
                </div>
              ))}
            </div>
          </div>
        );

      case 'publications':
        if (publications.length === 0) return null;
        return (
          <div key={id} className="section-block">
            {renderSectionHeader('Publications')}
            <div className={getEntrySpacingClass(layoutSettings.lineSpacing)}>
              {publications.map((pub) => (
                <div key={pub.id} className="flex flex-col entry-block">
                  <div className="flex justify-between items-start gap-1">
                    <h4 className="font-bold text-slate-900 text-xs">{pub.title}</h4>
                    <span className="text-[10px] font-semibold text-slate-400 shrink-0">{formatDate(pub.date)}</span>
                  </div>
                  <p className="text-[11px] font-semibold text-slate-500 mt-0.5">{pub.publisher}</p>
                  {pub.description && <p className="text-slate-600 text-[11px] mt-1 leading-relaxed">{pub.description}</p>}
                </div>
              ))}
            </div>
          </div>
        );

      case 'patents':
        if (patents.length === 0) return null;
        return (
          <div key={id} className="section-block">
            {renderSectionHeader('Patents')}
            <div className={getEntrySpacingClass(layoutSettings.lineSpacing)}>
              {patents.map((pat) => (
                <div key={pat.id} className="flex flex-col entry-block">
                  <div className="flex justify-between items-start gap-1">
                    <h4 className="font-bold text-slate-900 text-xs">{pat.title} ({pat.number})</h4>
                    <span className="text-[10px] font-semibold text-slate-400 shrink-0">{formatDate(pat.date)}</span>
                  </div>
                  <p className="text-[11px] font-semibold text-slate-500 mt-0.5">{pat.office}</p>
                  {pat.description && <p className="text-slate-600 text-[11px] mt-1 leading-relaxed">{pat.description}</p>}
                </div>
              ))}
            </div>
          </div>
        );

      case 'internships':
        if (internships.length === 0) return null;
        return (
          <div key={id} className="section-block">
            {renderSectionHeader('Internships')}
            <div className={getEntrySpacingClass(layoutSettings.lineSpacing)}>
              {internships.map((intern) => (
                <div key={intern.id} className="flex flex-col entry-block">
                  <div className="flex justify-between items-start flex-wrap gap-1">
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">{intern.role}</h4>
                      <p className="font-semibold text-xs text-slate-500">{intern.company} {intern.location ? `• ${intern.location}` : ''}</p>
                    </div>
                    <span className="text-xs font-semibold text-slate-400">
                      {formatDate(intern.startDate)} — {intern.current ? 'Present' : formatDate(intern.endDate)}
                    </span>
                  </div>
                  {intern.description && <p className="text-slate-600 text-xs mt-1.5 leading-relaxed">{intern.description}</p>}
                </div>
              ))}
            </div>
          </div>
        );

      case 'trainings':
        if (trainings.length === 0) return null;
        return (
          <div key={id} className="section-block">
            {renderSectionHeader('Trainings & Courses')}
            <div className={`grid grid-cols-1 sm:grid-cols-2 ${getGapClass(layoutSettings.lineSpacing)}`}>
              {trainings.map((trn) => (
                <div key={trn.id} className="flex flex-col entry-block">
                  <div className="flex justify-between items-start gap-1">
                    <h4 className="font-bold text-slate-900 text-xs">{trn.title}</h4>
                    <span className="text-[10px] font-semibold text-slate-400 shrink-0">{formatDate(trn.date)}</span>
                  </div>
                  <p className="text-[11px] font-semibold text-slate-500 mt-0.5">{trn.institution}</p>
                  {trn.description && <p className="text-slate-600 text-[11px] mt-1 leading-relaxed">{trn.description}</p>}
                </div>
              ))}
            </div>
          </div>
        );

      case 'awards':
        if (awards.length === 0) return null;
        return (
          <div key={id} className="section-block">
            {renderSectionHeader('Awards & Honors')}
            <div className={getEntrySpacingClass(layoutSettings.lineSpacing)}>
              {awards.map((aw) => (
                <div key={aw.id} className="flex flex-col entry-block">
                  <div className="flex justify-between items-start gap-1">
                    <h4 className="font-bold text-slate-900 text-xs">{aw.title}</h4>
                    <span className="text-[10px] font-semibold text-slate-400 shrink-0">{formatDate(aw.date)}</span>
                  </div>
                  <p className="text-[11px] font-semibold text-slate-500 mt-0.5">{aw.issuer}</p>
                  {aw.description && <p className="text-slate-600 text-[11px] mt-1 leading-relaxed">{aw.description}</p>}
                </div>
              ))}
            </div>
          </div>
        );

      case 'volunteer':
        if (volunteer.length === 0) return null;
        return (
          <div key={id} className="section-block">
            {renderSectionHeader('Volunteer Work & Leadership')}
            <div className={getEntrySpacingClass(layoutSettings.lineSpacing)}>
              {volunteer.map((vol) => (
                <div key={vol.id} className="flex flex-col entry-block">
                  <div className="flex justify-between items-start flex-wrap gap-1">
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">{vol.role}</h4>
                      <p className="font-semibold text-xs text-slate-500">{vol.organization}</p>
                    </div>
                    <span className="text-xs font-semibold text-slate-400">
                      {formatDate(vol.startDate)} — {vol.current ? 'Present' : formatDate(vol.endDate)}
                    </span>
                  </div>
                  {vol.description && <p className="text-slate-600 text-xs mt-1.5 leading-relaxed">{vol.description}</p>}
                  {vol.highlights && vol.highlights.length > 0 && (
                    <ul className="list-disc list-outside pl-4 mt-2 space-y-1 text-slate-700">
                      {vol.highlights.filter(Boolean).map((hl, i) => (
                        <li key={i} className="text-xs leading-relaxed">{hl}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>
        );

      case 'research':
        if (research.length === 0) return null;
        return (
          <div key={id} className="section-block">
            {renderSectionHeader('Research Experience')}
            <div className={getEntrySpacingClass(layoutSettings.lineSpacing)}>
              {research.map((res) => (
                <div key={res.id} className="flex flex-col entry-block">
                  <div className="flex justify-between items-start flex-wrap gap-1">
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">{res.title}</h4>
                      <p className="font-semibold text-xs text-slate-500">{res.role} • {res.institution}</p>
                    </div>
                    <span className="text-xs font-semibold text-slate-400">
                      {formatDate(res.startDate)} — {res.current ? 'Present' : formatDate(res.endDate)}
                    </span>
                  </div>
                  {res.description && <p className="text-slate-600 text-xs mt-1.5 leading-relaxed">{res.description}</p>}
                  {res.highlights && res.highlights.length > 0 && (
                    <ul className="list-disc list-outside pl-4 mt-2 space-y-1 text-slate-700">
                      {res.highlights.filter(Boolean).map((hl, i) => (
                        <li key={i} className="text-xs leading-relaxed">{hl}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>
        );

      case 'references':
        if (references.length === 0) return null;
        return (
          <div key={id} className="section-block">
            {renderSectionHeader('References')}
            <div className={`grid grid-cols-1 sm:grid-cols-2 ${getGapClass(layoutSettings.lineSpacing)}`}>
              {references.map((ref) => (
                <div key={ref.id} className="p-3 bg-slate-50/50 border border-slate-100 rounded-lg flex flex-col entry-block">
                  <h4 className="font-bold text-slate-900 text-xs">{ref.name}</h4>
                  <p className="text-[10px] text-slate-500 font-semibold">{ref.title}, {ref.company}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Relation: {ref.relation}</p>
                  <div className="mt-2 text-[10px] font-medium text-slate-600 space-y-0.5">
                    {ref.email && (
                      <p>Email: <a href={`mailto:${ref.email}`} className="hover:underline hover:text-indigo-600 transition-colors">{ref.email}</a></p>
                    )}
                    {ref.phone && (
                      <p>Phone: <a href={`tel:${ref.phone}`} className="hover:underline hover:text-indigo-600 transition-colors">{ref.phone}</a></p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'customSections':
        if (customSections.length === 0) return null;
        return customSections.map((sec) => {
          if (sec.items.length === 0) return null;
          return (
            <div key={sec.id} className="section-block">
              {renderSectionHeader(sec.title)}
              <div className={getEntrySpacingClass(layoutSettings.lineSpacing)}>
                {sec.items.map((item) => (
                  <div key={item.id} className="flex flex-col entry-block">
                    <div className="flex justify-between items-start flex-wrap gap-1">
                      <div>
                        <h4 className="font-bold text-slate-900 text-sm">{item.title}</h4>
                        {item.subtitle && <p className="font-semibold text-xs text-slate-500">{item.subtitle}</p>}
                      </div>
                      <span className="text-xs font-semibold text-slate-400">{item.date}</span>
                    </div>
                    {item.description && <p className="text-slate-600 text-xs mt-1.5 whitespace-pre-wrap leading-relaxed">{item.description}</p>}
                  </div>
                ))}
              </div>
            </div>
          );
        });

      default:
        return null;
    }
  };

  // Modern section header divider
  const renderSectionHeader = (title: string) => {
    const marginClass = getHeaderMarginClass(layoutSettings.margin);
    switch (selectedTemplate) {
      case 'academic':
      case 'harvard':
        return (
          <div className={`border-b border-black pb-1 ${marginClass}`}>
            <h3 className="font-serif font-extrabold text-[13px] tracking-widest uppercase text-black">{title}</h3>
          </div>
        );
      case 'executive':
        return (
          <div className={`flex items-center gap-4 ${marginClass}`}>
            <h3 className="font-serif font-bold text-xs tracking-wider uppercase text-slate-900">{title}</h3>
            <div className="grow h-[1px] bg-slate-200" />
          </div>
        );
      case 'corporate':
        return (
          <div className={`border-b-2 pb-1 ${marginClass}`} style={{ borderColor: themeColor }}>
            <h3 className="font-sans font-bold text-[11px] tracking-wider uppercase text-slate-950">{title}</h3>
          </div>
        );
      case 'google':
        return (
          <div className={`flex items-start gap-2 border-l-4 pl-3 ${marginClass}`} style={{ borderColor: themeColor }}>
            <h3 className="font-sans font-extrabold text-[11px] tracking-wide uppercase text-slate-900">{title}</h3>
          </div>
        );
      case 'microsoft':
        return (
          <div className={`bg-slate-50 px-3 py-1 border-y border-slate-200 ${marginClass}`}>
            <h3 className="font-sans font-bold text-[10.5px] tracking-wider uppercase text-slate-700">{title}</h3>
          </div>
        );
      case 'minimal':
        return (
          <div className={layoutSettings.margin === 'compact' ? 'mb-1.5 mt-2' : layoutSettings.margin === 'wide' ? 'mb-4 mt-5.5' : 'mb-2.5 mt-3'}>
            <h3 className="font-sans font-bold text-[10px] tracking-wider uppercase text-slate-500">{title}</h3>
            <div className="h-[1px] bg-slate-200 mt-1" />
          </div>
        );
      case 'creative':
        return (
          <div className={`flex items-center gap-3 ${marginClass}`}>
            <h3 className="font-sans font-black text-[12px] tracking-tight text-slate-900 shrink-0 uppercase">{title}</h3>
            <div className="grow h-[2.5px] rounded-full" style={{ backgroundColor: themeColor }} />
          </div>
        );
      case 'elegant':
        return (
          <div className={`flex flex-col items-center ${marginClass}`}>
            <h3 className="font-serif italic font-bold text-sm tracking-wide text-slate-800">{title}</h3>
            <div className="w-16 h-[1.5px] mt-1" style={{ backgroundColor: themeColor }} />
          </div>
        );
      case 'modern':
      default:
        return (
          <div className={`flex flex-col ${marginClass}`}>
            <h3 className="font-sans font-bold text-[11px] tracking-wider uppercase" style={{ color: themeColor }}>{title}</h3>
            <div className="h-[2.5px] rounded-full mt-1.5 w-full" style={{ backgroundColor: `${themeColor}20` }}>
              <div className="h-full rounded-full w-12" style={{ backgroundColor: themeColor }}></div>
            </div>
          </div>
        );
    }
  };

  const hasObjective = personalInfo.objective && personalInfo.objective.trim() !== '';
  const isCenteredHeader = ['harvard', 'academic', 'elegant', 'executive'].includes(selectedTemplate);

  return (
    <div 
      id="resume-a4-sheet"
      className="bg-white shadow-2xl relative select-text"
      style={{ 
        width: '210mm', 
        minHeight: '297mm',
        transform: `scale(${zoom})`,
        transformOrigin: 'top left',
        margin: '0'
      }}
    >
      <div 
        className={`flex flex-col min-h-full text-slate-800 bg-white ${getFontFamilyClass(layoutSettings.fontFamily)} ${getFontSizeClass(layoutSettings.fontSize)} ${getMarginClass(layoutSettings.margin)}`}
      >
        
        {/* Template Layout 1: Sidebar Layout (Modern Minimalist & Technical) */}
        {(selectedTemplate === 'modern' || selectedTemplate === 'technical') ? (
          <div className="grid grid-cols-12 gap-8 grow items-stretch">
            {/* Left Sidebar */}
            <div className="col-span-4 border-r border-slate-100 pr-4 flex flex-col gap-6">
              {/* Photo & Basic Details */}
              <div className="flex flex-col items-center text-center">
                {layoutSettings.showPhoto && personalInfo.photoUrl && (
                  <div className="w-24 h-24 rounded-full border-2 overflow-hidden mb-3 bg-slate-50 flex items-center justify-center shrink-0" style={{ borderColor: themeColor }}>
                    <img src={personalInfo.photoUrl} alt="Profile" className="object-cover w-full h-full" />
                  </div>
                )}
                <h1 className="font-sans font-bold text-lg text-slate-900 tracking-tight leading-tight">{personalInfo.fullName}</h1>
                <p className="text-xs font-semibold text-slate-500 mt-1" style={{ color: themeColor }}>{personalInfo.title}</p>
              </div>

              {/* Contact Icons */}
              <div className="space-y-2 text-slate-600 text-[10.5px]">
                {personalInfo.email && (
                  <div className="flex items-start gap-2">
                    <Mail className="w-3.5 h-3.5 opacity-60 mt-0.5 shrink-0" style={{ color: themeColor }} />
                    <a href={`mailto:${personalInfo.email}`} className="break-all hover:underline hover:text-indigo-600 transition-colors">
                      {personalInfo.email}
                    </a>
                  </div>
                )}
                {personalInfo.phone && (
                  <div className="flex items-start gap-2">
                    <Phone className="w-3.5 h-3.5 opacity-60 mt-0.5 shrink-0" style={{ color: themeColor }} />
                    <a href={`tel:${personalInfo.phone}`} className="break-all hover:underline hover:text-indigo-600 transition-colors">
                      {personalInfo.phone}
                    </a>
                  </div>
                )}
                {personalInfo.address && (
                  <div className="flex items-start gap-2">
                    <MapPin className="w-3.5 h-3.5 opacity-60 mt-0.5 shrink-0" style={{ color: themeColor }} />
                    <span className="break-all">{personalInfo.address}</span>
                  </div>
                )}
                {personalInfo.linkedin && (
                  <div className="flex items-start gap-2">
                    <Linkedin className="w-3.5 h-3.5 opacity-60 mt-0.5 shrink-0" style={{ color: themeColor }} />
                    <a href={ensureAbsoluteUrl(personalInfo.linkedin)} target="_blank" rel="noopener noreferrer" className="break-all hover:underline hover:text-indigo-600 transition-colors">
                      {cleanDisplayUrl(personalInfo.linkedin)}
                    </a>
                  </div>
                )}
                {personalInfo.github && (
                  <div className="flex items-start gap-2">
                    <Github className="w-3.5 h-3.5 opacity-60 mt-0.5 shrink-0" style={{ color: themeColor }} />
                    <a href={ensureAbsoluteUrl(personalInfo.github)} target="_blank" rel="noopener noreferrer" className="break-all hover:underline hover:text-indigo-600 transition-colors">
                      {cleanDisplayUrl(personalInfo.github)}
                    </a>
                  </div>
                )}
                {personalInfo.website && (
                  <div className="flex items-start gap-2">
                    <Globe className="w-3.5 h-3.5 opacity-60 mt-0.5 shrink-0" style={{ color: themeColor }} />
                    <a href={ensureAbsoluteUrl(personalInfo.website)} target="_blank" rel="noopener noreferrer" className="break-all hover:underline hover:text-indigo-600 transition-colors">
                      {cleanDisplayUrl(personalInfo.website)}
                    </a>
                  </div>
                )}
              </div>

              {/* Nationalities Badge Badges */}
              {(personalInfo.nationality || personalInfo.languages.length > 0) && (
                <div className="pt-3 border-t border-slate-50 text-[10.5px] space-y-2.5">
                  {personalInfo.nationality && (
                    <p className="text-slate-600"><strong>Nationality:</strong> {personalInfo.nationality}</p>
                  )}
                  {personalInfo.languages.length > 0 && (
                    <div className="section-block mt-1">
                      <p className="text-slate-800 font-bold mb-1">Languages</p>
                      <div className="space-y-1">
                        {personalInfo.languages.map((l, i) => (
                          <div key={i} className="flex justify-between text-slate-600">
                            <span>{l.language}</span>
                            <span className="font-semibold italic text-slate-400">{l.proficiency}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Render Sidebar Specific sections like Skills */}
              {skills.length > 0 && (
                <div className="space-y-4">
                  <div className="h-[1px] bg-slate-100"></div>
                  <div className="section-block space-y-3">
                    <h3 className="font-sans font-bold text-xs tracking-wider uppercase" style={{ color: themeColor }}>Skills</h3>
                    <div className="space-y-3">
                      {skills.map((cat) => (
                        <div key={cat.id} className="flex flex-col">
                          <span className="font-bold text-[10px] text-slate-400 uppercase tracking-wider">{cat.category}</span>
                          <p className="text-xs text-slate-700 leading-normal mt-0.5 font-medium">{cat.items.join(', ')}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {extraSkills.length > 0 && (
                <div className="space-y-4">
                  <div className="h-[1px] bg-slate-100"></div>
                  <div className="section-block space-y-3">
                    <h3 className="font-sans font-bold text-xs tracking-wider uppercase" style={{ color: themeColor }}>Additional Skills</h3>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {extraSkills.map((item, idx) => (
                        <span key={idx} className="px-2 py-0.5 bg-slate-100 border border-slate-200/50 rounded text-[10px] font-semibold text-slate-700">
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right Main Panel */}
            <div className="col-span-8 flex flex-col gap-6">
              {/* Career Objective if any */}
              {hasObjective && (
                <div className="section-block p-3 bg-slate-50/50 rounded-lg border-l-2" style={{ borderLeftColor: themeColor }}>
                  <div className="mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Career Objective</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed italic">{personalInfo.objective}</p>
                </div>
              )}

              {/* Loops remaining sectionOrder list but filter out skills and extraSkills */}
              <div className={getLineSpacingClass(layoutSettings.lineSpacing)}>
                {layoutSettings.sectionOrder
                  .filter(sectionId => sectionId !== 'skills' && sectionId !== 'extraSkills')
                  .map(sectionId => renderSection(sectionId))}
              </div>
            </div>
          </div>
        ) : (
          /* Template Layout 2: Single Column Layout (Executive, Corporate, Harvard, Google, Microsoft, Creative, Minimal, Elegant, Research, Professional, Fresher, International, Elite Startup) */
          <div className="flex flex-col min-h-full">
            {/* Header Block styles */}
            {isCenteredHeader ? (
              <div className={`flex flex-col items-center text-center pb-5 border-b ${selectedTemplate === 'harvard' || selectedTemplate === 'academic' ? 'border-b-2 border-black pb-4' : 'border-slate-100'}`}>
                {layoutSettings.showPhoto && personalInfo.photoUrl && !['harvard', 'academic'].includes(selectedTemplate) && (
                  <div className="w-20 h-20 rounded-full overflow-hidden bg-slate-50 border shrink-0 flex items-center justify-center mb-3" style={{ borderColor: themeColor }}>
                    <img src={personalInfo.photoUrl} alt="Profile" className="object-cover w-full h-full" />
                  </div>
                )}
                <h1 className={`font-bold tracking-tight leading-none text-2xl text-slate-950 ${['elegant', 'executive', 'academic', 'harvard'].includes(selectedTemplate) ? 'font-serif text-3xl' : 'font-sans'}`}>
                  {personalInfo.fullName}
                </h1>
                <p className="text-[11px] font-bold uppercase tracking-widest mt-2" style={{ color: themeColor }}>
                  {personalInfo.title}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 mt-3 text-[10.5px] text-slate-600 font-semibold max-w-xl">
                  {personalInfo.email && (
                    <a href={`mailto:${personalInfo.email}`} className="hover:underline hover:text-indigo-600 transition-colors">{personalInfo.email}</a>
                  )}
                  {personalInfo.email && personalInfo.phone && <span>•</span>}
                  {personalInfo.phone && (
                    <a href={`tel:${personalInfo.phone}`} className="hover:underline hover:text-indigo-600 transition-colors">{personalInfo.phone}</a>
                  )}
                  {personalInfo.phone && personalInfo.address && <span>•</span>}
                  {personalInfo.address && <span>{personalInfo.address}</span>}
                  {personalInfo.linkedin && (
                    <>
                      <span>•</span>
                      <a href={ensureAbsoluteUrl(personalInfo.linkedin)} target="_blank" rel="noopener noreferrer" className="hover:underline hover:text-indigo-600 transition-colors">
                        {cleanDisplayUrl(personalInfo.linkedin)}
                      </a>
                    </>
                  )}
                  {personalInfo.github && (
                    <>
                      <span>•</span>
                      <a href={ensureAbsoluteUrl(personalInfo.github)} target="_blank" rel="noopener noreferrer" className="hover:underline hover:text-indigo-600 transition-colors">
                        {cleanDisplayUrl(personalInfo.github)}
                      </a>
                    </>
                  )}
                  {personalInfo.website && (
                    <>
                      <span>•</span>
                      <a href={ensureAbsoluteUrl(personalInfo.website)} target="_blank" rel="noopener noreferrer" className="hover:underline hover:text-indigo-600 transition-colors">
                        {cleanDisplayUrl(personalInfo.website)}
                      </a>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row items-center gap-6 justify-between pb-6 border-b border-slate-100">
                <div className="flex items-center gap-5">
                  {layoutSettings.showPhoto && personalInfo.photoUrl && (
                    <div className="w-20 h-20 rounded-xl overflow-hidden bg-slate-50 border shrink-0 flex items-center justify-center" style={{ borderColor: themeColor }}>
                      <img src={personalInfo.photoUrl} alt="Profile" className="object-cover w-full h-full" />
                    </div>
                  )}
                  <div>
                    <h1 className="font-sans font-black tracking-tight leading-tight text-2xl text-slate-900">
                      {personalInfo.fullName}
                    </h1>
                    <p className="text-xs font-semibold uppercase tracking-widest mt-1" style={{ color: themeColor }}>
                      {personalInfo.title}
                    </p>
                  </div>
                </div>

                {/* Flat Contact row */}
                <div className="flex flex-col items-end gap-1 text-[11px] text-slate-500 font-semibold text-right">
                  <p>
                    {personalInfo.email && (
                      <a href={`mailto:${personalInfo.email}`} className="hover:underline hover:text-indigo-600 transition-colors">{personalInfo.email}</a>
                    )}
                    {personalInfo.email && personalInfo.phone && ' | '}
                    {personalInfo.phone && (
                      <a href={`tel:${personalInfo.phone}`} className="hover:underline hover:text-indigo-600 transition-colors">{personalInfo.phone}</a>
                    )}
                  </p>
                  <p>{personalInfo.address}</p>
                  <div className="flex items-center gap-x-2 flex-wrap justify-end mt-1">
                    {personalInfo.linkedin && (
                      <a href={ensureAbsoluteUrl(personalInfo.linkedin)} target="_blank" rel="noopener noreferrer" className="opacity-75 hover:opacity-100 hover:underline hover:text-indigo-600 transition-all">
                        {cleanDisplayUrl(personalInfo.linkedin)}
                      </a>
                    )}
                    {personalInfo.linkedin && personalInfo.github && <span className="opacity-50">|</span>}
                    {personalInfo.github && (
                      <a href={ensureAbsoluteUrl(personalInfo.github)} target="_blank" rel="noopener noreferrer" className="opacity-75 hover:opacity-100 hover:underline hover:text-indigo-600 transition-all">
                        {cleanDisplayUrl(personalInfo.github)}
                      </a>
                    )}
                    {(personalInfo.linkedin || personalInfo.github) && personalInfo.website && <span className="opacity-50">|</span>}
                    {personalInfo.website && (
                      <a href={ensureAbsoluteUrl(personalInfo.website)} target="_blank" rel="noopener noreferrer" className="opacity-75 hover:opacity-100 hover:underline hover:text-indigo-600 transition-all">
                        {cleanDisplayUrl(personalInfo.website)}
                      </a>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Body Sections following Section Order */}
            <div className={`mt-6 ${getLineSpacingClass(layoutSettings.lineSpacing)}`}>
              {hasObjective && (
                <div className="section-block">
                  {renderSectionHeader('Career Objective')}
                  <p className="text-slate-700 italic leading-relaxed">{personalInfo.objective}</p>
                </div>
              )}
              {layoutSettings.sectionOrder.map(sectionId => renderSection(sectionId))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
