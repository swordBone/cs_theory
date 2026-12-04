#!/usr/bin/env python3
"""Generate the root README.md for the domestic Git mirror repository (Gitee / CNB)."""

from __future__ import annotations

import argparse
import json
from pathlib import Path
from urllib.parse import quote


def encode_rel_path(rel_posix: str) -> str:
    """Percent-encode path segments for safe Markdown links across Gitee/CNB/Obsidian."""
    return "./" + "/".join(quote(part, safe="-_.~") for part in rel_posix.split("/"))


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate domestic mirror README.md")
    parser.add_argument("--manifest", type=Path, required=True, help="Path to pdf-manifest.json")
    parser.add_argument("--output", type=Path, required=True, help="Path to write mirror README.md")
    parser.add_argument(
        "--solutions-pdf",
        type=str,
        default="",
        help="Optional relative path to compiled LaTeX solutions PDF inside mirror (e.g. pdf/习题解答_2_3_5章.pdf)",
    )
    args = parser.parse_args()

    data = json.loads(args.manifest.read_text(encoding="utf-8"))
    built_at = data.get("builtAt", "")
    commit = data.get("commit", "")
    source_repo = data.get("sourceRepo", "swordBone/cs_theory")
    combined_pdf = f"pdf/{data['combinedPdf']}"
    total_formulas = data.get("totalFormulas", 0)
    notes = data.get("notes", [])

    lines: list[str] = [
        "# 理论计算机科学导引（国内免梯子镜像 · iPad 离线版）",
        "",
        f"> 由 GitHub 源仓库 `{source_repo}`（commit `{commit}`）于 `{built_at}` 自动构建并同步。  ",
        f"> 全套共 {len(notes)} 篇笔记、{total_formulas:,} 处数学公式均已转换为标准 `$...$` / `$$...$$` 语法并通过 KaTeX 校验。",
        "",
        "## iPad 快速使用指南",
        "",
        "### 方式一：直接在 Safari / 浏览器中阅读与下载 PDF（免梯子）",
        f"- **全套笔记合集 PDF（带目录书签，推荐导入 GoodNotes / Notability / 苹果图书）**：[下载 / 在线查看全套笔记合集]({encode_rel_path(combined_pdf)})",
    ]

    if args.solutions_pdf:
        lines.append(
            f"- **第 2、3、5 章双语习题解答 PDF（XeLaTeX 编译）**：[下载 / 在线查看习题解答]({encode_rel_path(args.solutions_pdf)})"
        )

    lines.extend(
        [
            "- **单篇按周 PDF**：见下方索引表或直接进入 [`pdf/单篇/`](./pdf/单篇/) 目录。",
            "- **在线看 Markdown 笔记**：点击下方表格中的「Markdown（标准公式）」链接即可免梯子直接阅读。",
            "",
            "### 方式二：iPad Obsidian 离线笔记库（支持一键拉取更新）",
            "1. 本仓库的 `obsidian/` 目录即为开箱即用的 Obsidian 笔记库（已内置防冲突 `.gitignore` 与 `.obsidian/app.json`）。",
            "2. 在 iPad 上使用 **Working Copy**（推荐，免费版支持拉取公开仓库）克隆本国内镜像仓库，然后在 **Obsidian** 中打开其 `obsidian` 文件夹（或用 Obsidian 社区插件 **Git** 直接拉取本镜像仓库）。",
            "3. 后续在 GitHub `main` 分支更新笔记后，GitHub Actions 会自动重新转换并推送到这里；iPad 只需点一下 **Pull** 即可免梯子离线更新全部 Markdown 与 PDF。",
            "",
            "## 笔记与 PDF 完整索引",
            "",
            "| 序号 | 篇目 | Markdown（标准公式） | 离线 PDF |",
            "| :---: | --- | :---: | :---: |",
        ]
    )

    for idx, note in enumerate(notes, 1):
        title = note["title"].replace("|", "\\|")
        md_link = encode_rel_path(note["obsidianPath"])
        pdf_link = encode_rel_path(note["pdfPath"])
        lines.append(f"| {idx:02d} | {title} | [阅读 MD]({md_link}) | [下载 PDF]({pdf_link}) |")

    lines.extend(
        [
            "",
            "## 目录结构说明",
            "",
            "- `obsidian/`：标准 `$...$` / `$$...$$` 语法的 Obsidian 离线笔记库（保留所有仓内链接、表格与 Mermaid 图）。",
            "- `pdf/`：全套笔记合集 PDF、XeLaTeX 习题解答 PDF 及 `pdf/单篇/` 分册 PDF。",
            "",
            "> 请勿直接在本镜像仓库手动编辑内容，所有修改请在 GitHub 源仓库提交，推送后会自动覆盖同步到这里。",
            "",
        ]
    )

    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text("\n".join(lines), encoding="utf-8", newline="\n")
    print(f"Generated mirror README -> {args.output} ({len(notes)} entries)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
