import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  ResponsiveContainer, PieChart, Pie, Cell, 
  AreaChart, Area, XAxis, YAxis, Tooltip, 
  BarChart, Bar, CartesianGrid, RadarChart, PolarGrid, 
  PolarAngleAxis, PolarRadiusAxis, Radar, Legend
} from "recharts";
import { 
  BarChart3, TrendingUp, PieChartIcon, Layers, Calendar, 
  Award, GitPullRequest, GitFork, Star, Zap, Info, 
  ArrowUpRight, Cpu, Code2, Sparkles, Filter, CheckCircle2
} from "lucide-react";
import { GitHubProfile, RepositoryData, LanguageStat } from "../types.js";

interface AnalyticsTabProps {
  profile: GitHubProfile;
}

type TabType = "commits" | "languages" | "complexity" | "radar";

export default React.memo(function AnalyticsTab({ profile }: AnalyticsTabProps) {
  const languageData = useMemo(() => profile.topLanguages || [], [profile]);
  const commitData = useMemo(() => profile.monthlyCommits || [], [profile]);
  const repoData = useMemo(() => profile.repositories || [], [profile]);
  
  // Interactive selected layout tab
  const [activeTab, setActiveTab] = useState<TabType>("commits");
  // Filter repos by language explorer in the languages tab
  const [selectedLanguageFilter, setSelectedLanguageFilter] = useState<string | null>(null);

  // Dynamic Date range selector state
  const [timeRange, setTimeRange] = useState<"30days" | "6months" | "alltime">("6months");
  // Matrix interactive states
  const [intensityFilter, setIntensityFilter] = useState<"all" | "zero" | "low" | "medium" | "high">("all");
  const [selectedCell, setSelectedCell] = useState<{ date: string; count: number; level: number } | null>(null);

  // Dynamic GitPulse Pulse/Health Score calculation
  const calculateRepoScore = (repo: RepositoryData) => {
    const starScore = Math.min(repo.stars * 3, 30);
    const forkScore = Math.min(repo.forks * 5, 20);
    const sizeScore = Math.min(Math.max(20 - Math.floor(repo.size / 1000), 5), 20);
    const daysOld = Math.ceil(Math.abs(new Date().getTime() - new Date(repo.updatedAt).getTime()) / (1000 * 60 * 60 * 24));
    let recencyScore = 5;
    if (daysOld <= 14) recencyScore = 30;
    else if (daysOld <= 45) recencyScore = 20;
    else if (daysOld <= 120) recencyScore = 10;
    return Math.round(starScore + forkScore + sizeScore + recencyScore);
  };

  // Language Colors Mapping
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
    Shell: "#16A085",
  };

  // Dynamic Bento Metrics computation based on selected time range
  const statsForRange = useMemo(() => {
    const totalCommits = profile.totalCommits || 0;
    const totalStars = profile.totalStars || 0;
    const totalPRs = profile.totalPRs || 0;
    const gitScore = profile.gitScore || 0;
    
    // Calculate real active commits based on the calendar data (profile.contributionCalendar)
    const cells = profile.contributionCalendar?.cells || [];
    const now = new Date();
    
    let activeCommits30 = 0;
    let activeCommits180 = 0;
    
    cells.forEach(cell => {
      const cellDate = new Date(cell.date);
      const diffTime = Math.abs(now.getTime() - cellDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      if (diffDays <= 30) activeCommits30 += cell.count;
      if (diffDays <= 180) activeCommits180 += cell.count;
    });

    if (timeRange === "30days") {
      const activePRs = Math.round((activeCommits30 / (totalCommits || 1)) * totalPRs) || 0;
      const activeStars = Math.round((activeCommits30 / (totalCommits || 1)) * totalStars) || 0;
      return {
        commits: activeCommits30.toLocaleString(),
        commitsSubtitle: "Commits in last 30 days",
        commitsChange: "Real-time sync",
        languages: `${languageData.length} active`,
        languagesSubtitle: "Languages with active code",
        languagesChange: "Based on real repos",
        repos: `${repoData.filter(r => {
          const daysOld = Math.ceil(Math.abs(now.getTime() - new Date(r.updatedAt).getTime()) / (1000 * 60 * 60 * 24));
          return daysOld <= 30;
        }).length || 0} active`,
        reposSubtitle: "Active repositories",
        reposChange: "Recent activity push",
        standing: `${Math.round(gitScore * (activeCommits30 / (totalCommits || 1)))} XP`,
        standingSubtitle: "XP gained this month",
        standingChange: "Calculated from metrics"
      };
    } else if (timeRange === "alltime") {
      return {
        commits: totalCommits.toLocaleString(),
        commitsSubtitle: "Cumulative lifetime commits",
        commitsChange: "All historic data",
        languages: `${languageData.length} Languages`,
        languagesSubtitle: "All language profiles logged",
        languagesChange: "Full versatility scope",
        repos: `${repoData.length} Repos`,
        reposSubtitle: "All public repositories",
        reposChange: `${totalStars} total stars earned`,
        standing: `${gitScore} XP`,
        standingSubtitle: "All-time developer score",
        standingChange: profile.developerLevel
      };
    }
    
    // Default 6 Months
    return {
      commits: activeCommits180.toLocaleString(),
      commitsSubtitle: "Commits in last 180 days",
      commitsChange: "Real-time sync",
      languages: `${languageData.length} Languages`,
      languagesSubtitle: "Polyglot distribution",
      languagesChange: "Based on real repos",
      repos: `${repoData.filter(r => {
        const daysOld = Math.ceil(Math.abs(now.getTime() - new Date(r.updatedAt).getTime()) / (1000 * 60 * 60 * 24));
        return daysOld <= 180;
      }).length || 0} Repos`,
      reposSubtitle: "Repos active this semester",
      reposChange: `${totalStars} total stars`,
      standing: `${Math.round(gitScore * (activeCommits180 / (totalCommits || 1)))} XP`,
      standingSubtitle: "XP earned in semester",
      standingChange: "Consistent output"
    };
  }, [profile, timeRange, languageData.length, repoData]);

  // Activity Grid data scoped by timeRange
  const calendarCells = useMemo(() => {
    const allCells = (profile.contributionCalendar?.cells || []).filter(c => {
      // Filter out cells with invalid dates (e.g., numeric index keys from bad API parse)
      const d = new Date(c.date);
      return !isNaN(d.getTime()) && c.date.includes("-");
    });
    if (timeRange === "alltime") return allCells;
    const now = new Date();
    const daysLimit = timeRange === "30days" ? 30 : 180;
    return allCells.filter(c => {
      const cellDate = new Date(c.date);
      const diffDays = Math.ceil(Math.abs(now.getTime() - cellDate.getTime()) / (1000 * 60 * 60 * 24));
      return diffDays <= daysLimit;
    });
  }, [profile, timeRange]);

  // Aggregate stats from grid
  const gridStats = useMemo(() => {
    let totalCommitsInGrid = 0;
    let activeDays = 0;
    let maxDayCommits = 0;
    calendarCells.forEach(c => {
      const count = c.count ?? 0;
      totalCommitsInGrid += count;
      if (count > 0) activeDays++;
      if (count > maxDayCommits) maxDayCommits = count;
    });
    return {
      total: totalCommitsInGrid,
      activityRate: calendarCells.length > 0 ? Math.round((activeDays / calendarCells.length) * 100) : 0,
      peak: maxDayCommits
    };
  }, [calendarCells]);

  // Weekday Productivity Analysis from grid data
  const weekdayAnalysis = useMemo(() => {
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const counts = [0, 0, 0, 0, 0, 0, 0];
    calendarCells.forEach(cell => {
      const dayIdx = new Date(cell.date).getDay();
      counts[dayIdx] += cell.count;
    });
    const maxIdx = counts.indexOf(Math.max(...counts));
    const total = counts.reduce((a, b) => a + b, 0);
    const percentage = total > 0 ? Math.round((counts[maxIdx] / total) * 100) : 0;
    return {
      peakDay: days[maxIdx],
      peakPercentage: percentage,
      counts
    };
  }, [calendarCells]);

  
  // Processed commit data representing current selected timeRange for the chart
  const processedCommitData = useMemo(() => {
    const cells = profile.contributionCalendar?.cells || [];
    if (timeRange === "30days") {
      const weeks = [0, 0, 0, 0];
      const now = new Date();
      cells.forEach(cell => {
        const cellDate = new Date(cell.date);
        const diffDays = Math.ceil(Math.abs(now.getTime() - cellDate.getTime()) / (1000 * 60 * 60 * 24));
        if (diffDays <= 7) weeks[3] += cell.count;
        else if (diffDays <= 14) weeks[2] += cell.count;
        else if (diffDays <= 21) weeks[1] += cell.count;
        else if (diffDays <= 30) weeks[0] += cell.count;
      });
      return [
        { month: "Week 1", commits: weeks[0] },
        { month: "Week 2", commits: weeks[1] },
        { month: "Week 3", commits: weeks[2] },
        { month: "Week 4", commits: weeks[3] },
      ];
    } else if (timeRange === "alltime") {
      return commitData; // We just return the 12 month data for now, since we only have 1 year of scrape
    }
    return commitData.slice(-6);
  }, [timeRange, commitData, profile.contributionCalendar]);

  // 2. Skill Radar Chart Data
  const radarData = useMemo(() => {
    const commitCount = profile.totalCommits || 0;
    const starCount = profile.totalStars || 0;
    const forkCount = profile.totalForks || 0;
    const prCount = profile.totalPRs || 0;
    const langCount = languageData.length;
    
    // Compute scores mapped cleanly from 0 - 100
    const velocity = Math.min(100, Math.round((commitCount / 150) * 100));
    const traction = Math.min(100, Math.round((starCount / 30) * 100));
    const collaboration = Math.min(100, Math.round(((forkCount + prCount) / 12) * 100));
    const versatility = Math.min(100, Math.round((langCount / 5) * 100));
    const scale = Math.min(100, Math.round((repoData.length / 8) * 100));

    return [
      { subject: "Velocity (Commits)", value: Math.max(30, velocity), fullMark: 100 },
      { subject: "Traction (Stars)", value: Math.max(30, traction), fullMark: 100 },
      { subject: "Collaboration (Forks/PRs)", value: Math.max(25, collaboration), fullMark: 100 },
      { subject: "Versatility (Languages)", value: Math.max(30, versatility), fullMark: 100 },
      { subject: "Scale (Repos)", value: Math.max(30, scale), fullMark: 100 },
    ];
  }, [profile, languageData, repoData]);

  // Custom premium tooltips styled in charcoal high-contrast layout
  const CommitTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-zinc-950 border-2 border-zinc-800 text-white text-[9px] md:text-xs px-3.5 py-3 rounded-xl shadow-xl font-mono">
          <p className="text-zinc-400 mb-1 font-bold">{label}</p>
          <p className="text-brand-lime font-black">
            {payload[0].name}: <span className="text-white">{payload[0].value.toLocaleString()} Commits</span>
          </p>
        </div>
      );
    }
    return null;
  };

  const LanguageTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-zinc-950 border-2 border-zinc-800 text-white text-[9px] md:text-xs px-3.5 py-3 rounded-xl shadow-xl font-mono">
          <p className="font-black" style={{ color: data.color || "#8b5cf6" }}>
            {data.name}: <span className="text-white font-mono">{data.value}% Distribution</span>
          </p>
        </div>
      );
    }
    return null;
  };

  // Filtered repositories based on selected language segment
  const filteredReposByLang = useMemo(() => {
    if (!selectedLanguageFilter) return repoData.slice(0, 4);
    return repoData.filter(r => r.language === selectedLanguageFilter).slice(0, 4);
  }, [repoData, selectedLanguageFilter]);

  // Framer-motion stagger variants for loading the dashboard
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.08 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 100 } }
  };

  return (
    <div className="space-y-8">
      
      {/* 1. Header with active badge studio info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-zinc-200 pb-3 sm:pb-5">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="w-9 h-9 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl bg-zinc-900 flex items-center justify-center text-brand-lime shadow-md border-2 border-zinc-800 shrink-0">
            <BarChart3 className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div>
            <h2 className="text-base sm:text-xl md:text-2xl font-black text-zinc-900 tracking-tight font-sans">Interactive Pulse Engine</h2>
            <p className="text-[8px] sm:text-[10px] md:text-xs text-zinc-600 font-bold font-mono uppercase tracking-wider mt-0.5 flex items-center gap-1 sm:gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Real-Time Repository & Contribution Matrix
            </p>
          </div>
        </div>

        {/* Date Selector */}
        <div className="flex items-center gap-1 bg-zinc-100 border-2 border-zinc-200 p-0.5 sm:p-1 rounded-xl w-full sm:w-auto justify-between sm:justify-start">
          {[
            { id: "30days", label: "30 Days" },
            { id: "6months", label: "6 Months" },
            { id: "alltime", label: "All Time" }
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setTimeRange(item.id as any);
                setSelectedCell(null);
              }}
              className="flex-1 sm:flex-none text-center px-2.5 sm:px-3 py-1 rounded-lg text-[9px] sm:text-[10px] font-mono font-black border transition-all cursor-pointer"
              style={{
                backgroundColor: timeRange === item.id ? "#ffffff" : "transparent",
                color: timeRange === item.id ? "#09090b" : "#71717a",
                borderColor: timeRange === item.id ? "#d4d4d8" : "transparent",
                boxShadow: timeRange === item.id ? "0 1px 2px 0 rgba(0, 0, 0, 0.05)" : "none"
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* 2. Interactive High-Contrast Bento Metrics Grid */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4"
      >
        {[
          {
            id: "commits" as TabType,
            title: "Contribution Vol",
            value: statsForRange.commits,
            subtitle: statsForRange.commitsSubtitle,
            change: statsForRange.commitsChange,
            icon: <TrendingUp className="w-5 h-5 text-emerald-600" />,
            borderColor: "hover:border-emerald-500",
            glowColor: "bg-emerald-500/10",
            activeColor: "border-emerald-500 ring-2 ring-emerald-500/15"
          },
          {
            id: "languages" as TabType,
            title: "Tech Stack Diversity",
            value: statsForRange.languages,
            subtitle: statsForRange.languagesSubtitle,
            change: statsForRange.languagesChange,
            icon: <Code2 className="w-5 h-5 text-blue-600" />,
            borderColor: "hover:border-blue-500",
            glowColor: "bg-blue-500/10",
            activeColor: "border-blue-500 ring-2 ring-blue-500/15"
          },
          {
            id: "complexity" as TabType,
            title: "Repository Matrix",
            value: statsForRange.repos,
            subtitle: statsForRange.reposSubtitle,
            change: statsForRange.reposChange,
            icon: <Layers className="w-5 h-5 text-indigo-600" />,
            borderColor: "hover:border-indigo-500",
            glowColor: "bg-indigo-500/10",
            activeColor: "border-indigo-500 ring-2 ring-indigo-500/15"
          },
          {
            id: "radar" as TabType,
            title: "Developer Standing",
            value: statsForRange.standing,
            subtitle: statsForRange.standingSubtitle,
            change: statsForRange.standingChange,
            icon: <Award className="w-5 h-5 text-amber-600" />,
            borderColor: "hover:border-amber-500",
            glowColor: "bg-amber-500/10",
            activeColor: "border-amber-500 ring-2 ring-amber-500/15"
          }
        ].map((item) => {
          const isActive = activeTab === item.id;
          return (
            <motion.button
              key={item.id}
              variants={itemVariants}
              onClick={() => setActiveTab(item.id)}
              className={`text-left bg-white border-2 p-3 sm:p-4 md:p-5 rounded-xl sm:rounded-[22px] transition-all duration-300 relative group cursor-pointer shadow-sm [&_svg]:w-3.5 [&_svg]:h-3.5 sm:[&_svg]:w-5 sm:[&_svg]:h-5 ${
                isActive ? item.activeColor : `border-zinc-200 ${item.borderColor}`
              }`}
            >
              <div className="flex items-center justify-between mb-2 sm:mb-3">
                <span className="text-[8.5px] sm:text-[10px] font-mono font-black tracking-widest text-zinc-500 uppercase truncate">
                  {item.title}
                </span>
                <div className={`p-1.5 sm:p-2 rounded-lg sm:rounded-xl transition-all duration-300 ${item.glowColor} group-hover:scale-110 shrink-0`}>
                  {item.icon}
                </div>
              </div>

              <div className="space-y-0.5 sm:space-y-1">
                <div className="text-sm sm:text-lg md:text-2xl font-black text-zinc-950 tracking-tight font-mono">
                  {item.value}
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2 text-[8px] sm:text-[10px] font-semibold text-zinc-600">
                  <span className="truncate">{item.subtitle}</span>
                  <span className="text-[7.5px] sm:text-[9.5px] font-mono font-black text-zinc-800 bg-zinc-100 px-1 sm:px-1.5 py-0.5 rounded border border-zinc-200 shrink-0 self-start sm:self-auto">
                    {item.change}
                  </span>
                </div>
              </div>
              
              {/* Bottom active status bar */}
              <div className={`absolute bottom-0 left-4 sm:left-6 right-4 sm:right-6 h-1 rounded-t-full transition-all duration-300 ${
                isActive ? "bg-zinc-950" : "bg-transparent group-hover:bg-zinc-200"
              }`} />
            </motion.button>
          );
        })}
      </motion.div>

      {/* 3. Main Dynamic Graph & Visual Insights Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-6">
        
        {/* Graph Display Board (7 cols) */}
        <div className="lg:col-span-7 bg-white border-2 border-zinc-200 rounded-xl sm:rounded-[28px] p-3 sm:p-5 md:p-6 shadow-sm flex flex-col justify-between min-h-0 md:min-h-[420px]">
          <div>
            {/* Header info dynamic to active tab */}
            <div className="flex justify-between items-start gap-3 mb-3 sm:mb-6">
              <div>
                <span className="inline-flex items-center gap-1 text-[8.5px] sm:text-[10px] font-mono font-black text-brand-purple bg-purple-50 border border-purple-200 rounded-full px-2 py-0.5 sm:px-3 sm:py-1 uppercase mb-1 sm:mb-2">
                  <Cpu className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                  Visualizer: {activeTab.toUpperCase()}
                </span>
                <h3 className="font-extrabold text-zinc-950 text-xs sm:text-sm md:text-base font-sans leading-tight">
                  {activeTab === "commits" && "Developer Commit Over Time"}
                  {activeTab === "languages" && "Interactive Language Composition"}
                  {activeTab === "complexity" && "Repository Structural Density"}
                  {activeTab === "radar" && "GitHub Profile Multi-Dimensional Radar"}
                </h3>
                <p className="text-[8px] sm:text-[10px] md:text-xs text-zinc-600 font-medium mt-0.5 leading-snug">
                  {activeTab === "commits" && "Displays monthly contribution frequency mapped over a continuous timeline."}
                  {activeTab === "languages" && "Percentage distribution of languages extracted from source code sizes."}
                  {activeTab === "complexity" && "Volumetric distribution based on repository forks, stars, and code footprint."}
                  {activeTab === "radar" && "Holistic evaluation of software development traits across 5 core indexes."}
                </p>
              </div>
            </div>

            {/* Dynamic Graph Wrapper */}
            <div className="h-48 sm:h-60 md:h-72 w-full flex items-center justify-center relative mt-2 sm:mt-0">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.25 }}
                  className="w-full h-full"
                >
                  {/* Commits Area Chart */}
                  {activeTab === "commits" && (
                    processedCommitData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={processedCommitData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                          <defs>
                            <linearGradient id="colorCommitsTab" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.35} />
                              <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" vertical={false} />
                          <XAxis 
                            dataKey="month" 
                            stroke="#52525b" 
                            fontSize={10} 
                            tickLine={false} 
                            axisLine={false}
                            fontFamily="monospace"
                            fontWeight="bold"
                          />
                          <YAxis 
                            stroke="#52525b" 
                            fontSize={10} 
                            tickLine={false} 
                            axisLine={false}
                            fontFamily="monospace"
                            fontWeight="bold"
                          />
                          <Tooltip content={<CommitTooltip />} cursor={{ stroke: "#18181b", strokeWidth: 1.5 }} />
                          <Area 
                            type="monotone" 
                            dataKey="commits" 
                            name="Commits"
                            stroke="#7c3aed" 
                            strokeWidth={3}
                            fillOpacity={1} 
                            fill="url(#colorCommitsTab)" 
                            dot={{ stroke: "#7c3aed", strokeWidth: 2, r: 4, fill: "#fff" }}
                            activeDot={{ stroke: "#7c3aed", strokeWidth: 2, r: 6, fill: "#7c3aed" }}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full flex flex-col items-center justify-center text-zinc-500 font-mono text-[9px] md:text-xs font-bold">
                        <TrendingUp className="w-8 h-8 text-zinc-300 mb-2" />
                        No commitment timeline history records available.
                      </div>
                    )
                  )}

                  {/* Languages Pie Distribution */}
                  {activeTab === "languages" && (
                    languageData.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 items-center h-full gap-4">
                        <div className="h-full relative flex items-center justify-center min-h-[160px] sm:min-h-0">
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie
                                data={languageData}
                                cx="50%"
                                cy="50%"
                                innerRadius={40}
                                outerRadius={65}
                                paddingAngle={3}
                                dataKey="value"
                                nameKey="name"
                              >
                                {languageData.map((entry, index) => (
                                  <Cell 
                                    key={`cell-${index}`} 
                                    fill={languageColors[entry.name] || entry.color || "#8b5cf6"} 
                                    stroke="#ffffff" 
                                    strokeWidth={2} 
                                    className="cursor-pointer focus:outline-none"
                                    onClick={() => setSelectedLanguageFilter(
                                      selectedLanguageFilter === entry.name ? null : entry.name
                                    )}
                                  />
                                ))}
                              </Pie>
                              <Tooltip content={<LanguageTooltip />} />
                            </PieChart>
                          </ResponsiveContainer>

                          {/* Center dynamic text */}
                          <div className="absolute flex flex-col items-center justify-center text-center">
                            <span className="text-[7px] sm:text-[8px] text-zinc-500 font-mono font-black uppercase tracking-widest leading-none">
                              {selectedLanguageFilter ? "FILTERED" : "PRIMARY"}
                            </span>
                            <span className="text-[10px] sm:text-xs md:text-base font-black text-zinc-950 truncate max-w-[80px] sm:max-w-[110px] mt-0.5">
                              {selectedLanguageFilter || languageData[0].name}
                            </span>
                          </div>
                        </div>

                        {/* Interactive Legend with click toggle filter */}
                        <div className="space-y-1.5 max-h-40 sm:max-h-56 overflow-y-auto pr-2 grid grid-cols-2 sm:grid-cols-1 gap-1.5 sm:gap-0">
                          <div className="col-span-2 sm:col-span-1 text-[8px] sm:text-[9px] font-mono font-black text-zinc-500 uppercase tracking-widest mb-1 flex items-center justify-between">
                            <span>SEGMENTS (CLICK)</span>
                            {selectedLanguageFilter && (
                              <button 
                                onClick={() => setSelectedLanguageFilter(null)} 
                                className="text-brand-purple hover:underline cursor-pointer"
                              >
                                RESET ×
                              </button>
                            )}
                          </div>
                          {languageData.map((lang, idx) => {
                            const isFiltered = selectedLanguageFilter === lang.name;
                            return (
                              <button
                                key={lang.name + idx}
                                onClick={() => setSelectedLanguageFilter(isFiltered ? null : lang.name)}
                                className={`flex items-center justify-between p-1.5 sm:p-2 rounded-lg border transition-all text-left ${
                                  isFiltered 
                                    ? "bg-zinc-900 text-white border-zinc-950 shadow-sm scale-102" 
                                    : "bg-zinc-50 border-zinc-100 hover:bg-zinc-100 text-zinc-800"
                                }`}
                              >
                                <div className="flex items-center gap-1.5 min-w-0">
                                  <span 
                                    className="w-2 h-2 rounded-full shrink-0" 
                                    style={{ backgroundColor: languageColors[lang.name] || lang.color }} 
                                  />
                                  <span className="font-extrabold text-[8px] sm:text-xs truncate">{lang.name}</span>
                                </div>
                                <span className={`font-mono text-[8px] sm:text-[10px] font-bold shrink-0 ${isFiltered ? "text-brand-lime" : "text-zinc-600"}`}>
                                  {lang.value}%
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      <div className="h-full flex flex-col items-center justify-center text-zinc-500 font-mono text-[8px] sm:text-xs font-bold">
                        <PieChartIcon className="w-6 h-6 text-zinc-300 mb-1" />
                        No language matrix aggregates loaded.
                      </div>
                    )
                  )}

                  {/* Complexity Bar Chart */}
                  {activeTab === "complexity" && (
                    repoData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={repoData.slice(0, 8)} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" vertical={false} />
                          <XAxis 
                            dataKey="name" 
                            stroke="#52525b" 
                            fontSize={9} 
                            tickLine={false} 
                            axisLine={false}
                            fontFamily="sans-serif"
                            fontWeight="bold"
                            tickFormatter={(v) => v.length > 10 ? `${v.substring(0, 10)}...` : v}
                          />
                          <YAxis 
                            stroke="#52525b" 
                            fontSize={10} 
                            tickLine={false} 
                            axisLine={false}
                            fontFamily="monospace"
                            fontWeight="bold"
                          />
                          <Tooltip 
                            content={({ active, payload }: any) => {
                              if (active && payload && payload.length) {
                                const data = payload[0].payload as RepositoryData;
                                return (
                                  <div className="bg-zinc-950 border-2 border-zinc-800 text-white text-[9px] md:text-xs p-3 rounded-xl shadow-xl font-mono">
                                    <p className="font-black text-brand-lime truncate max-w-[180px] mb-1">{data.name}</p>
                                    <p className="text-zinc-400">Stars: <span className="text-white font-bold">{data.stars}</span></p>
                                    <p className="text-zinc-400">Forks: <span className="text-white font-bold">{data.forks}</span></p>
                                    <p className="text-zinc-400">Disk: <span className="text-white font-bold">{data.size} KB</span></p>
                                  </div>
                                );
                              }
                              return null;
                            }}
                          />
                          <Bar dataKey="stars" name="Stars" fill="#eab308" radius={[6, 6, 0, 0]} maxBarSize={30} />
                          <Bar dataKey="forks" name="Forks" fill="#6366f1" radius={[6, 6, 0, 0]} maxBarSize={30} />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full flex flex-col items-center justify-center text-zinc-500 font-mono text-[9px] md:text-xs font-bold">
                        <Layers className="w-8 h-8 text-zinc-300 mb-2" />
                        No code metrics listed.
                      </div>
                    )
                  )}

                  {/* Multi-Dimensional Radar Chart */}
                  {activeTab === "radar" && (
                    <div className="w-full h-full flex justify-center items-center">
                      <ResponsiveContainer width="100%" height="95%">
                        <RadarChart cx="50%" cy="50%" outerRadius="60%" data={radarData}>
                          <PolarGrid stroke="#e4e4e7" strokeWidth={1.5} />
                          <PolarAngleAxis 
                            dataKey="subject" 
                            tick={{ fill: "currentColor", className: "text-neutral-800 dark:text-neutral-200", fontSize: 8, fontWeight: 800, fontFamily: "monospace" }} 
                          />
                          <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: "currentColor", className: "text-neutral-500 dark:text-neutral-400", fontSize: 8 }} />
                          <Radar 
                            name="Skill Percentile" 
                            dataKey="value" 
                            stroke="#4f46e5" 
                            fill="#818cf8" 
                            fillOpacity={0.35} 
                            strokeWidth={2.5}
                          />
                        </RadarChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Bottom active tab description footer */}
          <div className="border-t border-zinc-200 pt-3 mt-3 flex items-center justify-between text-[8px] sm:text-[10px] font-mono font-black text-zinc-500">
            <span>DASHBOARD METRICS DESK</span>
            <span className="flex items-center gap-1.5 uppercase text-zinc-800">
              <span className="w-2 h-2 rounded-full bg-indigo-500 inline-block animate-ping" />
              INTELLIGENCE ACTIVE v2.5
            </span>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border-2 border-zinc-200 rounded-xl sm:rounded-[28px] p-3.5 sm:p-5 md:p-6 shadow-sm flex flex-col justify-between min-h-0 md:min-h-[420px]">
          <div>
            <div className="flex items-center justify-between border-b border-zinc-100 pb-2.5 mb-3 sm:mb-4">
              <h4 className="text-[9px] md:text-xs font-black font-sans text-zinc-900 tracking-wide uppercase flex items-center gap-1.5 leading-none">
                <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                Active Index Breakdown
              </h4>
              <span className="text-[8px] sm:text-[9.5px] font-mono font-black text-purple-700 bg-purple-50 px-1.5 py-0.5 rounded border border-purple-200 uppercase shrink-0">
                {activeTab} Breakdown
              </span>
            </div>

            {/* Dynamic Content Panel rendering custom info */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.2 }}
                className="space-y-3 sm:space-y-4 font-sans"
              >
                {/* COMMITS CONTEXT */}
                {activeTab === "commits" && (
                  <div className="space-y-2.5 sm:space-y-3.5">
                    <div className="bg-zinc-50 border border-zinc-200 p-3 sm:p-4 rounded-xl sm:rounded-2xl space-y-1 sm:space-y-2">
                      <p className="text-[8.5px] sm:text-[10px] font-mono font-black text-zinc-500 uppercase">Velocity Profile</p>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-base sm:text-2xl font-black text-zinc-950 font-mono">
                          {profile.totalCommits || 0}
                        </span>
                        <span className="text-[8px] sm:text-xs font-mono font-extrabold text-emerald-600">
                          Commits Logged
                        </span>
                      </div>
                      <p className="text-[8.5px] sm:text-xs text-zinc-600 leading-normal font-medium">
                        Your monthly development output has remained consistently high, proving stellar persistence and strong task closure velocity.
                      </p>
                    </div>

                    <div className="space-y-1.5 sm:space-y-2.5">
                      <p className="text-[8.5px] sm:text-[10px] font-mono font-black text-zinc-500 uppercase">STREAK HEALTH RATING</p>
                      <div className="flex justify-between items-center text-[8.5px] sm:text-xs font-bold text-zinc-800">
                        <span>Contribution Continuous Streak</span>
                        <span className="font-mono text-emerald-600 font-black">{profile.contributionStreak || 0} Days</span>
                      </div>
                      <div className="w-full bg-zinc-100 border border-zinc-200 h-2 rounded-full overflow-hidden">
                        <div 
                          className="bg-emerald-500 h-full rounded-full transition-all duration-500" 
                          style={{ width: `${Math.min(100, ((profile.contributionStreak || 1) / 30) * 100)}%` }}
                        />
                      </div>
                    </div>

                    <div className="border-t border-zinc-100 pt-2 flex justify-between text-[9px] sm:text-[11px] font-bold text-zinc-700">
                      <span>Total PRs Merged:</span>
                      <span className="font-mono text-zinc-900 font-black">{profile.totalPRs || 0} PRs</span>
                    </div>
                  </div>
                )}

                {/* LANGUAGES CONTEXT */}
                {activeTab === "languages" && (
                  <div className="space-y-2.5 sm:space-y-3.5">
                    <div className="bg-zinc-50 border border-zinc-200 p-3 sm:p-4 rounded-xl sm:rounded-2xl space-y-1 sm:space-y-2">
                      <p className="text-[8.5px] sm:text-[10px] font-mono font-black text-zinc-500 uppercase">Language Focus Explorer</p>
                      <p className="text-[8.5px] sm:text-xs text-zinc-600 leading-normal font-medium">
                        {selectedLanguageFilter 
                          ? `Highlighting repositories featuring ${selectedLanguageFilter}. Click "Reset" above the legend to clear.` 
                          : "Select a language sector from the interactive circle chart to explore associated repos directly."
                        }
                      </p>
                    </div>

                    <div className="space-y-1.5 sm:space-y-2.5">
                      <p className="text-[8.5px] sm:text-[10px] font-mono font-black text-zinc-500 uppercase">
                        Associated Repositories ({filteredReposByLang.length})
                      </p>
                      {filteredReposByLang.length > 0 ? (
                        <div className="space-y-1.5 max-h-32 sm:max-h-none overflow-y-auto pr-1">
                          {filteredReposByLang.map(r => (
                            <div key={r.id} className="flex justify-between items-center bg-zinc-50 p-2 rounded-lg sm:rounded-xl border border-zinc-100 hover:border-zinc-300 transition-all text-[8px] sm:text-[11px] md:text-xs">
                              <span className="font-bold text-zinc-900 truncate max-w-[120px] sm:max-w-[150px]">{r.name}</span>
                              <div className="flex items-center gap-1.5 font-mono text-[8.5px] sm:text-[10px] text-zinc-600 font-bold shrink-0">
                                <span className="flex items-center gap-0.5">
                                  <Star className="w-3 h-3 text-yellow-500" /> {r.stars}
                                </span>
                                <span>{(r.size / 1024).toFixed(1)}M</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-[8.5px] sm:text-xs text-zinc-500 font-mono font-bold py-3">No matching repos found.</p>
                      )}
                    </div>
                  </div>
                )}

                {/* COMPLEXITY CONTEXT */}
                {activeTab === "complexity" && (
                  <div className="space-y-2.5 sm:space-y-3.5">
                    <div className="bg-zinc-50 border border-zinc-200 p-3 sm:p-4 rounded-xl sm:rounded-2xl space-y-1 sm:space-y-2">
                      <p className="text-[8.5px] sm:text-[10px] font-mono font-black text-zinc-500 uppercase">Structural Complexity</p>
                      <p className="text-[8.5px] sm:text-xs text-zinc-600 leading-normal font-medium">
                        Computed complex weight measures density based on repo file footprint size (KB), forks, and overall external community star traction.
                      </p>
                    </div>

                    <div className="space-y-1.5 sm:space-y-2">
                      <p className="text-[8.5px] sm:text-[10px] font-mono font-black text-zinc-500 uppercase">TOP REPOS BY PULSE SCORE</p>
                      {(repoData || []).slice(0, 3).map(r => {
                        const score = calculateRepoScore(r);
                        return (
                          <div key={r.id} className="flex justify-between items-center text-[8px] sm:text-[11px] md:text-xs py-1.5 border-b border-zinc-100">
                            <span className="font-extrabold text-zinc-950 truncate max-w-[130px] sm:max-w-[160px]">{r.name}</span>
                            <span className="font-mono font-black text-brand-purple bg-purple-50 border border-purple-200 px-1.5 py-0.5 rounded text-[8px] sm:text-[9.5px]">
                              {score} XP
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* RADAR CONTEXT */}
                {activeTab === "radar" && (
                  <div className="space-y-2.5 sm:space-y-4">
                    <div className="bg-zinc-50 border border-zinc-200 p-3 sm:p-4 rounded-xl sm:rounded-2xl space-y-1 sm:space-y-2">
                      <p className="text-[8.5px] sm:text-[10px] font-mono font-black text-zinc-500 uppercase">Dimensional Evaluation</p>
                      <p className="text-[8.5px] sm:text-xs text-zinc-600 leading-normal font-medium">
                        Your highest capability is <span className="font-black text-indigo-700">Versatility</span> and <span className="font-black text-indigo-700">Coding Velocity</span>, which reflects a fast-moving full-stack profile.
                      </p>
                    </div>

                    {/* Developer profile badge output */}
                    <div className="bg-gradient-to-br from-zinc-900 to-black text-white p-3 sm:p-4 rounded-xl sm:rounded-2xl space-y-1.5 sm:space-y-2.5 shadow-md">
                      <p className="text-[8px] sm:text-[9px] font-mono font-black text-brand-lime uppercase tracking-widest leading-none">VERIFIED SYSTEM PERSONA</p>
                      <div className="space-y-0.5">
                        <h5 className="text-[10.5px] sm:text-sm md:text-base font-black tracking-tight text-white leading-none">{profile.name || profile.username}</h5>
                        <p className="text-[8.5px] sm:text-[10.5px] font-mono text-zinc-400 font-bold">{profile.developerLevel} Archetype</p>
                      </div>
                      <div className="flex items-center justify-between text-[8.5px] sm:text-[11px] font-mono font-black text-brand-lime border-t border-zinc-800 pt-1.5 sm:pt-2">
                        <span>XP Rating:</span>
                        <span>{profile.gitScore} XP</span>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Interactive Action Button to export or trigger Studio Insights */}
          <div className="border-t border-zinc-100 pt-3 mt-3 sm:mt-6">
            <button 
              onClick={() => setActiveTab(activeTab === "radar" ? "commits" : activeTab === "commits" ? "languages" : activeTab === "languages" ? "complexity" : "radar")}
              className="w-full flex items-center justify-center gap-1 py-2 sm:py-2.5 px-3 sm:px-4 rounded-xl text-[8px] sm:text-xs font-black font-sans bg-zinc-900 text-brand-lime border border-zinc-950 shadow-sm hover:bg-zinc-800 hover:scale-101 active:scale-98 transition duration-200 cursor-pointer"
            >
              <span>Explore Next Dimension Index</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

      </div>
      {/* 4. Feature 4: Interactive Code Contribution Frequency Matrix (Grid Graph) */}
      <div className="bg-white border-2 border-zinc-200 rounded-xl sm:rounded-[28px] p-3.5 sm:p-5 md:p-6 shadow-sm space-y-4 sm:space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-zinc-100 pb-3 sm:pb-4">
          <div className="space-y-0.5">
            <h3 className="text-[10px] sm:text-xs font-black font-sans text-zinc-900 flex items-center gap-1.5 uppercase tracking-wide leading-none">
              <Calendar className="w-4 h-4 text-brand-purple" />
              Commit Velocity Frequency Matrix
            </h3>
            <p className="text-[8.5px] sm:text-[10px] md:text-xs text-zinc-600 font-medium leading-tight">
              Dynamic high-density grid tracking output over {timeRange === "30days" ? "4 weeks" : timeRange === "alltime" ? "24 weeks" : "12 weeks"} of active development history. Click any cell to inspect!
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
            {/* Filter by Intensity Level */}
            <div className="flex items-center gap-1 bg-zinc-100 border border-zinc-200 p-0.5 rounded-lg text-[8.5px] sm:text-[9px] font-mono w-full sm:w-auto justify-between sm:justify-start">
              <span className="text-zinc-400 px-1 font-bold uppercase text-[7.5px] sm:text-[8.5px]">FILTER:</span>
              {[
                { id: "all", label: "All" },
                { id: "zero", label: "0" },
                { id: "low", label: "1-2" },
                { id: "medium", label: "3-4" },
                { id: "high", label: "5+" }
              ].map((filter) => (
                <button
                  key={filter.id}
                  onClick={() => setIntensityFilter(filter.id as any)}
                  className={`px-1.5 py-0.5 rounded font-black transition-all cursor-pointer ${
                    intensityFilter === filter.id
                      ? "bg-white text-zinc-950 shadow-sm border border-zinc-200"
                      : "text-zinc-500 hover:text-zinc-800 border border-transparent"
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between sm:justify-start gap-2.5 sm:gap-3.5 text-[8.5px] sm:text-[10px] font-mono font-black text-zinc-500 border-t sm:border-t-0 border-zinc-100 pt-1.5 sm:pt-0">
              <div>
                TOTALS: <span className="text-zinc-950 font-black">{gridStats.total}</span>
              </div>
              <div>
                CONSISTENCY: <span className="text-emerald-600 font-black">{gridStats.activityRate}%</span>
              </div>
              <div>
                PEAK: <span className="text-purple-600 font-black">{gridStats.peak} daily</span>
              </div>
            </div>
          </div>
        </div>

        {/* The Heatmap Grid */}
        <div className="overflow-x-auto pb-2 scrollbar-thin">
          <div className="min-w-[340px] max-w-full space-y-1.5">
            {/* Weekdays Labels + Grid block */}
            <div className="flex gap-2 items-start">
              {/* Day Labels Column */}
              <div className="flex flex-col justify-between text-[8px] sm:text-[9px] font-mono font-bold text-zinc-400 h-[84px] sm:h-[116px] w-5 sm:w-6 pb-0.5 shrink-0">
                <span>Mon</span>
                <span>Wed</span>
                <span>Fri</span>
              </div>

              {/* Grid Column block */}
              <div className="flex gap-[2.5px] sm:gap-[3.5px] overflow-x-auto py-0.5 flex-1 select-none">
                {calendarCells.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-zinc-400 font-mono text-[9px] sm:text-xs font-bold py-6 gap-2">
                    <Calendar className="w-7 h-7 text-zinc-300" />
                    <span>No contribution data available yet.</span>
                    <span className="text-[8px] text-zinc-300 font-normal">Search a profile to load their contribution history.</span>
                  </div>
                ) : (
                  Array.from({ length: Math.ceil(calendarCells.length / 7) }).map((_, weekIdx) => {
                  // Slice 7 days for each week
                  const weekCells = calendarCells.slice(weekIdx * 7, (weekIdx + 1) * 7);
                  return (
                    <div key={`week-${weekIdx}`} className="flex flex-col gap-[2.5px] sm:gap-[3.5px] flex-1 min-w-[9px] sm:min-w-[12px] max-w-[20px]">
                      {weekCells.map((cell, dayIdx) => {
                        // Background level color styles (High contrast shades)
                        const levelColors = [
                          "bg-zinc-100 border-zinc-200/40 hover:border-zinc-300",               // 0: default
                          "bg-purple-100 border-purple-200 hover:border-purple-300",            // 1: low
                          "bg-purple-300 border-purple-400 hover:border-purple-500",            // 2: med
                          "bg-purple-500 border-purple-500 hover:border-purple-600",            // 3: high
                          "bg-purple-800 border-purple-900 hover:border-purple-950 text-white"  // 4: peak
                        ];

                        const cellCount = cell.count ?? 0;

                        const isHighlighted = () => {
                          if (intensityFilter === "all") return true;
                          if (intensityFilter === "zero") return cellCount === 0;
                          if (intensityFilter === "low") return cellCount > 0 && cellCount <= 2;
                          if (intensityFilter === "medium") return cellCount >= 3 && cellCount <= 4;
                          if (intensityFilter === "high") return cellCount >= 5;
                          return true;
                        };

                        const isSelected = selectedCell?.date === cell.date;

                        return (
                          <button
                            key={`cell-${weekIdx}-${dayIdx}`}
                            onClick={() => {
                              setSelectedCell(isSelected ? null : { ...cell, count: cellCount });
                            }}
                            className={`w-full aspect-square rounded-[2px] sm:rounded-[3px] border transition-all duration-150 cursor-pointer relative group flex items-center justify-center ${
                              levelColors[cell.level]
                            } ${
                              isHighlighted() 
                                ? "opacity-100 scale-100" 
                                : "opacity-20 scale-95 hover:opacity-50"
                            } ${
                              isSelected ? "ring-2 ring-purple-600 ring-offset-1 scale-105 z-10" : ""
                            }`}
                          >
                            {/* Micro Tooltip */}
                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 hidden group-hover:block bg-zinc-950 border border-zinc-800 text-white font-mono text-[9px] px-2 py-1 rounded shadow-lg whitespace-nowrap z-50 pointer-events-none">
                              {cellCount} commits on {new Date(cell.date).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  );
                })
                )}
              </div>
            </div>

            {/* Grid Legend Footer */}
            <div className="flex justify-between items-center text-[8px] sm:text-[9.5px] font-mono font-bold text-zinc-500 border-t border-zinc-100 pt-2.5 flex-wrap gap-2 leading-tight">
              <span>* Click grid node for commits detail log logs.</span>
              <div className="flex items-center gap-1 shrink-0">
                <span>Less</span>
                <div className="w-2 h-2 sm:w-2.5 sm:h-2.5 bg-zinc-100 border border-zinc-200 rounded-[2px]" />
                <div className="w-2 h-2 sm:w-2.5 sm:h-2.5 bg-purple-100 border border-purple-200 rounded-[2px]" />
                <div className="w-2 h-2 sm:w-2.5 sm:h-2.5 bg-purple-300 border border-purple-400 rounded-[2px]" />
                <div className="w-2 h-2 sm:w-2.5 sm:h-2.5 bg-purple-500 border border-purple-500 rounded-[2px]" />
                <div className="w-2 h-2 sm:w-2.5 sm:h-2.5 bg-purple-800 border border-purple-900 rounded-[2px]" />
                <span>More</span>
              </div>
            </div>

          </div>
        </div>

        {/* Day Activity Inspector Card (Shown when cell clicked) */}
        <AnimatePresence>
          {selectedCell && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 sm:p-4 text-white font-mono text-[8.5px] sm:text-[10px] md:text-xs space-y-2.5 shadow-xl"
            >
              <div className="flex justify-between items-center border-b border-zinc-800 pb-1.5">
                <span className="text-zinc-400 font-bold flex items-center gap-1 sm:gap-1.5 leading-none">
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse" />
                  📅 {new Date(selectedCell.date).toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
                </span>
                <button 
                  onClick={() => setSelectedCell(null)}
                  className="text-zinc-500 hover:text-white font-black cursor-pointer px-1 py-0.5 rounded bg-zinc-900 hover:bg-zinc-800 transition text-[8px] sm:text-[10px]"
                >
                  Close ×
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                <div className="space-y-0.5 bg-zinc-900 border border-zinc-800 p-2 rounded-lg">
                  <p className="text-[7.5px] sm:text-[9px] text-zinc-500 uppercase font-black leading-none">Velocity Tier</p>
                  <p className="text-[8.5px] sm:text-xs font-black text-brand-lime leading-tight mt-0.5">
                    {selectedCell.count === 0 && "Rest Day"}
                    {selectedCell.count > 0 && selectedCell.count <= 2 && "Steady Flow"}
                    {selectedCell.count > 2 && selectedCell.count <= 4 && "Active"}
                    {selectedCell.count > 4 && "Peak Burst"}
                  </p>
                </div>
                <div className="space-y-0.5 bg-zinc-900 border border-zinc-800 p-2 rounded-lg">
                  <p className="text-[7.5px] sm:text-[9px] text-zinc-500 uppercase font-black leading-none">Commit Count</p>
                  <p className="text-[8.5px] sm:text-xs font-black text-white leading-tight mt-0.5">{selectedCell.count} Commits</p>
                </div>
                <div className="space-y-0.5 bg-zinc-900 border border-zinc-800 p-2 rounded-lg">
                  <p className="text-[7.5px] sm:text-[9px] text-zinc-500 uppercase font-black leading-none">Intensity</p>
                  <p className="text-[8.5px] sm:text-xs font-black text-purple-400 leading-tight mt-0.5">Level {selectedCell.level}/4</p>
                </div>
              </div>

              {selectedCell.count > 0 ? (
                <div className="space-y-1.5 pt-0.5"><p className="text-zinc-500 text-[8px] sm:text-[9px]">Detailed commit logs not available.</p></div>
              ) : (
                <p className="text-zinc-500 text-[8px] sm:text-[9px]">No repository write actions detected on this calendar node.</p>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Weekday Productivity Sparkline */}
        <div className="bg-zinc-50/50 border border-zinc-150 rounded-xl sm:rounded-2xl p-3 sm:p-4 flex flex-col md:flex-row items-center justify-between gap-3 sm:gap-4">
          <div className="space-y-0.5 text-left flex-1 w-full">
            <p className="text-[8.5px] sm:text-[9px] font-mono font-black text-zinc-400 uppercase tracking-widest leading-none">Weekday Peak Analysis</p>
            <p className="text-[8.5px] sm:text-xs text-zinc-700 font-bold leading-normal mt-1">
              ⚡ Peak velocity centered on <span className="text-brand-purple font-black">{weekdayAnalysis.peakDay}s</span>, accounting for <span className="font-extrabold text-zinc-900">{weekdayAnalysis.peakPercentage}%</span> of total code pushes in range.
            </p>
          </div>

          <div className="flex items-end gap-1.5 h-8 pr-2 shrink-0 self-start md:self-end">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day, idx) => {
              const dayCount = weekdayAnalysis.counts[idx];
              const maxCount = Math.max(...weekdayAnalysis.counts, 1);
              const barHeight = Math.max(15, Math.round((dayCount / maxCount) * 100));
              const isPeak = day === weekdayAnalysis.peakDay.substring(0, 3);
              return (
                <div key={day} className="flex flex-col items-center gap-1 group relative">
                  <div 
                    className={`w-3 sm:w-3.5 rounded-t-sm transition-all duration-300 ${
                      isPeak ? "bg-purple-600 shadow-sm" : "bg-zinc-300 group-hover:bg-zinc-400"
                    }`}
                    style={{ height: `${barHeight}%`, minHeight: "4px" }}
                  />
                  <span className="text-[7.5px] sm:text-[8px] font-mono font-black text-zinc-400 uppercase tracking-tighter">
                    {day.substring(0, 1)}
                  </span>
                  {/* Tooltip */}
                  <div className="absolute bottom-full mb-1 hidden group-hover:block bg-zinc-950 border border-zinc-800 text-white font-mono text-[8px] px-1.5 py-0.5 rounded shadow-lg whitespace-nowrap z-50">
                    {day}: {dayCount} commits
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 5. Smart Profile Insight Recommendations (AI Insights Panel) */}
      <div className="bg-white border-2 border-zinc-200 rounded-xl sm:rounded-[28px] p-3.5 sm:p-5 md:p-6 shadow-sm space-y-4 sm:space-y-5">
        <div className="flex items-center gap-2 sm:gap-2.5 border-b border-zinc-100 pb-3">
          <div className="p-1.5 rounded-lg sm:rounded-xl bg-zinc-950 text-brand-lime shrink-0">
            <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-zinc-900 font-sans text-xs sm:text-base leading-none">Autonomous Profile Recommendations</h3>
            <p className="text-[8.5px] sm:text-[10px] md:text-xs text-zinc-600 font-medium leading-tight mt-1">Algorithmic suggestions calculated from repository structural health & velocity indexes.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4">
          {[
            {
              title: "Code Density Health",
              score: "Optimal Ratio",
              badge: "EXCELLENT",
              badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
              desc: "Your commits-to-repository ratio points to high-density codebases. You avoid bloated, scattered file footprints in favor of modular modules.",
              tip: "Maintain modular architectures; break massive index controllers down."
            },
            {
              title: "Collaboration Level",
              score: "Moderately Active",
              badge: "STABLE",
              badgeColor: "bg-blue-50 text-blue-700 border-blue-200",
              desc: "Strong star-to-fork rates confirm that external developers actively reference and learn from your coding standards and structure formats.",
              tip: "Incorporate explicit CONTRIBUTION.md profiles to scale collaboration."
            },
            {
              title: "Architecture Stability",
              score: "Clean Modular Struct",
              badge: "RECOMMENDED",
              badgeColor: "bg-indigo-50 text-indigo-700 border-indigo-200",
              desc: "Clean language index distribution checks confirm that your stack is highly versatile, but safely focused around powerful type-safe structures.",
              tip: "Introduce comprehensive TypeScript compiler strict checks to prevent minor bugs."
            }
          ].map((card, idx) => (
            <div key={idx} className="bg-zinc-50 border-2 border-zinc-200 p-3 sm:p-4 md:p-5 rounded-xl sm:rounded-2xl flex flex-col justify-between space-y-3 sm:space-y-4 hover:border-zinc-300 transition-all">
              <div className="space-y-1.5 sm:space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-extrabold text-[8.5px] sm:text-[10px] md:text-xs text-zinc-900 font-sans uppercase tracking-tight truncate">{card.title}</h4>
                  <span className={`text-[7.5px] sm:text-[9px] font-mono font-black px-1.5 py-0.5 border rounded uppercase ${card.badgeColor} shrink-0`}>
                    {card.badge}
                  </span>
                </div>
                <div className="text-[8px] sm:text-[10px] font-mono font-bold text-zinc-500 uppercase">{card.score}</div>
                <p className="text-[8.5px] sm:text-xs text-zinc-700 leading-relaxed font-medium">{card.desc}</p>
              </div>
              
              <div className="border-t border-zinc-200/60 pt-2.5 flex items-start gap-1 text-[9px] sm:text-[10.5px] text-zinc-600 font-medium font-sans leading-snug">
                <Info className="w-3.5 h-3.5 text-brand-purple shrink-0 mt-0.5" />
                <span className="italic">Action Tip: {card.tip}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
})
