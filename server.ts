import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Set up high limits for base64 photo uploads inside resume data
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  // Helper function to safely get Gemini instance
  function getGeminiAI() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY environment variable is required but missing.');
    }
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }

  // API Route: AI Chat and Instant Resume Updates
  app.post('/api/gemini/chat', async (req, res) => {
    try {
      const { message, resumeData, history = [] } = req.body;
      const ai = getGeminiAI();

      // We will ask Gemini to reply to the user and optionally supply changes to the resume
      const systemInstruction = `You are an expert HR Recruiter, Resume Consultant, and career assistant.
You are helping a user refine their resume.
You have access to the user's current resume data in JSON format: ${JSON.stringify(resumeData)}.
Your task is to:
1. Converse naturally, professionally, and helpfully with the user.
2. If the user asks to modify their resume (e.g., "rewrite my summary professionally", "add a new project about React", "optimize my skills for a cloud engineer", "write my career objective"), you MUST perform that change inside the JSON and return the FULL or PARTIAL updated resume data in the designated 'updatedResumeData' field of your JSON response.
3. Keep the changes realistic, highly professional, ATS-friendly, and maintain the existing structure.
4. If they just ask general questions, leave 'updatedResumeData' as null.

You MUST respond strictly in valid JSON format matching this schema:
{
  "reply": "Your conversational message to the user explaining what you did or answering their question. Use elegant markdown for formatting.",
  "updatedResumeData": null or the complete updated resume JSON object.
}`;

      const contents = [
        ...history.map((h: any) => ({
          role: h.role === 'user' ? 'user' : 'model',
          parts: [{ text: h.content }]
        })),
        { role: 'user', parts: [{ text: message }] }
      ];

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: { type: Type.STRING, description: 'Direct answer or response to the user' },
              updatedResumeData: { type: Type.OBJECT, description: 'The complete updated resume data structure, or null if no edits were made' }
            },
            required: ['reply']
          }
        }
      });

      const resultText = response.text || '{}';
      const parsed = JSON.parse(resultText);
      return res.json(parsed);
    } catch (error: any) {
      console.error('Chat error:', error);
      return res.status(500).json({ error: error.message || 'Error occurred during AI processing.' });
    }
  });

  // API Route: One-Click Improve Resume
  app.post('/api/gemini/one-click-improve', async (req, res) => {
    try {
      const { resumeData } = req.body;
      const ai = getGeminiAI();

      const systemInstruction = `You are an elite ATS resume optimizer.
Your objective is to review the incoming resume data and improve it automatically in one click.
You must:
1. Standardize and elevate the grammar, spelling, and vocabulary across all text fields (summary, objective, descriptions).
2. Rewrite work experience highlights and project bullet points using strong action verbs (e.g., 'Spearheaded', 'Engineered', 'Overhauled', 'Architected') and metrics where appropriate.
3. Suggest 3-5 high-value ATS industry keywords for their specific role and append them into the technical skills section if appropriate.
4. Keep the output data strictly matching the original JSON schema structure. Do not invent fields. Do not lose existing entries.

Return ONLY a valid JSON object with:
{
  "improvedResumeData": the complete improved resume JSON,
  "summaryOfImprovements": "A markdown list of high-level improvements and vocabulary enhancements you made."
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: `Please improve this resume: ${JSON.stringify(resumeData)}`,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              improvedResumeData: { type: Type.OBJECT },
              summaryOfImprovements: { type: Type.STRING }
            },
            required: ['improvedResumeData', 'summaryOfImprovements']
          }
        }
      });

      const parsed = JSON.parse(response.text || '{}');
      return res.json(parsed);
    } catch (error: any) {
      console.error('One-Click Improve error:', error);
      return res.status(500).json({ error: error.message || 'Error improving resume.' });
    }
  });

  // API Route: ATS Analyzer
  app.post('/api/gemini/analyze-ats', async (req, res) => {
    try {
      const { resumeData } = req.body;
      const ai = getGeminiAI();

      const systemInstruction = `You are a state-of-the-art ATS (Applicant Tracking System) parser and evaluator.
Analyze the user's resume data and produce an executive review report.
You must calculate:
1. score: A realistic rating from 0 to 100 based on completeness, keyword rich density, grammar quality, and alignment with industry standards.
2. missingKeywords: Top 5-8 highly sought-after keywords/phrases based on their role title that are missing from their current skills/descriptions.
3. weakSections: Sections that lack details, results, or punchy bullet points, with suggestions to fix.
4. formattingProblems: Any structural issues (e.g., "no portfolio link", "phone format missing", "work experience needs bullet highlights", "too many soft skills, needs hard skills categories").
5. grammarIssues: Spelling mistakes or passive sentence flags.
6. overallFeedback: A motivating 3-sentence summary of recommendations.

You MUST respond strictly in valid JSON matching this schema:
{
  "score": number,
  "missingKeywords": ["string"],
  "weakSections": [{"section": "string", "reason": "string", "suggestion": "string"}],
  "formattingProblems": ["string"],
  "grammarIssues": ["string"],
  "overallFeedback": "string"
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: `Analyze this resume for ATS score: ${JSON.stringify(resumeData)}`,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              score: { type: Type.INTEGER },
              missingKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
              weakSections: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    section: { type: Type.STRING },
                    reason: { type: Type.STRING },
                    suggestion: { type: Type.STRING }
                  },
                  required: ['section', 'reason', 'suggestion']
                }
              },
              formattingProblems: { type: Type.ARRAY, items: { type: Type.STRING } },
              grammarIssues: { type: Type.ARRAY, items: { type: Type.STRING } },
              overallFeedback: { type: Type.STRING }
            },
            required: ['score', 'missingKeywords', 'weakSections', 'formattingProblems', 'grammarIssues', 'overallFeedback']
          }
        }
      });

      const parsed = JSON.parse(response.text || '{}');
      return res.json(parsed);
    } catch (error: any) {
      console.error('ATS analysis error:', error);
      return res.status(500).json({ error: error.message || 'Error during ATS evaluation.' });
    }
  });

  // API Route: Optimize Resume for Selected Job Role
  app.post('/api/gemini/optimize-role', async (req, res) => {
    try {
      const { resumeData, jobDescription } = req.body;
      const ai = getGeminiAI();

      const systemInstruction = `You are a career consultant specializing in custom-tailoring resumes for target job descriptions.
Take the current resume data and rewrite or adapt sections (summary, objective, skills, experience highlights) to match the requirements of the following Job Description:
---
${jobDescription}
---

Ensure:
1. Key technologies, soft skills, and certifications mentioned in the job description are emphasized.
2. Maintain all authentic names, dates, schools, and company names.
3. Re-work experience bullet points to focus on transferrable skills matching the job description.
4. Output must match the original resume JSON schema.

Return strictly valid JSON matching this schema:
{
  "optimizedResumeData": the complete tailored resume JSON,
  "matchingReport": "A detailed explanation of which keywords were matched, what was rewritten, and how to prepare for this specific job."
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: `Optimize this resume: ${JSON.stringify(resumeData)}`,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              optimizedResumeData: { type: Type.OBJECT },
              matchingReport: { type: Type.STRING }
            },
            required: ['optimizedResumeData', 'matchingReport']
          }
        }
      });

      const parsed = JSON.parse(response.text || '{}');
      return res.json(parsed);
    } catch (error: any) {
      console.error('Optimize role error:', error);
      return res.status(500).json({ error: error.message || 'Error tailoring resume.' });
    }
  });

  // API Route: Generate Tailored Cover Letter
  app.post('/api/gemini/generate-cover-letter', async (req, res) => {
    try {
      const { resumeData, jobDescription = "" } = req.body;
      const ai = getGeminiAI();

      const systemInstruction = `You are a professional copywriter.
Write a highly persuasive, customized, and executive Cover Letter based on the user's resume data and the optional target Job Description:
---
${jobDescription}
---

The cover letter must:
1. Follow standard professional formatting (Date, Recruiter Name/Title, Company Name, Salutation, Introduction, 3 Core Body Paragraphs linking their experience to the role, call-to-action, sign-off).
2. Avoid generic phrases; mention specific projects, metrics, or technologies from their resume.
3. Be fully polished, ready to copy-paste.

Return strictly in JSON:
{
  "coverLetter": "The complete cover letter formatted in elegant Markdown."
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: `Generate a cover letter for: ${JSON.stringify(resumeData.personalInfo)}`,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              coverLetter: { type: Type.STRING }
            },
            required: ['coverLetter']
          }
        }
      });

      const parsed = JSON.parse(response.text || '{}');
      return res.json(parsed);
    } catch (error: any) {
      console.error('Cover letter error:', error);
      return res.status(500).json({ error: error.message || 'Error generating cover letter.' });
    }
  });

  // API Route: Generate Interview Questions
  app.post('/api/gemini/generate-interview-prep', async (req, res) => {
    try {
      const { resumeData } = req.body;
      const ai = getGeminiAI();

      const systemInstruction = `You are an elite interviewer from a fortune-500 tech firm.
Review the user's resume and generate 5-7 customized, tough technical and situational behavioral interview questions they are highly likely to face.
For each question, provide:
1. The question text.
2. The competency being tested (e.g. Leadership, Vector Search, Frontend latency optimization).
3. A detailed 'Model Answer outline' using the STAR method (Situation, Task, Action, Result).

Return strictly in JSON matching:
{
  "questions": [
    {
      "question": "string",
      "competency": "string",
      "modelAnswer": "string"
    }
  ]
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: `Analyze this resume for interview preparation: ${JSON.stringify(resumeData)}`,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING },
                    competency: { type: Type.STRING },
                    modelAnswer: { type: Type.STRING }
                  },
                  required: ['question', 'competency', 'modelAnswer']
                }
              }
            },
            required: ['questions']
          }
        }
      });

      const parsed = JSON.parse(response.text || '{}');
      return res.json(parsed);
    } catch (error: any) {
      console.error('Interview prep error:', error);
      return res.status(500).json({ error: error.message || 'Error generating interview prep questions.' });
    }
  });

  // API Route: Translate Resume
  app.post('/api/gemini/translate', async (req, res) => {
    try {
      const { resumeData, targetLanguage } = req.body;
      const ai = getGeminiAI();

      const systemInstruction = `You are a professional translator and resume internationalization expert.
Translate the text fields of the resume data (including summary, objective, titles, descriptions, education degrees, highlights, custom sections) into ${targetLanguage}.
Do NOT translate proper nouns (e.g., Stanford University, UC Berkeley, Intel, Google Cloud Platform, Amazon Web Services) or industry-standard technical terms (e.g., React, TypeScript, Python, LLM, GPU, CI/CD, Restful API, Docker, AWS).
Maintain the exact structure and return the full translated resume.

Return strictly in JSON matching the exact original structure:
{
  "translatedResumeData": the complete translated resume JSON object
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: `Translate this resume into ${targetLanguage}: ${JSON.stringify(resumeData)}`,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              translatedResumeData: { type: Type.OBJECT }
            },
            required: ['translatedResumeData']
          }
        }
      });

      const parsed = JSON.parse(response.text || '{}');
      return res.json(parsed);
    } catch (error: any) {
      console.error('Translation error:', error);
      return res.status(500).json({ error: error.message || 'Error translating resume.' });
    }
  });

  // Vite Integration for dev vs prod environments
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
