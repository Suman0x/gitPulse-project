import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Search, Zap, Code2, Trophy, BarChart3, Users, Download, 
  ArrowLeft, Sliders, RefreshCw, Star, Flame, Eye, Sparkles, 
  ArrowRight, ShieldCheck, MessageSquare, Play, HelpCircle,
  GitBranch, Award, Terminal, CheckCircle2, Github, Linkedin,
  Twitter, Mail, ExternalLink, Coffee
} from "lucide-react";

interface HeroProps {
  onSearch: (username: string) => void;
  recentSearches: string[];
  isLoading: boolean;
  onTabChange: (tabId: "dashboard" | "analytics" | "repos" | "achievements" | "leaderboard" | "compare" | "export" | "developer") => void;
}

export default React.memo(function Hero({ onSearch, recentSearches, isLoading, onTabChange }: HeroProps) {
  const [username, setUsername] = useState("");
  const [activeStep, setActiveStep] = useState(0);
  const [error, setError] = useState("");
  const [placeholderText, setPlaceholderText] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const demoUsernames = ["octocat", "torvalds", "yyx990803", "gaearon", "tj"];

  // States for Sandbox Interactive Cards
  const [card2Interactive, setCard2Interactive] = useState(false);
  const [card3Interactive, setCard3Interactive] = useState(false);
  const [card4Interactive, setCard4Interactive] = useState(false);
  const [card5Interactive, setCard5Interactive] = useState(false);

  // Feature 2 Sliders (GitScore Estimator)
  const [estStars, setEstStars] = useState(45);
  const [estFollowers, setEstFollowers] = useState(28);
  const [estRepos, setEstRepos] = useState(15);
  const [estCommits, setEstCommits] = useState(340);
  const [estPrs, setEstPrs] = useState(24);

  // Feature 3 States (Social Cards Customizer)
  const [cardTheme, setCardTheme] = useState<"emerald" | "purple" | "cyber" | "slate">("purple");
  const [exporting, setExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);

  // --- NEW ADVANCED INTERACTIVE STATES ---
  const [isLevelUpSimulated, setIsLevelUpSimulated] = useState(false);
  const [levelUpMessage, setLevelUpMessage] = useState("");

  const [customUsername, setCustomUsername] = useState("octocat");
  const [customTitle, setCustomTitle] = useState("Vanguard Committer");
  const [pixelGrid, setPixelGrid] = useState<number[]>(() => 
    Array.from({ length: 105 }, (_, i) => {
      // Create a nice default visual pattern on load
      const row = i % 7;
      const col = Math.floor(i / 7);
      if ((row + col) % 3 === 0 && col < 12) return Math.floor(Math.random() * 4) + 1;
      return 0;
    })
  );

  const [fighterA, setFighterA] = useState("torvalds");
  const [fighterB, setFighterB] = useState("octocat");
  const [hpA, setHpA] = useState(100);
  const [hpB, setHpB] = useState(100);
  const [battleLogs, setBattleLogs] = useState<string[]>([]);
  const [battleState, setBattleState] = useState<"idle" | "fighting" | "finished">("idle");
  const [battleWinner, setBattleWinner] = useState<string | null>(null);
  const [battleTurn, setBattleTurn] = useState(0);

  const [coachTone, setCoachTone] = useState<"savage" | "mentor" | "vc" | "hacker">("savage");

  // Feature 5 States (AI Recruiter Personality)
  const [selectedArchetype, setSelectedArchetype] = useState<string | null>(null);

  // --- APPLICATION GUIDE INTERACTIVE STATES ---
  const [guideSearchInput, setGuideSearchInput] = useState("");
  const [guideSearchLoading, setGuideSearchLoading] = useState(false);
  const [guideSearchResult, setGuideSearchResult] = useState({
    username: "torvalds",
    stars: "190K",
    followers: "110K",
    repos: "48"
  });

  const [guideHpA, setGuideHpA] = useState(85);
  const [guideHpB, setGuideHpB] = useState(40);
  const [guideDuelLogs, setGuideDuelLogs] = useState<Array<{ text: string; type: "atk" | "heal" | "sys" }>>([
    { text: "💥 @torvalds force-pushed broken git rebase history! (-32 HP)", type: "atk" },
    { text: "☕ @octocat chugged a triple-shot espresso! (+16 HP)", type: "heal" }
  ]);

  const handleGuideSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guideSearchInput.trim()) return;
    
    setGuideSearchLoading(true);
    
    setTimeout(() => {
      const lower = guideSearchInput.toLowerCase().trim();
      const hash = lower.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
      const starsVal = ((hash % 80) + 5).toFixed(1) + "K";
      const followersVal = ((hash % 120) + 10).toFixed(0) + "K";
      const reposVal = ((hash % 90) + 12).toString();
      
      setGuideSearchResult({
        username: lower,
        stars: starsVal,
        followers: followersVal,
        repos: reposVal
      });
      setGuideSearchLoading(false);
    }, 1200);
  };

  const handleGuideDuelAction = (action: "attack" | "heal") => {
    if (guideHpA <= 0 || guideHpB <= 0) {
      setGuideHpA(85);
      setGuideHpB(40);
      setGuideDuelLogs([
        { text: "🔄 Arena reloaded. Contenders are back in top form!", type: "sys" }
      ]);
      return;
    }

    if (action === "attack") {
      const dmg = Math.floor(Math.random() * 15) + 15; // 15-30 dmg
      const newHpA = Math.max(0, guideHpA - dmg);
      setGuideHpA(newHpA);
      
      const newLogs: Array<{ text: string; type: "atk" | "heal" | "sys" }> = [
        { text: `⚔️ @octocat merged a pristine branch into main! (-${dmg} HP to @torvalds)`, type: "atk" }
      ];

      if (newHpA > 0) {
        const counterDmg = Math.floor(Math.random() * 12) + 10;
        const newHpB = Math.max(0, guideHpB - counterDmg);
        setTimeout(() => {
          setGuideHpB(newHpB);
          setGuideDuelLogs((prev) => [
            ...prev,
            { text: `💥 @torvalds force-pushed a massive rebase! (-${counterDmg} HP to @octocat)`, type: "atk" as const }
          ]);
        }, 600);
      } else {
        newLogs.push({ text: "🏆 @octocat won the developer duel!", type: "sys" as const });
      }

      setGuideDuelLogs((prev) => [...prev.slice(-2), ...newLogs]);
    } else if (action === "heal") {
      const healAmt = Math.floor(Math.random() * 10) + 15;
      const newHpB = Math.min(100, guideHpB + healAmt);
      setGuideHpB(newHpB);

      const newLogs: Array<{ text: string; type: "atk" | "heal" | "sys" }> = [
        { text: `☕ @octocat drank a triple-shot espresso! (+${healAmt} HP)`, type: "heal" }
      ];

      const counterDmg = Math.floor(Math.random() * 12) + 10;
      const finalHpB = Math.max(0, newHpB - counterDmg);
      setTimeout(() => {
        setGuideHpB(finalHpB);
        setGuideDuelLogs((prev) => [
          ...prev,
          { text: `💥 @torvalds discovered a deprecated dependency! (-${counterDmg} HP to @octocat)`, type: "atk" as const }
        ]);
      }, 600);

      setGuideDuelLogs((prev) => [...prev.slice(-2), ...newLogs]);
    }
  };

  // Typing animation for search input placeholder
  useEffect(() => {
    let currentWordIndex = 0;
    let currentCharIndex = 0;
    let isDeleting = false;
    let typingTimer: NodeJS.Timeout;

    const tick = () => {
      const currentWord = demoUsernames[currentWordIndex];
      if (isDeleting) {
        setPlaceholderText(currentWord.substring(0, currentCharIndex - 1));
        currentCharIndex--;
      } else {
        setPlaceholderText(currentWord.substring(0, currentCharIndex + 1));
        currentCharIndex++;
      }

      let speed = isDeleting ? 30 : 100;

      if (!isDeleting && currentCharIndex === currentWord.length) {
        speed = 1800; // Hold full word
        isDeleting = true;
      } else if (isDeleting && currentCharIndex === 0) {
        isDeleting = false;
        currentWordIndex = (currentWordIndex + 1) % demoUsernames.length;
        speed = 400; // Pause before typing next word
      }

      typingTimer = setTimeout(tick, speed);
    };

    typingTimer = setTimeout(tick, 400);
    return () => clearTimeout(typingTimer);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUsername = username.trim();
    if (!cleanUsername) {
      setError("Please enter a valid GitHub username");
      return;
    }
    setError("");
    onSearch(cleanUsername);
  };

  const handleQuickDemoSearch = (demoName: string) => {
    setUsername(demoName);
    setError("");
    onSearch(demoName);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // GitScore calculation based on backend formula:
  // followers * 3 + totalStars * 5 + publicRepos * 2 + totalCommits * 2 + totalPRs * 4
  const calculatedScore = (estFollowers * 3) + (estStars * 5) + (estRepos * 2) + (estCommits * 2) + (estPrs * 4);

  const getEstDevLevel = (score: number) => {
    if (score < 150) return { title: "Code Apprentice", color: "text-neutral-500 bg-neutral-100/80 border-neutral-200/50" };
    if (score < 500) return { title: "Script Vanguard", color: "text-emerald-700 bg-emerald-50/80 border-emerald-200/50" };
    if (score < 1500) return { title: "TypeScript Architect", color: "text-indigo-600 bg-indigo-50/80 border-indigo-200/50" };
    if (score < 5000) return { title: "Full-Stack Commander", color: "text-purple-600 bg-purple-50/80 border-purple-200/50" };
    return { title: "Legendary Open-Sourcerer", color: "text-amber-600 bg-amber-50/80 border-amber-200/50" };
  };

  const currentRank = getEstDevLevel(calculatedScore);

  const handlePreviewExport = () => {
    setExporting(true);
    setExportSuccess(false);
    setTimeout(() => {
      setExporting(false);
      setExportSuccess(true);
      setTimeout(() => setExportSuccess(false), 2500);
    }, 1200);
  };

  // --- NEW ADVANCED INTERACTIVE GAME LOOPS & UTILITIES ---
  
  // Playable RPG Duel Simulator Game Loop
  useEffect(() => {
    if (battleState !== "fighting") return;

    let localHpA = hpA;
    let localHpB = hpB;
    let turn = 0;
    const combatMoves = [
      { name: "Force Push", damage: 15, msg: "pushed buggy code directly to production without testing!" },
      { name: "Merge Conflict", damage: 22, msg: "triggered a massive 15-file conflict on main branch!" },
      { name: "Rebase Disaster", damage: 32, msg: "accidentally force-pushed a broken git rebase history!" },
      { name: "Keyboard Smash", damage: 12, msg: "mashed mechanical keyboard frantically to fix production bug!" },
      { name: "StackOverflow Paste", damage: 18, msg: "copied raw deprecated code from an 11-year-old forum thread!" },
      { name: "Coffee Potion", damage: -16, msg: "chugged a triple-shot espresso and restored 16 HP!" },
      { name: "Delete node_modules", damage: 38, msg: "deleted node_modules and bricked the entire project compilation!" },
      { name: "Savage Roast", damage: 25, msg: "scathingly critiqued the opponent's spaghetti code!" }
    ];

    const battleInterval = setInterval(() => {
      // Choose attacker and defender based on turns
      const isTurnA = turn % 2 === 0;
      const attacker = isTurnA ? fighterA : fighterB;
      const defender = isTurnA ? fighterB : fighterA;

      // Select random move
      const move = combatMoves[Math.floor(Math.random() * combatMoves.length)];
      
      let logMsg = "";
      if (move.damage < 0) {
        // Healing move
        const healAmt = Math.abs(move.damage);
        if (isTurnA) {
          localHpA = Math.min(100, localHpA + healAmt);
          setHpA(localHpA);
        } else {
          localHpB = Math.min(100, localHpB + healAmt);
          setHpB(localHpB);
        }
        logMsg = `☕ @${attacker} ${move.msg} (+${healAmt} HP)`;
      } else {
        // Damage move
        if (isTurnA) {
          localHpB = Math.max(0, localHpB - move.damage);
          setHpB(localHpB);
        } else {
          localHpA = Math.max(0, localHpA - move.damage);
          setHpA(localHpA);
        }
        logMsg = `💥 @${attacker} ${move.msg} Dealing ${move.damage} DMG to @${defender}!`;
      }

      setBattleLogs((prev) => [logMsg, ...prev].slice(0, 4));

      if (localHpA <= 0 || localHpB <= 0) {
        clearInterval(battleInterval);
        const winner = localHpA > 0 ? fighterA : fighterB;
        setBattleWinner(winner);
        setBattleLogs((prev) => [`👑 @${winner} has emerged victorious from the Duel! 👑`, ...prev]);
        setBattleState("finished");
      }

      turn++;
      setBattleTurn(turn);
    }, 1200);

    return () => clearInterval(battleInterval);
  }, [battleState, fighterA, fighterB]);

  const handleStartBattle = () => {
    setHpA(100);
    setHpB(100);
    setBattleWinner(null);
    setBattleTurn(0);
    setBattleLogs([`🚀 Battle initiated: @${fighterA} vs @${fighterB}! Let's fight.`]);
    setBattleState("fighting");
  };

  const getCoachResponse = (archetypeId: string, toneId: string) => {
    const verdicts: Record<string, Record<string, string>> = {
      rust: {
        savage: "👹 ROAST: Your crab legs are looking fragile! You spent 6 hours fighting the borrow checker just to print 'Hello World' with a 3% performance boost. No wonder your commits are so sparse, you're too scared of compiler warnings! Try writing actual software instead of typing macro definitions.",
        mentor: "🧙‍♂️ ZEN: Breathe. The compiler is your guide, not your enemy. Though your development speed is slow, your architecture is solid and memory-safe. Keep studying lifetime annotations and seek peaceful compilation.",
        vc: "🚀 VC: Love the speed, love the crab branding. We can pivot this type-safety into a Web3 multi-chain AI infrastructure. Let's raise a $5M seed round, rename the repos to 'HyperScalar-L3' and ship it!",
        hacker: "💻 CYBER: Crab shell verified. Zero memory leaks detected. Stack allocation is optimized. The target is bulletproof. Proceed to inject raw macros and bypass safety checks where speed is ultimate."
      },
      react: {
        savage: "👹 ROAST: A standard button trigger has 12 nested state hooks, 4 Redux stores, and crashes on mobile! Your component folder has more files than GitHub's actual servers. Try writing raw HTML before you load 8GB of node_modules again.",
        mentor: "🧙‍♂️ ZEN: Do not overcomplicate state. Let your components render naturally. Your UI layouts are visual, but remember that clean architecture is simpler than any trending Twitter framework.",
        vc: "🚀 VC: Beautiful UI! Extremely scalable web templates. We'll bundle this as a 'No-Code AI App Builder' platform. Let's market to enterprise partners, add a premium tier, and target a series A in Q4.",
        hacker: "💻 CYBER: Atomic elements parsed. DOM manipulation intercepted. Virtual DOM overhead is heavy but functional. Injecting state hydration script. Clean CSS layout detected."
      },
      ts: {
        savage: "👹 ROAST: You have written a 500-line utility type with conditional type assertions, template literal types, and custom guards just to parse an integer. Your code is a compiler workout. Go touch grass, your types won't pay your rent.",
        mentor: "🧙‍♂️ ZEN: Type safety is a shield, not a cage. Your precision is remarkable, but sometimes any is the path of least resistance. Let flow guide you, not endless compilation checks.",
        vc: "🚀 VC: This type-safe architecture is a major defense moat. We can license this core SDK to enterprise financial systems. Excellent product hygiene. Let's schedule a deep dive next Monday.",
        hacker: "💻 CYBER: Strongly typed target verified. Type assertion bypassed. Strict null checks are active. The code compiles to pristine JS. Injecting secure payload into interface. Status: Secure."
      },
      starter: {
        savage: "👹 ROAST: Your streak grid is whiter than fresh snow! Five commits in two months, and three of them were 'fix typo'. Let's do some actual work instead of star-gazing other developers' repositories!",
        mentor: "🧙‍♂️ ZEN: Every giant oak tree was once a tiny seed. Do not be discouraged by small streaks. Commit one line a day, study standard data structures, and trust your personal evolution.",
        vc: "🚀 VC: Exceptional raw potential and high capital efficiency! High upside growth curve. Let's put you on an elite dev-acceleration roadmap, pair you with a senior architect, and scale your productivity.",
        hacker: "💻 CYBER: New socket connected. Contribution rate is accelerating. Kernel level is basic but stable. Installing updates. Momentum is high. Keep pushing frames."
      }
    };
    return verdicts[archetypeId]?.[toneId] || "Select an archetype and personality tone to view the customized coach feedback.";
  };

  const archetypes = [
    {
      id: "rust",
      label: "Rust Crab Lord",
      emoji: "🦀",
      verdict: "Ah, a Rust devotee! Your borrow checker battle scars are a literal badge of honor. You probably rewrite everything in Rust 'for the speed'. 10/10 type safety, but let's make sure those repos compile before you send that elite startup resume!"
    },
    {
      id: "react",
      label: "React Guru",
      emoji: "⚛️",
      verdict: "A classic React enthusiast! Your favorite state manager is whatever is trending on tech Twitter this week. Your component hierarchies are perfectly atomic, but let's audit those node_modules next!"
    },
    {
      id: "ts",
      label: "TS Architect",
      emoji: "🛠️",
      verdict: "Types on types on types! Your codebase is so bulletproof even TS itself is scared of you. That's a super-power. Now let's ship some actual products instead of writing 400-line types for simple weather APIs!"
    },
    {
      id: "starter",
      label: "Humble Starter",
      emoji: "🌱",
      verdict: "Awesome momentum! Every principal engineer started exactly where you are today. Focus on committing daily, learning standard algorithms, and building fun side projects. You've got serious speed!"
    }
  ];

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center bg-brand-bg text-brand-text-primary overflow-hidden px-4 py-10 md:py-20">
      
      {/* 1. Dynamic Moving Ambient Background Blobs (Premium Glow) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <motion.div
          animate={{
            x: [0, 60, -40, 0],
            y: [0, -40, 30, 0],
            scale: [1, 1.2, 0.85, 1],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute -top-[15%] -right-[10%] w-[600px] h-[600px] rounded-full bg-brand-purple/15 blur-[130px]"
        />
        <motion.div
          animate={{
            x: [0, -50, 40, 0],
            y: [0, 50, -30, 0],
            scale: [1, 0.9, 1.15, 1],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute -bottom-[20%] -left-[10%] w-[600px] h-[600px] rounded-full bg-brand-lime/15 blur-[130px]"
        />
        {/* Subtle center mesh overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_transparent_40%,_var(--color-brand-bg)_90%)]" />
      </div>

      {/* Decorative Fine Grid overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(18,18,18,0.015)_1px,_transparent_1px),_linear-gradient(90deg,_rgba(18,18,18,0.015)_1px,_transparent_1px)] bg-[size:40px_40px] opacity-70 z-0 pointer-events-none" />

      <div className="w-full max-w-5xl z-10 flex flex-col items-center pt-4">
        
        {/* Animated Brand Logo Badge */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, type: "spring", stiffness: 100 }}
          className="flex items-center gap-2 mb-6 bg-white/80 backdrop-blur-md border border-brand-charcoal/10 shadow-sm px-4 py-1.5 rounded-full"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-purple opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-purple"></span>
          </span>
          <span className="text-[10px] font-mono tracking-widest text-brand-charcoal font-black uppercase flex items-center gap-1">
            <Terminal className="w-3.5 h-3.5 text-brand-purple" />
            GitPulse Engine v2.0
          </span>
        </motion.div>

        {/* Hero Copy with Premium typography */}
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="text-3xl sm:text-5xl md:text-7xl font-black tracking-tight text-center max-w-4xl leading-[1.08] mb-6 text-brand-charcoal font-sans px-2"
        >
          Turn Every GitHub Profile into a <span className="relative inline-block text-brand-charcoal px-3 py-1 bg-brand-purple rounded-2xl md:rounded-[20px] shadow-sm transform -rotate-1">Beautiful Dashboard</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-brand-text-secondary text-xs sm:text-sm md:text-base text-center max-w-2xl mb-8 md:mb-12 font-sans font-medium leading-relaxed px-4"
        >
          Elevated developer intelligence, contribution maps, computed GitScores, achievements milestones, and gorgeous export cards.
        </motion.p>

        {/* Search Console with high-end glassmorphism & premium details */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="w-full max-w-2xl mb-10 md:mb-20 px-1"
        >
          <form onSubmit={handleSubmit} className="relative">
            <div 
              className={`relative flex items-center bg-white/70 backdrop-blur-xl border-2 rounded-2xl md:rounded-[24px] p-1.5 md:p-2.5 transition-all duration-300 shadow-lg ${
                isSearchFocused 
                  ? "border-brand-charcoal ring-4 ring-brand-purple/20 scale-[1.01]" 
                  : "border-brand-charcoal/20 hover:border-brand-charcoal/40"
              }`}
            >
              <Search className={`w-5 h-5 ml-2.5 md:w-6 md:h-6 md:ml-4 pointer-events-none transition-colors duration-200 ${isSearchFocused ? "text-brand-charcoal" : "text-brand-text-secondary"}`} />
              <input
                type="text"
                value={username}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setIsSearchFocused(false)}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setError("");
                }}
                disabled={isLoading}
                placeholder={`Search username, e.g. ${placeholderText}`}
                className="w-full bg-transparent border-0 text-brand-text-primary placeholder-brand-text-secondary/30 px-1.5 py-1.5 md:px-4 md:py-4 focus:ring-0 focus:outline-none text-sm md:text-base lg:text-lg font-bold min-w-0"
              />
              <button
                type="submit"
                disabled={isLoading}
                className="bg-brand-charcoal hover:bg-neutral-800 text-white hover:text-brand-lime px-3 py-2 md:px-8 md:py-4 rounded-xl md:rounded-2xl font-black flex items-center gap-1.5 md:gap-2 transition duration-200 disabled:opacity-50 cursor-pointer text-xs md:text-base shadow-md hover:shadow-lg active:scale-95 shrink-0"
              >
                {isLoading ? (
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Pulse</span>
                    <Zap className="w-4 h-4 fill-current text-brand-lime" />
                  </>
                )}
              </button>
            </div>
          </form>

          {error && (
            <motion.p 
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-red-600 text-[10px] md:text-sm mt-3 ml-4 font-bold flex items-center gap-1"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-red-600" />
              {error}
            </motion.p>
          )}

          {/* Recent Searches / Popular Suggestions */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="flex flex-wrap gap-2 items-center justify-center mt-6 text-[9px] md:text-xs"
          >
            <span className="text-brand-text-secondary font-black uppercase tracking-widest text-[9px]">Try Popular:</span>
            {["torvalds", "yyx990803", "gaearon", "tj"].map((name) => (
              <button
                key={name}
                onClick={() => handleQuickDemoSearch(name)}
                className="bg-white/80 hover:bg-brand-charcoal hover:text-brand-lime text-brand-text-primary border border-brand-charcoal/5 hover:border-brand-charcoal rounded-xl px-3 py-1.5 font-bold font-mono transition cursor-pointer shadow-2xs hover:shadow-sm"
              >
                @{name}
              </button>
            ))}
          </motion.div>
        </motion.div>

        {/* How to Use & Screenshot Showcase Guide */}
        <div id="app-guide-section" className="w-full border-t border-brand-charcoal/10 pt-20">
          <div className="text-center mb-12">
            <h2 className="font-black text-brand-text-secondary text-[10px] tracking-widest uppercase mb-3">
              Application Guide & Live Tour
            </h2>
            <p className="text-brand-charcoal font-black text-lg md:text-3xl tracking-tight max-w-lg mx-auto font-sans">
              How to Use GitPulse
            </p>
            <p className="text-[11px] md:text-sm text-brand-text-secondary max-w-md mx-auto mt-2 font-medium">
              A visual walkthrough of the platform highlights, step-by-step instructions, and high-fidelity screen simulations.
            </p>
          </div>

          {/* Interactive Steps Navigation for Mobile (Only visible on mobile viewports) */}
          <div className="block lg:hidden mb-6 px-1">
            <div className="grid grid-cols-4 gap-1.5 p-1.5 bg-neutral-100 rounded-2xl border border-brand-charcoal/5">
              {[
                { label: "Step 1", title: "Search", icon: Search },
                { label: "Step 2", title: "Metrics", icon: BarChart3 },
                { label: "Step 3", title: "Duel", icon: Trophy },
                { label: "Step 4", title: "Social", icon: Download }
              ].map((item, idx) => {
                const IconComp = item.icon;
                const isSelected = activeStep === idx;
                return (
                  <button
                    type="button"
                    key={idx}
                    onClick={() => setActiveStep(idx)}
                    className={`flex flex-col items-center justify-center py-2 md:py-3 rounded-xl transition-all duration-300 cursor-pointer ${
                      isSelected 
                        ? "bg-white text-brand-charcoal shadow-sm border border-brand-charcoal/5" 
                        : "text-neutral-400 hover:text-neutral-700 hover:bg-white/30"
                    }`}
                  >
                    <IconComp className={`w-4 h-4 mb-1 ${isSelected ? "text-brand-purple" : "text-neutral-400"}`} />
                    <span className={`text-[9px] font-mono tracking-tight font-black ${isSelected ? "text-brand-charcoal" : "text-neutral-400"}`}>
                      {item.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 md:p-6 items-start">
            
            {/* Left Column: Vertical Steps Navigation (Only visible on Desktop/lg viewports) */}
            <div className="hidden lg:block lg:col-span-5 space-y-4">
              {[
                {
                  step: 1,
                  title: "1. Search & Profile Discovery",
                  subtitle: "Enter usernames to query real-time public developer metrics",
                  icon: Search,
                  desc: "Simply paste or type any active GitHub username into the primary input bar. GitPulse queries the public developer records to calculate and establish the target profile."
                },
                {
                  step: 2,
                  title: "2. View Developer Intelligence Analytics",
                  subtitle: "Visualize contribution trends and language distributions",
                  icon: BarChart3,
                  desc: "Analyze repository language allocations, active streaks, and computed GitScores. Check achievements, commit heatmaps, and customizable recruiter-style summary dashboards."
                },
                {
                  step: 3,
                  title: "3. RPG Developer Duel Arena",
                  subtitle: "Compare profiles and initiate interactive simulated card duels",
                  icon: Trophy,
                  desc: "Benchmark scores in the global leaderboards, or enter the Duel Arena to face-off. Contenders battle dynamically with code-related status logs and neon energy bars!"
                },
                {
                  step: 4,
                  title: "4. Social Cards Export & Studio",
                  subtitle: "Customize themes and export developer portfolio highlight cards",
                  icon: Download,
                  desc: "Choose beautiful layout templates (Emerald Dusk, Cosmic Neon, Sleek Slate), tweak credentials, draw custom commit matrices on an interactive board, and download high-resolution summary cards."
                }
              ].map((item, idx) => {
                const IconComp = item.icon;
                const isSelected = activeStep === idx;
                return (
                  <motion.button
                    type="button"
                    key={idx}
                    onClick={() => setActiveStep(idx)}
                    whileHover={{ x: 4 }}
                    className={`w-full text-left p-5 rounded-2xl border transition-all duration-300 flex gap-4 cursor-pointer ${
                      isSelected 
                        ? "bg-white border-brand-charcoal shadow-md ring-1 ring-brand-charcoal/5" 
                        : "bg-white/40 border-brand-charcoal/5 hover:bg-white/80 hover:border-brand-charcoal/15"
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-xl shrink-0 flex items-center justify-center transition-colors ${
                      isSelected ? "bg-brand-charcoal text-brand-lime" : "bg-neutral-100 text-neutral-500"
                    }`}>
                      <IconComp className="w-5 h-5" />
                    </div>
                    <div className="space-y-1 overflow-hidden">
                      <h4 className={`font-black text-xs md:text-sm leading-snug font-sans ${
                        isSelected ? "text-brand-charcoal" : "text-neutral-700"
                      }`}>
                        {item.title}
                      </h4>
                      <p className="text-[10px] text-zinc-400 font-medium truncate">
                        {item.subtitle}
                      </p>
                      {isSelected && (
                        <motion.p 
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          className="text-[11px] md:text-xs text-brand-text-secondary leading-relaxed font-sans font-semibold pt-2"
                        >
                          {item.desc}
                        </motion.p>
                      )}
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {/* Right Column: High-Fidelity CSS Mockup Showcase (the "Screenshots") */}
            <div className="lg:col-span-7 bg-white/70 border border-brand-charcoal/5 backdrop-blur-md rounded-2xl md:rounded-[32px] p-4 md:p-6 shadow-xl relative overflow-hidden min-h-[360px] md:min-h-[460px] flex flex-col justify-between">
              
              {/* Header representing a browser window */}
              <div className="flex items-center justify-between border-b border-brand-charcoal/5 pb-4 mb-4">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                  <span className="text-[9px] font-mono text-neutral-400 ml-2 uppercase font-black tracking-widest">
                    SCREENSHOT_MOCKUP_STUDIO_0{activeStep + 1}
                  </span>
                </div>
                <div className="text-[9px] font-mono text-brand-purple font-black bg-brand-purple/5 border border-brand-purple/10 px-2.5 py-0.5 rounded-md">
                  {activeStep === 0 && "SEARCHING"}
                  {activeStep === 1 && "METRICS"}
                  {activeStep === 2 && "DUEL_ARENA"}
                  {activeStep === 3 && "THEME_CARD"}
                </div>
              </div>

              {/* Dynamic Screenshot Renders */}
              <div className="flex-1 flex items-center justify-center py-4">
                <AnimatePresence mode="wait">
                  {activeStep === 0 && (
                    <motion.div
                      key="step1"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -15 }}
                      className="w-full max-w-md space-y-4 text-center"
                    >
                      {/* Search Mockup (Now fully interactive!) */}
                      <form onSubmit={handleGuideSearchSubmit} className="bg-white border-2 border-brand-charcoal rounded-2xl p-2 shadow-md text-left flex items-center gap-2 relative overflow-hidden">
                        <Search className="w-5 h-5 text-zinc-400 ml-2" />
                        <input
                          type="text"
                          value={guideSearchInput}
                          onChange={(e) => setGuideSearchInput(e.target.value.replace(/[^a-zA-Z0-9_-]/g, ""))}
                          placeholder="Type username (e.g. gaearon)..."
                          className="font-bold text-sm text-zinc-800 font-mono focus:outline-none flex-1 bg-transparent py-1"
                        />
                        <button
                          type="submit"
                          disabled={guideSearchLoading}
                          className="text-[9px] font-black text-brand-lime bg-brand-charcoal hover:bg-neutral-800 px-3 py-2 rounded-xl cursor-pointer transition uppercase tracking-wider shrink-0"
                        >
                          {guideSearchLoading ? "PULSING..." : "PULSE"}
                        </button>
                      </form>

                      {/* Try suggestions inside the mockup */}
                      <div className="flex gap-1.5 justify-center items-center">
                        <span className="text-[9px] font-black text-neutral-400 uppercase tracking-widest font-mono">Try mock:</span>
                        {["gaearon", "tj", "yyx990803"].map((name) => (
                          <button
                            type="button"
                            key={name}
                            onClick={() => {
                              setGuideSearchInput(name);
                              setGuideSearchLoading(true);
                              setTimeout(() => {
                                const hash = name.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
                                setGuideSearchResult({
                                  username: name,
                                  stars: ((hash % 80) + 20).toFixed(1) + "K",
                                  followers: ((hash % 120) + 15).toFixed(0) + "K",
                                  repos: ((hash % 90) + 30).toString()
                                });
                                setGuideSearchLoading(false);
                              }, 1000);
                            }}
                            className="bg-neutral-100 hover:bg-neutral-200 text-neutral-700 border border-neutral-300/40 rounded-lg px-2 py-1 text-[9px] font-bold font-mono transition cursor-pointer"
                          >
                            @{name}
                          </button>
                        ))}
                      </div>

                      {/* Loading & Status Result Box */}
                      <div className="bg-brand-charcoal border border-neutral-800 rounded-2xl p-4 text-white text-left space-y-3 shadow-lg relative overflow-hidden transition-all duration-300">
                        <div className="absolute top-0 left-0 bottom-0 w-1 bg-brand-lime" />
                        
                        {guideSearchLoading ? (
                          <div className="py-6 flex flex-col items-center justify-center space-y-3">
                            <div className="w-8 h-8 border-3 border-brand-lime/30 border-t-brand-lime rounded-full animate-spin" />
                            <div className="text-center">
                              <span className="text-[9px] font-mono font-black text-brand-lime uppercase tracking-widest block">GETTING LIVE DATASET</span>
                              <p className="text-[9px] text-zinc-400 font-mono mt-1">API: api.github.com/users/{guideSearchInput.toLowerCase()}</p>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-brand-lime animate-pulse" />
                                <span className="text-[9px] font-mono font-black text-brand-lime uppercase tracking-widest">REAL-TIME DATASET FOUND</span>
                              </div>
                              <span className="text-[8px] font-mono text-zinc-400">RESOLVED SUCCESSFULLY</span>
                            </div>

                            <p className="text-[11px] text-white font-bold font-mono flex items-center gap-1.5 bg-white/5 px-2.5 py-1.5 rounded-lg">
                              <span className="text-brand-lime">@</span>{guideSearchResult.username}
                            </p>

                            <div className="grid grid-cols-3 gap-2 pt-1">
                              <div className="bg-white/5 border border-white/10 rounded-lg p-2 text-center">
                                <div className="text-[8px] text-zinc-500 font-bold uppercase">Stars</div>
                                <div className="text-xs font-mono font-black text-brand-lime">{guideSearchResult.stars}</div>
                              </div>
                              <div className="bg-white/5 border border-white/10 rounded-lg p-2 text-center">
                                <div className="text-[8px] text-zinc-500 font-bold uppercase">Followers</div>
                                <div className="text-xs font-mono font-black text-brand-lime">{guideSearchResult.followers}</div>
                              </div>
                              <div className="bg-white/5 border border-white/10 rounded-lg p-2 text-center">
                                <div className="text-[8px] text-zinc-500 font-bold uppercase">Repos</div>
                                <div className="text-xs font-mono font-black text-brand-lime">{guideSearchResult.repos}</div>
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                    </motion.div>
                  )}

                  {activeStep === 1 && (
                    <motion.div
                      key="step2"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -15 }}
                      className="w-full max-w-lg space-y-4"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        
                        {/* Language Distribution Mock */}
                        <div className="bg-neutral-50/70 border border-brand-charcoal/5 p-4 rounded-2xl space-y-3">
                          <span className="text-[8px] text-zinc-400 font-mono font-black tracking-widest uppercase block border-b border-brand-charcoal/5 pb-1">
                            📊 LANGUAGE MATRIX
                          </span>
                          <div className="space-y-2">
                            <div>
                              <div className="flex justify-between text-[9px] font-black text-neutral-600 mb-1">
                                <span>TypeScript</span>
                                <span>74%</span>
                              </div>
                              <div className="w-full bg-neutral-200 h-1.5 rounded-full overflow-hidden">
                                <div className="h-full bg-brand-purple w-[74%]" />
                              </div>
                            </div>
                            <div>
                              <div className="flex justify-between text-[9px] font-black text-neutral-600 mb-1">
                                <span>Rust</span>
                                <span>18%</span>
                              </div>
                              <div className="w-full bg-neutral-200 h-1.5 rounded-full overflow-hidden">
                                <div className="h-full bg-emerald-500 w-[18%]" />
                              </div>
                            </div>
                            <div>
                              <div className="flex justify-between text-[9px] font-black text-neutral-600 mb-1">
                                <span>Go</span>
                                <span>8%</span>
                              </div>
                              <div className="w-full bg-neutral-200 h-1.5 rounded-full overflow-hidden">
                                <div className="h-full bg-brand-charcoal w-[8%]" />
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* GitScore Rating Mock */}
                        <div className="bg-brand-charcoal border border-neutral-800 text-white p-4 rounded-2xl flex flex-col justify-between shadow-lg relative overflow-hidden">
                          <div className="absolute -bottom-6 -right-6 w-14 h-14 bg-brand-purple/20 rounded-full blur-xl animate-pulse" />
                          <div>
                            <span className="text-[8px] text-brand-lime font-mono font-black tracking-widest uppercase block mb-1">
                              💎 COMPILED GITSCORE
                            </span>
                            <div className="text-2xl font-black font-mono text-brand-lime">
                              6,280 <span className="text-[10px] text-zinc-400 font-normal font-sans">XP</span>
                            </div>
                          </div>
                          
                          <div className="mt-4">
                            <span className="text-[8px] text-zinc-400 block mb-1">TIER CLASSIFICATION</span>
                            <span className="inline-flex items-center gap-1 text-[8px] font-black px-2.5 py-1 rounded-full border border-brand-purple/40 bg-brand-purple/25 text-brand-purple uppercase tracking-wider">
                              <Award className="w-3 h-3 text-brand-lime fill-current" />
                              TypeScript Architect
                            </span>
                          </div>
                        </div>

                      </div>

                      {/* Mini Contribution Map Mockup */}
                      <div className="bg-zinc-950 p-4 rounded-2xl border border-neutral-800">
                        <div className="flex justify-between items-center mb-1.5 text-[8px] font-mono text-zinc-400">
                          <span>340 Commits this Year</span>
                          <span className="text-brand-lime">Contribution Intensity</span>
                        </div>
                        <div className="grid grid-rows-4 grid-flow-col gap-[2.5px] max-w-full overflow-hidden">
                          {Array.from({ length: 112 }).map((_, idx) => {
                            // Render a beautiful mock commit heat bar
                            const levels = ["bg-white/5", "bg-brand-purple/20", "bg-brand-purple/55", "bg-brand-purple/85", "bg-brand-lime"];
                            const val = idx % 7 === 0 ? 4 : idx % 5 === 0 ? 3 : idx % 3 === 0 ? 2 : idx % 2 === 0 ? 1 : 0;
                            return (
                              <div
                                key={idx}
                                className={`w-[8px] h-[8px] rounded-[1px] ${levels[val]}`}
                              />
                            );
                          })}
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {activeStep === 2 && (
                    <motion.div
                      key="step3"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -15 }}
                      className="w-full max-w-lg space-y-4"
                    >
                      {/* Duel Arena simulated screenshots (fully interactive!) */}
                      <div className="bg-brand-charcoal text-white border border-neutral-800 p-4 rounded-2xl relative overflow-hidden space-y-4 shadow-lg">
                        <div className="flex items-center justify-between border-b border-white/5 pb-2">
                          <div className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-brand-lime animate-ping" />
                            <span className="text-[8.5px] font-mono font-black text-brand-lime uppercase tracking-widest">
                              ⚡ LIVE RPG ARENA SIMULATION
                            </span>
                          </div>
                          <span className="text-[8px] font-mono text-zinc-500 uppercase tracking-wider font-bold">CLICK ACTIONS TO PLAY</span>
                        </div>

                        <div className="grid grid-cols-5 gap-3 items-center text-center font-sans">
                          {/* Contender A: Torvalds */}
                          <div className="col-span-2 space-y-1">
                            <img 
                              src="https://github.com/torvalds.png" 
                              alt="Torvalds" 
                              referrerPolicy="no-referrer"
                              className="w-10 h-10 rounded-full mx-auto border-2 border-brand-lime shadow-md transition-transform duration-300 hover:scale-105"
                            />
                            <div className="text-[10px] font-black text-brand-lime truncate">@torvalds</div>
                            <div className="w-full bg-neutral-800 h-2 rounded-full overflow-hidden border border-white/5">
                              <motion.div 
                                animate={{ width: `${guideHpA}%` }}
                                transition={{ type: "spring", stiffness: 80 }}
                                className="h-full bg-brand-lime" 
                              />
                            </div>
                            <span className="text-[8px] font-mono text-zinc-400 font-bold">{guideHpA}/100 HP</span>
                          </div>

                          <div className="col-span-1 text-[9px] font-black text-neutral-500 uppercase tracking-widest font-mono">
                            VS
                          </div>

                          {/* Contender B: Octocat */}
                          <div className="col-span-2 space-y-1">
                            <img 
                              src="https://github.com/octocat.png" 
                              alt="Octocat" 
                              referrerPolicy="no-referrer"
                              className="w-10 h-10 rounded-full mx-auto border-2 border-brand-purple shadow-md transition-transform duration-300 hover:scale-105"
                            />
                            <div className="text-[10px] font-black text-brand-purple truncate">@octocat</div>
                            <div className="w-full bg-neutral-800 h-2 rounded-full overflow-hidden border border-white/5">
                              <motion.div 
                                animate={{ width: `${guideHpB}%` }}
                                transition={{ type: "spring", stiffness: 80 }}
                                className="h-full bg-brand-purple" 
                              />
                            </div>
                            <span className="text-[8px] font-mono text-zinc-400 font-bold">{guideHpB}/100 HP</span>
                          </div>
                        </div>

                        {/* Interactive Combat Commands */}
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => handleGuideDuelAction("attack")}
                            className="bg-red-500/10 hover:bg-red-500/25 border border-red-500/30 text-red-200 py-1.5 px-3 rounded-xl text-[9px] font-black uppercase tracking-wider transition cursor-pointer flex items-center justify-center gap-1"
                          >
                            <span>⚔️ Merge Branch</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleGuideDuelAction("heal")}
                            className="bg-emerald-500/10 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-200 py-1.5 px-3 rounded-xl text-[9px] font-black uppercase tracking-wider transition cursor-pointer flex items-center justify-center gap-1"
                          >
                            <span>☕ Sip Espresso</span>
                          </button>
                        </div>

                        {/* Telemetry Live logs */}
                        <div className="bg-neutral-950/95 border border-white/5 p-3 rounded-xl font-mono space-y-1.5 text-left min-h-[82px] flex flex-col justify-end relative">
                          {guideHpA <= 0 || guideHpB <= 0 ? (
                            <div className="absolute inset-0 bg-neutral-950/90 flex flex-col items-center justify-center space-y-1.5 rounded-xl">
                              <span className="text-[9px] font-black text-brand-lime font-mono tracking-widest uppercase">
                                {guideHpA <= 0 ? "🏆 @octocat wins!" : "💀 Game Over!"}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  setGuideHpA(85);
                                  setGuideHpB(40);
                                  setGuideDuelLogs([
                                    { text: "🔄 Arena reloaded. Contenders are back in top form!", type: "sys" }
                                  ]);
                                }}
                                className="bg-brand-lime text-brand-charcoal hover:bg-brand-lime/90 font-black text-[9px] px-2.5 py-1 rounded-lg cursor-pointer transition uppercase tracking-wider"
                              >
                                Play Again
                              </button>
                            </div>
                          ) : null}

                          {guideDuelLogs.map((log, lidx) => (
                            <div 
                              key={lidx} 
                              className={`text-[8.5px] leading-relaxed ${
                                log.type === "atk" ? "text-red-400" : log.type === "heal" ? "text-emerald-400" : "text-brand-purple"
                              }`}
                            >
                              {log.text}
                            </div>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {activeStep === 3 && (
                    <motion.div
                      key="step4"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -15 }}
                      className="w-full max-w-sm"
                    >
                      {/* Theme customizer cards */}
                      <div className="bg-brand-charcoal text-white border-2 border-brand-purple/50 bg-linear-to-b from-neutral-900 via-neutral-900 to-purple-950/40 p-4 rounded-2xl shadow-xl space-y-4 relative overflow-hidden text-left">
                        
                        <div className="absolute top-0 left-0 right-0 h-[1px] bg-white/20" />
                        
                        <div className="flex items-center gap-2 border-b border-white/5 pb-2">
                          <div className="w-8 h-8 rounded-full bg-neutral-800 border border-white/10 flex items-center justify-center font-black text-[10px] text-brand-lime font-mono">
                            GP
                          </div>
                          <div>
                            <div className="text-[11px] font-black">@Suman0x</div>
                            <span className="text-[8px] text-zinc-400 font-mono uppercase tracking-widest font-black block leading-none">
                              Vanguard Committer
                            </span>
                          </div>
                          <span className="ml-auto text-[7px] font-mono font-black border border-brand-purple/40 rounded px-1.5 py-0.5 text-brand-purple bg-brand-purple/5 uppercase">
                            Cosmic Neon
                          </span>
                        </div>

                        {/* Pixel sketch pad visual */}
                        <div className="space-y-1">
                          <span className="text-[7.5px] font-mono text-zinc-400 block">Commit Sketchpad</span>
                          <div className="grid grid-rows-4 grid-flow-col gap-[2px] bg-neutral-950 p-2 rounded-lg border border-white/5">
                            {Array.from({ length: 48 }).map((_, i) => {
                              const colors = ["bg-white/5", "bg-purple-950/60", "bg-purple-800", "bg-brand-purple", "bg-purple-400"];
                              const val = (i % 3 === 0 || i % 7 === 0) ? Math.floor((i % 4)) : 0;
                              return (
                                <div key={i} className={`w-[6px] h-[6px] rounded-[1px] ${colors[val]}`} />
                              );
                            })}
                          </div>
                        </div>

                        <div className="flex items-center justify-between border-t border-white/5 pt-2 text-[9px] font-mono text-zinc-400">
                          <span>GitScore Index:</span>
                          <span className="text-brand-lime font-bold">2,480 XP</span>
                        </div>

                        <div className="flex items-center justify-center gap-2 bg-brand-lime/10 border border-brand-lime/30 py-1.5 rounded-lg text-[9px] font-black text-brand-lime uppercase tracking-widest">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Ready for Download</span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Action hints or active guide info */}
              <div className="bg-neutral-50/70 border border-brand-charcoal/5 px-4 py-3 rounded-2xl flex items-center justify-between mt-4">
                <span className="text-[9px] font-mono text-neutral-500 font-black">
                  ACTIVE_TOUR: STEP_0{activeStep + 1}_SPECIFICATION
                </span>
                <div className="flex gap-1">
                  {[0, 1, 2, 3].map((val) => (
                    <button
                      type="button"
                      key={val}
                      onClick={() => setActiveStep(val)}
                      className={`w-2 h-2 rounded-full transition-colors cursor-pointer ${
                        activeStep === val ? "bg-brand-charcoal" : "bg-neutral-300"
                      }`}
                    />
                  ))}
                </div>
              </div>

            </div>

          </div>

          {/* Mobile Tour Step Description Card (Only visible on mobile viewports below lg) */}
          <div className="block lg:hidden mt-6 bg-white border border-brand-charcoal/10 rounded-2xl p-5 shadow-xs space-y-2">
            <span className="text-[8px] font-mono font-black text-brand-purple bg-brand-purple/5 border border-brand-purple/10 px-2 py-0.5 rounded uppercase tracking-widest inline-block leading-none">
              STEP SPECIFICATION 0{activeStep + 1}
            </span>
            <h4 className="font-black text-brand-charcoal text-sm leading-snug font-sans">
              {[
                "1. Search & Profile Discovery",
                "2. View Developer Intelligence Analytics",
                "3. RPG Developer Duel Arena",
                "4. Social Cards Export & Studio"
              ][activeStep]}
            </h4>
            <p className="text-[10px] text-zinc-400 font-semibold pb-1.5 border-b border-neutral-100 font-sans">
              {[
                "Enter usernames to query real-time public developer metrics",
                "Visualize contribution trends and language distributions",
                "Compare profiles and initiate interactive simulated card duels",
                "Customize themes and export developer portfolio highlight social cards"
              ][activeStep]}
            </p>
            <p className="text-[11px] text-brand-text-secondary leading-relaxed font-sans font-medium pt-1.5">
              {[
                "Simply paste or type any active GitHub username into the primary input bar. GitPulse queries the public developer records to calculate and establish the target profile.",
                "Analyze repository language allocations, active streaks, and computed GitScores. Check achievements, commit heatmaps, and customizable recruiter-style summary dashboards.",
                "Benchmark scores in the global leaderboards, or enter the Duel Arena to face-off. Contenders battle dynamically with code-related status logs and neon energy bars!",
                "Choose beautiful layout templates (Emerald Dusk, Cosmic Neon, Sleek Slate), tweak credentials, draw custom commit matrices on an interactive board, and download high-resolution summary cards."
              ][activeStep]}
            </p>
          </div>

        </div>

        {/* Premium Social Media Footer */}
        <footer className="w-full mt-24 pt-12 pb-6 border-t border-brand-charcoal/10 flex flex-col items-center justify-center text-center">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="space-y-6 w-full"
          >
            {/* Soft decorative badge */}
            <button
              onClick={() => onTabChange("developer")}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-brand-lime/10 border border-brand-lime/30 hover:bg-brand-lime/20 hover:border-brand-lime/50 rounded-full text-[10px] font-mono font-black text-brand-charcoal uppercase tracking-wider transition-all cursor-pointer active:scale-95 shadow-xs hover:shadow-md"
            >
              <Coffee className="w-3.5 h-3.5 text-brand-purple fill-current animate-bounce" />
              Developer Hub & Coffee Corner
            </button>

            <h3 className="font-black text-brand-charcoal text-lg md:text-2xl tracking-tight">
              Connect & Collaborate
            </h3>
            
            <p className="text-[9px] md:text-xs text-brand-text-secondary max-w-md mx-auto font-medium leading-relaxed">
              Explore my open-source roadmap, technical articles, and direct developer communication channels. Reach out for consultations or partnerships!
            </p>

            {/* Premium Social Deck Grid (optimized with responsive CSS Grid for uniform cards) */}
            <div className="grid grid-cols-1 min-[480px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5 py-6 w-full max-w-5xl mx-auto">
              {[
                {
                  name: "GitHub",
                  icon: Github,
                  url: "https://github.com/Suman0x",
                  handle: "Suman0x",
                  hoverColor: "hover:bg-neutral-900 hover:text-white hover:border-neutral-900 hover:shadow-neutral-900/10",
                  textColor: "text-neutral-700 bg-neutral-100/50 border-neutral-200/60"
                },
                {
                  name: "LinkedIn",
                  icon: Linkedin,
                  url: "https://www.linkedin.com/in/suman-bera-0b0884368?utm_source=share_via&utm_content=profile&utm_medium=member_android",
                  handle: "Suman Bera",
                  hoverColor: "hover:bg-blue-600 hover:text-white hover:border-blue-600 hover:shadow-blue-600/10",
                  textColor: "text-blue-700 bg-blue-50/50 border-blue-100"
                },
                {
                  name: "X (Twitter)",
                  icon: Twitter,
                  url: "https://x.com/ONEABOVEALL0X0",
                  handle: "@ONEABOVEALL0X0",
                  hoverColor: "hover:bg-neutral-950 hover:text-white hover:border-neutral-950 hover:shadow-neutral-950/10",
                  textColor: "text-neutral-800 bg-neutral-100/50 border-neutral-200/60"
                },
                {
                  name: "Reddit",
                  icon: MessageSquare,
                  url: "https://www.reddit.com/u/ONEABOVEALL0/s/1o8s6HkZBv",
                  handle: "u/ONEABOVEALL0",
                  hoverColor: "hover:bg-orange-500 hover:text-white hover:border-orange-500 hover:shadow-orange-500/10",
                  textColor: "text-orange-600 bg-orange-50/50 border-orange-100"
                },
                {
                  name: "Email ID",
                  icon: Mail,
                  url: "mailto:oneaboveall00100@gmail.com",
                  handle: "oneaboveall00100@gmail.com",
                  hoverColor: "hover:bg-emerald-500 hover:text-white hover:border-emerald-500 hover:shadow-emerald-500/10",
                  textColor: "text-emerald-700 bg-emerald-50/50 border-emerald-100"
                }
              ].map((social, index) => {
                const IconComponent = social.icon;
                return (
                  <motion.a
                    key={social.name}
                    href={social.url}
                    target="_blank"
                    rel="noreferrer"
                    initial={{ opacity: 0, scale: 0.9, y: 10 }}
                    whileInView={{ opacity: 1, scale: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    whileHover={{ 
                      y: -5,
                      scale: 1.05,
                      transition: { duration: 0.2, ease: "easeOut" }
                    }}
                    whileTap={{ scale: 0.95 }}
                    className={`flex items-center gap-3 px-3.5 py-2.5 md:px-4 md:py-3.5 rounded-2xl border text-[10px] md:text-xs font-bold transition-all duration-300 shadow-2xs hover:shadow-md cursor-pointer min-w-0 ${social.textColor} ${social.hoverColor}`}
                  >
                    <IconComponent className="w-4 h-4 shrink-0 text-current" />
                    <div className="flex flex-col text-left min-w-0 flex-1 overflow-hidden">
                      <span className="text-[8px] md:text-[9px] font-black uppercase tracking-wider opacity-70 leading-none mb-1">{social.name}</span>
                      <span className="font-mono text-[11px] font-black tracking-tight flex items-center justify-between gap-1 w-full overflow-hidden">
                        <span className="truncate flex-1">{social.handle}</span>
                        <ExternalLink className="w-2.5 h-2.5 opacity-50 shrink-0" />
                      </span>
                    </div>
                  </motion.a>
                );
              })}
            </div>

            {/* Copyright & Info Footer Links */}
            <div className="text-[10px] font-mono font-bold text-neutral-400 pt-6 border-t border-brand-charcoal/5 flex flex-col sm:flex-row items-center justify-between gap-4 w-full max-w-lg mx-auto">
              <span>© {new Date().getFullYear()} GitPulse. All rights reserved.</span>
              <div className="flex gap-4">
                <a href="https://github.com/Suman0x" target="_blank" rel="noreferrer" className="hover:text-brand-purple transition">GitHub Profile</a>
                <span className="text-neutral-200">•</span>
                <span>Crafted with Precision</span>
              </div>
            </div>

          </motion.div>
        </footer>

      </div>
    </div>
  );
})
