import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || "0.0.0.0";
const ROOT = path.dirname(fileURLToPath(import.meta.url));

app.disable("x-powered-by");

app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  next();
});

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok", service: "ByteTree website", runtime: "Node.js" });
});

app.use(express.static(ROOT, {
  extensions: ["html"],
  etag: true,
  lastModified: true,
  setHeaders(res, filePath) {
    if (filePath.endsWith(".html")) {
      res.setHeader("Cache-Control", "no-cache");
    } else if (filePath.endsWith(path.sep + "hero-sequence.mp4") || filePath.endsWith(path.sep + "hero-poster.webp")) {
      res.setHeader("Cache-Control", "public, max-age=86400");
    } else {
      res.setHeader("Cache-Control", "public, max-age=3600");
    }
  }
}));

app.use((_req, res) => {
  res.status(404).type("text").send("Page not found.");
});

app.listen(PORT, HOST, () => {
  console.log("ByteTree is running at http://localhost:" + PORT);
});
