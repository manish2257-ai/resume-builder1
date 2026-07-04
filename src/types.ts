export interface LanguageProficiency {
  language: string;
  proficiency: 'Native' | 'Fluent' | 'Professional' | 'Conversational' | 'Elementary' | '';
}

export interface PersonalInfo {
  fullName: string;
  title: string;
  summary: string;
  objective: string;
  photoUrl: string;
  email: string;
  phone: string;
  address: string;
  website: string;
  portfolio: string;
  linkedin: string;
  github: string;
  dateOfBirth: string;
  nationality: string;
  languages: LanguageProficiency[];
}

export interface EducationEntry {
  id: string;
  school: string;
  degree: string;
  fieldOfStudy: string;
  startDate: string;
  endDate: string;
  grade: string;
  description: string;
  current: boolean;
}

export interface ExperienceEntry {
  id: string;
  company: string;
  position: string;
  location: string;
  startDate: string;
  endDate: string;
  description: string;
  current: boolean;
  highlights: string[];
}

export interface ProjectEntry {
  id: string;
  name: string;
  description: string;
  role: string;
  technologies: string[];
  url: string;
  highlights: string[];
}

export interface SkillCategory {
  id: string;
  category: string; // e.g. "Programming Languages", "Soft Skills"
  items: string[];
}

export interface CertificationEntry {
  id: string;
  name: string;
  issuer: string;
  date: string;
  url: string;
  description: string;
}

export interface AchievementEntry {
  id: string;
  title: string;
  date: string;
  description: string;
}

export interface PublicationEntry {
  id: string;
  title: string;
  publisher: string;
  date: string;
  url: string;
  description: string;
}

export interface PatentEntry {
  id: string;
  title: string;
  office: string;
  number: string;
  date: string;
  url: string;
  description: string;
}

export interface InternshipEntry {
  id: string;
  company: string;
  role: string;
  location: string;
  startDate: string;
  endDate: string;
  description: string;
  current: boolean;
  highlights: string[];
}

export interface TrainingEntry {
  id: string;
  title: string;
  institution: string;
  date: string;
  description: string;
}

export interface AwardEntry {
  id: string;
  title: string;
  issuer: string;
  date: string;
  description: string;
}

export interface VolunteerEntry {
  id: string;
  organization: string;
  role: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
  highlights: string[];
}

export interface ResearchEntry {
  id: string;
  title: string;
  institution: string;
  role: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
  highlights: string[];
}

export interface ReferenceEntry {
  id: string;
  name: string;
  title: string;
  company: string;
  email: string;
  phone: string;
  relation: string;
}

export interface CustomSectionItem {
  id: string;
  title: string;
  subtitle: string;
  date: string;
  description: string;
}

export interface CustomSection {
  id: string;
  title: string;
  items: CustomSectionItem[];
}

export interface LayoutSettings {
  themeColor: string; // Hex color code
  textColor: string; // Hex or tailwind class
  fontFamily: 'Inter' | 'Space Grotesk' | 'Playfair Display' | 'JetBrains Mono' | 'Outfit' | 'Times New Roman' | 'Calibri';
  fontSize: 'sm' | 'base' | 'lg';
  lineSpacing: 'snug' | 'normal' | 'relaxed';
  margin: 'compact' | 'normal' | 'wide';
  sectionOrder: string[]; // List of section IDs to support drag-and-drop ordering
  showPhoto: boolean;
}

export interface ResumeData {
  id: string;
  name: string; // Resume internal name (e.g., "Software Engineer 2026")
  updatedAt: string;
  personalInfo: PersonalInfo;
  education: EducationEntry[];
  experience: ExperienceEntry[];
  projects: ProjectEntry[];
  skills: SkillCategory[];
  certifications: CertificationEntry[];
  extraSkills?: string[];
  achievements: AchievementEntry[];
  publications: PublicationEntry[];
  patents: PatentEntry[];
  internships: InternshipEntry[];
  trainings: TrainingEntry[];
  awards: AwardEntry[];
  volunteer?: VolunteerEntry[];
  research?: ResearchEntry[];
  references: ReferenceEntry[];
  customSections: CustomSection[];
  layoutSettings: LayoutSettings;
}

export interface ATSAnalysis {
  score: number; // 0 - 100
  missingKeywords: string[];
  weakSections: { section: string; reason: string; suggestion: string }[];
  formattingProblems: string[];
  grammarIssues: string[];
  overallFeedback: string;
}

export interface VersionHistoryEntry {
  id: string;
  timestamp: string;
  description: string;
  data: ResumeData;
}
