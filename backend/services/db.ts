import { MongoClient } from "mongodb";
import fs from "fs";
import path from "path";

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
}

export interface LocalDB {
  leaderboard: Record<string, LeaderboardEntry>;
  recentSearches: string[];
  profilesCache: Record<string, { data: any; cachedAt: number }>;
}

function createDefaultDB(): LocalDB {
  return {
    leaderboard: {},
    recentSearches: [],
    profilesCache: {}
  };
}

// Initialize in-memory DB immediately from disk fallback so server requests during startup never see an uninitialized DB
let inMemoryDB: LocalDB = readPersistedDB() || createDefaultDB();

function getDbFilePath(): string {
  return process.env.GITPULSE_DB_FILE || path.join(process.cwd(), ".gitpulse-db.json");
}

function ensureDbFilePath(filePath: string) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
}

function readPersistedDB(): LocalDB | null {
  const filePath = getDbFilePath();
  if (!fs.existsSync(filePath)) return null;

  try {
    const raw = fs.readFileSync(filePath, "utf8");
    if (!raw.trim()) return null;
    const parsed = JSON.parse(raw);
    return {
      leaderboard: parsed.leaderboard || {},
      recentSearches: parsed.recentSearches || [],
      profilesCache: parsed.profilesCache || {}
    };
  } catch (err) {
    console.error("Failed to read local DB fallback file:", err);
    return null;
  }
}

function writePersistedDB(db: LocalDB) {
  const filePath = getDbFilePath();
  ensureDbFilePath(filePath);
  fs.writeFileSync(filePath, JSON.stringify(db, null, 2));
}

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

export async function initMongoDB() {
  const uri = getFormattedUri();
  if (!uri) {
    console.log("No MONGODB_URI set; using local JSON persistence fallback.");
    return;
  }

  try {
    mongoClient = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
    await mongoClient.connect();
    mongoDb = mongoClient.db("gitpulse");
    console.log("Connected to MongoDB Atlas successfully");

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

    inMemoryDB = {
      leaderboard: { ...(metaData?.leaderboard || {}), ...inMemoryDB.leaderboard },
      recentSearches: Array.from(new Set([...(metaData?.recentSearches || []), ...inMemoryDB.recentSearches])).slice(0, 15),
      profilesCache: { ...mongoProfilesCache, ...inMemoryDB.profilesCache }
    };
    writePersistedDB(inMemoryDB);
    console.log("Loaded metadata and profiles from MongoDB Atlas");
  } catch (err: any) {
    console.error("MongoDB Atlas connection unavailable; using local JSON fallback:", err?.message || err);
  }
}

export function loadDB(): LocalDB {
  if (!inMemoryDB.leaderboard || !inMemoryDB.recentSearches || !inMemoryDB.profilesCache) {
    inMemoryDB = readPersistedDB() || createDefaultDB();
  }
  return inMemoryDB;
}

export function saveDB(db: LocalDB, modifiedProfileKey?: string) {
  inMemoryDB = {
    leaderboard: db.leaderboard || {},
    recentSearches: db.recentSearches || [],
    profilesCache: db.profilesCache || {}
  };
  writePersistedDB(inMemoryDB);

  if (mongoDb) {
    const metaColl = mongoDb.collection("appMeta");
    metaColl.updateOne(
      { _id: "main_meta" as any },
      { $set: { leaderboard: inMemoryDB.leaderboard, recentSearches: inMemoryDB.recentSearches } },
      { upsert: true }
    ).catch((err: any) => console.error("Error saving metadata to MongoDB:", err?.message || err));

    const profilesColl = mongoDb.collection("profiles");
    if (modifiedProfileKey && inMemoryDB.profilesCache[modifiedProfileKey]) {
      // Optimize: Only write the single profile that was added/updated
      const value = inMemoryDB.profilesCache[modifiedProfileKey];
      profilesColl.updateOne(
        { _id: modifiedProfileKey as any },
        { $set: { data: value.data, cachedAt: value.cachedAt } },
        { upsert: true }
      ).catch((err: any) => console.error(`Error saving profile ${modifiedProfileKey} to MongoDB:`, err?.message || err));
    } else if (!modifiedProfileKey) {
      for (const [key, value] of Object.entries(inMemoryDB.profilesCache)) {
        profilesColl.updateOne(
          { _id: key as any },
          { $set: { data: value.data, cachedAt: value.cachedAt } },
          { upsert: true }
        ).catch((err: any) => console.error(`Error saving profile ${key} to MongoDB:`, err?.message || err));
      }
    }
  }
}
