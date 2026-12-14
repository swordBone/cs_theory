# 理论计算机科学导引

这个仓库用于整理《理论计算机科学导引》的课程笔记。

想按周做题，可以从 [课后习题索引](#内容索引) 进入对应笔记。习题编号按链接所指的教材或课程标注，部分题目需在打开的习题页或 PDF 中按题号查找。

## 国内免梯子镜像与 iPad 离线阅读

如果 iPad 或国内网络环境不便访问 GitHub，可直接访问同步镜像：

- **Gitee 国内镜像（免梯子直连）**：[https://gitee.com/guailiiiiiiii/cs_theory](https://gitee.com/guailiiiiiiii/cs_theory)
  - `obsidian/`：已将全部 GitHub 数学公式无损转换为标准 `$...$` / `$$...$$` 语法的 Obsidian 离线笔记库（支持 Working Copy / Obsidian Git 一键拉取）。
  - `pdf/`：自动排版的全套笔记合集 PDF（带封面与 PDF 书签目录）、17 份按周分册 PDF 及双语习题解答 `习题解答_2_3_5章.pdf`，适合导入 GoodNotes / Notability / 苹果图书手写批注。
- 同步脚本与配置说明见 [scripts/ipad-sync/README.md](./scripts/ipad-sync/README.md)，由 [Sync iPad Obsidian & PDF to China Mirror](https://github.com/swordBone/cs_theory/actions/workflows/mirror-ipad.yml) 在推送 `main` 时自动构建。

## 按知识模块复习（Week 1–14 六大块）

将第 1–14 周按知识体系整合为 6 篇连贯模块笔记（去重衔接并保留全部完整证明与例题，原有按周笔记保持不变）。总览见 [Week 1–14 模块总览](./notes/modules/README.md)：

- [模块一：编码、前缀码与可数性（Week 1）](./notes/modules/01-encoding-and-countability.md)：表示方案、前缀码单射定理、$`\{0,1\}^*`$ 可数与不可计算函数存在性。
- [模块二：有限计算与布尔电路（Week 2–3）](./notes/modules/02-boolean-circuits-and-size.md)：NAND 完备性、LOOKUP、$`O(m2^n/n)`$ 上界、计数法下界、规模层级定理与通用求值器 `EVAL`。
- [模块三：正则语言与有限自动机（Week 4–7）](./notes/modules/03-regular-languages-and-automata.md)：布尔化、DFA/NFA 与子集构造、封闭性、正则表达式互转（Thompson/状态消除/路径递推）与正则抽引定理。
- [模块四：上下文无关语言与下推自动机（Week 8–9）](./notes/modules/04-context-free-languages-and-pda.md)：PDA（含奇偶回文规则与推导）、CFG、双向等价完整证明、CFL 封闭性、后缀闭包与 CFL 抽引定理。
- [模块五：图灵机、不可计算性与哥德尔不完备定理（Week 10–12）](./notes/modules/05-turing-machines-and-computability.md)：TM 与 NAND-TM 等价、通用图灵机、对角化与 `HALT`、归约与 Rice 定理完整证明、Quine 与 Kleene 递归定理（`MINI`）、哥德尔不完备定理与量化整数命题。
- [模块六：时间复杂度、时间层级定理、NP 与多项式时间归约（Week 13–14）](./notes/modules/06-time-complexity-np-and-reductions.md)：`TIME`、`P`、`EXP`、TM 与 `NAND-RAM` 多项式等价、高效通用 `NAND-RAM`、时间层级定理与 $`\mathbf{P}\subsetneq\mathbf{EXP}`$、形式证明系统到 `NP`、多项式时间归约（`3SAT ≤_p 01EQ ≤_p Subset Sum`）、`NP`-完备性与 Cook–Levin 定理。

## 小测复习

- [Week 1-5 小测复习汇总](./理论计算机科学导引_Week1-5_小测复习汇总.md)：公式速查、核心证明、构造例题、易错点和 12 道自测题及参考答案。

## 笔记列表

- [Week 1 整理笔记](./理论计算机科学导引_Week1_整理笔记.md)
- [Week 2 整理笔记](./理论计算机科学导引_Week2_整理笔记.md)
- [Week 3 整理笔记](./理论计算机科学导引_Week3_整理笔记.md)
- [Week 4 整理笔记](./理论计算机科学导引_Week4_整理笔记.md)
- [Week 5 整理笔记](./理论计算机科学导引_Week5_整理笔记.md)
- [Week6and7 合并笔记](./理论计算机科学导引_Week6and7_整理笔记.md)：子集构造、正则表达式、状态消除、路径递推与正则语言抽引定理；两份相同课件合并整理。
- [Week 8 整理笔记](./理论计算机科学导引_Week8_整理笔记.md)：PDA 的配置与接受、等量计数与回文、CFG 推导、CFG 到 PDA 的完整证明。
- [Week 9 整理笔记](./理论计算机科学导引_Week9_整理笔记.md)：PDA 与 CFG 等价、CFL 封闭性、抽引定理及后缀闭包，含完整证明。
- [Week 10 整理笔记](./理论计算机科学导引_Week10_整理笔记.md)：图灵机、NAND-TM、二进制加一、双向模拟，以及跳转、随机访问和多维数组的实现思路。
- [Week 11 整理笔记](./理论计算机科学导引_Week11_整理笔记.md)：通用图灵机、对角化、停机问题、可计算归约和 Rice 定理。

## L5 专题补充

根据新增的 `L5_0_1793243778225.pdf` 整理。原理按 Week 4、Week 5 通读，Week 6–7 按课堂顺序展开综合例题和抽引定理（泵引理）证明；下面三篇作为专题练习保留完整步骤，便于独立查阅。[专题目录](./notes/l5-automata/README.md)提供材料页码与阅读路线。

- [ε 闭包与子集构造练习](./notes/l5-automata/01-subset-construction.md)：初始闭包、字符后的闭包、空集陷阱与完整转移表。
- [正则表达式与状态消除例题](./notes/l5-automata/02-regular-expressions-and-elimination.md)：`(01∪0)*` 的 ε-NFA，以及 1 的个数模 3 余 1 的消除过程。
- [泵引理与非正则性证明](./notes/l5-automata/03-pumping-lemma.md)：量词、鸽巢证明、等量 0/1 与平方长度语言、带答案自测。

## 作业解答

- [作业 2 解答](./作业2_解答.md)：正则语言的补集、两个四状态 NFA 构造、含空转移的 NFA 转 DFA、正则表达式及重复串语言的抽引引理证明。
- [作业 3 解答](./作业3_解答.md)：四题完整中文证明与简明英文解答，包含前缀计数约束、二倍计数 PDA、前缀闭包与正则语言的等长连接；说明第 3 题 SUFF 名称与公式方向的区别。

## 习题解答 / Exercise Solutions

- [在线阅读最新版 PDF / Read the latest PDF](https://swordbone.github.io/cs_theory/solutions.pdf)
- [第 2、3、5 章选题解答（中英双语 LaTeX）](./习题解答_2_3_5章.tex)
- [自动编译状态与历史 / Build status and history](https://github.com/swordBone/cs_theory/actions/workflows/latex-pdf.yml)

涵盖 2.4、2.5(1)、2.14、3.9、3.14、5.1、5.2、5.3、5.4、5.9，包含完整中文及英文证明。
其中 5.4 包含对原题无限制输出长度表述的反例，以及修正版的计数证明。

在 Overleaf 中将 **Compiler** 设为 **XeLaTeX** 后编译；不要使用默认的 pdfLaTeX。
文件前半部分为中文解答，后半部分为英文解答，可从目录跳转。GitHub 文件页展示 `.tex` 源代码；上方固定链接提供编译后的 PDF。

The LaTeX document contains complete Chinese and English solutions to all ten exercises.
Compile with **XeLaTeX**; in Overleaf, select it explicitly in the project's **Compiler** settings.

### 自动编译与发布

推送到 `main` 且修改了解答 `.tex`、工作流或 PDF 跳转页时，GitHub Actions 会使用 XeLaTeX 自动编译，并在成功后更新 GitHub Pages 上的 PDF。也可在 Actions 的 **Build and publish PDF** 中点击 **Run workflow** 手动运行。

Pull request 只编译检查，不发布。编译失败时不会覆盖上一次成功发布的 PDF；可在运行记录的 `latex-build-log` 附件中查看日志。
每次成功编译还会提供 `exercise-solutions-pdf` 附件，保留 30 天；固定阅读链接始终指向最近一次成功发布的版本，不受附件保留期影响。

GitHub Actions compiles relevant changes on `main` with XeLaTeX and publishes the PDF only after a successful build. Pull requests are checked without deployment. The permanent PDF link serves the latest successful publication; downloadable build artifacts are retained for 30 days.

## 内容索引

| 周次 | 主要内容 | 课后习题 |
| --- | --- | --- |
| Week 1 | 问题与函数、编码、可数性与不可计算性 | [查看题目](./理论计算机科学导引_Week1_整理笔记.md#课后习题) |
| Week 2 | 布尔电路与 NAND、加法、LOOKUP、分块共享与 $`O(m2^n/n)`$ 上界 | [查看题目](./理论计算机科学导引_Week2_整理笔记.md#课后习题) |
| Week 3 | SIZE、程序编码与计数下界、规模层级定理、通用求值器 EVAL | [查看题目](./理论计算机科学导引_Week3_整理笔记.md#课后习题) |
| Week 4 | 变长输入与语言、DFA/NFA、正则语言、并集与连接封闭性、子集构造 | [查看题目](./理论计算机科学导引_Week4_整理笔记.md#课后习题) |
| Week 5 | DFA/NFA 等价、Kleene 星、正则表达式、Thompson 构造、状态消除法与路径递推 | [查看题目](./理论计算机科学导引_Week5_整理笔记.md#课后习题) |
| Week 6 and 7 | 合并相同课件；自动机转换例题、状态消除的完整计算、抽引定理证明与非正则性 | [查看题目](./理论计算机科学导引_Week6and7_整理笔记.md#课后习题) |
| Week 8 | 下推自动机、空串与栈语义、等量计数、回文、CFG 与 CFG→PDA | [查看题目](./理论计算机科学导引_Week8_整理笔记.md#课后习题) |
| Week 9 | 下推自动机、上下文无关文法、双向转换、CFL 抽引定理、交与补不封闭、后缀闭包 | [查看题目](./理论计算机科学导引_Week9_整理笔记.md#课后习题) |
| Week 10 | 图灵机运行与输出、NAND-TM 语法、INC 不变式、两种模型的双向模拟、常用编程功能的模拟 | [查看题目](./理论计算机科学导引_Week10_整理笔记.md#课后习题) |
| Week 11 | 图灵机编码与通用模拟、停机问题、HALTONZERO 与 ZEROFUNC 的归约、Rice 定理 | [查看题目](./理论计算机科学导引_Week11_整理笔记.md#课后习题) |

## 数学公式显示

请在文件页选择 **Preview** 阅读；**Code** 和 **Raw** 显示的是源代码。行内公式使用 GitHub 支持的美元符号加反引号写法，独立公式使用 `math` 围栏，参见 [GitHub 数学公式文档](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/writing-mathematical-expressions)。

第四周已将 GitHub 页面实际拒绝的 `\operatorname` 写法改为兼容的 `\mathrm`。后续检查既要验证 TeX 语法，也要检查 GitHub 的实际预览；仅在本地能渲染不代表平台一定接受全部命令。程序、真值表和伪代码仍保留代码块，不属于未渲染公式。

2026-11-15 已逐页检查此前 13 份 Markdown 的 GitHub 预览，1,942 处数学公式均已渲染，未返回公式错误；本次另将普通代码块中的数学表达式、文本形式的状态下标统一为数学排版。后续新增笔记也按相同方式检查。复制公式时请复制源文件中的完整数学标记；从渲染页面直接复制成纯文本，可能丢失上下标层级。

2026-11-16 新增 Week 10 后，复查全仓 17 份 Markdown，共 2,790 处公式，GitHub 预览均已成功渲染。检查中发现 Week 10 输入初始化的分段公式使用直接的小于号时，GitHub 报 `Missing \end{cases}`；改用 `\lt` 后恢复正常。分段公式中的小于关系优先使用该写法，避免本地 TeX 检查通过但网页仍无法显示。

2026-12-02 根据审阅建议完成本地复核：覆盖全仓 18 份 Markdown（含 Week 11、作业解答和 L5 专题），共 3,286 处公式通过 KaTeX 语法检查；99 处仓内链接的目标文件与章节锚点、103 张表格的列数检查通过。已将数学区域内残留的直接小于号统一为 `\lt`。上述结果属于本地检查，本次尚未复查 GitHub 在线预览。双语 LaTeX 解答已用 XeLaTeX/latexmk 编译为 22 页，并核对本次修改涉及页面的公式与排版。

现已将上述校验固化为自动化检查脚本 [scripts/check_notes.mjs](./scripts/check_notes.mjs) 与 GitHub Actions 工作流 [check-notes.yml](./.github/workflows/check-notes.yml)，每次推送与 Pull Request 自动校验全部 KaTeX 公式、禁用语法（数学区直接 `<` 与 `\operatorname`）、仓内链接与章节锚点、表格列数以及 Obsidian 导出一致性。
