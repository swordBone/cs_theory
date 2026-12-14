# 理论计算机科学导引：Week 1–14 六大知识模块总览

> 本目录将第 1 至第 14 周课程内容按内在知识体系整合为 **6 篇模块笔记**：去除跨周重复铺垫，保留全部核心定义、完整证明、经典例题、易错点与习题索引，适合阶段性系统复习。原有按周笔记均完整保留在仓库根目录，可随时对照查阅。

## 全局演进主线

```mermaid
flowchart LR
    M1["模块一：编码与可数性 (W1)"] -->|"有限对象编成二进制串"| M2["模块二：布尔电路与有限计算 (W2–3)"]
    M2 -->|"定长输入走向任意长输入"| M3["模块三：正则语言与有限自动机 (W4–7)"]
    M3 -->|"有限状态 + 栈"| M4["模块四：上下文无关语言与 PDA (W8–9)"]
    M4 -->|"无限读写带 + 递归自指"| M5["模块五：图灵机、不可计算性与哥德尔 (W10–12)"]
    M5 -->|"加上时间标尺与多项式验证"| M6["模块六：时间复杂度、NP 与归约 (W13–14)"]
```

## 六大模块索引

| 模块 | 覆盖周次 | 核心主题与主线定理 | 对应原周笔记 / 课件 | 配套练习 / 作业 |
| --- | :---: | --- | --- | --- |
| [模块一：编码、前缀码与可数性](./01-encoding-and-countability.md) | Week 1 | 表示方案、前缀码拼接单射定理、$`\{0,1\}^*`$ 可数、布尔函数不可数 | [Week 1](../../理论计算机科学导引_Week1_整理笔记.md) | [双语解答第 2 章](https://swordbone.github.io/cs_theory/solutions.pdf) |
| [模块二：有限计算与布尔电路](./02-boolean-circuits-and-size.md) | Week 2–3 | NAND 完备性、LOOKUP、Lupanov $`O(m2^n/n)`$ 上界、计数法 $`\Omega(2^n/n)`$ 下界、规模层级定理、`EVAL` | [Week 2](../../理论计算机科学导引_Week2_整理笔记.md) · [Week 3](../../理论计算机科学导引_Week3_整理笔记.md) | [双语解答第 3、5 章](https://swordbone.github.io/cs_theory/solutions.pdf) |
| [模块三：正则语言与有限自动机](./03-regular-languages-and-automata.md) | Week 4–7 | 布尔化、DFA 与积自动机、NFA 与子集构造、连接与星封闭、Thompson/状态消除/路径递推、正则抽引定理 | [Week 4](../../理论计算机科学导引_Week4_整理笔记.md) · [Week 5](../../理论计算机科学导引_Week5_整理笔记.md) · [Week 6–7](../../理论计算机科学导引_Week6and7_整理笔记.md) | [L5 专题](../l5-automata/README.md) · [作业 2](../../作业2_解答.md) |
| [模块四：上下文无关语言与下推自动机](./04-context-free-languages-and-pda.md) | Week 8–9 | PDA（含奇偶通用回文）、CFG、CFG$`\Leftrightarrow`$PDA 双向等价、CFL 封闭性与后缀闭包、CFL 抽引定理、交/补不封闭 | [Week 8](../../理论计算机科学导引_Week8_整理笔记.md) · [Week 9](../../理论计算机科学导引_Week9_整理笔记.md) | [作业 3](../../作业3_解答.md) |
| [模块五：图灵机、不可计算性与哥德尔不完备定理](./05-turing-machines-and-computability.md) | Week 10–12 | TM$`\Leftrightarrow`$NAND-TM、通用图灵机、对角化与 `HALT`、多一归约（`HALTONZERO`/`ZEROFUNC`）、Rice 定理、Quine 与递归定理（`MINI`）、哥德尔不完备定理与量化整数命题 | [Week 10](../../理论计算机科学导引_Week10_整理笔记.md) · [Week 11](../../理论计算机科学导引_Week11_整理笔记.md) · `w12.pptx` | 教材第 7–9、11 章习题 |
| [模块六：时间复杂度、时间层级定理、NP 与多项式时间归约](./06-time-complexity-np-and-reductions.md) | Week 13–14 | `TIME_TM`/`TIME_RAM`、`P` 与 `EXP`、TM$`\leftrightarrow`$NAND-RAM 多项式等价、高效通用机、时间层级定理与 $`\mathbf{P}\subsetneq\mathbf{EXP}`$、证明系统到 `NP`、$`\mathbf{P}\subseteq\mathbf{NP}\subseteq\mathbf{EXP}`$、多项式归约（`3SAT ≤_p 01EQ ≤_p Subset Sum`）、`NP`-完备与 Cook–Levin 定理 | `w13.pptx` · `w14.pptx` · `lnotes_book.pdf` | 教材第 13–15 章习题 + 文末自测 |

## 复习建议

- **先通读 6 篇模块笔记**：每篇自带知识主线图与完整证明，可快速建立从「编码 → 电路 → 自动机 → 下推自动机 → 图灵机与不可计算性/不完备性 → 时间复杂性与 NP 完备性」的完整框架。
- **再刷专题与小测自测**：
  - 前半期综合速查：[Week 1–5 小测复习汇总](../../理论计算机科学导引_Week1-5_小测复习汇总.md)；
  - 自动机手算强化：[L5 自动机构造与泵引理专题](../l5-automata/README.md)；
  - 证明题实战：[作业 2 解答](../../作业2_解答.md) · [作业 3 解答](../../作业3_解答.md)。

[返回仓库目录](../../README.md) · [开始阅读：模块一](./01-encoding-and-countability.md)
