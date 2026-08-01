import { MongoClient } from "mongodb";

let mongoClient: MongoClient | null = null;
let mongoDb: any = null;

export interface LeaderboardEntry {
  username: string;
  name: string;
  avatarUrl: string;
  gitScore: number;
  developerLevel: string;
  followers: number;
  totalStars: number;
  updatedAt: string;
  rank?: number;
  publicRepos?: number;
  totalCommits?: number;
  topLanguage?: string;
}

export interface LocalDB {
  leaderboard: Record<string, LeaderboardEntry>;
  recentSearches: string[];
  profilesCache: Record<string, { data: any; cachedAt: number }>;
}

export const MAX_LEADERBOARD_COUNT = 500;

export function trimLeaderboard(
  leaderboard: Record<string, LeaderboardEntry>,
  maxCount: number = MAX_LEADERBOARD_COUNT
): Record<string, LeaderboardEntry> {
  const entries = Object.values(leaderboard || {});
  
  // Sort by gitScore descending (secondary tiebreakers: followers, stars)
  entries.sort((a, b) => {
    if (b.gitScore !== a.gitScore) return b.gitScore - a.gitScore;
    if (b.followers !== a.followers) return b.followers - a.followers;
    return b.totalStars - a.totalStars;
  });

  // Cap at max count and assign calculated rank
  const trimmedEntries = entries.slice(0, maxCount).map((entry, idx) => ({
    ...entry,
    rank: idx + 1
  }));

  const trimmedMap: Record<string, LeaderboardEntry> = {};
  for (const entry of trimmedEntries) {
    trimmedMap[entry.username.toLowerCase()] = entry;
  }
  return trimmedMap;
}

function createDefaultDB(): LocalDB {
  return {
    leaderboard: {},
    recentSearches: [],
    profilesCache: {}
  };
}

let inMemoryDB: LocalDB = createDefaultDB();

function getFormattedUri(): string | null {
  let mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) return null;
  if (mongoUri.lastIndexOf('@') !== mongoUri.indexOf('@')) {
    const lastAt = mongoUri.lastIndexOf('@');
    const beforeLastAt = mongoUri.substring(0, lastAt);
    const afterLastAt = mongoUri.substring(lastAt);
    mongoUri = beforeLastAt.replace(/@/g, '%40') + afterLastAt;
  }
  return mongoUri;
}

export function isMongoDBConnected(): boolean {
  return mongoDb !== null;
}

export async function initMongoDB(retries = 3, delayMs = 1500): Promise<boolean> {
  const uri = getFormattedUri();
  if (!uri) {
    console.log("[Database] Local in-memory mode active (MONGODB_URI not configured). Set MONGODB_URI to persist profiles dynamically in MongoDB Atlas.");
    return false;
  }

  try {
    mongoClient = new MongoClient(uri, { 
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 5000,
      maxPoolSize: 10,
      minPoolSize: 1,
      retryWrites: true
    });
    await mongoClient.connect();
    mongoDb = mongoClient.db("gitpulse");

    // Ping to verify connection health
    await mongoDb.command({ ping: 1 });
    console.log("[Database] Connected to MongoDB Atlas successfully.");

    const metaColl = mongoDb.collection("appMeta");
    const metaData = await metaColl.findOne({ _id: "main_meta" as any });

    const profilesColl = mongoDb.collection("profiles");
    const profilesList = await profilesColl.find({}).toArray();

    const mongoProfilesCache: Record<string, { data: any; cachedAt: number }> = {};
    const mongoLBFromProfiles: Record<string, LeaderboardEntry> = {};

    for (const item of profilesList) {
      if (item._id && item.data) {
        const key = String(item._id).toLowerCase();
        mongoProfilesCache[key] = { data: item.data, cachedAt: item.cachedAt || Date.now() };
        
        const p = item.data;
        if (p && p.username) {
          mongoLBFromProfiles[key] = {
            username: p.username,
            name: p.name || p.username,
            avatarUrl: p.avatarUrl,
            gitScore: p.gitScore || 0,
            developerLevel: p.developerLevel || "Vanguard",
            followers: p.followers || 0,
            totalStars: p.totalStars || 0,
            updatedAt: item.cachedAt ? new Date(item.cachedAt).toISOString() : new Date().toISOString(),
            publicRepos: p.publicRepos || 0,
            totalCommits: p.totalCommits || 0,
            topLanguage: (p.topLanguages && p.topLanguages[0]) ? p.topLanguages[0].name : "JavaScript"
          };
        }
      }
    }

    const mergedLeaderboard = { ...(metaData?.leaderboard || {}), ...mongoLBFromProfiles, ...inMemoryDB.leaderboard };
    const trimmedLeaderboard = trimLeaderboard(mergedLeaderboard, MAX_LEADERBOARD_COUNT);

    inMemoryDB = {
      leaderboard: trimmedLeaderboard,
      recentSearches: Array.from(new Set([...(metaData?.recentSearches || []), ...inMemoryDB.recentSearches])).slice(0, 15),
      profilesCache: { ...mongoProfilesCache, ...inMemoryDB.profilesCache }
    };
    console.log(`[Database] Loaded real-time global leaderboard (${Object.keys(trimmedLeaderboard).length}/${MAX_LEADERBOARD_COUNT} entries) & ${Object.keys(mongoProfilesCache).length} full profiles from MongoDB Atlas.`);
    return true;
  } catch (err: any) {
    mongoClient = null;
    mongoDb = null;
    if (retries > 0) {
      console.warn(`[Database] MongoDB connection attempt failed (${err?.message || err}). Retrying in ${delayMs}ms... (${retries} retries left)`);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
      return initMongoDB(retries - 1, delayMs * 1.5);
    }
    console.error("[Database Warning] Could not connect to MongoDB Atlas after multiple retries. Using fallback mode.");
    return false;
  }
}

let lastMongoSyncTime = 0;

export async function fetchLatestLeaderboardFromDB(): Promise<Record<string, LeaderboardEntry>> {
  if (mongoDb && Date.now() - lastMongoSyncTime > 10000) {
    try {
      const metaColl = mongoDb.collection("appMeta");
      const metaData = await metaColl.findOne({ _id: "main_meta" as any });

      const profilesColl = mongoDb.collection("profiles");
      const profilesList = await profilesColl.find({}).toArray();

      const mongoLB: Record<string, LeaderboardEntry> = { ...(metaData?.leaderboard || {}) };

      for (const item of profilesList) {
        if (item.data && item.data.username) {
          const key = String(item.data.username).toLowerCase();
          const p = item.data;
          mongoLB[key] = {
            username: p.username,
            name: p.name || p.username,
            avatarUrl: p.avatarUrl,
            gitScore: p.gitScore || 0,
            developerLevel: p.developerLevel || "Vanguard",
            followers: p.followers || 0,
            totalStars: p.totalStars || 0,
            updatedAt: item.cachedAt ? new Date(item.cachedAt).toISOString() : new Date().toISOString(),
            publicRepos: p.publicRepos || 0,
            totalCommits: p.totalCommits || 0,
            topLanguage: (p.topLanguages && p.topLanguages[0]) ? p.topLanguages[0].name : "JavaScript"
          };
        }
      }

      const merged = { ...mongoLB, ...inMemoryDB.leaderboard };
      inMemoryDB.leaderboard = trimLeaderboard(merged, MAX_LEADERBOARD_COUNT);
      lastMongoSyncTime = Date.now();
    } catch (e) {
      // Ignore transient query error and use inMemoryDB
    }
  }
  return inMemoryDB.leaderboard;
}

export async function fetchProfileFromMongoDB(usernameKey: string): Promise<{ data: any; cachedAt: number } | null> {
  if (mongoDb) {
    try {
      const profilesColl = mongoDb.collection("profiles");
      const doc = await profilesColl.findOne({ _id: usernameKey as any });
      if (doc && doc.data) {
        return { data: doc.data, cachedAt: doc.cachedAt || Date.now() };
      }
    } catch (e) {
      console.error("[MongoDB Profile Fetch Error]", e);
    }
  }
  return null;
}

export function getStaleLeaderboardUsernames(maxAgeMs: number = 21600000): string[] {
  const now = Date.now();
  const stale: string[] = [];
  for (const entry of Object.values(inMemoryDB.leaderboard)) {
    const updated = new Date(entry.updatedAt || 0).getTime();
    if (isNaN(updated) || now - updated > maxAgeMs) {
      stale.push(entry.username);
    }
  }
  return stale;
}

export function loadDB(): LocalDB {
  if (!inMemoryDB.leaderboard || !inMemoryDB.recentSearches || !inMemoryDB.profilesCache) {
    inMemoryDB = createDefaultDB();
  }
  return inMemoryDB;
}

export function saveDB(db: LocalDB, modifiedProfileKey?: string) {
  // Always trim leaderboard to MAX_LEADERBOARD_COUNT before saving
  const trimmedLB = trimLeaderboard(db.leaderboard || {}, MAX_LEADERBOARD_COUNT);

  inMemoryDB = {
    leaderboard: trimmedLB,
    recentSearches: db.recentSearches || [],
    profilesCache: db.profilesCache || {}
  };

  lastMongoSyncTime = Date.now();

  if (mongoDb) {
    const metaColl = mongoDb.collection("appMeta");
    metaColl.updateOne(
      { _id: "main_meta" as any },
      { $set: { leaderboard: inMemoryDB.leaderboard, recentSearches: inMemoryDB.recentSearches, updatedAt: new Date().toISOString() } },
      { upsert: true }
    ).catch((err: any) => console.error("[MongoDB Save Warning]", err?.message || err));

    const profilesColl = mongoDb.collection("profiles");
    if (modifiedProfileKey && inMemoryDB.profilesCache[modifiedProfileKey]) {
      const value = inMemoryDB.profilesCache[modifiedProfileKey];
      profilesColl.updateOne(
        { _id: modifiedProfileKey as any },
        { $set: { data: value.data, cachedAt: value.cachedAt, updatedAt: new Date().toISOString() } },
        { upsert: true }
      ).catch((err: any) => console.error("[MongoDB Profile Save Warning]", err?.message || err));
    }
  }
}

export function upsertLeaderboardEntry(entry: LeaderboardEntry): LeaderboardEntry[] {
  const db = loadDB();
  const key = entry.username.toLowerCase();
  const existing = db.leaderboard[key];
  
  // Protect existing metrics against downgrades caused by partial API failures or rate limits
  const newGitScore = Math.max(entry.gitScore || 0, existing?.gitScore || 0);
  const totalStars = Math.max(entry.totalStars || 0, existing?.totalStars || 0);
  const totalCommits = Math.max(entry.totalCommits || 0, existing?.totalCommits || 0);
  const publicRepos = Math.max(entry.publicRepos || 0, existing?.publicRepos || 0);
  const followers = Math.max(entry.followers || 0, existing?.followers || 0);

  db.leaderboard[key] = {
    username: entry.username,
    name: entry.name || existing?.name || entry.username,
    avatarUrl: entry.avatarUrl || existing?.avatarUrl || "",
    gitScore: newGitScore,
    developerLevel: (entry.developerLevel && newGitScore === entry.gitScore) ? entry.developerLevel : (existing?.developerLevel || entry.developerLevel || "Vanguard"),
    followers: followers,
    totalStars: totalStars,
    updatedAt: new Date().toISOString(),
    publicRepos: publicRepos,
    totalCommits: totalCommits,
    topLanguage: entry.topLanguage || existing?.topLanguage || "JavaScript"
  };

  // Trim to top global max cap
  db.leaderboard = trimLeaderboard(db.leaderboard, MAX_LEADERBOARD_COUNT);
  saveDB(db);

  return Object.values(db.leaderboard).sort((a, b) => (a.rank || 999) - (b.rank || 999));
}
