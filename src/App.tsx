import React, { useState, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileText, Sparkles, ShieldCheck, Download, 
  Layers, ChevronLeft, Save, Trash2, 
  Settings, ZoomIn, ZoomOut, History, 
  RotateCcw, CheckCircle, Plus, Eye, Palette,
  Cloud, LogOut, ExternalLink, Loader2
} from 'lucide-react';

import { ResumeData, VersionHistoryEntry } from './types';
import { 
  googleSignIn, 
  getAccessToken, 
  uploadPDFToDrive, 
  initAuth, 
  logout 
} from './lib/drive';
import { type User } from 'firebase/auth';
import { sampleResume } from './data/sampleData';

import LandingPage from './components/LandingPage';
import Dashboard from './components/Dashboard';
import ResumeForm from './components/ResumeForm';
import ResumePreview from './components/ResumePreview';
import AIAssistant from './components/AIAssistant';
import ATSScore from './components/ATSScore';

export default function App() {
  const [currentView, setCurrentView] = useState<'landing' | 'dashboard' | 'builder'>('landing');
  const [resumes, setResumes] = useState<ResumeData[]>([]);
  const [activeResumeId, setActiveResumeId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'editor' | 'templates' | 'ats'>('editor');
  
  // Customization zoom scale state
  const [zoom, setZoom] = useState<number>(0.75);

  // Snapshot/Version History state
  const [snapshots, setSnapshots] = useState<VersionHistoryEntry[]>([]);
  const [snapshotDesc, setSnapshotDesc] = useState('');
  const [showHistoryModal, setShowHistoryModal] = useState(false);

  // PDF Download tracking logs state
  const [recentDownloads, setRecentDownloads] = useState<{ name: string; timestamp: string; template: string }[]>([]);

  // Notification Toast state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Google Drive Integration states
  const [googleUser, setGoogleUser] = useState<User | null>(null);
  const [driveToken, setDriveToken] = useState<string | null>(null);
  const [isDriveUploading, setIsDriveUploading] = useState<boolean>(false);
  const [uploadedDriveFile, setUploadedDriveFile] = useState<{ id: string; name: string; link: string } | null>(null);
  const [showDriveModal, setShowDriveModal] = useState<boolean>(false);

  // Initialize auth state listener
  useEffect(() => {
    const unsubscribe = initAuth(
      (user, token) => {
        setGoogleUser(user);
        setDriveToken(token);
      },
      () => {
        setGoogleUser(null);
        setDriveToken(null);
      }
    );
    return () => {
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  }, []);

  // Load all saved resumes & downloads on mount
  useEffect(() => {
    const savedResumes = localStorage.getItem('resuai_resumes');
    let loadedResumes: ResumeData[] = [];
    if (savedResumes) {
      try {
        loadedResumes = JSON.parse(savedResumes);
      } catch (e) {
        console.error("Failed to parse saved resumes", e);
      }
    }
    
    // Always ensure a beautiful, comprehensive demo resume is present with ID 'resume-demo'
    const hasDemo = loadedResumes.some(r => r.id === 'resume-demo');
    if (!hasDemo) {
      const demoResume: ResumeData = {
        ...sampleResume,
        id: 'resume-demo',
        name: '✨ Live Demo Resume (Perfect Page Breaks)',
        updatedAt: new Date().toISOString()
      };
      loadedResumes = [demoResume, ...loadedResumes];
      localStorage.setItem('resuai_resumes', JSON.stringify(loadedResumes));
    }
    
    setResumes(loadedResumes);
    if (loadedResumes.length > 0) {
      // If no active resume is set, or if it doesn't exist, default to the demo
      const savedActiveId = localStorage.getItem('resuai_active_resume_id');
      if (savedActiveId && loadedResumes.some(r => r.id === savedActiveId)) {
        setActiveResumeId(savedActiveId);
      } else {
        setActiveResumeId(loadedResumes[0].id);
      }
    }

    const savedDownloads = localStorage.getItem('resuai_downloads');
    if (savedDownloads) {
      try {
        setRecentDownloads(JSON.parse(savedDownloads));
      } catch (e) {
        console.error("Failed to parse saved downloads", e);
      }
    }
  }, []);

  // Persist activeResumeId changes
  useEffect(() => {
    if (activeResumeId) {
      localStorage.setItem('resuai_active_resume_id', activeResumeId);
    }
  }, [activeResumeId]);

  // Sync resumes to localStorage
  const syncResumesToLocalStorage = (updated: ResumeData[]) => {
    setResumes(updated);
    localStorage.setItem('resuai_resumes', JSON.stringify(updated));
  };

  // Toast trigger helper
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Core Actions: Create Resume
  const handleCreateResume = (useSample: boolean) => {
    const newId = 'resume-' + Date.now();
    const newResume: ResumeData = useSample 
      ? { ...sampleResume, id: newId, updatedAt: new Date().toISOString() }
      : {
          id: newId,
          name: 'My New Resume',
          updatedAt: new Date().toISOString(),
          personalInfo: {
            fullName: '',
            title: '',
            summary: '',
            objective: '',
            photoUrl: '',
            email: '',
            phone: '',
            address: '',
            website: '',
            portfolio: '',
            linkedin: '',
            github: '',
            dateOfBirth: '',
            nationality: '',
            languages: []
          },
          education: [],
          experience: [],
          projects: [],
          skills: [
            { id: 'sk-1', category: 'Programming Languages', items: [] },
            { id: 'sk-2', category: 'Frameworks & Libraries', items: [] }
          ],
          certifications: [],
          achievements: [],
          publications: [],
          patents: [],
          internships: [],
          trainings: [],
          awards: [],
          volunteer: [],
          research: [],
          references: [],
          customSections: [],
          layoutSettings: {
            themeColor: '#4f46e5',
            textColor: '#1e293b',
            fontFamily: 'Inter',
            fontSize: 'base',
            lineSpacing: 'normal',
            margin: 'normal',
            sectionOrder: ['summary', 'experience', 'education', 'projects', 'skills'],
            showPhoto: true
          }
        };

    const updated = [newResume, ...resumes];
    syncResumesToLocalStorage(updated);
    setActiveResumeId(newId);
    setCurrentView('builder');
    triggerToast("Resume Created Successfully!");
  };

  // Duplicate Resume
  const handleDuplicateResume = (id: string) => {
    const target = resumes.find(r => r.id === id);
    if (target) {
      const duplicated: ResumeData = {
        ...target,
        id: 'resume-' + Date.now(),
        name: `${target.name} (Copy)`,
        updatedAt: new Date().toISOString()
      };
      const updated = [duplicated, ...resumes];
      syncResumesToLocalStorage(updated);
      triggerToast("Resume Duplicated!");
    }
  };

  // Delete Resume
  const handleDeleteResume = (id: string) => {
    if (confirm("Are you sure you want to delete this resume?")) {
      const filtered = resumes.filter(r => r.id !== id);
      syncResumesToLocalStorage(filtered);
      triggerToast("Resume Deleted.");
    }
  };

  // Selected active resume details
  const activeResume = resumes.find(r => r.id === activeResumeId);

  // Update resume data
  const handleUpdateResume = (updatedData: ResumeData) => {
    const updated = resumes.map(r => r.id === updatedData.id ? updatedData : r);
    syncResumesToLocalStorage(updated);
  };

  // Save/Restore Snapshot Version History
  useEffect(() => {
    if (activeResumeId) {
      const savedHistory = localStorage.getItem(`resuai_history_${activeResumeId}`);
      if (savedHistory) {
        setSnapshots(JSON.parse(savedHistory));
      } else {
        setSnapshots([]);
      }
    }
  }, [activeResumeId]);

  const handleCreateSnapshot = () => {
    if (!activeResume) return;
    const desc = snapshotDesc.trim() || `Snapshot on ${new Date().toLocaleDateString()}`;
    const newSnapshot: VersionHistoryEntry = {
      id: 'snap-' + Date.now(),
      timestamp: new Date().toISOString(),
      description: desc,
      data: { ...activeResume }
    };
    const updated = [newSnapshot, ...snapshots];
    setSnapshots(updated);
    localStorage.setItem(`resuai_history_${activeResumeId}`, JSON.stringify(updated));
    setSnapshotDesc('');
    triggerToast("Version Snapshot Saved!");
  };

  const handleRestoreSnapshot = (snap: VersionHistoryEntry) => {
    if (confirm(`Restore resume to "${snap.description}"? Current changes will be overwritten.`)) {
      handleUpdateResume(snap.data);
      setShowHistoryModal(false);
      triggerToast("Resume Restored to Selected Version!");
    }
  };

  const handleDeleteSnapshot = (snapId: string) => {
    const filtered = snapshots.filter(s => s.id !== snapId);
    setSnapshots(filtered);
    localStorage.setItem(`resuai_history_${activeResumeId}`, JSON.stringify(filtered));
    triggerToast("Snapshot Deleted.");
  };

  // PDF Export Engine
  const generatePDFBlob = async (): Promise<Blob | null> => {
    if (!activeResume) return null;
    const element = document.getElementById('resume-a4-sheet');
    if (!element) {
      alert("Error finding target resume layout sheet.");
      return null;
    }

    // Helper functions for OKLCH and OKLAB color conversion
    const oklabToRgbValues = (L: number, a: number, b: number, alpha: number): string => {
      const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
      const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
      const s_ = L - 0.0894841775 * a - 1.2914855480 * b;

      const l = l_ * l_ * l_;
      const m = m_ * m_ * m_;
      const s = s_ * s_ * s_;

      let r_linear = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
      let g_linear = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
      let b_linear = -0.0041960863 * l - 0.7034186147 * m + 1.7076219004 * s;

      const f = (c: number) => {
        if (c <= 0.0031308) return 12.92 * c;
        return 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
      };

      const R = Math.max(0, Math.min(255, Math.round(f(r_linear) * 255)));
      const G = Math.max(0, Math.min(255, Math.round(f(g_linear) * 255)));
      const B = Math.max(0, Math.min(255, Math.round(f(b_linear) * 255)));

      if (alpha === 1) {
        return `rgb(${R}, ${G}, ${B})`;
      }
      return `rgba(${R}, ${G}, ${B}, ${alpha})`;
    };

    const oklchToRgb = (lStr: string, cStr: string, hStr: string, aStr?: string): string => {
      let L = lStr.endsWith('%') ? parseFloat(lStr) / 100 : parseFloat(lStr);
      let C = cStr.endsWith('%') ? parseFloat(cStr) / 100 : parseFloat(cStr);
      let H = parseFloat(hStr);
      if (hStr.endsWith('rad')) {
        H = parseFloat(hStr) * (180 / Math.PI);
      } else if (hStr.endsWith('turn')) {
        H = parseFloat(hStr) * 360;
      } else if (hStr.endsWith('deg')) {
        H = parseFloat(hStr);
      }
      
      let alpha = 1.0;
      if (aStr) {
        alpha = aStr.endsWith('%') ? parseFloat(aStr) / 100 : parseFloat(aStr);
      }

      const hRad = (H * Math.PI) / 180;
      const a = C * Math.cos(hRad);
      const b = C * Math.sin(hRad);

      return oklabToRgbValues(L, a, b, alpha);
    };

    const oklabToRgb = (lStr: string, aStr: string, bStr: string, alphaStr?: string): string => {
      let L = lStr.endsWith('%') ? parseFloat(lStr) / 100 : parseFloat(lStr);
      let a = aStr.endsWith('%') ? parseFloat(aStr) / 100 : parseFloat(aStr);
      let b = bStr.endsWith('%') ? parseFloat(bStr) / 100 : parseFloat(bStr);
      let alpha = 1.0;
      if (alphaStr) {
        alpha = alphaStr.endsWith('%') ? parseFloat(alphaStr) / 100 : parseFloat(alphaStr);
      }
      return oklabToRgbValues(L, a, b, alpha);
    };

    const replaceOklchInString = (str: string): string => {
      if (!str || typeof str !== 'string') return str;
      if (!str.includes('oklch') && !str.includes('oklab')) return str;
      
      let result = str;
      const oklchRegex = /oklch\(\s*([^,)\s/]+)[,\s]+([^,)\s/]+)[,\s]+([^,)\s/]+)(?:\s*[,\s/]\s*([^,)\s]+))?\s*\)/gi;
      result = result.replace(oklchRegex, (match, l, c, h, a) => {
        try {
          return oklchToRgb(l, c, h, a);
        } catch (e) {
          return match;
        }
      });

      const oklabRegex = /oklab\(\s*([^,)\s/]+)[,\s]+([^,)\s/]+)[,\s]+([^,)\s/]+)(?:\s*[,\s/]\s*([^,)\s]+))?\s*\)/gi;
      result = result.replace(oklabRegex, (match, l, a, b, alpha) => {
        try {
          return oklabToRgb(l, a, b, alpha);
        } catch (e) {
          return match;
        }
      });

      return result;
    };

    // Temporarily store original styles
    const originalTransform = element.style.transform;
    const originalTransformOrigin = element.style.transformOrigin;
    const originalMargin = element.style.margin;

    // Page breaking preprocessing
    const sheetRect = element.getBoundingClientRect();
    const sheetWidthUnscaled = sheetRect.width / zoom;
    const pageHeightPx = (297 / 210) * sheetWidthUnscaled;
    
    // Determine the margin padding for top/bottom bounds based on resume layoutSettings
    let pagePadding = 40; // Default for 'normal'
    if (activeResume?.layoutSettings?.margin === 'compact') {
      pagePadding = 24;
    } else if (activeResume?.layoutSettings?.margin === 'wide') {
      pagePadding = 48;
    }

    // Candidates to avoid splitting across pages
    interface CandidateInfo {
      element: HTMLElement;
      isHeader: boolean;
      headerElement?: HTMLElement;
      firstInSection?: boolean;
    }

    const candidates: CandidateInfo[] = [];

    const getContentCandidates = (sectionBlock: HTMLElement): HTMLElement[] => {
      const entryBlocks = Array.from(sectionBlock.querySelectorAll('.entry-block')) as HTMLElement[];
      if (entryBlocks.length > 0) {
        return entryBlocks;
      }
      
      const children = Array.from(sectionBlock.children) as HTMLElement[];
      if (children.length > 1) {
        const secondChild = children[1];
        if (secondChild.classList.contains('grid')) {
          return Array.from(secondChild.children) as HTMLElement[];
        }
        return [secondChild];
      }
      return [];
    };

    const sectionBlocks = Array.from(element.querySelectorAll('.section-block')) as HTMLElement[];
    sectionBlocks.forEach(section => {
      const headerEl = section.firstElementChild as HTMLElement;
      if (headerEl) {
        candidates.push({
          element: headerEl,
          isHeader: true
        });
        
        const contents = getContentCandidates(section);
        contents.forEach((content, index) => {
          if (content !== headerEl) {
            candidates.push({
              element: content,
              isHeader: false,
              headerElement: headerEl,
              firstInSection: index === 0
            });
          }
        });
      }
    });

    // Add any .entry-block that are not already matched
    const allEntryBlocks = Array.from(element.querySelectorAll('.entry-block')) as HTMLElement[];
    allEntryBlocks.forEach(entry => {
      const alreadyAdded = candidates.some(c => c.element === entry);
      if (!alreadyAdded) {
        candidates.push({
          element: entry,
          isHeader: false
        });
      }
    });

    // Sort by physical top position in the document
    candidates.sort((a, b) => {
      return a.element.getBoundingClientRect().top - b.element.getBoundingClientRect().top;
    });

    candidates.forEach((cand, index) => {
      cand.element.setAttribute('data-pdf-break-id', index.toString());
    });

    const shiftDecisions: { id: string; spacerHeight: number }[] = [];
    let accumulatedShift = 0;

    candidates.forEach((cand, index) => {
      const el = cand.element;
      const rect = el.getBoundingClientRect();
      const relTop = (rect.top - sheetRect.top) / zoom;
      const elHeight = rect.height / zoom;

      const currentTop = relTop + accumulatedShift;
      const currentBottom = currentTop + elHeight;

      const currentPage = Math.floor(currentTop / pageHeightPx);
      const bottomPaddingBoundary = (currentPage + 1) * pageHeightPx - pagePadding;

      const maxAvailableHeight = pageHeightPx - (2 * pagePadding);
      if (elHeight < maxAvailableHeight && currentBottom > bottomPaddingBoundary) {
        const nextPageContentStart = (currentPage + 1) * pageHeightPx + pagePadding;
        const spacerHeight = nextPageContentStart - currentTop;
        
        if (cand.firstInSection && cand.headerElement) {
          const headerEl = cand.headerElement;
          const headerIndex = candidates.findIndex(c => c.element === headerEl);
          if (headerIndex !== -1) {
            const headerId = headerIndex.toString();
            const headerRect = headerEl.getBoundingClientRect();
            const relTopHeader = (headerRect.top - sheetRect.top) / zoom;
            const headerShift = nextPageContentStart - (relTopHeader + accumulatedShift);
            if (headerShift > 0) {
              shiftDecisions.push({
                id: headerId,
                spacerHeight: headerShift
              });
              accumulatedShift += headerShift;
            }
          }
        } else {
          shiftDecisions.push({
            id: index.toString(),
            spacerHeight: spacerHeight
          });
          accumulatedShift += spacerHeight;
        }
      }
    });

    // Force A4 actual sizes for clean rendering
    element.style.transform = 'none';
    element.style.transformOrigin = 'initial';
    element.style.margin = '0';

    const links: { href: string; x: number; y: number; w: number; h: number }[] = [];

    try {
      const canvas = await html2canvas(element, {
        scale: 2.2, // extra high definition
        useCORS: true,
        allowTaint: true,
        logging: false,
        onclone: (clonedDoc) => {
          // Remove shadows and borders from the cloned sheet to keep the PDF print 100% clean
          const clonedSheet = clonedDoc.getElementById('resume-a4-sheet');
          if (clonedSheet) {
            clonedSheet.style.boxShadow = 'none';
            clonedSheet.style.border = 'none';
          }

          // 1. Convert all <style> blocks containing oklch
          const styleTags = clonedDoc.getElementsByTagName('style');
          for (let i = 0; i < styleTags.length; i++) {
            const style = styleTags[i];
            if (style.textContent && (style.textContent.includes('oklch') || style.textContent.includes('oklab'))) {
              style.textContent = replaceOklchInString(style.textContent);
            }
          }

          // 2. Convert all inline styles for elements
          const elements = clonedDoc.getElementsByTagName('*');
          const styleProperties = [
            'color',
            'backgroundColor',
            'borderColor',
            'borderTopColor',
            'borderRightColor',
            'borderBottomColor',
            'borderLeftColor',
            'fill',
            'stroke',
            'outlineColor'
          ];

          for (let i = 0; i < elements.length; i++) {
            const el = elements[i] as HTMLElement;
            if (!el.style) continue;
            
            // Convert inline style attribute
            if (el.style.cssText && (el.style.cssText.includes('oklch') || el.style.cssText.includes('oklab'))) {
              el.style.cssText = replaceOklchInString(el.style.cssText);
            }

            // Convert individual properties
            try {
              const compView = clonedDoc.defaultView || window;
              const computed = compView.getComputedStyle(el);
              for (const prop of styleProperties) {
                const value = computed[prop as any];
                if (value && (value.includes('oklch') || value.includes('oklab'))) {
                  const resolved = replaceOklchInString(value);
                  if (resolved !== value) {
                    el.style[prop as any] = resolved;
                  }
                }
              }
            } catch (e) {
              // Ignore errors for individual elements
            }
          }

          // 3. Inject spacers for perfect page breaks without breaking text lines
          shiftDecisions.forEach(decision => {
            const clonedEl = clonedDoc.querySelector(`[data-pdf-break-id="${decision.id}"]`);
            if (clonedEl && clonedEl.parentNode) {
              const spacer = clonedDoc.createElement('div');
              spacer.style.height = `${decision.spacerHeight}px`;
              spacer.style.width = '100%';
              spacer.style.flexShrink = '0';
              spacer.style.display = 'block';
              clonedEl.parentNode.insertBefore(spacer, clonedEl);
            }
          });

          // 4. Capture all <a> tags with their final offset positions for active hyperlinks in the PDF
          if (clonedSheet) {
            const clonedRect = clonedSheet.getBoundingClientRect();
            const pxToMm = 210 / clonedRect.width;

            const anchors = clonedSheet.getElementsByTagName('a');
            for (let i = 0; i < anchors.length; i++) {
              const a = anchors[i] as HTMLAnchorElement;
              const href = a.getAttribute('href');
              if (href) {
                const rect = a.getBoundingClientRect();
                const relLeft = rect.left - clonedRect.left;
                const relTop = rect.top - clonedRect.top;
                links.push({
                  href: href,
                  x: relLeft * pxToMm,
                  y: relTop * pxToMm,
                  w: rect.width * pxToMm,
                  h: rect.height * pxToMm
                });
              }
            }
          }
        }
      });

      // Restore original styling
      element.style.transform = originalTransform;
      element.style.transformOrigin = originalTransformOrigin;
      element.style.margin = originalMargin;

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210;
      const pageHeight = 297;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
        heightLeft -= pageHeight;
      }

      // 5. Inject links into the generated PDF pages
      links.forEach(link => {
        const pageIndex = Math.floor(link.y / pageHeight);
        const localY = link.y % pageHeight;
        const targetPageNum = pageIndex + 1;

        try {
          // Set page is 1-indexed
          pdf.setPage(targetPageNum);
          pdf.link(link.x, localY, link.w, link.h, { url: link.href });
        } catch (linkErr) {
          console.error("Failed to inject link into PDF", linkErr);
        }
      });

      return pdf.output('blob');
    } catch (err) {
      // Restore styling on error just in case
      element.style.transform = originalTransform;
      element.style.transformOrigin = originalTransformOrigin;
      element.style.margin = originalMargin;
      throw err;
    } finally {
      // Clean up temporary attributes
      candidates.forEach(cand => cand.element.removeAttribute('data-pdf-break-id'));
    }
  };

  const handleExportPDF = async () => {
    if (!activeResume) return;
    triggerToast("Compiling PDF assets, please wait...");

    try {
      const pdfBlob = await generatePDFBlob();
      if (!pdfBlob) return;

      const url = URL.createObjectURL(pdfBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${activeResume.name.toLowerCase().replace(/\s+/g, '_')}_resume.pdf`;
      link.click();
      URL.revokeObjectURL(url);

      // Log Download Activity
      const newDlLog = {
        name: activeResume.name,
        timestamp: new Date().toISOString(),
        template: activeResume.layoutSettings.fontFamily + ' Classic'
      };
      const updatedLogs = [newDlLog, ...recentDownloads].slice(0, 10);
      setRecentDownloads(updatedLogs);
      localStorage.setItem('resuai_downloads', JSON.stringify(updatedLogs));

      triggerToast("PDF Download Complete!");
    } catch (err: any) {
      console.error(err);
      alert("Error printing PDF: " + err.message);
    }
  };

  const handleSaveToDriveClick = () => {
    setUploadedDriveFile(null);
    setShowDriveModal(true);
  };

  const handleLogin = async () => {
    try {
      triggerToast("Opening secure Google Sign-in...");
      const result = await googleSignIn();
      if (result) {
        setGoogleUser(result.user);
        setDriveToken(result.accessToken);
        triggerToast("Connected to Google Drive!");
      }
    } catch (err: any) {
      console.error(err);
      alert("Failed to sign in with Google: " + err.message);
    }
  };

  const handleDisconnectDrive = async () => {
    try {
      await logout();
      setGoogleUser(null);
      setDriveToken(null);
      setUploadedDriveFile(null);
      triggerToast("Disconnected from Google Drive");
    } catch (err: any) {
      console.error(err);
    }
  };

  const handleUploadToDrive = async () => {
    if (!driveToken || !activeResume) return;
    setIsDriveUploading(true);
    triggerToast("Compiling and saving to Google Drive...");
    try {
      const pdfBlob = await generatePDFBlob();
      if (!pdfBlob) {
        throw new Error("Could not compile PDF content.");
      }
      const filename = `${activeResume.name.toLowerCase().replace(/\s+/g, '_')}_resume.pdf`;
      const result = await uploadPDFToDrive(driveToken, pdfBlob, filename);
      
      setUploadedDriveFile({
        id: result.id,
        name: result.name,
        link: result.webViewLink
      });
      triggerToast("Saved to Google Drive!");
    } catch (err: any) {
      console.error(err);
      alert("Error saving to Google Drive: " + err.message);
    } finally {
      setIsDriveUploading(false);
    }
  };

  // Style customization palettes
  const colorPalettes = [
    { name: 'Slate Gray', hex: '#0f172a' },
    { name: 'Indigo Dream', hex: '#4f46e5' },
    { name: 'Royal Emerald', hex: '#059669' },
    { name: 'Sunset Bronze', hex: '#d97706' },
    { name: 'Deep Burgundy', hex: '#881337' },
    { name: 'Cosmic Violet', hex: '#7c3aed' },
    { name: 'Oceanic Blue', hex: '#1e40af' },
    { name: 'Forest Moss', hex: '#15803d' },
    { name: 'Classic Crimson', hex: '#991b1b' }
  ];

  const templatePresets = [
    { id: 'modern', name: 'Modern Sidebar', desc: 'Minimalist double column, high visual metrics.' },
    { id: 'executive', name: 'Executive Elite', desc: 'Warm accents, editorial serif headings.' },
    { id: 'corporate', name: 'Corporate Leader', desc: 'Bold navy columns, grid-aligned structures.' },
    { id: 'harvard', name: 'Harvard standard', desc: 'Traditional black & white Ivy League layout.' },
    { id: 'google', name: 'Google Tech Review', desc: 'High density, left rules, Space Grotesk.' },
    { id: 'microsoft', name: 'Microsoft Office', desc: 'Symmetrical grids, clean Calibri sizing.' },
    { id: 'academic', name: 'Academic Curriculum', desc: 'Publication lists, standard Times headers.' },
    { id: 'creative', name: 'Creative Spotlight', desc: 'Vibrant modern accent lines & timelines.' },
    { id: 'minimal', name: 'Minimalist Chic', desc: 'Extra negative spacing, subtle grey dividers.' },
    { id: 'elegant', name: 'Elegant Heritage', desc: 'Italics, gold highlights, warm aesthetic.' }
  ];

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans select-none antialiased">
      
      {/* Toast Notifier */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div 
            initial={{ opacity: 0, y: -20, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -20, x: '-50%' }}
            className="fixed top-6 left-1/2 z-50 bg-slate-900 border border-slate-800 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-2.5 text-xs font-bold font-sans"
          >
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main View Router */}
      {currentView === 'landing' ? (
        <LandingPage onStartBuilding={() => setCurrentView('dashboard')} />
      ) : currentView === 'dashboard' ? (
        <div className="grow">
          {/* Top Nav */}
          <nav className="bg-white border-b border-slate-200">
            <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
              <div className="flex items-center gap-2 cursor-pointer" onClick={() => setCurrentView('landing')}>
                <div className="w-9 h-9 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
                  <FileText className="w-5 h-5" />
                </div>
                <span className="font-sans font-bold text-slate-900 tracking-tight">ResuAI Pro</span>
              </div>
              <p className="text-xs font-semibold text-slate-500">Recruiter Approved Platform</p>
            </div>
          </nav>

          <Dashboard 
            resumes={resumes}
            onCreateResume={handleCreateResume}
            onSelectResume={(id) => {
              setActiveResumeId(id);
              setCurrentView('builder');
            }}
            onDeleteResume={handleDeleteResume}
            onDuplicateResume={handleDuplicateResume}
            recentDownloads={recentDownloads}
          />
        </div>
      ) : (
        /* Core Builder Workspace View */
        activeResume && (
          <div className="flex flex-col h-screen overflow-hidden bg-slate-50">
            {/* Top Workspace Header */}
            <header className="bg-white border-b border-slate-200 h-14 flex items-center justify-between px-6 shrink-0 relative z-10">
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setCurrentView('dashboard')}
                  className="p-1.5 hover:bg-slate-50 border border-slate-200 text-slate-600 hover:text-slate-800 rounded-lg transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-2">
                  <input 
                    type="text"
                    value={activeResume.name}
                    onChange={(e) => handleUpdateResume({ ...activeResume, name: e.target.value })}
                    className="font-sans font-extrabold text-sm text-slate-900 bg-transparent hover:bg-slate-50 focus:bg-slate-50 border border-transparent hover:border-slate-200 focus:border-slate-350 px-2.5 py-1 rounded-md outline-none"
                  />
                </div>
              </div>

              {/* Workspace Navigation tab selectors */}
              <div className="hidden sm:flex items-center gap-1 bg-slate-100 p-1 rounded-lg text-xs font-bold text-slate-500">
                <button 
                  onClick={() => setActiveTab('editor')}
                  className={`px-4 py-1.5 rounded-md cursor-pointer transition-colors ${activeTab === 'editor' ? 'bg-white text-slate-900 shadow-xs' : 'hover:text-slate-950'}`}
                >
                  Edit Sections
                </button>
                <button 
                  onClick={() => setActiveTab('templates')}
                  className={`px-4 py-1.5 rounded-md cursor-pointer transition-colors ${activeTab === 'templates' ? 'bg-white text-slate-900 shadow-xs' : 'hover:text-slate-950'}`}
                >
                  Templates
                </button>
                <button 
                  onClick={() => setActiveTab('ats')}
                  className={`px-4 py-1.5 rounded-md cursor-pointer transition-colors ${activeTab === 'ats' ? 'bg-white text-slate-900 shadow-xs' : 'hover:text-slate-950'}`}
                >
                  ATS Auditor
                </button>
              </div>

              {/* Action Toolbar */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowHistoryModal(true)}
                  title="Version History"
                  className="p-2 hover:bg-slate-100 text-slate-600 hover:text-slate-800 rounded-lg border border-slate-200 cursor-pointer"
                >
                  <History className="w-4 h-4" />
                </button>
                <button 
                  onClick={handleExportPDF}
                  id="pdf-download-btn"
                  className="flex items-center gap-1.5 px-4.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer transition-colors"
                >
                  <Download className="w-3.5 h-3.5" /> Download PDF
                </button>
                <button 
                  onClick={handleSaveToDriveClick}
                  id="google-drive-btn"
                  className="flex items-center gap-1.5 px-4.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer transition-colors"
                >
                  <Cloud className="w-3.5 h-3.5" /> Save to Drive
                </button>
              </div>
            </header>

            {/* Mobile Navigation row */}
            <div className="sm:hidden flex items-center justify-around bg-white border-b border-slate-200 text-xs font-bold text-slate-500 py-2">
              <button 
                onClick={() => setActiveTab('editor')}
                className={`pb-1 border-b-2 px-3 ${activeTab === 'editor' ? 'border-indigo-600 text-slate-900' : 'border-transparent'}`}
              >
                Form
              </button>
              <button 
                onClick={() => setActiveTab('templates')}
                className={`pb-1 border-b-2 px-3 ${activeTab === 'templates' ? 'border-indigo-600 text-slate-900' : 'border-transparent'}`}
              >
                Templates
              </button>
              <button 
                onClick={() => setActiveTab('ats')}
                className={`pb-1 border-b-2 px-3 ${activeTab === 'ats' ? 'border-indigo-600 text-slate-900' : 'border-transparent'}`}
              >
                ATS Scan
              </button>
            </div>

            {/* Tri-Pane Workspace Panel */}
            <div className="grow flex overflow-hidden">
              
              {/* Left Pane: Config / Input Tab */}
              <div className="w-full lg:w-[420px] shrink-0 border-r border-slate-200 bg-white p-5 flex flex-col h-full relative z-10 overflow-hidden">
                {activeTab === 'editor' && (
                  <ResumeForm 
                    resumeData={activeResume}
                    onChange={handleUpdateResume}
                    onRunAIOptimization={async (section, prompt) => {
                      // Call chat assistant on behalf of user
                      triggerToast("AI is writing details...");
                      try {
                        const response = await fetch('/api/gemini/chat', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ message: prompt, resumeData: activeResume })
                        });
                        if (response.ok) {
                          const data = await response.json();
                          if (data.updatedResumeData) {
                            handleUpdateResume(data.updatedResumeData);
                            triggerToast("Details updated by AI!");
                          }
                        }
                      } catch (err) {
                        alert("Optimization failed.");
                      }
                    }}
                  />
                )}

                {activeTab === 'templates' && (
                  <div className="h-full overflow-y-auto space-y-6 pr-1 scrollbar-thin">
                    <div className="space-y-1">
                      <h3 className="font-sans font-bold text-sm text-slate-900">Premium ATS Templates</h3>
                      <p className="text-xs text-slate-500 leading-normal">Select a design. Structure automatically matches Harvard & recruiter guidelines.</p>
                    </div>

                    <div className="grid grid-cols-1 gap-3.5">
                      {templatePresets.map((tmpl) => (
                        <button
                          key={tmpl.id}
                          onClick={() => {
                            handleUpdateResume({
                              ...activeResume,
                              layoutSettings: {
                                ...activeResume.layoutSettings,
                                fontFamily: tmpl.id === 'harvard' ? 'Times New Roman' : 
                                            tmpl.id === 'google' ? 'Space Grotesk' : 
                                            tmpl.id === 'elegant' ? 'Playfair Display' : 'Inter'
                              }
                            });
                            // Store selected template locally
                            localStorage.setItem(`resuai_template_${activeResumeId}`, tmpl.id);
                            triggerToast(`Applied ${tmpl.name} preset!`);
                          }}
                          className={`p-4 text-left border rounded-xl cursor-pointer transition-all ${
                            (localStorage.getItem(`resuai_template_${activeResumeId}`) === tmpl.id || (tmpl.id === 'modern' && !localStorage.getItem(`resuai_template_${activeResumeId}`)))
                            ? 'bg-indigo-50/50 border-indigo-400 ring-1 ring-indigo-400/50' 
                            : 'bg-slate-50/50 border-slate-200 hover:bg-slate-50 hover:border-slate-300'
                          }`}
                        >
                          <span className="font-bold text-xs text-slate-900 block">{tmpl.name}</span>
                          <span className="text-[10.5px] text-slate-500 block mt-1 leading-relaxed">{tmpl.desc}</span>
                        </button>
                      ))}
                    </div>

                    {/* Palette controls */}
                    <div className="border-t border-slate-100 pt-5 space-y-4">
                      <h4 className="font-sans font-bold text-xs text-slate-900 flex items-center gap-1">
                        <Palette className="w-4 h-4 text-slate-500" /> Color Accent Palette
                      </h4>
                      <div className="grid grid-cols-5 gap-2">
                        {colorPalettes.map((p) => (
                          <button
                            key={p.hex}
                            onClick={() => handleUpdateResume({
                              ...activeResume,
                              layoutSettings: { ...activeResume.layoutSettings, themeColor: p.hex }
                            })}
                            className="aspect-square rounded-lg border border-slate-350 shrink-0 relative flex items-center justify-center cursor-pointer transition-transform hover:scale-110"
                            style={{ backgroundColor: p.hex }}
                            title={p.name}
                          >
                            {activeResume.layoutSettings.themeColor === p.hex && (
                              <div className="w-2.5 h-2.5 bg-white rounded-full"></div>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Typo, margins sliders */}
                    <div className="border-t border-slate-100 pt-5 space-y-5">
                      <h4 className="font-sans font-bold text-xs text-slate-900 flex items-center gap-1.5">
                        <Settings className="w-4 h-4 text-slate-500" /> Page Configuration Metrics
                      </h4>
                      
                      <div className="space-y-3">
                        <div className="flex justify-between items-center text-xs font-semibold">
                          <span className="text-slate-500">Font Size</span>
                          <div className="flex gap-1.5">
                            {(['sm', 'base', 'lg'] as const).map(s => (
                              <button
                                key={s}
                                onClick={() => handleUpdateResume({
                                  ...activeResume,
                                  layoutSettings: { ...activeResume.layoutSettings, fontSize: s }
                                })}
                                className={`px-2.5 py-1 bg-slate-100 hover:bg-slate-200 rounded text-[10px] uppercase font-bold text-slate-600 ${activeResume.layoutSettings.fontSize === s ? 'bg-indigo-600 hover:bg-indigo-700 text-white' : ''}`}
                              >
                                {s}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="flex justify-between items-center text-xs font-semibold">
                          <span className="text-slate-500">Line Spacing</span>
                          <div className="flex gap-1.5">
                            {(['snug', 'normal', 'relaxed'] as const).map(s => (
                              <button
                                key={s}
                                onClick={() => handleUpdateResume({
                                  ...activeResume,
                                  layoutSettings: { ...activeResume.layoutSettings, lineSpacing: s }
                                })}
                                className={`px-2.5 py-1 bg-slate-100 hover:bg-slate-200 rounded text-[10px] uppercase font-bold text-slate-600 ${activeResume.layoutSettings.lineSpacing === s ? 'bg-indigo-600 hover:bg-indigo-700 text-white' : ''}`}
                              >
                                {s}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="flex justify-between items-center text-xs font-semibold">
                          <span className="text-slate-500">Margin Padding</span>
                          <div className="flex gap-1.5">
                            {(['compact', 'normal', 'wide'] as const).map(s => (
                              <button
                                key={s}
                                onClick={() => handleUpdateResume({
                                  ...activeResume,
                                  layoutSettings: { ...activeResume.layoutSettings, margin: s }
                                })}
                                className={`px-2.5 py-1 bg-slate-100 hover:bg-slate-200 rounded text-[10px] uppercase font-bold text-slate-600 ${activeResume.layoutSettings.margin === s ? 'bg-indigo-600 hover:bg-indigo-700 text-white' : ''}`}
                              >
                                {s}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'ats' && (
                  <ATSScore 
                    resumeData={activeResume}
                    onUpdateResume={handleUpdateResume}
                    onAddHistoryLog={(desc) => triggerToast(desc)}
                  />
                )}
              </div>

              {/* Middle Pane: Zoomable A4 live sheet canvas */}
              <div className="grow bg-slate-100 flex flex-col items-center p-6 overflow-y-auto h-full scrollbar-thin relative select-text">
                
                {/* Zoom widget */}
                <div className="absolute top-4 left-6 z-20 flex items-center gap-1.5 bg-white border border-slate-200 px-3 py-1.5 rounded-lg shadow-sm font-semibold text-xs text-slate-600 select-none">
                  <button 
                    onClick={() => setZoom(Math.max(0.5, zoom - 0.05))}
                    className="p-1 hover:bg-slate-50 rounded"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <span>{Math.round(zoom * 100)}%</span>
                  <button 
                    onClick={() => setZoom(Math.min(1.2, zoom + 0.05))}
                    className="p-1 hover:bg-slate-50 rounded"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Simulated Sheet margin wrapper */}
                <div 
                  className="w-full flex justify-center py-10"
                >
                  <div 
                    style={{ 
                      width: `${210 * zoom}mm`, 
                      minHeight: `${297 * zoom}mm`, 
                      position: 'relative',
                    }}
                  >
                    <ResumePreview 
                      resumeData={activeResume}
                      selectedTemplate={localStorage.getItem(`resuai_template_${activeResumeId}`) || 'modern'}
                      zoom={zoom}
                    />
                  </div>
                </div>
              </div>

              {/* Right Pane: Drawer assistant */}
              <div className="hidden xl:block w-[350px] bg-slate-900 shrink-0 h-full">
                <AIAssistant 
                  resumeData={activeResume}
                  onUpdateResume={handleUpdateResume}
                  onAddHistoryLog={(desc) => triggerToast(desc)}
                />
              </div>

            </div>

            {/* Version Snapshot Dialog Modal */}
            {showHistoryModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs select-none">
                <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
                  <h3 className="font-sans font-bold text-xl text-slate-950 mb-1 flex items-center gap-2">
                    <History className="w-5 h-5 text-indigo-600" /> Save & Restore Versions
                  </h3>
                  <p className="text-xs text-slate-500 mb-6">Create manual snapshot backups or roll back your document history easily.</p>

                  <div className="space-y-4">
                    {/* Create snapshot block */}
                    <div className="space-y-2">
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Snapshot Name / Label</label>
                      <div className="flex gap-2">
                        <input 
                          type="text" 
                          placeholder="e.g. Before McKinsey edits"
                          value={snapshotDesc}
                          onChange={(e) => setSnapshotDesc(e.target.value)}
                          className="grow px-3 py-2 bg-slate-50 border border-slate-200 focus:bg-white focus:border-indigo-500 rounded-lg text-xs outline-none"
                        />
                        <button
                          onClick={handleCreateSnapshot}
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg cursor-pointer transition-colors"
                        >
                          Save Snapshot
                        </button>
                      </div>
                    </div>

                    {/* Snapshots list */}
                    <div className="border-t border-slate-100 pt-4 space-y-2.5">
                      <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Saved Versions ({snapshots.length})</span>
                      
                      {snapshots.length === 0 ? (
                        <p className="text-xs text-slate-500 italic py-2">No custom snapshots recorded yet.</p>
                      ) : (
                        <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                          {snapshots.map((snap) => (
                            <div key={snap.id} className="flex items-center justify-between gap-3 p-2.5 bg-slate-50 border border-slate-100 rounded-lg">
                              <div>
                                <p className="text-xs font-bold text-slate-800 leading-tight">{snap.description}</p>
                                <span className="text-[10px] text-slate-400 block mt-0.5">{new Date(snap.timestamp).toLocaleDateString()} {new Date(snap.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                              </div>
                              <div className="flex gap-1 shrink-0">
                                <button
                                  onClick={() => handleRestoreSnapshot(snap)}
                                  className="p-1.5 hover:bg-indigo-100 text-indigo-700 rounded-md text-xs font-semibold"
                                  title="Restore Version"
                                >
                                  <RotateCcw className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleDeleteSnapshot(snap.id)}
                                  className="p-1.5 hover:bg-red-50 text-red-500 rounded-md text-xs"
                                  title="Delete Version"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <button 
                    onClick={() => setShowHistoryModal(false)}
                    className="mt-6 w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-800 font-semibold text-sm rounded-xl cursor-pointer transition-colors"
                  >
                    Close Panel
                  </button>
                </div>
              </div>
            )}

            {showDriveModal && (
              <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
                <div className="bg-white rounded-3xl shadow-xl w-full max-w-md overflow-hidden border border-slate-100 flex flex-col">
                  {/* Header */}
                  <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 bg-emerald-50 rounded-lg">
                        <Cloud className="w-5 h-5 text-emerald-600" />
                      </div>
                      <h3 className="font-bold text-slate-900">Google Drive Export</h3>
                    </div>
                    <button 
                      onClick={() => setShowDriveModal(false)}
                      className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
                    >
                      <Plus className="w-5 h-5 rotate-45" />
                    </button>
                  </div>

                  {/* Body */}
                  <div className="p-6 grow flex flex-col justify-center">
                    {!driveToken || !googleUser ? (
                      <div className="text-center space-y-5 py-4">
                        <div className="w-16 h-16 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-center mx-auto shadow-sm">
                          <Cloud className="w-8 h-8 text-slate-400" />
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-800 text-base">Connect your Google Drive</h4>
                          <p className="text-xs text-slate-500 mt-2 max-w-sm mx-auto leading-relaxed">
                            Sign in securely with your Google account to save your generated resume PDF directly to Google Drive.
                          </p>
                        </div>

                        {/* Sign in button following guidelines */}
                        <div className="flex justify-center pt-2">
                          <button
                            onClick={handleLogin}
                            className="flex items-center justify-center gap-3 px-5 py-2.5 border border-slate-300 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer bg-white text-slate-700 font-semibold text-xs shadow-sm mx-auto"
                          >
                            <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-4 h-4">
                              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                              <path fill="none" d="M0 0h48v48H0z"></path>
                            </svg>
                            <span>Sign in with Google</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        {/* Connected User Profile card */}
                        <div className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-100 rounded-2xl">
                          <div className="flex items-center gap-3 border-none">
                            {googleUser.photoURL ? (
                              <img src={googleUser.photoURL} alt="Profile" className="w-10 h-10 rounded-full border border-slate-200" referrerPolicy="no-referrer" />
                            ) : (
                              <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-sm">
                                {googleUser.displayName ? googleUser.displayName[0] : googleUser.email ? googleUser.email[0] : 'U'}
                              </div>
                            )}
                            <div>
                              <p className="text-xs font-bold text-slate-800 leading-none">{googleUser.displayName || 'Google Account'}</p>
                              <p className="text-[10px] text-slate-500 mt-1">{googleUser.email}</p>
                            </div>
                          </div>
                          <button 
                            onClick={handleDisconnectDrive}
                            className="flex items-center gap-1 py-1.5 px-3 hover:bg-red-50 text-red-500 rounded-xl text-[10px] font-bold cursor-pointer transition-colors border border-transparent hover:border-red-100"
                          >
                            <LogOut className="w-3 h-3" /> Sign Out
                          </button>
                        </div>

                        {!uploadedDriveFile ? (
                          <div className="space-y-4">
                            <div className="text-center p-3 border border-dashed border-slate-200 rounded-2xl bg-white">
                              <p className="text-xs font-semibold text-slate-700">Target File Name:</p>
                              <p className="text-xs text-slate-500 font-mono mt-1 break-all bg-slate-50 px-2 py-1 rounded border border-slate-100">
                                {activeResume ? `${activeResume.name.toLowerCase().replace(/\s+/g, '_')}_resume.pdf` : ''}
                              </p>
                            </div>

                            <button
                              onClick={handleUploadToDrive}
                              disabled={isDriveUploading}
                              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-bold text-sm rounded-xl cursor-pointer shadow-md transition-colors flex items-center justify-center gap-2"
                            >
                              {isDriveUploading ? (
                                <>
                                  <Loader2 className="w-4 h-4 animate-spin" /> Saving to Drive...
                                </>
                              ) : (
                                <>
                                  <Cloud className="w-4 h-4" /> Save Now
                                </>
                              )}
                            </button>
                          </div>
                        ) : (
                          <div className="text-center space-y-5 bg-emerald-50/50 border border-emerald-100 p-6 rounded-2xl">
                            <div className="w-12 h-12 bg-emerald-500 rounded-full flex items-center justify-center mx-auto shadow-md">
                              <CheckCircle className="w-6 h-6 text-white" />
                            </div>
                            <div>
                              <h4 className="font-bold text-emerald-900 text-base">Saved Successfully!</h4>
                              <p className="text-xs text-emerald-700 mt-1.5 leading-relaxed">
                                Your resume was exported as PDF and saved to your Google Drive folder.
                              </p>
                            </div>

                            <div className="flex gap-2 pt-1">
                              <a
                                href={uploadedDriveFile.link}
                                target="_blank"
                                rel="noreferrer"
                                className="grow flex items-center justify-center gap-1.5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm transition-colors cursor-pointer"
                              >
                                <ExternalLink className="w-3.5 h-3.5" /> Open in Google Drive
                              </a>
                              <button
                                onClick={() => {
                                  setUploadedDriveFile(null);
                                  setShowDriveModal(false);
                                }}
                                className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-colors cursor-pointer"
                              >
                                Done
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

          </div>
        )
      )}
    </div>
  );
}
