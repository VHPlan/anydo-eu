import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";

const PORT = 3124;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const OUT_DIR = path.join(process.cwd(), "docs", "audits", "lighthouse");
fs.mkdirSync(OUT_DIR, { recursive: true });

async function waitForServer(url, timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

const chromePath = chromium.executablePath();
console.log("Using Chromium executable:", chromePath);

const server = spawn(
  process.platform === "win32" ? "cmd.exe" : "npx",
  process.platform === "win32"
    ? ["/c", "npx", "next", "start", "-H", "127.0.0.1", "-p", String(PORT)]
    : ["next", "start", "-H", "127.0.0.1", "-p", String(PORT)],
  { stdio: "pipe" }
);

try {
  await waitForServer(`${BASE_URL}/en`);
  console.log(`Production server ready at ${BASE_URL}`);

  const locales = ["en", "de", "ro"];
  const modes = ["desktop", "mobile"];
  const summary = [];

  for (const locale of locales) {
    for (const mode of modes) {
      const url = `${BASE_URL}/${locale}`;
      const outputBase = path.join(OUT_DIR, `${locale}-${mode}`);
      const args = [
        "--yes",
        "lighthouse",
        url,
        "--output=json",
        "--output=html",
        `--output-path=${outputBase}`,
        "--chrome-flags=--headless=new --no-sandbox --disable-gpu",
        "--quiet",
      ];
      if (mode === "desktop") {
        args.push("--preset=desktop");
      }

      console.log(`Running Lighthouse: ${locale.toUpperCase()} (${mode})...`);
      const res = spawnSync(
        process.platform === "win32" ? "cmd.exe" : "npx",
        process.platform === "win32" ? ["/c", "npx", ...args] : args,
        {
          env: { ...process.env, CHROME_PATH: chromePath },
          stdio: "inherit",
        }
      );

      if (res.status !== 0) {
        throw new Error(`Lighthouse failed for ${locale}-${mode} with code ${res.status}`);
      }

      const jsonPath = `${outputBase}.report.json`;
      const report = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
      const cats = report.categories;
      summary.push({
        locale: locale.toUpperCase(),
        mode,
        performance: Math.round((cats.performance?.score ?? 0) * 100),
        accessibility: Math.round((cats.accessibility?.score ?? 0) * 100),
        bestPractices: Math.round((cats["best-practices"]?.score ?? 0) * 100),
        seo: Math.round((cats.seo?.score ?? 0) * 100),
      });
    }
  }

  console.log("\n=== LIGHTHOUSE MEASURED SCORES ===");
  console.table(summary);
  fs.writeFileSync(
    path.join(OUT_DIR, "summary.json"),
    JSON.stringify(summary, null, 2),
    "utf8"
  );
} finally {
  if (process.platform === "win32" && server.pid) {
    spawnSync("taskkill", ["/pid", String(server.pid), "/T", "/F"], { stdio: "ignore" });
  } else {
    server.kill("SIGTERM");
  }
}
