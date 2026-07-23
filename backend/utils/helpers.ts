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
  // Primary: Use reliable public GitHub contributions API (works from any IP including cloud)
  try {
    const apiRes = await fetch(`https://github-contributions-api.jogruber.de/v4/${username}?y=last`);
    if (apiRes.ok) {
      const data = await apiRes.json();
      const cells: { date: string; count: number; level: number }[] = [];
      let total = 0;
      for (const [date, count] of Object.entries(data.contributions || {})) {
        const c = Number(count);
        const level = c === 0 ? 0 : c <= 3 ? 1 : c <= 6 ? 2 : c <= 9 ? 3 : 4;
        cells.push({ date, count: c, level });
        total += c;
      }
      if (cells.length > 0) return { total, cells };
    }
  } catch (_) {}

  // Fallback: scrape GitHub HTML (may fail on cloud IPs that GitHub blocks)
  try {
    const res = await fetch(`https://github.com/users/${username}/contributions`, {
      headers: { "User-Agent": `GitPulse/1.0 (contact: suman@gitpulse.dev)` }
    });
    if (!res.ok) throw new Error("Could not fetch contributions page");
    const html = await res.text();
    const regex = /(?:<rect|<td)[^>]*data-date="([^"]+)"[^>]*data-level="([0-9])"/g;
    let match;
    const cells = [];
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
    return { total, cells };
  } catch (err) {
    console.error(`Error fetching contributions for ${username}:`, err);
    return { total: 0, cells: [] };
  }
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
