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

export async function initMongoDB() {
  const uri = getFormattedUri();
  if (!uri) {
    console.log("[Database] Real-time mode active.");
    return;
  }

  try {
    mongoClient = new MongoClient(uri, { serverSelectionTimeoutMS: 2000 });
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

    inMemoryDB = {
      leaderboard: { ...(metaData?.leaderboard || {}), ...inMemoryDB.leaderboard },
      recentSearches: Array.from(new Set([...(metaData?.recentSearches || []), ...inMemoryDB.recentSearches])).slice(0, 15),
      profilesCache: { ...mongoProfilesCache, ...inMemoryDB.profilesCache }
    };
    console.log("[Database] Loaded real-time metadata from MongoDB Atlas.");
  } catch (err: any) {
    mongoClient = null;
    mongoDb = null;
    console.log("[Database] Real-time mode active.");
  }
}

export function loadDB(): LocalDB {
  if (!inMemoryDB.leaderboard || !inMemoryDB.recentSearches || !inMemoryDB.profilesCache) {
    inMemoryDB = createDefaultDB();
  }
  return inMemoryDB;
}

export function saveDB(db: LocalDB, modifiedProfileKey?: string) {
  inMemoryDB = {
    leaderboard: db.leaderboard || {},
    recentSearches: db.recentSearches || [],
    profilesCache: db.profilesCache || {}
  };

  if (mongoDb) {
    const metaColl = mongoDb.collection("appMeta");
    metaColl.updateOne(
      { _id: "main_meta" as any },
      { $set: { leaderboard: inMemoryDB.leaderboard, recentSearches: inMemoryDB.recentSearches } },
      { upsert: true }
    ).catch(() => {});

    const profilesColl = mongoDb.collection("profiles");
    if (modifiedProfileKey && inMemoryDB.profilesCache[modifiedProfileKey]) {
      const value = inMemoryDB.profilesCache[modifiedProfileKey];
      profilesColl.updateOne(
        { _id: modifiedProfileKey as any },
        { $set: { data: value.data, cachedAt: value.cachedAt } },
        { upsert: true }
      ).catch(() => {});
    }
  }
}
