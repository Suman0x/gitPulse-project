import React, { useState, useRef } from "react";
import { motion } from "motion/react";
import { 
  Download, Copy, Image, Check, Share2, Star, Zap, Users, Code2, 
  FolderGit2, Sparkles, FileText, Eye, Palette, CheckCircle 
} from "lucide-react";
import { toPng } from "html-to-image";
import QRCode from "react-qr-code";
import { GitHubProfile } from "../types.js";

interface ExportTabProps {
  profile: GitHubProfile;
}

type AspectRatio = "1:1" | "4:5" | "16:9";
type ThemeType = "dark" | "light" | "glass" | "gradient";
type LayoutStyle = "standard" | "minimal" | "bento";
type AccentColor = "lime" | "purple" | "amber" | "crimson" | "emerald";

export default React.memo(function ExportTab({ profile }: ExportTabProps) {
  const [aspect, setAspect] = useState<AspectRatio>("1:1");
  const [theme, setTheme] = useState<ThemeType>("dark");
  const [layoutStyle, setLayoutStyle] = useState<LayoutStyle>("standard");
  const [accentColor, setAccentColor] = useState<AccentColor>("lime");
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(false);

  // Custom text enhancements
  const [customNote, setCustomNote] = useState("");
  const [customBadge, setCustomBadge] = useState("");
  const [socialHandle, setSocialHandle] = useState("");

  // Visibility toggles
  const [showAvatar, setShowAvatar] = useState(true);
  const [showQR, setShowQR] = useState(true);
  const [showStreak, setShowStreak] = useState(true);
  const [showBadge, setShowBadge] = useState(true);

  // Subtabs for sidebar controls
  const [activeSubTab, setActiveSubTab] = useState<"aesthetics" | "content" | "visibility">("aesthetics");

  const cardRef = useRef<HTMLDivElement>(null);

  // Shareable link targeting this exact profile
  const shareUrl = `${window.location.origin}${window.location.pathname.replace(/\/$/, "")}/?user=${encodeURIComponent(profile.username)}`;

  // Predefined cool badges
  const PRESET_BADGES = [
    "🚀 Shipper",
    "⚡ 10x Developer",
    "💻 Open Source",
    "☕ Powered by Code",
    "🧠 AI Builder",
    "🔥 Code Alchemist"
  ];

  // Accent styles generator
  const getAccentClass = (type: "text" | "bg" | "border" | "badge" | "buttonActive" | "glow") => {
    const isDarkOrGrad = theme === "dark" || theme === "gradient";
    
    if (type === "text") {
      switch (accentColor) {
        case "lime": return isDarkOrGrad ? "text-brand-lime" : "text-emerald-700";
        case "purple": return isDarkOrGrad ? "text-brand-purple" : "text-indigo-600";
        case "amber": return isDarkOrGrad ? "text-amber-400" : "text-amber-600";
        case "crimson": return isDarkOrGrad ? "text-rose-400" : "text-rose-600";
        case "emerald": return isDarkOrGrad ? "text-emerald-400" : "text-emerald-600";
      }
    }
    if (type === "bg") {
      switch (accentColor) {
        case "lime": return "bg-brand-lime";
        case "purple": return "bg-brand-purple";
        case "amber": return "bg-amber-400";
        case "crimson": return "bg-rose-500";
        case "emerald": return "bg-emerald-500";
      }
    }
    if (type === "border") {
      switch (accentColor) {
        case "lime": return isDarkOrGrad ? "border-brand-lime" : "border-emerald-600";
        case "purple": return "border-brand-purple";
        case "amber": return "border-amber-400";
        case "crimson": return "border-rose-500";
        case "emerald": return "border-emerald-500";
      }
    }
    if (type === "badge") {
      const base = "px-2 py-0.5 rounded text-[8px] font-black tracking-widest font-mono border ";
      switch (accentColor) {
        case "lime": return base + (isDarkOrGrad ? "bg-brand-lime/10 text-brand-lime border-brand-lime/20" : "bg-emerald-50 text-emerald-800 border-emerald-200");
        case "purple": return base + (isDarkOrGrad ? "bg-brand-purple/10 text-brand-purple border-brand-purple/20" : "bg-purple-50 text-purple-800 border-purple-200");
        case "amber": return base + (isDarkOrGrad ? "bg-amber-400/10 text-amber-300 border-amber-400/20" : "bg-amber-50 text-amber-800 border-amber-200");
        case "crimson": return base + (isDarkOrGrad ? "bg-rose-500/10 text-rose-300 border-rose-500/20" : "bg-rose-50 text-rose-800 border-rose-200");
        case "emerald": return base + (isDarkOrGrad ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/20" : "bg-emerald-50 text-emerald-800 border-emerald-200");
      }
    }
    if (type === "buttonActive") {
      switch (accentColor) {
        case "lime": return "bg-brand-charcoal border-brand-charcoal text-brand-lime";
        case "purple": return "bg-brand-purple border-brand-purple text-white";
        case "amber": return "bg-amber-500 border-amber-500 text-neutral-950";
        case "crimson": return "bg-rose-600 border-rose-600 text-white";
        case "emerald": return "bg-emerald-600 border-emerald-600 text-white";
      }
    }
    if (type === "glow") {
      switch (accentColor) {
        case "lime": return "shadow-[0_0_15px_rgba(131,240,28,0.15)]";
        case "purple": return "shadow-[0_0_15px_rgba(168,85,247,0.15)]";
        case "amber": return "shadow-[0_0_15px_rgba(251,191,36,0.15)]";
        case "crimson": return "shadow-[0_0_15px_rgba(244,63,94,0.15)]";
        case "emerald": return "shadow-[0_0_15px_rgba(52,211,153,0.15)]";
      }
    }
    return "";
  };

  // Theme styles for card rendering
  // Theme styles for card rendering
  const themeClasses: Record<ThemeType, string> = {
    dark: "bg-brand-charcoal text-white border border-neutral-800 shadow-xl rounded-2xl",
    light: "bg-white text-brand-charcoal border border-brand-border shadow-xl rounded-2xl",
    glass: "bg-white/75 backdrop-blur-md text-brand-charcoal border border-white/50 shadow-xl rounded-2xl",
    gradient: "bg-gradient-to-br from-[#1a1a1e] via-[#241d34] to-[#121214] text-white border border-purple-500/30 shadow-xl rounded-2xl"
  };

  // Dimensions for display rendering depending on selected aspect ratio
  const aspectStyles: Record<AspectRatio, string> = {
    "1:1": "aspect-square w-full max-w-[420px]",
    "4:5": "aspect-[4/5] w-full max-w-[400px]",
    "16:9": "aspect-[16/9] w-full max-w-[550px]"
  };

  // Spacing and sizing overrides based on selected Aspect Ratio to prevent overlap
  const is169 = aspect === "16:9";
  const isDarkText = theme === "light" || theme === "glass";
  const bentoCellClass = isDarkText
    ? "bg-black/[0.03] border-black/[0.08]"
    : "bg-white/[0.05] border-white/[0.1]";

  const paddingClass = is169 ? "p-4" : "p-3 md:p-6";
  const avatarSizeClass = is169 ? "w-11 h-11" : "w-10 h-10 md:w-14 md:h-14";
  const nameTextClass = is169 ? "text-[10px] md:text-sm" : "text-xs md:text-base";
  const rankBadgeTextClass = is169 ? "text-[8px]" : "text-[9px]";
  
  // Margins & gaps
  const dividerMarginClass = is169 ? "my-2.5 py-2" : "my-5 py-4";
  const bentoMarginClass = is169 ? "my-2.5 gap-1.5" : "my-4.5 gap-2.5";
  const bentoCellPaddingClass = is169 ? "p-1.5" : "p-2.5";
  const bentoCellSmallPaddingClass = is169 ? "p-1.5" : "p-2";
  const customNoteMarginClass = is169 ? "mb-2 py-1 px-3 text-[8.5px]" : "mb-4 py-1.5 px-4 text-[9.5px]";
  const qrSize = is169 ? 34 : 42;
  const bottomTextClass = is169 ? "text-[7.5px]" : "text-[8px]";
  const bottomHandleClass = is169 ? "text-[8px]" : "text-[9px]";
  const statTextClass = is169 ? "text-[10px] gap-1" : "text-[11px] gap-1.5";
  const minLayoutMarginClass = is169 ? "my-2 py-2 space-y-1.5" : "my-5 py-3.5 space-y-3";

  // Trigger PNG capture via HTML-to-Image
  const handleDownload = async () => {
    if (!cardRef.current) return;
    setExporting(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 150));

      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        style: {
          transform: "scale(1)",
          transformOrigin: "top left",
          margin: "0",
        },
        pixelRatio: 2.5, // Even sharper pixel-density
      });

      const link = document.createElement("a");
      link.download = `gitpulse_${profile.username}_badge_card.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("Failed to generate image card", err);
    } finally {
      setExporting(false);
    }
  };

  // Copy shareable URL
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Could not copy link", err);
    }
  };

  return (
    <div className="space-y-6 font-sans">
      
      {/* Visual Header */}
      <div className="flex items-center gap-4">
        <div className="w-8 h-8 md:w-12 md:h-12 rounded-2xl bg-brand-charcoal flex items-center justify-center text-brand-lime border border-neutral-800 shadow-sm">
          <Image className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-xl font-black text-brand-charcoal font-sans flex items-center gap-2">
            Developer Card Studio
            <span className="text-[9px] font-mono bg-brand-purple text-white px-2 py-0.5 rounded-full uppercase tracking-wider font-black">PRO</span>
          </h2>
          <p className="text-[9px] md:text-xs text-brand-text-secondary font-medium">Design and craft high-resolution custom profile badges for your GitHub Readme or Twitter.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-5 md:p-6 items-start">
        
        {/* Left Side: Professional Customization Panel with Multi-Section Tabs */}
        <div className="order-2 lg:order-1 space-y-5 bg-brand-surface border border-brand-border rounded-[24px] md:rounded-[28px] p-4 md:p-5 shadow-xs">
          
          {/* Subtab Selector */}
          <div className="flex bg-neutral-100 p-1 rounded-2xl border border-brand-border">
            <button
              onClick={() => setActiveSubTab("aesthetics")}
              className={`flex-1 py-2.5 px-1 rounded-xl text-[11px] md:text-xs font-bold uppercase font-mono tracking-wider transition flex items-center justify-center gap-1.5 cursor-pointer ${
                activeSubTab === "aesthetics" ? "bg-white text-brand-charcoal shadow-xs" : "text-brand-text-secondary hover:text-brand-charcoal"
              }`}
            >
              <Palette className="w-3.5 h-3.5" />
              Design
            </button>
            <button
              onClick={() => setActiveSubTab("content")}
              className={`flex-1 py-2.5 px-1 rounded-xl text-[11px] md:text-xs font-bold uppercase font-mono tracking-wider transition flex items-center justify-center gap-1.5 cursor-pointer ${
                activeSubTab === "content" ? "bg-white text-brand-charcoal shadow-xs" : "text-brand-text-secondary hover:text-brand-charcoal"
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              Content
            </button>
            <button
              onClick={() => setActiveSubTab("visibility")}
              className={`flex-1 py-2.5 px-1 rounded-xl text-[11px] md:text-xs font-bold uppercase font-mono tracking-wider transition flex items-center justify-center gap-1.5 cursor-pointer ${
                activeSubTab === "visibility" ? "bg-white text-brand-charcoal shadow-xs" : "text-brand-text-secondary hover:text-brand-charcoal"
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              Display
            </button>
          </div>

          {/* TAB 1: AESTHETICS */}
          {activeSubTab === "aesthetics" && (
            <motion.div 
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              {/* Theme Selector */}
              <div className="space-y-2">
                <label className="text-[9px] font-mono font-bold text-brand-text-secondary uppercase tracking-widest block">Card Template Theme</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {(["dark", "light", "glass", "gradient"] as ThemeType[]).map((t) => (
                    <button
                      key={t}
                      onClick={() => setTheme(t)}
                      className={`py-2 px-2.5 rounded-xl text-[11px] md:text-xs font-bold capitalize border transition cursor-pointer ${
                        theme === t 
                          ? getAccentClass("buttonActive") + " font-black shadow-xs" 
                          : "bg-neutral-50 hover:bg-neutral-100 border-brand-border text-brand-text-secondary hover:text-brand-charcoal"
                      }`}
                    >
                      {t} Theme
                    </button>
                  ))}
                </div>
              </div>

              {/* Accent Color Picker */}
              <div className="space-y-2">
                <label className="text-[9px] font-mono font-bold text-brand-text-secondary uppercase tracking-widest block">Accent Highlights</label>
                <div className="flex gap-3 items-center bg-neutral-50 border border-brand-border p-2.5 rounded-xl justify-around">
                  {(["lime", "purple", "amber", "crimson", "emerald"] as AccentColor[]).map((col) => {
                    const colorBgs = {
                      lime: "bg-brand-lime",
                      purple: "bg-brand-purple",
                      amber: "bg-amber-400",
                      crimson: "bg-rose-500",
                      emerald: "bg-emerald-500"
                    };
                    const isActive = accentColor === col;
                    return (
                      <button
                        key={col}
                        onClick={() => setAccentColor(col)}
                        className={`w-8 h-8 md:w-9 md:h-9 rounded-full transition-transform cursor-pointer ${colorBgs[col]} ${
                          isActive ? "ring-2 ring-brand-charcoal ring-offset-2 scale-110" : "opacity-70 hover:opacity-100 hover:scale-105"
                        }`}
                        title={`${col.charAt(0).toUpperCase() + col.slice(1)} accent`}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Layout Styles */}
              <div className="space-y-2">
                <label className="text-[9px] font-mono font-bold text-brand-text-secondary uppercase tracking-widest block">Layout Architecture</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(["standard", "minimal", "bento"] as LayoutStyle[]).map((lay) => (
                    <button
                      key={lay}
                      onClick={() => setLayoutStyle(lay)}
                      className={`py-2 px-2 rounded-xl text-[11px] md:text-xs font-bold capitalize border transition cursor-pointer ${
                        layoutStyle === lay 
                          ? getAccentClass("buttonActive") + " font-black shadow-xs" 
                          : "bg-neutral-50 hover:bg-neutral-100 border-brand-border text-brand-text-secondary hover:text-brand-charcoal"
                      }`}
                    >
                      {lay}
                    </button>
                  ))}
                </div>
              </div>

              {/* Aspect Ratio Selector */}
              <div className="space-y-2">
                <label className="text-[9px] font-mono font-bold text-brand-text-secondary uppercase tracking-widest block">Aspect Dimensions</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(["1:1", "4:5", "16:9"] as AspectRatio[]).map((a) => (
                    <button
                      key={a}
                      onClick={() => setAspect(a)}
                      className={`py-2 px-2 rounded-xl text-[11px] md:text-xs font-mono font-black border transition cursor-pointer ${
                        aspect === a 
                          ? getAccentClass("buttonActive") + " shadow-xs" 
                          : "bg-neutral-50 hover:bg-neutral-100 border-brand-border text-brand-text-secondary hover:text-brand-charcoal"
                      }`}
                    >
                      {a}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 2: CONTENT ENHANCEMENTS */}
          {activeSubTab === "content" && (
            <motion.div 
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              {/* Custom Bio/Motto */}
              <div className="space-y-1.5">
                <label className="text-[9px] font-mono font-bold text-brand-text-secondary uppercase tracking-widest block">Custom Dev Motto</label>
                <input
                  type="text"
                  maxLength={60}
                  value={customNote}
                  onChange={(e) => setCustomNote(e.target.value)}
                  placeholder="e.g. Building clean fullstack solutions..."
                  className="w-full bg-neutral-50 border border-brand-border rounded-xl p-2.5 text-[11px] md:text-xs text-brand-charcoal font-sans font-medium focus:ring-1 focus:ring-brand-purple focus:outline-none placeholder-neutral-400"
                />
                <span className="text-[8px] font-mono text-brand-text-secondary/70 block text-right">{customNote.length}/60 chars</span>
              </div>

              {/* Custom Badges Preset & Input */}
              <div className="space-y-2">
                <label className="text-[9px] font-mono font-bold text-brand-text-secondary uppercase tracking-widest block">Achievement Status Badge</label>
                <input
                  type="text"
                  maxLength={18}
                  value={customBadge}
                  onChange={(e) => setCustomBadge(e.target.value)}
                  placeholder="e.g. Shipped 200+ PRs"
                  className="w-full bg-neutral-50 border border-brand-border rounded-xl p-2.5 text-[11px] md:text-xs text-brand-charcoal font-sans font-medium focus:ring-1 focus:ring-brand-purple focus:outline-none mb-1.5 placeholder-neutral-400"
                />
                <div className="flex flex-wrap gap-1.5">
                  {PRESET_BADGES.map((preset) => (
                    <button
                      key={preset}
                      onClick={() => setCustomBadge(preset)}
                      className={`text-[9.5px] md:text-[10px] font-mono font-bold py-1.5 px-2.5 rounded-lg border transition cursor-pointer ${
                        customBadge === preset 
                          ? "bg-brand-charcoal text-brand-lime border-brand-charcoal" 
                          : "bg-white hover:bg-neutral-50 text-brand-text-secondary border-brand-border"
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              {/* Social Handle/Website Override */}
              <div className="space-y-1.5">
                <label className="text-[9px] font-mono font-bold text-brand-text-secondary uppercase tracking-widest block">Social Handle or Domain</label>
                <input
                  type="text"
                  maxLength={30}
                  value={socialHandle}
                  onChange={(e) => setSocialHandle(e.target.value)}
                  placeholder={`e.g. gitpulse.io/dev/${profile.username}`}
                  className="w-full bg-neutral-50 border border-brand-border rounded-xl p-2.5 text-[11px] md:text-xs text-brand-charcoal font-sans font-medium focus:ring-1 focus:ring-brand-purple focus:outline-none placeholder-neutral-400"
                />
              </div>
            </motion.div>
          )}

          {/* TAB 3: VISIBILITY TOGGLES */}
          {activeSubTab === "visibility" && (
            <motion.div 
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-3.5 bg-neutral-50 border border-brand-border p-4 rounded-2xl"
            >
              <h4 className="text-[10px] font-mono font-black text-brand-charcoal uppercase tracking-widest border-b border-brand-border pb-1.5 mb-2.5">Toggle Card Elements</h4>
              
              <div className="flex items-center justify-between">
                <span className="text-[11px] md:text-xs font-bold text-brand-charcoal">Show Avatar Photo</span>
                <button
                  onClick={() => setShowAvatar(!showAvatar)}
                  className={`w-10 h-6 rounded-full p-1 transition-colors duration-200 focus:outline-none cursor-pointer ${
                    showAvatar ? getAccentClass("bg") : "bg-neutral-300"
                  }`}
                >
                  <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                    showAvatar ? "translate-x-4" : "translate-x-0"
                  }`} />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[11px] md:text-xs font-bold text-brand-charcoal">Show Deep-Link QR Code</span>
                <button
                  onClick={() => setShowQR(!showQR)}
                  className={`w-10 h-6 rounded-full p-1 transition-colors duration-200 focus:outline-none cursor-pointer ${
                    showQR ? getAccentClass("bg") : "bg-neutral-300"
                  }`}
                >
                  <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                    showQR ? "translate-x-4" : "translate-x-0"
                  }`} />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[11px] md:text-xs font-bold text-brand-charcoal">Show Developer Rank</span>
                <button
                  onClick={() => setShowBadge(!showBadge)}
                  className={`w-10 h-6 rounded-full p-1 transition-colors duration-200 focus:outline-none cursor-pointer ${
                    showBadge ? getAccentClass("bg") : "bg-neutral-300"
                  }`}
                >
                  <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                    showBadge ? "translate-x-4" : "translate-x-0"
                  }`} />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[11px] md:text-xs font-bold text-brand-charcoal">Show Continuous Streak</span>
                <button
                  onClick={() => setShowStreak(!showStreak)}
                  className={`w-10 h-6 rounded-full p-1 transition-colors duration-200 focus:outline-none cursor-pointer ${
                    showStreak ? getAccentClass("bg") : "bg-neutral-300"
                  }`}
                >
                  <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                    showStreak ? "translate-x-4" : "translate-x-0"
                  }`} />
                </button>
              </div>
            </motion.div>
          )}

          {/* Action buttons */}
          <div className="space-y-3 pt-4 border-t border-neutral-100">
            <button
              onClick={handleDownload}
              disabled={exporting}
              className={`w-full text-white font-bold py-3 px-4 rounded-xl text-[9px] md:text-xs transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 shadow-sm ${
                exporting ? "bg-neutral-700" : "bg-brand-charcoal hover:bg-neutral-800"
              }`}
            >
              {exporting ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Generating Pixel Canvas...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  Download High-Res PNG
                </>
              )}
            </button>

            <button
              onClick={handleCopy}
              className="w-full bg-white hover:bg-neutral-50 text-brand-charcoal border border-brand-border font-bold py-3 px-4 rounded-xl text-[9px] md:text-xs transition flex items-center justify-center gap-2 cursor-pointer"
            >
              {copied ? (
                <>
                  <CheckCircle className="w-4 h-4 text-emerald-600 font-bold" />
                  Dashboard URL Copied!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Copy Shareable Dashboard Link
                </>
              )}
            </button>
          </div>

        </div>

        {/* Right Side: Interactive Live Card Preview with device mock frames */}
        <div className={`order-1 lg:order-2 flex flex-col items-center justify-center p-3 md:p-6 border border-brand-border rounded-[24px] md:rounded-[28px] min-h-[350px] md:min-h-[500px] overflow-hidden relative shadow-inner transition-all duration-500 ${
          theme === "glass"
            ? "bg-gradient-to-br from-[#0c0a1c] via-[#111827] to-[#04040a]"
            : theme === "gradient"
            ? "bg-[#18181b]"
            : theme === "dark"
            ? "bg-neutral-900"
            : "bg-brand-bg"
        }`}>
          
          {/* Ambient background decoration if glass/gradient theme */}
          {(theme === "glass" || theme === "gradient") && (
            <div className="absolute inset-0 bg-gradient-to-br from-brand-purple/20 via-brand-lime/20 to-transparent z-0 animate-pulse duration-[8000ms]" />
          )}

          {/* Animated visual blobs for glass theme to show off transparency */}
          {theme === "glass" && (
            <>
              <div className="absolute w-[200px] h-[200px] rounded-full bg-brand-purple/20 blur-[50px] -top-10 -left-10 z-0 animate-pulse duration-[6000ms]" />
              <div className="absolute w-[250px] h-[250px] rounded-full bg-brand-lime/10 blur-[60px] -bottom-10 -right-10 z-0 animate-pulse duration-[8000ms]" />
            </>
          )}

          {/* Visual indicator header */}
          <div className={`text-[10px] ${theme === "glass" || theme === "gradient" || theme === "dark" ? "text-neutral-400" : "text-brand-text-secondary"} font-mono tracking-wider font-extrabold mb-4 z-10 flex items-center gap-2 select-none`}>
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            LIVE BADGE STUDIO PREVIEW
          </div>

          {/* Export Element Container */}
          <div
            ref={cardRef}
            id="export-card"
            className={`${paddingClass} flex flex-col justify-between font-sans relative select-none shrink-0 border z-10 ${themeClasses[theme]} ${aspectStyles[aspect]} ${getAccentClass("glow")} transition-all duration-300`}
          >
            {/* Top decorative branding */}
            <div className={`flex justify-between items-center ${is169 ? "mb-1.5" : "mb-4"} text-[9px] font-mono tracking-wider opacity-60 font-bold`}>
              <span>GITPULSE CARD STUDIO</span>
              <span className={getAccentClass("text")}>GITPULSE.IO</span>
            </div>

            {/* Profile contents */}
            <div className={`flex ${is169 ? "gap-3" : "gap-4"} items-center`}>
              {showAvatar && (
                <img
                  src={profile.avatarUrl}
                  alt={profile.username}
                  referrerPolicy="no-referrer"
                  className={`${avatarSizeClass} rounded-full border-2 ${
                    isDarkText ? "border-brand-border/40" : "border-neutral-800/40"
                  } ${accentColor === "lime" ? "border-brand-lime/50" : getAccentClass("border")}`}
                />
              )}
              <div className="flex-1 min-w-0">
                <h4 className={`font-extrabold ${nameTextClass} leading-tight tracking-tight truncate`}>{profile.name || profile.username}</h4>
                <p className={`opacity-70 font-mono font-bold ${is169 ? "text-[10px]" : "text-[9px] md:text-xs"}`}>@{profile.username}</p>
                <div className={`flex flex-wrap gap-1.5 items-center ${is169 ? "mt-0.5" : "mt-1"}`}>
                  {showBadge && (
                    <span className={`inline-block ${rankBadgeTextClass} font-black font-mono opacity-95 bg-brand-lime text-brand-charcoal border border-brand-charcoal rounded px-1.5 py-0.5 shadow-xs uppercase`}>
                      {profile.developerLevel}
                    </span>
                  )}
                  {customBadge && (
                    <span className={getAccentClass("badge")}>
                      {customBadge}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Middle body: Layout choices */}
            
            {/* 1. Standard Layout */}
            {layoutStyle === "standard" && (
              <div className={`grid grid-cols-2 ${is169 ? "gap-x-4 gap-y-1.5" : "gap-4"} ${dividerMarginClass} border-t border-b opacity-90 border-current/10`}>
                <div className={`space-y-2.5 font-mono ${statTextClass}`}>
                  <div className="flex items-center gap-1.5">
                    <Star className={`${is169 ? "w-3 h-3" : "w-3.5 h-3.5"} text-yellow-500 shrink-0`} />
                    <span>Stars: <b>{profile.totalStars.toLocaleString()}</b></span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Users className={`${is169 ? "w-3 h-3" : "w-3.5 h-3.5"} text-brand-purple shrink-0`} />
                    <span>Followers: <b>{profile.followers.toLocaleString()}</b></span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <FolderGit2 className={`${is169 ? "w-3 h-3" : "w-3.5 h-3.5"} text-brand-text-secondary shrink-0`} />
                    <span>Repos: <b>{profile.publicRepos}</b></span>
                  </div>
                </div>

                <div className={`space-y-2.5 font-mono ${statTextClass}`}>
                  <div className="flex items-center gap-1.5">
                    <Zap className={`${is169 ? "w-3 h-3" : "w-3.5 h-3.5"} ${getAccentClass("text")} shrink-0 fill-current`} />
                    <span>GitScore: <b className={getAccentClass("text")}>{profile.gitScore.toLocaleString()}</b></span>
                  </div>
                  {profile.topLanguages.length > 0 && (
                    <div className="flex items-center gap-1.5">
                      <Code2 className={`${is169 ? "w-3 h-3" : "w-3.5 h-3.5"} text-indigo-400 shrink-0`} />
                      <span>Language: <b>{profile.topLanguages[0].name}</b></span>
                    </div>
                  )}
                  {showStreak && (
                    <div className="flex items-center gap-1.5">
                      <Share2 className={`${is169 ? "w-3 h-3" : "w-3.5 h-3.5"} text-emerald-400 shrink-0`} />
                      <span>Streak: <b>{profile.contributionStreak} Days</b></span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 2. Minimal Layout */}
            {layoutStyle === "minimal" && (
              <div className={`${minLayoutMarginClass} border-t border-b border-current/10`}>
                <div className={`flex flex-wrap items-center ${is169 ? "gap-x-3 gap-y-1.5 text-[8.5px]" : "gap-x-4 gap-y-2 text-[10px]"} font-mono opacity-90`}>
                  <span className="flex items-center gap-1">
                    <Zap className={`${is169 ? "w-2.5 h-2.5" : "w-3 h-3"} ${getAccentClass("text")} fill-current`} />
                    {profile.gitScore.toLocaleString()} GS
                  </span>
                  <span className={`${is169 ? "w-1 h-1" : "w-1.5 h-1.5"} rounded-full bg-current/25`} />
                  <span className="flex items-center gap-1">
                    <Star className={`${is169 ? "w-2.5 h-2.5" : "w-3 h-3"} text-yellow-500`} />
                    {profile.totalStars.toLocaleString()} Stars
                  </span>
                  <span className={`${is169 ? "w-1 h-1" : "w-1.5 h-1.5"} rounded-full bg-current/25`} />
                  <span className="flex items-center gap-1">
                    <Users className={`${is169 ? "w-2.5 h-2.5" : "w-3 h-3"} text-indigo-400`} />
                    {profile.followers.toLocaleString()} Followers
                  </span>
                  {showStreak && (
                    <>
                      <span className={`${is169 ? "w-1 h-1" : "w-1.5 h-1.5"} rounded-full bg-current/25`} />
                      <span className="flex items-center gap-1">
                        <Share2 className={`${is169 ? "w-2.5 h-2.5" : "w-3 h-3"} text-emerald-400`} />
                        {profile.contributionStreak}D Streak
                      </span>
                    </>
                  )}
                </div>
                {profile.topLanguages.length > 0 && (
                  <div className={`${is169 ? "text-[8.5px] pt-0.5" : "text-[10px] pt-0.5"} font-mono opacity-80 flex items-center gap-1.5`}>
                    <Code2 className={`${is169 ? "w-2.5 h-2.5" : "w-3 h-3"} text-brand-purple`} />
                    Primary Stack: <b className={getAccentClass("text")}>{profile.topLanguages.map(l => l.name).slice(0, 3).join(", ")}</b>
                  </div>
                )}
              </div>
            )}

            {/* 3. Bento Dashboard Layout */}
            {layoutStyle === "bento" && (
              <div className={`grid grid-cols-3 ${bentoMarginClass}`}>
                <div className={`col-span-2 ${bentoCellPaddingClass} rounded-xl border flex flex-col justify-between ${bentoCellClass}`}>
                  <span className={`${is169 ? "text-[6px]" : "text-[7.5px]"} font-mono uppercase tracking-widest text-neutral-400 font-bold`}>GITSCORE ENGINE</span>
                  <span className={`${is169 ? "text-[10px] md:text-sm my-0.5" : "text-xs md:text-base my-1"} font-black font-mono leading-none ${getAccentClass("text")}`}>{profile.gitScore.toLocaleString()}</span>
                  <span className={`${is169 ? "text-[6.5px]" : "text-[8px]"} font-mono text-neutral-400 truncate`}>Tier: {profile.developerLevel}</span>
                </div>

                <div className={`${bentoCellPaddingClass} rounded-xl border flex flex-col justify-between ${bentoCellClass}`}>
                  <span className={`${is169 ? "text-[6px]" : "text-[7.5px]"} font-mono uppercase tracking-widest text-neutral-400 font-bold`}>STREAK</span>
                  <span className={`${is169 ? "text-[9px] md:text-xs my-0.5" : "text-[10px] md:text-sm my-1"} font-black font-mono leading-none text-emerald-400`}>{profile.contributionStreak}D</span>
                  <span className={`${is169 ? "text-[6px]" : "text-[7.5px]"} font-mono text-neutral-400`}>Continuous</span>
                </div>

                <div className={`${bentoCellSmallPaddingClass} rounded-xl border flex flex-col justify-between ${bentoCellClass}`}>
                  <span className={`${is169 ? "text-[6px]" : "text-[7.5px]"} font-mono uppercase tracking-widest text-neutral-400 font-bold`}>STARS</span>
                  <span className={`${is169 ? "text-[10px] my-0.5" : "text-[9px] md:text-xs my-1"} font-black font-mono leading-none text-yellow-500`}>{profile.totalStars}</span>
                  <span className={`${is169 ? "text-[6px]" : "text-[7px]"} font-mono text-neutral-400`}>Stars</span>
                </div>

                <div className={`${bentoCellSmallPaddingClass} rounded-xl border flex flex-col justify-between ${bentoCellClass}`}>
                  <span className={`${is169 ? "text-[6px]" : "text-[7.5px]"} font-mono uppercase tracking-widest text-neutral-400 font-bold`}>FOLLOWERS</span>
                  <span className={`${is169 ? "text-[10px] my-0.5" : "text-[9px] md:text-xs my-1"} font-black font-mono leading-none text-indigo-400`}>{profile.followers}</span>
                  <span className={`${is169 ? "text-[6px]" : "text-[7px]"} font-mono text-neutral-400`}>Followers</span>
                </div>

                <div className={`${bentoCellSmallPaddingClass} rounded-xl border flex flex-col justify-between ${bentoCellClass}`}>
                  <span className={`${is169 ? "text-[6px]" : "text-[7.5px]"} font-mono uppercase tracking-widest text-neutral-400 font-bold`}>STACK</span>
                  <span className={`${is169 ? "text-[10px] my-0.5" : "text-[9px] md:text-xs my-1"} font-black font-sans leading-none truncate`}>{profile.topLanguages?.[0]?.name || "None"}</span>
                  <span className={`${is169 ? "text-[6px]" : "text-[7px]"} font-mono text-neutral-400`}>Tech</span>
                </div>
              </div>
            )}

            {/* Custom motto block if input */}
            {customNote && (
              <div className={`${customNoteMarginClass} font-mono italic opacity-90 leading-relaxed text-center bg-current/5 rounded-lg border-l-2 border-brand-purple max-w-full line-clamp-2 text-wrap break-words whitespace-normal`}>
                "{customNote}"
              </div>
            )}

            {/* Bottom row: QR Code deep-link */}
            <div className={`flex justify-between items-end ${is169 ? "mt-1" : "mt-2"}`}>
              <div className={is169 ? "space-y-0.5" : "space-y-1"}>
                <p className={`${bottomTextClass} font-mono opacity-50 font-bold`}>SCAN TO VIEW DASHBOARD</p>
                <p className={`${bottomHandleClass} font-bold tracking-tight`}>
                  {socialHandle ? socialHandle : `gitpulse.io/dev/${profile.username}`}
                </p>
              </div>

              {/* QR Container (using react-qr-code) */}
              {showQR && (
                <div className={`${is169 ? "p-0.5" : "p-1"} bg-white rounded-lg shrink-0 flex items-center justify-center shadow-xs border border-brand-border`}>
                  <QRCode
                    value={shareUrl}
                    size={qrSize}
                    level="M"
                    fgColor="#232326"
                    bgColor="#ffffff"
                  />
                </div>
              )}
            </div>

          </div>

          {/* Social Preview Helper Cards */}
          <div className="mt-6 text-[10px] text-neutral-400 font-mono text-center flex items-center gap-4 bg-white/5 border border-brand-border px-4 py-2.5 rounded-2xl max-w-sm">
            <Sparkles className="w-4 h-4 text-brand-purple shrink-0 animate-spin duration-[4000ms]" />
            <span>Card automatically optimizes contrast and sharpness on download. Built-in scan codes auto-link back to your dynamic GitPulse dashboard!</span>
          </div>

        </div>

      </div>

    </div>
  );
})
