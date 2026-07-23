import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Coffee, Heart, Copy, Check, ExternalLink, Sparkles, 
  Github, Linkedin, Twitter, MessageSquare, Mail, Zap, 
  Award, QrCode, Smartphone, Coins, ArrowRight, ShieldCheck,
  Star, Code2, Flame, UserCheck, Palette, Crown, Terminal, Cpu,
  RotateCcw, Dices, Activity, CheckCircle2
} from "lucide-react";
import QRCode from "react-qr-code";

export default React.memo(function DeveloperTab() {
  const [coffeeCount, setCoffeeCount] = useState<number>(3);
  const [customAmount, setCustomAmount] = useState<string>("");
  const [isCustom, setIsCustom] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<boolean>(false);
  const [isHoveredQR, setIsHoveredQR] = useState<boolean>(false);
  const [paymentMessage, setPaymentMessage] = useState<{ text: string; isError: boolean } | null>(null);

  const upiId = "sumanbera6719-1@oksbi";
  const devName = "Suman Bera";
  
  // Calculate dynamic amount based on selection
  const pricePerCoffee = 50; // INR
  const selectedAmount = isCustom 
    ? (parseFloat(customAmount) || 0) 
    : coffeeCount * pricePerCoffee;

  // Build UPI deep-link URI:
  // upi://pay?pa=sumanbera6719-1@oksbi&pn=Suman Bera&am=150&cu=INR&tn=Coffee for Developer
  const upiUri = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(devName)}&cu=INR&tn=${encodeURIComponent("GitPulse Support")}${selectedAmount > 0 ? `&am=${selectedAmount}` : ""}`;

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(upiId);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    } catch (err) {
      console.error("Could not copy UPI ID", err);
    }
  };

  const handlePayViaAppClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    if (!isMobile) {
      e.preventDefault();
      // On desktop, copy the UPI ID and show a helpful inline alert message instead of a dead link
      try {
        navigator.clipboard.writeText(upiId);
        setPaymentMessage({
          text: "🖥️ Desktop fallback: UPI ID copied! Use your mobile camera to scan the QR code to complete the payment.",
          isError: false
        });
      } catch (err) {
        setPaymentMessage({
          text: "🖥️ Use your mobile camera to scan the QR code on the right to pay via any UPI app.",
          isError: false
        });
      }
      setTimeout(() => setPaymentMessage(null), 8000);
    } else {
      setPaymentMessage({
        text: `📲 Launching payment app. Complete payment of ₹${selectedAmount} in your preferred app!`,
        isError: false
      });
      setTimeout(() => setPaymentMessage(null), 5000);
    }
  };



  const socialLinks = [
    {
      name: "GitHub",
      icon: Github,
      url: "https://github.com/Suman0x",
      handle: "Suman0x",
      tagline: "Explore open-source repos",
      color: "from-neutral-850 to-neutral-950 text-white",
      hoverGlow: "shadow-neutral-950/20",
      accent: "bg-neutral-800 text-white"
    },
    {
      name: "LinkedIn",
      icon: Linkedin,
      url: "https://www.linkedin.com/in/suman-bera-0b0884368?utm_source=share_via&utm_content=profile&utm_medium=member_android",
      handle: "Suman Bera",
      tagline: "Let's connect professionally",
      color: "from-blue-600 to-indigo-700 text-white",
      hoverGlow: "shadow-blue-600/25",
      accent: "bg-blue-500/20 text-blue-200 border-blue-400/20"
    },
    {
      name: "X (Twitter)",
      icon: Twitter,
      url: "https://x.com/ONEABOVEALL0X0",
      handle: "@ONEABOVEALL0X0",
      tagline: "Follow for tech & design updates",
      color: "from-neutral-900 to-zinc-950 text-white",
      hoverGlow: "shadow-zinc-900/20",
      accent: "bg-neutral-800 text-white border-neutral-700/30"
    },
    {
      name: "Reddit",
      icon: MessageSquare,
      url: "https://www.reddit.com/u/ONEABOVEALL0/s/1o8s6HkZBv",
      handle: "u/ONEABOVEALL0",
      tagline: "Join the discussion boards",
      color: "from-orange-500 to-rose-600 text-white",
      hoverGlow: "shadow-orange-500/25",
      accent: "bg-orange-500/20 text-orange-200 border-orange-400/20"
    },
    {
      name: "Email ID",
      icon: Mail,
      url: "mailto:oneaboveall00100@gmail.com",
      handle: "oneaboveall00100@gmail.com",
      tagline: "Direct inquiry or partnership",
      color: "from-emerald-600 to-teal-700 text-white",
      hoverGlow: "shadow-emerald-600/25",
      accent: "bg-emerald-500/20 text-emerald-200 border-emerald-400/20"
    }
  ];

  return (
    <div className="space-y-12 pb-16 font-sans">
      
      {/* 1. Header Hero Banner */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative bg-brand-charcoal text-white rounded-2xl md:rounded-[36px] p-4 sm:p-6 md:p-8 overflow-hidden shadow-2xl border border-neutral-800"
      >
        {/* Dynamic mesh gradient background decoration */}
        <div className="absolute -top-[30%] -right-[10%] w-[450px] h-[450px] rounded-full bg-brand-purple/20 blur-[130px] pointer-events-none" />
        <div className="absolute -bottom-[20%] -left-[10%] w-[400px] h-[400px] rounded-full bg-brand-lime/10 blur-[110px] pointer-events-none" />
        <div className="absolute top-1/2 left-1/3 w-[250px] h-[250px] rounded-full bg-indigo-500/10 blur-[90px] pointer-events-none animate-pulse" />
        
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 items-center">
          
          {/* Left bio column (7 columns on lg) */}
          <div className="lg:col-span-7 space-y-4 md:space-y-5 text-center md:text-left flex flex-col justify-between h-full">
            <div className="space-y-3.5 md:space-y-4">
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                <div className="inline-flex items-center gap-1 px-2.5 py-0.5 md:px-3 md:py-1 bg-brand-lime/10 border border-brand-lime/30 rounded-full text-[9px] md:text-[10px] font-mono font-black text-brand-lime uppercase tracking-widest">
                  <Crown className="w-3.5 h-3.5 animate-pulse" />
                  Creator Spotlight
                </div>
                <div className="inline-flex items-center gap-1 px-2 py-0.5 md:px-2.5 md:py-1 bg-emerald-500/10 border border-emerald-500/30 rounded-full text-[8px] md:text-[9px] font-mono font-black text-emerald-400 uppercase tracking-widest">
                  <span className="w-1 h-1 rounded-full bg-emerald-500 animate-ping" />
                  Status: Online
                </div>
              </div>

              <h1 className="text-2xl sm:text-3xl md:text-5xl font-black tracking-tight font-sans bg-gradient-to-r from-white via-neutral-100 to-neutral-400 bg-clip-text text-transparent">
                Meet Suman Bera
              </h1>
              
              <p className="text-neutral-400 text-[11px] md:text-base leading-relaxed font-medium">
                A passionate developer, designer, and full-stack software crafter.
                If GitPulse has empowered your developer journey, analyzed your repository structures, or enhanced your showcase portfolios, support the active developer!
              </p>

              {/* Active Quest logs */}
              <div className="bg-neutral-900/60 backdrop-blur-sm border border-neutral-800/80 rounded-xl md:rounded-2xl p-3 md:p-3.5 space-y-1.5 md:space-y-2 text-left max-w-lg mx-auto md:mx-0">
                <div className="flex items-center gap-1 text-[8.5px] md:text-[10px] font-mono font-black text-brand-purple uppercase tracking-wider">
                  <Terminal className="w-3 h-3 md:w-3.5 md:h-3.5" />
                  Active System Quest
                </div>
                <p className="text-neutral-300 text-[9px] md:text-xs font-semibold leading-relaxed">
                  "Refining developer metrics, scaling high-contrast visualizer grids, and converting complex ideas into clean typescript compilers."
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-1.5 md:gap-2 pt-0.5">
              <span className="flex items-center gap-1 text-[8px] md:text-xs text-neutral-300 font-mono bg-neutral-900 border border-neutral-800/80 px-2 py-1 md:px-3 md:py-2 rounded-lg md:rounded-xl font-bold">
                <Code2 className="w-3 h-3 text-brand-purple" /> Full-Stack
              </span>
              <span className="flex items-center gap-1 text-[8px] md:text-xs text-neutral-300 font-mono bg-neutral-900 border border-neutral-800/80 px-2 py-1 md:px-3 md:py-2 rounded-lg md:rounded-xl font-bold">
                <Palette className="w-3 h-3 text-brand-lime" /> UX Architect
              </span>
              <span className="flex items-center gap-1 text-[8px] md:text-xs text-neutral-300 font-mono bg-neutral-900 border border-neutral-800/80 px-2 py-1 md:px-3 md:py-2 rounded-lg md:rounded-xl font-bold">
                <Flame className="w-3 h-3 text-orange-400" /> Open Source
              </span>
              <span className="flex items-center gap-1 text-[8px] md:text-xs text-neutral-300 font-mono bg-neutral-900 border border-neutral-800/80 px-2 py-1 md:px-3 md:py-2 rounded-lg md:rounded-xl font-bold">
                <Cpu className="w-3 h-3 text-blue-400" /> UI Engineer
              </span>
            </div>
          </div>

          {/* Right gamified interactive Battle-style Card (5 columns on lg) */}
          <div className="lg:col-span-5 flex justify-center w-full">
            <motion.div 
              whileHover={{ y: -6, scale: 1.02, rotateY: 2, rotateX: -2 }}
              className="w-full max-w-[310px] md:max-w-[360px] bg-gradient-to-b from-neutral-900 to-neutral-950 border border-neutral-800/80 rounded-[20px] md:rounded-[28px] p-3.5 md:p-5 shadow-2xl relative overflow-hidden group select-none"
            >
              {/* Animated corner shine */}
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-brand-purple/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-brand-lime/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

              {/* Card top banner with rating */}
              <div className="flex items-center justify-between border-b border-neutral-800/50 pb-2.5 md:pb-3 mb-3.5 md:mb-4">
                <div className="flex items-center gap-1">
                  <Award className="w-3.5 h-3.5 text-brand-lime" />
                  <span className="text-[8.5px] md:text-[10px] font-mono font-black text-neutral-400 uppercase tracking-widest">LEGENDARY CREATOR</span>
                </div>
                <div className="flex items-center gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-2.5 h-2.5 fill-brand-lime text-brand-lime shrink-0" />
                  ))}
                </div>
              </div>

              {/* Core user credentials with styled avatar */}
              <div className="flex items-center gap-3 md:gap-4.5 mb-3.5 md:mb-4">
                <div className="relative shrink-0">
                  <div className="absolute inset-0 bg-gradient-to-tr from-brand-purple to-brand-lime rounded-xl md:rounded-2xl blur-xs opacity-50 group-hover:animate-pulse" />
                  <div className="relative w-11 h-11 md:w-16 md:h-16 rounded-xl md:rounded-2xl bg-neutral-900 border border-neutral-700 overflow-hidden">
                    <img 
                      src="https://github.com/Suman0x.png" 
                      alt="Suman Bera" 
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                    <div className="absolute inset-0 bg-neutral-950/20" />
                  </div>
                  {/* Floating Level Indicator Badge */}
                  <span className="absolute -bottom-1 -right-1 px-1 py-0.5 bg-brand-purple text-brand-charcoal border border-neutral-950 rounded-md font-mono font-black text-[7.5px] md:text-[8px] leading-none shadow-md z-10">
                    LV 99
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="font-extrabold text-white text-[13.5px] md:text-base leading-tight truncate">Suman Bera</h3>
                  <p className="text-brand-purple text-[10.5px] md:text-xs font-mono font-bold">@Suman0x</p>
                  
                  <div className="mt-1 flex items-center gap-1 text-[8px] md:text-[9px] font-mono font-black uppercase text-brand-lime bg-brand-lime/10 border border-brand-lime/20 px-1.5 py-0.5 rounded-md w-max">
                    <Sparkles className="w-2.5 h-2.5 shrink-0" />
                    <span>Class: Full-Stack Mage</span>
                  </div>
                </div>
              </div>

              {/* Creator Inventory Equipment Deck */}
              <div className="space-y-2 pt-0.5 md:pt-1">
                <span className="text-[8px] md:text-[8.5px] font-mono font-black text-neutral-500 uppercase tracking-wider block">Equipped Legendary Items</span>
                
                <div className="grid grid-cols-2 gap-1.5 md:gap-2 font-mono text-[8px] md:text-[9px]">
                  <div className="bg-neutral-900 border border-neutral-800/60 p-1.5 md:p-2 rounded-lg md:rounded-xl flex items-center gap-1">
                    <span className="text-xs shrink-0">⌨️</span>
                    <div className="min-w-0">
                      <p className="text-white font-extrabold truncate leading-tight">Kreo Swarm </p>
                      <p className="text-neutral-500 text-[6.5px] md:text-[7px] font-bold leading-none mt-0.5">Clicky Speed +50</p>
                    </div>
                  </div>
                  
                  <div className="bg-neutral-900 border border-neutral-800/60 p-1.5 md:p-2 rounded-lg md:rounded-xl flex items-center gap-1">
                    <span className="text-xs shrink-0">🕶️</span>
                    <div className="min-w-0">
                      <p className="text-white font-extrabold truncate leading-tight">Blue Light Lens</p>
                      <p className="text-neutral-500 text-[6.5px] md:text-[7px] font-bold leading-none mt-0.5">Bug Shield +80</p>
                    </div>
                  </div>

                  <div className="bg-neutral-900 border border-neutral-800/60 p-1.5 md:p-2 rounded-lg md:rounded-xl flex items-center gap-1">
                    <span className="text-xs shrink-0">⚡</span>
                    <div className="min-w-0">
                      <p className="text-white font-extrabold truncate leading-tight">Magic Flask</p>
                      <p className="text-neutral-500 text-[6.5px] md:text-[7px] font-bold leading-none mt-0.5">Energy Regen +100</p>
                    </div>
                  </div>

                  <div className="bg-neutral-900 border border-neutral-800/60 p-1.5 md:p-2 rounded-lg md:rounded-xl flex items-center gap-1">
                    <span className="text-xs shrink-0">🎨</span>
                    <div className="min-w-0">
                      <p className="text-white font-extrabold truncate leading-tight">Figma Canvas</p>
                      <p className="text-neutral-500 text-[6.5px] md:text-[7px] font-bold leading-none mt-0.5">Aesthetic Craft +90</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Signature passive ability banner */}
              <div className="mt-3 md:mt-4 pt-2.5 md:pt-3 border-t border-neutral-800/50 text-[8px] md:text-[8.5px] font-mono text-neutral-400 leading-normal">
                <span className="text-brand-purple font-black block uppercase tracking-wider mb-0.5">Signature Ability: CommandLine Alchemist</span>
                Converts roasted beans and git hashes into fluid, ultra-responsive dashboards with zero runtime overhead.
              </div>

            </motion.div>
          </div>

        </div>
      </motion.div>

      {/* 2. Interactive Buy Me a Coffee Experience */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 items-start">
        
        {/* Customizer (7 columns on lg) */}
        <motion.div 
          initial={{ opacity: 0, x: -15 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="lg:col-span-7 bg-white/70 backdrop-blur-md border border-brand-charcoal/5 p-4 md:p-6 rounded-[20px] md:rounded-[28px] shadow-xs space-y-4 md:space-y-6 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center gap-2.5 md:gap-3 border-b border-brand-charcoal/5 pb-2.5 md:pb-3.5 mb-3 md:mb-4">
              <div className="w-8 h-8 md:w-10 md:h-10 bg-neutral-100 rounded-lg md:rounded-xl flex items-center justify-center text-brand-purple shrink-0">
                <Coffee className="w-4.5 h-4.5 md:w-5.5 md:h-5.5 animate-bounce" />
              </div>
              <div>
                <h3 className="font-black text-brand-charcoal text-sm sm:text-base md:text-xl leading-tight">Buy Me a Coffee</h3>
                <p className="text-[8px] md:text-xs text-brand-text-secondary font-medium">Fueled by passion and clean architectures</p>
              </div>
            </div>

            <p className="text-neutral-600 text-[10px] md:text-sm leading-relaxed font-medium mb-3.5 md:mb-5">
              Maintaining open-source tools like GitPulse takes a lot of care, precision, and late-night compilation cycles. Buy the developer a coffee to show appreciation, or select a custom contribution amount!
            </p>

            {/* Quick Presets Grid */}
            <div className="space-y-2.5 md:space-y-4">
              <span className="text-[8px] md:text-[10px] font-mono font-black text-neutral-400 tracking-wider uppercase block">Select Support Level</span>
              <div className="grid grid-cols-3 gap-1.5 md:gap-3">
                {[
                  { count: 1, label: "1 Coffee", emoji: "☕", amount: "₹50", desc: "Keep me awake!" },
                  { count: 3, label: "3 Coffees", emoji: "☕☕☕", amount: "₹150", desc: "Late night push!" },
                  { count: 5, label: "5 Coffees", emoji: "⚡ Code Fuel", amount: "₹250", desc: "Build feature A!" }
                ].map((preset) => (
                  <button
                    key={preset.count}
                    onClick={() => {
                      setIsCustom(false);
                      setCoffeeCount(preset.count);
                    }}
                    className={`p-2 md:p-3.5 rounded-lg md:rounded-xl border text-left flex flex-col justify-between h-22 sm:h-24 md:h-28 transition-all cursor-pointer ${
                      !isCustom && coffeeCount === preset.count
                        ? "bg-brand-charcoal text-white border-brand-charcoal shadow-md scale-[1.01]"
                        : "bg-white/50 text-neutral-800 border-neutral-200/60 hover:bg-white hover:border-neutral-300"
                    }`}
                  >
                    <div className="flex justify-between items-center w-full">
                      <span className="text-base md:text-lg leading-none">{preset.emoji}</span>
                      <span className={`text-[7.5px] md:text-[9px] font-mono font-black uppercase tracking-wider px-1.5 py-0.5 rounded ${
                        !isCustom && coffeeCount === preset.count ? "bg-brand-lime text-brand-charcoal" : "bg-neutral-100 text-neutral-600"
                      }`}>{preset.amount}</span>
                    </div>
                    <div>
                      <h4 className="font-black text-[8px] md:text-xs mt-1 md:mt-2 leading-tight">{preset.label}</h4>
                      <p className={`text-[7px] md:text-[8.5px] font-medium leading-none mt-1 md:mt-1.5 ${
                        !isCustom && coffeeCount === preset.count ? "text-neutral-300" : "text-neutral-400"
                      }`}>{preset.desc}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Switch to Custom Option */}
            <div className="mt-4 md:mt-5 pt-3 md:pt-4 border-t border-brand-charcoal/5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[8px] md:text-[9px] font-mono font-black text-neutral-400 tracking-wider uppercase">Or Contribution Amount</span>
                <button
                  onClick={() => setIsCustom(!isCustom)}
                  className={`text-[8px] md:text-[9px] font-mono font-black tracking-wider uppercase px-2 py-0.5 md:py-1 rounded-md border transition cursor-pointer ${
                    isCustom 
                      ? "bg-brand-purple text-white border-brand-purple" 
                      : "bg-neutral-50 hover:bg-neutral-100 border-neutral-200 text-neutral-600"
                  }`}
                >
                  {isCustom ? "Use Presets" : "Custom Amount"}
                </button>
              </div>

              <AnimatePresence mode="wait">
                {isCustom && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                  >
                    <div className="relative flex items-center">
                      <span className="absolute left-2.5 font-mono font-black text-neutral-500 text-xs md:text-sm">₹</span>
                      <input
                        type="number"
                        placeholder="Enter custom amount (e.g. 100)"
                        value={customAmount}
                        onChange={(e) => setCustomAmount(e.target.value)}
                        className="w-full pl-6 pr-14 py-2.5 bg-white/80 border border-neutral-200 rounded-lg md:rounded-xl text-[10px] md:text-sm font-black text-brand-charcoal focus:ring-2 focus:ring-brand-purple focus:outline-none transition shadow-inner"
                      />
                      <span className="absolute right-2.5 font-mono font-black text-[8px] md:text-[9px] text-brand-purple uppercase bg-brand-purple/10 border border-brand-purple/20 px-1.5 py-0.5 rounded">INR</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Quick CTA Actions (Pay direct on Mobile) */}
          <div className="mt-4 md:mt-6 space-y-3 md:space-y-4 pt-3 md:pt-4 border-t border-brand-charcoal/5">
            <div className="bg-neutral-50 border border-brand-charcoal/5 rounded-lg md:rounded-xl p-2.5 md:p-3.5 flex items-start gap-2 md:gap-3 text-left">
              <ShieldCheck className="w-3.5 h-3.5 md:w-4.5 md:h-4.5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <h5 className="text-[8.5px] md:text-[10px] font-black uppercase tracking-wider text-brand-charcoal leading-none mb-1">Direct Secure UPI Ingress</h5>
                <p className="text-[8px] md:text-[9px] text-neutral-500 font-medium leading-relaxed">
                  We use native UPI protocol queries. No intermediaries, no gateway charges, 100% of your support goes straight to Suman Bera.
                </p>
              </div>
            </div>

            {/* Inline dynamic helper banner */}
            <AnimatePresence>
              {paymentMessage && (
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 5 }}
                  className={`p-2.5 rounded-lg text-[8.5px] md:text-[10.5px] font-bold font-mono text-center border ${
                    paymentMessage.isError 
                      ? "bg-red-50 text-red-700 border-red-200" 
                      : "bg-purple-50 text-brand-purple border-purple-200"
                  }`}
                >
                  {paymentMessage.text}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex flex-col sm:flex-row gap-2.5 md:gap-3">
              {/* Direct UPI / App Button (optimized for mobile tapping) */}
              <a
                href={upiUri}
                onClick={handlePayViaAppClick}
                className="flex-1 py-2.5 md:py-3 bg-brand-charcoal hover:bg-zinc-800 text-white rounded-lg md:rounded-xl font-black text-[9.5px] sm:text-[10px] md:text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-md active:scale-[0.99] border-2 border-brand-charcoal"
              >
                <Smartphone className="w-4 h-4 text-brand-lime shrink-0" />
                <span className="text-brand-lime font-mono font-black">Pay via App</span>
              </a>

              {/* Copy UPI ID */}
              <button
                onClick={handleCopyUpi}
                className="flex-1 py-2.5 md:py-3 bg-white hover:bg-neutral-50 text-brand-charcoal rounded-lg md:rounded-xl font-black text-[9.5px] sm:text-[10px] md:text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-sm border-2 border-zinc-200 active:scale-[0.99]"
              >
                {copiedId ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span className="text-emerald-600 font-mono">UPI ID Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
                    <span className="font-mono">Copy UPI ID</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </motion.div>

        {/* High-Fidelity UPI QR terminal (5 columns on lg) */}
        <motion.div 
          initial={{ opacity: 0, x: 15 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="lg:col-span-5"
        >
          {/* Card replicating exactly the user's provided payment image style */}
          <motion.div
            whileHover={{ y: -4, scale: 1.01 }}
            onHoverStart={() => setIsHoveredQR(true)}
            onHoverEnd={() => setIsHoveredQR(false)}
            className="keep-light bg-[#f2f6fa] border-2 border-brand-charcoal/10 rounded-[24px] md:rounded-[36px] p-4 md:p-8 shadow-lg text-center flex flex-col items-center justify-between relative overflow-hidden transition-shadow duration-300 hover:shadow-2xl"
          >
            {/* Top decorative visual scanner line */}
            <AnimatePresence>
              {isHoveredQR && (
                <motion.div 
                  initial={{ top: "0%" }}
                  animate={{ top: "100%" }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-brand-purple to-transparent pointer-events-none z-20"
                />
              )}
            </AnimatePresence>

            {/* Suman Bera geometric floral Spirograph logo header from image */}
            <div className="flex items-center justify-center gap-2 mb-3.5 md:mb-5">
              {/* Spirograph SVG logo drawing */}
              <div className="relative shrink-0">
                <svg className="w-6 h-6 md:w-9 md:h-9 text-blue-600 animate-spin-slow" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <circle cx="50" cy="50" r="28" stroke="currentColor" strokeDasharray="3 3" opacity="0.3" />
                  {/* Spirograph floral loops */}
                  <path d="M50 20 C60 35 60 65 50 80" />
                  <path d="M50 20 C40 35 40 65 50 80" />
                  <path d="M20 50 C35 60 65 60 80 50" />
                  <path d="M20 50 C35 40 65 40 80 50" />
                  {/* Rotating offsets */}
                  <path d="M29 29 C44 39 56 61 71 71" />
                  <path d="M29 29 C39 44 61 56 71 71" />
                  <path d="M71 29 C61 44 39 56 29 71" />
                  <path d="M71 29 C56 39 44 61 29 71" />
                  {/* Tiny central core */}
                  <circle cx="50" cy="50" r="5" fill="currentColor" />
                </svg>
              </div>
              <span className="text-sm sm:text-base md:text-xl font-sans font-bold tracking-[0.03em] text-[#2c3e50] uppercase leading-none">
                Suman Bera
              </span>
            </div>

            {/* QR Card Container (pristine white with exact overlay details) */}
            <div className="bg-white rounded-[16px] md:rounded-[24px] p-2.5 md:p-4 shadow-sm w-full border border-neutral-100 flex flex-col items-center relative">
              
              {/* QR Container */}
              <div className="relative p-1.5 bg-white border-2 border-neutral-50 rounded-lg md:rounded-xl shadow-inner mb-2 md:mb-3 max-w-[120px] md:max-w-[160px] w-full">
                <QRCode
                  value={upiUri}
                  size={160}
                  level="Q"
                  className="w-full h-auto"
                />
                
                {/* Central Multicolored UPI Logo Badge */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-md md:rounded-lg p-0.5 border border-neutral-100 shadow-md flex items-center justify-center w-6 h-6 md:w-9 md:h-9 z-10">
                  <span className="relative flex h-full w-full items-center justify-center">
                    {/* Multicolored segments resembling Google Pay / UPI logo */}
                    <div className="grid grid-cols-2 gap-0.5 w-3 h-3 md:w-5 md:h-5 rotate-45">
                      <span className="bg-blue-500 rounded-xs" />
                      <span className="bg-green-500 rounded-xs" />
                      <span className="bg-yellow-500 rounded-xs" />
                      <span className="bg-red-500 rounded-xs" />
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Coffee className="w-2 h-2 md:w-3 md:h-3 text-neutral-800" />
                    </div>
                  </span>
                </div>
              </div>

              {/* Amount Display Overlay */}
              <div className="text-center mb-2 md:mb-3 min-h-[18px]">
                {selectedAmount > 0 ? (
                  <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="inline-flex items-center gap-1 px-2 py-0.5 bg-brand-lime text-brand-charcoal border border-brand-charcoal/10 rounded-full font-mono font-black text-[7.5px] md:text-[10px] shadow-xs"
                  >
                    <Coins className="w-2.5 h-2.5 md:w-3 md:h-3 shrink-0" />
                    <span>Amount: ₹{selectedAmount}</span>
                  </motion.div>
                ) : (
                  <span className="text-[8px] md:text-[9px] text-neutral-400 font-bold uppercase tracking-wider font-mono">Custom Scan Mode</span>
                )}
              </div>

              {/* UPI ID display */}
              <div className="text-[#34495e] font-sans font-bold text-[9.5px] md:text-sm leading-none select-all break-all text-center">
                UPI ID: {upiId}
              </div>

            </div>

            {/* Bottom help text from image */}
            <div className="text-[#2c3e50] font-sans font-medium text-[8.5px] md:text-xs mt-3 md:mt-4 flex flex-col items-center gap-1 text-opacity-80">
              <span>Scan to pay with any UPI app</span>
              <div className="flex gap-2 md:gap-2.5 items-center opacity-60 mt-1 md:mt-1.5 text-[7.5px] md:text-[9px] font-mono font-black uppercase tracking-widest">
                <span>Google Pay</span>
                <span>•</span>
                <span>PhonePe</span>
                <span>•</span>
                <span>Paytm</span>
                <span>•</span>
                <span>BHIM</span>
              </div>
            </div>

          </motion.div>
        </motion.div>

      </div>



      {/* 3. Social Media Accounts Deck with Hover Animations */}
      <div className="space-y-5 md:space-y-6 pt-6 md:pt-8 border-t border-brand-charcoal/10">
        <div className="text-center space-y-1.5 md:space-y-2">
          <h3 className="font-black text-brand-charcoal text-base md:text-2xl tracking-tight">Digital Footprints</h3>
          <p className="text-[10px] md:text-xs text-brand-text-secondary max-w-md mx-auto font-medium">
            Browse other channels and platforms to connect directly, see active projects, or look at technical logs.
          </p>
        </div>

        {/* Premium deck cards with responsive columns and individual transition sequences */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-4">
          {socialLinks.map((social, index) => {
            const SocialIcon = social.icon;
            return (
              <motion.a
                key={social.name}
                href={social.url}
                target="_blank"
                rel="noreferrer"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.08 }}
                whileHover={{ 
                  y: -6,
                  scale: 1.02,
                  transition: { duration: 0.2, ease: "easeOut" }
                }}
                whileTap={{ scale: 0.97 }}
                className={`flex flex-col justify-between p-3.5 md:p-5 rounded-xl md:rounded-[24px] border border-brand-charcoal/5 bg-gradient-to-b ${social.color} cursor-pointer min-h-[120px] md:min-h-[155px] shadow-sm hover:shadow-xl transition-all duration-350 ${social.hoverGlow} ${
                  index === socialLinks.length - 1 ? "col-span-2 sm:col-span-1" : ""
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <div className="p-2 bg-white/10 rounded-lg md:rounded-xl">
                    <SocialIcon className="w-4 h-4 md:w-5 md:h-5" />
                  </div>
                  <span className={`text-[7.5px] md:text-[8.5px] font-mono font-black tracking-widest uppercase px-1.5 md:px-2 py-0.5 rounded border ${social.accent}`}>
                    {social.name}
                  </span>
                </div>

                <div className="space-y-1 mt-3 md:mt-4">
                  <div className="font-sans font-black text-[11px] md:text-base leading-tight truncate">
                    {social.handle}
                  </div>
                  <p className="text-[8.5px] md:text-[10px] text-white/70 font-semibold leading-none truncate">
                    {social.tagline}
                  </p>
                </div>
              </motion.a>
            );
          })}
        </div>
      </div>

      {/* 4. Footer Details */}
      <div className="text-[10px] md:text-[11px] font-mono font-bold text-neutral-400 pt-6 md:pt-8 border-t border-brand-charcoal/5 flex flex-col sm:flex-row items-center justify-between text-center sm:text-left gap-3 w-full">
        <span>© {new Date().getFullYear()} GitPulse. All rights reserved.</span>
        <div className="flex flex-wrap gap-2 md:gap-4 justify-center">
          <a href="https://github.com/Suman0x" target="_blank" rel="noreferrer" className="hover:text-brand-purple transition">Suman Bera Profile</a>
          <span className="text-neutral-200 hidden sm:inline">•</span>
          <span>Crafted with Deep Dev Insights</span>
        </div>
      </div>

    </div>
  );
})
