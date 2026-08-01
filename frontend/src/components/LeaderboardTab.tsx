import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Trophy, Search, Star, Users, Award, Zap, ArrowUpDown, Shield, Swords, Eye, Flame, Calendar, Sparkles, AlertCircle, RefreshCw } from "lucide-react";
import { LeaderboardEntry } from "../types.js";

interface LeaderboardTabProps {
  currentProfile?: any;
  onSelectProfile?: (username: string) => void;
  onTabChange?: (tabId: any) => void;
}

export default React.memo(function LeaderboardTab({ currentProfile, onSelectProfile, onTabChange }: LeaderboardTabProps) {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Custom Filters & Sorters
  const [sortBy, setSortBy] = useState<"gitScore" | "totalStars" | "followers">("gitScore");
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");
  const [tierFilter, setTierFilter] = useState<"all" | "legendary" | "senior" | "junior">("all");
  const [expandedUser, setExpandedUser] = useState<string | null>(null);

  // Fetch real global leaderboard from server API
  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/leaderboard");
      if (res.ok) {
        const data = await res.json();
        setEntries(data);
      }
    } catch (err) {
      console.error("Failed to load leaderboard data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  // Filter & Sort leaderboard dynamically
  const sortedAndFilteredEntries = useMemo(() => {
    let result = [...entries];

    // 1. Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (e) =>
          e.username.toLowerCase().includes(q) ||
          (e.name && e.name.toLowerCase().includes(q))
      );
    }

    // 2. Tier Filter
    if (tierFilter !== "all") {
      result = result.filter((e) => {
        const score = e.gitScore || 0;
        const levelName = (e.developerLevel || "").toLowerCase();
        
        const isLegendary = levelName.includes("legendary") || score >= 5000;
        const isSenior = levelName.includes("commander") || levelName.includes("architect") || (score >= 500 && score < 5000);
        const isJunior = levelName.includes("vanguard") || levelName.includes("apprentice") || score < 500;
        
        if (tierFilter === "legendary") return isLegendary;
        if (tierFilter === "senior") return isSenior && !isLegendary;
        if (tierFilter === "junior") return isJunior && !isSenior && !isLegendary;
        return true;
      });
    }

    // 3. Dynamic Sort
    result.sort((a, b) => {
      let valA = a[sortBy] || 0;
      let valB = b[sortBy] || 0;
      
      if (typeof valA === "string") valA = parseFloat(valA) || 0;
      if (typeof valB === "string") valB = parseFloat(valB) || 0;

      if (valA < valB) return sortOrder === "desc" ? 1 : -1;
      if (valA > valB) return sortOrder === "desc" ? -1 : 1;
      return 0;
    });

    return result;
  }, [entries, searchQuery, sortBy, sortOrder, tierFilter]);

  // Top 3 Podium dynamically sorted by active sortBy metric
  const podiumData = useMemo(() => {
    if (entries.length === 0) return { r1: null, r2: null, r3: null };
    const overallSorted = [...entries].sort((a, b) => {
      const valA = typeof a[sortBy] === "number" ? a[sortBy] : parseFloat(a[sortBy] as any) || 0;
      const valB = typeof b[sortBy] === "number" ? b[sortBy] : parseFloat(b[sortBy] as any) || 0;
      return valB - valA;
    });
    return {
      r1: overallSorted[0] || null,
      r2: overallSorted[1] || null,
      r3: overallSorted[2] || null,
    };
  }, [entries, sortBy]);

  // Find where the currently active profile stands
  const myStanding = useMemo(() => {
    if (!currentProfile || entries.length === 0) return null;
    
    // Sort overall list by the active sortBy metric
    const overallSorted = [...entries].sort((a, b) => {
      const valA = b[sortBy] || 0;
      const valB = a[sortBy] || 0;
      return valA - valB;
    });

    const index = overallSorted.findIndex((e) => e.username.toLowerCase() === currentProfile.username.toLowerCase());
    if (index === -1) return null;

    const rank = index + 1;
    const player = overallSorted[index];
    const nextPlayer = index > 0 ? overallSorted[index - 1] : null;
    
    const diff = nextPlayer ? (nextPlayer[sortBy] || 0) - (player[sortBy] || 0) : 0;

    return {
      rank,
      player,
      nextPlayer,
      diff: Math.max(0, diff),
      totalPlayers: overallSorted.length
    };
  }, [currentProfile, entries, sortBy]);

  // Handler to compare another developer with the active user
  const handleChallenge = (targetUsername: string) => {
    if (onTabChange) {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", "compare");
      if (currentProfile) {
        url.searchParams.set("u1", currentProfile.username);
      } else {
        url.searchParams.set("u1", "octocat"); // default fallback
      }
      url.searchParams.set("u2", targetUsername);
      window.history.pushState({}, "", url.toString());
      onTabChange("compare");
    }
  };

  const handleInspect = (username: string) => {
    if (onSelectProfile) {
      onSelectProfile(username);
    }
  };

  return (
    <div className="space-y-4 md:space-y-6">
      
      {/* Visual Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 md:w-11 md:h-11 rounded-xl bg-brand-charcoal flex items-center justify-center text-brand-lime border border-neutral-800 shadow-sm shrink-0">
            <Trophy className="w-4.5 h-4.5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg md:text-xl font-black text-brand-charcoal font-sans">Global All-Time Leaderboard</h2>
              <span className="bg-emerald-500/10 text-emerald-600 border border-emerald-500/30 text-[8px] md:text-[9.5px] font-mono px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> LIVE DB (TOP 500)
              </span>
            </div>
            <p className="text-[8.5px] md:text-xs text-brand-text-secondary font-medium">
              Real-time database storing every profile pulsed across all GitPulse app users. Ranked dynamically by GitScore XP, Stars, and Followers.
            </p>
          </div>
        </div>
        
        {/* Search Bar & Live Sync */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={fetchLeaderboard}
            disabled={loading}
            className="p-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 border border-brand-border rounded-lg transition shrink-0 cursor-pointer"
            title="Refresh Live Global Leaderboard Data"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-brand-purple" : ""}`} />
          </button>
          <div className="relative w-full sm:w-60 font-sans">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-brand-text-secondary/50" />
            <input
              type="text"
              placeholder="Search developer profiles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-zinc-100 border border-brand-border rounded-lg text-[9px] md:text-xs placeholder-brand-text-secondary/50 text-brand-charcoal focus:outline-none focus:border-brand-charcoal/30 transition-all font-semibold"
            />
          </div>
        </div>
      </div>

      {/* Global Database Quick Metrics Banner */}
      {entries.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 md:gap-3 bg-zinc-900 border border-zinc-800 rounded-2xl p-2.5 md:p-4 text-white font-mono shadow-sm">
          <div className="bg-zinc-950/60 border border-zinc-800 rounded-xl p-2 md:p-3">
            <span className="text-[7.5px] md:text-[9px] text-zinc-400 font-bold uppercase tracking-wider block">Ranked Developers</span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-xs md:text-lg font-black text-brand-lime">{entries.length}</span>
              <span className="text-[8px] md:text-[10px] text-zinc-500 font-bold">/ 500 MAX</span>
            </div>
          </div>
          <div className="bg-zinc-950/60 border border-zinc-800 rounded-xl p-2 md:p-3">
            <span className="text-[7.5px] md:text-[9px] text-zinc-400 font-bold uppercase tracking-wider block">Top Global Score</span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-xs md:text-lg font-black text-purple-400">{entries[0]?.gitScore ? entries[0].gitScore.toLocaleString() : 0}</span>
              <span className="text-[8px] md:text-[10px] text-zinc-500 font-bold">XP</span>
            </div>
          </div>
          <div className="bg-zinc-950/60 border border-zinc-800 rounded-xl p-2 md:p-3">
            <span className="text-[7.5px] md:text-[9px] text-zinc-400 font-bold uppercase tracking-wider block">Average Global Score</span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-xs md:text-lg font-black text-blue-400">
                {Math.round(entries.reduce((a, b) => a + (b.gitScore || 0), 0) / (entries.length || 1)).toLocaleString()}
              </span>
              <span className="text-[8px] md:text-[10px] text-zinc-500 font-bold">XP</span>
            </div>
          </div>
          <div className="bg-zinc-950/60 border border-zinc-800 rounded-xl p-2 md:p-3">
            <span className="text-[7.5px] md:text-[9px] text-zinc-400 font-bold uppercase tracking-wider block">Database Persistence</span>
            <div className="flex items-center gap-1 mt-0.5">
              <Shield className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-[9px] md:text-xs font-bold text-emerald-400">MongoDB Atlas</span>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="space-y-3 py-12 animate-pulse">
          <div className="h-28 bg-zinc-100 rounded-2xl w-full" />
          <div className="h-10 bg-zinc-100 rounded-xl w-full" />
          <div className="h-10 bg-zinc-100 rounded-xl w-full" />
        </div>
      ) : entries.length === 0 ? (
        <div className="bg-brand-surface border border-brand-border rounded-2xl py-16 px-6 text-center space-y-4 shadow-sm">
          <p className="text-brand-text-secondary font-mono font-bold">No global database records found yet. Search profiles on GitPulse to populate the global leaderboard!</p>
          <button
            onClick={fetchLeaderboard}
            className="px-4 py-2 bg-brand-charcoal hover:bg-neutral-800 text-white rounded-xl text-xs font-bold transition inline-flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh Global Database
          </button>
        </div>
      ) : (
        <div className="space-y-6 md:space-y-8">

          {/* Gamified Standing banner for loaded Profile */}
          <AnimatePresence>
            {currentProfile && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-zinc-950 border border-zinc-800 rounded-2xl p-3.5 md:p-5 text-white font-sans shadow-md relative overflow-hidden"
              >
                {/* Visual Accent */}
                <div className="absolute right-0 top-0 w-28 h-28 bg-brand-lime/10 rounded-full blur-2xl pointer-events-none" />
                
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 relative z-10">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 md:w-11 md:h-11 rounded-lg bg-brand-lime flex items-center justify-center text-zinc-950 font-mono font-black text-xs md:text-lg shadow-sm border border-brand-lime shrink-0">
                      {myStanding ? `#${myStanding.rank}` : "UNRANKED"}
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-[8px] md:text-[9.5px] font-mono tracking-wider font-black text-brand-lime uppercase flex items-center gap-1">
                        <Sparkles className="w-3 h-3 fill-current" /> GLOBAL DATABASE STANDING
                      </p>
                      <h4 className="text-[9.5px] md:text-sm font-bold text-white leading-tight">
                        {myStanding ? (
                          <>Ranked <span className="text-brand-lime">#{myStanding.rank}</span> in the Global Leaderboard Database!</>
                        ) : (
                          <>Profile <span className="text-brand-lime">@{currentProfile.username}</span> is analyzed! Perform actions to climb the Global Leaderboard.</>
                        )}
                      </h4>
                      <p className="text-[8px] md:text-xs text-zinc-400 font-medium">
                        Sorting by: <span className="text-white font-semibold uppercase">{sortBy === "gitScore" ? "Pulse GitScore" : sortBy === "totalStars" ? "Repository Stars" : "Follower Count"}</span>
                      </p>
                    </div>
                  </div>

                  {/* Standing Overtake Alert */}
                  <div className="bg-zinc-900/80 border border-zinc-800 px-2.5 py-1.5 md:px-4 md:py-2.5 rounded-xl flex-1 max-w-md font-mono text-[9px] md:text-[11px] leading-normal text-zinc-300">
                    {myStanding?.nextPlayer ? (
                      <p>
                        ⚡ You are only <span className="text-brand-lime font-bold font-sans text-[10px] md:text-xs">{myStanding.diff.toLocaleString()}</span> {sortBy === "gitScore" ? "Pulse XP" : sortBy === "totalStars" ? "Stars" : "Followers"} behind <span className="text-white font-black">@{myStanding.nextPlayer.username}</span>!
                      </p>
                    ) : myStanding ? (
                      <p className="text-brand-lime font-black text-center py-0.5 flex items-center justify-center gap-1">
                        👑 REIGNING #1 CHAMPION IN THIS METRIC VIEW!
                      </p>
                    ) : (
                      <p className="text-amber-400 font-semibold py-0.5">
                        🚀 Your current score is <span className="text-white font-bold">{currentProfile.gitScore?.toLocaleString()} XP</span>. Search and sync to climb the Global Leaderboard!
                      </p>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          
          {/* Top 3 Podium (Elevated Display) - Always reflecting global GitScore champions */}
          <div className="grid grid-cols-3 gap-1.5 md:gap-4 items-end max-w-3xl mx-auto px-1">
            
            {/* Rank 2 (Flank Left) */}
            {podiumData.r2 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="bg-brand-surface border border-brand-border rounded-xl md:rounded-[24px] p-2 md:p-5 text-center flex flex-col items-center justify-center relative order-1 h-32 md:h-64 hover:border-brand-charcoal/20 transition-all shadow-sm"
              >
                <div className="absolute top-1.5 left-1.5 text-[6px] md:text-[10px] font-mono font-bold text-brand-charcoal bg-zinc-200 border border-zinc-300 rounded py-0.5 px-1 md:px-2.5 shadow-xs">
                  🥈<span className="hidden md:inline"> RANK 2</span><span className="md:hidden"> R2</span>
                </div>

                <div className="relative mb-1 md:mb-3 mt-2 md:mt-0">
                  <img loading="lazy" 
                    src={podiumData.r2.avatarUrl} 
                    alt={podiumData.r2.username}
                    referrerPolicy="no-referrer"
                    className="w-8 h-8 md:w-16 md:h-16 rounded-full border-2 border-brand-border object-cover"
                  />
                  <div className="absolute -bottom-1 -right-1 bg-zinc-200 text-brand-charcoal rounded-full w-4 h-4 md:w-5 md:h-5 text-[8px] md:text-[10px] flex items-center justify-center font-bold border border-zinc-300">
                    2
                  </div>
                </div>

                <h3 className="font-extrabold text-brand-charcoal text-[8px] md:text-sm line-clamp-1">{podiumData.r2.name || podiumData.r2.username}</h3>
                <span className="text-brand-text-secondary text-[7.5px] md:text-xs font-mono font-semibold mb-1.5 md:mb-3 line-clamp-1 truncate block max-w-full">@{podiumData.r2.username}</span>

                <div className="bg-neutral-100 border border-brand-border rounded-md md:rounded-xl px-1.5 py-0.5 md:px-3 md:py-1 font-mono text-[7px] md:text-xs flex items-center gap-0.5 md:gap-1 font-bold">
                  <span className="text-brand-purple font-black">{(podiumData.r2[sortBy] || 0).toLocaleString()}</span>
                  <span className="text-[7.5px] md:text-[10px] text-brand-text-secondary uppercase">{sortBy === "gitScore" ? "PULSE" : sortBy === "totalStars" ? "STARS" : "FOLLOWERS"}</span>
                </div>
              </motion.div>
            )}

            {/* Rank 1 (Center Premium Elevation) */}
            {podiumData.r1 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="bg-brand-surface border-2 border-brand-charcoal rounded-xl md:rounded-[28px] p-2 md:p-6 text-center flex flex-col items-center justify-center relative order-2 h-36 md:h-72 shadow-md hover:shadow-lg transition-all"
              >
                <div className="absolute top-1.5 left-1.5 text-[6px] md:text-[10px] font-mono font-black text-brand-charcoal bg-brand-lime border border-brand-charcoal rounded py-0.5 px-1 md:px-2.5 flex items-center gap-0.5 md:gap-1 shadow-xs">
                  <Award className="w-2 md:w-3 h-2 md:h-3 fill-current" /> 🏆<span className="hidden md:inline"> #1 CHAMPION</span><span className="md:hidden"> #1</span>
                </div>

                <div className="relative mb-1.5 md:mb-4 mt-2.5 md:mt-0">
                  <div className="absolute -inset-1 bg-brand-purple rounded-full blur-xs opacity-40 animate-pulse" />
                  <img loading="lazy" 
                    src={podiumData.r1.avatarUrl} 
                    alt={podiumData.r1.username}
                    referrerPolicy="no-referrer"
                    className="relative w-10 h-10 md:w-20 md:h-20 rounded-full border-2 border-brand-charcoal object-cover"
                  />
                  <div className="absolute -bottom-1 -right-1 bg-brand-lime text-brand-charcoal rounded-full w-4.5 h-4.5 md:w-6 md:h-6 text-[8px] md:text-xs flex items-center justify-center font-black border-2 border-brand-charcoal shadow-xs">
                    1
                  </div>
                </div>

                <h3 className="font-black text-brand-charcoal text-[9px] md:text-base line-clamp-1">{podiumData.r1.name || podiumData.r1.username}</h3>
                <span className="text-brand-purple text-[7.5px] md:text-xs font-mono mb-1.5 md:mb-4 font-bold block max-w-full truncate line-clamp-1">@{podiumData.r1.username}</span>

                <div className="bg-brand-charcoal text-brand-lime border border-neutral-800 rounded-md md:rounded-xl px-1.5 py-0.5 md:px-4 md:py-1.5 font-mono text-[7px] md:text-sm shadow-sm flex items-center gap-0.5 md:gap-1 font-bold">
                  <Zap className="w-2 md:w-3.5 h-2 md:h-3.5 text-brand-lime fill-current" />
                  <span className="text-brand-lime font-black">{(podiumData.r1[sortBy] || 0).toLocaleString()}</span>
                  <span className="hidden sm:inline text-[9px] text-neutral-400 font-bold ml-0.5 uppercase">{sortBy === "gitScore" ? "PULSE" : sortBy === "totalStars" ? "STARS" : "FOLLOWERS"}</span>
                </div>
              </motion.div>
            )}

            {/* Rank 3 (Flank Right) */}
            {podiumData.r3 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="bg-brand-surface border border-brand-border rounded-xl md:rounded-[24px] p-2 md:p-5 text-center flex flex-col items-center justify-center relative order-3 h-32 md:h-64 hover:border-brand-charcoal/20 transition-all shadow-sm"
              >
                <div className="absolute top-1.5 left-1.5 text-[6px] md:text-[10px] font-mono font-bold text-[#b87333] bg-[#fdf5e6] border border-[#f5deb3] rounded py-0.5 px-1 md:px-2.5 shadow-xs">
                  🥉<span className="hidden md:inline"> RANK 3</span><span className="md:hidden"> R3</span>
                </div>

                <div className="relative mb-1 md:mb-3 mt-2 md:mt-0">
                  <img loading="lazy" 
                    src={podiumData.r3.avatarUrl} 
                    alt={podiumData.r3.username}
                    referrerPolicy="no-referrer"
                    className="w-8 h-8 md:w-16 md:h-16 rounded-full border-2 border-brand-border object-cover"
                  />
                  <div className="absolute -bottom-1 -right-1 bg-[#b87333] text-white rounded-full w-4 h-4 md:w-5 md:h-5 text-[8px] md:text-[10px] flex items-center justify-center font-bold border border-amber-800">
                    3
                  </div>
                </div>

                <h3 className="font-extrabold text-brand-charcoal text-[8px] md:text-sm line-clamp-1">{podiumData.r3.name || podiumData.r3.username}</h3>
                <span className="text-brand-text-secondary text-[7.5px] md:text-xs font-mono font-semibold mb-1.5 md:mb-3 line-clamp-1 truncate block max-w-full">@{podiumData.r3.username}</span>

                <div className="bg-neutral-100 border border-brand-border rounded-md md:rounded-xl px-1.5 py-0.5 md:px-3 md:py-1 font-mono text-[7px] md:text-xs flex items-center gap-0.5 md:gap-1 font-bold">
                  <span className="text-brand-purple font-black">{(podiumData.r3[sortBy] || 0).toLocaleString()}</span>
                  <span className="text-[7.5px] md:text-[10px] text-brand-text-secondary uppercase">{sortBy === "gitScore" ? "PULSE" : sortBy === "totalStars" ? "STARS" : "FOLLOWERS"}</span>
                </div>
              </motion.div>
            )}

          </div>

          {/* Interactive Filters Panel */}
          <div className="bg-white border-2 border-zinc-200 rounded-2xl p-3 md:p-5 shadow-sm space-y-3">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 font-sans text-[8.5px] md:text-xs">
              
              <div className="flex flex-wrap items-center gap-3">
                {/* 1. Sort Metric Select */}
                <div className="flex items-center gap-1">
                  <span className="text-zinc-500 font-bold uppercase tracking-wider text-[8px] font-mono">Rank By:</span>
                  <div className="flex bg-zinc-100 p-0.5 rounded-xl border border-zinc-200">
                    {[
                      { id: "gitScore", label: "Pulse Score" },
                      { id: "totalStars", label: "Repo Stars" },
                      { id: "followers", label: "Followers" }
                    ].map((btn) => (
                      <button
                        key={btn.id}
                        onClick={() => {
                          setSortBy(btn.id as any);
                          setExpandedUser(null);
                        }}
                        className={`px-1.5 py-1 md:px-3 md:py-1.5 rounded-lg text-[8.5px] md:text-[10.5px] font-bold font-mono transition-all cursor-pointer ${
                          sortBy === btn.id
                            ? "bg-white text-zinc-950 border border-zinc-200 shadow-xs"
                            : "text-zinc-500 border border-transparent hover:text-zinc-800"
                        }`}
                      >
                        {btn.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. Tier Filtering selection */}
                <div className="flex items-center gap-1">
                  <span className="text-zinc-500 font-bold uppercase tracking-wider text-[8px] font-mono">Tiers:</span>
                  <div className="flex bg-zinc-100 p-0.5 rounded-xl border border-zinc-200">
                    {[
                      { id: "all", label: "All" },
                      { id: "legendary", label: "Legend" },
                      { id: "senior", label: "Senior" },
                      { id: "junior", label: "Junior" }
                    ].map((tier) => (
                      <button
                        key={tier.id}
                        onClick={() => {
                          setTierFilter(tier.id as any);
                          setExpandedUser(null);
                        }}
                        className={`px-1.5 py-1 md:px-2.5 md:py-1.5 rounded-lg text-[8.5px] md:text-[10.5px] font-bold transition-all cursor-pointer ${
                          tierFilter === tier.id
                            ? "bg-white text-zinc-950 border border-zinc-200 shadow-xs"
                            : "text-zinc-500 border border-transparent hover:text-zinc-800"
                        }`}
                      >
                        {tier.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* 3. Direction Toggle & Count badge */}
              <div className="flex items-center gap-2 justify-between lg:justify-end">
                <button
                  onClick={() => setSortOrder(sortOrder === "desc" ? "asc" : "desc")}
                  className="flex items-center gap-1 px-2 py-1 md:px-3 md:py-1.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 font-mono font-bold text-[8.5px] md:text-[10px] rounded-xl border border-zinc-200 transition cursor-pointer"
                >
                  <ArrowUpDown className="w-2.5 h-2.5 text-zinc-500" />
                  <span>ORDER: {sortOrder.toUpperCase()}</span>
                </button>

                <div className="text-[8.5px] font-mono text-zinc-500 font-black shrink-0">
                  ENTRIES: <span className="text-zinc-950 font-bold bg-zinc-100 border border-zinc-200 px-1.5 py-0.5 rounded">{sortedAndFilteredEntries.length}</span>
                </div>
              </div>

            </div>
          </div>

          {/* Table List For Remaining Rankings */}
          <div className="bg-brand-surface border border-brand-border rounded-2xl overflow-hidden font-sans shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-brand-border text-[8px] md:text-[9px] font-mono font-bold tracking-wider text-brand-text-secondary uppercase bg-neutral-100/80">
                    <th className="py-2 px-3 md:py-4 md:px-6 text-center w-10 md:w-16">Rank</th>
                    <th className="py-2 px-3 md:py-4 md:px-6">Developer Details</th>
                    <th className="hidden sm:table-cell py-4 px-6">Developer Level</th>
                    <th className="hidden sm:table-cell py-4 px-6 text-center">Followers</th>
                    <th className="hidden md:table-cell py-4 px-6 text-center">Repo Stars</th>
                    <th className="py-2 px-3 md:py-4 md:px-6 text-center">{sortBy === "gitScore" ? "Score" : sortBy === "totalStars" ? "Stars" : "Followers"}</th>
                    <th className="py-2 px-3 md:py-4 md:px-6 text-center w-14 md:w-28">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border text-[10px] md:text-sm">
                  {sortedAndFilteredEntries.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-zinc-400 font-mono text-[9px] md:text-xs">
                        <AlertCircle className="w-5 h-5 mx-auto mb-2 text-zinc-300" />
                        No profiles match the active search filter combination.
                      </td>
                    </tr>
                  ) : (
                    sortedAndFilteredEntries.map((entry, idx) => {
                      const isTop3 = idx < 3;
                      const isCurrentUser = currentProfile && entry.username.toLowerCase() === currentProfile.username.toLowerCase();
                      const isExpanded = expandedUser === entry.username;

                      // Display rank value based on current sort direction
                      const rankVal = sortOrder === "desc" ? idx + 1 : sortedAndFilteredEntries.length - idx;

                      return (
                        <React.Fragment key={entry.username}>
                          <tr 
                            onClick={() => setExpandedUser(isExpanded ? null : entry.username)}
                            className={`transition-all duration-150 cursor-pointer ${
                              isCurrentUser 
                                ? "bg-brand-lime/10 hover:bg-brand-lime/15 border-l-4 border-l-brand-charcoal" 
                                : "hover:bg-neutral-100/60"
                            } ${isExpanded ? "bg-zinc-50/50" : ""}`}
                          >
                            {/* Rank */}
                            <td className="py-2.5 px-3 md:py-4 md:px-6 text-center font-mono font-bold text-brand-charcoal text-[9px] md:text-sm">
                              {isTop3 && sortOrder === "desc" ? (
                                <span className={`w-4.5 h-4.5 md:w-6 md:h-6 rounded md:rounded-md inline-flex items-center justify-center text-[8px] md:text-[10px] ${
                                  idx === 0 ? "bg-brand-charcoal text-brand-lime border border-neutral-800 font-black shadow-xs" :
                                  idx === 1 ? "bg-neutral-200 text-brand-charcoal" : "bg-neutral-100 text-brand-text-secondary border border-brand-border"
                                }`}>
                                  {rankVal}
                                </span>
                              ) : (
                                <span className="text-brand-text-secondary">{rankVal}</span>
                              )}
                            </td>

                            {/* Developer Identity */}
                            <td className="py-2.5 px-3 md:py-4 md:px-6">
                              <div className="flex items-center gap-2 md:gap-3">
                                <img loading="lazy" 
                                  src={entry.avatarUrl} 
                                  alt={entry.username}
                                  referrerPolicy="no-referrer"
                                  className="w-7 h-7 md:w-9 md:h-9 rounded-full border border-brand-border shadow-xs object-cover"
                                />
                                <div>
                                  <div className="font-extrabold text-brand-charcoal tracking-tight leading-none mb-0.5 md:mb-1 flex items-center gap-1 text-[9.5px] md:text-sm">
                                    <span>{entry.name || entry.username}</span>
                                    {isCurrentUser && (
                                      <span className="text-[7px] bg-brand-charcoal text-brand-lime font-mono px-1 py-0.2 rounded font-black uppercase">YOU</span>
                                    )}
                                  </div>
                                  <span className="text-[8px] md:text-[10px] text-brand-text-secondary font-mono font-bold block">@{entry.username}</span>
                                </div>
                              </div>
                            </td>

                            {/* Level */}
                            <td className="hidden sm:table-cell py-4 px-6 text-[9px] md:text-xs text-brand-purple font-black font-sans">
                              {entry.developerLevel}
                            </td>

                            {/* Followers */}
                            <td className="hidden sm:table-cell py-4 px-6 text-center font-mono font-semibold text-brand-charcoal">
                              {entry.followers.toLocaleString()}
                            </td>

                            {/* Stars */}
                            <td className="hidden md:table-cell py-4 px-6 text-center font-mono font-semibold text-brand-charcoal">
                              {entry.totalStars.toLocaleString()}
                            </td>

                            {/* Dynamic Highlight Value column */}
                            <td className="py-2.5 px-3 md:py-4 md:px-6 text-center">
                              <span className="bg-brand-lime border border-brand-charcoal text-brand-charcoal font-mono font-black px-1.5 py-0.5 md:px-2.5 md:py-1 rounded md:rounded-md text-[8.5px] md:text-xs shadow-xs">
                                {entry[sortBy].toLocaleString()}
                              </span>
                            </td>

                            {/* Row Action Shortcuts */}
                            <td className="py-2.5 px-3 md:py-4 md:px-6 text-center" onClick={(e) => e.stopPropagation()}>
                              <div className="flex items-center justify-center gap-1 md:gap-2">
                                <button
                                  onClick={() => handleInspect(entry.username)}
                                  className="p-1 md:p-1.5 hover:bg-zinc-100 rounded-lg text-zinc-600 hover:text-zinc-950 border border-transparent hover:border-zinc-200 transition cursor-pointer"
                                  title="Inspect Profile"
                                >
                                  <Eye className="w-3 md:w-3.5 h-3 md:h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleChallenge(entry.username)}
                                  className="p-1 md:p-1.5 hover:bg-zinc-100 rounded-lg text-zinc-600 hover:text-brand-purple border border-transparent hover:border-zinc-200 transition cursor-pointer"
                                  title="Duel Challenge"
                                >
                                  <Swords className="w-3 md:w-3.5 h-3 md:h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>

                          {/* Row Expanded Card */}
                          <AnimatePresence initial={false}>
                            {isExpanded && (
                              <tr>
                                <td colSpan={7} className="bg-zinc-50/70 p-2.5 md:p-5 border-y border-zinc-200/50">
                                  <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: "auto" }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="overflow-hidden"
                                  >
                                    <div className="grid grid-cols-1 md:grid-cols-4 gap-2.5 md:gap-4">
                                      
                                      {/* Left block Avatar / identity specs */}
                                      <div className="flex flex-col items-center text-center p-2.5 md:p-3 border border-zinc-200/60 rounded-xl md:rounded-2xl bg-white space-y-1.5 md:space-y-2">
                                        <img loading="lazy" 
                                          src={entry.avatarUrl} 
                                          alt={entry.username} 
                                          referrerPolicy="no-referrer"
                                          className="w-12 h-12 md:h-16 rounded-full border border-zinc-200 object-cover"
                                        />
                                        <div>
                                          <h4 className="text-[10px] md:text-xs font-black text-zinc-900">{entry.name || entry.username}</h4>
                                          <p className="text-[9px] text-brand-purple font-mono font-bold">@{entry.username}</p>
                                        </div>
                                        <div className="text-[7.5px] md:text-[9px] font-mono text-zinc-400 font-bold uppercase tracking-wider flex items-center gap-1 bg-zinc-50 px-1.5 py-0.5 rounded">
                                          <Calendar className="w-2.5 h-2.5 text-zinc-400" /> updated {new Date(entry.updatedAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                                        </div>
                                      </div>

                                      {/* Center stats summary matrix */}
                                      <div className="col-span-1 md:col-span-2 grid grid-cols-3 gap-2 md:gap-3">
                                        
                                        <div className="bg-white border border-zinc-200/60 rounded-xl md:rounded-2xl p-2 md:p-3 flex flex-col justify-between">
                                          <p className="text-[7.5px] md:text-[9px] font-mono font-black text-zinc-400 uppercase tracking-widest">Pulse GitScore</p>
                                          <div className="flex items-baseline gap-0.5 md:gap-1 mt-1 md:mt-2">
                                            <span className="text-[11px] md:text-base font-black text-zinc-950 font-mono">{entry.gitScore.toLocaleString()}</span>
                                            <span className="text-[7.5px] md:text-[9px] text-zinc-400 font-mono font-bold">XP</span>
                                          </div>
                                          <p className="text-[7.5px] md:text-[9px] text-emerald-600 font-medium">overall score</p>
                                        </div>

                                        <div className="bg-white border border-zinc-200/60 rounded-xl md:rounded-2xl p-2 md:p-3 flex flex-col justify-between">
                                          <p className="text-[7.5px] md:text-[9px] font-mono font-black text-zinc-400 uppercase tracking-widest">Total Stars</p>
                                          <div className="flex items-baseline gap-0.5 md:gap-1 mt-1 md:mt-2">
                                            <span className="text-[11px] md:text-base font-black text-zinc-950 font-mono">{entry.totalStars.toLocaleString()}</span>
                                            <span className="text-[7.5px] md:text-[9px] text-zinc-400 font-mono font-bold">stars</span>
                                          </div>
                                          <p className="text-[7.5px] md:text-[9px] text-blue-600 font-medium">repositories</p>
                                        </div>

                                        <div className="bg-white border border-zinc-200/60 rounded-xl md:rounded-2xl p-2 md:p-3 flex flex-col justify-between">
                                          <p className="text-[7.5px] md:text-[9px] font-mono font-black text-zinc-400 uppercase tracking-widest">Followers</p>
                                          <div className="flex items-baseline gap-0.5 md:gap-1 mt-1 md:mt-2">
                                            <span className="text-[11px] md:text-base font-black text-zinc-950 font-mono">{entry.followers.toLocaleString()}</span>
                                            <span className="text-[7.5px] md:text-[9px] text-zinc-400 font-mono font-bold">users</span>
                                          </div>
                                          <p className="text-[7.5px] md:text-[9px] text-purple-600 font-medium">network</p>
                                        </div>

                                      </div>

                                      {/* Right actions card panel */}
                                      <div className="bg-white border border-zinc-200/60 rounded-xl md:rounded-2xl p-2.5 md:p-4 flex flex-col justify-center space-y-1.5 md:space-y-2">
                                        <h5 className="text-[7.5px] md:text-[9px] font-mono font-black text-zinc-400 uppercase tracking-widest text-center border-b border-zinc-100 pb-1.5">Shortcuts</h5>
                                        
                                        <button
                                          onClick={() => handleInspect(entry.username)}
                                          className="w-full py-1.5 md:py-2 bg-zinc-900 hover:bg-zinc-800 text-white rounded-lg md:rounded-xl font-bold transition flex items-center justify-center gap-1 md:gap-1.5 text-[9px] md:text-[10.5px] cursor-pointer"
                                        >
                                          <Eye className="w-3 md:w-3.5 h-3 md:h-3.5 text-brand-lime" />
                                          <span>Dashboard</span>
                                        </button>

                                        <button
                                          onClick={() => handleChallenge(entry.username)}
                                          className="w-full py-1.5 md:py-2 bg-brand-lime hover:bg-brand-lime/80 text-zinc-950 border border-zinc-350 rounded-lg md:rounded-xl font-bold transition flex items-center justify-center gap-1 md:gap-1.5 text-[9px] md:text-[10.5px] cursor-pointer"
                                        >
                                          <Swords className="w-3 md:w-3.5 h-3 md:h-3.5" />
                                          <span>Duel</span>
                                        </button>
                                      </div>

                                    </div>
                                  </motion.div>
                                </td>
                              </tr>
                            )}
                          </AnimatePresence>
                        </React.Fragment>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
            {/* Table Footer */}
            <div className="bg-neutral-100/80 border-t border-brand-border py-2.5 px-4 md:py-3 md:px-6 text-[8px] md:text-[9.5px] font-mono font-bold text-zinc-500 flex justify-between items-center">
              <span>* Click any row node to inspect advanced metrics & duel.</span>
              <button
                onClick={fetchLeaderboard}
                className="flex items-center gap-1 md:gap-1.5 text-zinc-500 hover:text-zinc-800 transition cursor-pointer"
              >
                <RefreshCw className="w-2.5 h-2.5 md:w-3 md:h-3" /> Sync Live Rank Data
              </button>
            </div>
          </div>

        </div>
      )}

    </div>
  );
})
