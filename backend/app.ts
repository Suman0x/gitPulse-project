import express from "express";
import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import compression from "compression";
import apiRouter from "./routes/api.js";
import { initMongoDB, loadDB, saveDB } from "./services/db.js";

const envPaths = [path.join(process.cwd(), ".env"), path.join(process.cwd(), "..", ".env")];
const envPath = envPaths.find((p) => fs.existsSync(p));
dotenv.config({ path: envPath || envPaths[0] });

const app = express();

app.set("trust proxy", 1);
app.disable("x-powered-by");
app.use(compression());
app.use(express.json({ limit: "100kb" }));

// Strict Security Headers & CORS Middleware
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("X-XSS-Protection", "1; mode=block");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https: blob:; connect-src 'self' https: ws: wss:;"
  );
  next();
});

// Cold-start database init with MongoDB connection guarantee
initMongoDB(3, 1500).then(async (connected) => {
  const initialDB = loadDB();
  saveDB(initialDB);
  
  if (connected) {
    console.log("[GitPulse] MongoDB Atlas database active. All user profiles and leaderboard entries are persisted in real time.");
  }
  
  // Seed featured profiles into database on startup if missing
  const seedUsernames = ["torvalds", "gaearon", "yyx990803", "sindresorhus", "Suman0x", "ry", "tj", "defunkt", "octocat"];
  const missingSeeds = seedUsernames.filter(u => !initialDB.leaderboard[u.toLowerCase()]);
  if (missingSeeds.length > 0) {
    const { fetchGitHubProfile } = await import("./routes/api.js");
    for (const u of missingSeeds) {
      try {
        await fetchGitHubProfile(u);
      } catch (e) {}
    }
  }
});

// API Routes
app.use("/api", apiRouter);

// Global Error Handler Middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error("[Server Error]", err.message || err);
  res.status(err.status || 500).json({
    error: process.env.NODE_ENV === "production" 
      ? "An unexpected internal server error occurred." 
      : err.message || "Internal server error"
  });
});

export default app;
