// Builds the downloadable résumé from content/portfolio.ts, so it always matches
// the site and never contains the phone number in the original document.
//   npm run resume        (needs Chrome or Edge; set CHROME_PATH if it is not found)
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { capabilities, certifications, formatPeriod, history, projects, site } from "../content/portfolio.ts";

// The résumé names the clients and the site does not. They live here because
// content/portfolio.ts is sent to the browser.
const fullTitles = {
  "po-automation": "WatchGuard PO Automation",
  "roster-sales-plan": "Marrybrown Roster & Sales Plan",
  "iot-dashboard": "Alubee IoT Dashboard",
  "temple-erp": "OMG Temple ERP",
};

const esc = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
const name = `${site.name.first} ${site.name.last}`;
const link = (href, label) => `<a href="${href}">${esc(label)}</a>`;
const work = history.filter((h) => h.kind === "work").reverse();
const study = history.filter((h) => h.kind === "study").reverse();
const figure = (m) => `${m.value}${m.kind === "percent" ? "%" : (m.suffix ?? "")} ${m.label}`;

const html = `<!doctype html><html lang="en"><meta charset="utf-8"><title>${name}, ${site.role}</title>
<style>
@page { size: A4; margin: 15mm 16mm }
body { font: 9.6pt/1.42 Arial, Helvetica, sans-serif; color: #101113; margin: 0 }
h1 { font-size: 27pt; line-height: 1; letter-spacing: -.02em; margin: 0 }
h2 { font-size: 10.5pt; margin: 14pt 0 5pt; padding-top: 5pt; border-top: 1.5pt solid #101113; break-after: avoid }
h3 { font-size: 10pt; margin: 0 } p { margin: 0 } a { color: inherit }
header p { margin-top: 5pt } .muted { color: #4b4c48 } ul { margin: 3pt 0 0; padding-left: 13pt } li { margin-bottom: 1.5pt }
article { margin-bottom: 8pt; break-inside: avoid } .row { display: flex; justify-content: space-between; gap: 12pt }
dl { margin: 0 } dl div { display: flex; gap: 8pt } dt { width: 128pt; flex: none; font-weight: bold } dd { margin: 0 }
</style>
<header><h1>${name}</h1><p>${site.role}, ${site.location.city}, ${site.location.country}</p>
<p>${[link(`mailto:${site.email}`, site.email), ...site.socials.map((s) => link(s.href, s.href.replace(/^https:\/\/(www\.)?/, "")))].join(" &nbsp; ")}</p></header>
<h2>Summary</h2><p>${esc(site.intro)}</p>
<h2>Experience</h2>${work
  .map((w) => `<article><div class="row"><h3>${esc(w.title)}, ${esc(w.place)}, ${w.city}</h3><span>${formatPeriod(w)}</span></div><p>${esc(w.note ?? "")}</p></article>`)
  .join("")}
<h2>Projects</h2>${projects
  .map(
    (p) =>
      `<article><h3>${esc(fullTitles[p.slug] ?? p.title)}</h3><p class="muted">${p.stack.join(", ")}</p><ul>${p.contribution.map((c) => `<li>${esc(c)}</li>`).join("")}<li>Results: ${p.metrics.map(figure).join("; ")}.</li></ul></article>`,
  )
  .join("")}
<h2>Skills</h2><dl>${capabilities.map((c) => `<div><dt>${c.group}</dt><dd>${c.items.join(", ")}</dd></div>`).join("")}</dl>
<h2>Education</h2>${study
  .map((s) => `<article><div class="row"><h3>${s.title}</h3><span>${formatPeriod(s)}</span></div><p>${s.place}, ${s.city}</p></article>`)
  .join("")}
<h2>Certifications</h2><ul>${certifications.map((c) => `<li>${c.url ? link(c.url, c.name) : esc(c.name)}</li>`).join("")}</ul></html>`;

const browser = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((p) => p && existsSync(p));
if (!browser) throw new Error("No Chrome or Edge found. Set CHROME_PATH.");

const dir = mkdtempSync(join(tmpdir(), "resume-"));
const page = join(dir, "resume.html");
const out = fileURLToPath(new URL(`../public${site.resume}`, import.meta.url));
writeFileSync(page, html);
execFileSync(browser, ["--headless=new", "--disable-gpu", "--no-pdf-header-footer", `--user-data-dir=${join(dir, "profile")}`, `--print-to-pdf=${out}`, pathToFileURL(page).href], { stdio: "ignore", timeout: 60000 });
try {
  rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
} catch {
  // Chrome can hold its profile open for a moment. The OS clears temp folders.
}
console.log(out);
