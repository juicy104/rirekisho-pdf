import { createReadStream, existsSync, renameSync, statSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";
import { chromium } from "playwright";
import { build as viteBuild } from "vite";

const args = process.argv.slice(2);
const generatePdf = args.includes("--pdf");
const root = process.cwd();
const outputDir = path.join(root, "dist", "resume");
const htmlPath = path.join(outputDir, "resume.html");
const pdfPath = path.join(outputDir, "resume.pdf");
const port = 4173;

const MIME_TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
};

async function buildHtml() {
  await viteBuild({
    root,
    build: {
      outDir: outputDir,
      emptyOutDir: true,
    },
  });

  const indexPath = path.join(outputDir, "index.html");
  if (existsSync(indexPath)) {
    renameSync(indexPath, htmlPath);
  }
  console.log(`✓ HTML: ${htmlPath}`);
}

async function generatePdfFromHtml() {
  const server = createServer((req, res) => {
    const requestedPath = decodeURIComponent(new URL(req.url ?? "/", `http://127.0.0.1:${port}`).pathname);
    const relativePath = requestedPath === "/" ? "resume.html" : requestedPath.slice(1);
    const filePath = path.normalize(path.join(outputDir, relativePath));

    if (!filePath.startsWith(outputDir) || !existsSync(filePath) || !statSync(filePath).isFile()) {
      res.statusCode = 404;
      res.end("Not found");
      return;
    }

    res.setHeader("Content-Type", MIME_TYPES[path.extname(filePath).toLowerCase()] ?? "application/octet-stream");
    createReadStream(filePath).pipe(res);
  });

  await new Promise<void>((resolve) => server.listen(port, "127.0.0.1", resolve));

  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 794, height: 1123 } });
  try {
    await page.goto(`http://127.0.0.1:${port}/resume.html`, { waitUntil: "networkidle" });
    await page.waitForSelector(".page");
    await page.pdf({
      path: pdfPath,
      format: "A4",
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: "0", right: "0", bottom: "0", left: "0" },
    });
    console.log(`✓ PDF: ${pdfPath}`);
  } finally {
    await browser.close();
    server.close();
  }
}

async function main() {
  await mkdir(outputDir, { recursive: true });
  await buildHtml();
  if (generatePdf) {
    await generatePdfFromHtml();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
