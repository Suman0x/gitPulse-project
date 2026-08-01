import { Router } from "express";
import { GoogleGenAI, Type } from "@google/genai";
import { 
  isValidGitHubUsername, 
  isValidRepoName,
  sanitizeText,
  getDevLevel, 
  retryWithBackoff, 
  scrapeContributions, 
  createRateLimiter 
} from "../utils/helpers.js";
import { 
  loadDB, 
  saveDB, 
  upsertLeaderboardEntry, 
  trimLeaderboard, 
  isMongoDBConnected, 
  MAX_LEADERBOARD_COUNT,
  fetchLatestLeaderboardFromDB,
  getStaleLeaderboardUsernames,
  fetchProfileFromMongoDB
} from "../services/db.js";

const router = Router();
const apiLimiter = createRateLimiter(100, 60000, "api");
const aiLimiter = createRateLimiter(20, 60000, "ai");

let tokenIndex = 0;
function getGitHubHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    "User-Agent": "GitPulse-App",
    "Accept": "application/vnd.github.v3+json"
  };
  
  // Support single or multiple comma-separated GitHub tokens for high API throughput & rate-limit resilience
  const rawTokens = process.env.GITHUB_TOKENS || process.env.GITHUB_TOKEN || "";
  const tokens = rawTokens.split(",").map(t => t.trim()).filter(Boolean);
  
  if (tokens.length > 0) {
    const token = tokens[tokenIndex % tokens.length];
    tokenIndex = (tokenIndex + 1) % tokens.length;
    if (token.startsWith("github_pat_") || token.startsWith("ghp_") || token.startsWith("gho_")) {
      headers["Authorization"] = `Bearer ${token}`;
    } else {
      headers["Authorization"] = `token ${token}`;
    }
  }
  return headers;
}

export async function fetchGitHubProfile(username: string) {
  const db = loadDB();
  const cacheKey = username.toLowerCase();
  let cached = db.profilesCache[cacheKey];

  // Dynamically load profile from MongoDB Atlas if not in memory
  if (!cached && isMongoDBConnected()) {
    const mongoCached = await fetchProfileFromMongoDB(cacheKey);
    if (mongoCached) {
      db.profilesCache[cacheKey] = mongoCached;
      cached = mongoCached;
    }
  }

  if (cached && Date.now() - cached.cachedAt < 36e5) {
    return cached.data;
  }

  // Cache eviction of items older than 24 hours
  const now = Date.now();
  for (const [key, item] of Object.entries(db.profilesCache)) {
    if (now - item.cachedAt > 86400000) {
      delete db.profilesCache[key];
    }
  }

  const headers = getGitHubHeaders();
  if (cached && (cached as any).etag) {
    headers["If-None-Match"] = (cached as any).etag;
  }
  const profileRes = await fetch(`https://api.github.com/users/${username}`, { headers });

  if (profileRes.status === 304 && cached) {
    // 304 Not Modified — return cached data directly without consuming rate limit quota!
    return cached.data;
  }
  
  if (profileRes.status === 404) {
    const err: any = new Error("GitHub user not found.");
    err.status = 404;
    throw err;
  }
  
  if (!profileRes.ok) {
    if ((profileRes.status === 403 || profileRes.status === 429) && cached) {
      return cached.data;
    }
    throw new Error(`GitHub API returned status: ${profileRes.status}. Add GITHUB_TOKEN to .env for higher rate limits.`);
  }

  const githubUser = await profileRes.json();

  // Parallel fetch sub-resources for 5x faster profile generation
  const [prsRes, reposRes, contributionData, readmeRes, orgsRes, prListRes, folRes] = await Promise.all([
    fetch(`https://api.github.com/search/issues?q=author:${username}+type:pr`, { headers }).catch(() => null),
    fetch(`https://api.github.com/users/${username}/repos?per_page=100&sort=updated`, { headers }).catch(() => null),
    scrapeContributions(username).catch(() => ({ total: 0, cells: [] })),
    fetch(`https://raw.githubusercontent.com/${username}/${username}/main/README.md`).catch(() => null),
    fetch(`https://api.github.com/users/${username}/orgs`, { headers }).catch(() => null),
    fetch(`https://api.github.com/search/issues?q=author:${username}+type:pr&sort=updated&order=desc&per_page=5`, { headers }).catch(() => null),
    fetch(`https://api.github.com/users/${username}/followers?per_page=8`, { headers }).catch(() => null)
  ]);

  let realTotalPRs = 0;
  if (prsRes && prsRes.ok) {
    const prData = await prsRes.json().catch(() => ({}));
    realTotalPRs = prData.total_count || 0;
  }

  const repos = reposRes && reposRes.ok ? await reposRes.json().catch(() => []) : [];
  const readme = readmeRes && readmeRes.ok ? await readmeRes.text().catch(() => null) : null;
  const orgs = orgsRes && orgsRes.ok ? await orgsRes.json().catch(() => []) : [];
  const recentPRs = prListRes && prListRes.ok ? (await prListRes.json().catch(() => ({}))).items || [] : [];
  const followerList = folRes && folRes.ok ? await folRes.json().catch(() => []) : [];

  let totalStars = 0, totalForks = 0;
  const langMap: Record<string, number> = {};
  const formattedRepos = repos.map((repo: any) => {
    totalStars += repo.stargazers_count || 0;
    totalForks += repo.forks_count || 0;
    if (repo.language) langMap[repo.language] = (langMap[repo.language] || 0) + (repo.size || 1);
    return {
      id: repo.id, name: repo.name, description: repo.description,
      stars: repo.stargazers_count, forks: repo.forks_count,
      language: repo.language, size: repo.size,
      updatedAt: repo.updated_at, url: repo.html_url
    };
  });

  const totalLangSize = Object.values(langMap).reduce((a, b) => a + b, 0);
  const topLanguages = Object.entries(langMap).map(([name, value]) => ({
    name, value: Math.round(value / (totalLangSize || 1) * 100),
    color: "#cccccc"
  })).sort((a, b) => b.value - a.value).slice(0, 5);

  const monthMap: Record<string, number> = {};
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  for (const cell of (contributionData?.cells || [])) {
    const d = new Date(cell.date);
    if (isNaN(d.getTime())) continue;
    const mName = monthNames[d.getMonth()];
    monthMap[mName] = (monthMap[mName] || 0) + cell.count;
  }
  const monthlyCommits = monthNames.map((month) => ({ month, commits: monthMap[month] || 0 }));
  
  const totalCommits = contributionData?.total || (githubUser.public_repos * 12);
  const totalPRs = realTotalPRs || Math.max(0, Math.floor(githubUser.public_repos * 1.5 + totalStars * 0.1));

  // Calculate contribution streak
  let contributionStreak = 0;
  const sortedCells = [...(contributionData?.cells || [])].sort((a, b) => b.date.localeCompare(a.date));
  let streakStarted = false;
  for (const cell of sortedCells) {
    if (cell.count > 0) {
      streakStarted = true;
      contributionStreak++;
    } else if (streakStarted) {
      break;
    }
  }

  const followers = githubUser.followers || 0;
  const publicRepos = githubUser.public_repos || 0;
  const gitScore = followers * 3 + totalStars * 5 + publicRepos * 2 + totalCommits * 2 + totalPRs * 4;
  const developerLevel = getDevLevel(gitScore);

  const fullProfile = {
    username: githubUser.login, name: githubUser.name || githubUser.login,
    avatarUrl: githubUser.avatar_url, bio: githubUser.bio,
    company: githubUser.company, blog: githubUser.blog, location: githubUser.location,
    followers, following: githubUser.following || 0, publicRepos,
    createdAt: githubUser.created_at, gitScore, developerLevel,
    totalStars, totalForks, totalCommits, totalPRs, contributionStreak,
    readme, 
    orgs: Array.isArray(orgs) ? orgs.map((o: any) => ({ login: o.login, avatarUrl: o.avatar_url })) : [],
    recentPRs: Array.isArray(recentPRs) ? recentPRs.map((pr: any) => ({ title: pr.title, url: pr.html_url, state: pr.state, createdAt: pr.created_at })) : [],
    followerList: Array.isArray(followerList) ? followerList.map((f: any) => ({ login: f.login, avatarUrl: f.avatar_url })) : [],
    topLanguages, monthlyCommits, contributionCalendar: contributionData,
    repositories: formattedRepos
  };

  const etagHeader = profileRes.headers.get("etag") || undefined;
  db.profilesCache[cacheKey] = { data: fullProfile, cachedAt: Date.now(), etag: etagHeader } as any;
  db.recentSearches = [fullProfile.username, ...db.recentSearches.filter((u) => u.toLowerCase() !== cacheKey)].slice(0, 15);
  
  // Upsert to global database leaderboard (max 100 entries, persistent across all app users)
  upsertLeaderboardEntry({
    username: fullProfile.username,
    name: fullProfile.name,
    avatarUrl: fullProfile.avatarUrl,
    gitScore: fullProfile.gitScore,
    developerLevel: fullProfile.developerLevel,
    followers: fullProfile.followers,
    totalStars: fullProfile.totalStars,
    updatedAt: new Date().toISOString(),
    publicRepos: fullProfile.publicRepos,
    totalCommits: fullProfile.totalCommits,
    topLanguage: (fullProfile.topLanguages && fullProfile.topLanguages[0]) ? fullProfile.topLanguages[0].name : "JavaScript"
  });

  return fullProfile;
}

router.get("/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

router.get("/recent", (req, res) => {
  const db = loadDB();
  res.json(db.recentSearches.slice(0, 8));
});

router.get("/leaderboard", async (req, res) => {
  // Sync live database / local state
  const lbMap = await fetchLatestLeaderboardFromDB();
  let sortedMap = trimLeaderboard(lbMap, MAX_LEADERBOARD_COUNT);
  let list = Object.values(sortedMap).sort((a, b) => (a.rank || 999) - (b.rank || 999));
  
  const seedUsernames = ["torvalds", "gaearon", "yyx990803", "sindresorhus", "Suman0x", "ry", "tj", "defunkt", "octocat"];
  
  // Seed initial profiles only when database is cold / empty (< 8 entries)
  if (list.length < 8) {
    for (const u of seedUsernames) {
      if (!lbMap[u.toLowerCase()]) {
        try {
          await fetchGitHubProfile(u);
        } catch (e) {}
      }
    }
    const freshLbMap = await fetchLatestLeaderboardFromDB();
    sortedMap = trimLeaderboard(freshLbMap, MAX_LEADERBOARD_COUNT);
    list = Object.values(sortedMap).sort((a, b) => (a.rank || 999) - (b.rank || 999));
  }

  if (req.query.verbose === "true") {
    return res.json({
      maxCap: MAX_LEADERBOARD_COUNT,
      totalCount: list.length,
      isDatabaseConnected: isMongoDBConnected(),
      entries: list
    });
  }

  res.json(list);
});

// Endpoint to trigger background auto-refresh of stale leaderboard profiles
router.post("/leaderboard/refresh", async (req, res) => {
  const staleUsernames = getStaleLeaderboardUsernames(21600000); // 6 hours
  let refreshedCount = 0;
  
  // Non-blocking asynchronous refresh for up to 5 stale accounts per call
  const targetBatch = staleUsernames.slice(0, 5);
  for (const u of targetBatch) {
    try {
      await fetchGitHubProfile(u);
      refreshedCount++;
    } catch (e) {}
  }

  res.json({
    status: "ok",
    staleFound: staleUsernames.length,
    refreshed: refreshedCount,
    message: `Refreshed ${refreshedCount} stale global leaderboard profile(s).`
  });
});

router.get("/leaderboard/rank/:username", (req, res) => {
  const username = req.params.username.trim().toLowerCase();
  const db = loadDB();
  const sortedMap = trimLeaderboard(db.leaderboard, MAX_LEADERBOARD_COUNT);
  const entry = sortedMap[username];

  if (entry) {
    return res.json({
      ranked: true,
      rank: entry.rank,
      entry,
      totalRanked: Object.keys(sortedMap).length,
      maxCap: MAX_LEADERBOARD_COUNT
    });
  }

  res.json({
    ranked: false,
    message: "Developer is not currently in top 100 global leaderboard.",
    totalRanked: Object.keys(sortedMap).length,
    maxCap: MAX_LEADERBOARD_COUNT
  });
});

router.get("/profile/:username", apiLimiter, async (req, res) => {
  const username = req.params.username.trim();
  if (!username) return res.status(400).json({ error: "Username is required" });
  if (!isValidGitHubUsername(username)) {
    return res.status(400).json({ error: "Invalid GitHub username format." });
  }

  try {
    const profile = await fetchGitHubProfile(username);
    res.json(profile);
  } catch (err: any) {
    console.error("[Profile Fetch Error]", err?.message || err);
    res.status(err.status || 500).json({ error: err?.message || "An unexpected error occurred." });
  }
});

// Fallback coach reply generator for quota/offline states
function getFallbackCoachReply(message: string, profile: any): string {
  const msgLower = message.toLowerCase();
  const name = profile.name || profile.username || "Developer";
  const score = profile.gitScore || 0;
  const level = profile.developerLevel || "Engineer";
  const topLang = (profile.topLanguages && profile.topLanguages[0]) ? profile.topLanguages[0].name : "JavaScript";

  if (msgLower.includes("goal") || msgLower.includes("work") || msgLower.includes("project")) {
    return `Great focus, ${name}! With your GitScore of **${score.toLocaleString()} XP** (${level}), the best target for your career right now is building full-stack applications in **${topLang}** and shipping 1 production feature every week. Have you considered contributing to active open-source projects?`;
  }
  if (msgLower.includes("score") || msgLower.includes("level") || msgLower.includes("rank") || msgLower.includes("stat")) {
    return `Your GitPulse metrics: **${score.toLocaleString()} XP** (${level}). You have **${profile.publicRepos}** public repos, **${profile.totalStars}** stars, and **${profile.totalCommits}** total commits. Push daily commits and merge PRs to climb the global leaderboard! 🚀`;
  }
  if (msgLower.includes("language") || msgLower.includes("skill") || msgLower.includes("stack")) {
    return `Your top language is **${topLang}**! Adding TypeScript, Go, or Rust to your stack alongside your existing **${profile.publicRepos}** repositories will give your engineering profile a massive boost.`;
  }
  return `Hey @${profile.username}! I'm your AI Career Coach. With a GitScore of **${score.toLocaleString()} XP** (${level}), you have a solid foundation! Focus on building high-impact repositories in **${topLang}**, maintaining a daily commit streak, and contributing to open-source software. What's your current technical goal? 🎯`;
}

function getFallbackProfileInsight(profile: any): string {
  const topLang = (profile.topLanguages && profile.topLanguages[0]) ? profile.topLanguages[0].name : "TypeScript/JavaScript";
  return `### ⚡ Executive Code Review: @${profile.username}
- **Developer Rank**: ${profile.developerLevel} (${profile.gitScore} XP)
- **Primary Tech Stack**: ${topLang}
- **Key Metrics**: ${profile.totalCommits} commits | ${profile.totalPRs} PRs | ${profile.totalStars} stars

#### 🌟 Technical Strengths
- Solid GitHub repository presence with **${profile.publicRepos}** active repositories.
- Active developer footprint in **${topLang}**.

#### 🎯 Top 3 Career Growth Recommendations
1. **Open-Source Impact**: Submit PRs to high-visibility repositories in the **${topLang}** ecosystem.
2. **Commit Consistency**: Aim to maintain a consistent contribution streak week over week.
3. **Documentation**: Add clean README badges and live demo URLs to your pinned repositories.`;
}

// Insight endpoint
router.get("/profile/:username/insight", aiLimiter, async (req, res) => {
  const username = req.params.username.trim();
  const db = loadDB();
  const cached = db.profilesCache[username.toLowerCase()];
  if (!cached) return res.status(404).json({ error: "Profile not found" });
  if (cached.data.aiInsight) return res.json({ insight: cached.data.aiInsight });

  const profile = cached.data;
  const apiKey = process.env.GEMINI_API_KEY_INSIGHT || process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    const fallback = getFallbackProfileInsight(profile);
    cached.data.aiInsight = fallback;
    saveDB(db, username.toLowerCase());
    return res.json({ insight: fallback });
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const prompt = `You are GitPulse Senior Tech Lead AI. Analyze this GitHub profile and provide a concise, high-impact executive code review in Markdown format:
Developer Name: ${profile.name} (@${profile.username})
Developer Archetype: ${profile.developerLevel} (Score: ${profile.gitScore} XP)
Metrics: ${profile.totalCommits} total commits, ${profile.totalPRs} PRs merged, ${profile.totalStars} stars, ${profile.publicRepos} repos.
Top Languages: ${(profile.topLanguages || []).map((l: any) => `${l.name} (${l.value}%)`).join(", ") || "None"}
Active Streak: ${profile.contributionStreak || 0} days.

Highlight key technical strengths, potential growth areas, and 3 specific career tips.`;
    
    const response = await retryWithBackoff(() => ai.models.generateContent({
      model: "gemini-flash-lite-latest", contents: prompt
    }));
    
    const insight = response.text || getFallbackProfileInsight(profile);
    cached.data.aiInsight = insight;
    saveDB(db, username.toLowerCase());
    res.json({ insight });
  } catch (err: any) {
    console.warn("[AI Insight Warning - using fallback]", err?.message || err);
    const fallback = getFallbackProfileInsight(profile);
    cached.data.aiInsight = fallback;
    saveDB(db, username.toLowerCase());
    res.json({ insight: fallback });
  }
});

router.get("/profile/:username/repo/:reponame/insight", aiLimiter, async (req, res) => {
  const username = req.params.username.trim();
  const reponame = req.params.reponame.trim();

  if (!username || !reponame) return res.status(400).json({ error: "Username and repository name are required" });
  if (!isValidGitHubUsername(username)) return res.status(400).json({ error: "Invalid GitHub username format." });
  if (!isValidRepoName(reponame)) return res.status(400).json({ error: "Invalid repository name format." });

  const headers = getGitHubHeaders();

  try {
    const contentsRes = await fetch(`https://api.github.com/repos/${username}/${reponame}/contents`, { headers });
    if (contentsRes.status === 404) return res.status(404).json({ error: "Repository or files not found." });
    if (!contentsRes.ok) throw new Error(`GitHub contents returned status: ${contentsRes.status}`);

    const contents = await contentsRes.json();
    if (!Array.isArray(contents)) return res.status(400).json({ error: "Repository root contents is not a standard directory." });

    const candidates = contents.filter((item: any) => {
      if (item.type !== "file" || !item.download_url) return false;
      const lower = item.name.toLowerCase();
      return ["package.json", "tsconfig.json", "requirements.txt", "cargo.toml", "go.mod", "dockerfile", "index.js", "app.py", "main.py", ".gitignore"].includes(lower);
    }).slice(0, 2);

    const fetchedFiles = [];
    for (const file of candidates) {
      if (file.size > 50000) continue;
      try {
        const fileRes = await fetch(file.download_url, { headers });
        if (fileRes.ok) fetchedFiles.push({ name: file.name, content: (await fileRes.text()).slice(0, 6000) });
      } catch (e) {}
    }

    const defaultInsight = {
      grade: "A-",
      summary: `Repository "${reponame}" structure is well organized. Clean module setup and directory structure detected.`,
      bugs: [
        { title: "Strict Null Checking", severity: "low", description: "Ensure strict type checking is enabled in your configuration file.", file: "tsconfig.json / config", fix: "Add strict: true to compilerOptions." }
      ],
      problems: [
        { title: "Dependency Audit", category: "Security", description: "Run regular vulnerability scans on npm/pip packages.", solution: "Execute npm audit fix or dependabot updates." }
      ],
      tips: [
        "Add automated CI/CD GitHub Actions workflows for pull request verification.",
        "Include unit tests and code coverage reports in your repository README."
      ]
    };

    const apiKey = process.env.GEMINI_API_KEY_REPO || process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
      return res.json({ mocked: true, insight: defaultInsight });
    }

    try {
      const ai = new GoogleGenAI({ apiKey });
      const prompt = `You are an elite Tech Lead auditing the GitHub repository "${reponame}" owned by "${username}".
Project files preview:
${JSON.stringify(fetchedFiles)}

Analyze this repository's code architecture, security risks, potential bugs, and code smells, and return the response matching the specified JSON schema.`;

      const response = await retryWithBackoff(() => ai.models.generateContent({
        model: "gemini-flash-lite-latest", contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              bugs: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { title: { type: Type.STRING }, severity: { type: Type.STRING }, description: { type: Type.STRING }, file: { type: Type.STRING }, fix: { type: Type.STRING } } } },
              problems: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { title: { type: Type.STRING }, category: { type: Type.STRING }, description: { type: Type.STRING }, solution: { type: Type.STRING } } } },
              tips: { type: Type.ARRAY, items: { type: Type.STRING } },
              grade: { type: Type.STRING },
              summary: { type: Type.STRING }
            }
          }
        }
      }));

      const insight = JSON.parse(response.text || "{}");
      return res.json({ mocked: false, insight });
    } catch (aiErr) {
      console.warn("[Repo AI Warning - using fallback]", aiErr);
      return res.json({ mocked: true, insight: defaultInsight });
    }
  } catch (err: any) {
    console.error("[Repo AI Insight Error]", err?.message || err);
    res.status(500).json({ error: err?.message || "An unexpected error occurred while analyzing this repository." });
  }
});

router.post("/profile/:username/coach-chat", aiLimiter, async (req, res) => {
  const username = req.params.username.trim();
  const { message, history } = req.body;
  if (!message || typeof message !== "string" || !message.trim()) return res.status(400).json({ error: "Message is required" });
  if (!isValidGitHubUsername(username)) return res.status(400).json({ error: "Invalid GitHub username format." });

  const cleanMessage = sanitizeText(message, 1500);
  
  const db = loadDB();
  const cached = db.profilesCache[username.toLowerCase()];
  if (!cached) return res.status(404).json({ error: "Profile must be loaded first" });

  const profile = cached.data;
  const apiKey = process.env.GEMINI_API_KEY_COACH || process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return res.json({ reply: getFallbackCoachReply(cleanMessage, profile) });
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const systemPrompt = `You are GitPulse Senior AI Career Coach advising software developer ${profile.name} (@${profile.username}).
Their stats: GitScore ${profile.gitScore} XP, Developer Level: ${profile.developerLevel}, ${profile.publicRepos} repos, ${profile.totalCommits} commits, ${profile.totalPRs} PRs.
Provide encouraging, highly technical, actionable career advice in 2-4 short sentences using Markdown.`;

    // Sanitize chat history to ensure user-first ordering and valid roles
    const sanitizedHistory: { role: "user" | "model"; parts: { text: string }[] }[] = [];
    if (Array.isArray(history)) {
      for (const h of history.slice(-10)) {
        const role = h.role === "user" ? "user" : "model";
        const text = sanitizeText(String(h.content || ""), 1000);
        if (!text) continue;
        // Gemini chat history MUST start with a "user" turn
        if (sanitizedHistory.length === 0 && role === "model") continue;
        // Merge consecutive messages from same role
        if (sanitizedHistory.length > 0 && sanitizedHistory[sanitizedHistory.length - 1].role === role) {
          sanitizedHistory[sanitizedHistory.length - 1].parts[0].text += "\n" + text;
          continue;
        }
        sanitizedHistory.push({ role, parts: [{ text }] });
      }
    }

    const chat = ai.chats.create({
      model: "gemini-flash-lite-latest",
      config: { systemInstruction: systemPrompt },
      history: sanitizedHistory
    });

    const response = await retryWithBackoff(() => chat.sendMessage({ message: cleanMessage }));
    res.json({ reply: response.text || getFallbackCoachReply(cleanMessage, profile) });
  } catch (err: any) {
    console.warn("[Coach Chat Warning - using fallback]", err?.message || err);
    res.json({ reply: getFallbackCoachReply(cleanMessage, profile) });
  }
});

router.post("/profile/:username/coach-chat/stream", aiLimiter, async (req, res) => {
  const username = req.params.username.trim();
  const { message, history } = req.body;
  if (!message || typeof message !== "string" || !message.trim()) return res.status(400).json({ error: "Message is required" });
  if (!isValidGitHubUsername(username)) return res.status(400).json({ error: "Invalid GitHub username format." });

  const cleanMessage = sanitizeText(message, 1500);
  const db = loadDB();
  const cached = db.profilesCache[username.toLowerCase()];
  if (!cached) return res.status(404).json({ error: "Profile must be loaded first" });

  const profile = cached.data;

  // Set SSE Headers
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  const fallbackText = getFallbackCoachReply(cleanMessage, profile);
  const apiKey = process.env.GEMINI_API_KEY_COACH || process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    const words = fallbackText.split(" ");
    for (const word of words) {
      res.write(`data: ${JSON.stringify({ text: word + " " })}\n\n`);
      await new Promise(r => setTimeout(r, 20));
    }
    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    return res.end();
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const systemPrompt = `You are GitPulse Senior AI Career Coach advising software developer ${profile.name} (@${profile.username}).
Their stats: GitScore ${profile.gitScore} XP, Developer Level: ${profile.developerLevel}, ${profile.publicRepos} repos, ${profile.totalCommits} commits, ${profile.totalPRs} PRs.
Provide encouraging, highly technical, actionable career advice in 2-4 short sentences using Markdown.`;

    const sanitizedHistory: { role: "user" | "model"; parts: { text: string }[] }[] = [];
    if (Array.isArray(history)) {
      for (const h of history.slice(-10)) {
        const role = h.role === "user" ? "user" : "model";
        const text = sanitizeText(String(h.content || ""), 1000);
        if (!text) continue;
        if (sanitizedHistory.length === 0 && role === "model") continue;
        if (sanitizedHistory.length > 0 && sanitizedHistory[sanitizedHistory.length - 1].role === role) {
          sanitizedHistory[sanitizedHistory.length - 1].parts[0].text += "\n" + text;
          continue;
        }
        sanitizedHistory.push({ role, parts: [{ text }] });
      }
    }

    const chat = ai.chats.create({
      model: "gemini-flash-lite-latest",
      config: { systemInstruction: systemPrompt },
      history: sanitizedHistory
    });

    const streamResult = await chat.sendMessageStream({ message: cleanMessage });
    for await (const chunk of streamResult) {
      if (chunk.text) {
        res.write(`data: ${JSON.stringify({ text: chunk.text })}\n\n`);
      }
    }
    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err: any) {
    console.warn("[Coach Stream Warning - using fallback stream]", err?.message || err);
    const words = fallbackText.split(" ");
    for (const word of words) {
      res.write(`data: ${JSON.stringify({ text: word + " " })}\n\n`);
      await new Promise(r => setTimeout(r, 20));
    }
    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  }
});

export default router;

