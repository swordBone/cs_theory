#!/usr/bin/env python3
"""Convert GitHub-flavored math Markdown notes into an Obsidian-ready vault.

Transformations applied (losslessly, without modifying source files):
  - Display math blocks: ```math ... ```  ->  $$ ... $$
  - Inline math spans:   $`...`$          ->  $...$
  - Preserves all non-math code fences (python, text, mermaid, etc.) and inline code spans.
  - Copies directory structure cleanly and initializes minimal .obsidian config + .gitignore.
"""

from __future__ import annotations

import argparse
import json
import re
import shutil
import sys
from pathlib import Path

from urllib.parse import quote, unquote

FENCE_OPEN_RE = re.compile(r"^([ \t>]*)([`~]{3,})([^\r\n]*)$")
MD_LINK_RE = re.compile(r"(?<!!)\[([^\]]+)\]\(([^)]+)\)")


def convert_inline_math(line: str) -> tuple[str, int]:
    """Convert GitHub inline math $`...`$ to $...$ while skipping inline code spans."""
    out: list[str] = []
    i = 0
    n = len(line)
    count = 0

    while i < n:
        # GitHub inline math: $`...`$
        if line[i] == "$" and i + 1 < n and line[i + 1] == "`":
            # Support multi-backtick GitHub inline math ($``...``$) as well as single ($`...`$)
            bt_start = i + 1
            bt_end = bt_start
            while bt_end < n and line[bt_end] == "`":
                bt_end += 1
            ticks = line[bt_start:bt_end]
            closer = ticks + "$"
            close_idx = line.find(closer, bt_end)
            if close_idx != -1:
                inner = line[bt_end:close_idx].strip()
                out.append(f"${inner}$")
                count += 1
                i = close_idx + len(closer)
                continue

        # Standard inline code span: `...` (preserve untouched)
        if line[i] == "`":
            bt_end = i
            while bt_end < n and line[bt_end] == "`":
                bt_end += 1
            ticks = line[i:bt_end]
            close_idx = line.find(ticks, bt_end)
            if close_idx != -1:
                out.append(line[i : close_idx + len(ticks)])
                i = close_idx + len(ticks)
                continue

        out.append(line[i])
        i += 1

    return "".join(out), count


def convert_markdown(content: str) -> tuple[str, dict[str, int]]:
    """Convert a single Markdown document from GitHub math to standard Obsidian math."""
    lines = content.splitlines()
    out_lines: list[str] = []
    stats = {"inline_math": 0, "block_math": 0}

    in_fence = False
    fence_char = ""
    fence_len = 0
    fence_prefix = ""
    fence_is_math = False

    for line in lines:
        if not in_fence:
            m = FENCE_OPEN_RE.match(line)
            if m:
                prefix, ticks, info = m.groups()
                info_lang = info.strip().split()[0].lower() if info.strip() else ""
                in_fence = True
                fence_char = ticks[0]
                fence_len = len(ticks)
                fence_prefix = prefix
                fence_is_math = info_lang == "math"
                if fence_is_math:
                    stats["block_math"] += 1
                    out_lines.append(f"{prefix}$$")
                else:
                    out_lines.append(line)
                continue

            converted_line, inline_count = convert_inline_math(line)
            stats["inline_math"] += inline_count
            out_lines.append(converted_line)
        else:
            # Check closing fence
            stripped = line
            if fence_prefix and stripped.startswith(fence_prefix):
                stripped = stripped[len(fence_prefix) :]
            close_candidate = stripped.strip()
            if (
                len(close_candidate) >= fence_len
                and set(close_candidate) == {fence_char}
            ):
                if fence_is_math:
                    out_lines.append(f"{fence_prefix}$$")
                else:
                    out_lines.append(line)
                in_fence = False
                fence_is_math = False
                continue

            out_lines.append(line)

    if in_fence:
        raise ValueError("Unclosed fenced code block detected during conversion")

    result = "\n".join(out_lines)
    if content.endswith("\n"):
        result += "\n"
    return result, stats


def collect_markdown_files(source_root: Path) -> list[Path]:
    """Collect all course note Markdown files, skipping build/tool/hidden directories."""
    excluded_dirs = {".git", ".github", ".obsidian", "scripts", "dist", "node_modules", "_site", "obsidian", "pdf"}
    files: list[Path] = []
    for path in sorted(source_root.rglob("*.md")):
        rel_parts = path.relative_to(source_root).parts
        if any(part in excluded_dirs or part.startswith(".") for part in rel_parts[:-1]):
            continue
        files.append(path)
    return files


def write_obsidian_config(output_root: Path) -> None:
    """Create minimal, conflict-free Obsidian vault settings."""
    obsidian_dir = output_root / ".obsidian"
    obsidian_dir.mkdir(parents=True, exist_ok=True)

    app_config = {
        "useMarkdownLinks": True,
        "newLinkFormat": "relative",
        "strictLineBreaks": False,
        "readableLineLength": True,
        "showLineNumber": False,
        "foldHeading": True,
        "foldIndent": True,
    }
    (obsidian_dir / "app.json").write_text(
        json.dumps(app_config, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )

    # Ignore device-specific workspace state so iPad git pulls never hit merge conflicts
    gitignore_content = (
        "# Ignore Obsidian local workspace & cache state to prevent iPad git pull conflicts\n"
        ".obsidian/workspace.json\n"
        ".obsidian/workspace-mobile.json\n"
        ".obsidian/cache\n"
        ".DS_Store\n"
    )
    (output_root / ".gitignore").write_text(gitignore_content, encoding="utf-8")


def rewrite_vault_links(
    content: str,
    rel_posix: str,
    source_root: Path,
    copied_rels: set[str],
    source_repo: str,
) -> str:
    """Rewrite links inside the Obsidian vault so iPad offline users never hit dead or VPN-gated links."""
    depth = rel_posix.count("/")
    pdf_prefix = "../" * (depth + 1) + "pdf/"
    owner, repo = source_repo.split("/", 1)

    # Point GitHub Pages solutions.pdf to the local mirrored PDF alongside obsidian/
    content = content.replace(
        f"https://{owner.lower()}.github.io/{repo}/solutions.pdf",
        f"{pdf_prefix}习题解答_2_3_5章.pdf",
    )

    cur_dir = Path(rel_posix).parent

    def replace_link(m: re.Match[str]) -> str:
        label, href = m.group(1), m.group(2).strip()
        if re.match(r"^(https?:|mailto:|#)", href, re.IGNORECASE):
            return m.group(0)
        raw_path, sep, frag = href.partition("#")
        decoded_path = unquote(raw_path)
        target_abs = (source_root / cur_dir / decoded_path).resolve()
        try:
            target_rel = target_abs.relative_to(source_root).as_posix()
        except ValueError:
            return m.group(0)
        if target_rel in copied_rels:
            return m.group(0)
        # File exists in source repo (e.g. .tex, scripts/, .github/) but is not part of obsidian/
        encoded = "/".join(quote(part, safe="-_.~") for part in target_rel.split("/"))
        suffix = f"#{frag}" if sep else ""
        return f"[{label}](https://github.com/{source_repo}/blob/main/{encoded}{suffix})"

    return MD_LINK_RE.sub(replace_link, content)


def main() -> int:
    parser = argparse.ArgumentParser(description="Convert cs_theory GitHub notes to Obsidian vault")
    parser.add_argument("--source", type=Path, default=Path("."), help="Source repository root")
    parser.add_argument("--output", type=Path, required=True, help="Output Obsidian vault directory")
    parser.add_argument("--source-repo", type=str, default="swordBone/cs_theory", help="Source GitHub owner/repo")
    parser.add_argument("--clean", action="store_true", help="Clean output directory before writing")
    args = parser.parse_args()

    source_root = args.source.resolve()
    output_root = args.output.resolve()

    if args.clean and output_root.exists():
        shutil.rmtree(output_root)
    output_root.mkdir(parents=True, exist_ok=True)

    md_files = collect_markdown_files(source_root)
    if not md_files:
        print(f"ERROR: No markdown files found under {source_root}", file=sys.stderr)
        return 1

    copied_rels = {src.relative_to(source_root).as_posix() for src in md_files}
    total_inline = 0
    total_block = 0
    manifest: list[dict[str, object]] = []

    for src in md_files:
        rel = src.relative_to(source_root)
        raw = src.read_text(encoding="utf-8")
        converted, stats = convert_markdown(raw)
        converted = rewrite_vault_links(
            converted,
            rel.as_posix(),
            source_root,
            copied_rels,
            args.source_repo,
        )

        # Sanity check: no unconverted GitHub inline math or ```math fences outside code blocks/spans
        stripped = re.sub(r"```[\s\S]*?```", "", converted)
        stripped = re.sub(r"`[^`\n]+`", "", stripped)
        if "$`" in stripped or "`$" in stripped:
            print(f"ERROR: Residual GitHub inline math in {rel}", file=sys.stderr)
            return 1
        if re.search(r"^```math\b", converted, re.MULTILINE):
            print(f"ERROR: Residual ```math fence in {rel}", file=sys.stderr)
            return 1

        dst = output_root / rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        dst.write_text(converted, encoding="utf-8", newline="\n")

        total_inline += stats["inline_math"]
        total_block += stats["block_math"]
        manifest.append(
            {
                "path": rel.as_posix(),
                "inline_math": stats["inline_math"],
                "block_math": stats["block_math"],
            }
        )

    write_obsidian_config(output_root)

    print(
        f"Converted {len(md_files)} files -> {output_root} "
        f"(inline_math={total_inline}, block_math={total_block}, total={total_inline + total_block})"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
