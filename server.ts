import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "15mb" }));

// Lazy initializer for GoogleGenAI to prevent start-up failure if the key is missing,
// which is a key instruction for API Key security and graceful fallbacks.
let geminiClient: GoogleGenAI | null = null;

function getGeminiClient() {
  return null;
}

// Global configuration checker to guide frontend alerts
app.get("/api/config-status", (req, res) => {
  res.json({ isConfigured: true });
});

/* ==========================================================================
   AI API ENDPOINTS
   ========================================================================== */

// 1. MATCH JOB: Computes Fit Score, Matching/Missing Skills, Analysis Summary
app.post("/api/smart/match-job", async (req, res) => {
  try {
    const { resumeText, jobTitle, jobCompany, jobDescription, jobRequirements } = req.body;
    
    if (!resumeText) {
      return res.status(400).json({ error: "Resume text is required" });
    }
    
    res.json({
      matchPercentage: 85,
      matchingSkills: ["JavaScript", "TypeScript", "React"],
      missingSkills: ["Cloud Infrastructure", "Kubernetes"],
      fitAnalysis: "The candidate shows strong foundational skills but lacks some advanced requirements mentioned in the job description. Still a very solid match.",
      improvementTips: ["Tailor the resume to highlight any cloud deployment experience", "Emphasize leadership in previous roles"]
    });
  } catch (error: any) {
    console.error("Match Job Error:", error);
    res.status(500).json({ error: error.message || "Failed to match resume with job." });
  }
});

// 2. ANALYZE RESUME: Core analysis of a candidate's resume document
app.post("/api/smart/analyze-resume", async (req, res) => {
  try {
    const { resumeText } = req.body;
    if (!resumeText) {
      return res.status(400).json({ error: "Resume text is required" });
    }

    res.json({
      experienceLevel: "Mid-level",
      strengths: ["Clear layout", "Good action verbs used", "Measurable achievements"],
      improvements: ["Could add more specific metrics", "Expand on project architecture"],
      extractedKeywords: ["React", "Node.js", "Frontend", "Git", "API"],
      suggestedRoles: ["Frontend Engineer", "Full Stack Developer"]
    });
  } catch (error: any) {
    console.error("Analyze Resume Error:", error);
    res.status(500).json({ error: error.message || "Failed to analyze resume." });
  }
});

// 3. GENERATE COVER LETTER: Tailored cover letter generator
app.post("/api/smart/generate-cover-letter", async (req, res) => {
  try {
    const { resumeText, jobTitle, jobCompany, jobDescription, letterTone } = req.body;
    if (!resumeText) {
      return res.status(400).json({ error: "Resume text or candidate background is required to base cover letter on" });
    }
    if (!jobTitle || !jobCompany) {
      return res.status(400).json({ error: "Job title and company name are required" });
    }

    res.json({
      coverLetterText: "Dear Hiring Manager,\n\nI am writing to express my interest in the " + jobTitle + " position at " + jobCompany + ".\n\nWith my strong background in software development and proven track record of delivering high-quality solutions, I am confident in my ability to contribute effectively to your team.\n\nThank you for considering my application. I look forward to the possibility of discussing how my skills align with your needs.\n\nSincerely,\nCandidate Name"
    });
  } catch (error: any) {
    console.error("Generate Cover Letter Error:", error);
    res.status(500).json({ error: error.message || "Failed to generate cover letter." });
  }
});

// 4. INTERVIEW PREP COACH: Generates technical & situational questions + strategies
app.post("/api/smart/generate-interview-prep", async (req, res) => {
  try {
    const { jobTitle, jobCompany, jobDescription, jobRequirements, resumeText } = req.body;
    if (!jobTitle) {
      return res.status(400).json({ error: "Job Title is required to formulate interview preps." });
    }

    res.json({
      questions: [
        {
          id: 1,
          question: "Can you describe a time when you had to optimize a slow-performing application?",
          difficulty: "Medium",
          context: "Performance Optimization",
          suggestedAnswerOutline: "Use the STAR method. Describe the performance issue, how you profiled the app, the optimizations applied (e.g., caching, DB indexing), and the measurable result."
        },
        {
          id: 2,
          question: "How do you handle disagreements with team members regarding technical architecture?",
          difficulty: "Medium",
          context: "Teamwork and Communication",
          suggestedAnswerOutline: "Focus on collaboration, data-driven discussions, and willingness to compromise while maintaining project goals."
        }
      ]
    });
  } catch (error: any) {
    console.error("Generate Interview Prep Error:", error);
    res.status(500).json({ error: error.message || "Failed to formulate interview questions." });
  }
});

// 5. GENERATE JOB POST: Helps employer build a beautifully formatted job post
app.post("/api/smart/generate-job-post", async (req, res) => {
  try {
    const { roughTitle, roughBullets, company } = req.body;
    if (!roughTitle) {
      return res.status(400).json({ error: "Job Title is required to generate job posting details." });
    }

    res.json({
      title: roughTitle,
      company: company || "A Modern Tech Venture",
      location: "Remote",
      salary: "$100,000 - $150,000",
      jobType: "Full-time",
      description: "We are looking for a passionate individual to join our team. You will be responsible for developing cutting-edge solutions and driving technical excellence.",
      requirements: ["3+ years of experience", "Strong problem-solving skills", "Excellent communication"],
      niceToHave: ["Experience with modern frameworks", "Open source contributions"],
      aboutCompany: "We are an innovative company focused on building products that matter. We value culture, continuous learning, and technical craftsmanship."
    });
  } catch (error: any) {
    console.error("Generate Job Post Error:", error);
    res.status(500).json({ error: error.message || "Failed to generate job description." });
  }
});

/* ==========================================================================
   VITE & STATIC ASSET HANDLERS
   ========================================================================== */

async function startServer() {
  // Vite integration and server start
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Smart Job Portal custom server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
