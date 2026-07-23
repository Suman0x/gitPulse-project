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

let inMemoryDB: LocalDB = {
  leaderboard: {},
  recentSearches: [],
  profilesCache: {}
};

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
    console.log("No MONGODB_URI set; using fast in-memory database storage.");
    return;
  }

  try {
    mongoClient = new MongoClient(uri);
    await mongoClient.connect();
    mongoDb = mongoClient.db("gitpulse");
    console.log("Connected to MongoDB Atlas successfully");

    const metaColl = mongoDb.collection("appMeta");
    const metaData = await metaColl.findOne({ _id: "main_meta" });

    const profilesColl = mongoDb.collection("profiles");
    const profilesList = await profilesColl.find({}).toArray();

    const profilesCache: Record<string, { data: any; cachedAt: number }> = {};
    for (const item of profilesList) {
      if (item._id && item.data) {
        profilesCache[item._id] = { data: item.data, cachedAt: item.cachedAt || Date.now() };
      }
    }

    inMemoryDB = {
      leaderboard: metaData?.leaderboard || {},
      recentSearches: metaData?.recentSearches || [],
      profilesCache
    };
    console.log("Loaded metadata and profiles from MongoDBAtlas");
  } catch (err) {
    console.error("Failed to connect to MongoDB, running with in-memory database:", err);
  }
}

export function loadDB(): LocalDB {
  return inMemoryDB;
}

export function saveDB(db: LocalDB) {
  inMemoryDB = db;

  if (mongoDb) {
    const metaColl = mongoDb.collection("appMeta");
    metaColl.updateOne(
      { _id: "main_meta" },
      { $set: { leaderboard: db.leaderboard, recentSearches: db.recentSearches } },
      { upsert: true }
    ).catch((err: any) => console.error("Error saving metadata to MongoDB:", err));

    const profilesColl = mongoDb.collection("profiles");
    for (const [key, value] of Object.entries(db.profilesCache)) {
      profilesColl.updateOne(
        { _id: key },
        { $set: { data: value.data, cachedAt: value.cachedAt } },
        { upsert: true }
      ).catch((err: any) => console.error(`Error saving profile ${key} to MongoDB:`, err));
    }
  }
}
