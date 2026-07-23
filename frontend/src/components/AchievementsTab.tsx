import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Trophy, Lock, Unlock, Star, Zap, Code2, Users, Flame, Terminal, 
  Sparkles, Award, CheckCircle, ShieldAlert, Filter, Calendar, 
  GitFork, GitPullRequest, Copy, Check 
} from "lucide-react";
import { GitHubProfile } from "../types.js";

interface AchievementsTabProps {
  profile: GitHubProfile;
}

interface BadgeItem {
  id: string;
  title: string;
  description: string;
  category: "tech" | "social" | "activity";
  icon: React.ReactNode;
  check: (p: GitHubProfile) => boolean;
  xp: number;
  getCurrent: (p: GitHubProfile) => number;
  getTarget: (p: GitHubProfile) => number;
  getUnit: string;
  tips: string;
}

export default React.memo(function AchievementsTab({ profile }: AchievementsTabProps) {
  const [selectedBadge, setSelectedBadge] = useState<BadgeItem | null>(null);
  const [activeFilter, setActiveFilter] = useState<"all" | "tech" | "social" | "activity" | "unlocked" | "locked">("all");
  const [copiedBadgeId, setCopiedBadgeId] = useState<string | null>(null);

  const badges: BadgeItem[] = useMemo(() => [
    {
      id: "first_blood",
      title: "First Blood",
      description: "Made your very first commit to public repositories.",
      category: "activity",
      icon: <Code2 className="w-5 h-5" />,
      check: (p) => (p.totalCommits || 0) >= 1,
      xp: 100,
      getCurrent: (p) => p.totalCommits || 0,
      getTarget: () => 1,
      getUnit: "Commit",
      tips: "Create your first commit on GitHub to break the ice!"
    },
    {
      id: "commit_machine",
      title: "Commit Machine",
      description: "Amassed over 50 public contributions in your git history.",
      category: "activity",
      icon: <Flame className="w-5 h-5" />,
      check: (p) => (p.totalCommits || 0) >= 50,
      xp: 250,
      getCurrent: (p) => p.totalCommits || 0,
      getTarget: () => 50,
      getUnit: "Commits",
      tips: "Keep pushing code regularly to public repositories."
    },
    {
      id: "code_demigod",
      title: "Code Demigod",
      description: "Crossed the milestone of 500+ total contributions.",
      category: "activity",
      icon: <Sparkles className="w-5 h-5" />,
      check: (p) => (p.totalCommits || 0) >= 500,
      xp: 750,
      getCurrent: (p) => p.totalCommits || 0,
      getTarget: () => 500,
      getUnit: "Commits",
      tips: "Become a power contributor by submitting high-volume git commits."
    },
    {
      id: "ts_ninja",
      title: "TypeScript Ninja",
      description: "TypeScript is among your top languages, showing your type-safe wizardry.",
      category: "tech",
      icon: <Code2 className="w-5 h-5" />,
      check: (p) => (p.topLanguages || []).some((l) => l.name.toLowerCase() === "typescript"),
      xp: 400,
      getCurrent: (p) => (p.topLanguages || []).some((l) => l.name.toLowerCase() === "typescript") ? 1 : 0,
      getTarget: () => 1,
      getUnit: "Match",
      tips: "Build or contribute to projects using TypeScript as a main language."
    },
    {
      id: "polyglot",
      title: "Polyglot Master",
      description: "Coded and built public repositories using at least 4 distinct languages.",
      category: "tech",
      icon: <Terminal className="w-5 h-5" />,
      check: (p) => (p.topLanguages || []).length >= 4,
      xp: 500,
      getCurrent: (p) => (p.topLanguages || []).length,
      getTarget: () => 4,
      getUnit: "Languages",
      tips: "Diversify your tech stack! Write repositories in Python, JavaScript, TS, Go, etc."
    },
    {
      id: "os_explorer",
      title: "Open Source Explorer",
      description: "Amassed at least 5 stars across your public repositories.",
      category: "activity",
      icon: <Star className="w-5 h-5" />,
      check: (p) => (p.totalStars || 0) >= 5,
      xp: 250,
      getCurrent: (p) => p.totalStars || 0,
      getTarget: () => 5,
      getUnit: "Stars",
      tips: "Build useful public repos and share them with the developer community!"
    },
    {
      id: "star_magnet",
      title: "Star Magnet",
      description: "Achieved popularity with 50+ total stars on your public work.",
      category: "activity",
      icon: <Award className="w-5 h-5" />,
      check: (p) => (p.totalStars || 0) >= 50,
      xp: 800,
      getCurrent: (p) => p.totalStars || 0,
      getTarget: () => 50,
      getUnit: "Stars",
      tips: "Create high-impact open-source tools that gain community attention."
    },
    {
      id: "hot_streak",
      title: "Active Hotstreak",
      description: "Maintained a continuous daily contribution streak of 5+ days.",
      category: "activity",
      icon: <Zap className="w-5 h-5" />,
      check: (p) => (p.contributionStreak || 0) >= 5,
      xp: 450,
      getCurrent: (p) => p.contributionStreak || 0,
      getTarget: () => 5,
      getUnit: "Days",
      tips: "Commit code every single day to maintain and grow your hot streak."
    },
    {
      id: "dev_elite",
      title: "Developer Elite",
      description: "Crossed a premium computed GitScore of 1,000+ rating.",
      category: "tech",
      icon: <Trophy className="w-5 h-5" />,
      check: (p) => (p.gitScore || 0) >= 1000,
      xp: 600,
      getCurrent: (p) => p.gitScore || 0,
      getTarget: () => 1000,
      getUnit: "Score",
      tips: "Increase your stars, commits, PRs, and followers to raise your overall GitScore."
    },
    {
      id: "mythic_architect",
      title: "Mythic Architect",
      description: "Reached an ultimate, elite computed GitScore of 3,000+ rating.",
      category: "tech",
      icon: <Trophy className="w-5 h-5" />,
      check: (p) => (p.gitScore || 0) >= 3000,
      xp: 1000,
      getCurrent: (p) => p.gitScore || 0,
      getTarget: () => 3000,
      getUnit: "Score",
      tips: "Reach the peak of open-source influence! Massive stars, forks, and followers required."
    },
    {
      id: "pr_gladiator",
      title: "PR Gladiator",
      description: "Participated in open collaboration by opening or merging 10+ Pull Requests.",
      category: "social",
      icon: <GitPullRequest className="w-5 h-5" />,
      check: (p) => (p.totalPRs || 0) >= 10,
      xp: 500,
      getCurrent: (p) => p.totalPRs || 0,
      getTarget: () => 10,
      getUnit: "PRs",
      tips: "Collaborate on projects! Submit pull requests to open source repositories."
    },
    {
      id: "fork_titan",
      title: "Fork Titan",
      description: "Your code was cloned/forked at least 15 times by other developers.",
      category: "social",
      icon: <GitFork className="w-5 h-5" />,
      check: (p) => (p.totalForks || 0) >= 15,
      xp: 500,
      getCurrent: (p) => p.totalForks || 0,
      getTarget: () => 15,
      getUnit: "Forks",
      tips: "Design boilerplate repos, starter kits, or useful libraries others want to build on."
    },
    {
      id: "community_beacon",
      title: "Community Beacon",
      description: "Amassed an audience of 20+ followers tracking your GitHub journey.",
      category: "social",
      icon: <Users className="w-5 h-5" />,
      check: (p) => (p.followers || 0) >= 20,
      xp: 400,
      getCurrent: (p) => p.followers || 0,
      getTarget: () => 20,
      getUnit: "Followers",
      tips: "Engage in developer discussions, release cool tools, and network with other devs."
    },
    {
      id: "git_veteran",
      title: "Git Veteran",
      description: "Your GitHub account profile is at least 5 years old.",
      category: "social",
      icon: <Calendar className="w-5 h-5" />,
      check: (p) => {
        if (!p.createdAt) return false;
        try {
          const createdYear = new Date(p.createdAt).getFullYear();
          const currentYear = new Date().getFullYear();
          return (currentYear - createdYear) >= 5;
        } catch {
          return false;
        }
      },
      xp: 600,
      getCurrent: (p) => {
        if (!p.createdAt) return 0;
        try {
          const createdYear = new Date(p.createdAt).getFullYear();
          const currentYear = new Date().getFullYear();
          return Math.max(0, currentYear - createdYear);
        } catch {
          return 0;
        }
      },
      getTarget: () => 5,
      getUnit: "Years",
      tips: "A badge honoring long-term commitment to the software engineering ecosystem."
    },
    {
      id: "org_member",
      title: "Org Commander",
      description: "Collaborating as a member of at least one official GitHub Organization.",
      category: "social",
      icon: <Users className="w-5 h-5" />,
      check: (p) => (p.orgs || []).length >= 1,
      xp: 350,
      getCurrent: (p) => (p.orgs || []).length,
      getTarget: () => 1,
      getUnit: "Org",
      tips: "Join an organization, team workspace, or open-source collective on GitHub."
    },
    {
      id: "repo_overlord",
      title: "Repository Overlord",
      description: "Maintains 25 or more public repositories under your namespace.",
      category: "tech",
      icon: <Terminal className="w-5 h-5" />,
      check: (p) => (p.publicRepos || 0) >= 25,
      xp: 400,
      getCurrent: (p) => p.publicRepos || 0,
      getTarget: () => 25,
      getUnit: "Repos",
      tips: "Keep launching public initiatives, tools, playbooks, or coding samples."
    }
  ], []);

  // Derive global list stats
  const unlockedCount = useMemo(() => badges.filter((b) => b.check(profile)).length, [badges, profile]);
  const totalXp = useMemo(() => badges.filter((b) => b.check(profile)).reduce((sum, b) => sum + b.xp, 0), [badges, profile]);
  const maxPossibleXp = useMemo(() => badges.reduce((sum, b) => sum + b.xp, 0), [badges]);
  const completionPercentage = useMemo(() => Math.round((unlockedCount / badges.length) * 100), [unlockedCount, badges]);

  // Gamified levels
  const achievementLevelInfo = useMemo(() => {
    let level = 1;
    let minXp = 0;
    let maxXp = 1000;
    let levelName = "Bronze Coder";
    let badgeColor = "text-amber-600 border-amber-600/30 bg-amber-500/5";

    if (totalXp >= 7000) {
      level = 5;
      minXp = 7000;
      maxXp = 10000;
      levelName = "Grandmaster Architect";
      badgeColor = "text-brand-purple border-brand-purple/30 bg-brand-purple/5";
    } else if (totalXp >= 4500) {
      level = 4;
      minXp = 4500;
      maxXp = 7000;
      levelName = "Elite Engineer";
      badgeColor = "text-brand-lime border-brand-lime/30 bg-brand-lime/5";
    } else if (totalXp >= 2500) {
      level = 3;
      minXp = 2500;
      maxXp = 4500;
      levelName = "Silver Scripter";
      badgeColor = "text-slate-500 border-slate-300 bg-slate-100/50";
    } else if (totalXp >= 1000) {
      level = 2;
      minXp = 1000;
      maxXp = 2500;
      levelName = "Adept Developer";
      badgeColor = "text-indigo-500 border-indigo-200 bg-indigo-50/50";
    }

    const levelProgress = totalXp >= maxXp ? 100 : Math.round(((totalXp - minXp) / (maxXp - minXp)) * 100);
    const xpToNextLevel = totalXp >= maxXp ? 0 : maxXp - totalXp;

    return {
      level,
      levelName,
      badgeColor,
      levelProgress,
      xpToNextLevel,
      minXp,
      maxXp
    };
  }, [totalXp]);

  // Filter logic
  const filteredBadges = useMemo(() => {
    return badges.filter((badge) => {
      const isUnlocked = badge.check(profile);
      if (activeFilter === "all") return true;
      if (activeFilter === "unlocked") return isUnlocked;
      if (activeFilter === "locked") return !isUnlocked;
      return badge.category === activeFilter;
    });
  }, [badges, activeFilter, profile]);

  const handleShareBadge = (badge: BadgeItem) => {
    const isUnlocked = badge.check(profile);
    const text = isUnlocked
      ? `🏆 I unlocked the "${badge.title}" badge on GitPulse! XP Gathered: ${badge.xp} XP. Check out my GitHub analytics: ${window.location.origin}/?user=${profile.username}`
      : `🔥 Working towards the "${badge.title}" badge on GitPulse! Current progress: ${badge.getCurrent(profile)}/${badge.getTarget(profile)} ${badge.getUnit}. ${window.location.origin}/?user=${profile.username}`;
    
    navigator.clipboard.writeText(text).then(() => {
      setCopiedBadgeId(badge.id);
      setTimeout(() => setCopiedBadgeId(null), 2000);
    });
  };

  return (
    <div className="space-y-6">
      
      {/* Gamification Summary Banner with dynamic progress bar */}
      <div className="bg-white border-2 border-zinc-200 rounded-2xl md:rounded-[28px] p-4 md:p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row gap-5 items-start lg:items-center justify-between">
          
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-zinc-950 flex items-center justify-center text-brand-lime border border-neutral-800 shadow-md relative shrink-0">
              <Trophy className="w-6 h-6 md:w-7 md:h-7" />
              <div className="absolute -top-1.5 -right-1.5 bg-brand-lime text-zinc-950 font-mono font-black text-[8px] md:text-[9px] rounded-full px-1.5 py-0.5 border border-zinc-950 shadow-sm animate-bounce">
                LVL {achievementLevelInfo.level}
              </div>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h2 className="text-lg md:text-2xl font-black text-brand-charcoal font-sans">Achievement Center</h2>
                <span className={`px-2.5 py-0.5 rounded-full text-[9px] md:text-[10px] font-mono font-black border uppercase tracking-wider ${achievementLevelInfo.badgeColor}`}>
                  🛡️ {achievementLevelInfo.levelName}
                </span>
              </div>
              <p className="text-[10px] md:text-xs text-brand-text-secondary font-semibold leading-normal max-w-xl">
                Track open-source milestones, accumulate experience points from your real GitHub activity, and level up your developer prestige.
              </p>
            </div>
          </div>

          {/* Gamified Stat Counters */}
          <div className="grid grid-cols-3 gap-2 w-full lg:flex lg:gap-3 lg:w-auto shrink-0">
            <div className="bg-zinc-50 border border-zinc-200/80 px-2.5 py-2 md:px-4 md:py-3 rounded-2xl text-center min-w-[80px] sm:min-w-[100px] shadow-2xs">
              <div className="text-zinc-400 font-bold text-[8px] font-mono uppercase tracking-wider mb-1">Unlocked</div>
              <div className="text-sm sm:text-lg font-black text-brand-charcoal font-mono leading-none">
                {unlockedCount} <span className="text-[9px] text-zinc-400 font-bold">/ {badges.length}</span>
              </div>
            </div>
            
            <div className="bg-zinc-50 border border-zinc-200/80 px-2.5 py-2 md:px-4 md:py-3 rounded-2xl text-center min-w-[80px] sm:min-w-[120px] shadow-2xs">
              <div className="text-zinc-400 font-bold text-[8px] font-mono uppercase tracking-wider mb-1">XP Gathered</div>
              <div className="text-sm sm:text-lg font-black text-brand-purple font-mono leading-none">
                {totalXp.toLocaleString()} <span className="text-[8px] sm:text-[10px] text-zinc-400 font-bold uppercase ml-0.5">XP</span>
              </div>
            </div>

            <div className="bg-zinc-950 border border-zinc-850 text-white px-2.5 py-2 md:px-5 md:py-3 rounded-2xl text-center min-w-[80px] sm:min-w-[100px] shadow-md relative overflow-hidden">
              <div className="absolute top-0 right-0 w-8 h-8 bg-brand-lime/10 rounded-full blur-md" />
              <div className="text-brand-lime font-mono font-black text-[8px] uppercase tracking-wider mb-1">Completion</div>
              <div className="text-sm sm:text-lg font-black font-mono text-white leading-none">
                {completionPercentage}%
              </div>
            </div>
          </div>

        </div>

        {/* Dual Progress Bars for Level & Overall Campaign Progress */}
        <div className="mt-6 pt-5 border-t border-zinc-150/75 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <div className="flex justify-between items-center text-[9px] md:text-xs font-mono font-bold text-zinc-500 mb-2">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-brand-purple fill-current" />
                <span>OVERALL CAMPAIGN PROGRESS</span>
              </span>
              <span>{unlockedCount} OF {badges.length} COMPLETED</span>
            </div>
            <div className="w-full h-3 bg-zinc-100 rounded-full overflow-hidden border border-zinc-200 shadow-inner relative">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${completionPercentage}%` }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="h-full bg-zinc-950 rounded-full relative"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse" />
              </motion.div>
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center text-[9px] md:text-xs font-mono font-bold text-zinc-500 mb-2">
              <span className="flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-brand-lime fill-current animate-pulse" />
                <span className="uppercase">LEVEL {achievementLevelInfo.level} • {achievementLevelInfo.levelName}</span>
              </span>
              <span>
                {achievementLevelInfo.xpToNextLevel > 0 
                  ? `${achievementLevelInfo.xpToNextLevel} XP TO LEVEL ${achievementLevelInfo.level + 1}` 
                  : "MAX LEVEL REACHED"
                }
              </span>
            </div>
            <div className="w-full h-3 bg-zinc-100 rounded-full overflow-hidden border border-zinc-200 shadow-inner relative">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${achievementLevelInfo.levelProgress}%` }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="h-full bg-brand-purple rounded-full relative"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent animate-pulse" />
              </motion.div>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Category/Status Filters */}
      <div className="flex flex-col lg:flex-row gap-3 bg-white border border-zinc-200 p-2.5 md:p-3 rounded-2xl shadow-xs">
        {/* Category Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 scrollbar-none -mx-2.5 px-2.5 lg:mx-0 lg:px-0">
          <span className="text-zinc-400 font-mono font-black text-[9px] tracking-widest uppercase shrink-0">Filter:</span>
          {[
            { id: "all", label: "All Milestones", icon: <Filter className="w-3 h-3" /> },
            { id: "tech", label: "Tech Stack", icon: <Code2 className="w-3 h-3" /> },
            { id: "social", label: "Social Reach", icon: <Users className="w-3 h-3" /> },
            { id: "activity", label: "Active Output", icon: <Flame className="w-3 h-3" /> }
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveFilter(item.id as any)}
              className={`px-2.5 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1 cursor-pointer border text-[10px] md:text-xs shrink-0 ${
                activeFilter === item.id
                  ? "bg-zinc-950 text-white border-zinc-950 shadow-xs"
                  : "bg-zinc-50 text-zinc-600 border-zinc-200 hover:text-zinc-900 hover:bg-zinc-100"
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        {/* Lock/Unlock Toggle buttons */}
        <div className="flex items-center gap-1 bg-zinc-100 p-1 rounded-xl border border-zinc-200 w-full lg:w-auto ml-auto justify-between lg:justify-start">
          <button
            onClick={() => setActiveFilter("unlocked")}
            className={`px-3 py-1.5 rounded-lg text-[10px] md:text-[11px] font-bold font-mono transition-all cursor-pointer flex-1 lg:flex-initial text-center ${
              activeFilter === "unlocked"
                ? "bg-white text-emerald-700 shadow-xs border border-zinc-200"
                : "text-zinc-500 hover:text-zinc-800"
            }`}
          >
            🔓 Unlocked ({badges.filter(b => b.check(profile)).length})
          </button>
          <button
            onClick={() => setActiveFilter("locked")}
            className={`px-3 py-1.5 rounded-lg text-[10px] md:text-[11px] font-bold font-mono transition-all cursor-pointer flex-1 lg:flex-initial text-center ${
              activeFilter === "locked"
                ? "bg-white text-amber-700 shadow-xs border border-zinc-200"
                : "text-zinc-500 hover:text-zinc-800"
            }`}
          >
            🔒 Locked ({badges.filter(b => !b.check(profile)).length})
          </button>
        </div>
      </div>

      {/* Grid of Interactive Badges with Live Criteria Progress */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 md:gap-4">
        <AnimatePresence mode="popLayout">
          {filteredBadges.map((badge) => {
            const isUnlocked = badge.check(profile);
            const currentVal = badge.getCurrent(profile);
            const targetVal = badge.getTarget(profile);
            const progressPct = Math.min(100, Math.round((currentVal / targetVal) * 100));

            return (
              <motion.div
                layout
                key={badge.id}
                onClick={() => setSelectedBadge(badge)}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                whileHover={{ y: -4, scale: 1.01 }}
                className={`relative overflow-hidden cursor-pointer rounded-2xl p-3 md:p-5 border transition-all duration-200 flex flex-col justify-between min-h-[160px] md:min-h-[220px] shadow-xs select-none ${
                  isUnlocked 
                    ? "bg-white border-zinc-300 hover:border-zinc-950 hover:shadow-md" 
                    : "bg-zinc-50/70 border-zinc-200 opacity-80 hover:opacity-100"
                }`}
              >
                {/* Visual Category Label */}
                <div className="absolute top-0 right-0 font-mono text-[6px] md:text-[7px] tracking-widest font-black uppercase text-zinc-400 bg-zinc-100 border-l border-b border-zinc-200 px-1.5 md:px-2.5 py-0.5 md:py-1 rounded-bl-lg md:rounded-bl-xl">
                  {badge.category}
                </div>

                <div>
                  {/* Header: Icon & Lock Status */}
                  <div className="flex items-center justify-between mb-2.5 md:mb-4 mt-0.5 md:mt-1">
                    <div className={`p-1.5 md:p-2 rounded-lg md:rounded-xl transition-all ${
                      isUnlocked 
                        ? "bg-zinc-950 text-brand-lime shadow-xs border border-neutral-800" 
                        : "bg-zinc-200 text-zinc-400 border border-zinc-300"
                    }`}>
                      {React.isValidElement(badge.icon) 
                        ? React.cloneElement(badge.icon as React.ReactElement<any>, { className: "w-3.5 h-3.5 md:w-5 md:h-5 shrink-0" }) 
                        : badge.icon}
                    </div>
                    {isUnlocked ? (
                      <span className="text-[7px] md:text-[9px] text-emerald-800 font-mono font-black bg-emerald-50 border border-emerald-200 rounded px-1 md:px-2 py-0.5 flex items-center gap-0.5 md:gap-1 shadow-2xs">
                        <Unlock className="w-2 md:w-2.5 h-2 md:h-2.5" /> UNLOCKED
                      </span>
                    ) : (
                      <span className="text-[7px] md:text-[9px] text-zinc-400 font-mono font-bold bg-zinc-100 border border-zinc-200 rounded px-1 md:px-2 py-0.5 flex items-center gap-0.5 md:gap-1">
                        <Lock className="w-2 md:w-2.5 h-2 md:h-2.5" /> {progressPct}%
                      </span>
                    )}
                  </div>

                  <h3 className="font-extrabold text-brand-charcoal text-[11px] sm:text-sm mb-0.5 md:mb-1 leading-tight">{badge.title}</h3>
                  <p className="text-zinc-500 text-[8px] sm:text-[11px] line-clamp-2 leading-relaxed font-sans font-semibold mb-2 md:mb-3">{badge.description}</p>
                </div>

                {/* Micro Progress Bar on the Card! */}
                <div className="space-y-1 md:space-y-1.5 mt-auto pt-2.5 border-t border-zinc-100">
                  <div className="flex justify-between items-center text-[7.5px] md:text-[9px] font-mono font-black text-zinc-400">
                    <span>PROGRESS</span>
                    <span className="truncate max-w-[65px] md:max-w-none text-right">{currentVal.toLocaleString()}/{targetVal.toLocaleString()} {badge.getUnit}</span>
                  </div>
                  <div className="w-full h-1 bg-zinc-100 border border-zinc-200/50 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${isUnlocked ? "bg-brand-purple" : "bg-zinc-450"}`}
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  
                  {/* XP Reward Indicator */}
                  <div className="pt-1 flex items-center justify-between text-[7.5px] md:text-[9px] font-mono font-bold text-zinc-400">
                    <span>REWARD</span>
                    <span className={isUnlocked ? "text-brand-purple font-black" : "text-zinc-400"}>+{badge.xp} XP</span>
                  </div>
                </div>

              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Details Showcase Modal */}
      <AnimatePresence>
        {selectedBadge && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedBadge(null)}
              className="absolute inset-0 bg-zinc-950/70 backdrop-blur-xs" 
            />

            {/* Modal Body */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-sm sm:max-w-md bg-white border border-zinc-200 rounded-3xl p-4 sm:p-6 shadow-2xl z-10 text-center overflow-hidden m-2"
            >
              {/* Premium Top Line visual decoration */}
              <div className={`absolute top-0 inset-x-0 h-1.5 ${selectedBadge.check(profile) ? "bg-brand-lime" : "bg-zinc-200"}`} />

              <div className="mx-auto w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-zinc-950 flex items-center justify-center mb-4 text-brand-lime border border-neutral-800 shadow-md">
                {React.isValidElement(selectedBadge.icon) 
                  ? React.cloneElement(selectedBadge.icon as React.ReactElement<any>, { className: "w-6 h-6 shrink-0" }) 
                  : selectedBadge.icon}
              </div>

              <h3 className="text-lg sm:text-xl font-black text-brand-charcoal mb-1 font-sans">{selectedBadge.title}</h3>
              
              <div className="mb-3">
                {selectedBadge.check(profile) ? (
                  <span className="inline-flex items-center gap-1 text-[9px] font-mono font-black px-2.5 py-0.5 bg-brand-lime border border-zinc-950 text-zinc-950 rounded-full uppercase tracking-wider shadow-sm">
                    <CheckCircle className="w-3 h-3" /> UNLOCKED
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[9px] font-mono font-black px-2.5 py-0.5 bg-zinc-100 border border-zinc-300 text-zinc-400 rounded-full uppercase tracking-wider">
                    <ShieldAlert className="w-3 h-3" /> LOCKED
                  </span>
                )}
              </div>

              <p className="text-zinc-500 text-[10px] sm:text-xs leading-relaxed mb-4 font-semibold font-sans px-2">
                {selectedBadge.description}
              </p>

              {/* Tips for achievement */}
              <div className="mb-5 bg-zinc-50 border border-zinc-150 p-2.5 rounded-xl text-left">
                <span className="text-[7px] font-mono font-black text-zinc-400 uppercase block tracking-wider mb-0.5">UNLOCK TIPS</span>
                <p className="text-[9px] sm:text-[10px] font-semibold text-zinc-600 leading-normal">{selectedBadge.tips}</p>
              </div>

              {/* Dynamic live criteria checklist with comparisons */}
              <div className="bg-zinc-50 border border-zinc-200 p-3 sm:p-4 rounded-2xl text-left mb-5 font-sans shadow-2xs space-y-3">
                <div className="text-[8px] text-zinc-400 font-mono font-black tracking-widest uppercase">Live Progress Tracker</div>
                
                <div className="space-y-2.5">
                  {/* Current Status row */}
                  <div className="flex items-center justify-between text-[10px] sm:text-xs font-bold text-zinc-700">
                    <span className="text-zinc-500 font-semibold font-mono text-[9px] uppercase tracking-wider">Your Current Stat:</span>
                    <span className="font-mono bg-white border border-zinc-200 px-2 py-0.5 rounded-md text-zinc-900 shadow-3xs text-[10.5px]">
                      {selectedBadge.getCurrent(profile).toLocaleString()} {selectedBadge.getUnit}
                    </span>
                  </div>

                  {/* Target Status row */}
                  <div className="flex items-center justify-between text-[10px] sm:text-xs font-bold text-zinc-700">
                    <span className="text-zinc-500 font-semibold font-mono text-[9px] uppercase tracking-wider">Required Target:</span>
                    <span className="font-mono bg-white border border-zinc-200 px-2 py-0.5 rounded-md text-zinc-950 shadow-3xs text-[10.5px]">
                      &gt;= {selectedBadge.getTarget(profile).toLocaleString()} {selectedBadge.getUnit}
                    </span>
                  </div>

                  {/* Visual checklist result bar */}
                  <div className="pt-2 border-t border-zinc-150/70 flex items-center justify-between text-[10px] sm:text-xs font-bold">
                    <span className="text-zinc-500 font-semibold">Status Verification:</span>
                    {selectedBadge.check(profile) ? (
                      <span className="text-emerald-600 flex items-center gap-1 font-semibold">
                        <CheckCircle className="w-4 h-4 fill-emerald-100 shrink-0" /> Achieved!
                      </span>
                    ) : (
                      <span className="text-amber-600 flex items-center gap-1 font-semibold">
                        <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse shrink-0" /> In Progress
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex flex-col sm:flex-row gap-2">
                <button
                  onClick={() => handleShareBadge(selectedBadge)}
                  className="flex-1 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 py-2.5 sm:py-3 rounded-xl text-[10px] sm:text-xs font-bold transition shadow-xs flex items-center justify-center gap-1.5 cursor-pointer border border-zinc-200"
                >
                  {copiedBadgeId === selectedBadge.id ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-600" />
                      <span className="text-emerald-700 font-extrabold">Copied Share Link!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-zinc-500" />
                      <span>Share Progress</span>
                    </>
                  )}
                </button>
                <button
                  onClick={() => setSelectedBadge(null)}
                  className="flex-1 bg-zinc-950 hover:bg-zinc-900 text-white py-2.5 sm:py-3 rounded-xl text-[10px] sm:text-xs font-bold transition shadow-xs cursor-pointer text-center"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
)
