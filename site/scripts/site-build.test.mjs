import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
let failures = 0;

function check(name, cond) {
  if (cond) console.log(`  ok  - ${name}`);
  else {
    console.error(`  FAIL - ${name}`);
    failures += 1;
  }
}

const built = spawnSync(process.execPath, ["site/scripts/build.mjs"], {
  cwd: root,
  encoding: "utf8"
});
if (built.status !== 0) {
  console.error(built.stdout);
  console.error(built.stderr);
  process.exit(1);
}

const dist = join(root, "site-dist");
const html = readFileSync(join(dist, "index.html"), "utf8");
const sitemap = readFileSync(join(dist, "sitemap.xml"), "utf8");
const robots = readFileSync(join(dist, "robots.txt"), "utf8");
const llms = readFileSync(join(dist, "llms.txt"), "utf8");
const readme = readFileSync(join(root, "README.md"), "utf8");
const summary = readFileSync(join(root, "docs/resume-project-summary.md"), "utf8");
const registry = readFileSync(join(root, "src/templates/registry.js"), "utf8");
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const poster = readFileSync(join(dist, "assets/demo-patch-flow-poster.png"));

const templateIds = [...registry.matchAll(/^\s+id: "([^"]+)"/gm)].map((match) => match[1]);
const siteUrl = "https://xuqiwang.me/resume-terminal-studio/";
const jsonLd = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);

check("registry has five templates", templateIds.length === 5 && templateIds.join(",") === "ponnd,professional,classic,modern,executive");
check("built page language is Chinese", html.includes('lang="zh-CN"'));
check("canonical matches the project site URL", html.includes(`rel="canonical" href="${siteUrl}"`));
check("Open Graph URL matches the canonical URL", html.includes(`property="og:url" content="${siteUrl}"`));
check("search phrases are visible", ["local A4 resume editor", "no cloud upload", "AI edits require confirmation"].every((phrase) => html.includes(phrase) && readme.includes(phrase) && llms.includes(phrase)));
check(
  "template names match the registry",
  ["Ponnd 瑞士极简", "Professional 求职极简", "Classic 经典单栏", "Modern 现代风尚", "Executive 商务精英"].every((name) => html.includes(name))
    && ["Ponnd（瑞士极简）", "Professional（求职极简）", "Classic（经典单栏）", "Modern（现代风尚）", "Executive（商务精英）"].every((name) => readme.includes(name))
);
check("public copy does not keep the old template counts", !html.includes("4 款") && !readme.includes("4 款") && !summary.includes("4 款") && !html.includes("6 套") && !readme.includes("6 套"));
check("summary uses the five-template count", summary.includes("5 套 A4 简历模板"));
check("JSON-LD is a free macOS app at the current version", jsonLd["@type"] === "SoftwareApplication" && jsonLd.softwareVersion === pkg.version && jsonLd.operatingSystem === "macOS" && jsonLd.isAccessibleForFree === true && jsonLd.author.name === "Xu Qiwang");
check("JSON-LD does not invent ratings or downloads", !jsonLd.aggregateRating && !jsonLd.downloadUrl && !jsonLd.review && !jsonLd.interactionStatistic);
check("sitemap and robots point at the site", sitemap.includes(`<loc>${siteUrl}</loc>`) && robots.includes(`Sitemap: ${siteUrl}sitemap.xml`) && robots.includes(`${siteUrl}llms.txt`));
check("llms.txt names the product and the five templates", llms.startsWith("# Resume Studio\n") && llms.includes("Ponnd") && llms.includes("Executive") && llms.includes(`version ${pkg.version}`));
check("poster shipped with the build", poster.length > 1000);

if (failures > 0) {
  console.error(`\n${failures} check(s) failed.`);
  process.exit(1);
}
console.log("\nAll site build checks passed.");
