export async function retryWithBackoff<T>(fn: () => Promise<T>, retries = 3, delay = 1000): Promise<T> {
  try {
    return await fn();
  } catch (error: any) {
    const errorStr = error ? String(error.message || error.status || JSON.stringify(error)).toLowerCase() : "";
    const isTransient = errorStr.includes("503") || 
                        errorStr.includes("429") || 
                        errorStr.includes("unavailable") || 
                        errorStr.includes("exhausted") || 
                        errorStr.includes("limit") || 
                        errorStr.includes("temporary") ||
                        errorStr.includes("demand") ||
                        (error && (error.status === "UNAVAILABLE" || error.statusCode === 503 || error.statusCode === 429));
                        
    if (isTransient && retries > 0) {
      console.log(`[Gemini Retry] Note: Upstream API is currently busy or rate-limited. Retrying automatically in ${delay}ms... (${retries} retries left)`);
      await new Promise(resolve => setTimeout(resolve, delay));
      return retryWithBackoff(fn, retries - 1, delay * 1.5);
    }
    throw error;
  }
}

export function isValidGitHubUsername(username: string): boolean {
  if (!username || username.length > 39) return false;
  const regex = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;
  return regex.test(username);
}

export function isValidRepoName(reponame: string): boolean {
  if (!reponame || reponame.length > 100) return false;
  return /^[a-zA-Z0-9_.-]+$/.test(reponame);
}

export function sanitizeText(text: string, maxLength = 1000): string {
  if (!text || typeof text !== "string") return "";
  return text.trim().slice(0, maxLength);
}

export function getDevLevel(score: number) {  
  if (score < 150) return "Code Apprentice";  
  if (score < 500) return "Script Vanguard";  
  if (score < 1500) return "TypeScript Architect";  
  if (score < 5e3) return "Full-Stack Commander";  
  return "Legendary Open-Sourcerer";
}

export async function scrapeContributions(username: string) {
  // Primary: jogruber contributions JSON API
  // API format: { contributions: { "0": { date: "YYYY-MM-DD", count: N, level: N }, ... }, total: { lastYear: N } }
  try {
    const apiRes = await fetch(`https://github-contributions-api.jogruber.de/v4/${username}?y=last`, {
      headers: { "User-Agent": "GitPulse-App" }
    });
    if (apiRes.ok) {
      const data = await apiRes.json();
      const rawContribs = data.contributions || {};
      const cells: { date: string; count: number; level: number }[] = [];
      
      // total is returned as { lastYear: number } — extract accordingly
      let total = 0;
      if (data.total && typeof data.total === "object" && data.total.lastYear !== undefined) {
        total = Number(data.total.lastYear) || 0;
      } else if (typeof data.total === "number") {
        total = data.total;
      }
      
      for (const [_key, entry] of Object.entries(rawContribs)) {
        // Each entry has shape: { date: "YYYY-MM-DD", count: number, level: number }
        const entryObj = entry as { date?: string; count?: number; level?: number };
        const actualDate = entryObj.date;
        if (!actualDate || !actualDate.includes("-")) continue; // skip entries without valid date
        const c = Number(entryObj.count ?? 0);
        const rawLevel = Number(entryObj.level ?? 0);
        const level = Math.min(4, Math.max(0, rawLevel)) as 0 | 1 | 2 | 3 | 4;
        if (isNaN(c)) continue;
        cells.push({ date: actualDate, count: c, level });
      }
      
      if (cells.length > 0) {
        // Sort by date ascending to ensure correct week ordering in the matrix
        cells.sort((a, b) => a.date.localeCompare(b.date));
        const cellSum = cells.reduce((sum, c) => sum + c.count, 0);
        if (total === 0 || cellSum > total) total = cellSum;
        return { total, cells };
      }
    }
  } catch (e) {
    console.warn("[scrapeContributions] jogruber API failed:", e);
  }

  // Fallback: scrape GitHub HTML (may fail on cloud IPs that GitHub blocks)
  try {
    const res = await fetch(`https://github.com/users/${username}/contributions`, {
      headers: { "User-Agent": `GitPulse/1.0 (contact: suman@gitpulse.dev)` }
    });
    if (!res.ok) throw new Error("Could not fetch contributions page");
    const html = await res.text();
    const regex = /(?:<rect|<td)[^>]*data-date="([^"]+)"[^>]*data-level="([0-9])"/g;
    let match;
    const cells: { date: string; count: number; level: number }[] = [];
    let total = 0;
    while ((match = regex.exec(html)) !== null) {
      const date = match[1];
      const level = parseInt(match[2], 10);
      const elementStr = match[0];
      const countMatch = /data-count="([0-9]+)"/.exec(elementStr);
      let count = 0;
      if (countMatch) {
        count = parseInt(countMatch[1], 10);
      } else {
        switch (level) {
          case 1: count = 2; break;
          case 2: count = 5; break;
          case 3: count = 9; break;
          case 4: count = 15; break;
          default: count = 0;
        }
      }
      cells.push({ date, level, count });
      total += count;
    }
    if (cells.length > 0) {
      cells.sort((a, b) => a.date.localeCompare(b.date));
      return { total, cells };
    }
  } catch (err) {
    console.error(`Error fetching contributions for ${username}:`, err);
  }

  // Layer 3 Fallback: GitHub Public Events API
  try {
    const eventsRes = await fetch(`https://api.github.com/users/${username}/events?per_page=100`, {
      headers: { "User-Agent": "GitPulse-App" }
    });
    if (eventsRes.ok) {
      const events = await eventsRes.json();
      if (Array.isArray(events) && events.length > 0) {
        const dateMap: Record<string, number> = {};
        for (const ev of events) {
          if (!ev.created_at) continue;
          const day = String(ev.created_at).slice(0, 10);
          dateMap[day] = (dateMap[day] || 0) + 1;
        }
        const cells: { date: string; count: number; level: 0 | 1 | 2 | 3 | 4 }[] = [];
        let total = 0;
        for (const [date, count] of Object.entries(dateMap)) {
          const level = (count > 10 ? 4 : count > 5 ? 3 : count > 2 ? 2 : count > 0 ? 1 : 0) as 0 | 1 | 2 | 3 | 4;
          cells.push({ date, count, level });
          total += count;
        }
        cells.sort((a, b) => a.date.localeCompare(b.date));
        if (cells.length > 0) {
          return { total, cells };
        }
      }
    }
  } catch (evErr) {
    console.warn("[scrapeContributions] Layer 3 events fallback error:", evErr);
  }
  
  return { total: 0, cells: [] };
}

const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
setInterval(() => {
  const now = Date.now();
  for (const [key, info] of rateLimitMap.entries()) {
    if (now > info.resetTime) rateLimitMap.delete(key);
  }
}, 300000);

export function createRateLimiter(maxRequests: number, windowMs: number, name = "default") {
  return (req: any, res: any, next: any) => {
    const rawIp = req.ip || req.headers["x-forwarded-for"] || req.socket.remoteAddress || "unknown";
    const ip = String(rawIp).split(",")[0].trim();
    const mapKey = `${name}:${ip}`;
    const now = Date.now();
    
    let limitInfo = rateLimitMap.get(mapKey);
    if (!limitInfo || now > limitInfo.resetTime) {
      limitInfo = { count: 1, resetTime: now + windowMs };
      rateLimitMap.set(mapKey, limitInfo);
      return next();
    }

    limitInfo.count++;
    if (limitInfo.count > maxRequests) {
      const retryAfterSeconds = Math.ceil((limitInfo.resetTime - now) / 1000);
      res.setHeader("Retry-After", retryAfterSeconds);
      return res.status(429).json({
        error: `Too many requests. Please try again in ${retryAfterSeconds} seconds.`
      });
    }

    next();
  };
}
