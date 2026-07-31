import test from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import path from "path";
import os from "os";
import { loadDB, saveDB } from "../services/db.js";

test("saveDB persists data to the configured fallback file", async () => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "gitpulse-test-"));
  const dbFile = path.join(tempDir, "db.json");
  process.env.GITPULSE_DB_FILE = dbFile;

  const db = loadDB();
  db.recentSearches = ["octocat"];
  db.leaderboard = {
    octocat: {
      username: "octocat",
      name: "The Octocat",
      avatarUrl: "https://example.com/avatar.png",
      gitScore: 42,
      developerLevel: "Junior",
      followers: 10,
      totalStars: 3,
      updatedAt: "2025-01-01T00:00:00.000Z"
    }
  };

  saveDB(db);

  const saved = JSON.parse(fs.readFileSync(dbFile, "utf8"));
  assert.equal(saved.recentSearches[0], "octocat");
  assert.equal(saved.leaderboard.octocat.username, "octocat");
});
