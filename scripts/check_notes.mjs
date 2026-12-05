#!/usr/bin/env node
/**
 * Automated repository quality gate for swordBone/cs_theory.
 *
 * Verifies across all course Markdown notes:
 *   1. Balanced fenced code blocks
 *   2. All GitHub math expressions ($`...`$ and ```math) parse cleanly in KaTeX (strict)
 *   3. Zero raw '<' inside math (prevents GitHub's Missing \end{cases} error)
 *   4. Zero '\operatorname' inside math (GitHub rejects \operatorname; use \mathrm)
 *   5. Zero stray raw '$' outside math/code spans
 *   6. All internal relative links and #heading-anchor fragments resolve
 *   7. All Markdown tables have consistent column counts
 *   8. Obsidian conversion succeeds with exact formula parity and no broken vault links
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "..");

const require = createRequire(import.meta.url);
const katex = require(path.join(__dirname, "ipad-sync", "node_modules", "katex"));

const EXCLUDED_DIRS = new Set([
  ".git",
  ".github",
  ".obsidian",
  "scripts",
  "dist",
  "node_modules",
  "_site",
  "obsidian",
  "pdf",
]);

function collectMarkdownFiles(rootDir) {
  const results = [];
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (EXCLUDED_DIRS.has(entry.name) || entry.name.startsWith(".")) continue;
        walk(full);
      } else if (entry.isFile() && entry.name.toLowerCase().endsWith(".md")) {
        results.push(full);
      }
    }
  }
  walk(rootDir);
  return results.sort();
}

/** GitHub-compatible heading slugger (preserves CJK characters, lowercases ASCII). */
function githubSlug(text) {
  let t = text.replace(/`([^`]*)`/g, "$1");
  t = t.replace(/\$`([^`]+)`\$/g, "$1");
  t = t.replace(/\$([^$]+)\$/g, "$1");
  t = t.replace(/[*_~]/g, "");
  t = t.trim().toLowerCase();
  t = t.replace(/[^\p{L}\p{N}\s\-_]/gu, "");
  t = t.replace(/\s+/g, "-");
  return t;
}

function collectHeadings(filePath) {
  const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);
  const slugs = new Set();
  const counts = new Map();
  let inFence = false;
  let fenceChar = "";
  let fenceLen = 0;

  for (const line of lines) {
    const fm = line.match(/^([ \t>]*)([`~]{3,})([^\r\n]*)$/);
    if (!inFence && fm) {
      inFence = true;
      fenceChar = fm[2][0];
      fenceLen = fm[2].length;
      continue;
    }
    if (inFence) {
      const trimmed = line.replace(/^[ \t>]+/, "").trim();
      if (trimmed.length >= fenceLen && [...trimmed].every((c) => c === fenceChar)) {
        inFence = false;
      }
      continue;
    }
    const hm = line.match(/^(#{1,6})\s+(.+)$/);
    if (hm) {
      const base = githubSlug(hm[2]);
      const seen = counts.get(base) || 0;
      counts.set(base, seen + 1);
      slugs.add(seen === 0 ? base : `${base}-${seen}`);
    }
  }
  return slugs;
}

function countTableCols(row) {
  let s = row.trim();
  if (s.startsWith("|")) s = s.slice(1);
  if (s.endsWith("|")) s = s.slice(0, -1);
  // Split on unescaped '|' outside inline math/code
  let cols = 1;
  let inBacktick = false;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === "\\" && i + 1 < s.length) {
      i++;
      continue;
    }
    if (ch === "`") {
      inBacktick = !inBacktick;
      continue;
    }
    if (ch === "|" && !inBacktick) {
      cols++;
    }
  }
  return cols;
}

function validateKatex(tex, displayMode, relPath, lineNo, errors) {
  if (tex.includes("<")) {
    errors.push(`${relPath}:${lineNo}: raw '<' inside math (use \\lt for GitHub compatibility): ${tex.slice(0, 70)}`);
  }
  if (tex.includes("\\operatorname")) {
    errors.push(`${relPath}:${lineNo}: \\operatorname inside math (use \\mathrm for GitHub compatibility): ${tex.slice(0, 70)}`);
  }
  try {
    katex.renderToString(tex, {
      displayMode,
      throwOnError: true,
      strict: "ignore",
    });
  } catch (err) {
    errors.push(`${relPath}:${lineNo}: KaTeX ${displayMode ? "block" : "inline"} error: ${err.message} | TeX: ${tex.slice(0, 80)}`);
  }
}

function auditSourceMarkdown(rootDir) {
  const files = collectMarkdownFiles(rootDir);
  const headingsByFile = new Map(files.map((f) => [path.resolve(f), collectHeadings(f)]));
  const errors = [];
  const stats = {
    files: files.length,
    inlineMath: 0,
    blockMath: 0,
    internalLinks: 0,
    tables: 0,
  };

  for (const filePath of files) {
    const rel = path.relative(rootDir, filePath).split(path.sep).join("/");
    const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);

    let inFence = false;
    let fenceChar = "";
    let fenceLen = 0;
    let fenceIsMath = false;
    let mathStartLine = 0;
    let mathBuf = [];

    for (let idx = 0; idx < lines.length; idx++) {
      const lineNo = idx + 1;
      const line = lines[idx];

      if (!inFence) {
        const fm = line.match(/^([ \t>]*)([`~]{3,})([^\r\n]*)$/);
        if (fm) {
          inFence = true;
          fenceChar = fm[2][0];
          fenceLen = fm[2].length;
          const lang = fm[3].trim().split(/\s+/)[0]?.toLowerCase() || "";
          fenceIsMath = lang === "math";
          if (fenceIsMath) {
            mathStartLine = lineNo;
            mathBuf = [];
          }
          continue;
        }
      } else {
        const trimmed = line.replace(/^[ \t>]+/, "").trim();
        if (trimmed.length >= fenceLen && [...trimmed].every((c) => c === fenceChar)) {
          if (fenceIsMath) {
            stats.blockMath++;
            validateKatex(mathBuf.join("\n").trim(), true, rel, mathStartLine, errors);
          }
          inFence = false;
          fenceIsMath = false;
          continue;
        }
        if (fenceIsMath) mathBuf.push(line);
        continue;
      }

      // Scan inline math $`...`$ and skip regular inline code `...`
      let i = 0;
      let nonCodeLine = "";
      while (i < line.length) {
        if (line[i] === "$" && line[i + 1] === "`") {
          let btEnd = i + 1;
          while (btEnd < line.length && line[btEnd] === "`") btEnd++;
          const ticks = line.slice(i + 1, btEnd);
          const closer = ticks + "$";
          const closeIdx = line.indexOf(closer, btEnd);
          if (closeIdx !== -1) {
            const expr = line.slice(btEnd, closeIdx).trim();
            stats.inlineMath++;
            validateKatex(expr, false, rel, lineNo, errors);
            i = closeIdx + closer.length;
            continue;
          }
        }
        if (line[i] === "`") {
          let btEnd = i;
          while (btEnd < line.length && line[btEnd] === "`") btEnd++;
          const ticks = line.slice(i, btEnd);
          const closeIdx = line.indexOf(ticks, btEnd);
          if (closeIdx !== -1) {
            i = closeIdx + ticks.length;
            continue;
          }
        }
        nonCodeLine += line[i];
        i++;
      }

      if (nonCodeLine.includes("$")) {
        errors.push(`${rel}:${lineNo}: stray '$' outside $` + "`...`" + `$ math or code span: ${line.slice(0, 80)}`);
      }

      // Check internal relative links and anchors
      const linkRe = /(?<!!)\[([^\]]+)\]\(([^)]+)\)/g;
      let lm;
      while ((lm = linkRe.exec(nonCodeLine)) !== null) {
        const href = lm[2].trim();
        if (/^(https?:|mailto:)/i.test(href)) continue;
        stats.internalLinks++;
        if (href.startsWith("#")) {
          const anc = decodeURIComponent(href.slice(1)).toLowerCase();
          if (!headingsByFile.get(path.resolve(filePath)).has(anc)) {
            errors.push(`${rel}:${lineNo}: broken in-file anchor '${href}'`);
          }
          continue;
        }
        const hashIdx = href.indexOf("#");
        const rawTarget = hashIdx >= 0 ? href.slice(0, hashIdx) : href;
        const rawFrag = hashIdx >= 0 ? href.slice(hashIdx + 1) : "";
        const targetAbs = path.resolve(path.dirname(filePath), decodeURIComponent(rawTarget));
        if (!fs.existsSync(targetAbs)) {
          errors.push(`${rel}:${lineNo}: broken relative link '${href}'`);
        } else if (rawFrag && headingsByFile.has(targetAbs)) {
          const anc = decodeURIComponent(rawFrag).toLowerCase();
          if (!headingsByFile.get(targetAbs).has(anc)) {
            errors.push(`${rel}:${lineNo}: broken anchor '#${rawFrag}' in '${rawTarget}'`);
          }
        }
      }
    }

    if (inFence) {
      errors.push(`${rel}: unclosed fenced code block`);
    }

    // Check table column consistency
    let tInFence = false;
    for (let idx = 0; idx < lines.length; idx++) {
      if (/^[ \t]*```/.test(lines[idx])) {
        tInFence = !tInFence;
        continue;
      }
      if (
        !tInFence &&
        lines[idx].trimStart().startsWith("|") &&
        idx + 1 < lines.length &&
        /^\s*\|[\s:\-|]+\|\s*$/.test(lines[idx + 1])
      ) {
        stats.tables++;
        const hdrCols = countTableCols(lines[idx]);
        const sepCols = countTableCols(lines[idx + 1]);
        if (hdrCols !== sepCols) {
          errors.push(`${rel}:${idx + 1}: table header has ${hdrCols} cols but separator has ${sepCols}`);
        }
        let j = idx + 2;
        while (j < lines.length && lines[j].trimStart().startsWith("|")) {
          const rowCols = countTableCols(lines[j]);
          if (rowCols !== hdrCols) {
            errors.push(`${rel}:${j + 1}: table row has ${rowCols} cols (expected ${hdrCols})`);
          }
          j++;
        }
        idx = j - 1;
      }
    }
  }

  return { stats, errors };
}

function auditObsidianConversion(rootDir, expectedTotalMath) {
  const errors = [];
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "cs-theory-check-"));
  const obsidianOut = path.join(tmpDir, "obsidian");
  const pdfPlaceholder = path.join(tmpDir, "pdf", "习题解答_2_3_5章.pdf");
  fs.mkdirSync(path.dirname(pdfPlaceholder), { recursive: true });
  fs.writeFileSync(pdfPlaceholder, "%PDF-placeholder");

  try {
    const pythonCmd = process.platform === "win32" ? "python" : "python3";
    const res = spawnSync(
      pythonCmd,
      [
        path.join(rootDir, "scripts", "ipad-sync", "convert_obsidian.py"),
        "--source",
        rootDir,
        "--output",
        obsidianOut,
        "--clean",
      ],
      { encoding: "utf8" }
    );
    if (res.status !== 0) {
      errors.push(`convert_obsidian.py failed (exit ${res.status}): ${res.stderr || res.stdout}`);
      return errors;
    }

    const match = (res.stdout || "").match(/total=(\d+)/);
    if (!match || Number(match[1]) !== expectedTotalMath) {
      errors.push(
        `Obsidian formula count mismatch: expected ${expectedTotalMath}, converter output: ${(res.stdout || "").trim()}`
      );
    }

    // Check internal links inside converted Obsidian vault
    const obsFiles = collectMarkdownFiles(obsidianOut);
    for (const f of obsFiles) {
      const rel = path.relative(obsidianOut, f).split(path.sep).join("/");
      const txt = fs.readFileSync(f, "utf8");
      const stripped = txt.replace(/```[\s\S]*?```/g, "");
      const linkRe = /(?<!!)\[([^\]]+)\]\(([^)]+)\)/g;
      let lm;
      while ((lm = linkRe.exec(stripped)) !== null) {
        const href = lm[2].trim();
        if (/^(https?:|mailto:|#)/i.test(href)) continue;
        const rawTarget = href.split("#")[0];
        const targetAbs = path.resolve(path.dirname(f), decodeURIComponent(rawTarget));
        if (!fs.existsSync(targetAbs)) {
          errors.push(`obsidian/${rel}: broken relative link '${href}'`);
        }
      }
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  return errors;
}

function main() {
  const { stats, errors } = auditSourceMarkdown(REPO_ROOT);
  const totalMath = stats.inlineMath + stats.blockMath;
  const obsErrors = auditObsidianConversion(REPO_ROOT, totalMath);
  const allErrors = [...errors, ...obsErrors];

  console.log(
    `Checked ${stats.files} Markdown files: ` +
      `math=${totalMath} (inline=${stats.inlineMath}, block=${stats.blockMath}), ` +
      `internal_links=${stats.internalLinks}, tables=${stats.tables}`
  );

  if (allErrors.length > 0) {
    console.error(`\nFound ${allErrors.length} issue(s):`);
    for (const e of allErrors) {
      console.error(`  - ${e}`);
    }
    process.exit(1);
  }

  console.log("All repository quality checks passed!");
}

main();
