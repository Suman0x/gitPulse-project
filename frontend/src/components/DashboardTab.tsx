import React, { useState, useEffect, useMemo } from "react";
import { motion } from "motion/react";
import { 
  Users, MapPin, Calendar, Star, GitFork, 
  Flame, GitPullRequest, Activity, 
  Sparkles, Award, Cpu, Code2, Clock,
  Send, Loader2, MessageSquare, Terminal, UserCheck, FolderGit2, Star as StarIcon, Link as LinkIcon, Building, FileText, CheckCircle2, ChevronRight, BarChart3, LineChart
} from "lucide-react";
import { GitHubProfile } from "../types.js";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area, CartesianGrid } from "recharts";

interface DashboardTabProps {
  profile: GitHubProfile;
}

export default React.memo(function DashboardTab({ profile }: DashboardTabProps) {
  const [aiInsight, setAiInsight] = useState("");
  const [loadingInsight, setLoadingInsight] = useState(false);
  const [matrixTheme, setMatrixTheme] = useState<"cosmic" | "classic" | "cyberpunk" | "lava" | "obsidian">("cosmic");
  const [selectedCell, setSelectedCell] = useState<{ date: string; count: number; level: number } | null>(null);
  const [viewType, setViewType] = useState<"grid" | "weekday" | "monthly">("grid");
  const [intensityFilter, setIntensityFilter] = useState<"all" | "high" | "medium" | "zero">("all");

  const [messages, setMessages] = useState<{ role: "user" | "coach"; content: string }[]>([
    { role: "coach", content: `Hey there! 👋 I'm your AI Developer Coach. I've been looking over your GitHub profile, especially that solid GitScore of ${profile.gitScore}. What are you currently working on, or what's your big goal right now?` }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [sendingChat, setSendingChat] = useState(false);

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || sendingChat) return;

    const currentHistory = [...messages];
    const newMsg = { role: "user" as const, content: chatInput.trim() };
    setMessages(prev => [...prev, newMsg]);
    setChatInput("");
    setSendingChat(true);

    try {
      const response = await fetch(`/api/profile/${profile.username}/coach-chat/stream`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: newMsg.content,
          history: currentHistory
        })
      });

      if (!response.body) {
        throw new Error("No response body");
      }

      // Add initial empty coach message to stream into
      setMessages(prev => [...prev, { role: "coach", content: "" }]);

      const reader = response.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let partialChunk = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        
        partialChunk += decoder.decode(value, { stream: true });
        const lines = partialChunk.split("\n\n");
        partialChunk = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const json = JSON.parse(line.slice(6));
              if (json.text) {
                setMessages(prev => {
                  const updated = [...prev];
                  const last = updated[updated.length - 1];
                  if (last && last.role === "coach") {
                    updated[updated.length - 1] = {
                      ...last,
                      content: last.content + json.text
                    };
                  }
                  return updated;
                });
              }
            } catch (e) {}
          }
        }
      }
    } catch (err) {
      setMessages(prev => [...prev, { role: "coach", content: "Sorry, I couldn't connect right now. Please check your network connection." }]);
    } finally {
      setSendingChat(false);
    }
  };

  // Fetch Gemini AI Insight asynchronously when profile loads
  useEffect(() => {
    let active = true;
    setAiInsight("");
    const fetchInsight = async () => {
      setLoadingInsight(true);
      try {
        const res = await fetch(`/api/profile/${profile.username}/insight`);
        if (res.ok) {
          const data = await res.json();
          if (active && data.insight) {
            setAiInsight(data.insight);
          }
        }
      } catch (err) {
        console.error("Failed to load AI Insight", err);
      } finally {
        if (active) setLoadingInsight(false);
      }
    };
    fetchInsight();
    return () => { active = false; };
  }, [profile.username]);

  const activeCells = useMemo(() => {
    return (profile.contributionCalendar?.cells || []).filter(c => {
      const d = new Date(c.date);
      return !isNaN(d.getTime()) && c.date.includes("-");
    });
  }, [profile.contributionCalendar]);

  // 1. Dynamic Stats Summary from active cells
  const statsSummary = useMemo(() => {
    if (activeCells.length === 0) {
      return { total: 0, avg: "0.00", peak: 0, consistency: "0.0", busiestDay: "N/A" };
    }
    let total = 0;
    let peak = 0;
    let activeDays = 0;
    const weekdaySums = Array(7).fill(0);

    activeCells.forEach(cell => {
      total += cell.count;
      if (cell.count > peak) peak = cell.count;
      if (cell.count > 0) activeDays++;

      const d = new Date(cell.date);
      const day = d.getDay();
      if (!isNaN(day)) {
        weekdaySums[day] += cell.count;
      }
    });

    let busiestDayIdx = 0;
    let maxWeekdaySum = -1;
    weekdaySums.forEach((sum, idx) => {
      if (sum > maxWeekdaySum) {
        maxWeekdaySum = sum;
        busiestDayIdx = idx;
      }
    });

    const weekdayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const avg = (total / activeCells.length).toFixed(2);
    const consistency = ((activeDays / activeCells.length) * 100).toFixed(1);

    return {
      total,
      avg,
      peak,
      consistency,
      busiestDay: weekdayNames[busiestDayIdx]
    };
  }, [activeCells]);

  // 2. Weekday stats for distribution chart
  const weekdayStats = useMemo(() => {
    const counts = Array(7).fill(0);
    const weekdayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    activeCells.forEach(cell => {
      const d = new Date(cell.date);
      const day = d.getDay();
      if (!isNaN(day)) {
        counts[day] += cell.count;
      }
    });
    return weekdayNames.map((name, index) => ({
      name: name.substring(0, 3), // "Sun", "Mon", etc.
      fullName: name,
      contributions: counts[index]
    }));
  }, [activeCells]);

  // 3. Monthly stats for trends
  const monthlyStats = useMemo(() => {
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const counts = Array(12).fill(0);
    activeCells.forEach(cell => {
      const d = new Date(cell.date);
      const month = d.getMonth();
      if (!isNaN(month)) {
        counts[month] += cell.count;
      }
    });
    return monthNames.map((name, index) => ({
      name,
      contributions: counts[index]
    }));
  }, [activeCells]);

  // Pre-calculate which weeks should display a month label
  const visibleMonthLabels = useMemo(() => {
    const labels = Array(Math.ceil(activeCells.length / 7)).fill(false);
    let lastLabelWeekIdx = -10; // Start far away from 0 so index 0 can be shown

    for (let weekIdx = 0; weekIdx < labels.length; weekIdx++) {
      const weekCells = activeCells.slice(weekIdx * 7, (weekIdx + 1) * 7);
      if (weekCells.length > 0) {
        const firstCellDate = new Date(weekCells[0].date);
        const currentMonth = firstCellDate.getMonth();
        
        let isNewMonth = false;
        if (weekIdx === 0) {
          isNewMonth = true;
        } else {
          const prevWeekCells = activeCells.slice((weekIdx - 1) * 7, weekIdx * 7);
          if (prevWeekCells.length > 0) {
            const prevMonth = new Date(prevWeekCells[0].date).getMonth();
            if (currentMonth !== prevMonth) {
              isNewMonth = true;
            }
          }
        }

        // Only show if it's a new month AND we are at least 3 weeks/columns away from the last displayed label to avoid overlapping/crowding
        if (isNewMonth && (weekIdx - lastLabelWeekIdx >= 3)) {
          labels[weekIdx] = true;
          lastLabelWeekIdx = weekIdx;
        }
      }
    }
    return labels;
  }, [activeCells]);

  return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Profile Overview Header */}
      <div className="bg-white border border-brand-border rounded-2xl md:rounded-[28px] p-3 md:p-6 shadow-sm flex flex-col md:flex-row items-center md:items-start gap-3">
        <img loading="lazy" src={profile.avatarUrl} alt={profile.name} className="w-16 h-16 md:w-24 md:h-24 rounded-full border-4 border-brand-lime shadow-md" />
        <div className="flex-1 text-center md:text-left space-y-2">
          <h2 className="text-lg md:text-2xl font-black text-brand-charcoal font-sans">{profile.name} <span className="text-brand-text-secondary text-lg font-medium">@{profile.username}</span></h2>
          <p className="text-[10px] md:text-sm text-brand-text-primary max-w-2xl">{profile.bio || "No bio provided."}</p>
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 pt-2 text-[9px] md:text-xs font-mono text-brand-text-secondary">
            {profile.location && (
              <div className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> {profile.location}</div>
            )}
            {profile.company && (
              <div className="flex items-center gap-1.5"><Building className="w-3.5 h-3.5" /> {profile.company}</div>
            )}
            {profile.blog && (
              <a href={profile.blog.startsWith('http') ? profile.blog : `https://${profile.blog}`} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-brand-purple hover:underline">
                <LinkIcon className="w-3.5 h-3.5" /> {profile.blog}
              </a>
            )}
            <div className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> Joined {new Date(profile.createdAt).toLocaleDateString()}</div>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2 md:gap-4">
        {[
          { id: "stars", label: "Repo Stars", value: profile.totalStars, icon: <Star className="w-4 h-4" />, sub: "Community stars", color: "text-brand-charcoal" },
          { id: "forks", label: "Forks", value: profile.totalForks, icon: <GitFork className="w-4 h-4" />, sub: "Code distributions", color: "text-brand-charcoal" },
          { id: "streak", label: "Active Streak", value: `${profile.contributionStreak} Days`, icon: <Flame className="w-4 h-4" />, sub: "Continuous work", color: "text-brand-charcoal" },
          { id: "commits", label: "Contributions", value: profile.totalCommits.toLocaleString(), icon: <Activity className="w-4 h-4" />, sub: "Commit operations", color: "text-brand-charcoal" },
          { id: "prs", label: "PRs Merged", value: profile.totalPRs, icon: <GitPullRequest className="w-4 h-4" />, sub: "Collaborations", color: "text-brand-charcoal" },
          { id: "growth", label: "Star/Repo Ratio", value: `${(profile.totalStars / Math.max(1, profile.publicRepos)).toFixed(1)}x`, icon: <Cpu className="w-4 h-4" />, sub: "Project value impact", color: "text-brand-charcoal" },
          { id: "influence", label: "Influence Ratio", value: `${(profile.followers / Math.max(1, profile.following)).toFixed(1)}x`, icon: <Users className="w-4 h-4" />, sub: "Follower index", color: "text-brand-charcoal" }
        ].map((card) => (
          <motion.div
            key={card.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-neutral-50/80 border border-brand-border p-2.5 md:p-5 rounded-xl md:rounded-2xl flex flex-col justify-between relative overflow-hidden group hover:shadow-md transition cursor-default col-span-1"
          >
            <div className="flex items-center justify-between mb-1.5 md:mb-3">
              <div className="p-1.5 md:p-2 rounded-lg md:rounded-xl bg-white border shadow-sm text-brand-charcoal group-hover:scale-110 transition-transform">
                {card.icon}
              </div>
            </div>
            <div>
              <h3 className="text-base md:text-2xl lg:text-3xl font-black font-mono tracking-tighter text-brand-charcoal mb-0.5 leading-tight">{card.value}</h3>
              <p className="font-extrabold text-[8px] md:text-xs text-brand-text-primary uppercase tracking-tight leading-none">{card.label}</p>
              <p className="text-[9px] md:text-[10px] text-brand-text-secondary font-mono mt-0.5 font-semibold leading-none truncate">{card.sub}</p>
            </div>
          </motion.div>
        ))}

        <div className="flex items-center gap-2.5 p-3 md:p-6 bg-brand-charcoal border border-neutral-800 rounded-xl md:rounded-[20px] justify-between relative shadow-sm text-white col-span-2 md:col-span-1 lg:col-span-2 xl:col-span-1">
          <div className="space-y-1 w-full flex flex-col">
            <h4 className="text-[8px] md:text-[10px] font-mono font-black text-zinc-400 uppercase tracking-widest leading-none">Global GitScore</h4>
            <div className="text-xl md:text-3xl lg:text-4xl font-black font-mono tracking-tighter text-white drop-shadow-sm flex items-baseline gap-1 mt-1">
              {profile.gitScore}
              <span className="text-brand-lime text-[8px] md:text-xs animate-pulse">●</span>
            </div>
            <div className="text-[9px] md:text-[11px] font-sans font-extrabold text-brand-lime uppercase tracking-wide bg-brand-lime/10 border border-brand-lime/20 px-1.5 py-0.5 md:px-2 md:py-0.5 rounded-full inline-block mt-1 self-start">
              {profile.developerLevel}
            </div>
          </div>
        </div>
      </div>

            <div className="space-y-4">
        <div className="flex items-center gap-2 px-1">
          <FolderGit2 className="w-5 h-5 text-brand-purple" />
          <h3 className="font-extrabold text-brand-charcoal text-lg font-sans">Top Repositories</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(profile.repositories || []).slice(0, 3).map((repo) => (
            <a
              key={repo.id}
              href={repo.url}
              target="_blank"
              rel="noreferrer"
              className="bg-white border border-brand-border p-4 md:p-5 rounded-2xl flex flex-col hover:border-brand-purple/50 hover:shadow-md transition group"
            >
              <div className="flex justify-between items-start mb-2">
                <h4 className="font-extrabold text-brand-charcoal text-[10px] md:text-sm truncate pr-2 group-hover:text-brand-purple transition">
                  {repo.name}
                </h4>
                <div className="flex items-center gap-1 bg-amber-50 text-amber-700 px-2 py-0.5 rounded border border-amber-200/50 text-[9px] md:text-xs font-bold font-mono">
                  <StarIcon className="w-3 h-3 fill-current" />
                  {repo.stars}
                </div>
              </div>
              <p className="text-[9px] md:text-xs text-brand-text-secondary line-clamp-2 mb-4 min-h-[32px]">
                {repo.description || "No description provided."}
              </p>
              <div className="mt-auto flex items-center justify-between text-[10px] font-mono font-bold text-brand-text-secondary">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-brand-lime"></span>
                  {repo.language || "Unknown"}
                </div>
                <div>{new Date(repo.updatedAt).toLocaleDateString()}</div>
              </div>
            </a>
          ))}
          {(!profile.repositories || profile.repositories.length === 0) && (
            <div className="col-span-full text-center py-8 bg-neutral-50 rounded-2xl border border-dashed border-neutral-300 text-neutral-500 text-[9px] md:text-xs font-medium">
              No public repositories found.
            </div>
          )}
        </div>
      </div>

      <div className="bg-white border border-brand-border rounded-2xl md:rounded-[20px] md:rounded-[28px] p-3 md:p-6 shadow-sm">
        {/* Title, Filters, and Toggles */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h3 className="font-extrabold text-brand-charcoal text-lg font-sans">Contribution Matrix</h3>
              <span className="bg-brand-lime/15 text-brand-charcoal text-[9px] font-mono px-2 py-0.5 rounded-full font-bold border border-brand-lime/30">
                REAL DYNAMIC DATA
              </span>
            </div>
            <p className="text-[10px] text-brand-text-secondary font-mono font-bold uppercase tracking-wide">
              Public code updates and pull request operations in the last 12 months
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
            {/* View Type Toggle */}
            <div className="flex items-center gap-1 bg-neutral-100 border border-brand-border p-1 rounded-xl text-[10px] font-mono font-bold text-brand-text-secondary">
              {(["grid", "weekday", "monthly"] as const).map((vt) => {
                const label = vt === "grid" ? "Grid" : vt === "weekday" ? "By Day" : "By Month";
                const isAct = viewType === vt;
                return (
                  <button
                    key={vt}
                    onClick={() => setViewType(vt)}
                    className={`px-2.5 py-1 rounded-lg transition-all duration-200 ${isAct ? "bg-brand-charcoal text-white shadow-xs" : "hover:bg-neutral-200"}`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {/* Intensity Filter (Only for Grid view) */}
            {viewType === "grid" && (
              <div className="flex items-center gap-1 bg-neutral-100 border border-brand-border p-1 rounded-xl text-[10px] font-mono font-bold text-brand-text-secondary">
                <span className="px-1.5 text-[8px] uppercase text-zinc-500">Filter:</span>
                {(["all", "high", "medium", "zero"] as const).map((f) => {
                  const label = f === "all" ? "All" : f === "high" ? "High" : f === "medium" ? "Med" : "Zero";
                  const isAct = intensityFilter === f;
                  return (
                    <button
                      key={f}
                      onClick={() => setIntensityFilter(f)}
                      className={`px-2 py-0.5 rounded-md transition-all duration-150 text-[9px] ${isAct ? "bg-white border border-brand-border text-brand-charcoal shadow-xs" : "hover:bg-neutral-200"}`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Theme Selector */}
            <div className="flex items-center gap-2 bg-neutral-100 border border-brand-border px-3 py-1.5 rounded-xl text-[10px]">
              <span className="text-[9px] font-mono font-bold text-brand-text-secondary uppercase">Theme:</span>
              <div className="flex gap-1.5">
                {(["cosmic", "classic", "cyberpunk", "lava", "obsidian"] as const).map(th => {
                  const themeDots: Record<string, string> = {
                    cosmic: "bg-brand-purple",
                    classic: "bg-emerald-500",
                    cyberpunk: "bg-pink-500",
                    lava: "bg-orange-500",
                    obsidian: "bg-neutral-950"
                  };
                  const isActive = matrixTheme === th;
                  return (
                    <button
                      key={th}
                      onClick={() => setMatrixTheme(th)}
                      className={`w-3 h-3 rounded-full transition ${themeDots[th]} ${isActive ? "scale-125 ring-2 ring-brand-charcoal ring-offset-2" : "hover:scale-110 opacity-70"}`}
                      title={th}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Metric Stats Bar */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2 mb-6">
          {[
            { label: "Total Push Ops", value: statsSummary.total.toLocaleString(), desc: "Last 365 Days" },
            { label: "Daily Average", value: statsSummary.avg, desc: "Updates / Day" },
            { label: "Consistency Index", value: `${statsSummary.consistency}%`, desc: "Days with pushes" },
            { label: "Peak Velocity", value: `${statsSummary.peak} pushes`, desc: "In a single day" },
            { label: "Busiest Weekday", value: statsSummary.busiestDay, desc: "Highest contribution sum" }
          ].map((s, idx) => (
            <div key={idx} className="bg-neutral-50/70 border border-brand-border rounded-xl p-3 flex flex-col justify-between">
              <span className="text-[8px] font-mono font-bold text-brand-text-secondary uppercase tracking-wider">{s.label}</span>
              <span className="text-sm md:text-lg font-black font-mono text-brand-charcoal leading-none my-1">{s.value}</span>
              <span className="text-[8px] font-mono text-zinc-400 font-semibold">{s.desc}</span>
            </div>
          ))}
        </div>

        {/* Calendar Grid View */}
        {viewType === "grid" && (
          <div className="bg-brand-charcoal rounded-2xl p-2.5 md:p-5 overflow-x-auto border border-neutral-800 shadow-xl relative select-none">
            <div className="min-w-[500px] md:min-w-[700px] flex flex-col">
              {/* Legend & Month Header Row */}
              <div className="flex justify-between items-center mb-3 border-b border-neutral-800/80 pb-2.5">
                <span className="text-[8px] md:text-[9px] text-zinc-400 font-mono font-bold uppercase tracking-wider">
                  Contribution Heatmap
                </span>
                <div className="flex items-center gap-1 text-[8px] md:text-[9px] text-zinc-500 font-mono font-bold">
                  <span>Less</span>
                  {[0, 1, 2, 3, 4].map(l => (
                    <div key={l} className={`w-2.5 h-2.5 md:w-3 md:h-3 rounded-[2px] md:rounded-[3px] ${
                      l === 0 ? "bg-zinc-800" :
                      matrixTheme === "cosmic" ? `${["bg-brand-purple/20", "bg-brand-purple/40", "bg-brand-purple/70", "bg-brand-purple"][l-1]}` :
                      matrixTheme === "classic" ? `${["bg-emerald-900", "bg-emerald-700", "bg-emerald-500", "bg-emerald-400"][l-1]}` :
                      matrixTheme === "cyberpunk" ? `${["bg-pink-900", "bg-pink-700", "bg-pink-500", "bg-pink-400"][l-1]}` :
                      matrixTheme === "lava" ? `${["bg-orange-900", "bg-orange-700", "bg-orange-500", "bg-orange-400"][l-1]}` :
                      `${["bg-neutral-800", "bg-neutral-600", "bg-neutral-400", "bg-neutral-100"][l-1]}`
                    }`} />
                  ))}
                  <span>More</span>
                </div>
              </div>

              {/* Calendar Grid & Weekday wrapper */}
              <div className="flex flex-col gap-[2px] md:gap-1">
                <div className="flex gap-1.5 md:gap-2">
                  {/* Weekday Labels Column with perfect alignment spacer */}
                  <div className="flex flex-col gap-[2px] md:gap-1">
                    {/* Header Slot Spacer matching the h-3.5 Month Label slot */}
                    <div className="h-3.5" />
                    {/* Weekday Labels list matching cell heights */}
                    <div className="flex flex-col justify-between text-[7px] md:text-[9px] text-zinc-500 font-mono font-bold w-[18px] md:w-5 select-none h-[61px] md:h-[101px] py-[1px]">
                      <div>Mon</div>
                      <div>Wed</div>
                      <div>Fri</div>
                    </div>
                  </div>

                  {/* Heatmap Cell columns */}
                  <div className="flex gap-[2px] md:gap-1 flex-1">
                    {Array.from({ length: Math.ceil(activeCells.length / 7) }).map((_, weekIdx) => {
                      const weekCells = activeCells.slice(weekIdx * 7, (weekIdx + 1) * 7);
                      
                      let currentMonthName = "";
                      if (weekCells.length > 0) {
                        const firstCellDate = new Date(weekCells[0].date);
                        const currentMonth = firstCellDate.getMonth();
                        const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
                        currentMonthName = monthNames[currentMonth];
                      }

                      const showLabel = visibleMonthLabels[weekIdx];

                      return (
                        <div key={weekIdx} className="flex flex-col gap-[2px] md:gap-1">
                          {/* Month Label Slot - Guaranteed 100% vertical column alignment with ZERO horizontal drift */}
                          <div className="h-3.5 relative text-[8px] md:text-[9px] text-zinc-500 font-mono font-bold select-none">
                            {showLabel && currentMonthName && (
                              <span className="absolute left-0 top-0 whitespace-nowrap">
                                {currentMonthName}
                              </span>
                            )}
                          </div>

                          {/* 7 Day Cells */}
                          {weekCells.map((cell, idx) => {
                            let levelClass = "bg-zinc-800/80";
                            if (cell.level > 0) {
                              if (matrixTheme === "cosmic") levelClass = ["bg-brand-purple/20", "bg-brand-purple/50", "bg-brand-purple/80", "bg-brand-purple shadow-[0_0_8px_rgba(182,106,255,0.6)]"][cell.level - 1];
                              else if (matrixTheme === "classic") levelClass = ["bg-emerald-900", "bg-emerald-700", "bg-emerald-500", "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]"][cell.level - 1];
                              else if (matrixTheme === "cyberpunk") levelClass = ["bg-pink-900", "bg-pink-700", "bg-pink-500", "bg-pink-400 shadow-[0_0_8px_rgba(244,114,182,0.6)]"][cell.level - 1];
                              else if (matrixTheme === "lava") levelClass = ["bg-orange-900", "bg-orange-700", "bg-orange-500", "bg-orange-400 shadow-[0_0_8px_rgba(251,146,60,0.6)]"][cell.level - 1];
                              else levelClass = ["bg-neutral-700", "bg-neutral-500", "bg-neutral-300", "bg-white shadow-[0_0_8px_rgba(255,255,255,0.6)]"][cell.level - 1];
                            }

                            // Apply intensity filter dimming if applicable
                            let filteredOut = false;
                            if (intensityFilter === "high" && cell.level < 3) filteredOut = true;
                            if (intensityFilter === "medium" && (cell.level === 0 || cell.level > 2)) filteredOut = true;
                            if (intensityFilter === "zero" && cell.level > 0) filteredOut = true;

                            return (
                              <button
                                key={cell.date + idx}
                                onClick={() => setSelectedCell(cell)}
                                className={`w-[7px] h-[7px] md:w-[11px] md:h-[11px] rounded-[1.5px] md:rounded-[3px] transition-all duration-300 hover:ring-2 ring-white/50 relative group ${levelClass} 
                                  ${selectedCell?.date === cell.date ? "ring-2 ring-brand-lime ring-offset-1 ring-offset-brand-charcoal scale-115 z-10" : ""}
                                  ${filteredOut ? "opacity-20 blur-[0.3px] scale-90" : "hover:scale-110"}`}
                              >
                                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-50 bg-brand-charcoal text-white text-[9px] font-mono px-2.5 py-1.5 rounded-xl border border-neutral-800 shadow-xl pointer-events-none whitespace-nowrap">
                                  {cell.count} contributions on {cell.date}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Temporal Charts View */}
        {viewType !== "grid" && (
          <div className="bg-neutral-50/50 border border-brand-border rounded-2xl p-4 md:p-6 h-[250px] relative mt-4">
            <ResponsiveContainer width="100%" height="100%">
              {viewType === "weekday" ? (
                <BarChart data={weekdayStats} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fontWeight: 700, fontFamily: "monospace" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fontWeight: 700, fontFamily: "monospace" }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#1e1e1f", border: "none", borderRadius: "12px", color: "white", fontFamily: "monospace", fontSize: "11px" }}
                    cursor={{ fill: "rgba(0,0,0,0.02)" }}
                    labelFormatter={(label, items) => items[0]?.payload?.fullName || label}
                  />
                  <Bar
                    dataKey="contributions"
                    name="Pushes"
                    radius={[4, 4, 0, 0]}
                    fill={
                      matrixTheme === "cosmic" ? "#b66aff" :
                      matrixTheme === "classic" ? "#10b981" :
                      matrixTheme === "cyberpunk" ? "#ec4899" :
                      matrixTheme === "lava" ? "#f97316" :
                      "#1e1e1f"
                    }
                  />
                </BarChart>
              ) : (
                <AreaChart data={monthlyStats} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorContr" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={
                        matrixTheme === "cosmic" ? "#b66aff" :
                        matrixTheme === "classic" ? "#10b981" :
                        matrixTheme === "cyberpunk" ? "#ec4899" :
                        matrixTheme === "lava" ? "#f97316" :
                        "#1e1e1f"
                      } stopOpacity={0.4} />
                      <stop offset="95%" stopColor={
                        matrixTheme === "cosmic" ? "#b66aff" :
                        matrixTheme === "classic" ? "#10b981" :
                        matrixTheme === "cyberpunk" ? "#ec4899" :
                        matrixTheme === "lava" ? "#f97316" :
                        "#1e1e1f"
                      } stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fontWeight: 700, fontFamily: "monospace" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fontWeight: 700, fontFamily: "monospace" }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#1e1e1f", border: "none", borderRadius: "12px", color: "white", fontFamily: "monospace", fontSize: "11px" }}
                  />
                  <Area
                    type="monotone"
                    dataKey="contributions"
                    stroke={
                      matrixTheme === "cosmic" ? "#b66aff" :
                      matrixTheme === "classic" ? "#10b981" :
                      matrixTheme === "cyberpunk" ? "#ec4899" :
                      matrixTheme === "lava" ? "#f97316" :
                      "#1e1e1f"
                    }
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorContr)"
                  />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 md:p-6">
        <div className="bg-neutral-50/80 border border-brand-border p-4 md:p-5 rounded-[22px] flex flex-col justify-between space-y-3">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="p-1 rounded-lg bg-brand-charcoal text-brand-lime">
                <Clock className="w-3.5 h-3.5" />
              </span>
              <h4 className="font-extrabold text-brand-charcoal text-[9px] md:text-xs font-sans tracking-tight">Grid Cell Inspector</h4>
            </div>
            
            {selectedCell ? (
              <div className="bg-white border border-brand-border rounded-xl p-4 shadow-sm relative overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                <div className="absolute top-0 left-0 w-1.5 h-full" style={{
                  backgroundColor: 
                    matrixTheme === "cosmic" ? "#b66aff" :
                    matrixTheme === "classic" ? "#10b981" :
                    matrixTheme === "cyberpunk" ? "#ec4899" :
                    matrixTheme === "lava" ? "#f97316" :
                    "#1e1e1f"
                }} />
                <div className="pl-3">
                  <div className="text-[10px] text-brand-text-secondary font-mono font-bold uppercase tracking-widest mb-1">
                    {new Date(selectedCell.date).toLocaleDateString("en-US", { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' })}
                  </div>
                  <div className="flex items-baseline gap-2 mb-2">
                    <span className="text-2xl md:text-3xl font-black font-mono text-brand-charcoal tracking-tighter leading-none">
                      {selectedCell.count}
                    </span>
                    <span className="text-[11px] font-bold text-brand-text-secondary uppercase">
                      Commit{selectedCell.count !== 1 ? 's' : ''} / Update{selectedCell.count !== 1 ? 's' : ''}
                    </span>
                  </div>
                  <p className="text-[10px] font-mono text-zinc-500 font-semibold leading-relaxed">
                    {selectedCell.count === 0 ? (
                      "🔋 Rest & Recovery Cycle: Excellent day for studying architecture, reading documentations, planning upcoming sprints, or relaxing."
                    ) : selectedCell.count <= 2 ? (
                      "🌱 Continuous Velocity: Steady build cycle. Small incremental steps keep codebases fresh and reduce merging conflicts."
                    ) : selectedCell.count <= 5 ? (
                      "🚀 High Output Sprint: Active production velocity! Outstanding focus on writing tests and closing out sub-tasks."
                    ) : (
                      "🔥 Legendary Burn: Phenomenal peak velocity! Be sure to document your design decisions and review edge-case tests."
                    )}
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-center py-6 text-[10px] font-mono font-bold text-brand-text-secondary italic">
                Click any calendar cell above to inspect localized developer metrics & velocity advice.
              </div>
            )}
          </div>
        </div>

        <div className="bg-neutral-50/80 border border-brand-border p-4 md:p-5 rounded-[22px] flex flex-col space-y-3">
          <div className="flex items-center gap-1.5 mb-2.5">
            <span className="p-1 rounded-lg bg-brand-charcoal text-brand-lime">
              <Award className="w-3.5 h-3.5" />
            </span>
            <h4 className="font-extrabold text-brand-charcoal text-[9px] md:text-xs font-sans tracking-tight">Matrix Insights</h4>
          </div>
          <div className="bg-white border border-brand-border rounded-xl p-4 shadow-sm h-full text-[10px] md:text-sm">
            {loadingInsight ? (
              <div className="flex items-center gap-2 text-brand-text-secondary animate-pulse text-[9px] md:text-xs font-mono">
                <Sparkles className="w-3 h-3" /> Analyzing profile...
              </div>
            ) : (
              <div className="text-brand-text-primary text-[9px] md:text-xs whitespace-pre-wrap font-sans font-medium">
                {aiInsight || "No insights generated. Ensure Gemini API key is configured."}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="bg-neutral-50/80 border border-brand-border rounded-2xl md:rounded-[20px] md:rounded-[28px] overflow-hidden flex flex-col shadow-sm max-h-[500px]">
        <div className="bg-brand-charcoal text-white p-4 flex items-center gap-3">
          <div className="p-2 bg-white/10 rounded-xl">
            <Terminal className="w-5 h-5 text-brand-lime" />
          </div>
          <div>
            <h3 className="font-extrabold font-sans text-[10px] md:text-sm tracking-tight">AI Career Coach</h3>
            <p className="text-[10px] text-zinc-400 font-mono tracking-widest uppercase">Powered by Gemini</p>
          </div>
        </div>
        
        <div className="flex-1 p-4 md:p-5 overflow-y-auto flex flex-col gap-4 min-h-[300px] max-h-[300px]">
          {messages.map((msg, i) => (
            <div key={i} className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === "coach" ? "bg-brand-purple text-white" : "bg-brand-lime text-brand-charcoal"}`}>
                {msg.role === "coach" ? <Sparkles className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
              </div>
              <div className={`p-3 rounded-2xl text-[9px] md:text-xs max-w-[85%] ${msg.role === "user" ? "bg-brand-charcoal text-white rounded-tr-sm" : "bg-white border border-brand-border text-brand-text-primary rounded-tl-sm shadow-sm"}`}>
                {msg.content}
              </div>
            </div>
          ))}
          {sendingChat && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-brand-purple text-white flex items-center justify-center shrink-0">
                <Loader2 className="w-4 h-4 animate-spin" />
              </div>
              <div className="p-3 rounded-2xl text-[9px] md:text-xs bg-white border border-brand-border text-brand-text-secondary rounded-tl-sm shadow-sm flex items-center gap-2">
                Thinking<span className="animate-pulse">...</span>
              </div>
            </div>
          )}
        </div>
        
        <div className="p-4 bg-white border-t border-brand-border">
          <form onSubmit={handleSendChat} className="flex items-center gap-2">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ask for advice on repos, languages, or career..."
              className="flex-1 bg-neutral-100 border-none rounded-xl px-3 py-2 md:px-4 md:py-3 text-[9px] md:text-xs font-medium focus:ring-2 focus:ring-brand-purple outline-none"
              disabled={sendingChat}
            />
            <button
              type="submit"
              disabled={sendingChat || !chatInput.trim()}
              className="w-10 h-10 rounded-xl bg-brand-charcoal text-white flex items-center justify-center hover:bg-neutral-800 disabled:opacity-50 transition"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
})
