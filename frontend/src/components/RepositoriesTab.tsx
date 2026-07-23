import React, { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Search, Grid, List, Star, GitFork, 
  Layers, Calendar, ArrowUpRight, Pin, PinOff,
  Activity, Code2, Sparkles, Copy, Check, Filter, Heart
} from "lucide-react";
import { RepositoryData } from "../types.js";

interface RepositoriesTabProps {
  repos: RepositoryData[];
  username: string;
}

type SortOption = "updated" | "stars" | "forks" | "size" | "pulse";
type CategoryType = "all" | "top" | "recent" | "heavy" | "large";

export default React.memo(function RepositoriesTab({ repos, username }: RepositoriesTabProps) {
  const [search, setSearch] = useState("");
  const [languageFilter, setLanguageFilter] = useState("all");
  const [category, setCategory] = useState<CategoryType>("all");
  const [sortBy, setSortBy] = useState<SortOption>("pulse");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [copiedId, setCopiedId] = useState<number | null>(null);

  // Repository Analyzer states
  const [selectedRepo, setSelectedRepo] = useState<RepositoryData | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState("");
  const [analysis, setAnalysis] = useState<any | null>(null);
  const [analysisActiveTab, setAnalysisActiveTab] = useState<"bugs" | "problems" | "tips">("bugs");

  const handleAnalyzeRepo = async (repo: RepositoryData) => {
    setSelectedRepo(repo);
    setIsAnalyzing(true);
    setAnalysisError("");
    setAnalysis(null);

    // Scroll smoothly to the analysis panel
    setTimeout(() => {
      const panel = document.getElementById("repo-analysis-panel");
      if (panel) {
        panel.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 100);

    try {
      const res = await fetch(`/api/profile/${username}/repo/${repo.name}/insight`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to analyze repository.");
      }
      setAnalysis(data.insight);
    } catch (err: any) {
      console.error(err);
      setAnalysisError(err.message || "An unexpected error occurred during repository analysis.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Persistent pinned repositories state
  const [pinnedIds, setPinnedIds] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem("gitpulse_pinned_repos");
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("gitpulse_pinned_repos", JSON.stringify(pinnedIds));
  }, [pinnedIds]);

  const togglePin = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setPinnedIds((prev) =>
      prev.includes(id) ? prev.filter((pId) => pId !== id) : [...prev, id]
    );
  };

  const handleCopyClone = (repo: RepositoryData, e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    const cloneCmd = `git clone ${repo.url}.git`;
    navigator.clipboard.writeText(cloneCmd);
    setCopiedId(repo.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Language color mapping
  const languageColors: Record<string, string> = {
    JavaScript: "#F1C40F",
    TypeScript: "#3498DB",
    HTML: "#E67E22",
    CSS: "#9B59B6",
    Python: "#2ECC71",
    Java: "#b45309",
    Ruby: "#E74C3C",
    Rust: "#D35400",
    Go: "#1ABC9C",
    "C++": "#34495E",
    C: "#7F8C8D",
    "C#": "#27AE60",
    PHP: "#8E44AD",
    Shell: "#2ECC71",
  };

  // Dynamic list of languages present
  const availableLanguages = useMemo(() => {
    const langs = new Set<string>();
    repos.forEach((r) => {
      if (r.language) langs.add(r.language);
    });
    return ["all", ...Array.from(langs)];
  }, [repos]);

  // Aggregate languages for the tech-stack breakdown bar (Feature 3)
  const languageDistribution = useMemo(() => {
    const counts: Record<string, number> = {};
    let totalCount = 0;
    repos.forEach((r) => {
      if (r.language) {
        counts[r.language] = (counts[r.language] || 0) + 1;
        totalCount++;
      }
    });

    return Object.entries(counts)
      .map(([name, count]) => ({
        name,
        count,
        percentage: totalCount > 0 ? (count / totalCount) * 100 : 0,
        color: languageColors[name] || "#7F8C8D"
      }))
      .sort((a, b) => b.count - a.count);
  }, [repos]);

  // Dynamic GitPulse Pulse/Health Score computation (Feature 2)
  const calculatePulseScore = (repo: RepositoryData) => {
    // 100 max points
    // Stars contribution: up to 30 pts (3 pts per star up to 10 stars)
    const starScore = Math.min(repo.stars * 3, 30);
    // Forks contribution: up to 20 pts (5 pts per fork up to 4 forks)
    const forkScore = Math.min(repo.forks * 5, 20);
    // Size score (moderately compact is good, extreme bloat drops score): up to 20 pts
    const sizeScore = Math.min(Math.max(20 - Math.floor(repo.size / 1000), 5), 20);
    // Recency: updated in last 14 days = 30 pts, last 45 days = 20 pts, last 120 days = 10 pts, else 5 pts
    const daysOld = Math.ceil(Math.abs(new Date().getTime() - new Date(repo.updatedAt).getTime()) / (1000 * 60 * 60 * 24));
    let recencyScore = 5;
    if (daysOld <= 14) recencyScore = 30;
    else if (daysOld <= 45) recencyScore = 20;
    else if (daysOld <= 120) recencyScore = 10;

    return Math.round(starScore + forkScore + sizeScore + recencyScore);
  };

  // Filter and sort repository list
  const processedRepos = useMemo(() => {
    let result = [...repos];

    // 1. Search text filter
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (r) => 
          r.name.toLowerCase().includes(q) || 
          (r.description && r.description.toLowerCase().includes(q))
      );
    }

    // 2. Language filter
    if (languageFilter !== "all") {
      result = result.filter((r) => r.language === languageFilter);
    }

    // 3. Category smart filter (Feature 1)
    if (category === "top") {
      result = result.filter((r) => r.stars >= 5);
    } else if (category === "recent") {
      const sixtyDaysAgo = new Date();
      sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);
      result = result.filter((r) => new Date(r.updatedAt) >= sixtyDaysAgo);
    } else if (category === "heavy") {
      result = result.filter((r) => r.forks >= 2 || r.stars >= 8);
    } else if (category === "large") {
      result = result.filter((r) => r.size > 1536); // > 1.5MB
    }

    // 4. Sort logic (Feature 2 added as custom option)
    result.sort((a, b) => {
      if (sortBy === "stars") return b.stars - a.stars;
      if (sortBy === "forks") return b.forks - a.forks;
      if (sortBy === "size") return b.size - a.size;
      if (sortBy === "pulse") return calculatePulseScore(b) - calculatePulseScore(a);
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });

    return result;
  }, [repos, search, languageFilter, category, sortBy]);

  // Separate pinned repos from others for a dedicated section (Feature 5)
  const pinnedRepos = useMemo(() => {
    return repos.filter((r) => pinnedIds.includes(r.id));
  }, [repos, pinnedIds]);

  // Format repo sizes nicely
  const formatSize = (kb: number) => {
    if (kb < 1024) return `${kb} KB`;
    return `${(kb / 1024).toFixed(1)} MB`;
  };

  // Get relative time
  const formatRelativeTime = (isoString: string) => {
    const date = new Date(isoString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays <= 1) return "today";
    if (diffDays === 2) return "yesterday";
    if (diffDays < 30) return `${diffDays} days ago`;
    
    return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  };

  // Render score color/badge
  const getPulseColorClass = (score: number) => {
    if (score >= 80) return "text-emerald-500 bg-emerald-500/10 border-emerald-500/20";
    if (score >= 50) return "text-amber-500 bg-amber-500/10 border-amber-500/20";
    return "text-brand-purple bg-brand-purple/10 border-brand-purple/20";
  };

  const getPulseGlowClass = (score: number) => {
    if (score >= 80) return "bg-emerald-500 shadow-[0_0_10px_#10b981]";
    if (score >= 50) return "bg-amber-500 shadow-[0_0_10px_#f59e0b]";
    return "bg-brand-purple shadow-[0_0_10px_#7c3aed]";
  };

  return (
    <div className="space-y-6">
      
      {/* Feature 3: Interactive Languages Breakdown Panel */}
      {languageDistribution.length > 0 && (
        <div className="bg-white border-2 border-zinc-200 rounded-xl sm:rounded-[24px] p-3 sm:p-5 shadow-sm space-y-3 sm:space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-[8.5px] sm:text-xs font-black font-sans text-zinc-900 flex items-center gap-1.5 sm:gap-2 tracking-wide uppercase">
              <Code2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-brand-purple shrink-0" />
              Developer Tech Stack Distribution
            </h4>
            <span className="text-[8px] sm:text-[10px] font-mono font-bold text-zinc-800 bg-zinc-100 px-1.5 py-0.5 rounded border border-zinc-200 shrink-0">
              Active across {repos.length} repos
            </span>
          </div>

          {/* GitHub-style Progress Bar */}
          <div className="h-2.5 sm:h-3.5 w-full rounded-full bg-zinc-200/80 flex overflow-hidden border border-zinc-300">
            {languageDistribution.map((lang) => (
              <button
                key={lang.name}
                onClick={() => setLanguageFilter(languageFilter === lang.name ? "all" : lang.name)}
                style={{ 
                  width: `${lang.percentage}%`, 
                  backgroundColor: lang.color 
                }}
                className={`h-full first:rounded-l-full last:rounded-r-full transition-all hover:scale-y-125 focus:outline-none cursor-pointer relative group`}
                title={`${lang.name}: ${lang.percentage.toFixed(1)}%`}
              />
            ))}
          </div>

          {/* Legends with clickable filters */}
          <div className="flex flex-wrap gap-x-2 gap-y-1.5 sm:gap-x-4 sm:gap-y-2">
            {languageDistribution.map((lang) => {
              const isSelected = languageFilter === lang.name;
              return (
                <button
                  key={lang.name}
                  onClick={() => setLanguageFilter(isSelected ? "all" : lang.name)}
                  className={`flex items-center gap-1 sm:gap-1.5 px-1.5 py-0.5 sm:px-2.5 sm:py-1 rounded-md sm:rounded-lg text-[8px] sm:text-[10px] font-mono font-bold transition-all cursor-pointer border ${
                    isSelected 
                      ? "bg-brand-charcoal text-brand-lime border-brand-charcoal shadow-sm scale-105" 
                      : "text-zinc-800 hover:text-black hover:bg-zinc-200/80 bg-zinc-50 border-zinc-200"
                  }`}
                >
                  <span 
                    className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full" 
                    style={{ backgroundColor: lang.color }}
                  />
                  <span>{lang.name}</span>
                  <span className="opacity-85 font-black">({lang.percentage.toFixed(0)}%)</span>
                </button>
              );
            })}
            {languageFilter !== "all" && (
              <button
                onClick={() => setLanguageFilter("all")}
                className="text-[8.5px] sm:text-[10px] font-mono text-brand-purple font-black hover:underline hover:text-purple-800 ml-auto flex items-center gap-1 cursor-pointer"
              >
                Clear ×
              </button>
            )}
          </div>
        </div>
      )}

      {/* Detailed Repository Analyzer Panel */}
      <AnimatePresence>
        {selectedRepo && (
          <motion.div
            id="repo-analysis-panel"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-white dark:!bg-zinc-900 border-2 border-brand-charcoal dark:border-zinc-700 rounded-xl sm:rounded-[24px] overflow-hidden shadow-2xl dark:shadow-black"
          >
            {/* Header */}
            <div className="bg-brand-charcoal dark:!bg-black text-white p-3 sm:p-5 flex items-center justify-between border-b border-transparent dark:border-zinc-800">
              <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                <div className="p-1.5 sm:p-2 bg-neutral-800 rounded-lg sm:rounded-xl shrink-0">
                  <Code2 className="w-4 h-4 sm:w-5 sm:h-5 text-brand-lime" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 sm:gap-2 mb-0.5 sm:mb-0">
                    <span className="text-[8px] sm:text-xs font-mono font-bold text-brand-lime uppercase tracking-widest truncate">
                      AI CODE ANALYZER
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-neutral-800 border border-neutral-700 font-mono text-[7px] sm:text-[9px] font-black truncate max-w-[80px] sm:max-w-[200px]">
                      {selectedRepo.name}
                    </span>
                  </div>
                  <h3 className="text-[11px] sm:text-lg font-black font-sans leading-tight truncate">
                    Repository Security & Quality Insight
                  </h3>
                </div>
              </div>
              <button
                onClick={() => setSelectedRepo(null)}
                className="p-1.5 sm:p-1.5 hover:bg-neutral-800 rounded-lg text-neutral-400 hover:text-white transition cursor-pointer shrink-0 ml-2"
                title="Close Analyzer"
              >
                <PinOff className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
            </div>

            {/* Analysis Results View */}
            <div className="p-3 sm:p-4 md:p-6 space-y-4 sm:space-y-6">
              {isAnalyzing ? (
                <div className="py-12 flex flex-col items-center justify-center space-y-4">
                  <div className="w-12 h-12 border-4 border-zinc-200 border-t-brand-purple rounded-full animate-spin" />
                  <div className="text-center space-y-1">
                    <p className="font-sans font-black text-sm text-zinc-900">
                      Reading repository files...
                    </p>
                    <p className="font-mono text-[10px] text-zinc-500 animate-pulse">
                      Analyzing imports, configuration, and dependencies via Gemini
                    </p>
                  </div>
                </div>
              ) : analysisError ? (
                <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-center space-y-3">
                  <p className="font-mono text-xs font-bold text-red-700 dark:text-red-400">
                    Analysis Failed: {analysisError}
                  </p>
                  <button
                    onClick={() => handleAnalyzeRepo(selectedRepo)}
                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold transition cursor-pointer"
                  >
                    Retry Analysis
                  </button>
                </div>
              ) : analysis ? (
                <div className="space-y-6">
                  {/* Top Stats Cards Block */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4 col-span-3">
                    {/* Grade Block */}
                    <div className="bg-zinc-50 dark:!bg-zinc-800/50 border border-zinc-200 dark:!border-zinc-700/50 rounded-xl p-3 sm:p-4 flex items-center justify-between">
                      <div className="space-y-0.5 sm:space-y-1">
                        <span className="text-[9px] sm:text-[10px] font-mono font-bold text-zinc-500 uppercase tracking-wide">
                          Repository Quality Grade
                        </span>
                        <p className="text-[10px] sm:text-xs font-medium text-zinc-800">
                          Based on best practices
                        </p>
                      </div>
                      <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl bg-zinc-900 dark:!bg-black flex items-center justify-center font-black font-sans text-brand-lime text-2xl sm:text-3xl shadow-sm shrink-0">
                        {analysis.grade}
                      </div>
                    </div>

                    {/* Summary Block */}
                    <div className="bg-zinc-50 dark:!bg-zinc-800/50 border border-zinc-200 dark:!border-zinc-700/50 rounded-xl p-3 sm:p-4 md:col-span-2 flex flex-col justify-center">
                      <span className="text-[9px] sm:text-[10px] font-mono font-bold text-zinc-500 uppercase tracking-wide mb-1">
                        AI Executive Summary
                      </span>
                      <p className="text-[11px] sm:text-sm font-semibold text-zinc-800 leading-relaxed">
                        {analysis.summary}
                      </p>
                    </div>
                  </div>

                  {/* Tab selectors for sub-diagnostics */}
                  <div className="flex overflow-x-auto hide-scrollbar border-b border-zinc-200 pb-px">
                    {[
                      { id: "bugs", label: `Bugs & Security (${analysis.bugs?.length || 0})` },
                      { id: "problems", label: `Structure & Perf (${analysis.problems?.length || 0})` },
                      { id: "tips", label: `Improvement Tips (${analysis.tips?.length || 0})` }
                    ].map((tab) => {
                      const isActive = analysisActiveTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          onClick={() => setAnalysisActiveTab(tab.id as any)}
                          className={`px-3 sm:px-4 py-2 sm:py-2.5 border-b-2 text-[10px] sm:text-xs font-extrabold transition-all -mb-px cursor-pointer whitespace-nowrap ${
                            isActive
                              ? "border-brand-purple text-brand-purple"
                              : "border-transparent text-zinc-500 hover:text-zinc-900"
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Tab Contents */}
                  <div className="min-h-[160px]">
                    {analysisActiveTab === "bugs" && (
                      <div className="space-y-3">
                        {analysis.bugs && analysis.bugs.length > 0 ? (
                          analysis.bugs.map((bug: any, bIdx: number) => (
                            <div
                              key={`bug-${bIdx}`}
                              className="border border-zinc-200 rounded-xl overflow-hidden shadow-xs bg-zinc-50/50"
                            >
                              <div className="p-3.5 flex items-start justify-between gap-3 bg-white">
                                <div className="space-y-1">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span
                                      className={`px-2 py-0.5 rounded-md text-[8.5px] font-mono font-bold border ${
                                        bug.severity === "critical"
                                          ? "bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400 dark:text-red-400 border-red-200 dark:border-red-500/20"
                                          : bug.severity === "warning"
                                          ? "bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-500/20"
                                          : "bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-500/20"
                                      }`}
                                    >
                                      {bug.severity.toUpperCase()}
                                    </span>
                                    {bug.file && (
                                      <span className="font-mono text-[9.5px] text-zinc-500">
                                        file: {bug.file}
                                      </span>
                                    )}
                                  </div>
                                  <h4 className="text-xs sm:text-sm font-black text-zinc-900">
                                    {bug.title}
                                  </h4>
                                  <p className="text-[10px] sm:text-xs text-zinc-700 leading-relaxed font-medium">
                                    {bug.description}
                                  </p>
                                </div>
                              </div>
                              {bug.fix && (
                                <div className="border-t border-zinc-200 p-3 bg-zinc-50 font-mono text-xs">
                                  <div className="flex items-center justify-between mb-1.5">
                                    <span className="text-[10px] font-mono font-bold text-zinc-500 uppercase">
                                      Proposed Fix / Recommendation
                                    </span>
                                    <button
                                      onClick={() => {
                                        navigator.clipboard.writeText(bug.fix);
                                      }}
                                      className="text-[9.5px] font-mono text-brand-purple hover:underline cursor-pointer flex items-center gap-1"
                                    >
                                      <Copy className="w-3 h-3" />
                                      Copy Code
                                    </button>
                                  </div>
                                  <pre className="bg-zinc-900 text-zinc-100 p-3 rounded-lg overflow-x-auto border border-zinc-800 text-[11px] leading-relaxed select-text">
                                    <code>{bug.fix}</code>
                                  </pre>
                                </div>
                              )}
                            </div>
                          ))
                        ) : (
                          <div className="py-8 text-center text-zinc-500 font-mono text-xs">
                            No critical bugs or vulnerabilities identified. Looking clean!
                          </div>
                        )}
                      </div>
                    )}

                    {analysisActiveTab === "problems" && (
                      <div className="space-y-3">
                        {analysis.problems && analysis.problems.length > 0 ? (
                          analysis.problems.map((prob: any, pIdx: number) => (
                            <div
                              key={`prob-${pIdx}`}
                              className="border border-zinc-200 rounded-xl overflow-hidden bg-white shadow-xs p-4 space-y-3"
                            >
                              <div className="flex items-center gap-2">
                                <span className="px-2 py-0.5 rounded-md text-[8.5px] font-mono font-bold bg-zinc-100 dark:!bg-zinc-700 border border-zinc-200 dark:!border-zinc-600 text-zinc-700 dark:!text-zinc-200">
                                  {prob.category?.toUpperCase() || "STRUCTURE"}
                                </span>
                                <h4 className="text-xs sm:text-sm font-black text-zinc-900">
                                  {prob.title}
                                </h4>
                              </div>
                              <p className="text-[10px] sm:text-xs text-zinc-700 leading-relaxed font-medium">
                                {prob.description}
                              </p>
                              {prob.solution && (
                                <div className="bg-zinc-50 border border-zinc-200 rounded-lg p-3 space-y-1">
                                  <span className="text-[9px] font-mono font-bold text-zinc-500 uppercase block">
                                    Recommended Solution
                                  </span>
                                  <p className="text-[10px] sm:text-xs text-zinc-800 font-semibold leading-relaxed">
                                    {prob.solution}
                                  </p>
                                </div>
                              )}
                            </div>
                          ))
                        ) : (
                          <div className="py-8 text-center text-zinc-500 font-mono text-xs">
                            No structural or performance anomalies detected.
                          </div>
                        )}
                      </div>
                    )}

                    {analysisActiveTab === "tips" && (
                      <div className="bg-zinc-50 dark:!bg-zinc-800/50 border border-zinc-200 dark:!border-zinc-700/50 rounded-xl p-4 sm:p-5 space-y-4">
                        <h4 className="text-xs font-black font-sans uppercase tracking-wider text-zinc-900 flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-brand-purple" />
                          Strategic Architectural Recommendations
                        </h4>
                        <ul className="space-y-3">
                          {analysis.tips && analysis.tips.length > 0 ? (
                            analysis.tips.map((tip: string, tIdx: number) => (
                              <li
                                key={`tip-${tIdx}`}
                                className="flex items-start gap-2.5 text-xs sm:text-sm text-zinc-800 font-semibold leading-relaxed"
                              >
                                <span className="mt-1 w-1.5 h-1.5 rounded-full bg-brand-purple shrink-0" />
                                <span>{tip}</span>
                              </li>
                            ))
                          ) : (
                            <li className="text-xs font-mono text-zinc-500">
                              No special recommendations. Code is aligned with elite industry standards.
                            </li>
                          )}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="py-8 text-center text-zinc-500 font-mono text-xs">
                  Click analyze on any repository below to fetch deep metrics and code insight.
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Feature 5: Pinned / Featured Repositories Section */}
      <AnimatePresence>
        {pinnedRepos.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-2.5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <h3 className="text-[8px] sm:text-[10px] md:text-xs font-black font-sans text-zinc-900 flex items-center gap-1.5 tracking-wide uppercase leading-none">
                <Sparkles className="w-3.5 h-3.5 text-amber-500 fill-amber-500/20 shrink-0" />
                Featured & Pinned Repositories ({pinnedRepos.length})
              </h3>
              <p className="text-[8px] sm:text-[10px] font-mono font-bold text-zinc-500 leading-none">
                Saved to your profile card highlight
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-2 gap-2 sm:gap-3 md:gap-4">
              {pinnedRepos.map((repo, idx) => {
                const pulseScore = calculatePulseScore(repo);
                const isBentoHero = idx % 3 === 0;
                return (
                  <motion.div
                    key={`pinned-${repo.id}`}
                    layoutId={`repo-${repo.id}`}
                    className={`bg-white border-2 border-purple-300 rounded-lg sm:rounded-xl md:rounded-[20px] p-3 sm:p-4 md:p-5 shadow-sm relative group flex flex-col justify-between hover:border-brand-purple hover:shadow-md transition-all duration-300 ${isBentoHero ? "col-span-2 sm:col-span-1" : "col-span-1 sm:col-span-1"}`}
                  >
                    <div>
                      {/* Top Action Row */}
                      <div className="flex items-center justify-between gap-1.5 sm:gap-2 mb-1.5 sm:mb-2">
                        <a
                          href={repo.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-extrabold text-zinc-900 hover:text-brand-purple transition flex items-center gap-1 text-[9.5px] sm:text-xs md:text-base tracking-tight truncate cursor-pointer"
                        >
                          {repo.name}
                          <ArrowUpRight className="w-3 h-3 md:w-4 md:h-4 shrink-0" />
                        </a>

                        <div className="flex items-center gap-1 shrink-0">
                          {/* Pulse Score Badge */}
                          <div className={`flex items-center gap-0.5 text-[7px] sm:text-[8px] md:text-[9px] font-black font-mono border rounded-full px-1.5 md:px-2 py-0.5 ${getPulseColorClass(pulseScore)}`}>
                            <span className={`w-1 md:w-1.5 h-1 md:h-1.5 rounded-full ${getPulseGlowClass(pulseScore)}`} />
                            <span>{pulseScore} XP</span>
                          </div>

                          {/* Pin toggle */}
                          <button
                            onClick={(e) => togglePin(repo.id, e)}
                            className="p-0.5 sm:p-1 rounded-md hover:bg-neutral-100 text-brand-purple cursor-pointer transition shrink-0"
                            title="Unpin repository"
                          >
                            <Pin className="w-3 h-3 md:w-3.5 md:h-3.5 fill-current" />
                          </button>
                        </div>
                      </div>

                      {/* Language Badge */}
                      {repo.language && (
                        <div className="mb-1.5">
                          <span className="inline-flex items-center gap-1 text-[8px] md:text-[9px] font-extrabold font-mono text-zinc-800 bg-zinc-100 border border-zinc-200 rounded-full px-1.5 md:px-2.5 py-0.5">
                            <span 
                              className="w-1 md:w-1.5 h-1 md:h-1.5 rounded-full" 
                              style={{ backgroundColor: languageColors[repo.language] || "#7F8C8D" }}
                            />
                            {repo.language}
                          </span>
                        </div>
                      )}

                      {/* Description */}
                      <p className="text-zinc-700 text-[8px] sm:text-[11px] md:text-xs line-clamp-2 leading-relaxed mb-2 sm:mb-3 min-h-[24px] sm:min-h-[30px] md:min-h-[40px] font-medium font-sans">
                        {repo.description || "No repository description recorded."}
                      </p>
                    </div>

                    {/* Footer Row */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 border-t border-zinc-150 pt-2 sm:pt-3 md:pt-4 mt-2 sm:mt-3">
                      <div className="flex items-center gap-1.5 sm:gap-3 flex-wrap text-[9px] sm:text-[10px] text-zinc-700 font-mono font-bold">
                        <span className="flex items-center gap-0.5">
                          <Star className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-yellow-600 dark:text-yellow-400 fill-yellow-500/10" />
                          {repo.stars.toLocaleString()}
                        </span>
                        <span className="flex items-center gap-0.5">
                          <GitFork className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-zinc-600" />
                          {repo.forks.toLocaleString()}
                        </span>
                      </div>

                      {/* Clone command and Analyze action */}
                      <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto shrink-0">
                        <motion.button
                          whileHover={{ 
                            scale: 1.05, 
                            y: -1.5,
                            boxShadow: "0 4px 18px rgba(220, 247, 75, 0.65)",
                            filter: "brightness(1.05)"
                          }}
                          whileTap={{ scale: 0.95 }}
                          transition={{ type: "spring", stiffness: 450, damping: 14 }}
                          onClick={(e) => {
                            e.stopPropagation();
                            e.preventDefault();
                            handleAnalyzeRepo(repo);
                          }}
                          className="relative overflow-hidden flex items-center justify-center gap-1.5 h-8 sm:h-9 text-[9px] sm:text-[10px] md:text-[11px] text-black bg-brand-lime hover:bg-[#cbfb45] px-2.5 rounded-lg font-mono font-black border border-brand-lime/50 cursor-pointer shadow-md shadow-brand-lime/25 select-none"
                          title="Run Gemini Code Bug Check"
                        >
                          <span className="absolute inset-0 bg-white/20 opacity-0 hover:opacity-100 transition-opacity duration-300" />
                          <Sparkles className="w-3 h-3 md:w-3.5 md:h-3.5 text-black animate-spin [animation-duration:6s]" />
                          <span className="tracking-tight">Analyze</span>
                        </motion.button>

                        <motion.button
                          whileHover={{ 
                            scale: 1.05, 
                            y: -1.5,
                            boxShadow: "0 4px 15px rgba(24, 24, 27, 0.4)",
                            filter: "brightness(1.1)"
                          }}
                          whileTap={{ scale: 0.95 }}
                          transition={{ type: "spring", stiffness: 450, damping: 14 }}
                          onClick={(e) => handleCopyClone(repo, e)}
                          className="relative overflow-hidden flex items-center justify-center gap-1 h-8 sm:h-9 text-[9px] sm:text-[10px] md:text-[11px] text-zinc-100 bg-zinc-900 hover:bg-zinc-800 px-2.5 rounded-lg font-mono font-black border border-zinc-700/50 cursor-pointer shadow-md shadow-black/20 select-none"
                        >
                          <span className="absolute inset-0 bg-white/5 opacity-0 hover:opacity-100 transition-opacity duration-300" />
                          {copiedId === repo.id ? (
                            <>
                              <Check className="w-3 h-3 md:w-3.5 md:h-3.5 text-emerald-400 font-bold animate-bounce" />
                              <span className="tracking-tight text-emerald-400">Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3 md:w-3.5 md:h-3.5 text-zinc-400" />
                              <span className="tracking-tight">Clone</span>
                            </>
                          )}
                        </motion.button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Search and Filters panel */}
      <div className="flex flex-col gap-3 bg-white border-2 border-zinc-200 rounded-xl sm:rounded-[24px] p-3 sm:p-5 shadow-sm">
        
        {/* Top Controls Row */}
        <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-4 items-stretch sm:items-center justify-between">
          
          {/* Search Input */}
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
            <input
              type="text"
              placeholder="Search repositories by name or description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3.5 py-1.5 sm:py-2 bg-zinc-50 border-2 border-zinc-200 rounded-lg sm:rounded-xl text-[8.5px] sm:text-xs placeholder-zinc-500 dark:placeholder-zinc-400 text-zinc-900 focus:outline-none focus:bg-white focus:border-zinc-400 transition-all font-sans font-semibold"
            />
          </div>

          {/* Filters & sort options */}
          <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end font-sans">
            
            {/* Sorting Option Dropdown */}
            <div className="relative flex items-center bg-zinc-50 border-2 border-zinc-200 rounded-lg sm:rounded-xl px-2 sm:px-3 py-1 sm:py-1.5 text-[8.5px] sm:text-xs text-zinc-800 font-bold flex-1 sm:flex-none">
              <span className="text-zinc-600 mr-1 sm:mr-1.5 font-bold">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="bg-transparent border-0 text-zinc-950 font-black focus:ring-0 focus:outline-none cursor-pointer pr-1 text-[8.5px] sm:text-xs"
              >
                <option value="pulse" className="bg-white text-zinc-900">GitPulse XP Score</option>
                <option value="stars" className="bg-white text-zinc-900">Stars Count</option>
                <option value="forks" className="bg-white text-zinc-900">Forks Count</option>
                <option value="size" className="bg-white text-zinc-900">Disk Size</option>
                <option value="updated" className="bg-white text-zinc-900">Last Updated</option>
              </select>
            </div>

            {/* Layout Switcher (Grid/List) */}
            <div className="flex bg-zinc-100 border-2 border-zinc-200 p-0.5 sm:p-1 rounded-lg sm:rounded-xl">
              <button
                onClick={() => setViewMode("grid")}
                className={`p-1 sm:p-1.5 rounded-md transition-all cursor-pointer ${viewMode === "grid" ? "bg-brand-charcoal text-brand-lime" : "text-zinc-600 hover:text-black hover:bg-zinc-200/50"}`}
                title="Grid View"
              >
                <Grid className="w-3.5 h-3.5 sm:w-4 sm:h-4 font-bold" />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`p-1 sm:p-1.5 rounded-md transition-all cursor-pointer ${viewMode === "list" ? "bg-brand-charcoal text-brand-lime" : "text-zinc-600 hover:text-black hover:bg-zinc-200/50"}`}
                title="List View"
              >
                <List className="w-3.5 h-3.5 sm:w-4 sm:h-4 font-bold" />
              </button>
            </div>

          </div>

        </div>

        {/* Feature 1: Category Filter Pills Row */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 border-t border-zinc-200 pt-2.5">
          <span className="text-[8.5px] sm:text-[10px] font-mono font-black text-zinc-700 mr-1 sm:mr-2 flex items-center gap-1 uppercase">
            <Filter className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-zinc-700" />
            Categories:
          </span>
          {[
            { id: "all", label: "All", description: "Show all" },
            { id: "top", label: "Top ★", description: "Stars >= 5" },
            { id: "recent", label: "Recent", description: "Updated < 60d" },
            { id: "heavy", label: "Active", description: "Forks/Stars" },
            { id: "large", label: "Large", description: "Size > 1.5MB" },
          ].map((cat) => {
            const isActive = category === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setCategory(cat.id as CategoryType)}
                title={cat.description}
                className={`px-2 py-1 sm:px-3.5 sm:py-1.5 rounded-full text-[8.5px] sm:text-[10px] font-sans font-extrabold transition-all cursor-pointer border ${
                  isActive 
                    ? "bg-brand-lime text-brand-charcoal border-brand-charcoal font-black scale-105 shadow-md" 
                    : "bg-zinc-50 hover:bg-zinc-200 border-zinc-200 text-zinc-700 hover:text-black"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

      </div>

      {/* Repositories display */}
      {processedRepos.length > 0 ? (
        <div className={viewMode === "grid" ? "grid grid-cols-2 sm:grid-cols-2 gap-2 sm:gap-3 md:gap-4" : "space-y-2 sm:space-y-3"}>
          {processedRepos.map((repo, idx) => {
            const isPinned = pinnedIds.includes(repo.id);
            const pulseScore = calculatePulseScore(repo);
            const isBentoHero = viewMode === "grid" && idx % 3 === 0;
            return (
              <motion.div
                key={repo.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: Math.min(idx * 0.04, 0.4) }}
                whileHover={{ y: viewMode === "grid" ? -4 : 0 }}
                className={`bg-white border-2 rounded-lg sm:rounded-xl md:rounded-[20px] p-3 sm:p-4 md:p-5 hover:border-zinc-400/80 shadow-xs hover:shadow-md transition-all duration-200 relative group flex flex-col justify-between ${
                  isPinned ? "border-brand-purple/50 ring-2 ring-brand-purple/10" : "border-zinc-200/95"
                } ${isBentoHero ? "col-span-2 sm:col-span-1" : "col-span-1 sm:col-span-1"}`}
              >
                <div>
                  {/* Title and Top Actions */}
                  <div className="flex items-center justify-between gap-1.5 sm:gap-2 mb-1.5 sm:mb-2">
                    <a
                      href={repo.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-extrabold text-zinc-950 hover:text-brand-purple transition flex items-center gap-1 text-[9.5px] sm:text-xs md:text-base tracking-tight truncate cursor-pointer"
                    >
                      {repo.name}
                      <ArrowUpRight className="w-3 h-3 md:w-4 md:h-4 text-zinc-500 opacity-70 group-hover:opacity-100 group-hover:text-brand-purple transition duration-150 shrink-0" />
                    </a>
                    
                    <div className="flex items-center gap-1 shrink-0">
                      {/* Pulse Score pill */}
                      <div className={`flex items-center gap-0.5 text-[7px] sm:text-[8px] md:text-[9px] font-black font-mono border-2 rounded-full px-1.5 md:px-2 py-0.5 ${getPulseColorClass(pulseScore)}`}>
                        <span className={`w-1 md:w-1.5 h-1 md:h-1.5 rounded-full ${getPulseGlowClass(pulseScore)}`} />
                        <span>{pulseScore} Score</span>
                      </div>

                      {/* Pin/Unpin action */}
                      <button
                        onClick={(e) => togglePin(repo.id, e)}
                        className={`p-0.5 sm:p-1 rounded-md cursor-pointer transition shrink-0 ${
                          isPinned 
                            ? "text-brand-purple hover:bg-brand-purple/5" 
                            : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 opacity-0 group-hover:opacity-100"
                        }`}
                        title={isPinned ? "Unpin repository" : "Pin repository"}
                      >
                        <Pin className={`w-3 h-3 md:w-3.5 md:h-3.5 ${isPinned ? "fill-current" : ""}`} />
                      </button>
                    </div>
                  </div>

                  {/* Language badge */}
                  {repo.language && (
                    <div className="mb-1.5">
                      <span className="shrink-0 inline-flex items-center gap-1 text-[8px] md:text-[10px] font-extrabold font-mono text-zinc-800 bg-zinc-100 border border-zinc-200 rounded-full px-1.5 md:px-2.5 py-0.5">
                        <span className="w-1 md:w-1.5 h-1 md:h-1.5 rounded-full" style={{ backgroundColor: languageColors[repo.language] || "#7F8C8D" }} />
                        {repo.language}
                      </span>
                    </div>
                  )}

                  {/* Description */}
                  <p className="text-zinc-700 text-[8px] sm:text-[11px] md:text-xs line-clamp-2 leading-relaxed mb-2.5 sm:mb-3 min-h-[24px] sm:min-h-[30px] md:min-h-[40px] font-medium font-sans">
                    {repo.description || "No repository description recorded."}
                  </p>
                </div>

                {/* Bottom stats row */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-zinc-150 pt-2 sm:pt-3 md:pt-4 mt-2 sm:mt-3">
                  <div className="flex items-center gap-1.5 sm:gap-3 flex-wrap text-[9px] sm:text-[10px] text-zinc-700 font-mono font-bold">
                    <span className="flex items-center gap-0.5" title="GitHub Stars">
                      <Star className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-yellow-600 dark:text-yellow-400 fill-yellow-500/10" />
                      {repo.stars.toLocaleString()}
                    </span>
                    <span className="flex items-center gap-0.5" title="GitHub Forks">
                      <GitFork className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-zinc-600" />
                      {repo.forks.toLocaleString()}
                    </span>
                    <span className="flex items-center gap-0.5" title="Disk Size">
                      <Layers className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-zinc-600" />
                      {formatSize(repo.size)}
                    </span>
                    <span className="flex items-center gap-0.5 text-zinc-500" title="Last Updated">
                      <Calendar className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      {formatRelativeTime(repo.updatedAt)}
                    </span>
                  </div>

                  {/* Clone CLI tool and Analyze actions */}
                  <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto shrink-0">
                    <motion.button
                      whileHover={{ 
                        scale: 1.05, 
                        y: -1.5,
                        boxShadow: "0 4px 15px rgba(220, 247, 75, 0.6)",
                        filter: "brightness(1.05)"
                      }}
                      whileTap={{ scale: 0.95 }}
                      animate={{
                        boxShadow: [
                          "0 2px 6px rgba(220, 247, 75, 0.25)",
                          "0 2px 14px rgba(220, 247, 75, 0.6)",
                          "0 2px 6px rgba(220, 247, 75, 0.25)"
                        ],
                      }}
                      transition={{
                        boxShadow: {
                          repeat: Infinity,
                          duration: 3,
                          ease: "easeInOut"
                        },
                        scale: { type: "spring", stiffness: 450, damping: 14 },
                        y: { type: "spring", stiffness: 450, damping: 14 }
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        e.preventDefault();
                        handleAnalyzeRepo(repo);
                      }}
                      className="relative overflow-hidden flex items-center justify-center gap-1 h-8 sm:h-9 text-[9px] sm:text-[10px] text-black bg-brand-lime hover:bg-[#cbfb45] px-2.5 rounded-lg font-mono font-black border border-brand-lime/40 cursor-pointer select-none"
                      title="Run Gemini Code Bug Check"
                    >
                      <Sparkles className="w-2.5 h-2.5 text-black animate-spin [animation-duration:8s]" />
                      <span>Analyze</span>
                    </motion.button>

                    <motion.button
                      whileHover={{ 
                        scale: 1.05, 
                        y: -1.5,
                        boxShadow: "0 4px 15px rgba(24, 24, 27, 0.45)",
                        filter: "brightness(1.1)"
                      }}
                      whileTap={{ scale: 0.95 }}
                      animate={{
                        boxShadow: [
                          "0 2px 6px rgba(24, 24, 27, 0.15)",
                          "0 2px 14px rgba(24, 24, 27, 0.4)",
                          "0 2px 6px rgba(24, 24, 27, 0.15)"
                        ],
                      }}
                      transition={{
                        boxShadow: {
                          repeat: Infinity,
                          duration: 3,
                          ease: "easeInOut",
                          delay: 0.6
                        },
                        scale: { type: "spring", stiffness: 450, damping: 14 },
                        y: { type: "spring", stiffness: 450, damping: 14 }
                      }}
                      onClick={(e) => handleCopyClone(repo, e)}
                      className="relative overflow-hidden flex items-center justify-center gap-1 h-8 sm:h-9 text-[9px] sm:text-[10px] text-zinc-100 bg-zinc-900 hover:bg-zinc-800 px-2.5 rounded-lg font-mono font-black border border-zinc-700/50 cursor-pointer select-none"
                    >
                      {copiedId === repo.id ? (
                        <>
                          <Check className="w-2.5 h-2.5 text-emerald-400 font-bold animate-bounce" />
                          <span className="text-emerald-400">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-2.5 h-2.5 text-zinc-400" />
                          <span>Clone</span>
                        </>
                      )}
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white border-2 border-zinc-200 rounded-xl sm:rounded-[24px] py-12 sm:py-16 text-center text-zinc-700 font-mono font-bold shadow-sm">
          No repositories found matching your search.
        </div>
      )}

    </div>
  );
})
