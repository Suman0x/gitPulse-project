import React, { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Search, Trophy, ArrowRightLeft, Users, Star, FolderGit2, 
  Flame, GitPullRequest, Activity, Swords, ShieldCheck, 
  Zap, Sparkles, Award, Crown, Check, Copy, AlertCircle, 
  TrendingUp, RefreshCw, BarChart2, MessageSquare, Download, Share2
} from "lucide-react";
import { toPng } from "html-to-image";
import QRCode from "react-qr-code";
import { GitHubProfile } from "../types.js";

const PRESET_DUELS = [
  {
    title: "Frontend Titans",
    desc: "React & Dan Abramov vs Vue & Evan You",
    u1: "gaearon",
    u2: "yyx990803",
    tag: "Frameworks"
  },
  {
    title: "Systems Masters",
    desc: "Linux & Linus Torvalds vs Node/Deno & Ryan Dahl",
    u1: "torvalds",
    u2: "ry",
    tag: "Runtimes"
  },
  {
    title: "Open Source Icons",
    desc: "JS community legends clash",
    u1: "sindresorhus",
    u2: "tj",
    tag: "NPM Stars"
  },
  {
    title: "GitPulse Showdown",
    desc: "Creator Suman vs GitHub Co-founder",
    u1: "Suman0x",
    u2: "defunkt",
    tag: "Platform"
  }
];

export default React.memo(function CompareTab() {
  const [user1, setUser1] = useState("");
  const [user2, setUser2] = useState("");
  
  const [profile1, setProfile1] = useState<GitHubProfile | null>(null);
  const [profile2, setProfile2] = useState<GitHubProfile | null>(null);

  const [loading1, setLoading1] = useState(false);
  const [loading2, setLoading2] = useState(false);

  const [error1, setError1] = useState("");
  const [error2, setError2] = useState("");

  // Battle Card Customizer States
  const battleCardRef = useRef<HTMLDivElement>(null);
  const cardContainerRef = useRef<HTMLDivElement>(null);
  const [battleCardTheme, setBattleCardTheme] = useState<"cosmic" | "obsidian" | "matrix" | "nord">("cosmic");
  const [isExporting, setIsExporting] = useState(false);
  const [cardCopied, setCardCopied] = useState(false);
  const [showQR, setShowQR] = useState(true);
  const [cardScale, setCardScale] = useState(1);

  const matchNumber = useMemo(() => {
    if (!profile1 || !profile2) return 1000;
    const str = `${profile1.username}-${profile2.username}`;
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return Math.abs(hash % 9000) + 1000;
  }, [profile1?.username, profile2?.username]);

  useEffect(() => {
    if (!cardContainerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const parentWidth = entry.contentRect.width;
        const paddedWidth = parentWidth - 8;
        if (paddedWidth < 580) {
          setCardScale(Math.max(0.4, paddedWidth / 580));
        } else {
          setCardScale(1);
        }
      }
    });
    observer.observe(cardContainerRef.current);
    return () => observer.disconnect();
  }, [profile1, profile2]);

  const handleFetch = React.useCallback(async (uNum: 1 | 2, username: string) => {
    const cleanUser = username.trim();
    if (!cleanUser) return;

    if (uNum === 1) {
      setLoading1(true);
      setError1("");
    } else {
      setLoading2(true);
      setError2("");
    }

    try {
      const res = await fetch(`/api/profile/${cleanUser}`);
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || "Profile not found");
      }

      if (uNum === 1) {
        setProfile1(data);
      } else {
        setProfile2(data);
      }
    } catch (err: any) {
      console.error(err);
      if (uNum === 1) {
        setError1(err.message || "Could not fetch user");
        setProfile1(null);
      } else {
        setError2(err.message || "Could not fetch user");
        setProfile2(null);
      }
    } finally {
      if (uNum === 1) {
        setLoading1(false);
      } else {
        setLoading2(false);
      }
    }
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const u1Param = params.get("u1") || params.get("player1");
    const u2Param = params.get("u2") || params.get("player2");

    if (u1Param) {
      setUser1(u1Param);
      handleFetch(1, u1Param);
    }
    if (u2Param) {
      setUser2(u2Param);
      handleFetch(2, u2Param);
    }
  }, [handleFetch]);

  // Update URL search parameters when profiles change
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    let changed = false;
    
    if (profile1 && params.get("u1") !== profile1.username) {
      params.set("u1", profile1.username);
      changed = true;
    }
    if (profile2 && params.get("u2") !== profile2.username) {
      params.set("u2", profile2.username);
      changed = true;
    }
    
    if (changed) {
      const newUrl = `${window.location.pathname}?${params.toString()}`;
      window.history.pushState({ path: newUrl }, "", newUrl);
    }
  }, [profile1, profile2]);

  const handlePresetSelect = (u1: string, u2: string) => {
    setUser1(u1);
    setUser2(u2);
    handleFetch(1, u1);
    handleFetch(2, u2);
  };

  // Metric evaluation helpers
  const compareMetric = (val1: number, val2: number): { w1: boolean; w2: boolean } => {
    return {
      w1: val1 > val2,
      w2: val2 > val1
    };
  };

  const metrics = [
    {
      label: "Pulse GitScore",
      icon: <Trophy className="w-4 h-4 text-[#F39C12]" />,
      val1: profile1?.gitScore || 0,
      val2: profile2?.gitScore || 0,
      desc: "Overall profile rank coefficient"
    },
    {
      label: "Repo Stars",
      icon: <Star className="w-4 h-4 text-[#F1C40F]" />,
      val1: profile1?.totalStars || 0,
      val2: profile2?.totalStars || 0,
      desc: "Total stargazer appreciation"
    },
    {
      label: "Contributions",
      icon: <Activity className="w-4 h-4 text-[#2ECC71]" />,
      val1: profile1?.totalCommits || 0,
      val2: profile2?.totalCommits || 0,
      desc: "Commit activity over past year"
    },
    {
      label: "Active Streak",
      icon: <Flame className="w-4 h-4 text-[#E67E22]" />,
      val1: profile1?.contributionStreak || 0,
      val2: profile2?.contributionStreak || 0,
      desc: "Consecutive active coding days"
    },
    {
      label: "Merged PRs",
      icon: <GitPullRequest className="w-4 h-4 text-[#9B59B6]" />,
      val1: profile1?.totalPRs || 0,
      val2: profile2?.totalPRs || 0,
      desc: "Pull Request integrations"
    },
    {
      label: "Public Repos",
      icon: <FolderGit2 className="w-4 h-4 text-[#34495E] dark:text-neutral-400" />,
      val1: profile1?.publicRepos || 0,
      val2: profile2?.publicRepos || 0,
      desc: "Total open-source repositories"
    },
    {
      label: "Followers",
      icon: <Users className="w-4 h-4 text-[#3498DB]" />,
      val1: profile1?.followers || 0,
      val2: profile2?.followers || 0,
      desc: "Developer social audience size"
    }
  ];

  // Determine overall champion
  const battleWins = (() => {
    if (!profile1 || !profile2) return { p1Wins: 0, p2Wins: 0, champion: null };
    let p1Wins = 0;
    let p2Wins = 0;
    metrics.forEach((m) => {
      if (m.val1 > m.val2) p1Wins++;
      else if (m.val2 > m.val1) p2Wins++;
    });
    
    let champion: 1 | 2 | 0 = 0;
    if (p1Wins > p2Wins) champion = 1;
    else if (p2Wins > p1Wins) champion = 2;
    
    return { p1Wins, p2Wins, champion };
  })();

  const generateCommentaryAndVerdict = () => {
    if (!profile1 || !profile2) return null;
    
    const p1 = profile1.name || profile1.username;
    const p2 = profile2.name || profile2.username;
    
    const starsDiff = (profile1.totalStars || 0) - (profile2.totalStars || 0);
    const commitsDiff = (profile1.totalCommits || 0) - (profile2.totalCommits || 0);
    const streakDiff = (profile1.contributionStreak || 0) - (profile2.contributionStreak || 0);
    const followersDiff = (profile1.followers || 0) - (profile2.followers || 0);
    
    let analysisPoints: string[] = [];
    
    if (Math.abs(starsDiff) > 10) {
      if (starsDiff > 0) {
        analysisPoints.push(`**${p1}** holds a significant lead in codebase popularity (+${starsDiff.toLocaleString()} stars).`);
      } else {
        analysisPoints.push(`**${p2}** commands a stronger audience reach (+${Math.abs(starsDiff).toLocaleString()} stars).`);
      }
    }
    
    if (Math.abs(commitsDiff) > 50) {
      if (commitsDiff > 0) {
        analysisPoints.push(`**${p1}** exhibits high-cadence production with +${commitsDiff.toLocaleString()} commits.`);
      } else {
        analysisPoints.push(`**${p2}** maintains extreme code output with +${Math.abs(commitsDiff).toLocaleString()} commits.`);
      }
    }
    
    if (Math.abs(streakDiff) > 3) {
      if (streakDiff > 0) {
        analysisPoints.push(`**${p1}**'s active streak of ${profile1.contributionStreak} days proves superior consistency.`);
      } else {
        analysisPoints.push(`**${p2}** demonstrates absolute coding habit with an active streak of ${profile2.contributionStreak} days.`);
      }
    }
    
    if (Math.abs(followersDiff) > 50) {
      if (followersDiff > 0) {
        analysisPoints.push(`**${p1}** has built a wider community circle (+${followersDiff.toLocaleString()} followers).`);
      } else {
        analysisPoints.push(`**${p2}** commands greater industry mindshare (+${Math.abs(followersDiff).toLocaleString()} followers).`);
      }
    }

    let verdictDescription = "";
    let victoryType = "";
    
    const diff = Math.abs(battleWins.p1Wins - battleWins.p2Wins);
    const winnerName = battleWins.champion === 1 ? p1 : battleWins.champion === 2 ? p2 : "Both Developers";
    
    if (battleWins.champion === 0) {
      victoryType = "PERFECT STALEMATE";
      verdictDescription = "An outstanding equilibrium of developer prowess! Both contenders excel equally across different metrics, leaving the battle ground perfectly balanced.";
    } else {
      if (diff >= 5) {
        victoryType = "LANDSLIDE VICTORY";
        verdictDescription = `Total mastery! **${winnerName}** dominates the battle matrix, claiming almost every critical index. A supreme demonstration of open-source excellence.`;
      } else if (diff >= 3) {
        victoryType = "DECISIVE TRIUMPH";
        verdictDescription = `Clear superiority! **${winnerName}** establishes a clean, convincing margin across key code statistics.`;
      } else {
        victoryType = "NARROW EDGE";
        verdictDescription = `A razor-thin margin! **${winnerName}** secures a tight battle honors victory. A close match that could turn on a single code push.`;
      }
    }

    return {
      points: analysisPoints.slice(0, 3),
      verdictDescription,
      victoryType,
      winnerName
    };
  };

  const report = generateCommentaryAndVerdict();

  // Helper to calculate percentage width for side-by-side metric lines
  const getMetricProgress = (v1: number, v2: number) => {
    const total = v1 + v2;
    if (total === 0) return { p1: 50, p2: 50 };
    return {
      p1: Math.max(5, Math.min(95, (v1 / total) * 100)),
      p2: Math.max(5, Math.min(95, (v2 / total) * 100))
    };
  };

  const getSpecialtyBadge = (p: GitHubProfile, opponent: GitHubProfile | null) => {
    if (!opponent) return null;
    const stats = [
      { key: "totalCommits", label: "Commit Crusader", val: p.totalCommits, icon: <Activity className="w-3 h-3 text-brand-purple" /> },
      { key: "totalStars", label: "Star Magnet", val: p.totalStars, icon: <Star className="w-3 h-3 text-amber-500" /> },
      { key: "contributionStreak", label: "Streak Machine", val: p.contributionStreak, icon: <Flame className="w-3 h-3 text-orange-500" /> },
      { key: "followers", label: "Community Hub", val: p.followers, icon: <Users className="w-3 h-3 text-blue-500" /> },
      { key: "totalPRs", label: "PR Champion", val: p.totalPRs, icon: <GitPullRequest className="w-3 h-3 text-purple-500" /> },
    ];
    
    // Find the metric where p exceeds opponent by the largest percentage
    let bestSpecialty = null;
    let maxRatio = 0;
    
    stats.forEach((s) => {
      const oppVal = (opponent as any)[s.key] || 0;
      if (s.val > oppVal) {
        const ratio = oppVal === 0 ? s.val : s.val / oppVal;
        if (ratio > maxRatio) {
          maxRatio = ratio;
          bestSpecialty = s;
        }
      }
    });

    return bestSpecialty;
  };

  // Get deep-linking URL for sharing duels
  const getShareUrl = () => {
    if (!profile1 || !profile2) return window.location.origin;
    return `${window.location.origin}/?tab=compare&u1=${encodeURIComponent(profile1.username)}&u2=${encodeURIComponent(profile2.username)}`;
  };

  const renderBattleCardContent = () => {
    if (!profile1 || !profile2 || !report) return null;
    return (
      <>
        {/* Subtle Background Radial Blurs for Cosmic theme */}
        {battleCardTheme === "cosmic" && (
          <>
            <div className="absolute w-[200px] h-[200px] rounded-full bg-[#A855F7]/10 blur-[60px] -top-10 -left-10 z-0" />
            <div className="absolute w-[200px] h-[200px] rounded-full bg-[#83F01C]/10 blur-[60px] -bottom-10 -right-10 z-0" />
          </>
        )}

        {/* Header Title */}
        <div className="flex items-center justify-between relative z-10 border-b border-white/10 pb-2.5 flex-shrink-0">
          <div className="flex items-center gap-2">
            <Swords className={`w-4 h-4 ${
              battleCardTheme === "matrix" ? "text-[#4ADE80]" : "text-brand-lime"
            }`} />
            <span className={`text-[10px] font-black uppercase tracking-widest ${
              battleCardTheme === "nord" ? "text-[#4B5563]" : "text-neutral-400"
            }`}>
              GitPulse Showdown Arena
            </span>
          </div>
          <div className={`text-[8px] font-mono font-bold uppercase tracking-wider ${
            battleCardTheme === "nord" ? "text-neutral-400" : "text-neutral-500"
          }`}>
            Match #{matchNumber}
          </div>
        </div>

        {/* Core Contenders Side-by-Side Grid */}
        <div className="grid grid-cols-[1fr_80px_1fr] items-center relative z-10 gap-3 py-1 flex-shrink-0">
          
          {/* Contender 1 (Left) */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative shrink-0">
              <img loading="lazy" 
                src={profile1.avatarUrl} 
                alt={profile1.username}
                referrerPolicy="no-referrer"
                className={`w-12 h-12 rounded-full border-2 shadow-md ${
                  battleWins.champion === 1 ? "border-[#A855F7]" : "border-white/10"
                }`}
              />
              {battleWins.champion === 1 && (
                <span className="absolute -top-1.5 -right-1.5 bg-[#A855F7] text-white border border-brand-charcoal p-0.5 rounded-full shadow-lg">
                  <Crown className="w-3.5 h-3.5 text-brand-lime" />
                </span>
              )}
            </div>
            <div className="space-y-0.5 text-left min-w-0">
              <h4 className={`font-black text-sm truncate leading-tight ${
                battleCardTheme === "nord" ? "text-neutral-800" : "text-white"
              }`}>
                {profile1.name || profile1.username}
              </h4>
              <p className={`text-[10px] font-mono font-bold truncate leading-none ${
                battleCardTheme === "matrix" ? "text-[#4ADE80]" : "text-[#A855F7]"
              }`}>
                @{profile1.username}
              </p>
              <div className="flex items-center gap-1.5 pt-1">
                <span className={`text-[8px] font-mono font-semibold px-1 py-0.5 rounded shrink-0 leading-none ${
                  battleCardTheme === "nord" ? "bg-neutral-200 text-neutral-600" : "bg-white/5 text-neutral-400"
                }`}>
                  LVL {profile1.developerLevel}
                </span>
                <span className={`text-[9px] font-mono font-black shrink-0 leading-none ${
                  battleCardTheme === "nord" ? "text-neutral-600" : "text-white/70"
                }`}>
                  {profile1.gitScore.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Mid separator VS badge */}
          <div className="flex justify-center shrink-0">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-black font-sans text-xs border shadow-lg relative -top-2 ${
              battleCardTheme === "cosmic"
                ? "bg-[#111124] text-brand-lime border-[#A855F7]/30 shadow-[0_0_15px_rgba(168,85,247,0.3)]"
                : battleCardTheme === "matrix"
                ? "bg-black text-[#4ADE80] border-[#4ADE80]/30"
                : battleCardTheme === "nord"
                ? "bg-white text-neutral-800 border-neutral-300"
                : "bg-neutral-800 text-white border-neutral-700"
            }`}>
              VS
            </div>
          </div>

          {/* Contender 2 (Right) */}
          <div className="flex items-center justify-end gap-3 min-w-0 text-right">
            <div className="space-y-0.5 text-right min-w-0">
              <h4 className={`font-black text-sm truncate leading-tight ${
                battleCardTheme === "nord" ? "text-neutral-800" : "text-white"
              }`}>
                {profile2.name || profile2.username}
              </h4>
              <p className={`text-[10px] font-mono font-bold truncate leading-none ${
                battleCardTheme === "matrix" ? "text-[#4ADE80]" : "text-brand-lime"
              }`}>
                @{profile2.username}
              </p>
              <div className="flex items-center justify-end gap-1.5 pt-1">
                <span className={`text-[9px] font-mono font-black shrink-0 leading-none ${
                  battleCardTheme === "nord" ? "text-neutral-600" : "text-white/70"
                }`}>
                  {profile2.gitScore.toLocaleString()}
                </span>
                <span className={`text-[8px] font-mono font-semibold px-1 py-0.5 rounded shrink-0 leading-none ${
                  battleCardTheme === "nord" ? "bg-neutral-200 text-neutral-600" : "bg-white/5 text-neutral-400"
                }`}>
                  LVL {profile2.developerLevel}
                </span>
              </div>
            </div>
            <div className="relative shrink-0">
              <img loading="lazy" 
                src={profile2.avatarUrl} 
                alt={profile2.username}
                referrerPolicy="no-referrer"
                className={`w-12 h-12 rounded-full border-2 shadow-md ${
                  battleWins.champion === 2 ? "border-brand-lime" : "border-white/10"
                }`}
              />
              {battleWins.champion === 2 && (
                <span className="absolute -top-1.5 -left-1.5 bg-brand-lime text-brand-charcoal border border-brand-charcoal p-0.5 rounded-full shadow-lg">
                  <Crown className="w-3.5 h-3.5 text-[#A855F7]" />
                </span>
              )}
            </div>
          </div>

        </div>

        {/* Duel Metrics Comparison Indicators in Card Body */}
        <div className={`py-3 px-4 rounded-2xl border relative z-10 space-y-2 flex-grow-0 ${
          battleCardTheme === "nord" 
            ? "bg-white/80 border-neutral-300/40" 
            : "bg-black/30 border-white/5"
        }`}>
          {[
            { label: "Pulse GitScore", val1: profile1.gitScore, val2: profile2.gitScore, format: (v: number) => v.toLocaleString() },
            { label: "Repository Stars", val1: profile1.totalStars, val2: profile2.totalStars, format: (v: number) => v.toLocaleString() },
            { label: "Active Code Streak", val1: profile1.contributionStreak, val2: profile2.contributionStreak, format: (v: number) => `${v} days` },
          ].map((item, index) => {
            const v1 = item.val1;
            const v2 = item.val2;
            const isP1Higher = v1 > v2;
            const isP2Higher = v2 > v1;
            
            return (
              <div key={index} className="grid grid-cols-[1fr_140px_1fr] items-center text-[11px] font-mono leading-none">
                {/* P1 Stat */}
                <div className="text-left flex items-center gap-1 min-w-0">
                  {isP1Higher && (
                    <span className={`text-[8px] font-sans font-black px-1 py-0.5 rounded-sm shrink-0 ${
                      battleCardTheme === "matrix" 
                        ? "bg-[#4ADE80]/20 text-[#4ADE80]" 
                        : "bg-brand-purple/20 text-brand-purple"
                    }`}>
                      ▲
                    </span>
                  )}
                  <span className={`font-black truncate ${
                    isP1Higher 
                      ? (battleCardTheme === "matrix" ? "text-[#4ADE80]" : "text-brand-purple font-black") 
                      : (battleCardTheme === "nord" ? "text-neutral-500" : "text-white/40")
                  }`}>
                    {item.format(v1)}
                  </span>
                </div>

                {/* Metric Name */}
                <div className={`text-center font-bold text-[8px] uppercase tracking-wider ${
                  battleCardTheme === "nord" ? "text-neutral-500" : "text-neutral-400"
                }`}>
                  {item.label}
                </div>

                {/* P2 Stat */}
                <div className="text-right flex items-center justify-end gap-1 min-w-0">
                  <span className={`font-black truncate ${
                    isP2Higher 
                      ? (battleCardTheme === "matrix" ? "text-[#4ADE80]" : "text-brand-lime font-black") 
                      : (battleCardTheme === "nord" ? "text-neutral-500" : "text-white/40")
                  }`}>
                    {item.format(v2)}
                  </span>
                  {isP2Higher && (
                    <span className={`text-[8px] font-sans font-black px-1 py-0.5 rounded-sm shrink-0 ${
                      battleCardTheme === "matrix" 
                        ? "bg-[#4ADE80]/20 text-[#4ADE80]" 
                        : "bg-brand-lime/20 text-brand-lime"
                    }`}>
                      ▲
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Verdict & Brand Footer bar */}
        <div className="flex items-center justify-between border-t border-white/10 pt-2.5 relative z-10 flex-shrink-0">
          <div className="space-y-0.5">
            <span className={`text-[7px] font-mono font-black uppercase tracking-wider block ${
              battleCardTheme === "nord" ? "text-neutral-400" : "text-neutral-500"
            }`}>
              Official Battle Verdict
            </span>
            <h5 className={`font-black text-xs uppercase leading-none ${
              battleCardTheme === "matrix" 
                ? "text-[#4ADE80]" 
                : battleCardTheme === "nord"
                ? "text-neutral-800"
                : "text-brand-lime"
            }`}>
              {report.winnerName === "Both Developers" 
                ? "Match Drawn" 
                : `${report.winnerName} Victors`
              }
            </h5>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <span className={`text-[8px] font-bold block ${
                battleCardTheme === "nord" ? "text-neutral-600" : "text-white/80"
              }`}>
                Analyze yours at:
              </span>
              <span className="text-[7.5px] font-mono font-bold tracking-tight text-[#9CA3AF] leading-none">
                gitpulse.dev
              </span>
            </div>
            
            {showQR && (
              <div className="p-1 bg-white rounded border border-neutral-200 shrink-0">
                <QRCode 
                  value={getShareUrl()}
                  size={32}
                  level="M"
                  bgColor="#ffffff"
                  fgColor="#000000"
                />
              </div>
            )}
          </div>
        </div>
      </>
    );
  };

  const handleDownloadCard = async () => {
    if (!battleCardRef.current || !profile1 || !profile2) return;
    setIsExporting(true);

    try {
      // Small delay to ensure any dynamic rendering paints completely
      await new Promise((resolve) => setTimeout(resolve, 150));

      const dataUrl = await toPng(battleCardRef.current, {
        cacheBust: true,
        style: {
          transform: "scale(1)",
          transformOrigin: "top left",
          left: "0",
          top: "0",
          position: "relative",
          margin: "0",
        },
        width: 580,
        height: 350,
        pixelRatio: 2.5, // High resolution pixel ratio for premium visuals
      });

      const link = document.createElement("a");
      link.download = `gitpulse_duel_${profile1.username}_vs_${profile2.username}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("Failed to generate Battle Card", err);
    } finally {
      setIsExporting(false);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(getShareUrl());
      setCardCopied(true);
      setTimeout(() => setCardCopied(false), 2000);
    } catch (err) {
      console.error("Could not copy battle link", err);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Visual Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-brand-border pb-5">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 md:w-12 md:h-12 rounded-2xl bg-brand-charcoal flex items-center justify-center text-brand-lime border border-neutral-800 shadow-sm shrink-0">
            <Swords className="w-5 h-5 md:w-6 md:h-6" />
          </div>
          <div>
            <h2 className="text-lg md:text-2xl font-black text-brand-text-primary font-sans leading-tight">Developer Compare Arena</h2>
            <p className="text-[10px] md:text-xs text-brand-text-secondary font-medium">Battle GitHub profiles side-by-side to compare GitScores and detailed code metrics.</p>
          </div>
        </div>
      </div>

      {/* Preset Duels / Championship Matches */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-2 text-[10px] font-mono font-black text-brand-text-secondary uppercase tracking-widest">
          <Sparkles className="w-3.5 h-3.5 text-brand-lime shrink-0" />
          <span>Championship Arenas</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {PRESET_DUELS.map((duel, index) => {
            const isActive = 
              user1.toLowerCase() === duel.u1.toLowerCase() && 
              user2.toLowerCase() === duel.u2.toLowerCase();
            const colSpanClass = index === 0 || index === 3 ? "col-span-2 sm:col-span-1" : "col-span-1";
            const heightClass = index === 0 || index === 3 ? "h-[100px] sm:h-[90px]" : "h-[115px] sm:h-[90px]";
            return (
              <button
                key={duel.title}
                onClick={() => handlePresetSelect(duel.u1, duel.u2)}
                className={`p-3 text-left border rounded-xl md:rounded-2xl transition-all duration-300 cursor-pointer flex flex-col justify-between group relative overflow-hidden ${colSpanClass} ${heightClass} ${
                  isActive 
                    ? "bg-brand-charcoal text-white border-brand-charcoal dark:bg-neutral-900 shadow-md scale-[1.01]" 
                    : "bg-brand-surface/40 hover:bg-brand-surface border-brand-border hover:border-brand-charcoal/20"
                }`}
              >
                {/* Glow accent */}
                <div className={`absolute right-[-10%] top-[-10%] w-[50px] h-[50px] rounded-full blur-[15px] opacity-10 group-hover:opacity-30 transition-opacity duration-300 ${
                  isActive ? "bg-brand-lime" : "bg-brand-purple"
                }`} />

                <div className="flex items-start justify-between w-full">
                  <span className={`text-[8px] font-mono font-black uppercase tracking-wider px-1.5 py-0.5 rounded ${
                    isActive ? "bg-brand-lime text-brand-charcoal" : "bg-neutral-200 dark:bg-neutral-800 text-brand-text-secondary"
                  }`}>
                    {duel.tag}
                  </span>
                  <Swords className={`w-3.5 h-3.5 transition-transform duration-500 ${
                    isActive ? "text-brand-lime" : "text-brand-text-secondary/40 group-hover:rotate-12"
                  }`} />
                </div>
                <div>
                  <h4 className="font-extrabold text-[10.5px] md:text-xs leading-none mb-1 text-brand-text-primary group-hover:text-brand-purple dark:group-hover:text-brand-lime transition-colors">
                    {duel.title}
                  </h4>
                  <p className={`text-[8.5px] leading-tight font-medium ${isActive ? "text-neutral-400" : "text-brand-text-secondary"}`}>
                    {duel.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Input panel */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 bg-brand-surface/50 border border-brand-border rounded-2xl md:rounded-[24px] p-3.5 md:p-5 shadow-inner">
        
        {/* Player 1 Entry */}
        <div className="space-y-2 font-sans">
          <label className="text-[9px] md:text-[10px] font-mono font-bold text-brand-text-secondary uppercase tracking-widest block">CHALLENGER 1</label>
          <div className="flex gap-2">
            <div className="relative w-full">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-text-secondary/50" />
              <input
                type="text"
                placeholder="Enter GitHub username..."
                value={user1}
                onChange={(e) => {
                  setUser1(e.target.value);
                  setError1("");
                }}
                onKeyDown={(e) => e.key === "Enter" && handleFetch(1, user1)}
                className="w-full pl-9 pr-4 py-2 bg-brand-surface dark:bg-neutral-900 border border-brand-border rounded-xl text-[10px] md:text-xs placeholder-brand-text-secondary/50 text-brand-text-primary focus:outline-none focus:border-brand-charcoal/30 dark:focus:border-neutral-700 font-semibold transition-all shadow-2xs"
              />
            </div>
            <button
              onClick={() => handleFetch(1, user1)}
              disabled={loading1}
              className="bg-brand-charcoal hover:bg-neutral-800 text-white dark:bg-brand-purple dark:text-brand-charcoal text-[9px] md:text-xs px-4 rounded-xl font-black font-sans tracking-wider uppercase transition shrink-0 cursor-pointer active:scale-98"
            >
              {loading1 ? "..." : "Load"}
            </button>
          </div>
          {error1 && <p className="text-[9px] md:text-xs text-red-500 font-bold ml-1">{error1}</p>}
        </div>

        {/* Player 2 Entry */}
        <div className="space-y-2 font-sans">
          <label className="text-[9px] md:text-[10px] font-mono font-bold text-brand-text-secondary uppercase tracking-widest block">CHALLENGER 2</label>
          <div className="flex gap-2">
            <div className="relative w-full">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-text-secondary/50" />
              <input
                type="text"
                placeholder="Enter GitHub username..."
                value={user2}
                onChange={(e) => {
                  setUser2(e.target.value);
                  setError2("");
                }}
                onKeyDown={(e) => e.key === "Enter" && handleFetch(2, user2)}
                className="w-full pl-9 pr-4 py-2 bg-brand-surface dark:bg-neutral-900 border border-brand-border rounded-xl text-[10px] md:text-xs placeholder-brand-text-secondary/50 text-brand-text-primary focus:outline-none focus:border-brand-charcoal/30 dark:focus:border-neutral-700 font-semibold transition-all shadow-2xs"
              />
            </div>
            <button
              onClick={() => handleFetch(2, user2)}
              disabled={loading2}
              className="bg-brand-charcoal hover:bg-neutral-800 text-white dark:bg-brand-purple dark:text-brand-charcoal text-[9px] md:text-xs px-4 rounded-xl font-black font-sans tracking-wider uppercase transition shrink-0 cursor-pointer active:scale-98"
            >
              {loading2 ? "..." : "Load"}
            </button>
          </div>
          {error2 && <p className="text-[9px] md:text-xs text-red-500 font-bold ml-1">{error2}</p>}
        </div>

      </div>

      {/* Duel Arena Layout */}
      <div className="relative">
        <div className="grid grid-cols-2 md:grid-cols-[1fr_auto_1fr] gap-3 md:gap-3 items-stretch font-sans">
        
        {/* Profile 1 card */}
        <motion.div 
          layout
          className={`bg-brand-surface border rounded-2xl md:rounded-[28px] p-3 sm:p-4 md:p-6 shadow-sm transition-all duration-300 relative overflow-hidden flex flex-col justify-between h-full min-h-[170px] sm:min-h-[220px] ${
            profile1 ? "border-brand-border" : "border-brand-border border-dashed"
          } ${battleWins.champion === 1 ? "ring-2 ring-brand-purple bg-brand-purple/5 border-brand-purple" : ""}`}
        >
          {profile1 ? (
            <div className="flex flex-col h-full relative z-10 w-full">
              {battleWins.champion === 1 && (
                <div className="self-center bg-brand-purple text-brand-charcoal font-mono text-[8px] uppercase font-black border border-brand-charcoal px-3 py-1 rounded-full mb-3 shadow-xs flex items-center gap-1">
                  <Crown className="w-3 h-3 text-brand-lime" /> Duel Winner
                </div>
              )}
              
              <div className="flex flex-col items-center text-center gap-1 sm:gap-2 mb-3 w-full">
                <div className="relative shrink-0 mb-1 sm:mb-3">
                  <img loading="lazy" 
                    src={profile1.avatarUrl} 
                    alt={profile1.username}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-full border-2 border-brand-border shadow-md"
                  />
                  <span className="absolute bottom-0 right-0 w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-brand-purple border border-brand-charcoal flex items-center justify-center font-mono text-[8px] sm:text-[9px] font-black text-brand-charcoal">1</span>
                </div>
                
                <div className="text-center min-w-0 flex-1 w-full">
                  <h3 className="font-extrabold text-brand-text-primary text-xs sm:text-sm md:text-base leading-tight truncate">{profile1.name || profile1.username}</h3>
                  <p className="text-brand-purple text-[9px] sm:text-xs font-mono font-bold">@{profile1.username}</p>
                  <p className="text-brand-text-secondary text-[9px] sm:text-[9.5px] md:text-xs line-clamp-1 sm:line-clamp-2 font-medium mt-1 sm:min-h-[28px] sm:max-w-[240px] sm:mx-auto">
                    {profile1.bio || "No profile bio provided."}
                  </p>
                </div>
              </div>
              
              <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-1.5 mt-auto">
                <div className="bg-brand-surface dark:bg-neutral-850 border border-brand-border px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-xl text-[8px] sm:text-[9px] md:text-[10px] font-mono text-center">
                  <span className="text-brand-text-secondary font-bold block uppercase tracking-wider text-[7px] sm:text-[7.5px] mb-0.5">DEV LEVEL</span>
                  <span className="text-brand-purple font-black">{profile1.developerLevel}</span>
                </div>
                <div className="bg-brand-surface dark:bg-neutral-850 border border-brand-border px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-xl text-[8px] sm:text-[9px] md:text-[10px] font-mono text-center">
                  <span className="text-brand-text-secondary font-bold block uppercase tracking-wider text-[7px] sm:text-[7.5px] mb-0.5">GITSCORE</span>
                  <span className="text-brand-text-primary font-black">{profile1.gitScore.toLocaleString()}</span>
                </div>
              </div>

              {/* Specialty badge */}
              {profile2 && getSpecialtyBadge(profile1, profile2) && (
                <div className="mt-2 text-center self-center flex items-center justify-center gap-1 text-[8px] sm:text-[8.5px] font-mono font-bold px-2 py-0.5 bg-neutral-100 dark:bg-neutral-850 rounded border border-brand-border w-full max-w-[140px] truncate">
                  {getSpecialtyBadge(profile1, profile2)?.icon}
                  <span className="text-brand-text-secondary uppercase tracking-wider text-[6.5px] sm:text-[8px]">Class:</span>
                  <span className="text-brand-text-primary font-black truncate">{getSpecialtyBadge(profile1, profile2)?.label}</span>
                </div>
              )}
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-brand-text-secondary text-[10px] md:text-xs font-bold py-6 sm:py-12 text-center gap-2 w-full">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-neutral-100 dark:bg-neutral-850 border border-brand-border border-dashed flex items-center justify-center text-neutral-300 shrink-0">
                <Users className="w-4 h-4 sm:w-5 sm:h-5 animate-pulse" />
              </div>
              <div className="text-center">
                <span className="font-bold text-brand-text-primary uppercase tracking-wider block text-[8px] sm:text-xs mb-0.5">CHALLENGER 1</span>
                <span className="text-brand-text-secondary font-medium text-[8px] sm:text-xs">Waiting...</span>
              </div>
            </div>
          )}
        </motion.div>

        {/* Central VS Separation Badge (Desktop/Tablet) */}
        <div className="hidden md:flex flex-col items-center justify-center py-2 relative h-full shrink-0">
          <div className="w-[1px] h-20 bg-gradient-to-b from-transparent via-brand-border to-transparent" />
          
          <motion.div 
            animate={profile1 && profile2 ? { scale: [1, 1.08, 1], rotate: [0, -5, 5, 0] } : {}}
            transition={{ duration: 0.8, repeat: Infinity, repeatType: "reverse", repeatDelay: 3 }}
            className={`w-12 h-12 rounded-full border flex items-center justify-center font-sans font-black tracking-tighter text-sm shadow-md relative z-20 ${
              profile1 && profile2
                ? "bg-brand-charcoal text-brand-lime border-brand-lime dark:bg-neutral-900"
                : "bg-brand-surface text-brand-text-secondary border-brand-border"
            }`}
          >
            VS
            {profile1 && profile2 && (
              <span className="absolute inset-0 rounded-full border border-brand-lime animate-ping opacity-25 pointer-events-none" />
            )}
          </motion.div>
          
          <div className="w-[1px] h-20 bg-gradient-to-b from-transparent via-brand-border to-transparent" />
        </div>

        {/* Profile 2 card */}
        <motion.div 
          layout
          className={`bg-brand-surface border rounded-2xl md:rounded-[28px] p-3 sm:p-4 md:p-6 shadow-sm transition-all duration-300 relative overflow-hidden flex flex-col justify-between h-full min-h-[170px] sm:min-h-[220px] ${
            profile2 ? "border-brand-border" : "border-brand-border border-dashed"
          } ${battleWins.champion === 2 ? "ring-2 ring-brand-lime bg-brand-lime/5 border-brand-lime" : ""}`}
        >
          {profile2 ? (
            <div className="flex flex-col h-full relative z-10 w-full">
              {battleWins.champion === 2 && (
                <div className="self-center bg-brand-lime text-brand-charcoal font-mono text-[8px] uppercase font-black border border-brand-charcoal px-3 py-1 rounded-full mb-3 shadow-xs flex items-center gap-1">
                  <Crown className="w-3 h-3 text-brand-purple" /> Duel Winner
                </div>
              )}
              
              <div className="flex flex-col items-center text-center gap-1 sm:gap-2 mb-3 w-full">
                <div className="relative shrink-0 mb-1 sm:mb-3">
                  <img loading="lazy" 
                    src={profile2.avatarUrl} 
                    alt={profile2.username}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-full border-2 border-brand-border shadow-md"
                  />
                  <span className="absolute bottom-0 right-0 w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-brand-lime border border-brand-charcoal flex items-center justify-center font-mono text-[8px] sm:text-[9px] font-black text-brand-charcoal">2</span>
                </div>
                
                <div className="text-center min-w-0 flex-1 w-full">
                  <h3 className="font-extrabold text-brand-text-primary text-xs sm:text-sm md:text-base leading-tight truncate">{profile2.name || profile2.username}</h3>
                  <p className="text-brand-lime text-[9px] sm:text-xs font-mono font-bold">@{profile2.username}</p>
                  <p className="text-brand-text-secondary text-[9px] sm:text-[9.5px] md:text-xs line-clamp-1 sm:line-clamp-2 font-medium mt-1 sm:min-h-[28px] sm:max-w-[240px] sm:mx-auto">
                    {profile2.bio || "No profile bio provided."}
                  </p>
                </div>
              </div>
              
              <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-1.5 mt-auto">
                <div className="bg-brand-surface dark:bg-neutral-850 border border-brand-border px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-xl text-[8px] sm:text-[9px] md:text-[10px] font-mono text-center">
                  <span className="text-brand-text-secondary font-bold block uppercase tracking-wider text-[7px] sm:text-[7.5px] mb-0.5">DEV LEVEL</span>
                  <span className="text-brand-lime font-black">{profile2.developerLevel}</span>
                </div>
                <div className="bg-brand-surface dark:bg-neutral-850 border border-brand-border px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-xl text-[8px] sm:text-[9px] md:text-[10px] font-mono text-center">
                  <span className="text-brand-text-secondary font-bold block uppercase tracking-wider text-[7px] sm:text-[7.5px] mb-0.5">GITSCORE</span>
                  <span className="text-brand-text-primary font-black">{profile2.gitScore.toLocaleString()}</span>
                </div>
              </div>

              {/* Specialty badge */}
              {profile1 && getSpecialtyBadge(profile2, profile1) && (
                <div className="mt-2 text-center self-center flex items-center justify-center gap-1 text-[8px] sm:text-[8.5px] font-mono font-bold px-2 py-0.5 bg-neutral-100 dark:bg-neutral-850 rounded border border-brand-border w-full max-w-[140px] truncate">
                  {getSpecialtyBadge(profile2, profile1)?.icon}
                  <span className="text-brand-text-secondary uppercase tracking-wider text-[6.5px] sm:text-[8px]">Class:</span>
                  <span className="text-brand-text-primary font-black truncate">{getSpecialtyBadge(profile2, profile1)?.label}</span>
                </div>
              )}
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-brand-text-secondary text-[10px] md:text-xs font-bold py-6 sm:py-12 text-center gap-2 w-full">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-neutral-100 dark:bg-neutral-850 border border-brand-border border-dashed flex items-center justify-center text-neutral-300 shrink-0">
                <Users className="w-4 h-4 sm:w-5 sm:h-5 animate-pulse" />
              </div>
              <div className="text-center">
                <span className="font-bold text-brand-text-primary uppercase tracking-wider block text-[8px] sm:text-xs mb-0.5">CHALLENGER 2</span>
                <span className="text-brand-text-secondary font-medium text-[8px] sm:text-xs">Waiting...</span>
              </div>
            </div>
          )}
        </motion.div>

      </div>

      {/* Floating VS Badge for Mobile only */}
      <div className="md:hidden absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none">
        <motion.div 
          animate={profile1 && profile2 ? { scale: [1, 1.08, 1], rotate: [0, -5, 5, 0] } : {}}
          transition={{ duration: 0.8, repeat: Infinity, repeatType: "reverse", repeatDelay: 3 }}
          className={`w-8 h-8 rounded-full border flex items-center justify-center font-sans font-black tracking-tighter text-[10px] shadow-md ${
            profile1 && profile2
              ? "bg-brand-charcoal text-brand-lime border-brand-lime dark:bg-neutral-900"
              : "bg-brand-surface text-brand-text-secondary border-brand-border"
          }`}
        >
          VS
        </motion.div>
      </div>

    </div>

      {/* Combat Report and Arena Verdict */}
      {profile1 && profile2 && report && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="border border-brand-border bg-brand-surface/40 rounded-2xl md:rounded-[28px] overflow-hidden shadow-inner font-sans"
        >
          {/* Verdict Banner Header */}
          <div className="bg-brand-charcoal text-white dark:bg-neutral-900 px-4 py-3 md:px-6 md:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-brand-border">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-brand-lime" />
              <span className="text-[10px] md:text-xs font-mono font-black uppercase tracking-widest text-neutral-300">Arena Combat Report</span>
            </div>
            
            <div className="inline-flex items-center gap-2">
              <span className="text-[8px] font-mono font-black uppercase tracking-wider text-neutral-400 px-2 py-0.5 bg-neutral-800 rounded">
                {report.victoryType}
              </span>
              <span className="text-[10px] md:text-xs font-bold text-white">
                Verdict: <span className="text-brand-lime font-black">{report.winnerName === "Both Developers" ? "Perfect Draw" : report.winnerName}</span>
              </span>
            </div>
          </div>

          <div className="p-4 md:p-6 space-y-4">
            {/* Verdict analysis text */}
            <div className="flex gap-3.5 items-start bg-white dark:bg-neutral-900 border border-brand-border p-3.5 rounded-xl md:rounded-2xl shadow-2xs">
              <MessageSquare className="w-4.5 h-4.5 text-brand-purple shrink-0 mt-0.5" />
              <div className="space-y-1.5">
                <h5 className="font-black text-[11px] uppercase tracking-wider text-brand-text-primary">Judges' Combat Analysis</h5>
                <p className="text-brand-text-secondary text-[11px] md:text-xs font-semibold leading-relaxed">
                  {report.verdictDescription}
                </p>
              </div>
            </div>

            {/* Micro point highlights */}
            {report.points.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {report.points.map((pt, i) => (
                  <div 
                    key={i}
                    className="p-3 bg-brand-surface dark:bg-neutral-850 border border-brand-border rounded-xl text-[10px] md:text-xs flex items-center gap-2.5 font-medium leading-normal text-brand-text-primary"
                  >
                    <span className="w-5 h-5 rounded-lg bg-brand-purple/10 border border-brand-purple/20 flex items-center justify-center font-mono font-black text-brand-purple text-[10px] shrink-0">
                      0{i + 1}
                    </span>
                    <span dangerouslySetInnerHTML={{ __html: pt.replace(/\*\*(.*?)\*\*/g, "<strong class='font-black text-brand-text-primary'>$1</strong>") }} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* Share Battle Card Studio */}
      {profile1 && profile2 && report && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-brand-surface border border-brand-border rounded-2xl md:rounded-[28px] p-4 md:p-6 shadow-md font-sans"
        >
          <div className="flex items-center gap-2 border-b border-neutral-100 dark:border-neutral-800/80 pb-4 mb-5">
            <Sparkles className="w-5 h-5 text-brand-purple" />
            <div>
              <h3 className="text-sm md:text-base font-black text-brand-text-primary uppercase tracking-wider leading-none">Battle Card Studio</h3>
              <p className="text-[10px] md:text-xs text-brand-text-secondary font-medium mt-1">Design and export a premium match trading card summarizing this open source duel.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6 items-start">
            
            {/* Customizer Sidebar */}
            <div className="space-y-4 bg-neutral-50 dark:bg-neutral-900 border border-brand-border p-4 rounded-2xl order-2 lg:order-1">
              
              {/* Theme Selector */}
              <div className="space-y-2">
                <label className="text-[9px] font-mono font-bold text-brand-text-secondary uppercase tracking-widest block">Card Atmosphere Preset</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: "cosmic", label: "Cosmic Neon" },
                    { id: "obsidian", label: "Obsidian Matte" },
                    { id: "matrix", label: "Matrix Terminal" },
                    { id: "nord", label: "Nordic Snow" }
                  ].map((t) => (
                    <button
                      key={t.id}
                      onClick={() => setBattleCardTheme(t.id as any)}
                      className={`py-2 px-2 rounded-xl text-[10px] md:text-xs font-bold border transition cursor-pointer text-center ${
                        battleCardTheme === t.id 
                          ? "bg-brand-charcoal border-brand-charcoal text-brand-lime font-black shadow-xs dark:bg-neutral-800 dark:text-brand-lime" 
                          : "bg-white dark:bg-neutral-900 hover:bg-neutral-100 dark:hover:bg-neutral-850 border-brand-border text-brand-text-secondary font-semibold"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Show QR code toggle */}
              <div className="flex items-center justify-between border-t border-brand-border/60 pt-3">
                <span className="text-[11px] md:text-xs font-bold text-brand-text-primary">Show QR Match Code</span>
                <button
                  onClick={() => setShowQR(!showQR)}
                  className={`w-10 h-6 rounded-full p-1 transition-colors duration-200 focus:outline-none cursor-pointer ${
                    showQR ? "bg-brand-charcoal dark:bg-brand-lime" : "bg-neutral-300 dark:bg-neutral-800"
                  }`}
                >
                  <div className={`bg-white dark:bg-brand-charcoal w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                    showQR ? "translate-x-4" : "translate-x-0"
                  }`} />
                </button>
              </div>

              {/* Actions */}
              <div className="space-y-2 pt-3 border-t border-brand-border/60">
                <button
                  onClick={handleDownloadCard}
                  disabled={isExporting}
                  className="w-full bg-brand-charcoal hover:bg-neutral-800 text-white dark:bg-brand-purple dark:text-brand-charcoal py-3 px-4 rounded-xl text-[10px] md:text-xs font-black tracking-wider uppercase transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 shadow-sm"
                >
                  {isExporting ? (
                    <>
                      <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Capturing Canvas...
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      Download High-Res PNG
                    </>
                  )}
                </button>

                <button
                  onClick={handleCopyLink}
                  className="w-full bg-white hover:bg-neutral-50 dark:bg-neutral-900 dark:hover:bg-neutral-850 text-brand-text-primary border border-brand-border py-3 px-4 rounded-xl text-[10px] md:text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-2xs"
                >
                  {cardCopied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-500" />
                      <span className="text-emerald-500">Battle URL Copied!</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-4 h-4 text-brand-text-secondary" />
                      Copy Battle URL
                    </>
                  )}
                </button>
              </div>

            </div>

            {/* Live Interactive Card Canvas Container */}
            <div className="flex flex-col items-center justify-center p-4 border border-brand-border rounded-2xl bg-neutral-100 dark:bg-neutral-950 w-full overflow-hidden order-1 lg:order-2">
              
              {/* Actual Capture Wrapper - Fixed size to guarantee sharp capturing on all viewports, scales beautifully on mobile screens */}
              <div ref={cardContainerRef} className="w-full flex items-center justify-center overflow-hidden py-2 select-none">
                <div 
                  style={{
                    width: `${580 * cardScale}px`,
                    height: `${350 * cardScale}px`,
                    position: "relative",
                  }}
                  className="shrink-0 transition-all duration-200"
                >
                  {/* Visually rendered scaled card */}
                  <div 
                    style={{
                      position: "absolute",
                      left: "50%",
                      top: 0,
                      transform: `translate(-50%) scale(${cardScale})`,
                      transformOrigin: "top center",
                    }}
                    className={`w-[580px] h-[350px] rounded-3xl p-6 flex flex-col justify-between overflow-hidden shadow-2xl shrink-0 ${
                      battleCardTheme === "cosmic" 
                        ? "bg-gradient-to-br from-[#0B091B] via-[#111124] to-[#1E1435] text-white border border-[#A855F7]/30 shadow-[0_0_30px_rgba(168,85,247,0.15)]"
                        : battleCardTheme === "obsidian"
                        ? "bg-gradient-to-b from-[#121212] to-[#1C1C1C] text-white border border-[#2A2A2A] shadow-xl"
                        : battleCardTheme === "matrix"
                        ? "bg-gradient-to-br from-[#020804] via-[#051408] to-[#0A260F] text-[#4ADE80] border border-[#22C55E]/40 font-mono shadow-[0_0_20px_rgba(34,197,94,0.15)]"
                        : "bg-gradient-to-br from-[#F5F7FA] via-[#E4E8F0] to-[#D1D8E6] text-[#2C3E50] border border-[#BAC3D1] shadow-xl"
                    }`}
                  >
                    {renderBattleCardContent()}
                  </div>
                </div>
              </div>

              {/* Dedicated Offscreen Battle Card - Placed in a high-fidelity wrapper out of viewport to avoid clipping/transform issues */}
              <div 
                style={{ 
                  position: "absolute", 
                  left: "-9999px", 
                  top: "-9999px", 
                  width: "580px", 
                  height: "350px", 
                  overflow: "hidden", 
                  pointerEvents: "none" 
                }}
              >
                <div 
                  ref={battleCardRef}
                  style={{
                    position: "relative",
                    width: "580px",
                    height: "350px",
                  }}
                  className={`w-[580px] h-[350px] rounded-3xl p-6 flex flex-col justify-between overflow-hidden shadow-2xl shrink-0 ${
                    battleCardTheme === "cosmic" 
                      ? "bg-gradient-to-br from-[#0B091B] via-[#111124] to-[#1E1435] text-white border border-[#A855F7]/30 shadow-[0_0_30px_rgba(168,85,247,0.15)]"
                      : battleCardTheme === "obsidian"
                      ? "bg-gradient-to-b from-[#121212] to-[#1C1C1C] text-white border border-[#2A2A2A] shadow-xl"
                      : battleCardTheme === "matrix"
                      ? "bg-gradient-to-br from-[#020804] via-[#051408] to-[#0A260F] text-[#4ADE80] border border-[#22C55E]/40 font-mono shadow-[0_0_20px_rgba(34,197,94,0.15)]"
                      : "bg-gradient-to-br from-[#F5F7FA] via-[#E4E8F0] to-[#D1D8E6] text-[#2C3E50] border border-[#BAC3D1] shadow-xl"
                  }`}
                >
                  {renderBattleCardContent()}
                </div>
              </div>

            </div>

          </div>
        </motion.div>
      )}

      {/* Side-by-side detailed Metrics breakdown */}
      {profile1 && profile2 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.99 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-brand-surface border border-brand-border rounded-2xl md:rounded-[28px] p-4 md:p-6 shadow-sm font-sans"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-neutral-100 dark:border-neutral-800/80 pb-4 mb-5 gap-2">
            <div className="flex items-center gap-2">
              <BarChart2 className="w-5 h-5 text-brand-purple" />
              <h3 className="text-[10px] md:text-xs font-mono font-black tracking-widest text-brand-text-secondary uppercase">Detailed Battle Matrix</h3>
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-[9px] font-mono font-black uppercase tracking-wider text-brand-text-secondary">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-brand-purple border border-brand-charcoal/10" /> P1: @{profile1.username}</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-brand-lime border border-brand-charcoal/10" /> P2: @{profile2.username}</span>
            </div>
          </div>
          
          {/* Detailed matrix list (Desktop/Tablet) */}
          <div className="space-y-5 hidden sm:block">
            {metrics.map((metric) => {
              const { w1, w2 } = compareMetric(metric.val1, metric.val2);
              const progress = getMetricProgress(metric.val1, metric.val2);
              
              return (
                <div key={metric.label} className="space-y-2 border-b border-neutral-100 dark:border-neutral-800/30 last:border-0 pb-4 last:pb-0">
                  
                  {/* Values & Label row */}
                  <div className="flex flex-col sm:grid sm:grid-cols-3 items-center text-center gap-2 sm:gap-0">
                    
                    {/* Central Icon & Label - Top on mobile for context */}
                    <div className="flex items-center justify-center gap-1.5 order-1 sm:order-2">
                      <div className="p-1 rounded bg-neutral-100 dark:bg-neutral-850 border border-brand-border">
                        {metric.icon}
                      </div>
                      <span className="text-brand-text-primary font-black text-[10px] md:text-xs tracking-tight">{metric.label}</span>
                    </div>

                    {/* Challenger 1 value */}
                    <div className="text-left w-full sm:w-auto flex items-center justify-between sm:justify-start order-2 sm:order-1 border-b sm:border-b-0 border-neutral-100 dark:border-neutral-800/10 pb-1 sm:pb-0">
                      <span className="sm:hidden text-[9px] font-mono font-bold text-brand-text-secondary uppercase">Challenger 1</span>
                      <div className="flex items-center gap-1.5">
                        <span className={`font-mono text-xs md:text-sm font-black transition-colors ${w1 ? "text-brand-purple font-black" : "text-brand-text-secondary font-bold"}`}>
                          {metric.val1.toLocaleString()}
                        </span>
                        {w1 && (
                          <span className="inline-block text-[8px] font-mono font-black uppercase text-brand-charcoal bg-brand-purple/20 border border-brand-purple/30 rounded px-1.5 py-0.5 select-none leading-none align-middle shadow-2xs">
                            WIN
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Challenger 2 value */}
                    <div className="text-right w-full sm:w-auto flex items-center justify-between sm:justify-end order-3 sm:order-3 pt-1 sm:pt-0">
                      <span className="sm:hidden text-[9px] font-mono font-bold text-brand-text-secondary uppercase">Challenger 2</span>
                      <div className="flex items-center gap-1.5">
                        {w2 && (
                          <span className="inline-block text-[8px] font-mono font-black uppercase text-brand-lime bg-brand-lime/20 border border-brand-lime/30 rounded px-1.5 py-0.5 select-none leading-none align-middle shadow-2xs">
                            WIN
                          </span>
                        )}
                        <span className={`font-mono text-xs md:text-sm font-black transition-colors ${w2 ? "text-brand-lime font-black" : "text-brand-text-secondary font-bold"}`}>
                          {metric.val2.toLocaleString()}
                        </span>
                      </div>
                    </div>

                  </div>

                  {/* Comparative back-to-back horizontal progress bar */}
                  <div className="relative pt-1 sm:pt-0">
                    {/* Background track */}
                    <div className="w-full bg-neutral-100 dark:bg-neutral-850 h-2 rounded-full overflow-hidden flex shadow-inner border border-brand-border">
                      {/* Left side (Challenger 1) */}
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${progress.p1}%` }}
                        transition={{ duration: 0.6, ease: "easeOut" }}
                        className={`h-full border-r border-brand-charcoal/10 ${
                          w1 ? "bg-brand-purple" : "bg-brand-purple/40"
                        }`}
                      />
                      {/* Right side (Challenger 2) */}
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${progress.p2}%` }}
                        transition={{ duration: 0.6, ease: "easeOut" }}
                        className={`h-full ${
                          w2 ? "bg-brand-lime" : "bg-brand-lime/40"
                        }`}
                      />
                    </div>
                  </div>

                  {/* Context helper description */}
                  <div className="text-center pt-0.5">
                    <span className="text-[8px] md:text-[9px] font-mono text-brand-text-secondary font-bold uppercase tracking-wider block opacity-70">
                      {metric.desc}
                    </span>
                  </div>

                </div>
              );
            })}
          </div>

          {/* Detailed matrix bento grid (Mobile only) */}
          <div className="grid grid-cols-2 gap-2 sm:hidden">
            {metrics.map((metric) => {
              const { w1, w2 } = compareMetric(metric.val1, metric.val2);
              const progress = getMetricProgress(metric.val1, metric.val2);
              
              return (
                <div 
                  key={metric.label} 
                  className="bg-neutral-50 dark:bg-neutral-900 border border-brand-border rounded-xl p-2.5 flex flex-col justify-between shadow-2xs relative overflow-hidden"
                >
                  {/* Small decorative corner light accent depending on winner */}
                  <div className={`absolute top-0 right-0 w-6 h-6 rounded-bl-full opacity-5 pointer-events-none ${
                    w1 ? "bg-brand-purple" : w2 ? "bg-brand-lime" : "bg-neutral-400"
                  }`} />

                  {/* Header: Icon + Name */}
                  <div className="flex items-center gap-1.5 mb-1.5 w-full min-w-0">
                    <div className="p-1 rounded bg-neutral-100 dark:bg-neutral-800 border border-brand-border shrink-0">
                      {React.cloneElement(metric.icon, { className: "w-3 h-3" })}
                    </div>
                    <span className="text-brand-text-primary font-black text-[9px] tracking-tight truncate leading-tight flex-1">
                      {metric.label}
                    </span>
                  </div>

                  {/* Values side-by-side with comparison */}
                  <div className="flex items-center justify-between font-mono text-[9px] mb-1.5 leading-none w-full">
                    {/* Challenger 1 value */}
                    <div className="flex flex-col items-start min-w-0">
                      <span className="text-[6px] text-brand-text-secondary/50 font-bold uppercase tracking-wider mb-0.5">P1</span>
                      <div className="flex items-center gap-0.5">
                        <span className={`font-black truncate ${w1 ? "text-brand-purple" : "text-brand-text-secondary font-medium"}`}>
                          {metric.val1.toLocaleString()}
                        </span>
                        {w1 && <span className="text-[6.5px] text-brand-purple font-black shrink-0">★</span>}
                      </div>
                    </div>
                    
                    {/* Separator VS */}
                    <span className="text-brand-text-secondary/30 text-[7px] font-black italic shrink-0 px-0.5">vs</span>

                    {/* Challenger 2 value */}
                    <div className="flex flex-col items-end min-w-0">
                      <span className="text-[6px] text-brand-text-secondary/50 font-bold uppercase tracking-wider mb-0.5">P2</span>
                      <div className="flex items-center gap-0.5">
                        {w2 && <span className="text-[6.5px] text-brand-lime font-black shrink-0">★</span>}
                        <span className={`font-black truncate ${w2 ? "text-brand-lime" : "text-brand-text-secondary font-medium"}`}>
                          {metric.val2.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Mini visual comparative progress bar */}
                  <div className="w-full bg-neutral-100 dark:bg-neutral-800 h-1 rounded-full overflow-hidden flex border border-brand-border/30 mb-1 shrink-0">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${progress.p1}%` }}
                      transition={{ duration: 0.6, ease: "easeOut" }}
                      className={`h-full ${w1 ? "bg-brand-purple" : "bg-brand-purple/40"}`}
                    />
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${progress.p2}%` }}
                      transition={{ duration: 0.6, ease: "easeOut" }}
                      className={`h-full ${w2 ? "bg-brand-lime" : "bg-brand-lime/40"}`}
                    />
                  </div>

                  {/* Description helper */}
                  <span className="text-[6px] font-mono text-brand-text-secondary font-bold uppercase tracking-wider text-center block leading-none opacity-50 truncate w-full">
                    {metric.desc}
                  </span>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}

    </div>
  );
})
