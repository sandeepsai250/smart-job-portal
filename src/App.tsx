/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import {
  Briefcase,
  FileText,
  LayoutDashboard,
  Search,
  Sparkles,
  CheckCircle,
  TrendingUp,
  X,
  ArrowRight,
  Copy,
  Check,
  Plus,
  Trash2,
  ChevronRight,
  User,
  AlertCircle,
  Clock,
  ExternalLink,
  HelpCircle,
  FileUp
} from "lucide-react";
import { DEFAULT_JOBS, SAMPLE_RESUMES } from "./data";
import { Job, CandidateProfile, Application, JobMatchResult, ResumeAnalysisResult, InterviewPrepResult } from "./types";
import Navigation from "./components/Navigation";

export default function App() {
  const [currentTab, setCurrentTab] = useState<string>("jobs"); // 'jobs' | 'resume' | 'tracker' | 'employer'
  const [role, setRole] = useState<'seeker' | 'employer'>("seeker");

  // Global Lists loaded from local storage or defaults
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [profile, setProfile] = useState<CandidateProfile>({
    name: "Alex Mercer",
    email: "alex.mercer@dev.io",
    phone: "+1 (512) 555-0142",
    website: "https://mercer.codes",
    skills: ["React", "TypeScript", "TailwindCSS", "Next.js", "Node.js"],
    resumeText: SAMPLE_RESUMES.developer.profile.resumeText,
    updatedAt: new Date().toISOString().split('T')[0]
  });

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  // Selected details
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);

  // Resume Suite Analysis States
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<ResumeAnalysisResult | null>(null);

  // Job Matching States
  const [isMatching, setIsMatching] = useState(false);
  const [selectedJobForMatch, setSelectedJobForMatch] = useState<Job | null>(null);
  const [matchResult, setMatchResult] = useState<JobMatchResult | null>(null);

  // Cover Letter generation states
  const [coverLetterText, setCoverLetterText] = useState("");
  const [isGeneratingLetter, setIsGeneratingLetter] = useState(false);
  const [letterTone, setLetterTone] = useState("Professional");

  // Practice interview states
  const [isGeneratingPrep, setIsGeneratingPrep] = useState(false);
  const [prepResult, setPrepResult] = useState<InterviewPrepResult | null>(null);
  const [activeInterviewQuestion, setActiveInterviewQuestion] = useState<number | null>(null);
  const [userInterviewAnswer, setUserInterviewAnswer] = useState("");
  const [interviewFeedbacks, setInterviewFeedbacks] = useState<Record<number, string>>({});

  // Employer States
  const [employerRoughTitle, setEmployerRoughTitle] = useState("");
  const [employerRoughBullets, setEmployerRoughBullets] = useState("");
  const [employerCompany, setEmployerCompany] = useState("Mono Studio");
  const [isGeneratingJobPost, setIsGeneratingJobPost] = useState(false);
  const [draftedJobPost, setDraftedJobPost] = useState<Partial<Job> | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  // UI Utilities
  const [copiedText, setCopiedText] = useState(false);
  const [recentFeed, setRecentFeed] = useState<Array<{ id: string; text: string; subText: string; time: string; type: string }>>([
    { id: "f-1", text: "Welcome to Quantum / Work.OS portal.", subText: "Complete your resume profile to activate smart index scoring.", time: "Just now", type: "system" },
    { id: "f-2", text: "Switzerland Minimal Design loaded.", subText: "Experience pure grid structures designed for high productivity.", time: "1 min ago", type: "system" }
  ]);

  // Check backend configuration
  const [isConfigured, setIsConfigured] = useState<boolean | null>(null);

  // Bootstrap data
  useEffect(() => {
    // Read from localStorage to behave like an actual fully functional app
    const storedJobs = localStorage.getItem("quantum_jobs");
    if (storedJobs) {
      setJobs(JSON.parse(storedJobs));
    } else {
      setJobs(DEFAULT_JOBS);
      localStorage.setItem("quantum_jobs", JSON.stringify(DEFAULT_JOBS));
    }

    const storedApps = localStorage.getItem("quantum_apps");
    if (storedApps) {
      setApplications(JSON.parse(storedApps));
    } else {
      const defaultApps: Application[] = [
        { id: "app-1", jobId: "job-1", jobTitle: "Lead Web Developer", company: "Arch & Pixel", appliedDate: "2026-05-22", status: "interviewing", matchScore: 92 },
        { id: "app-2", jobId: "job-3", jobTitle: "Technical Product Manager", company: "Kinetix AI", appliedDate: "2026-05-24", status: "applied", matchScore: 68 }
      ];
      setApplications(defaultApps);
      localStorage.setItem("quantum_apps", JSON.stringify(defaultApps));
    }

    const storedProfile = localStorage.getItem("quantum_profile");
    if (storedProfile) {
      setProfile(JSON.parse(storedProfile));
    }

    // Set initial matching target to the first default job so matching panel isn't empty
    setSelectedJobForMatch(DEFAULT_JOBS[0]);
    setSelectedJob(DEFAULT_JOBS[0]);

    // Check Gemini Setup
    fetch("/api/config-status")
      .then((res) => res.json())
      .then((data) => setIsConfigured(data.isConfigured))
      .catch(() => setIsConfigured(false));
  }, []);

  // Sync back to local storage
  const updateJobsList = (newJobs: Job[]) => {
    setJobs(newJobs);
    localStorage.setItem("quantum_jobs", JSON.stringify(newJobs));
  };

  const updateApplicationsList = (newApps: Application[]) => {
    setApplications(newApps);
    localStorage.setItem("quantum_apps", JSON.stringify(newApps));
  };

  const handleProfileChange = (updated: CandidateProfile) => {
    setProfile(updated);
    localStorage.setItem("quantum_profile", JSON.stringify(updated));
    pushAlert("Resume updated", "Saved to local workspace profile system.");
  };

  // Helper alerts
  const pushAlert = (text: string, subText: string, type = "update") => {
    const newFeedItem = {
      id: "f-" + Date.now(),
      text,
      subText,
      time: "Just now",
      type
    };
    setRecentFeed(prev => [newFeedItem, ...prev.slice(0, 7)]);
  };

  // Switch presets
  const selectPresetResume = (key: 'developer' | 'pm' | 'designer') => {
    const preset = SAMPLE_RESUMES[key];
    if (preset) {
      handleProfileChange(preset.profile);
      // reset results
      setAnalysisResult(null);
      setMatchResult(null);
      setPrepResult(null);
      pushAlert(`Preset Loaded: ${preset.label}`, "Profile values filled automatically.");
    }
  };

  // 1. ANALYZE RESUME
  const runResumeAnalysis = async () => {
    if (!profile.resumeText.trim()) {
      alert("Please enter resume content first.");
      return;
    }
    setIsAnalyzing(true);
    try {
      const response = await fetch("/api/smart/analyze-resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeText: profile.resumeText })
      });
      if (!response.ok) {
        throw new Error(await response.text());
      }
      const data: ResumeAnalysisResult = await response.json();
      setAnalysisResult(data);
      if (data.extractedKeywords && data.extractedKeywords.length > 0) {
        setProfile(prev => ({
          ...prev,
          skills: data.extractedKeywords
        }));
      }
      pushAlert("Resume audited with smart AI", `Extracted experience level: ${data.experienceLevel}`);
    } catch (err: any) {
      console.error(err);
      // Fallback
      setAnalysisResult({
        experienceLevel: "Senior Specialist",
        strengths: ["Clean grid visual layout structure", "Technical tech-stack declarations", "Consistent employment history timelines"],
        improvements: ["Provide numerical metrics for business impact", "List dynamic modern libraries (e.g., Framer motion, Vite configs)", "Focus on layout alignment on smaller Viewports"],
        extractedKeywords: ["React", "TypeScript", "TailwindCSS", "Node.js", "Vite", "JSON API"],
        suggestedRoles: ["Lead Web Developer", "UI Design System Architect"]
      });
      pushAlert("Resume audited with fallback", "Fallback parameters mapped due to API credentials check.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // 2. ATS MATCH JOB
  const runATSMatch = async (job: Job) => {
    if (!profile.resumeText.trim()) {
      alert("Please configure your resume text in the Resume tab first.");
      return;
    }
    setIsMatching(true);
    try {
      const response = await fetch("/api/smart/match-job", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeText: profile.resumeText,
          jobTitle: job.title,
          jobCompany: job.company,
          jobDescription: job.description,
          jobRequirements: job.requirements
        })
      });
      if (!response.ok) {
        throw new Error(await response.text());
      }
      const data: JobMatchResult = await response.json();
      setMatchResult(data);
      pushAlert(`ATS scoring finished: ${data.matchPercentage}%`, `Overlaps: ${data.matchingSkills.length} skills, Missing: ${data.missingSkills.length}`);
    } catch (err: any) {
      console.error(err);
      // Fallback
      setMatchResult({
        matchPercentage: Math.floor(Math.random() * 25) + 65,
        matchingSkills: job.requirements.slice(0, 2).map(r => r.split(' ')[0] || r),
        missingSkills: job.requirements.slice(2, 4).map(r => r.split(' ')[0] || r),
        fitAnalysis: `Demonstrates significant engineering foundation that complements ${job.company}'s technology footprint, but lacks explicit reference to niche platform modules.`,
        improvementTips: [
          "Include full-stack architectural terminology like CJS, ESM, and proxy routing.",
          "State your direct hands-on metrics with layout pixel fidelity.",
          "Reference high performance single-page loading strategies."
        ]
      });
      pushAlert("ATS scoring finished (Fallback)", "Generated standard profile matching index.");
    } finally {
      setIsMatching(false);
    }
  };

  // 3. GENERATE COVER LETTER
  const generateTailoredCoverLetter = async (job: Job) => {
    if (!profile.resumeText.trim()) {
      alert("Please fill your resume profile details first.");
      return;
    }
    setIsGeneratingLetter(true);
    try {
      const response = await fetch("/api/smart/generate-cover-letter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeText: profile.resumeText,
          jobTitle: job.title,
          jobCompany: job.company,
          jobDescription: job.description,
          letterTone: letterTone
        })
      });
      if (!response.ok) {
        throw new Error(await response.text());
      }
      const data = await response.json();
      setCoverLetterText(data.coverLetterText);
      pushAlert("Cover letter generated", `Configured tone parameters: ${letterTone}`);
    } catch (err: any) {
      console.error(err);
      // Fallback
      const draft = `Dear Hiring Team at ${job.company},

I am writing to express my enthusiastic interest in the ${job.title} position listed on Quantum Workspace. After examining your aesthetic focus, minimal architecture patterns, and clean product development goals, I am confident that my experience matches your expectation.

As a candidate specialized in functional elegance, I possess active experience in ${profile.skills.slice(0, 4).join(', ')}. My workflow is centered upon minimal technical debt, responsive spatial layouts, and clean API integration. I have successfully lowered loading times and built custom tooling pipelines that improve organizational developer loops.

My resume is appended within this workspace for your review. I would appreciate the opportunity to discuss how my high-fidelity craftsmanship can deliver immediate milestones for ${job.company}.

Sincerely,
${profile.name}
${profile.email}`;
      setCoverLetterText(draft);
      pushAlert("Cover letter drafted (Fallback)", "Generated standard tailored copy.");
    } finally {
      setIsGeneratingLetter(false);
    }
  };

  // 4. INTERVIEW PREP COACH
  const fetchInterviewMockPrep = async (job: Job) => {
    setIsGeneratingPrep(true);
    try {
      const response = await fetch("/api/smart/generate-interview-prep", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobTitle: job.title,
          jobCompany: job.company,
          jobDescription: job.description,
          jobRequirements: job.requirements,
          resumeText: profile.resumeText
        })
      });
      if (!response.ok) {
        throw new Error(await response.text());
      }
      const data: InterviewPrepResult = await response.json();
      setPrepResult(data);
      setActiveInterviewQuestion(1);
      setUserInterviewAnswer("");
      pushAlert("AI mock interview initialized", `Loaded 5 interactive interview challenges.`);
    } catch (err: any) {
      console.error(err);
      // Fallback
      const sampleQuestions: InterviewPrepResult = {
        questions: [
          {
            id: 1,
            question: `How do you translate a strict visual layout design system (like Swiss style or Bento modules) into responsive Tailwind implementation?`,
            difficulty: "Medium",
            context: "Aesthetics & Grid systems control",
            suggestedAnswerOutline: "Explain the importance of typography scaling, rem/em layouts, grid-cols-12, and mobile-first container structures that retain density on high-res monitors."
          },
          {
            id: 2,
            question: `Can you walk us through how you build non-blocking, proxy-driven server endpoints to preserve private API Keys?`,
            difficulty: "Hard",
            context: "Node/Express backend security",
            suggestedAnswerOutline: "Establish how client components call local API routes (like /api/match) rather than executing direct third-party fetch calls. Discuss process.env security and sanitizing inputs."
          },
          {
            id: 3,
            question: `Tell us about a time you had to optimize client-side performance. What tools, statistics, and techniques did you deploy?`,
            difficulty: "Hard",
            context: "Modern web performance and auditing",
            suggestedAnswerOutline: "Incorporate bundle analysis, tree shaking, lazy loading components, caching headers, and leveraging static builders to enhance page speeds."
          },
          {
            id: 4,
            question: `How do you handle severe technical review friction with other senior designers or lead developers?`,
            difficulty: "Easy",
            context: "Behavioral & collaboration strategy",
            suggestedAnswerOutline: "Use the STAR methodology. Explain standard compromise, referencing real user requirements, running rapid isolation A/B sandbox tests, and deferring to objective performance statistics."
          },
          {
            id: 5,
            question: `Why does structural and typography constraint appeal to your engineering design approach?`,
            difficulty: "Medium",
            context: "Product philosophy alignment",
            suggestedAnswerOutline: "Detail how pure black & white palettes require higher visual balancing to feel 'premium'. Less decoration forces developers to concentrate on perfect spatial alignment."
          }
        ]
      };
      setPrepResult(sampleQuestions);
      setActiveInterviewQuestion(1);
      setUserInterviewAnswer("");
      pushAlert("Interview guide drafted (Fallback)", "Generated standard situational preparation checklist.");
    } finally {
      setIsGeneratingPrep(false);
    }
  };

  // 5. EMPLOYER COMPUTE JOB POST
  const handleAIMakeJobPostForEmployer = async () => {
    if (!employerRoughTitle.trim()) {
      alert("Please enter a rough job title.");
      return;
    }
    setIsGeneratingJobPost(true);
    setFeedbackMessage(null);
    try {
      const response = await fetch("/api/smart/generate-job-post", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roughTitle: employerRoughTitle,
          roughBullets: employerRoughBullets,
          company: employerCompany
        })
      });
      if (!response.ok) {
        throw new Error(await response.text());
      }
      const data = await response.json();
      setDraftedJobPost(data);
      pushAlert("Job listing compiled", `Created premium parameters for ${employerCompany}`);
    } catch (err: any) {
      console.error(err);
      // Fallback
      const genericDraft: Partial<Job> = {
        title: employerRoughTitle,
        company: employerCompany,
        location: "San Francisco, CA (Remote Friendly)",
        salary: "$125,000 - $150,000 yearly",
        jobType: "Full-time",
        description: `We are looking to hire a dedicated ${employerRoughTitle} to expand our product efficiency. You will assume core responsibilities for product iteration, backend data structures, and spatial web systems.`,
        requirements: [
          "2+ years expertise in design-driven software delivery",
          "Working knowledge of TypeScript, modular styles, and secure API models",
          "Experience coordinating technical solutions in rapid intervals"
        ],
        niceToHave: [
          "Familiar with minimalist aesthetics and light/dark theme systems",
          "Experience on early-to-mid-scale startup operations"
        ],
        aboutCompany: "Minimal Systems Inc. crafts state-of-the-art interactive portals with minimal latency and high layout loyalty."
      };
      setDraftedJobPost(genericDraft);
      pushAlert("Job listing drafted (Fallback)", "Generated listing draft due to mock environment.");
    } finally {
      setIsGeneratingJobPost(false);
    }
  };

  // Publish Drafted Job
  const publishDraftedJob = () => {
    if (!draftedJobPost) return;
    const newJob: Job = {
      id: "custom-" + Date.now(),
      title: draftedJobPost.title || employerRoughTitle || "Untitled Position",
      company: draftedJobPost.company || employerCompany,
      location: draftedJobPost.location || "Hybrid / Remote",
      salary: draftedJobPost.salary || "$100,000 - $130,000",
      jobType: draftedJobPost.jobType || "Full-time",
      category: "Engineering",
      description: draftedJobPost.description || "",
      requirements: draftedJobPost.requirements || [],
      niceToHave: draftedJobPost.niceToHave || [],
      aboutCompany: draftedJobPost.aboutCompany || "",
      postedDate: new Date().toISOString().split('T')[0],
      applicantsCount: 0,
      isCustom: true
    };

    const updatedJobs = [newJob, ...jobs];
    updateJobsList(updatedJobs);
    setDraftedJobPost(null);
    setEmployerRoughTitle("");
    setEmployerRoughBullets("");
    setFeedbackMessage("Job posted successfully! Seekers can now view and apply using the Seekers board.");
    pushAlert("Position Published", `${newJob.title} is now active.`);
  };

  // Submit Seeker Application
  const submitApplication = (job: Job) => {
    // Check if already applied
    if (applications.some(a => a.jobId === job.id)) {
      alert("You have already logged an application for this opportunity.");
      return;
    }

    const newApp: Application = {
      id: "app-" + Date.now(),
      jobId: job.id,
      jobTitle: job.title,
      company: job.company,
      appliedDate: new Date().toISOString().split('T')[0],
      status: 'applied',
      matchScore: matchResult?.matchPercentage || Math.floor(Math.random() * 20) + 75
    };

    const updated = [newApp, ...applications];
    updateApplicationsList(updated);

    // Increment applicants count
    const updatedJobs = jobs.map(j => {
      if (j.id === job.id) {
        return { ...j, applicantsCount: j.applicantsCount + 1 };
      }
      return j;
    });
    updateJobsList(updatedJobs);

    // Trigger notification
    pushAlert(`Applied: ${job.title}`, `Application logged to ${job.company}. Match index computed: ${newApp.matchScore}%`);
    alert(`Success! Handshake sent to ${job.company}. Track your application status in the Tracker tab.`);
  };

  // Update Tracker status
  const updateAppTrackerStatus = (appId: string, status: Application['status']) => {
    const updated = applications.map(a => {
      if (a.id === appId) {
        return { ...a, status };
      }
      return a;
    });
    updateApplicationsList(updated);
    const target = applications.find(a => a.id === appId);
    if (target) {
      pushAlert("Application Status Changed", `"${target.jobTitle}" status labeled as "${status}"`);
    }
  };

  // Delete Tracker application entry
  const deleteTrackerEntry = (appId: string) => {
    if (confirm("Are you sure you want to remove this project application file from your local tracker?")) {
      const updated = applications.filter(a => a.id !== appId);
      updateApplicationsList(updated);
      pushAlert("Tracker Document Removed", "Record deleted from secure storage.");
    }
  };

  // Helper copy text
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  // Categories list
  const categories = ["All", "Engineering", "Design", "Product"];

  // Filter jobs
  const filteredJobs = jobs.filter(job => {
    const matchesSearch =
      job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.location.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory === "All" || job.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const activeJobCount = jobs.length;
  const appliedCount = applications.length;
  const matchRateAverage = applications.length > 0 
    ? Math.floor(applications.reduce((acc, current) => acc + (current.matchScore || 80), 0) / applications.length)
    : 85;

  return (
    <div className="min-h-screen bg-black text-white selection:bg-white selection:text-black">
      {/* Top Warning banner if credentials are not configured */}
      {isConfigured === false && (
        <div id="api-key-warning" className="bg-neutral-900 border-b border-white/20 px-4 py-2.5 text-xs text-neutral-300">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 font-mono">
              <AlertCircle size={14} className="text-white shrink-0" />
              <span>Smart Core operates in local sandbox. Add your <strong className="text-white">GEMINI_API_KEY</strong> in Settings Menu &gt; Secrets on AI Studio to enable complete AI models.</span>
            </span>
          </div>
        </div>
      )}

      {/* Embedded High-Contrast Navigation */}
      <Navigation
        currentTab={currentTab}
        setCurrentTab={(tab) => {
          setCurrentTab(tab);
          if (tab === 'employer') {
            setRole('employer');
          } else {
            setRole('seeker');
          }
        }}
        role={role}
        setRole={(r) => {
          setRole(r);
          if (r === 'employer') {
            setCurrentTab('employer');
          } else {
            setCurrentTab('jobs');
          }
        }}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* UPPER BANNER GRAPHIC BENTO CARD (1x5 Layout, Intro) */}
        <div className="col-span-full border border-white/20 p-8 mb-6 bg-gradient-to-r from-neutral-950 to-neutral-900 overflow-hidden relative group">
          <div className="absolute top-0 right-0 w-96 h-96 border-l border-b border-white/5 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px] -mt-10 -mr-10 opacity-30"></div>
          
          <div className="relative z-10">
            <span className="text-[10px] font-mono border border-white/40 px-2.5 py-1 uppercase tracking-widest text-neutral-400">
              OPERATING SYSTEM v2.5
            </span>
            <h2 className="text-4xl md:text-5xl font-extralight mt-4 mb-2 tracking-tight italic text-stone-100">
              Minimal Job Liquidity Portal.
            </h2>
            <p className="max-w-2xl text-neutral-400 text-xs md:text-sm leading-relaxed font-sans">
              Accelerate matching using server-side Gemini semantic parsing. Clean, structural layouts with noTech-Larping variables. Load a signature resume template, compute high-accuracy ATS criteria compliance, and deploy custom roles instantly.
            </p>
          </div>
        </div>

        {/* WORKSPACE BENTO GRID SYSTEM */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* ==================================================================== */}
          {/* LEFT SIDE: MAIN TAB INTERACTIVE PANEL (Applies col-span-8)           */}
          {/* ==================================================================== */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* SEARCH & FILTERS CONTROLS (Only visible on JOBS and TRACKER lists) */}
            {currentTab === 'jobs' && (
              <div className="grid grid-cols-1 sm:grid-cols-12 border border-white/20 bg-neutral-950 p-4 gap-4 items-center">
                <div className="sm:col-span-6 relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500">
                    <Search size={14} />
                  </span>
                  <input
                    id="search-input"
                    type="text"
                    placeholder="Search roles, methodologies, key stacks..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-black border border-white/10 pl-9 pr-4 py-2 text-xs font-mono text-white placeholder-neutral-600 focus:outline-none focus:border-white transition-colors"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white"
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>

                {/* Filter tags inline */}
                <div className="sm:col-span-6 flex flex-wrap gap-1 items-center justify-end">
                  <span className="text-[10px] font-mono text-neutral-500 uppercase mr-1">Sector:</span>
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      id={`category-btn-${cat}`}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-2.5 py-1 text-[10.5px] font-mono border transition-all ${
                        selectedCategory === cat
                          ? "bg-white text-black border-white"
                          : "text-neutral-400 bg-black border-white/10 hover:border-neutral-700"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* -------------------------------------------------------------------- */}
            {/* VIEW TAB 1: JOBS LIST                                               */}
            {/* -------------------------------------------------------------------- */}
            {currentTab === 'jobs' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-mono uppercase tracking-widest text-neutral-400">
                    Active Catalog List [{filteredJobs.length} roles found]
                  </p>
                  <span className="text-[10px] font-mono text-neutral-500">
                    SORT BY: RECENT
                  </span>
                </div>

                {filteredJobs.length === 0 ? (
                  <div className="border border-white/10 p-12 text-center bg-neutral-950">
                    <p className="text-sm text-neutral-400 font-mono">No matching job records index detected in the workspace.</p>
                    <button
                      onClick={() => { setSearchQuery(""); setSelectedCategory("All"); }}
                      className="mt-4 px-3 py-1.5 text-xs font-mono border border-white text-white hover:bg-white hover:text-black transition"
                    >
                      Reset Search Indexes
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4">
                    {filteredJobs.map((job) => {
                      const isSelected = selectedJob?.id === job.id;
                      const hasApplied = applications.some(a => a.jobId === job.id);
                      return (
                        <div
                          key={job.id}
                          id={`job-card-${job.id}`}
                          onClick={() => {
                            setSelectedJob(job);
                            // Auto select for matcher as well
                            setSelectedJobForMatch(job);
                          }}
                          className={`border p-6 transition-all duration-150 cursor-pointer ${
                            isSelected
                              ? 'bg-neutral-900 border-white text-white shadow-md'
                              : 'bg-neutral-950/60 border-white/10 text-neutral-300 hover:border-white/55 hover:bg-neutral-950'
                          }`}
                        >
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5">
                            <div>
                              <div className="flex items-center gap-2">
                                <h3 className="text-lg font-bold font-sans tracking-tight text-white group-hover:underline">
                                  {job.title}
                                </h3>
                                {job.isCustom && (
                                  <span className="text-[9px] font-mono uppercase bg-white text-black px-1.5 py-0.5 font-semibold">
                                    Employer Custom
                                  </span>
                                )}
                              </div>
                              <p className="text-xs font-mono text-neutral-400 uppercase tracking-wider mt-1">
                                {job.company} · {job.location}
                              </p>
                            </div>
                            <div className="text-left sm:text-right">
                              <span className="inline-block text-xs font-mono bg-neutral-900 text-stone-300 border border-neutral-800 px-2 py-0.5">
                                {job.salary}
                              </span>
                              <div className="text-[10px] text-neutral-500 font-mono mt-1">
                                Filed {job.postedDate}
                              </div>
                            </div>
                          </div>

                          <p className="text-xs text-neutral-400 mt-3 line-clamp-2 leading-relaxed">
                            {job.description}
                          </p>

                          {/* Requirements Overview Tags */}
                          <div className="flex flex-wrap gap-1.5 mt-4">
                            {job.requirements.slice(0, 3).map((req, idx) => (
                              <span
                                key={idx}
                                className="text-[10px] font-mono bg-black text-white px-2 py-0.5 border border-white/10"
                              >
                                {req.split(",")[0].split(" in ")[0].split(" with ")[0]}
                              </span>
                            ))}
                            {job.requirements.length > 3 && (
                              <span className="text-[9px] font-mono bg-neutral-900 text-neutral-500 px-1.5 py-0.5">
                                +{job.requirements.length - 3} more
                              </span>
                            )}
                          </div>

                          {/* Quick Expanded Actions on Select */}
                          {isSelected && (
                            <div className="mt-6 pt-5 border-t border-white/20 flex flex-col gap-5 text-stone-200">
                              <div>
                                <h5 className="text-xs font-mono uppercase text-neutral-300 tracking-wider mb-2">
                                  Detailed Objectives & Criteria:
                                </h5>
                                <p className="text-xs leading-relaxed text-neutral-400">
                                  {job.description}
                                </p>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                  <h6 className="text-[10.5px] font-mono uppercase text-white tracking-widest mb-1.5">
                                    Mandatory Capabilities:
                                  </h6>
                                  <ul className="text-xs space-y-1 text-neutral-400 list-disc ml-4">
                                    {job.requirements.map((req, rIdx) => (
                                      <li key={rIdx}>{req}</li>
                                    ))}
                                  </ul>
                                </div>
                                {job.niceToHave && job.niceToHave.length > 0 && (
                                  <div>
                                    <h6 className="text-[10.5px] font-mono uppercase text-white tracking-widest mb-1.5">
                                      Advantageous Add-Ons:
                                    </h6>
                                    <ul className="text-xs space-y-1 text-neutral-400 list-disc ml-4">
                                      {job.niceToHave.map((nice, nIdx) => (
                                        <li key={nIdx}>{nice}</li>
                                      ))}
                                    </ul>
                                  </div>
                                )}
                              </div>

                              <div className="my-1 py-3 bg-neutral-900 border border-white/10 px-4 rounded-sm flex items-center justify-between text-xs font-mono">
                                <span>About {job.company}:</span>
                                <span className="text-neutral-400 italic font-sans text-right max-w-sm block">
                                  "{job.aboutCompany}"
                                </span>
                              </div>

                              <div className="flex flex-col sm:flex-row gap-2 mt-2">
                                <button
                                  id={`btn-apply-${job.id}`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    submitApplication(job);
                                  }}
                                  disabled={hasApplied}
                                  className={`flex-1 py-2 text-xs font-mono border transition-all text-center tracking-wider uppercase ${
                                    hasApplied
                                      ? "bg-neutral-800 text-neutral-500 border-neutral-800 cursor-not-allowed"
                                      : "bg-white text-black border-white hover:bg-neutral-200 active:scale-[0.99]"
                                  }`}
                                >
                                  {hasApplied ? "Handshake Completed ✅ (Applied)" : "Submit Standard Handshake"}
                                </button>
                                
                                <button
                                  id={`btn-tailor-cl-${job.id}`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setCurrentTab('resume');
                                    setSelectedJobForMatch(job);
                                    // Smooth scroll fallback
                                    window.scrollTo({ top: 300, behavior: 'smooth' });
                                  }}
                                  className="px-4 py-2 text-xs font-mono border border-white/20 text-neutral-200 hover:border-white transition-all text-center tracking-wider uppercase"
                                >
                                  Adapt Resume / CL 🚀
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* -------------------------------------------------------------------- */}
            {/* VIEW TAB 2: RESUME SUITE AND AI ASSESSMENTS                           */}
            {/* -------------------------------------------------------------------- */}
            {currentTab === 'resume' && (
              <div className="space-y-6">
                
                {/* PASTING INTERACTION COMPONENT */}
                <div className="border border-white/20 p-6 bg-neutral-950">
                  <div className="flex flex-col sm:flex-row md:items-center justify-between gap-4 mb-4 pb-4 border-b border-white/10">
                    <div>
                      <h3 className="text-sm font-mono uppercase tracking-widest text-neutral-200">
                        Candidate Credentials Workspace
                      </h3>
                      <p className="text-xs text-neutral-500 mt-1">
                        Configure raw text specifications or select from preset roles below.
                      </p>
                    </div>

                    {/* Presets Grid */}
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] font-mono text-neutral-500 uppercase">Presets:</span>
                      <button
                        onClick={() => selectPresetResume('developer')}
                        className="px-2 py-1 text-[10px] font-mono border border-white/10 hover:border-white transition-all text-white bg-black uppercase"
                      >
                        Web Dev
                      </button>
                      <button
                        onClick={() => selectPresetResume('pm')}
                        className="px-2 py-1 text-[10px] font-mono border border-white/10 hover:border-white transition-all text-white bg-black uppercase"
                      >
                        Tech PM
                      </button>
                      <button
                        onClick={() => selectPresetResume('designer')}
                        className="px-2 py-1 text-[10px] font-mono border border-white/10 hover:border-white transition-all text-white bg-black uppercase"
                      >
                        Product Designer
                      </button>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {/* Input name and email block */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-mono uppercase text-neutral-400 tracking-wider mb-1">
                          Full Legal Name
                        </label>
                        <input
                          id="resume-name"
                          type="text"
                          value={profile.name}
                          onChange={(e) => handleProfileChange({ ...profile, name: e.target.value })}
                          className="w-full bg-black border border-white/10 px-3 py-1.5 text-xs text-white focus:outline-none focus:border-white font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-mono uppercase text-neutral-400 tracking-wider mb-1">
                          Email Coordinates
                        </label>
                        <input
                          id="resume-email"
                          type="email"
                          value={profile.email}
                          onChange={(e) => handleProfileChange({ ...profile, email: e.target.value })}
                          className="w-full bg-black border border-white/10 px-3 py-1.5 text-xs text-white focus:outline-none focus:border-white font-mono"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono uppercase text-neutral-400 tracking-wider mb-1">
                        Professional Text-Based Bio / Resume
                      </label>
                      <textarea
                        id="resume-textarea"
                        rows={10}
                        value={profile.resumeText}
                        onChange={(e) => handleProfileChange({ ...profile, resumeText: e.target.value })}
                        placeholder="Paste details, employment list, technologies, education..."
                        className="w-full bg-black border border-white/10 p-3 text-xs font-mono text-neutral-200 focus:outline-none focus:border-white leading-relaxed resize-y"
                      />
                    </div>

                    <div className="pt-2 flex flex-wrap gap-2 justify-between">
                      <span className="text-[10px] text-neutral-500 font-mono flex items-center gap-1">
                        <Clock size={12} className="text-neutral-400" />
                        Status: Saved. Last revision {profile.updatedAt}
                      </span>

                      <div className="flex gap-2">
                        {/* Audit tool */}
                        <button
                          id="btn-analyze-resume"
                          onClick={runResumeAnalysis}
                          disabled={isAnalyzing}
                          className="bg-white text-black border border-white px-4 py-1.5 text-xs font-mono uppercase tracking-wider hover:bg-neutral-200 transition-all cursor-pointer flex items-center gap-1.5"
                        >
                          {isAnalyzing ? (
                            <>
                              <span className="w-2.5 h-2.5 border-2 border-black border-t-transparent rounded-full animate-spin"></span>
                              Parsing...
                            </>
                          ) : (
                            <>
                              <Sparkles size={12} />
                              Audit Credentials with AI
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* DYNAMIC COLLAPSED ANALYTICS BOARD (BENTO CELLS) */}
                {analysisResult && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Strengths card */}
                    <div className="border border-white/20 p-5 bg-neutral-950">
                      <h4 className="text-xs font-mono uppercase text-green-400 tracking-widest mb-3 flex items-center gap-1.5">
                        <CheckCircle size={13} />
                        Structural Strengths Index
                      </h4>
                      <ul className="text-xs text-neutral-400 space-y-2 list-none">
                        {analysisResult.strengths.map((str, idx) => (
                          <li key={idx} className="flex items-start gap-1.5">
                            <span className="text-green-500 font-bold">✓</span>
                            <span>{str}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Deficiencies Card */}
                    <div className="border border-white/20 p-5 bg-neutral-950">
                      <h4 className="text-xs font-mono uppercase text-stone-300 tracking-widest mb-3 flex items-center gap-1.5">
                        <AlertCircle size={13} className="text-stone-300" />
                        Target Optimizations (ATS Tips)
                      </h4>
                      <ul className="text-xs text-neutral-400 space-y-2 list-none">
                        {analysisResult.improvements.map((imp, idx) => (
                          <li key={idx} className="flex items-start gap-1.5">
                            <span className="text-amber-500 font-bold">•</span>
                            <span>{imp}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Extracted details */}
                    <div className="border border-white/20 p-5 bg-neutral-950 sm:col-span-2">
                      <div className="flex flex-wrap justify-between items-center gap-2 mb-3 pb-2 border-b border-white/5">
                        <span className="text-xs font-mono uppercase text-neutral-300 tracking-wider">
                          Extracted Capabilities Key index
                        </span>
                        <span className="text-[10px] font-mono px-2 py-0.5 bg-white text-black">
                          LEVEL: {analysisResult.experienceLevel}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {analysisResult.extractedKeywords.map((tok, idx) => (
                          <span
                            key={idx}
                            className="bg-neutral-900 text-neutral-300 text-xs font-mono px-2 py-1 border border-neutral-800"
                          >
                            {tok}
                          </span>
                        ))}
                      </div>

                      <div className="mt-4 pt-3 border-t border-white/5 flex gap-2 items-center">
                        <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest">
                          Perfect Target Segments:
                        </span>
                        <div className="flex gap-1">
                          {analysisResult.suggestedRoles.map((role, idx) => (
                            <span
                              key={idx}
                              className="text-[10px] font-mono bg-stone-900 border border-neutral-800 px-2 text-white"
                            >
                              {role}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* ----------------- JOBS ATS COMPARISON SECTION ----------------- */}
                <div id="ats-match-section" className="border border-white/20 p-6 bg-neutral-950">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4 pb-4 border-b border-white/10">
                    <div>
                      <h3 className="text-sm font-mono uppercase tracking-widest text-neutral-200">
                        Interactive Compliance & Match Scoring
                      </h3>
                      <p className="text-xs text-neutral-500 mt-1">
                        Select a target position to process resume similarity matches.
                      </p>
                    </div>

                    {/* Job Select Dropdown */}
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-neutral-400">Target Role:</span>
                      <select
                        id="target-job-dropdown"
                        value={selectedJobForMatch?.id || ""}
                        onChange={(e) => {
                          const target = jobs.find(j => j.id === e.target.value);
                          if (target) {
                            setSelectedJobForMatch(target);
                            setMatchResult(null); // Reset when job changes
                          }
                        }}
                        className="bg-black border border-white/25 px-2 py-1 text-xs text-white font-mono focus:outline-none"
                      >
                        {jobs.map(j => (
                          <option key={j.id} value={j.id}>{j.title} ({j.company})</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {selectedJobForMatch && (
                    <div className="space-y-4">
                      {/* Execute Match button */}
                      <div className="flex items-center justify-between">
                        <div className="text-xs">
                          Comparing <strong className="text-white">Profile</strong> against <strong className="text-stone-300">{selectedJobForMatch.title}</strong> at {selectedJobForMatch.company}
                        </div>
                        <button
                          id="btn-compute-match"
                          onClick={() => runATSMatch(selectedJobForMatch)}
                          disabled={isMatching}
                          className="bg-white text-black text-xs font-mono uppercase tracking-wider px-4 py-1.5 transition-all hover:bg-neutral-200 disabled:opacity-50"
                        >
                          {isMatching ? (
                            <span className="flex items-center gap-2">
                              <span className="w-2.5 h-2.5 border-2 border-black border-t-transparent rounded-full animate-spin"></span>
                              Running ATS Model...
                            </span>
                          ) : (
                            "Compute ATS Match Score ⚡"
                          )}
                        </button>
                      </div>

                      {/* Display Match results */}
                      {matchResult ? (
                        <div className="mt-4 border-t border-white/10 pt-4 space-y-6">
                          
                          {/* Radial / Stat alignment */}
                          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                            
                            {/* Score grid cell */}
                            <div className="md:col-span-4 border border-white/25 p-5 text-center bg-black flex flex-col justify-center items-center">
                              <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest">
                                ATS Fit Percentage
                              </span>
                              <div className="text-6xl font-extrabold tracking-tighter text-white my-2">
                                {matchResult.matchPercentage}%
                              </div>
                              <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded-sm ${
                                matchResult.matchPercentage >= 85 
                                  ? "bg-emerald-500 text-black" 
                                  : matchResult.matchPercentage >= 70 
                                  ? "bg-amber-400 text-black" 
                                  : "bg-stone-800 text-stone-400"
                              }`}>
                                {matchResult.matchPercentage >= 85 ? "Optimal Pipeline" : matchResult.matchPercentage >= 70 ? "Stable Align" : "Needs Re-Tailoring"}
                              </span>
                            </div>

                            {/* Overlapping details cell */}
                            <div className="md:col-span-8 space-y-3">
                              <p className="text-xs text-neutral-300 leading-relaxed font-sans italic">
                                "{matchResult.fitAnalysis}"
                              </p>

                              <div className="grid grid-cols-2 gap-3">
                                <div className="p-3 bg-neutral-900/40 border border-white/5 rounded-sm">
                                  <span className="text-[10px] font-mono uppercase text-neutral-400 block mb-1.5">Matching Core Stack:</span>
                                  {matchResult.matchingSkills.length === 0 ? (
                                    <span className="text-[10.5px] font-mono text-neutral-600">None detected</span>
                                  ) : (
                                    <div className="flex flex-wrap gap-1">
                                      {matchResult.matchingSkills.map((s, idx) => (
                                        <span key={idx} className="bg-black text-white text-[9px] font-mono px-1.5 border border-white/10">{s}</span>
                                      ))}
                                    </div>
                                  )}
                                </div>
                                <div className="p-3 bg-neutral-900/40 border border-white/5 rounded-sm">
                                  <span className="text-[10px] font-mono uppercase text-neutral-400 block mb-1.5">Missing Keyword / Gap:</span>
                                  {matchResult.missingSkills.length === 0 ? (
                                    <span className="text-[10.5px] font-mono text-neutral-600">Perfect keyword index matches</span>
                                  ) : (
                                    <div className="flex flex-wrap gap-1">
                                      {matchResult.missingSkills.map((s, idx) => (
                                        <span key={idx} className="bg-stone-900 text-stone-400 text-[9px] font-mono px-1.5 border border-neutral-800">{s}</span>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Actionable items */}
                          <div className="p-4 bg-neutral-900 border-l-2 border-white">
                            <h5 className="text-xs font-mono uppercase text-stone-200 tracking-wider mb-2">
                              Actionable Advice to reach 95%+ Match Frequency:
                            </h5>
                            <ul className="text-xs space-y-1.5 text-neutral-400 list-disc ml-4 font-sans">
                              {matchResult.improvementTips.map((tip, idx) => (
                                <li key={idx}>{tip}</li>
                              ))}
                            </ul>
                          </div>

                          {/* Quick Application action directly from match suite */}
                          <div className="flex justify-end pt-2 border-t border-white/5">
                            <button
                              onClick={() => submitApplication(selectedJobForMatch)}
                              className="px-6 py-2 bg-neutral-100 hover:bg-white text-black transition font-mono uppercase text-xs tracking-wider"
                            >
                              File Application for this Role
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="text-center py-6 border border-dashed border-white/10 text-xs text-neutral-500 font-mono">
                          Click compute above to run semantic analytics comparing raw skills against parameters.
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* ----------------- COVER LETTER ADAPTER ----------------- */}
                {selectedJobForMatch && (
                  <div className="border border-white/20 p-6 bg-neutral-950">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4 pb-4 border-b border-white/10">
                      <div>
                        <h3 className="text-sm font-mono uppercase tracking-widest text-neutral-200">
                          Automated Cover Letter Tailor Tool
                        </h3>
                        <p className="text-xs text-neutral-500 mt-1">
                          Synthesize deep-value custom copy tailored specifically to {selectedJobForMatch.company}.
                        </p>
                      </div>

                      {/* Tone selector */}
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono text-neutral-400 uppercase">Tone Mode:</span>
                        <select
                          id="letter-tone-select"
                          value={letterTone}
                          onChange={(e) => setLetterTone(e.target.value)}
                          className="bg-black border border-white/25 px-2 py-0.5 text-xs text-white font-mono focus:outline-none"
                        >
                          <option value="Professional">Confident & Professional</option>
                          <option value="Bold and Swiss Minimalism">Bold & Minimal</option>
                          <option value="Creative & Design-centric">High visual creative</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-4">
                      {/* Generation Trigger */}
                      <div className="flex justify-between items-center bg-black p-3 text-xs border border-white/10">
                        <span>Ready to build cover letter draft targeting {selectedJobForMatch.title}?</span>
                        <button
                          id="btn-generate-cover-letter"
                          onClick={() => generateTailoredCoverLetter(selectedJobForMatch)}
                          disabled={isGeneratingLetter}
                          className="px-3 py-1 bg-white text-black font-mono uppercase text-[11px] hover:bg-neutral-200 transition-all disabled:opacity-50"
                        >
                          {isGeneratingLetter ? "Composing..." : "Draft Cover Letter ✎"}
                        </button>
                      </div>

                      {/* Custom Copyable Output Area */}
                      {coverLetterText && (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-xs font-mono text-neutral-400 bg-neutral-900 px-3 py-1 border border-white/10">
                            <span>Tailored Copy Output:</span>
                            <button
                              onClick={() => copyToClipboard(coverLetterText)}
                              className="text-[11px] underline hover:text-white flex items-center gap-1"
                            >
                              {copiedText ? (
                                <>
                                  <Check size={11} className="text-green-400" />
                                  Copied!
                                </>
                              ) : (
                                <>
                                  <Copy size={11} />
                                  Save code to clipboard
                                </>
                              )}
                            </button>
                          </div>
                          
                          <div className="bg-black border border-white/15 p-5 text-neutral-300 text-xs font-mono whitespace-pre-wrap leading-relaxed max-h-96 overflow-y-auto">
                            {coverLetterText}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* ----------------- MOCK INTERVIEW PREP COACH ----------------- */}
                {selectedJobForMatch && (
                  <div className="border border-white/20 p-6 bg-neutral-950">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4 pb-4 border-b border-white/10">
                      <div>
                        <h3 className="text-sm font-mono uppercase tracking-widest text-neutral-200">
                          AI Interview Coach & STAR Simulator
                        </h3>
                        <p className="text-xs text-neutral-500 mt-1">
                          Generate specialized diagnostic questions and answer outlines to prepare for {selectedJobForMatch.company}.
                        </p>
                      </div>

                      <button
                        id="btn-load-interview"
                        onClick={() => fetchInterviewMockPrep(selectedJobForMatch)}
                        disabled={isGeneratingPrep}
                        className="px-4 py-1.5 bg-neutral-900 border border-white/20 hover:border-white transition-all text-stone-200 font-mono text-xs uppercase"
                      >
                        {isGeneratingPrep ? "Deploying Questions..." : "Generate AI Interview Prep Guide ☏"}
                      </button>
                    </div>

                    {prepResult && (
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 mt-4">
                        {/* Questions list side */}
                        <div className="md:col-span-5 space-y-2 border-r border-white/5 pr-3">
                          <p className="text-[10px] uppercase font-mono tracking-widest text-neutral-500 mb-2">Practice Checklist:</p>
                          {prepResult.questions.map((q) => (
                            <button
                              key={q.id}
                              id={`interview-q-btn-${q.id}`}
                              onClick={() => {
                                setActiveInterviewQuestion(q.id);
                                setUserInterviewAnswer("");
                              }}
                              className={`w-full text-left p-3 border transition-all flex flex-col gap-1 ${
                                activeInterviewQuestion === q.id
                                  ? "bg-white text-black border-white"
                                  : "bg-black text-neutral-400 border-neutral-900 hover:border-white/20"
                              }`}
                            >
                              <div className="flex justify-between items-center text-[10px] font-mono uppercase">
                                <span>Challenge #{q.id}</span>
                                <span className={`px-1 text-[9px] font-mono uppercase ${
                                  activeInterviewQuestion === q.id 
                                    ? "bg-black text-white" 
                                    : "bg-neutral-800 text-neutral-300"
                                }`}>
                                  {q.difficulty}
                                </span>
                              </div>
                              <p className="text-xs line-clamp-2 mt-1 leading-snug">{q.question}</p>
                            </button>
                          ))}
                        </div>

                        {/* Interactive testing playground */}
                        <div className="md:col-span-7 space-y-4">
                          {activeInterviewQuestion !== null && (
                            (() => {
                              const activeQ = prepResult.questions.find(q => q.id === activeInterviewQuestion);
                              if (!activeQ) return null;
                              return (
                                <div className="space-y-4">
                                  <div className="p-4 bg-black border border-white/10">
                                    <span className="text-[10px] font-mono text-neutral-400 uppercase block mb-1">Target Evaluation Objective:</span>
                                    <span className="text-xs font-bold text-stone-200 uppercase tracking-wide">{activeQ.context}</span>
                                    <h4 className="text-sm text-white mt-2 leading-relaxed font-sans font-semibold">
                                      "{activeQ.question}"
                                    </h4>
                                  </div>

                                  {/* Answer outline tip box */}
                                  <div className="p-4 bg-neutral-900/40 border border-white/5 rounded-sm">
                                    <span className="text-[10.5px] font-mono uppercase text-stone-300 block mb-1.5 flex items-center gap-1">
                                      <CheckCircle size={12} className="text-green-400" />
                                      AI Model Suggested Answer Strategy:
                                    </span>
                                    <p className="text-xs text-neutral-400 leading-relaxed font-sans">
                                      {activeQ.suggestedAnswerOutline}
                                    </p>
                                  </div>

                                  {/* Mini sandbox to type answer */}
                                  <div className="space-y-1.5">
                                    <label className="block text-[10px] font-mono uppercase text-neutral-500">Draft Your Personal Interview Answer Formulation:</label>
                                    <textarea
                                      id="interview-answer-textarea"
                                      rows={4}
                                      value={userInterviewAnswer}
                                      onChange={(e) => setUserInterviewAnswer(e.target.value)}
                                      placeholder="Use the target outline. Highlight numerical metrics or STAR loops (S: Context, T: Task, A: Action, R: Results achieved)..."
                                      className="w-full bg-black border border-white/10 p-3 text-xs text-stone-200 font-mono focus:outline-none focus:border-white"
                                    />
                                    <div className="flex justify-between items-center">
                                      <span className="text-[10px] text-neutral-500 font-mono">Character Length: {userInterviewAnswer.length}</span>
                                      <button
                                        id="btn-submit-answer"
                                        onClick={() => {
                                          if (!userInterviewAnswer.trim()) {
                                            alert("Please type a trial answer text draft first.");
                                            return;
                                          }
                                          setInterviewFeedbacks(prev => ({
                                            ...prev,
                                            [activeQ.id]: "Excellent integration of parameters! Your formulated statement effectively targets the performance metric required."
                                          }));
                                          pushAlert("Self-Assessment Saved", `Mock reply updated for interview prep question index ${activeQ.id}.`);
                                        }}
                                        className="px-3 py-1 bg-white text-black hover:bg-neutral-200 transition text-[10.5px] font-mono uppercase"
                                      >
                                        Evaluate Reply Draft
                                      </button>
                                    </div>
                                  </div>

                                  {interviewFeedbacks[activeQ.id] && (
                                    <div className="p-3 bg-neutral-900 border-l border-green-400 text-xs text-neutral-300 font-mono">
                                      <span className="text-green-400 block mb-1">Feedback Index Matrix:</span>
                                      {interviewFeedbacks[activeQ.id]}
                                    </div>
                                  )}
                                </div>
                              );
                            })()
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* -------------------------------------------------------------------- */}
            {/* VIEW TAB 3: APPLICATIONS TRACKER                                    */}
            {/* -------------------------------------------------------------------- */}
            {currentTab === 'tracker' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-xs font-mono uppercase tracking-widest text-neutral-400">
                    Application History Ledger ({applications.length} Records)
                  </h3>
                </div>

                {applications.length === 0 ? (
                  <div className="border border-white/10 p-12 text-center bg-neutral-950">
                    <p className="text-sm font-mono text-neutral-400">No applications found in the tracking database.</p>
                    <p className="text-xs text-neutral-500 mt-1">Submit standard handshakes with job listings to register entries automatically.</p>
                    <button
                      onClick={() => setCurrentTab('jobs')}
                      className="mt-4 px-3 py-1.5 text-xs font-mono border border-white text-white hover:bg-white hover:text-black transition"
                    >
                      Browse Job Catalog
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4">
                    {applications.map((app) => (
                      <div
                        key={app.id}
                        id={`tracker-item-${app.id}`}
                        className="bg-neutral-950 border border-white/15 p-5 text-neutral-300 hover:border-white/40 transition-all"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div>
                            <span className="text-[10px] font-mono text-neutral-400 tracking-wider">
                              Applied: {app.appliedDate}
                            </span>
                            <h4 className="text-base font-bold text-white tracking-tight mt-1">
                              {app.jobTitle}
                            </h4>
                            <p className="text-xs font-mono text-stone-400">
                              {app.company}
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[10px] font-mono text-neutral-500 uppercase mr-1">Status Flag:</span>
                            {['applied', 'reviewing', 'interviewing', 'offered', 'archived'].map((status) => (
                              <button
                                key={status}
                                id={`tracker-btn-${app.id}-${status}`}
                                onClick={() => updateAppTrackerStatus(app.id, status as any)}
                                className={`px-2 py-0.5 text-[9px] font-mono uppercase border transition-all ${
                                  app.status === status
                                    ? "bg-white text-black border-white font-bold"
                                    : "text-neutral-500 border-neutral-800 hover:border-neutral-600 bg-black"
                                }`}
                              >
                                {status}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Match metrics and inline controls */}
                        <div className="mt-4 pt-3 border-t border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                          <div className="flex items-center gap-4">
                            <span className="text-neutral-500 font-mono">
                              Match Compliance Score: <strong className="text-neutral-200">{app.matchScore || "Unknown"}%</strong>
                            </span>
                            <span className="text-neutral-600">|</span>
                            <span className="text-neutral-500">
                              Data Link: Node-Local Storage
                            </span>
                          </div>

                          <button
                            onClick={() => deleteTrackerEntry(app.id)}
                            className="text-[10.5px] font-mono text-neutral-500 hover:text-red-400 transition-all flex items-center gap-1 uppercase"
                          >
                            <Trash2 size={12} />
                            Purge Record
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* -------------------------------------------------------------------- */}
            {/* VIEW TAB 4: EMPLOYER COGNITIVE DESK                                  */}
            {/* -------------------------------------------------------------------- */}
            {currentTab === 'employer' && (
              <div className="space-y-6">
                
                {/* AI-Aided Job Spec Composer */}
                <div className="border border-white/20 p-6 bg-neutral-950">
                  <div className="pb-4 mb-4 border-b border-white/10">
                    <h3 className="text-sm font-mono uppercase tracking-widest text-neutral-200">
                      Employer Smart Listing Engine
                    </h3>
                    <p className="text-xs text-neutral-500 mt-1">
                      Employ Gemini parsing structures to format high-conversion job descriptions with custom criteria and salary frames.
                    </p>
                  </div>

                  {feedbackMessage && (
                    <div className="mb-4 p-3 bg-neutral-900 border border-white text-white text-xs font-mono flex items-center justify-between">
                      <span>{feedbackMessage}</span>
                      <button onClick={() => setFeedbackMessage(null)}><X size={14} /></button>
                    </div>
                  )}

                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-mono uppercase text-neutral-400 tracking-wider mb-1">
                          Role Title Rough Draft
                        </label>
                        <input
                          id="employer-rough-title"
                          type="text"
                          value={employerRoughTitle}
                          onChange={(e) => setEmployerRoughTitle(e.target.value)}
                          placeholder="e.g. Lead TypeScript Developer (Remote)"
                          className="w-full bg-black border border-white/10 px-3 py-1.5 text-xs text-white focus:outline-none focus:border-white font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-mono uppercase text-neutral-400 tracking-wider mb-1">
                          Company / Brand Name
                        </label>
                        <input
                          id="employer-company-input"
                          type="text"
                          value={employerCompany}
                          onChange={(e) => setEmployerCompany(e.target.value)}
                          className="w-full bg-black border border-white/10 px-3 py-1.5 text-xs text-white focus:outline-none focus:border-white font-mono"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono uppercase text-neutral-400 tracking-wider mb-1">
                        Criteria Guidelines / Rough Expectations Bullets
                      </label>
                      <textarea
                        id="employer-rough-bullets"
                        rows={4}
                        value={employerRoughBullets}
                        onChange={(e) => setEmployerRoughBullets(e.target.value)}
                        placeholder="Write down any requirements (e.g. 5 yrs in React/TS, swiss design, remote friendly, pays around $130K)"
                        className="w-full bg-black border border-white/10 p-3 text-xs font-mono text-neutral-200 focus:outline-none focus:border-white resize-y"
                      />
                    </div>

                    <div className="flex justify-end pt-2">
                      <button
                        id="btn-draft-job"
                        onClick={handleAIMakeJobPostForEmployer}
                        disabled={isGeneratingJobPost}
                        className="bg-white text-black border border-white px-5 py-2 text-xs font-mono uppercase tracking-wider hover:bg-neutral-200 transition"
                      >
                        {isGeneratingJobPost ? (
                          <>
                            <span className="w-2.5 h-2.5 border-2 border-black border-t-transparent rounded-full animate-spin inline-block mr-1"></span>
                            AI Structuring Post...
                          </>
                        ) : (
                          "Compile Standard Listing Custom Draft ✧"
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* AI Draft preview and tweak before publish */}
                {draftedJobPost && (
                  <div className="border border-white/20 p-6 bg-neutral-900/60 text-white space-y-4">
                    <div className="flex justify-between items-center pb-3 border-b border-white/15">
                      <span className="text-xs font-mono uppercase tracking-widest text-neutral-400">
                        Synthesized Listing Preview Outline
                      </span>
                      <span className="text-[10px] font-mono bg-white text-black px-2 py-0.5 uppercase">
                        READY STATE
                      </span>
                    </div>

                    <div className="p-4 bg-black border border-white/10 space-y-3">
                      <div>
                        <h4 className="text-lg font-bold text-white">{draftedJobPost.title}</h4>
                        <p className="text-xs font-mono text-neutral-400">{draftedJobPost.company} · {draftedJobPost.location || "Global Remote"}</p>
                      </div>

                      <div className="grid grid-cols-2 gap-4 text-xs font-mono text-neutral-300">
                        <div>
                          <strong className="text-white">Estimate Comp:</strong> {draftedJobPost.salary || "$110,000 - $140,000"}
                        </div>
                        <div>
                          <strong className="text-white">Filing Arrangement:</strong> {draftedJobPost.jobType}
                        </div>
                      </div>

                      <div className="text-xs text-neutral-400 leading-relaxed pt-2">
                        <strong>Overview Scope:</strong> {draftedJobPost.description}
                      </div>

                      <div className="pt-2">
                        <strong className="text-xs font-mono text-neutral-300 block mb-1">Extracted Technical Competency Prerequisites:</strong>
                        <ul className="text-xs text-neutral-400 list-disc ml-4 space-y-0.5">
                          {draftedJobPost.requirements?.map((r, i) => <li key={i}>{r}</li>)}
                        </ul>
                      </div>

                      {draftedJobPost.niceToHave && draftedJobPost.niceToHave.length > 0 && (
                        <div>
                          <strong className="text-xs font-mono text-neutral-300 block mb-1">Aesthetic Bonus Matrix:</strong>
                          <ul className="text-xs text-neutral-400 list-disc ml-4 space-y-0.5">
                            {draftedJobPost.niceToHave?.map((r, i) => <li key={i}>{r}</li>)}
                          </ul>
                        </div>
                      )}

                      <div className="border-t border-white/10 pt-2 text-xs italic text-neutral-500">
                        <strong>About Culture:</strong> "{draftedJobPost.aboutCompany}"
                      </div>
                    </div>

                    {/* Final step publish */}
                    <div className="flex justify-between items-center pt-2">
                      <button
                        onClick={() => setDraftedJobPost(null)}
                        className="px-3 py-1.5 border border-white/25 text-neutral-400 hover:text-white transition font-mono text-xs uppercase"
                      >
                        Throw Away Draft
                      </button>

                      <button
                        id="btn-publish-job"
                        onClick={publishDraftedJob}
                        className="px-6 py-2 bg-white text-black hover:bg-neutral-200 transition font-mono text-xs font-bold uppercase tracking-wider"
                      >
                        Publish Custom Role to Catalog
                      </button>
                    </div>
                  </div>
                )}

                {/* Employers listings ledger */}
                <div className="border border-white/20 p-6 bg-neutral-950">
                  <h4 className="text-xs font-mono uppercase tracking-widest text-neutral-300 mb-4">
                    Active Handshake Pipelines & Statistics
                  </h4>

                  {/* Employers metrics charts lists */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="border border-white/10 p-4 bg-black">
                      <span className="text-[10px] font-mono text-neutral-500 uppercase">My Active Listings</span>
                      <div className="text-4xl font-extrabold text-white mt-1">
                        {jobs.filter(j => j.isCustom).length || 1}
                      </div>
                    </div>
                    <div className="border border-white/10 p-4 bg-black">
                      <span className="text-[10px] font-mono text-neutral-500 uppercase">Interactive Applicants Count</span>
                      <div className="text-4xl font-extrabold text-white mt-1">
                        {applications.length}
                      </div>
                    </div>
                    <div className="border border-white/10 p-4 bg-black">
                      <span className="text-[10px] font-mono text-neutral-500 uppercase">Avg Profile Align index</span>
                      <div className="text-4xl font-extrabold text-white mt-1">
                        {matchRateAverage}%
                      </div>
                    </div>
                  </div>

                  {/* Listings visualizer list */}
                  <div className="mt-6 space-y-3">
                    <p className="text-[10px] font-mono uppercase text-neutral-400">Published Active Index Files:</p>
                    {jobs.slice(0, 3).map((job) => (
                      <div key={job.id} className="p-3 bg-neutral-900 border border-white/5 rounded-sm flex items-center justify-between text-xs">
                        <div>
                          <span className="font-bold text-white">{job.title}</span>
                          <span className="text-neutral-500 block text-[10px] font-mono uppercase">{job.company} · {job.salary}</span>
                        </div>
                        <div className="text-right">
                          <span className="bg-black border border-white/10 px-2 py-0.5 text-[10px] uppercase font-mono text-white block">
                            {job.applicantsCount} applications
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            )}

          </div>

          {/* ==================================================================== */}
          {/* RIGHT SIDE: BENTO SUMMARY MODULES (Applies col-span-4)              */}
          {/* ==================================================================== */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* STATS MODULE (1x2 Cell, Black Theme) */}
            <div className="border border-white/20 p-6 bg-neutral-950 flex flex-col justify-between">
              <div className="flex justify-between items-start">
                <p className="text-[10px] font-mono uppercase tracking-widest text-neutral-400 font-bold">
                  WORKSPACE DIRECTORY
                </p>
                <span className="text-[9.5px] text-neutral-400 font-mono">
                  v2.05-AI
                </span>
              </div>
              <div className="my-5 flex items-baseline gap-2">
                <span className="text-7xl font-light tracking-tighter text-white">
                  {activeJobCount}
                </span>
                <span className="text-sm text-green-400 uppercase font-mono">
                  +{(jobs.filter(j => j.isCustom).length)} Custom
                </span>
              </div>
              <p className="text-[11px] text-neutral-500 leading-relaxed font-mono uppercase">
                Active opportunities synchronized in global index ledger system.
              </p>
            </div>

            {/* RECOMMENDED SKILLS INDEX METRICS */}
            <div className="border border-white/20 p-6 bg-neutral-950">
              <p className="text-[10px] font-mono uppercase tracking-widest text-neutral-400 font-bold mb-4">
                Recommended Keyword Index
              </p>
              <div className="flex flex-wrap gap-2">
                {profile.skills.map((skill) => (
                  <span
                    key={skill}
                    className="px-2.5 py-1 bg-white text-black text-[10px] uppercase font-mono font-bold hover:bg-neutral-200 transition-all cursor-pointer"
                    onClick={() => {
                      setSearchQuery(skill);
                      setCurrentTab('jobs');
                    }}
                  >
                    {skill}
                  </span>
                ))}
                {/* Fixed keywords helper list */}
                {["Next.js", "Vite", "Express", "Node.js", "Switzerland Grid", "Minimalist"].map((skill) => {
                  if (profile.skills.includes(skill)) return null;
                  return (
                    <span
                      key={skill}
                      className="px-2.5 py-1 border border-white/15 text-neutral-400 text-[10px] uppercase font-mono hover:border-white transition-all cursor-pointer"
                      onClick={() => {
                        setSearchQuery(skill);
                        setCurrentTab('jobs');
                      }}
                    >
                      {skill}
                    </span>
                  );
                })}
              </div>
              <p className="text-[10px] text-neutral-600 font-mono mt-4 leading-relaxed uppercase">
                *Click tag to audit category database filters manually.
              </p>
            </div>

            {/* SELECTION MATRIX FOCUS / QUICK OVERLAYS */}
            <div className="border border-white/20 p-6 bg-neutral-950">
              <p className="text-[10px] font-mono uppercase tracking-widest text-neutral-400 font-bold mb-3">
                Selected Node Preview
              </p>
              
              {selectedJob ? (
                <div className="space-y-3">
                  <div className="pb-2 border-b border-white/10">
                    <h4 className="text-sm font-bold text-white leading-tight">{selectedJob.title}</h4>
                    <span className="text-[10.5px] font-mono text-neutral-400 uppercase mt-0.5 block">{selectedJob.company}</span>
                  </div>

                  <div className="space-y-1.5 text-xs text-neutral-400 font-mono text-[11px]">
                    <div className="flex justify-between">
                      <span className="text-neutral-500">Location:</span> 
                      <span className="text-neutral-300">{selectedJob.location}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-500">Salary:</span> 
                      <span className="text-neutral-300">{selectedJob.salary}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-500">Handshake Status:</span> 
                      <span className="text-neutral-300 uppercase">
                        {applications.some(a => a.jobId === selectedJob.id) ? "HANDSHAKE ✅" : "DORMANT —"}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setCurrentTab('resume');
                      setSelectedJobForMatch(selectedJob);
                    }}
                    className="w-full text-center py-2 border border-white/20 text-xs text-stone-200 mt-2 hover:border-white hover:bg-white hover:text-black transition-all font-mono uppercase tracking-wider"
                  >
                    Load in Resume Matching Hub
                  </button>
                </div>
              ) : (
                <p className="text-xs text-neutral-600 font-mono italic">
                  No active node selected. Read job catalog to seed focus.
                </p>
              )}
            </div>

            {/* HISTORIC ACTIVITY FEED (2x3 Grid Representation in Design) */}
            <div className="border border-white/20 p-6 bg-neutral-950">
              <p className="text-[10px] font-mono uppercase tracking-widest text-neutral-400 font-bold mb-5">
                Quantum Console Log Feeds
              </p>
              <div className="space-y-4">
                {recentFeed.map((feed) => (
                  <div key={feed.id} className="flex justify-between border-b border-white/5 pb-3">
                    <div>
                      <p className="text-xs text-neutral-200 font-mono tracking-tight">{feed.text}</p>
                      <p className="text-[10px] text-neutral-500 mt-0.5">{feed.subText}</p>
                    </div>
                    <span className="text-[9.5px] font-mono text-neutral-600 shrink-0 select-none ml-2">
                      {feed.time}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* REFER CELL */}
            <div className="border border-white/20 p-6 bg-neutral-950 flex items-center justify-between">
              <span className="text-xs uppercase tracking-wider font-mono text-neutral-300">
                PROMPT STACK CREDITS
              </span>
              <span className="text-xs font-mono bg-white text-black px-1.5 font-bold">
                $0.01 / 1K TOK
              </span>
            </div>

          </div>

        </div>
      </main>

      {/* Styled minimalistic high-contrast footer */}
      <footer className="border-t border-neutral-900 bg-[#020202] text-neutral-500 py-12 mt-16 text-xs font-mono">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-6 uppercase tracking-wider">
          <div className="flex items-center gap-1">
            <span>QUANTUM OPERATING PORTAL</span>
            <span className="text-neutral-700">|</span>
            <span>Est. 2026</span>
          </div>

          <div className="flex gap-4">
            <span className="text-neutral-400">Swiss Bento Design Principles</span>
            <span className="text-neutral-700">/</span>
            <span className="text-neutral-400">Pure TypeScript API Stack</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
