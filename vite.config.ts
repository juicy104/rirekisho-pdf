import { cpSync, createReadStream, existsSync, statSync } from "node:fs";
import path from "node:path";
import { defineConfig, type Plugin } from "vite";

const MIME_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
};

function localAssets(): Plugin {
  const root = process.cwd();
  const assetsDir = path.join(root, "assets");

  return {
    name: "local-assets",
    configureServer(server) {
      server.middlewares.use("/assets", (req, res, next) => {
        const filePath = path.normalize(path.join(assetsDir, decodeURIComponent(req.url ?? "")));
        if (!filePath.startsWith(assetsDir)) {
          res.statusCode = 403;
          res.end("Forbidden");
          return;
        }
        if (!existsSync(filePath) || !statSync(filePath).isFile()) {
          next();
          return;
        }

        const ext = path.extname(filePath).toLowerCase();
        res.setHeader("Content-Type", MIME_TYPES[ext] ?? "application/octet-stream");
        createReadStream(filePath).pipe(res);
      });
    },
    writeBundle() {
      if (existsSync(assetsDir)) {
        cpSync(assetsDir, path.join(root, "dist", "resume", "assets"), { recursive: true });
      }
    },
  };
}

export default defineConfig({
  base: "./",
  plugins: [localAssets()],
});
