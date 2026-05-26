import { useEffect, useState } from "react";
import { Briefcase, FileText, LayoutDashboard, Settings, User } from "lucide-react";

interface NavigationProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  role: 'seeker' | 'employer';
  setRole: (role: 'seeker' | 'employer') => void;
}

export default function Navigation({ currentTab, setCurrentTab, role, setRole }: NavigationProps) {
  const [isConfigured, setIsConfigured] = useState<boolean | null>(null);

  useEffect(() => {
    fetch("/api/config-status")
      .then((res) => res.json())
      .then((data) => setIsConfigured(data.isConfigured))
      .catch(() => setIsConfigured(false));
  }, []);

  return (
    <header className="border-b border-neutral-900 bg-white sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo Brand */}
          <div className="flex flex-col items-start">
            <h1 className="text-xl font-mono font-bold tracking-tight text-neutral-900 flex items-center gap-2">
              <span>QUANTUM</span>
              <span className="font-light text-neutral-400">/</span>
              <span className="font-light text-neutral-500 text-sm tracking-wider uppercase">JOB PORTAL</span>
            </h1>
            <p className="text-[10px] font-mono text-neutral-400 tracking-widest hidden sm:block">
              AI MATCHING & ATS SUITE
            </p>
          </div>

          {/* Navigation Menu (Dynamic depending on role) */}
          <nav className="flex space-x-1 sm:space-x-2">
            {role === 'seeker' ? (
              <>
                <button
                  id="nav-jobs"
                  onClick={() => setCurrentTab('jobs')}
                  className={`px-3 py-1.5 text-xs font-mono transition-all duration-150 border uppercase tracking-wider ${
                    currentTab === 'jobs'
                      ? 'bg-neutral-900 text-white border-neutral-900'
                      : 'text-neutral-600 hover:text-neutral-900 hover:border-neutral-300 border-transparent bg-transparent'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <Briefcase size={12} />
                    Jobs
                  </span>
                </button>
                <button
                  id="nav-resume"
                  onClick={() => setCurrentTab('resume')}
                  className={`px-3 py-1.5 text-xs font-mono transition-all duration-150 border uppercase tracking-wider ${
                    currentTab === 'resume'
                      ? 'bg-neutral-900 text-white border-neutral-900'
                      : 'text-neutral-600 hover:text-neutral-900 hover:border-neutral-300 border-transparent bg-transparent'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <FileText size={12} />
                    Resume Suite
                  </span>
                </button>
                <button
                  id="nav-tracker"
                  onClick={() => setCurrentTab('tracker')}
                  className={`px-3 py-1.5 text-xs font-mono transition-all duration-150 border uppercase tracking-wider ${
                    currentTab === 'tracker'
                      ? 'bg-neutral-900 text-white border-neutral-900'
                      : 'text-neutral-600 hover:text-neutral-900 hover:border-neutral-300 border-transparent bg-transparent'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <LayoutDashboard size={12} />
                    Tracker
                  </span>
                </button>
              </>
            ) : (
              <button
                id="nav-employer"
                onClick={() => setCurrentTab('employer')}
                className="px-3 py-1.5 text-xs font-mono bg-neutral-900 text-white border border-neutral-900 uppercase tracking-wider"
              >
                <span className="flex items-center gap-1.5">
                  <LayoutDashboard size={12} />
                  Employer Desk
                </span>
              </button>
            )}
          </nav>

          {/* Perspective & Status Swapper */}
          <div className="flex items-center gap-3">
            {/* Minimal Role Switcher Toggle */}
            <div className="flex border border-neutral-200 p-0.5 rounded-sm bg-neutral-50">
              <button
                id="role-switch-seeker"
                onClick={() => {
                  setRole('seeker');
                  setCurrentTab('jobs');
                }}
                className={`px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider transition-all rounded-sm ${
                  role === 'seeker'
                    ? 'bg-white text-neutral-900 shadow-xs border border-neutral-200'
                    : 'text-neutral-400 hover:text-neutral-900 border border-transparent'
                }`}
              >
                Seeker
              </button>
              <button
                id="role-switch-employer"
                onClick={() => {
                  setRole('employer');
                  setCurrentTab('employer');
                }}
                className={`px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider transition-all rounded-sm ${
                  role === 'employer'
                    ? 'bg-white text-neutral-900 shadow-xs border border-neutral-200'
                    : 'text-neutral-400 hover:text-neutral-900 border border-transparent'
                }`}
              >
                Employer
              </button>
            </div>

            {/* Smart API Indicator */}
            <div className="hidden md:flex items-center gap-1.5 px-2 py-1 bg-neutral-50 border border-neutral-200 rounded-sm">
              <span className={`w-1.5 h-1.5 rounded-full ${
                isConfigured === null
                  ? 'bg-amber-400 animate-pulse'
                  : isConfigured
                  ? 'bg-neutral-900 animate-pulse'
                  : 'bg-neutral-300'
              }`} />
              <span className="text-[9px] font-mono uppercase tracking-widest text-neutral-500">
                {isConfigured === null
                  ? "Checking AI..."
                  : isConfigured
                  ? "Smart Core: Active"
                  : "Smart Core: Disabled"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
