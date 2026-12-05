#!/usr/bin/env node
/**
 * Render Obsidian-converted Markdown notes into iPad-friendly PDFs:
 *   1. Individual per-note PDFs under <output>/单篇/
 *   2. A complete combined book PDF at <output>/理论计算机科学导引_全套笔记合集.pdf
 *
 * Features:
 *   - Offline KaTeX math rendering (strict validation on every formula)
 *   - Offline Mermaid diagram rendering to vector SVG
 *   - Native PDF outline/bookmarks for GoodNotes / Notability / Apple Books / PDF Expert
 *   - Cross-file internal anchor rewriting in the combined PDF
 *   - Auto-detects system Chrome / Chromium / Edge (no 200MB browser download needed)
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import MarkdownIt from "markdown-it";
import katex from "katex";
import puppeteer from "puppeteer-core";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function parseArgs(argv) {
  const args = {
    input: null,
    output: null,
    manifest: null,
    commit: process.env.GITHUB_SHA ? process.env.GITHUB_SHA.slice(0, 7) : "local",
    sourceRepo: process.env.SOURCE_REPO || "swordBone/cs_theory",
  };
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    const v = argv[i + 1];
    if (k === "--input" && v) {
      args.input = path.resolve(v);
      i++;
    } else if (k === "--output" && v) {
      args.output = path.resolve(v);
      i++;
    } else if (k === "--manifest" && v) {
      args.manifest = path.resolve(v);
      i++;
    } else if (k === "--commit" && v) {
      args.commit = v;
      i++;
    } else if (k === "--source-repo" && v) {
      args.sourceRepo = v;
      i++;
    }
  }
  if (!args.input || !args.output) {
    console.error("Usage: node build_pdfs.mjs --input <obsidian_dir> --output <pdf_dir> [--manifest <file.json>]");
    process.exit(1);
  }
  return args;
}

function findBrowserExecutable() {
  const envPath = process.env.CHROME_PATH || process.env.PUPPETEER_EXECUTABLE_PATH;
  if (envPath && fs.existsSync(envPath)) return envPath;

  const candidates =
    process.platform === "win32"
      ? [
          "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
          "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
          "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
          "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
        ]
      : process.platform === "darwin"
        ? [
            "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
            "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
            "/Applications/Chromium.app/Contents/MacOS/Chromium",
          ]
        : [
            "/usr/bin/google-chrome",
            "/usr/bin/google-chrome-stable",
            "/usr/bin/chromium",
            "/usr/bin/chromium-browser",
            "/snap/bin/chromium",
          ];

  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error(
    "Could not find Chrome/Chromium/Edge executable. Set CHROME_PATH environment variable to your browser binary."
  );
}

/** GitHub-compatible heading slugger (preserves CJK characters, lowercases ASCII). */
function slugifyHeading(text) {
  return text
    .trim()
    .toLowerCase()
    .replace(/[`*_~$]/g, "")
    .replace(/[^\p{L}\p{N}\s\-_]/gu, "")
    .replace(/\s+/g, "-");
}

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Extract clean title from first H1 heading or filename. */
function extractTitle(markdown, fallbackName) {
  const m = markdown.match(/^#\s+(.+)$/m);
  if (m) {
    return m[1].trim().replace(/[`*_]/g, "");
  }
  return fallbackName.replace(/\.md$/i, "");
}

/** Natural sort key for course notes so PDFs appear in logical study order. */
function noteSortKey(relPosix) {
  const base = path.posix.basename(relPosix);

  // 0. Thematic module notes (notes/modules/...)
  if (relPosix.startsWith("notes/modules/")) {
    const isReadme = base.toLowerCase() === "readme.md";
    const num = base.match(/^(\d+)/);
    return [0, isReadme ? 0 : num ? Number(num[1]) : 50, relPosix];
  }

  // 1. Weekly notes: 理论计算机科学导引_Week<N>..._整理笔记.md
  const weekMatch = base.match(/Week(\d+)(?:and(\d+))?_整理笔记\.md$/i);
  if (weekMatch) {
    return [1, Number(weekMatch[1]), base];
  }

  // 2. Quiz / review summaries: ...小测复习... / ...复习...
  if (/小测|复习|汇总/.test(base)) {
    const n = base.match(/Week(\d+)/i);
    return [2, n ? Number(n[1]) : 99, base];
  }

  // 3. Other subdirectory thematic notes (e.g. notes/l5-automata/...)
  if (relPosix.includes("/")) {
    const isReadme = base.toLowerCase() === "readme.md";
    const num = base.match(/^(\d+)/);
    return [3, isReadme ? 0 : num ? Number(num[1]) : 50, relPosix];
  }

  // 4. Homework solutions: 作业<N>_解答.md
  const hwMatch = base.match(/作业\s*(\d+)/);
  if (hwMatch) {
    return [4, Number(hwMatch[1]), base];
  }

  // 5. Any other markdown notes
  return [5, 0, relPosix];
}

function compareSortKeys(a, b) {
  for (let i = 0; i < 3; i++) {
    if (a[i] < b[i]) return -1;
    if (a[i] > b[i]) return 1;
  }
  return 0;
}

function buildPdfBaseName(relPosix, index) {
  const prefix = String(index + 1).padStart(2, "0");
  const base = path.posix.basename(relPosix, ".md");
  if (relPosix.startsWith("notes/modules/")) {
    if (base.toLowerCase() === "readme") return `${prefix}_模块总览_Week1-12.pdf`;
    return `${prefix}_模块_${base}.pdf`;
  }
  if (relPosix.startsWith("notes/l5-automata/")) {
    if (base.toLowerCase() === "readme") return `${prefix}_L5专题_目录.pdf`;
    return `${prefix}_L5专题_${base}.pdf`;
  }
  if (relPosix.includes("/")) {
    const dirTag = path.posix.dirname(relPosix).replace(/\//g, "_");
    return `${prefix}_${dirTag}_${base}.pdf`;
  }
  return `${prefix}_${base}.pdf`;
}

function collectMarkdownFiles(inputRoot) {
  const results = [];
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name.startsWith(".")) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (entry.isFile() && entry.name.toLowerCase().endsWith(".md")) {
        const relPosix = path.relative(inputRoot, full).split(path.sep).join("/");
        // Skip root README.md for PDF chapters (combined PDF has its own cover + TOC)
        if (relPosix.toLowerCase() === "readme.md") continue;
        results.push({ full, relPosix });
      }
    }
  }
  walk(inputRoot);
  results.sort((a, b) => compareSortKeys(noteSortKey(a.relPosix), noteSortKey(b.relPosix)));
  return results;
}

/** Create markdown-it instance with strict KaTeX math + Mermaid support + heading IDs. */
function createMarkdownRenderer(counters, options = {}) {
  const { idPrefix = "", linkResolver = null, filename = "" } = options;

  const md = new MarkdownIt({
    html: false,
    linkify: false,
    typographer: false,
  });

  // Block math rule: $$\n...\n$$
  md.block.ruler.before("fence", "math_block", (state, startLine, endLine, silent) => {
    const startPos = state.bMarks[startLine] + state.tShift[startLine];
    const startMax = state.eMarks[startLine];
    const firstLine = state.src.slice(startPos, startMax).trim();
    if (!firstLine.startsWith("$$")) return false;

    // Single-line $$...$$
    if (firstLine.length > 2 && firstLine.endsWith("$$")) {
      if (silent) return true;
      const token = state.push("math_block", "div", 0);
      token.content = firstLine.slice(2, -2).trim();
      token.map = [startLine, startLine + 1];
      state.line = startLine + 1;
      return true;
    }

    if (firstLine !== "$$") return false;

    let nextLine = startLine + 1;
    let found = false;
    while (nextLine < endLine) {
      const pos = state.bMarks[nextLine] + state.tShift[nextLine];
      const max = state.eMarks[nextLine];
      if (state.src.slice(pos, max).trim() === "$$") {
        found = true;
        break;
      }
      nextLine++;
    }
    if (!found) return false;
    if (silent) return true;

    const lines = [];
    for (let l = startLine + 1; l < nextLine; l++) {
      lines.push(state.src.slice(state.bMarks[l], state.eMarks[l]));
    }
    const token = state.push("math_block", "div", 0);
    token.content = lines.join("\n").trim();
    token.map = [startLine, nextLine + 1];
    state.line = nextLine + 1;
    return true;
  });

  // Inline math rule: $...$
  md.inline.ruler.after("escape", "math_inline", (state, silent) => {
    const src = state.src;
    const pos = state.pos;
    if (src[pos] !== "$") return false;
    if (pos + 1 < src.length && src[pos + 1] === "$") return false; // leave $$ for block

    let match = pos + 1;
    while (match < src.length) {
      if (src[match] === "\\") {
        match += 2;
        continue;
      }
      if (src[match] === "$") break;
      if (src[match] === "\n") return false;
      match++;
    }
    if (match >= src.length || src[match] !== "$") return false;
    const content = src.slice(pos + 1, match);
    if (!content.trim()) return false;

    if (!silent) {
      const token = state.push("math_inline", "span", 0);
      token.content = content;
    }
    state.pos = match + 1;
    return true;
  });

  md.renderer.rules.math_block = (tokens, idx) => {
    const tex = tokens[idx].content;
    counters.block++;
    try {
      const html = katex.renderToString(tex, {
        displayMode: true,
        throwOnError: true,
        strict: "ignore",
      });
      return `<div class="math-block">${html}</div>\n`;
    } catch (err) {
      throw new Error(`KaTeX block error in ${filename}: ${err.message}\nTeX:\n${tex}`);
    }
  };

  md.renderer.rules.math_inline = (tokens, idx) => {
    const tex = tokens[idx].content;
    counters.inline++;
    try {
      return katex.renderToString(tex, {
        displayMode: false,
        throwOnError: true,
        strict: "ignore",
      });
    } catch (err) {
      throw new Error(`KaTeX inline error in ${filename}: ${err.message}\nTeX: ${tex}`);
    }
  };

  // Mermaid fenced code block support
  const defaultFence = md.renderer.rules.fence;
  md.renderer.rules.fence = (tokens, idx, opts, env, self) => {
    const token = tokens[idx];
    const info = token.info ? token.info.trim().toLowerCase() : "";
    if (info === "mermaid") {
      counters.mermaid++;
      return `<div class="mermaid">${escapeHtml(token.content)}</div>\n`;
    }
    return defaultFence(tokens, idx, opts, env, self);
  };

  // Add stable IDs to headings (matching GitHub's anchor slugging)
  const slugCounts = new Map();
  md.renderer.rules.heading_open = (tokens, idx, opts, env, self) => {
    const inlineToken = tokens[idx + 1];
    const rawHeadingText = inlineToken ? inlineToken.content : "";
    let slug = slugifyHeading(rawHeadingText);
    const seen = slugCounts.get(slug) || 0;
    slugCounts.set(slug, seen + 1);
    if (seen > 0) slug = `${slug}-${seen}`;
    tokens[idx].attrSet("id", `${idPrefix}${slug}`);
    return self.renderToken(tokens, idx, opts);
  };

  // Optionally rewrite links for the combined PDF book
  if (linkResolver) {
    const defaultLinkOpen =
      md.renderer.rules.link_open ||
      ((tokens, idx, opts, env, self) => self.renderToken(tokens, idx, opts));
    md.renderer.rules.link_open = (tokens, idx, opts, env, self) => {
      const hrefIdx = tokens[idx].attrIndex("href");
      if (hrefIdx >= 0) {
        const href = tokens[idx].attrs[hrefIdx][1];
        const rewritten = linkResolver(href);
        if (rewritten) {
          tokens[idx].attrs[hrefIdx][1] = rewritten;
        }
      }
      return defaultLinkOpen(tokens, idx, opts, env, self);
    };
  }

  return md;
}

function buildHtmlDocument({ title, bodyHtml, katexCssUrl, mermaidScriptUrl, hasMermaid }) {
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <title>${escapeHtml(title)}</title>
  <link rel="stylesheet" href="${katexCssUrl}">
  <style>
    @page {
      size: A4;
      margin: 18mm 16mm 18mm 16mm;
    }

    * {
      box-sizing: border-box;
    }

    body {
      font-family: "Noto Sans CJK SC", "Noto Sans SC", "Source Han Sans SC", "PingFang SC", "Microsoft YaHei", "Segoe UI", system-ui, sans-serif;
      font-size: 10.5pt;
      line-height: 1.68;
      color: #1f2328;
      margin: 0;
      padding: 0;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    h1, h2, h3, h4, h5, h6 {
      color: #0f172a;
      font-weight: 700;
      line-height: 1.35;
      break-after: avoid;
      page-break-after: avoid;
      margin-top: 1.25em;
      margin-bottom: 0.55em;
    }

    h1 {
      font-size: 18pt;
      padding-bottom: 0.3em;
      border-bottom: 2px solid #cbd5e1;
      margin-top: 0;
    }

    h2 {
      font-size: 13.5pt;
      padding-bottom: 0.2em;
      border-bottom: 1px solid #e2e8f0;
    }

    h3 {
      font-size: 11.5pt;
      color: #1e3a5f;
    }

    h4 {
      font-size: 10.5pt;
      color: #334155;
    }

    p {
      margin: 0.45em 0 0.7em;
      text-align: left;
      orphans: 3;
      widows: 3;
    }

    a {
      color: #1d4ed8;
      text-decoration: none;
    }

    ul, ol {
      margin: 0.4em 0 0.75em;
      padding-left: 1.65em;
    }

    li {
      margin: 0.25em 0;
    }

    li > p {
      margin: 0.25em 0;
    }

    blockquote {
      margin: 0.75em 0;
      padding: 0.5em 0.9em;
      border-left: 3.5px solid #3b82f6;
      background: #f8fafc;
      color: #334155;
      border-radius: 0 4px 4px 0;
      break-inside: avoid;
    }

    code {
      font-family: "JetBrains Mono", "Cascadia Mono", "Consolas", "Noto Sans Mono CJK SC", monospace;
      font-size: 0.88em;
      background: #f1f5f9;
      padding: 0.12em 0.34em;
      border-radius: 3px;
      color: #0f172a;
    }

    pre {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      padding: 0.75em 0.95em;
      overflow-x: hidden;
      white-space: pre-wrap;
      word-break: break-word;
      line-height: 1.48;
      margin: 0.75em 0;
    }

    pre code {
      background: transparent;
      padding: 0;
      font-size: 8.6pt;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      margin: 0.85em 0;
      font-size: 9.3pt;
      line-height: 1.5;
    }

    thead {
      display: table-header-group;
    }

    tr {
      break-inside: avoid;
      page-break-inside: avoid;
    }

    th, td {
      border: 1px solid #cbd5e1;
      padding: 0.42em 0.6em;
      text-align: left;
      vertical-align: top;
      word-break: break-word;
    }

    th {
      background: #f1f5f9;
      font-weight: 600;
      color: #0f172a;
    }

    tbody tr:nth-child(even) {
      background: #fafcff;
    }

    hr {
      border: none;
      border-top: 1px solid #cbd5e1;
      margin: 1.2em 0;
    }

    .math-block {
      margin: 0.75em 0;
      padding: 0.25em 0;
      overflow-x: hidden;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .katex-display {
      margin: 0.2em 0 !important;
      overflow-x: visible !important;
    }

    .katex {
      font-size: 1.03em;
    }

    .mermaid {
      display: flex;
      justify-content: center;
      margin: 1em 0;
      padding: 0.6em;
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      break-inside: avoid;
    }

    .mermaid svg {
      max-width: 100%;
      height: auto;
    }

    /* Combined book cover & TOC styling */
    .cover-page {
      min-height: 245mm;
      display: flex;
      flex-direction: column;
      justify-content: center;
      padding: 18mm 10mm;
      page-break-after: always;
      break-after: page;
    }

    .cover-badge {
      display: inline-block;
      background: #eff6ff;
      color: #1d4ed8;
      border: 1px solid #bfdbfe;
      padding: 4px 12px;
      border-radius: 999px;
      font-size: 9.5pt;
      font-weight: 600;
      margin-bottom: 18px;
      width: fit-content;
    }

    .cover-title {
      font-size: 28pt;
      font-weight: 800;
      color: #0f172a;
      margin: 0 0 12px;
      border: none;
      padding: 0;
      line-height: 1.25;
    }

    .cover-subtitle {
      font-size: 13pt;
      color: #475569;
      margin: 0 0 36px;
    }

    .cover-meta {
      border-top: 1px solid #cbd5e1;
      padding-top: 18px;
      color: #475569;
      font-size: 10pt;
      line-height: 1.9;
    }

    .toc-page {
      page-break-after: always;
      break-after: page;
    }

    .toc-list {
      list-style: none;
      padding-left: 0;
      margin-top: 14px;
    }

    .toc-item {
      display: flex;
      align-items: baseline;
      padding: 7px 6px;
      border-bottom: 1px dashed #e2e8f0;
      font-size: 10.5pt;
    }

    .toc-num {
      color: #64748b;
      font-weight: 600;
      width: 2.4em;
      flex-shrink: 0;
    }

    .toc-link {
      color: #0f172a;
      font-weight: 500;
    }

    .chapter-section {
      page-break-before: always;
      break-before: page;
    }

    .chapter-section:first-of-type {
      page-break-before: auto;
      break-before: auto;
    }
  </style>
</head>
<body>
${bodyHtml}
${hasMermaid ? `<script src="${mermaidScriptUrl}"></script>` : ""}
</body>
</html>`;
}

async function renderHtmlToPdf(page, html, pdfPath, headerTitle, tmpDir, hasMermaid) {
  const tmpHtml = path.join(tmpDir, "render.html");
  fs.writeFileSync(tmpHtml, html, "utf8");

  await page.goto(pathToFileURL(tmpHtml).href, { waitUntil: "networkidle0" });

  if (hasMermaid) {
    await page.evaluate(async () => {
      if (window.mermaid) {
        window.mermaid.initialize({
          startOnLoad: false,
          theme: "neutral",
          securityLevel: "loose",
          fontFamily:
            '"Noto Sans CJK SC", "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif',
        });
        await window.mermaid.run({ querySelector: ".mermaid" });
      }
    });
  }

  // Ensure fonts are fully loaded and auto-scale any overly wide display equations so they never clip
  await page.evaluate(async () => {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    const maxWidth = document.body.clientWidth;
    document.querySelectorAll(".math-block .katex-display > .katex").forEach((katexEl) => {
      const htmlEl = katexEl.querySelector(".katex-html");
      if (!htmlEl || htmlEl.children.length === 0) return;
      const rects = Array.from(htmlEl.children).map((c) => c.getBoundingClientRect());
      const contentWidth =
        Math.max(...rects.map((r) => r.right)) - Math.min(...rects.map((r) => r.left));
      if (contentWidth > maxWidth - 4) {
        const scale = Math.max(0.65, (maxWidth - 4) / contentWidth);
        katexEl.style.display = "inline-block";
        katexEl.style.transform = `scale(${scale.toFixed(3)})`;
        katexEl.style.transformOrigin = "center center";
      }
    });
  });

  const safeHeader = escapeHtml(headerTitle);
  await page.pdf({
    path: pdfPath,
    format: "A4",
    printBackground: true,
    outline: true,
    displayHeaderFooter: true,
    headerTemplate: `<div style="width:100%;font-size:7.5pt;color:#64748b;padding:0 16mm;display:flex;justify-content:space-between;font-family:'Noto Sans CJK SC','Microsoft YaHei',sans-serif;"><span>理论计算机科学导引</span><span>${safeHeader}</span></div>`,
    footerTemplate: `<div style="width:100%;font-size:7.5pt;color:#64748b;padding:0 16mm;display:flex;justify-content:center;font-family:'Noto Sans CJK SC','Microsoft YaHei',sans-serif;">第 <span class="pageNumber"></span> 页 / 共 <span class="totalPages"></span> 页</div>`,
    margin: {
      top: "18mm",
      bottom: "18mm",
      left: "16mm",
      right: "16mm",
    },
  });
}

async function main() {
  const args = parseArgs(process.argv);
  const browserPath = findBrowserExecutable();
  console.log(`Using browser: ${browserPath}`);

  const files = collectMarkdownFiles(args.input);
  if (files.length === 0) {
    throw new Error(`No Markdown notes found under ${args.input}`);
  }

  const singleDir = path.join(args.output, "单篇");
  fs.mkdirSync(singleDir, { recursive: true });

  const katexCssPath = path.join(__dirname, "node_modules", "katex", "dist", "katex.min.css");
  const mermaidJsPath = path.join(__dirname, "node_modules", "mermaid", "dist", "mermaid.min.js");
  const katexCssUrl = pathToFileURL(katexCssPath).href;
  const mermaidScriptUrl = pathToFileURL(mermaidJsPath).href;

  // Assign chapter IDs and build path lookup map for cross-file link rewriting
  const docs = files.map((f, idx) => {
    const content = fs.readFileSync(f.full, "utf8");
    const title = extractTitle(content, path.posix.basename(f.relPosix));
    const pdfName = buildPdfBaseName(f.relPosix, idx);
    return {
      index: idx,
      docId: `doc-${idx + 1}`,
      relPosix: f.relPosix,
      full: f.full,
      content,
      title,
      pdfName,
    };
  });

  const docByRelPath = new Map(docs.map((d) => [d.relPosix, d]));

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "cs-theory-pdf-"));
  const browser = await puppeteer.launch({
    executablePath: browserPath,
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"],
  });

  const singleCounters = { inline: 0, block: 0, mermaid: 0 };
  const combinedChapters = [];
  let combinedHasMermaid = false;

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1200, height: 1600, deviceScaleFactor: 2 });

    // 1. Render each individual PDF
    for (const doc of docs) {
      const counters = { inline: 0, block: 0, mermaid: 0 };
      const md = createMarkdownRenderer(counters, { filename: doc.relPosix });
      const bodyHtml = md.render(doc.content);

      const html = buildHtmlDocument({
        title: doc.title,
        bodyHtml,
        katexCssUrl,
        mermaidScriptUrl,
        hasMermaid: counters.mermaid > 0,
      });

      const outPdf = path.join(singleDir, doc.pdfName);
      await renderHtmlToPdf(page, html, outPdf, doc.title, tmpDir, counters.mermaid > 0);

      singleCounters.inline += counters.inline;
      singleCounters.block += counters.block;
      singleCounters.mermaid += counters.mermaid;

      const sizeKB = Math.round(fs.statSync(outPdf).size / 1024);
      console.log(
        `  [PDF] ${doc.pdfName} (${sizeKB} KB | math: ${counters.inline}+${counters.block}${counters.mermaid ? ` | mermaid: ${counters.mermaid}` : ""})`
      );

      // Prepare chapter HTML for the combined full-book PDF with rewritten internal links
      const combinedCounters = { inline: 0, block: 0, mermaid: 0 };
      const curDir = path.posix.dirname(doc.relPosix);
      const mdCombined = createMarkdownRenderer(combinedCounters, {
        idPrefix: `${doc.docId}-`,
        filename: doc.relPosix,
        linkResolver: (href) => {
          if (!href || /^(https?:|mailto:)/i.test(href)) return null;
          if (href.startsWith("#")) {
            return `#${doc.docId}-${decodeURIComponent(href.slice(1))}`;
          }
          const [rawPath, rawHash] = href.split("#");
          const resolved = path.posix.normalize(
            curDir === "." ? rawPath : path.posix.join(curDir, rawPath)
          );
          const targetDoc = docByRelPath.get(resolved);
          if (!targetDoc) return null;
          if (rawHash) {
            return `#${targetDoc.docId}-${slugifyHeading(decodeURIComponent(rawHash))}`;
          }
          return `#${targetDoc.docId}`;
        },
      });
      const chapterHtml = mdCombined.render(doc.content);
      if (combinedCounters.mermaid > 0) combinedHasMermaid = true;
      combinedChapters.push(`<section class="chapter-section" id="${doc.docId}">\n${chapterHtml}\n</section>`);
    }

    // 2. Render the combined full-book PDF
    const today = new Date().toISOString().slice(0, 10);
    const tocItems = docs
      .map(
        (d, idx) =>
          `<li class="toc-item"><span class="toc-num">${String(idx + 1).padStart(2, "0")}.</span><a class="toc-link" href="#${d.docId}">${escapeHtml(d.title)}</a></li>`
      )
      .join("\n");

    const coverAndTocHtml = `
      <section class="cover-page">
        <div class="cover-badge">iPad 离线阅读版 · 自动同步构建</div>
        <div class="cover-title">理论计算机科学导引<br>课程笔记全集</div>
        <p class="cover-subtitle">课程整理笔记 · 小测复习汇总 · L5 专题补充 · 作业解答</p>
        <div class="cover-meta">
          <div><strong>源仓库：</strong>${escapeHtml(args.sourceRepo)}</div>
          <div><strong>版本提交：</strong>${escapeHtml(args.commit)}</div>
          <div><strong>构建日期：</strong>${today}</div>
          <div><strong>收录篇目：</strong>${docs.length} 篇（含 ${singleCounters.inline + singleCounters.block} 处 KaTeX 渲染公式）</div>
        </div>
      </section>
      <section class="toc-page">
        <h1>目录</h1>
        <ul class="toc-list">
          ${tocItems}
        </ul>
      </section>
    `;

    const combinedPdfName = "理论计算机科学导引_全套笔记合集.pdf";
    const combinedPdfPath = path.join(args.output, combinedPdfName);
    const combinedHtml = buildHtmlDocument({
      title: "理论计算机科学导引 - 全套笔记合集",
      bodyHtml: coverAndTocHtml + "\n" + combinedChapters.join("\n"),
      katexCssUrl,
      mermaidScriptUrl,
      hasMermaid: combinedHasMermaid,
    });

    await renderHtmlToPdf(
      page,
      combinedHtml,
      combinedPdfPath,
      "全套笔记合集",
      tmpDir,
      combinedHasMermaid
    );

    const combinedSizeKB = Math.round(fs.statSync(combinedPdfPath).size / 1024);
    console.log(`\n[COMBINED PDF] ${combinedPdfName} (${combinedSizeKB} KB)`);
    console.log(
      `Total KaTeX formulas rendered cleanly: inline=${singleCounters.inline}, block=${singleCounters.block}, total=${singleCounters.inline + singleCounters.block}, mermaid=${singleCounters.mermaid}`
    );

    // 3. Write manifest for mirror README generator
    if (args.manifest) {
      const manifestData = {
        builtAt: today,
        commit: args.commit,
        sourceRepo: args.sourceRepo,
        combinedPdf: combinedPdfName,
        totalFormulas: singleCounters.inline + singleCounters.block,
        notes: docs.map((d) => ({
          title: d.title,
          obsidianPath: `obsidian/${d.relPosix}`,
          pdfPath: `pdf/单篇/${d.pdfName}`,
          relPosix: d.relPosix,
          pdfName: d.pdfName,
        })),
      };
      fs.mkdirSync(path.dirname(args.manifest), { recursive: true });
      fs.writeFileSync(args.manifest, JSON.stringify(manifestData, null, 2) + "\n", "utf8");
    }
  } finally {
    await browser.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
