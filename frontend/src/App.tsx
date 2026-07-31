import React, { useState, useEffect, Suspense, lazy } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Home, BarChart3, FolderGit2, Trophy, 
  ArrowRightLeft, Image, ArrowLeft, Search, 
  ShieldCheck, Zap, Layers, Menu, X, Coffee
} from "lucide-react";

// Components
import Hero from "./components/Hero.js";

const DashboardTab = lazy(() => import("./components/DashboardTab.js"));
const AnalyticsTab = lazy(() => import("./components/AnalyticsTab.js"));
const RepositoriesTab = lazy(() => import("./components/RepositoriesTab.js"));
const AchievementsTab = lazy(() => import("./components/AchievementsTab.js"));
const LeaderboardTab = lazy(() => import("./components/LeaderboardTab.js"));
const CompareTab = lazy(() => import("./components/CompareTab.js"));
const ExportTab = lazy(() => import("./components/ExportTab.js"));
const DeveloperTab = lazy(() => import("./components/DeveloperTab.js"));

import { GitHubProfile } from "./types.js";
import { useTheme } from "./hooks/useTheme.js";

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error?: Error }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    console.error("Tab Error Boundary caught an error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="bg-brand-surface border border-brand-border rounded-2xl p-8 text-center space-y-4 max-w-md mx-auto my-10 shadow-lg">
          <h3 className="text-lg font-extrabold text-brand-text-primary">Something went wrong in this module</h3>
          <p className="text-xs text-brand-text-secondary">{this.state.error?.message || "An unexpected rendering error occurred."}</p>
          <button
            onClick={() => this.setState({ hasError: false })}
            className="px-4 py-2 bg-brand-charcoal text-white rounded-xl text-xs font-bold hover:bg-neutral-800 transition cursor-pointer"
          >
            Reload Module
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

type TabId = "dashboard" | "analytics" | "repos" | "achievements" | "leaderboard" | "compare" | "export" | "developer";

export default function App() {
  const [profile, setProfile] = useState<GitHubProfile | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [currentTab, setCurrentTab] = useState<TabId>("dashboard");
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [showMoreTabs, setShowMoreTabs] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const { theme, ripples, setRipples, toggleTheme } = useTheme();

  const renderThemeToggle = (isInStickyHeader: boolean = false) => {
    const isDark = theme === "dark";
    return (
      <motion.button
        data-theme-toggle
        onClick={(e) => toggleTheme(e)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className={`relative flex items-center justify-between h-9 w-16 rounded-full p-1 cursor-pointer transition-colors duration-300 focus:outline-none shrink-0 ${
          isInStickyHeader
            ? "bg-neutral-900 border border-neutral-800"
            : "bg-white/95 dark:bg-brand-charcoal border border-brand-charcoal/10 dark:border-neutral-800/80 shadow-xs"
        }`}
        title={`Switch to ${isDark ? "Light" : "Dark"} Mode`}
      >
        {/* Sliding background pill accent */}
        <motion.div
          layout
          transition={{ type: "spring", stiffness: 450, damping: 25 }}
          className={`absolute h-7 w-7 rounded-full flex items-center justify-center z-10 ${
            isDark ? "bg-brand-purple text-brand-charcoal" : "bg-brand-lime text-brand-charcoal"
          }`}
          style={{
            left: isDark ? "calc(100% - 32px)" : "4px"
          }}
        >
          {isDark ? (
            <motion.svg
              key="moon"
              initial={{ rotate: -90, scale: 0.5, opacity: 0 }}
              animate={{ rotate: 0, scale: 1, opacity: 1 }}
              exit={{ rotate: 90, scale: 0.5, opacity: 0 }}
              className="w-3.5 h-3.5 fill-current text-brand-charcoal"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
            </motion.svg>
          ) : (
            <motion.svg
              key="sun"
              initial={{ rotate: 90, scale: 0.5, opacity: 0 }}
              animate={{ rotate: 0, scale: 1, opacity: 1 }}
              exit={{ rotate: -90, scale: 0.5, opacity: 0 }}
              className="w-3.5 h-3.5 text-brand-charcoal fill-current"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2" />
              <path d="M12 20v2" />
              <path d="m4.93 4.93 1.41 1.41" />
              <path d="m17.66 17.66 1.41 1.41" />
              <path d="M2 12h2" />
              <path d="M20 12h2" />
              <path d="m6.34 17.66-1.41 1.41" />
              <path d="m19.07 4.93-1.41 1.41" />
            </motion.svg>
          )}
        </motion.div>

        {/* Small icons in the background */}
        <div className="flex items-center justify-between w-full px-1 pointer-events-none text-neutral-400 dark:text-neutral-500 z-0">
          <span className="text-[9px] md:text-xs select-none">
            <svg
              className="w-3.5 h-3.5 translate-x-0.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2" />
              <path d="M12 20v2" />
              <path d="M2 12h2" />
              <path d="M20 12h2" />
            </svg>
          </span>
          <span className="text-[9px] md:text-xs select-none">
            <svg
              className="w-3.5 h-3.5 -translate-x-0.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
            </svg>
          </span>
        </div>
      </motion.button>
    );
  };

  // Load state from URL parameters for deep-linking (?user=octocat&tab=analytics)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const userParam = params.get("user");
    const tabParam = params.get("tab") as TabId;

    if (userParam) {
      handleSearch(userParam, tabParam || "dashboard");
    }
    fetchRecentSearches();
  }, []);

  // Fetch recent searches from our backend API
  const fetchRecentSearches = async () => {
    try {
      const res = await fetch("/api/recent");
      if (res.ok) {
        const data = await res.json();
        setRecentSearches(data);
      }
    } catch (err) {
      console.error("Could not load recent searches", err);
    }
  };

  // Perform GitHub lookup and metrics calculations
  const handleSearch = async (username: string, targetTab: TabId = "dashboard") => {
    if (!username.trim()) return;
    setIsLoading(true);
    setError("");

    try {
      // Update URL query parameters cleanly
      const url = new URL(window.location.href);
      url.searchParams.set("user", username);
      url.searchParams.set("tab", targetTab);
      window.history.pushState({}, "", url.toString());

      const res = await fetch(`/api/profile/${username}`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "GitHub profile not found");
      }

      setProfile(data);
      setCurrentTab(targetTab);
      fetchRecentSearches();
    } catch (err: any) {
      
      setError(err.message || "An unexpected error occurred while loading profile.");
      // Clear query params if error
      const url = new URL(window.location.href);
      url.searchParams.delete("user");
      url.searchParams.delete("tab");
      window.history.pushState({}, "", url.toString());
      setProfile(null);
    } finally {
      setIsLoading(false);
    }
  };

  // Reset to Landing Home Page
  const handleGoHome = () => {
    setProfile(null);
    setCurrentTab("dashboard");
    setSearchQuery("");
    setError("");
    const url = new URL(window.location.href);
    url.searchParams.delete("user");
    url.searchParams.delete("tab");
    window.history.pushState({}, "", url.toString());
    fetchRecentSearches();
  };

  // Handle in-app Tab Switches with smooth deep-linking
  const handleTabChange = (tabId: TabId) => {
    setCurrentTab(tabId);
    setShowMoreTabs(false);
    if (profile) {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", tabId);
      window.history.pushState({}, "", url.toString());
    }
  };

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: <Home className="w-4 h-4" /> },
    { id: "analytics", label: "Analytics", icon: <BarChart3 className="w-4 h-4" /> },
    { id: "repos", label: "Repositories", icon: <FolderGit2 className="w-4 h-4" /> },
    { id: "achievements", label: "Achievements", icon: <Trophy className="w-4 h-4" /> },
    { id: "leaderboard", label: "Leaderboard", icon: <Layers className="w-4 h-4" /> },
    { id: "compare", label: "Compare", icon: <ArrowRightLeft className="w-4 h-4" /> },
    { id: "export", label: "Export Card", icon: <Image className="w-4 h-4" /> },
    { id: "developer", label: "Developer", icon: <Coffee className="w-4 h-4" /> },
  ] as const;

  return (
    <div className="min-h-screen bg-brand-bg text-brand-text-primary flex flex-col font-sans select-none antialiased relative overflow-x-hidden">
      
      {/* 1. Unloaded State: Show Landing Page */}
      {!profile ? (
        <div className="flex-1 flex flex-col relative z-10">
          
          {/* Quick Header over Landing Page */}
          <header className="absolute top-0 inset-x-0 h-12 md:h-16 flex items-center justify-between px-4 md:px-6 z-20">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-brand-charcoal flex items-center justify-center font-mono font-extrabold text-brand-lime text-xs md:text-base shadow-sm">
                GP
              </div>
              <span className="font-sans font-black text-xl tracking-tight text-brand-text-primary">GitPulse</span>
            </div>
            
            {/* Nav button shortcuts when offline */}
            <div className="flex gap-4 items-center">
              <button
                onClick={() => handleTabChange("leaderboard")}
                className="hidden md:inline-block text-[9px] md:text-xs text-brand-text-secondary hover:text-brand-text-primary transition font-mono tracking-wider font-bold cursor-pointer"
              >
                HALL OF FAME
              </button>
              <button
                onClick={() => handleTabChange("compare")}
                className="hidden md:inline-block text-[9px] md:text-xs text-brand-text-secondary hover:text-brand-text-primary transition font-mono tracking-wider font-bold cursor-pointer"
              >
                ARENA DUELS
              </button>
              {renderThemeToggle()}
            </div>
          </header>

          <div className="flex-1 flex flex-col">
            {isLoading ? (
              /* Shimmer Loading screen while querying */
              <div className="flex-1 flex flex-col items-center justify-center py-10 md:py-24 space-y-4 md:space-y-6 z-10">
                <div className="bg-brand-charcoal text-white rounded-xl md:rounded-[24px] md:rounded-[32px] p-6 md:p-10 border border-neutral-800 shadow-xl max-w-[280px] md:max-w-md w-full mx-4 text-center space-y-4 md:space-y-6">
                  <div className="relative flex items-center justify-center">
                    <span className="w-10 h-10 md:w-16 md:h-16 border-4 border-neutral-800 border-t-brand-lime rounded-full animate-spin" />
                  </div>
                  <div className="space-y-1.5 md:space-y-2">
                    <h3 className="text-base md:text-xl font-bold tracking-tight text-white">Pulsing Profile Data...</h3>
                    <p className="text-[8px] md:text-[10px] text-brand-lime font-mono tracking-widest font-semibold uppercase">ESTIMATING GITSCORES & PARSING CODE HEATMAPS</p>
                  </div>
                </div>
              </div>
            ) : error ? (
              /* Error Screen display with retry CTA */
              <div className="flex-1 flex flex-col items-center justify-center py-24 space-y-4 z-10">
                <div className="bg-brand-surface border border-brand-border rounded-2xl md:rounded-[24px] md:rounded-[32px] p-10 shadow-lg max-w-sm w-full mx-4 text-center flex flex-col items-center space-y-4">
                  <div className="w-8 h-8 md:w-12 md:h-12 rounded-2xl bg-brand-charcoal flex items-center justify-center text-brand-purple">
                    <Home className="w-6 h-6" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-lg font-extrabold text-brand-text-primary">Lookup Unsuccessful</h3>
                    <p className="text-[10px] md:text-sm text-brand-text-secondary leading-relaxed">{error}</p>
                  </div>
                  <button
                    onClick={handleGoHome}
                    className="w-full bg-brand-charcoal hover:bg-neutral-800 text-[9px] md:text-xs py-3 rounded-2xl text-white font-bold transition cursor-pointer"
                  >
                    Return to Home
                  </button>
                </div>
              </div>
            ) : currentTab === "leaderboard" ? (
              <div className="flex-1 px-3 md:px-6 py-4 md:py-8 max-w-5xl mx-auto w-full mt-16 space-y-4">
                <button
                  onClick={handleGoHome}
                  className="px-4 py-2 bg-brand-charcoal hover:bg-neutral-800 text-white rounded-xl text-[9px] md:text-xs font-bold transition flex items-center gap-2 cursor-pointer"
                >
                  ← Back to Home / Search
                </button>
                <ErrorBoundary>
                  <Suspense fallback={<div className="flex justify-center py-20"><span className="w-10 h-10 border-4 border-neutral-800 border-t-brand-lime rounded-full animate-spin"></span></div>}>
                    <LeaderboardTab 
                      currentProfile={null} 
                      onSelectProfile={(user) => handleSearch(user, "dashboard")}
                      onTabChange={handleTabChange}
                    />
                  </Suspense>
                </ErrorBoundary>
              </div>
            ) : currentTab === "compare" ? (
              <div className="flex-1 px-3 md:px-6 py-4 md:py-8 max-w-5xl mx-auto w-full mt-16 space-y-4">
                <button
                  onClick={handleGoHome}
                  className="px-4 py-2 bg-brand-charcoal hover:bg-neutral-800 text-white rounded-xl text-[9px] md:text-xs font-bold transition flex items-center gap-2 cursor-pointer"
                >
                  ← Back to Home / Search
                </button>
                <ErrorBoundary>
                  <Suspense fallback={<div className="flex justify-center py-20"><span className="w-10 h-10 border-4 border-neutral-800 border-t-brand-lime rounded-full animate-spin"></span></div>}>
                    <CompareTab />
                  </Suspense>
                </ErrorBoundary>
              </div>
            ) : (
              /* Landing Hero Dashboard Console */
              <Hero 
                onSearch={(username) => handleSearch(username, "dashboard")} 
                recentSearches={recentSearches}
                isLoading={isLoading}
                onTabChange={handleTabChange}
              />
            )}
          </div>
        </div>
      ) : (
        /* 2. Loaded State: Show Premium Dashboard Layout */
        <div className="flex-1 flex flex-col relative z-10 min-h-screen">
          
          {/* Top Header */}
          <header className="sticky top-2 md:top-4 mt-2 md:mt-4 h-12 md:h-16 bg-brand-charcoal text-white border border-neutral-800/80 rounded-2xl md:rounded-[24px] flex items-center justify-between px-4 md:px-6 z-40 mx-3 md:mx-6 shadow-md">
            
            <div className="flex items-center gap-4">
              {/* Back to Home CTA */}
              <button
                onClick={handleGoHome}
                className="p-2 hover:bg-neutral-800 rounded-xl text-neutral-400 hover:text-white border border-neutral-800 transition cursor-pointer"
                title="Back to search"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              
              {/* Profile identity info */}
              <div className="flex items-center gap-2.5">
                <img loading="lazy" 
                  src={profile.avatarUrl} 
                  alt={profile.username}
                  referrerPolicy="no-referrer"
                  className="w-8 h-8 rounded-full border-2 border-brand-lime object-cover"
                />
                <div className="hidden sm:block">
                  <div className="text-[10px] md:text-sm font-bold text-white leading-none mb-0.5">{profile.name || profile.username}</div>
                  <span className="text-[9px] text-brand-lime font-mono font-black uppercase tracking-wider">{profile.developerLevel}</span>
                </div>
              </div>
            </div>

            {/* Quick in-nav Search Bar */}
            <div className="flex items-center gap-3">
              {renderThemeToggle(true)}

              <div className="relative hidden md:block">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-neutral-500" />
                <input
                  type="text"
                  placeholder="Query another user..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch(searchQuery, currentTab)}
                  className="pl-8 pr-4 py-1.5 bg-neutral-900 border border-neutral-800 focus:border-neutral-700 rounded-xl text-[9px] md:text-xs placeholder-neutral-500 text-white focus:outline-none transition w-48"
                />
              </div>
            </div>

          </header>

          {/* Main Workspace Frame */}
          <div className="flex-1 flex relative">
            
            {/* Desktop Left Sidebar (Charcoal, Rounded bento styling) */}
            <aside className="w-64 shrink-0 hidden md:flex flex-col justify-between bg-brand-charcoal text-white border border-neutral-800/80 rounded-2xl md:rounded-[24px] md:rounded-[32px] p-4 md:p-5 m-4 md:m-6 md:mr-0 shadow-lg sticky top-3 md:p-6 h-[calc(100vh-48px)]">
              <div className="space-y-1.5">
                <p className="text-[9px] font-mono tracking-widest text-neutral-500 uppercase px-3 mb-4">DASHBOARD NAVIGATION</p>
                {navItems.map((item) => {
                  const isActive = currentTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleTabChange(item.id)}
                      className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-2xl text-[9px] md:text-xs font-bold tracking-tight transition cursor-pointer ${
                        isActive 
                          ? "bg-brand-lime text-brand-charcoal font-extrabold shadow-sm" 
                          : "text-neutral-400 hover:text-white hover:bg-neutral-800/80"
                      }`}
                    >
                      {item.icon}
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Branding and developer specs footer */}
              <div className="bg-neutral-900/60 border border-neutral-800 p-4 rounded-2xl space-y-2 text-[9px] font-mono text-neutral-500 mt-auto">
                <div className="flex items-center gap-1.5 text-neutral-300">
                  <ShieldCheck className="w-3.5 h-3.5 text-brand-lime" />
                  <span className="font-sans font-bold text-[10px] text-white">Security Cleared</span>
                </div>
                <p>IP INGRESS RATIO: SECURE</p>
                <p>CACHING TTL: 3,600s</p>
              </div>
            </aside>

            {/* Elegant Floating Bottom Nav Bar for Mobile (loaded state) */}
            <div className="fixed bottom-4 inset-x-4 md:hidden z-40">
              <div className="bg-brand-charcoal/95 backdrop-blur-md border border-neutral-800/80 rounded-2xl p-2 shadow-2xl flex items-center justify-around">
                {/* 1. Dashboard Tab */}
                <button
                  onClick={() => handleTabChange("dashboard")}
                  className={`flex flex-col items-center justify-center flex-1 py-1 px-1 rounded-xl transition-all relative ${
                    currentTab === "dashboard" ? "text-brand-lime scale-105" : "text-neutral-400 active:scale-95"
                  }`}
                >
                  <Home className="w-4.5 h-4.5" />
                  <span className="text-[7.5px] font-mono font-bold mt-1 tracking-tight leading-none">Dash</span>
                  {currentTab === "dashboard" && (
                    <motion.div layoutId="activeTabIndicator" className="absolute -bottom-1 w-1 h-1 bg-brand-lime rounded-full" />
                  )}
                </button>

                {/* 2. Analytics Tab */}
                <button
                  onClick={() => handleTabChange("analytics")}
                  className={`flex flex-col items-center justify-center flex-1 py-1 px-1 rounded-xl transition-all relative ${
                    currentTab === "analytics" ? "text-brand-lime scale-105" : "text-neutral-400 active:scale-95"
                  }`}
                >
                  <BarChart3 className="w-4.5 h-4.5" />
                  <span className="text-[7.5px] font-mono font-bold mt-1 tracking-tight leading-none">Stats</span>
                  {currentTab === "analytics" && (
                    <motion.div layoutId="activeTabIndicator" className="absolute -bottom-1 w-1 h-1 bg-brand-lime rounded-full" />
                  )}
                </button>

                {/* 3. Repositories Tab */}
                <button
                  onClick={() => handleTabChange("repos")}
                  className={`flex flex-col items-center justify-center flex-1 py-1 px-1 rounded-xl transition-all relative ${
                    currentTab === "repos" ? "text-brand-lime scale-105" : "text-neutral-400 active:scale-95"
                  }`}
                >
                  <FolderGit2 className="w-4.5 h-4.5" />
                  <span className="text-[7.5px] font-mono font-bold mt-1 tracking-tight leading-none">Repos</span>
                  {currentTab === "repos" && (
                    <motion.div layoutId="activeTabIndicator" className="absolute -bottom-1 w-1 h-1 bg-brand-lime rounded-full" />
                  )}
                </button>

                {/* 4. Leaderboard Tab */}
                <button
                  onClick={() => handleTabChange("leaderboard")}
                  className={`flex flex-col items-center justify-center flex-1 py-1 px-1 rounded-xl transition-all relative ${
                    currentTab === "leaderboard" ? "text-brand-lime scale-105" : "text-neutral-400 active:scale-95"
                  }`}
                >
                  <Layers className="w-4.5 h-4.5" />
                  <span className="text-[7.5px] font-mono font-bold mt-1 tracking-tight leading-none">Ranks</span>
                  {currentTab === "leaderboard" && (
                    <motion.div layoutId="activeTabIndicator" className="absolute -bottom-1 w-1 h-1 bg-brand-lime rounded-full" />
                  )}
                </button>

                {/* 5. Export Tab */}
                <button
                  onClick={() => handleTabChange("export")}
                  className={`flex flex-col items-center justify-center flex-1 py-1 px-1 rounded-xl transition-all relative ${
                    currentTab === "export" ? "text-brand-lime scale-105" : "text-neutral-400 active:scale-95"
                  }`}
                >
                  <Image className="w-4.5 h-4.5" />
                  <span className="text-[7.5px] font-mono font-bold mt-1 tracking-tight leading-none">Export</span>
                  {currentTab === "export" && (
                    <motion.div layoutId="activeTabIndicator" className="absolute -bottom-1 w-1 h-1 bg-brand-lime rounded-full" />
                  )}
                </button>

                {/* 6. More Tabs */}
                <button
                  onClick={() => setShowMoreTabs(!showMoreTabs)}
                  className={`flex flex-col items-center justify-center flex-1 py-1 px-1 rounded-xl transition-all relative ${
                    ["achievements", "compare", "developer"].includes(currentTab) || showMoreTabs
                      ? "text-brand-lime scale-105"
                      : "text-neutral-400 active:scale-95"
                  }`}
                >
                  <div className="relative">
                    <Menu className="w-4.5 h-4.5" />
                    {/* Pulsing notification badge on More button to notify user that other great features exist */}
                    {!showMoreTabs && !["achievements", "compare", "developer"].includes(currentTab) && (
                      <span className="absolute -top-1 -right-1 flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-lime opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-lime"></span>
                      </span>
                    )}
                  </div>
                  <span className="text-[7.5px] font-mono font-bold mt-1 tracking-tight leading-none">More</span>
                  {(["achievements", "compare", "developer"].includes(currentTab) || showMoreTabs) && (
                    <motion.div layoutId="activeTabIndicator" className="absolute -bottom-1 w-1 h-1 bg-brand-lime rounded-full" />
                  )}
                </button>
              </div>
            </div>

            {/* Bottom Sheet Drawer for More Tabs */}
            <AnimatePresence>
              {showMoreTabs && (
                <>
                  {/* Semi-transparent backdrop with click-to-dismiss */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.6 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setShowMoreTabs(false)}
                    className="fixed inset-0 bg-black/80 z-45 md:hidden"
                  />
                  
                  {/* Slider Drawer container */}
                  <motion.div
                    initial={{ y: "100%" }}
                    animate={{ y: 0 }}
                    exit={{ y: "100%" }}
                    transition={{ type: "spring", damping: 25, stiffness: 350 }}
                    className="fixed inset-x-4 bottom-24 bg-brand-charcoal text-white border border-neutral-800/80 rounded-2xl p-4 pb-6 z-50 md:hidden shadow-2xl max-h-[calc(100vh-140px)] overflow-y-auto"
                  >
                    <div className="w-12 h-1.5 bg-neutral-700 rounded-full mx-auto mb-4 cursor-pointer" onClick={() => setShowMoreTabs(false)} />
                    
                    <div className="flex items-center justify-between mb-4 px-1">
                      <h3 className="text-[10px] font-mono tracking-widest text-neutral-400 uppercase font-bold">OTHER PREMIUM MODULES</h3>
                      <button 
                        onClick={() => setShowMoreTabs(false)}
                        className="text-[9px] font-mono text-brand-lime border border-brand-lime/20 px-2 py-0.5 rounded-md hover:bg-brand-lime/10 transition"
                      >
                        CLOSE
                      </button>
                    </div>
                    
                    {/* Grid of secondary features */}
                    <div className="grid grid-cols-2 gap-2 mb-4">
                      {[
                        { id: "achievements", label: "Badges", icon: <Trophy className="w-4 h-4" /> },
                        { id: "compare", label: "Arena Duels", icon: <ArrowRightLeft className="w-4 h-4" /> },
                        { id: "developer", label: "Developer Specs", icon: <Coffee className="w-4 h-4" /> }
                      ].map((item) => {
                        const isActive = currentTab === item.id;
                        return (
                          <button
                            key={item.id}
                            onClick={() => {
                              handleTabChange(item.id as TabId);
                              setShowMoreTabs(false);
                            }}
                            className={`flex flex-col items-start gap-2.5 p-3 rounded-xl transition-all border text-left cursor-pointer ${
                              isActive 
                                ? "bg-brand-lime text-brand-charcoal border-brand-lime font-black shadow-md scale-98" 
                                : "bg-neutral-900/60 border-neutral-800/80 hover:bg-neutral-800/60 text-neutral-300"
                            }`}
                          >
                            <div className={`p-1.5 rounded-lg ${isActive ? "bg-brand-charcoal/10 text-brand-charcoal" : "bg-neutral-800 text-brand-lime"}`}>
                              {item.icon}
                            </div>
                            <span className="text-[10px] font-bold tracking-tight">{item.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Integrated Mobile Search input inside bottom sheet */}
                    <div className="border-t border-neutral-800/60 pt-4 px-1">
                      <p className="text-[9px] font-mono text-neutral-500 uppercase mb-2">QUICK PROFILE SWITCHER</p>
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-neutral-500" />
                        <input
                          type="text"
                          placeholder="Query another user..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              handleSearch(searchQuery, "dashboard");
                              setShowMoreTabs(false);
                            }
                          }}
                          className="w-full pl-8 pr-4 py-2.5 bg-neutral-900 border border-neutral-800 rounded-xl text-[10px] placeholder-neutral-500 text-white focus:outline-none transition font-sans"
                        />
                      </div>
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>

            {/* Main Content Workspace viewport */}
            <main className="flex-1 min-w-0 px-3 md:px-6 py-4 md:py-8 relative pb-24 md:pb-8">
              <div className="max-w-5xl mx-auto">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentTab + profile.username}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.25 }}
                  >
                    <ErrorBoundary>
                      <Suspense fallback={<div className="flex justify-center py-20"><span className="w-10 h-10 border-4 border-neutral-800 border-t-brand-lime rounded-full animate-spin"></span></div>}>
                        {currentTab === "dashboard" && <DashboardTab profile={profile} />}
                        {currentTab === "analytics" && <AnalyticsTab profile={profile} />}
                        {currentTab === "repos" && <RepositoriesTab repos={profile.repositories || []} username={profile.username} />}
                        {currentTab === "achievements" && <AchievementsTab profile={profile} />}
                        {currentTab === "leaderboard" && (
                          <LeaderboardTab 
                            currentProfile={profile} 
                            onSelectProfile={(user) => handleSearch(user, "dashboard")}
                            onTabChange={handleTabChange}
                          />
                        )}
                        {currentTab === "compare" && <CompareTab />}
                        {currentTab === "export" && <ExportTab profile={profile} />}
                        {currentTab === "developer" && <DeveloperTab />}
                      </Suspense>
                    </ErrorBoundary>
                  </motion.div>
                </AnimatePresence>
              </div>
            </main>

          </div>
        </div>
      )}

      {/* Full Screen Transformation Ripple Effects */}
      <div className="fixed inset-0 pointer-events-none z-[9999] overflow-hidden">
        <AnimatePresence>
          {ripples.map((ripple) => (
            <motion.div
              key={ripple.id}
              initial={{ 
                position: "absolute",
                left: ripple.x,
                top: ripple.y,
                x: "-50%",
                y: "-50%",
                width: 0,
                height: 0,
                borderRadius: "50%",
                backgroundColor: ripple.type === "dark" ? "#0B0B0C" : "#E6E6E6",
                opacity: 1,
                scale: 0
              }}
              animate={{ 
                width: "280vmax",
                height: "280vmax",
                scale: 1,
                transition: { 
                  duration: 0.85, 
                  ease: [0.16, 1, 0.3, 1] 
                }
              }}
              exit={{ 
                opacity: 0,
                transition: { duration: 0.3, delay: 0.15 }
              }}
              onAnimationComplete={() => {
                setRipples((prev) => prev.filter((r) => r.id !== ripple.id));
              }}
            />
          ))}
        </AnimatePresence>
      </div>

    </div>
  );
}
