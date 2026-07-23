import express from "express";
import http from "http";
import path from "path";
import { createServer as createViteServer } from "vite";
import app from "./app.js";

const START_PORT = Number(process.env.PORT || process.env.DEV_PORT) || 3000;
const MAX_PORT_RETRIES = 5;

async function startServer() {
  const server = http.createServer(app);

  // Setup Vite Dev Middleware in Development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: { server }
      },
      root: path.join(process.cwd(), "frontend"),
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  tryListen(server, START_PORT, 0);
}

function tryListen(server: http.Server, port: number, attempt: number) {
  server.removeAllListeners("error");
  server.removeAllListeners("listening");

  server.once("listening", () => {
    console.log(`GitPulse Server running on http://localhost:${port}`);
  });

  server.once("error", (error: any) => {
    if (error && error.code === "EADDRINUSE") {
      const nextPort = port + 1;
      if (attempt + 1 < MAX_PORT_RETRIES) {
        console.warn(`Port ${port} is already in use. Trying http://localhost:${nextPort}...`);
        tryListen(server, nextPort, attempt + 1);
        return;
      }
      console.error(`Port ${port} is already in use and no fallback ports are available.`);
      process.exit(1);
    }

    console.error("[Server] Unexpected listen error:", error);
    process.exit(1);
  });

  server.listen(port, "0.0.0.0");
}

startServer();

