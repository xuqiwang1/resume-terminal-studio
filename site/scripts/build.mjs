import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// GitHub assigns this project site to the user site's custom domain.
// xuqiwang1.github.io has CNAME xuqiwang.me, so the project path is:
// https://xuqiwang.me/resume-terminal-studio/
// https://xuqiwang1.github.io/resume-terminal-studio/ 301s there today, and that
// path 404s until the owner publishes this build onto the domain.
const SITE_URL = "https://xuqiwang.me/resume-terminal-studio/";
const REPO_URL = "https://github.com/xuqiwang1/resume-terminal-studio";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const siteDir = join(scriptDir, "..");
const rootDir = join(siteDir, "..");
const outDir = join(rootDir, "site-dist");

const pkg = JSON.parse(await readFile(join(rootDir, "package.json"), "utf8"));
const html = await readFile(join(siteDir, "index.html"), "utf8");

const required = [
  'lang="zh-CN"',
  `rel="canonical" href="${SITE_URL}"`,
  `property="og:url" content="${SITE_URL}"`,
  `property="og:image" content="${SITE_URL}assets/demo-patch-flow-poster.png"`,
  `"softwareVersion": "${pkg.version}"`,
  '"name": "Xu Qiwang"',
  '"operatingSystem": "macOS"',
  "local A4 resume editor",
  "no cloud upload",
  "AI edits require confirmation",
  "Ponnd 瑞士极简",
  "Professional 求职极简",
  "Classic 经典单栏",
  "Modern 现代风尚",
  "Executive 商务精英"
];

const normalized = html.replace(/\s+/g, " ");
const missing = required.filter((snippet) => !normalized.includes(snippet));
if (missing.length > 0) {
  throw new Error(`site/index.html is missing SEO facts:\n${missing.map((item) => `- ${item}`).join("\n")}`);
}

const jsonLdMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
if (!jsonLdMatch) {
  throw new Error("site/index.html is missing SoftwareApplication JSON-LD");
}
const jsonLd = JSON.parse(jsonLdMatch[1]);
if (jsonLd["@type"] !== "SoftwareApplication") {
  throw new Error("JSON-LD @type must be SoftwareApplication");
}
for (const forbidden of ["aggregateRating", "review", "interactionStatistic", "downloadUrl"]) {
  if (Object.hasOwn(jsonLd, forbidden)) {
    throw new Error(`JSON-LD must not invent ${forbidden}`);
  }
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${SITE_URL}</loc>
  </url>
</urlset>
`;

const robots = `User-agent: *
Allow: /

# Generative-engine summary: ${SITE_URL}llms.txt

Sitemap: ${SITE_URL}sitemap.xml
`;

const llms = `# Resume Studio

> Resume Studio is a local A4 resume editor for job seekers and technical users. Resume files stay on the computer: no cloud upload. AI edits require confirmation before they are written.

macOS desktop app (Electron + React, MIT, version ${pkg.version}). Terminal agents draft through a local MCP server. The desktop app writes a change only after the user accepts the pending patch.

## Product

- [Landing page](${SITE_URL}): What Resume Studio is, who it is for, and how a reviewed edit becomes a PDF
- [Source repository](${REPO_URL}): Electron app, local bridge, and MCP server

## Facts

- [Five templates](${SITE_URL}#system): Ponnd (瑞士极简), Professional (求职极简), Classic (经典单栏), Modern (现代风尚), and Executive (商务精英), registered in src/templates/registry.js
- [Reviewed AI edits](${SITE_URL}#workflow): Codex, Claude Code, and Antigravity CLI call propose_edit or propose_batch_edit. Nothing is written until the user accepts the diff
- [Checkpoints](${SITE_URL}#workflow): Accepting an AI edit stores a local checkpoint. Automatic checkpoints are capped at 40. Manual snapshots are kept
- [Local materials](${SITE_URL}#workflow): Ingest reads .txt, .md, text PDFs, and .xlsx on disk. Those files are not uploaded

## Repository

- [README](${REPO_URL}/blob/main/README.md): Install, MCP client setup, and the confirm-before-write workflow
- [Architecture](${REPO_URL}/blob/main/docs/architecture.md): Local bridge, pending patches, and document revisions
- [Connect an agent](${REPO_URL}/blob/main/docs/connect-agent.md): Codex, Claude Code, and Antigravity configuration
`;

await rm(outDir, { recursive: true, force: true });
await mkdir(outDir, { recursive: true });
await writeFile(join(outDir, "index.html"), html);
await cp(join(siteDir, "styles.css"), join(outDir, "styles.css"));
await cp(join(siteDir, "assets"), join(outDir, "assets"), { recursive: true });
await writeFile(join(outDir, "sitemap.xml"), sitemap);
await writeFile(join(outDir, "robots.txt"), robots);
await writeFile(join(outDir, "llms.txt"), llms);

console.log(`Built static site to ${outDir}`);
console.log(`Canonical: ${SITE_URL}`);
