import { useState, useEffect } from "react";

export function useTheme() {
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("gp_theme");
      if (saved === "light" || saved === "dark") return saved;
      return "light";
    }
    return "light";
  });

  const [ripples, setRipples] = useState<{ id: string; x: number; y: number; type: "light" | "dark" }[]>([]);

  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [theme]);

  const toggleTheme = (e?: React.MouseEvent) => {
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;

    if (e) {
      x = e.clientX;
      y = e.clientY;
    } else {
      const toggleBtn = document.querySelector("[data-theme-toggle]");
      if (toggleBtn) {
        const rect = toggleBtn.getBoundingClientRect();
        x = rect.left + rect.width / 2;
        y = rect.top + rect.height / 2;
      }
    }

    const nextTheme: "light" | "dark" = theme === "light" ? "dark" : "light";
    const newRipple = {
      id: "ripple-" + Date.now() + "-" + Math.random().toString(36).substring(2, 6),
      x, y, type: nextTheme,
    };

    setRipples((prev) => [...prev, newRipple]);

    setTimeout(() => {
      setTheme(nextTheme);
      localStorage.setItem("gp_theme", nextTheme);
    }, 180);
  };

  return { theme, ripples, setRipples, toggleTheme };
}
