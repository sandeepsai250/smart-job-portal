export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  salary: string;
  jobType: string; // e.g., "Full-time", "Contract", "Remote", "Part-time"
  description: string;
  requirements: string[];
  niceToHave: string[];
  aboutCompany: string;
  postedDate: string;
  applicantsCount: number;
  category: string;
  isCustom?: boolean; // True if employer created it
}

export interface CandidateProfile {
  name: string;
  email: string;
  phone: string;
  website?: string;
  skills: string[];
  resumeText: string;
  updatedAt: string;
}

export interface Application {
  id: string;
  jobId: string;
  jobTitle: string;
  company: string;
  appliedDate: string;
  status: 'applied' | 'reviewing' | 'interviewing' | 'offered' | 'archived';
  matchScore?: number;
}

export interface JobMatchResult {
  matchPercentage: number;
  matchingSkills: string[];
  missingSkills: string[];
  fitAnalysis: string;
  improvementTips: string[];
}

export interface ResumeAnalysisResult {
  experienceLevel: string;
  strengths: string[];
  improvements: string[];
  extractedKeywords: string[];
  suggestedRoles: string[];
}

export interface InterviewQuestion {
  id: number;
  question: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  context: string;
  suggestedAnswerOutline: string;
}

export interface InterviewPrepResult {
  questions: InterviewQuestion[];
}
