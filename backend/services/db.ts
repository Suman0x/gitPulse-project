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

  // Cap at max 100 entries and assign calculated rank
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

export async function initMongoDB() {
  const uri = getFormattedUri();
  if (!uri) {
    console.log("[Database] Local persistent mode active (MONGODB_URI not set).");
    return;
  }

  try {
    mongoClient = new MongoClient(uri, { serverSelectionTimeoutMS: 2500 });
    await mongoClient.connect();
    mongoDb = mongoClient.db("gitpulse");
    console.log("[Database] Connected to MongoDB Atlas successfully.");

    const metaColl = mongoDb.collection("appMeta");
    const metaData = await metaColl.findOne({ _id: "main_meta" as any });

    const profilesColl = mongoDb.collection("profiles");
    const profilesList = await profilesColl.find({}).toArray();

    const mongoProfilesCache: Record<string, { data: any; cachedAt: number }> = {};
    for (const item of profilesList) {
      if (item._id && item.data) {
        mongoProfilesCache[String(item._id)] = { data: item.data, cachedAt: item.cachedAt || Date.now() };
      }
    }

    const mergedLeaderboard = { ...(metaData?.leaderboard || {}), ...inMemoryDB.leaderboard };
    const trimmedLeaderboard = trimLeaderboard(mergedLeaderboard, MAX_LEADERBOARD_COUNT);

    inMemoryDB = {
      leaderboard: trimmedLeaderboard,
      recentSearches: Array.from(new Set([...(metaData?.recentSearches || []), ...inMemoryDB.recentSearches])).slice(0, 15),
      profilesCache: { ...mongoProfilesCache, ...inMemoryDB.profilesCache }
    };
    console.log(`[Database] Loaded real-time global leaderboard (${Object.keys(trimmedLeaderboard).length}/${MAX_LEADERBOARD_COUNT} entries) from MongoDB Atlas.`);
  } catch (err: any) {
    mongoClient = null;
    mongoDb = null;
    console.log("[Database] Real-time MongoDB fallback mode active.");
  }
}

let lastMongoSyncTime = 0;

export async function fetchLatestLeaderboardFromDB(): Promise<Record<string, LeaderboardEntry>> {
  if (mongoDb && Date.now() - lastMongoSyncTime > 15000) {
    try {
      const metaColl = mongoDb.collection("appMeta");
      const metaData = await metaColl.findOne({ _id: "main_meta" as any });
      if (metaData && metaData.leaderboard) {
        const merged = { ...metaData.leaderboard, ...inMemoryDB.leaderboard };
        inMemoryDB.leaderboard = trimLeaderboard(merged, MAX_LEADERBOARD_COUNT);
        lastMongoSyncTime = Date.now();
      }
    } catch (e) {
      // Ignore transient query error and use inMemoryDB
    }
  }
  return inMemoryDB.leaderboard;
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
  // Always trim leaderboard to MAX_LEADERBOARD_COUNT (100) before saving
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
        { $set: { data: value.data, cachedAt: value.cachedAt } },
        { upsert: true }
      ).catch((err: any) => console.error("[MongoDB Profile Save Warning]", err?.message || err));
    }
  }
}

export function upsertLeaderboardEntry(entry: LeaderboardEntry): LeaderboardEntry[] {
  const db = loadDB();
  const key = entry.username.toLowerCase();
  
  db.leaderboard[key] = {
    username: entry.username,
    name: entry.name || entry.username,
    avatarUrl: entry.avatarUrl,
    gitScore: entry.gitScore || 0,
    developerLevel: entry.developerLevel || "Vanguard",
    followers: entry.followers || 0,
    totalStars: entry.totalStars || 0,
    updatedAt: new Date().toISOString(),
    publicRepos: entry.publicRepos || 0,
    totalCommits: entry.totalCommits || 0,
    topLanguage: entry.topLanguage || "JavaScript"
  };

  // Trim to top 100 global
  db.leaderboard = trimLeaderboard(db.leaderboard, MAX_LEADERBOARD_COUNT);
  saveDB(db);

  return Object.values(db.leaderboard).sort((a, b) => (a.rank || 999) - (b.rank || 999));
}


