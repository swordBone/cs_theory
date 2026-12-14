# 模块六：时间复杂度、时间层级定理、NP 与多项式时间归约（Week 13–14）

> **模块定位**：本篇整合 **Week 13（`w13.pptx`，141 页）** 与 **Week 14（`w14.pptx`，276 页）** 全部课堂板书，并系统对照课程教材 Boaz Barak《*Introduction to Theoretical Computer Science*》（`lnotes_book.pdf` 第 11、13、14、15 章）补全完整证明、具体正反样例、板书勘误与自测习题。
>
> 如果说模块五解决的是 **“哪些问题原则上可算、哪些根本不可算”（可计算性理论）**，那么本模块开启的就是 **“对能算的问题，能否在合理时间内算出来”（计算复杂性理论）**。全篇主线从时间复杂性类 $`\mathbf{P}`$、$`\mathbf{EXP}`$ 与 `NAND-RAM` 等价性出发，用**时间层级定理**严格证明 $`\mathbf{P}\subsetneq\mathbf{EXP}`$，再从**形式证明系统**自然过渡到 **$`\mathbf{NP}`$（多项式时间可验证）**，最后通过**多项式时间归约**（$`\mathrm{3SAT}\le_p\mathrm{01EQ}\le_p\mathrm{Subset\ Sum}`$）抵达 **$`\mathbf{NP}`$ 完备性**与 **Cook–Levin 定理**。

---

## 知识主线图

```mermaid
flowchart TD
    A["运行时间定义：TIME_TM(T(n)) 与 P, EXP"] --> B["NAND-RAM 与多项式等价：TIME_TM(T) ⊆ TIME_RAM(10T) ⊆ TIME_TM(T^4)"]
    B --> C["P 与 EXP 的模型无关性（扩展丘奇-图灵论题）"]
    B --> D["高效通用 NAND-RAM 程序 U(P,x)：开销 a|P|^b · T(|x|)"]
    D --> E["时间层级定理 (THT)：TIME_RAM(T log n) ∖ TIME_RAM(T) ≠ ∅"]
    E --> F["严格分离：P ⊊ EXP 与无限链 TIME(n) ⊊ TIME(n^2) ⊊ ..."]
    G["模块五：形式证明系统 V(x,t)（有效性 + 可靠性 + 完备性）"] -->|"多项式时间 + 短证明 |t| ≤ poly(|x|)"| H["复杂性类 NP（多项式时间可验证）"]
    F --> I["核心版图：P ⊆ NP ⊆ EXP（猜想 P ⊊ NP ⊊ EXP）"]
    H --> I
    H --> J["多项式时间归约 F ≤_p G（保 P / 保 NP / 传递性）"]
    J --> K["经典归约链：3SAT ≤_p 01EQ ≤_p Subset Sum"]
    K --> L["NP-完备性与 Cook-Levin 定理：3SAT, 01EQ, Subset Sum 均 NPC"]
```

---

## 1. 运行时间的形式化定义与基本复杂性类（`w13.pptx` · 教材 §13.1）

### 1.1 图灵机运行时间与 $`\mathrm{TIME}_{\mathrm{TM}}(T(n))`$

对于任意非平凡算法，运行步数不是固定常数，而是随输入长度 $`n=\lvert x\rvert`$ 增长的函数。在理论计算机科学中，我们关注的是**最坏情况（worst-case）**下的渐近增长阶。

- **定义（图灵机的运行时间，课堂版 / 教材 Def. 13.1）**：设 $`T:\mathbb N\to\mathbb N`$ 为时间界函数。
  - **课堂表述**：图灵机 $`M`$ 具有运行时间 $`T(n)`$，是指对所有 $`x\in\{0,1\}^n`$，$`M`$ 在输入 $`x`$ 上都在 $`O(T(n))`$ 步内停机。
  - **教材精确表述（Def. 13.1）**：称函数 $`F:\{0,1\}^*\to\{0,1\}^*`$ 可在 $`T(n)`$ 图灵机时间（TM-time）内计算，若存在图灵机 $`M`$ 及阈值 $`N_0\in\mathbb N`$，使得对一切**充分大的 $`n\gt N_0`$** 与一切 $`x\in\{0,1\}^n`$，$`M(x)`$ 至多执行 $`T(n)`$ 步即停机并输出 $`F(x)`$。
- **时间复杂性类 $`\mathrm{TIME}_{\mathrm{TM}}(T(n))`$**：

```math
\mathrm{TIME}_{\mathrm{TM}}(T(n)) = \bigl\{\, F:\{0,1\}^*\to\{0,1\} \;\big|\; F \text{ 可被某台运行时间为 } T(n) \text{ 的图灵机计算} \,\bigr\}.
```

> **细节提醒（教材 §13.1 重点）**：
> 1. **$`\mathrm{TIME}_{\mathrm{TM}}(T(n))`$ 是“布尔函数（判定问题）”的集合，不是图灵机的集合**！说“图灵机 $`M\in\mathrm{TIME}_{\mathrm{TM}}(n^2)`$”是类型错误，应当说“函数 $`F\in\mathrm{TIME}_{\mathrm{TM}}(n^2)`$”。
> 2. **为什么只考虑布尔输出 $`\{0,1\}`$？** 这只是为了技术便利：任意多比特输出函数 $`F:\{0,1\}^*\to\{0,1\}^*`$ 都可等价转化为布尔函数 $`G(x,i)=`$“$`F(x)`$ 的第 $`i`$ 个比特”（教材 Remark 13.3）。
> 3. **为什么要加“充分大的 $`n`$”？** 允许忽略有限个小长度输入上的边界常数，使我们能直接用渐近比较建立包含关系。

#### 样例 1.1（课堂板书 & 教材 Solved Exercise 13.1）：证明 $`\mathrm{TIME}_{\mathrm{TM}}(10\cdot n^3)\subseteq\mathrm{TIME}_{\mathrm{TM}}(2^n)`$

**证明**：任取 $`F\in\mathrm{TIME}_{\mathrm{TM}}(10\cdot n^3)`$。按教材定义，存在图灵机 $`M`$ 和常数 $`N_0`$，使得对一切 $`n\gt N_0`$ 和 $`x\in\{0,1\}^n`$，$`M(x)`$ 在至多 $`10n^3`$ 步内停机并输出 $`F(x)`$。

因为多项式增长慢于指数增长，即 $`10n^3 = o(2^n)`$，存在常数 $`N_1`$（具体可取 $`N_1=14`$，因为 $`10\times 15^3 = 33{,}750 \gt 2^{15}=32{,}768`$ 而 $`10\times 16^3 = 40{,}960 \lt 2^{16}=65{,}536`$，故取 $`N_1=15`$ 即可），使得对一切 $`n\gt N_1`$ 都有 $`10n^3 \lt 2^n`$。

令 $`N=\max\{N_0,N_1\}`$，则对一切 $`n\gt N`$ 与 $`x\in\{0,1\}^n`$，同一台图灵机 $`M`$ 在至多 $`10n^3\lt 2^n`$ 步内停机并输出 $`F(x)`$。因此 $`F\in\mathrm{TIME}_{\mathrm{TM}}(2^n)`$。证毕。

---

### 1.2 多项式时间 $`\mathbf{P}`$ 与指数时间 $`\mathbf{EXP}`$

我们最关心的核心分界线是**多项式时间（通常视为“高效可解 / tractable”）**与**指数时间（暴力穷举级 / intractable）**：

```math
\mathbf{P} = \bigcup_{c=1,2,3,\dots} \mathrm{TIME}_{\mathrm{TM}}(n^c), \qquad
\mathbf{EXP} = \bigcup_{c=1,2,3,\dots} \mathrm{TIME}_{\mathrm{TM}}\!\bigl(2^{n^c}\bigr).
```

#### 等价刻画（教材 Def. 13.2 & Solved Exercise 13.2）

$`F\in\mathbf{P}`$ 当且仅当存在多项式 $`p:\mathbb N\to\mathbb R`$ 和图灵机 $`M`$，使得对**每一个** $`x\in\{0,1\}^*`$，$`M(x)`$ 至多走 $`p(\lvert x\rvert)`$ 步就停机并输出 $`F(x)`$。

**为什么与并集定义等价？**
- **$`(\Rightarrow)`$**：若 $`M`$ 在至多 $`p(n)=\sum_{i=0}^{d} a_i n^i`$ 步停机（$`a_d\ne 0`$），由于 $`p(n)=o(n^{d+1})`$，对充分大的 $`n`$ 必有 $`p(n)\lt n^{d+1}`$，故 $`F\in\mathrm{TIME}_{\mathrm{TM}}(n^{d+1})\subseteq\bigcup_{c\ge 1}\mathrm{TIME}_{\mathrm{TM}}(n^c)`$。
- **$`(\Leftarrow)`$**：若 $`F\in\mathrm{TIME}_{\mathrm{TM}}(n^c)`$，即存在阈值 $`N_0`$ 使 $`n\gt N_0`$ 时 $`M`$ 至多走 $`n^c`$ 步；记 $`T_0`$ 为 $`M`$ 在所有长度 $`\le N_0`$ 的有限个输入上的最大停机步数，取多项式 $`p(n)=n^c+T_0`$，则 $`M`$ 对**所有**输入 $`x`$ 都在至多 $`p(\lvert x\rvert)`$ 步内停机。

同理，$`F\in\mathbf{EXP}`$ 当且仅当存在多项式 $`p`$ 与图灵机 $`M`$，使 $`M(x)`$ 总在 $`2^{p(\lvert x\rvert)}`$ 步内停机输出 $`F(x)`$。

> **高频误区警告（教材 §13.1.1）**：
> $`\mathbf{EXP}`$ 的含义是 **“至多指数时间就能算出来”**，而**不是**“必须花指数时间 / 不在 $`\mathbf{P}`$ 中”！因为 $`n^c = o(2^n)`$，任何多项式时间算法天然也是指数时间算法，所以恒有：
> ```math
> \mathbf{P} \subseteq \mathbf{EXP}.
> ```

#### 经典问题对照表：已知在 $`\mathbf{P}`$ 中 vs 已知在 $`\mathbf{EXP}`$ 中但不知是否在 $`\mathbf{P}`$ 中（教材 Ch. 12–13）

| 已知在 $`\mathbf{P}`$ 中（多项式时间可解） | 已知在 $`\mathbf{EXP}`$ 中、尚不知是否在 $`\mathbf{P}`$ 中 | 直观对比 |
| --- | --- | --- |
| 最短路径（Shortest Path） | 最长简单路径（Longest Path） | 都是找路径，但无负权最短路有贪心/松弛性质，最长路无局部最优子结构 |
| 最小割（Min Cut） | 最大割（Max Cut） | 最小割可归约为最大流/线性规划，最大割是典型困难组合优化 |
| `2SAT`（每条子句至多 2 个文字） | `3SAT`（每条子句 3 个文字） | 2 与 3 之间出现戏剧性的“相变” |
| 实数域线性方程组（Linear Eqs） | 0/1 线性方程组（`01EQ`）/ 二次方程组（`QUADEQ`） | 实数高斯消元是 $`O(n^3)`$，但离散 0/1 约束或二次项打破线性结构 |
| 矩阵行列式（Determinant） | 矩阵积和式（Permanent） | 仅仅去掉交错符号 $`(-1)^{\mathrm{sgn}(\pi)}`$，复杂度天差地别 |
| 素性判定（Primality，AKS 算法） | 整数分解（Integer Factoring） | 判是不是素数在 $`\mathbf{P}`$ 中，找出因子至今无经典多项式算法 |

---

## 2. `NAND-RAM` 模型与多项式时间等价性（`w13.pptx` · 教材 §13.2–13.3）

### 2.1 三种计算模型对比：`TM` vs `NAND-TM` vs `NAND-RAM`

单带图灵机虽然结构极简，但读写头只能一格一格左右挪动，导致连本科算法课里最基础的**归并排序（Merge Sort）**都无法在单带图灵机上做到 $`O(n\log n)`$（甚至连判断回文串在单带图灵机上都需要 $`\Omega(n^2)`$ 步）。

为了贴合真实计算机体系结构（随机访问内存 + 整数寄存器 + 跳转），教材引入 **`NAND-RAM`** 模型（对应常规算法课的 RAM 机）：

| 计算模型 | 内存访问方式 | 标量与数组元素类型 | 核心控制指令 | 典型步数度量 |
| --- | --- | --- | --- | --- |
| 单带图灵机（`TM`） | 顺序移动读写头（每次 $`\pm 1`$ 格） | 有限带字母表符号 | 状态转移表 $`\delta(q,\sigma)`$ | 转移步数 $`\mathrm{TIME}_{\mathrm{TM}}(T(n))`$ |
| `NAND-TM` 程序 | 单索引变量 `i` 每次 `i++` / `i--` | 仅布尔值 `0/1` | `NAND(...)` + `MODANDJMP(...)` | 主循环迭代次数（与 TM 同阶） |
| `NAND-RAM` 程序 | **随机访问** `Arr[idx]`（一步到位） | **自然数整数**（支持加减乘除与比较） | 条件跳转 + 间接寻址 | 执行的指令行数 $`\mathrm{TIME}_{\mathrm{RAM}}(T(n))`$ |

**定义（RAM 运行时间，教材 Def. 13.4）**：记 $`\mathrm{TIME}_{\mathrm{RAM}}(T(n))`$ 为所有可被某个 `NAND-RAM` 程序在（对充分大的 $`n`$）至多执行 $`T(n)`$ 行指令内计算的布尔函数集合。教材后续将 $`\mathrm{TIME}_{\mathrm{RAM}}(T(n))`$ 简记为默认时间类 $`\mathrm{TIME}(T(n))`$。

---

### 2.2 多项式时间等价定理（`w13.pptx` · 教材 Theorem 13.5）

**定理 2.1（TM 与 RAM 的多项式时间等价）**：设 $`T:\mathbb N\to\mathbb N`$ 满足 $`T(n)\ge n`$ 且映射 $`n\mapsto T(n)`$ 可被图灵机在 $`O(T(n))`$ 时间内算出，则：

```math
\mathrm{TIME}_{\mathrm{TM}}(T(n)) \;\subseteq\; \mathrm{TIME}_{\mathrm{RAM}}\bigl(10\cdot T(n)\bigr) \;\subseteq\; \mathrm{TIME}_{\mathrm{TM}}\bigl(T(n)^4\bigr).
```

#### 证明思路拆解（为什么只需至多 $`T^4`$ 的多项式开销？）

1. **左包含 $`\mathrm{TIME}_{\mathrm{TM}}(T(n)) \subseteq \mathrm{TIME}_{\mathrm{RAM}}(10\cdot T(n))`$（容易方向）**：
   - `NAND-RAM` 可以直接把图灵机的纸带存成一个数组 `Tape[]`，用标量 `head` 记录读写头位置、`state` 记录当前状态、查表数组存转移函数 $`\delta`$。
   - 模拟图灵机 1 步只需读 `Tape[head]`、查表、改写 `Tape[head]`、更新 `head` 与 `state`，总共花费常数（$`\le 10`$）行 `NAND-RAM` 指令。因此 $`T(n)`$ 步 TM 至多对应 $`10\cdot T(n)`$ 行 RAM。

2. **右包含 $`\mathrm{TIME}_{\mathrm{RAM}}(T(n)) \subseteq \mathrm{TIME}_{\mathrm{TM}}(T(n)^4)`$（核心方向，教材 §13.2 四步细账）**：
   由于每步 `NAND-TM` 迭代等价于常数步图灵机转移，只需把 $`T(n)`$ 步 `NAND-RAM` 逐步“剥离高级特性”并编译为 `NAND-TM`：
   - **第 1 步（数值上界与比特宽）**：若 `NAND-RAM` 仅运行 $`T(n)`$ 步，初始值来自输入与常数，每次加一/算术操作（注：在 Barak 教材的 `NAND-RAM` 定义中每次算术不会指数爆炸，每个变量/数组元素的数值上界均为 $`O(T(n))`$），因此每个整数最多用 $`\ell = \lceil\log_2 T(n)\rceil`$ 比特编码，且最多访问 $`T(n)`$ 个数组下标。
   - **第 2 步（把整数数组编码为二维布尔数组）**：一个长度 $`\le T(n)`$、元素为 $`\ell`$ 比特整数的数组，可展平为长度 $`T(n)\cdot\ell = O(T(n)\log T(n))`$ 的一维布尔数组。
   - **第 3 步（小学竖式算术）**：对 $`\ell`$ 比特整数做加减比较等操作，花费 $`\mathrm{poly}(\ell)=\mathrm{poly}(\log T(n))`$ 步。
   - **第 4 步（用顺序扫描模拟随机访问——最贵的一步）**：要在顺序带模型中访问 `Foo[Bar]`（其中地址存在 `Bar` 中，数值 $`\le T(n)`$）：
     - 先把 `Bar` 复制到临时计数器 `Temp`，并设一个标记数组 `Index` 在第 0 位放 `1`、其余为 `0`；
     - 重复执行直到 `Temp == 0`（至多重复 $`T(n)`$ 轮）：
       1. 把 `Temp` 减 1（花费 $`\mathrm{poly}(\log T(n))`$）；
       2. 把扫描指针拉回 0，再向右扫到 `Index` 中 `1` 的位置，把 `1` 往右挪一格（花费 $`O(T(n))`$）；
     - 循环结束后，`Index` 中 `1` 所在的格子正好就是目标下标！这一单次随机访问共花费 $`O(T(n)^2)`$ 步。
   - **总步数**：每模拟 1 步 `NAND-RAM` 需花费 $`O\bigl(T(n)^2\cdot\mathrm{poly}(\log T(n))\bigr)`$ 步 `NAND-TM`，共模拟 $`T(n)`$ 步，总计：
     ```math
     O\bigl(T(n)^3 \cdot \mathrm{poly}(\log T(n))\bigr) \;\lt\; T(n)^4 \quad (\text{对充分大的 } n).
     ```

#### 直接推论：$`\mathbf{P}`$ 与 $`\mathbf{EXP}`$ 的模型无关性

分别代入 $`T(n)=n^a`$（注意 $`10n^a=o(n^{a+1})`$，故 $`\mathrm{TIME}_{\mathrm{TM}}(n^a)\subseteq\mathrm{TIME}_{\mathrm{RAM}}(n^{a+1})\subseteq\mathrm{TIME}_{\mathrm{TM}}(n^{4a+4})`$）与 $`T(n)=2^{n^a}`$（注意 $`(2^{n^a})^4 = 2^{4n^a}\lt 2^{n^{a+1}}`$），立得：

```math
\mathbf{P} = \bigcup_{c=1,2,3,\dots} \mathrm{TIME}_{\mathrm{TM}}(n^c) = \bigcup_{c=1,2,3,\dots} \mathrm{TIME}_{\mathrm{RAM}}(n^c),
```

```math
\mathbf{EXP} = \bigcup_{c=1,2,3,\dots} \mathrm{TIME}_{\mathrm{TM}}\!\bigl(2^{n^c}\bigr) = \bigcup_{c=1,2,3,\dots} \mathrm{TIME}_{\mathrm{RAM}}\!\bigl(2^{n^c}\bigr).
```

> **课堂板书勘误提示**：`w13.pptx` 板书在写第二行 $`\mathbf{EXP}`$ 的 RAM 表达式时，右端笔误写成了 $`\bigcup_{c=1,2,3,\dots}\mathrm{TIME}_{\mathrm{RAM}}(n^c)`$（抄成了 $`\mathbf{P}`$ 的上界）。对照教材 §13.2（p.426）与定义，正确应为 $`\bigcup_{c=1,2,3,\dots}\mathrm{TIME}_{\mathrm{RAM}}(2^{n^c})`$。

**方法论意义（“鱼与熊掌兼得”）**：只要我们只关心“多项式 vs 指数”这一粗粒度分界，**想设计算法时**可以尽情使用高级语言 / `NAND-RAM` 的便利；**想证明理论下界或分析形式结构时**可以退回极简的图灵机或 `NAND-TM`！

---

### 2.3 扩展丘奇–图灵论题（Extended Church–Turing Thesis，教材 §13.3）

| 版本 | 核心主张 | 现状与潜在挑战 |
| --- | --- | --- |
| 普通丘奇–图灵论题（模块五） | 任何物理可实现的计算设备能算的函数集合，都与图灵机相同（不限制时间开销） | 至今无任何已知反例 |
| **扩展丘奇–图灵论题（ECTT）** | 任何可扩展的物理计算设备消耗 $`S(n)`$ 物理资源能算的函数，都可在图灵机/RAM 上用 $`\mathrm{poly}(S(n))`$ 时间模拟 | 涵盖 C/Python/并行机/元胞自动机/DNA 计算；**唯一严肃挑战是量子计算**（Shor 算法能在量子多项式时间内做整数分解，而经典至今不知是否在 $`\mathbf{P}`$ 中） |

---

## 3. 高效通用 `NAND-RAM` 与时间层级定理（`w13.pptx` + `w14.pptx` · 教材 §13.4–13.5）

我们已经知道 $`\mathbf{P}\subseteq\mathbf{EXP}`$，但**多给计算时间，是不是真的能算出以前算不出来的函数？** 尤其是：**$`\mathbf{P}\subsetneq\mathbf{EXP}`$ 严格成立吗？** 答案是肯定的，工具正是**时间层级定理（Time Hierarchy Theorem）**。

### 3.1 高效通用 `NAND-RAM` 解释器（Theorem 13.7）

回想模块五的通用图灵机 $`U(M,x)=M(x)`$。在单带图灵机上做通用模拟通常有较高多项式开销；但在 `NAND-RAM` 上，我们可以写出一个**仅带常数倍（相对输入长度 $`|x|`$ 而言）开销的通用解释器**！

**定理 3.1（高效通用 `NAND-RAM` 程序，教材 Theorem 13.7）**：存在一个固定的 `NAND-RAM` 程序 $`U`$ 以及通用常数 $`a,b\gt 0`$，使得：
1. **通用性**：对任意 `NAND-RAM` 程序 $`P`$ 和输入 $`x`$，$`U(P,x)=P(x)`$；
2. **高效性**：若 $`P(x)`$ 在 $`T(\lvert x\rvert)`$ 步内停机，则 $`U(P,x)`$ 至多运行

```math
a \cdot \lvert P\rvert^b \cdot T(\lvert x\rvert)
```

步即停机。

#### 为什么模拟开销能压到 $`O_{|P|}(T(\lvert x\rvert))`$？（内存交错布局，教材 Fig. 13.5）

假设被模拟程序 $`P`$ 共使用了 $`t`$ 个不同的变量名（编号为 $`0,1,\dots,t-1`$），解释器 $`U`$ 用**单一数组 `Vars`** 存储 $`P`$ 的全部标量和数组变量：
- 将 `Vars` 按每块长度 $`t`$ 划分成块 $`0, 1, 2, \dots`$；
- 若第 $`s`$ 个变量是标量，存放在 `Vars[s]`（第 0 块）；
- 若第 $`s`$ 个变量是数组 `Foo`，则 `Foo[i]` 存放在 **`Vars[t * i + s]`**（第 $`i`$ 块的第 $`s`$ 个槽位）！

```mermaid
flowchart LR
    subgraph B0["Block 0 (下标 i=0 / 标量)"]
        V0["Vars[0]: var0[0]"]
        V1["Vars[1]: var1[0]"]
        V2["Vars[t-1]: var_{t-1}[0]"]
    end
    subgraph B1["Block 1 (下标 i=1)"]
        V3["Vars[t+0]: var0[1]"]
        V4["Vars[t+1]: var1[1]"]
        V5["Vars[2t-1]: var_{t-1}[1]"]
    end
    subgraph Bi["Block i (下标 i)"]
        V6["Vars[t*i + s]: var_s[i]"]
    end
    B0 --> B1 --> Bi
```

- **初始化**：扫描 $`P`$ 的源码，把指令解码到数组 `Program[]`，变量名映射成 $`0,\dots,t-1`$（耗时 $`\mathrm{poly}(\lvert P\rvert)`$，与 $`\lvert x\rvert`$ 无关）；
- **单步执行**：按 `program_counter` 取出当前指令，用一次乘法 `t * i + s` 在 $`O(1)`$ 时间内直接随机读写操作数并执行！每模拟 1 步只需与 $`T`$ 无关的 $`O(\mathrm{poly}(\lvert P\rvert))`$ 步。

> **教材推论（定时通用图灵机，Theorem 13.8）**：定义
> ```math
> \mathrm{TIMEDEVAL}(M, x, 1^T) = \begin{cases} M(x), & \text{若 } M(x) \text{ 在至多 } T \text{ 步内停机}, \\ 0, & \text{否则}. \end{cases}
> ```
> 则 $`\mathrm{TIMEDEVAL}\in\mathbf{P}`$！
> **关键细节**：步数预算 $`T`$ 必须以**一元编码 $`1^T`$**（长度为 $`T`$ 的串）给出！因为如果 $`T`$ 用二进制编码（长度只有 $`\log_2 T`$），模拟 $`T`$ 步相对输入长度是指数时间；用一元编码后，输入总长 $`\ge T`$，模拟 $`O(T)`$ 步就是多项式时间。

---

### 3.2 “好函数”（Nice Function）与时间层级定理陈述

为了排除病态时间界（例如连输入都读不完的 $`T(n)=\log n`$，或者 $`T(n)`$ 本身不可计算），定义：

**定义（好函数 / 时间构造函数，课堂板书 & 教材 Remark 13.6）**：函数 $`T:\mathbb N\to\mathbb N`$ 称为 **nice function**，如果满足三条：
1. **足够读输入**：$`\forall n\in\mathbb N,\; T(n)\ge n`$；
2. **单调不减**：$`n'\ge n \implies T(n')\ge T(n)`$；
3. **时间可计算**：给定输入长度 $`n`$（或长度为 $`n`$ 的串 $`x`$），可在 $`O(T(n))`$ 时间内算出 $`T(n)`$（教材等价表述：映射 $`x\mapsto 1^{T(\lvert x\rvert)}`$ 可在 $`O(T(n))`$ RAM 时间内算出）。

日常遇到的所有正常复杂度函数——如 $`n,\; n\log n,\; n^2,\; n^3,\; n^{\log n},\; 2^{\sqrt n},\; 2^n`$——全都是 nice function！

**定理 3.2（时间层级定理 / Time Hierarchy Theorem，`w13.pptx` · 教材 Theorem 13.9）**：
对任意 nice function $`T:\mathbb N\to\mathbb N`$，都存在布尔函数 $`F:\{0,1\}^*\to\{0,1\}`$ 满足：

```math
F \;\in\; \mathrm{TIME}_{\mathrm{RAM}}\bigl(T(n)\log n\bigr) \;\setminus\; \mathrm{TIME}_{\mathrm{RAM}}\bigl(T(n)\bigr).
```

直观上，只要把时间预算稍微放宽一个 $`\log n`$ 因子，能计算的问题集合就会**严格变大**！

---

### 3.3 完整证明：有界停机函数 $`\mathrm{HALT}_T`$ + 带填充对角化（`w13.pptx` & `w14.pptx`）

#### 证明背后的三大精妙设计（先看懂动机，再看细节！）

时间层级定理的证明本质上是**“带时钟计时的停机问题对角化”**。如果照搬模块五的无界 `HALT` 证明，会撞上三个技术障碍，本证明用三个精准“补丁”逐一化解：

| 技术障碍 | 为什么会卡住？ | 证明中的精准补丁 |
| --- | --- | --- |
| **障碍 1：模拟开销依赖 $`\lvert P\rvert`$** | 通用程序 $`U(P,x)`$ 耗时 $`a\lvert P\rvert^b \cdot T`$；如果 $`\lvert P\rvert`$ 接近总输入长 $`n`$，系数 $`\lvert P\rvert^b`$ 会把 $`T(n)\log n`$ 撑爆！ | 在函数定义中硬性限制 **$`\lvert P\rvert \le \log\log \lvert x\rvert`$**！于是对任意常数 $`b`$ 都有 $`(\log\log\lvert x\rvert)^b = o(\log \lvert x\rvert)`$，完美压进 $`\log n`$ 内！ |
| **障碍 2：反证程序 $`Q`$ 有额外包装开销** | 即使 $`P^*`$ 在 $`T`$ 步内算出 `HALT_T`，反证程序 $`Q`$ 还要解析输入、调用 $`P^*`$、判断分支，总步数会比 $`1\cdot T`$ 略大（例如 $`10\cdot T`$） | 把 `HALT_T` 的停机判定阈值设成 **`100 · T(|P|+|x|)`** 而不是 $`1\cdot T`$！留出 100 倍安全裕量吸收 $`Q`$ 的线性包装开销！ |
| **障碍 3：自指输入 $`(Q, Q)`$ 违背长度限制** | $`Q`$ 自身描述长度 $`\ell=\lvert Q\rvert`$ 是固定常数，显然不满足 $`\lvert Q\rvert \le \log\log \lvert Q\rvert`$ | **输入填充（Padding）**：喂给 $`Q`$ 的不是 $`Q`$，而是 $`z = Q1^m`$（后面拖一长串 $`m`$ 个 `1`），取 $`m\gt 2^{2^{1000\ell}}`$ 使 $`\lvert Q\rvert \le 0.1\log\log m \lt \log\log\lvert Q1^m\rvert`$！ |

#### 构造函数 $`\mathrm{HALT}_T`$

固定任意 nice function $`T:\mathbb N\to\mathbb N`$，定义有界停机函数 $`\mathrm{HALT}_T:\{0,1\}^*\to\{0,1\}`$：给定编码二元组 $`(P,x)`$（输入总长记为 $`n=\lvert P\rvert+\lvert x\rvert`$），

```math
\mathrm{HALT}_T(P, x) = \begin{cases}
1, & \text{若 } P \text{ 是合法的 NAND-RAM 程序、}\lvert P\rvert \le \log\log\lvert x\rvert \text{ 且 } P(x) \text{ 在至多 } 100\cdot T(\lvert P\rvert+\lvert x\rvert) \text{ 步内停机}, \\
0, & \text{否则}.
\end{cases}
```

> 注：`w13.pptx` 板书一开始写的是 $`T(\lvert P\rvert+\lvert x\rvert)`$，随后老师用插入符号 `^ 100` 补成了 $`100\cdot T(\lvert P\rvert+\lvert x\rvert)`$。下面我们只需证明两个 Claim，合并即得时间层级定理！

---

#### Claim 1（上界，证明在 `w13.pptx`）：$`\mathrm{HALT}_T \in \mathrm{TIME}_{\mathrm{RAM}}\bigl(T(n)\log n\bigr)`$

构造如下 `NAND-RAM` 算法计算 $`\mathrm{HALT}_T(P,x)`$（输入总长 $`n=\lvert P\rvert+\lvert x\rvert`$）：

| 步骤 | 算法操作 | 时间开销 | 说明 |
| :---: | --- | --- | --- |
| 1 | 检查编码合法性及是否满足 $`\lvert P\rvert \gt \log\log\lvert x\rvert`$；若是，直接 `return 0` | $`O(\lvert P\rvert + \lvert x\rvert) = O(n)`$ | 因为 $`T`$ 是 nice function，有 $`n\le T(n)`$ |
| 2 | 计算步数基数 $`T_0 = T(\lvert P\rvert+\lvert x\rvert)`$ | $`O(T(\lvert P\rvert+\lvert x\rvert)) = O(T_0)`$ | 由 nice function 第 3 条（时间可计算） |
| 3 | 调用高效通用程序 $`U`$，模拟 $`P`$ 在输入 $`x`$ 上运行至多 **`100 * T_0`** 步 | $`a \cdot \lvert P\rvert^b \cdot 100 T_0`$ | 由定理 3.1（高效通用 `NAND-RAM`） |
| 4 | 若 $`P`$ 在这 **`100 * T_0`** 步内停机，则 `return 1`；否则 `return 0` | $`O(1)`$ | `w13` 板书第 5 行漏写了系数 `100`，此处与第 4 行统一修正为 $`100 T_0`$ |

**总运行时间放缩链**：当程序执行到第 3 步时，必满足 $`\lvert P\rvert \le \log\log\lvert x\rvert`$，因此：

```math
\begin{aligned}
\text{total time}
&= O\bigl(\lvert P\rvert^b \cdot T_0\bigr) \\
&= O\bigl(\lvert P\rvert^b \cdot T(\lvert P\rvert+\lvert x\rvert)\bigr) \\
&\le O\Bigl((\log\log\lvert x\rvert)^b \cdot T(\lvert P\rvert+\lvert x\rvert)\Bigr) \\
&\le O\bigl(T(\lvert P\rvert+\lvert x\rvert) \cdot \log(\lvert P\rvert+\lvert x\rvert)\bigr) \\
&= O\bigl(T(n)\log n\bigr).
\end{aligned}
```

这里倒数第二步用到了对任意固定常数 $`b\gt 0`$ 均有 $`(\log\log m)^b = o(\log m)`$（令 $`u=\log m`$，即 $`(\log u)^b = o(u)`$），从而对充分大的 $`n`$ 甚至有总步数 $`\le T(n)\log n`$。故 **Claim 1 得证**！

---

#### Claim 2（下界，证明在 `w14.pptx` slides 26–52 · 教材 p.435–436）：$`\mathrm{HALT}_T \notin \mathrm{TIME}_{\mathrm{RAM}}\bigl(T(n)\bigr)`$

**证明（反证法 + 带填充对角化）**：

假设存在 `NAND-RAM` 程序 $`P^*`$，能在至多 $`T(\lvert P\rvert+\lvert x\rvert)`$ 步内正确计算 $`\mathrm{HALT}_T(P,x)`$。

我们利用 $`P^*`$ 构造如下“唱反调”的 `NAND-RAM` 程序 $`Q`$（输入为串 $`z`$）：

```text
Q(z):
  1. 检查 z 是否形如 P · 1^m（其中 P 是合法 NAND-RAM 程序，且 |P| <= 0.1 * log log m）；
     若不是，直接 return 0 并停机。
  2. 计算 b = P*(P, P · 1^m)        // 即调用假设存在的算法求 HALT_T(P, z)，耗时 <= T(2|P| + m)
  3. if b == 1:
  4.     loop forever               // 若预测我会在 100·T 内停机，我就故意死循环！
  5. else:
  6.     halt (return 0)            // 若预测我停不了机，我就立刻停机！
```

于是对任意满足 $`\lvert P\rvert \le 0.1\log\log m`$ 的输入 $`z = P 1^m`$，程序 $`Q`$ 的行为满足（`w14.pptx` slide 47）：

```math
Q(P 1^m) = \begin{cases}
\text{loop forever}, & \text{若 } P \text{ 在 } P1^m \text{ 上于至多 } 100\cdot T(2\lvert P\rvert+m) \text{ 步内停机}, \\
\text{halt}, & \text{否则}.
\end{cases}
```

现在设 $`\ell = \lvert Q\rvert`$ 为程序 $`Q`$ 自身的固定描述长度，挑选一个足够大的填充长度 $`m \gt 2^{2^{1000\ell}}`$（保证 $`\ell \le 0.1\log\log m \lt \log\log(\ell+m)`$），考察把 $`z^* = Q 1^m`$ 喂给 $`Q`$ 自身时的输入对 $`(Q, Q1^m)`$（总输入长为 $`N = \lvert Q\rvert + \lvert Q1^m\rvert = 2\ell + m`$）。

```mermaid
flowchart LR
    Case1["情形 1：HALT_T(Q, Q1^m) = 1（定义：Q 在 100·T(N) 步内停机）"] -->|"P* 返回 b=1"| Loop["Q 执行死循环：不可能在 100·T(N) 步内停机"]
    Loop --> C1["矛盾"]
    Case2["情形 2：HALT_T(Q, Q1^m) = 0（定义：Q 不在 100·T(N) 步内停机）"] -->|"P* 返回 b=0"| Halt["Q 立刻停机：总步数 ≤ 5|z*| + T(N) + O(1) ≤ 10·T(N) ≤ 100·T(N)"]
    Halt --> C2["矛盾"]
```

严格分两种情形导出矛盾：
- **情形 1：$`\mathrm{HALT}_T(Q, Q1^m) = 1`$**。
  - 由 $`\mathrm{HALT}_T`$ 的定义，$`Q`$ 在输入 $`Q1^m`$ 上必在至多 $`100\cdot T(2\ell+m)`$ 步内停机。
  - 但另一方面，由于 $`P^*`$ 正确计算 $`\mathrm{HALT}_T`$，第 2 行得到 $`b=1`$，于是 $`Q`$ 进入第 4 行的**死循环**，永远不会停机——当然不可能在 $`100\cdot T(2\ell+m)`$ 步内停机！**矛盾**！
- **情形 2：$`\mathrm{HALT}_T(Q, Q1^m) = 0`$**。
  - 由于 $`\lvert Q\rvert = \ell \le 0.1\log\log m \lt \log\log(\ell+m)`$，输入长度条件已满足，故 $`\mathrm{HALT}_T(Q, Q1^m)=0`$ 意味着：**$`Q`$ 在输入 $`Q1^m`$ 上不能在 $`100\cdot T(2\ell+m)`$ 步内停机**。
  - 但另一方面，由于 $`P^*`$ 返回 $`b=0`$，$`Q`$ 跳过死循环、直接停机！我们来核算 $`Q(Q1^m)`$ 实际花的总步数：
    - 第 1 步（解析 $`z^*=Q1^m`$ 并检验长度条件）：线性扫描，耗时 $`\le 5\lvert z^*\rvert \le 5(2\ell+m) \le 5\cdot T(2\ell+m)`$（因 $`T`$ 是 nice function，有 $`T(N)\ge N`$）；
    - 第 2 步（运行 $`P^*(Q, Q1^m)`$）：按反证假设，耗时 $`\le T(2\ell+m)`$；
    - 第 3–6 步（判断与停机）：常数步 $`O(1)`$。
    - 合并总步数：
      ```math
      \text{steps}\bigl(Q(Q1^m)\bigr) \;\le\; 5\cdot T(2\ell+m) + T(2\ell+m) + O(1) \;\lt\; 10\cdot T(2\ell+m) \;\lt\; 100\cdot T(2\ell+m).
      ```
  - 这说明 $`Q(Q1^m)`$ 明明在 $`100\cdot T(2\ell+m)`$ 步内停机了，按定义应当有 $`\mathrm{HALT}_T(Q,Q1^m)=1`$！**矛盾**！

两种情形皆矛盾，故假设不成立，$`\mathrm{HALT}_T \notin \mathrm{TIME}_{\mathrm{RAM}}(T(n))`$。**Claim 2 与时间层级定理全部证毕！**

---

### 3.4 核心推论：严格无限层级与 $`\mathbf{P}\subsetneq\mathbf{EXP}`$（`w14.pptx` slides 55–64 · 教材 Solved Ex. 13.3）

1. **多项式内部的无限真包含链**：对任意整数 $`k\ge 1`$，因为 $`n^k\log n = o(n^{k+1})`$，由时间层级定理立得：
   ```math
   \mathrm{TIME}_{\mathrm{RAM}}(n) \;\subsetneq\; \mathrm{TIME}_{\mathrm{RAM}}(n^2) \;\subsetneq\; \mathrm{TIME}_{\mathrm{RAM}}(n^3) \;\subsetneq\; \cdots \;\subsetneq\; \mathbf{P}.
   ```
2. **定理 3.3（$`\mathbf{P}\subsetneq\mathbf{EXP}`$，教材 Solved Exercise 13.3）**：存在既可计算又在指数时间内可解、但**绝对不存在任何多项式时间算法**的布尔函数！
   - **完整证明**：取两个 nice function：
     ```math
     T'(n) = n^{\frac{1}{2}\log n}, \qquad T(n) = n^{\log n}.
     ```
     由于 $`T'(n)\log n = n^{\frac{1}{2}\log n}\cdot\log n \lt n^{\log n} = T(n)`$（对充分大的 $`n`$），由时间层级定理，存在布尔函数
     ```math
     F \;\in\; \mathrm{TIME}_{\mathrm{RAM}}\bigl(T'(n)\log n\bigr) \setminus \mathrm{TIME}_{\mathrm{RAM}}\bigl(T'(n)\bigr) \;\subseteq\; \mathrm{TIME}_{\mathrm{RAM}}\bigl(n^{\log n}\bigr) \setminus \mathrm{TIME}_{\mathrm{RAM}}\bigl(n^{\frac{1}{2}\log n}\bigr).
     ```
     - **证明 $`F\in\mathbf{EXP}`$**：对充分大的 $`n`$，$`n^{\log n} = 2^{(\log n)^2} \lt 2^n`$，故 $`F\in\mathrm{TIME}_{\mathrm{RAM}}(2^n)\subseteq\mathbf{EXP}`$。
     - **证明 $`F\notin\mathbf{P}`$**：反设 $`F\in\mathbf{P}`$，则存在常数 $`c\ge 1`$ 使 $`F\in\mathrm{TIME}_{\mathrm{RAM}}(n^c)`$。但对充分大的 $`n`$（只要 $`\frac{1}{2}\log n \gt c`$，即 $`n\gt 2^{2c}`$），有 $`n^c \lt n^{\frac{1}{2}\log n}`$，从而推出 $`F\in\mathrm{TIME}_{\mathrm{RAM}}(n^{\frac{1}{2}\log n})`$，与 $`F`$ 的选取矛盾！
     - 因此 $`F\in\mathbf{EXP}\setminus\mathbf{P}`$，即 **$`\mathbf{P}\subsetneq\mathbf{EXP}`$**！

> **为什么不能直接取 $`T'(n)=n^c`$ 来证 $`\mathbf{P}\subsetneq\mathbf{EXP}`$？**
> 如果只取固定多项式 $`T'(n)=n^{10}`$，得到的函数只是不在 $`\mathrm{TIME}(n^{10})`$ 里，它完全可能仍在 $`\mathrm{TIME}(n^{11})\subseteq\mathbf{P}`$ 里！必须选取一个**比所有多项式 $`n^c`$ 都快、又比指数 $`2^n`$ 慢**的“超多项式（quasi-polynomial）”函数 $`n^{\frac{1}{2}\log n}`$ 作为跳板，才能一次性跨过整个 $`\mathbf{P}`$！

---

## 4. 三个核心困难问题：`3SAT`、`01EQ` 与 `Subset Sum`（`w14.pptx` · 教材 §14.1, §14.3–14.4）

时间层级定理构造出的困难问题 $`\mathrm{HALT}_T`$ 是“人为对角化”的。那么现实世界里那些自然问题——比如逻辑满足、方程求解、子集凑数——到底有多难？`w14.pptx`（slides 64–95）重点定义了三个核心判定问题：

### 4.1 `3SAT`（3-合取范式可满足性问题）

- **基本术语**：
  - **布尔变量（Variables）**：$`x_0, x_1, x_2, \dots \in \{0,1\}`$（或 $`\{\mathrm{False},\mathrm{True}\}`$）；
  - **文字（Literals）**：变量或其否定，即 $`x_0, x_1, \dots, \bar{x}_0, \bar{x}_1, \dots`$；
  - **3-子句（3-Clauses）**：由 3 个文字做析取（OR）构成，如 $`(x_0 \lor \bar{x}_1 \lor x_2)`$；
  - **3CNF 公式**：若干条 3-子句做合取（AND）构成，如：
    ```math
    \varphi = (x_0 \lor \bar{x}_1 \lor x_2) \land (x_1 \lor x_2 \lor \bar{x}_3) \land \cdots
    ```
- **判定问题 `3SAT`**：给定一个 3CNF 公式 $`\varphi`$，判断**是否存在**一组变量真值赋值使得 $`\varphi`$ 为真（即每一条子句中至少有一个文字为真）。
- **正反样例**：
  - **Yes 实例**：$`\varphi_1 = (x_0 \lor \bar{x}_1 \lor x_2) \land (x_1 \lor x_2 \lor \bar{x}_3)`$。取 $`(x_0,x_1,x_2,x_3)=(1,0,0,0)`$，第一子句 $`1\lor 1\lor 0=1`$，第二子句 $`0\lor 0\lor 1=1`$，故 $`\mathrm{3SAT}(\varphi_1)=1`$。
  - **No 实例**：$`\varphi_2 = (x_0\lor x_0\lor x_0)\land(\bar{x}_0\lor \bar{x}_0\lor \bar{x}_0)`$。无论 $`x_0=0`$ 还是 $`1`$ 必有一子句为假，故 $`\mathrm{3SAT}(\varphi_2)=0`$。
- **暴力上界**：若有 $`n`$ 个变量，枚举全部 $`2^n`$ 组赋值并逐条代入检查，总耗时 $`2^{O(n)}`$，故课堂板书指出：
  ```math
  \mathrm{3SAT} \in \mathrm{TIME}\bigl(2^{O(n)}\bigr) \subseteq \mathbf{EXP}.
  ```

### 4.2 `01EQ`（0/1 线性方程组问题）

- **判定问题 `01EQ`**：给定一组关于变量 $`x_0,\dots,x_{n-1}`$ 的线性方程（每条方程形如 $`\sum_{i\in S} x_i = b`$，其中 $`S\subseteq\{0,\dots,n-1\}`$、$`b\in\mathbb N`$），判断**是否存在 0/1 解** $`x\in\{0,1\}^n`$ 同时满足全部方程。
- **与线性代数的对比**：如果允许 $`x\in\mathbb R^n`$，高斯消元只需 $`O(n^3)`$（在 $`\mathbf{P}`$ 中）；但一旦加上离散约束 $`x_i\in\{0,1\}`$，目前没有任何已知的多项式时间算法！
- **正反样例**：
  - **Yes 实例（教材 p.458）**：
    ```math
    \begin{cases} x_0 + x_1 + x_2 = 2, \\ x_0 + x_2 = 1, \\ x_1 + x_2 = 2. \end{cases}
    ```
    取 $`(x_0,x_1,x_2)=(0,1,1)\in\{0,1\}^3`$ 全部满足，故 $`\mathrm{01EQ}(E_1)=1`$。
  - **No 实例（`w14.pptx` slide 252）**：
    ```math
    \begin{cases} x_0 + x_1 + x_2 = 3, \\ x_0 + x_1 = 1, \\ x_1 + x_2 = 2. \end{cases}
    ```
    首式强迫 $`x_0=x_1=x_2=1`$，代入第二式得 $`1+1=2\ne 1`$，无 0/1 解（事实上连实数解都没有：三式给 $`x_2=2, x_0=1, x_1=0`$ 不满足 $`x_0,x_1,x_2\in\{0,1\}`$ 且 $`x_2=2\notin\{0,1\}`$），故 $`\mathrm{01EQ}(E_2)=0`$。

### 4.3 `Subset Sum`（子集和问题，记作 `SSUM`）

- **判定问题 `Subset Sum`**：给定 $`n`$ 个整数 $`a_1,\dots,a_n`$ 与目标整数 $`t`$，判断**是否存在**下标子集 $`I\subseteq\{1,\dots,n\}`$ 使得：
  ```math
  \sum_{i\in I} a_i = t.
  ```
- **正反样例**：
  - **Yes 实例**：$`\{7, 37, 43\}`$，目标 $`t=80`$。取 $`I=\{2,3\}`$，$`37+43=80`$，输出 1。
  - **No 实例**：$`\{7, 37, 43\}`$，目标 $`t=81`$。所有子集和为 $`0, 7, 37, 43, 44, 50, 80, 87`$，均不等于 81，输出 0。
- **极易踩坑点（输入长度是二进制比特长！）**：
  - `Subset Sum` 的输入长度是把 $`a_1,\dots,a_n,t`$ 写成**二进制**的总比特数 $`L \approx \lceil\log_2 t\rceil + \sum_{i=1}^n \lceil\log_2 a_i\rceil`$，**不是**数值 $`t`$ 本身！
  - 虽然动态规划可以在 $`O(n\cdot t)`$ 时间内解子集和，但因为 $`t \approx 2^{\log_2 t}`$ 是输入比特长的**指数**，所以 $`O(n\cdot t)`$ 是**伪多项式时间（pseudo-polynomial）**，不是真正的多项式时间！

---

## 5. 从形式证明系统到复杂性类 $`\mathbf{NP}`$（`w14.pptx` · 教材 §11.1.1, §15.1）

上述三个问题（`3SAT`、`01EQ`、`Subset Sum`）看似属于逻辑、代数、数论三个截然不同的领域，但有一个惊人的共性：**自己从头找解可能很难，但只要有人把候选解递到眼前，我们都能在多项式时间内轻松验证它对不对！**

`w14.pptx`（slides 97–168）用一种极其深刻的方式引入 $`\mathbf{NP}`$——**直接从模块五的“形式证明系统”改造而来**！

### 5.1 复盘：一般形式证明系统（`w14.pptx` slides 97–126 · 教材 Def. 11.2）

设 $`\mathcal T\subseteq\{0,1\}^*`$ 是某个领域中所有**真命题（Yes 实例）**的集合。一个针对 $`\mathcal T`$ 的**形式证明系统**是一台作为验证器的图灵机 $`V(x,t)`$（输入命题 $`x`$ 与候选证明串 $`t`$），满足：
1. **有效性（Effectiveness）**：$`\forall x,t\in\{0,1\}^*`$，$`V(x,t)`$ 总停机并输出 $`0`$ 或 $`1`$；
2. **可靠性（Soundness）**：$`\forall x\notin\mathcal T,\;\forall t\in\{0,1\}^*,\; V(x,t)=0`$（假命题绝不可能被“骗过”验证器）；
3. **完备性（Completeness）**：$`\forall x\in\mathcal T,\;\exists t\in\{0,1\}^*,\; V(x,t)=1`$（每个真命题都存在至少一份能通过检验的证明）。

### 5.2 红笔加上两道“多项式限制” → 多项式时间验证器与 $`\mathbf{NP}`$（`w14.pptx` slides 128–168）

课堂上老师用**红笔**在一般证明系统的定义上直接添了两个限制，立刻就得到了 **多项式时间验证器（Polynomial-Time Verifier）** 与复杂性类 **$`\mathbf{NP}`$**：

| 性质 | 一般形式证明系统（可计算性 / 哥德尔） | 多项式时间验证器（复杂性类 $`\mathbf{NP}`$） |
| --- | --- | --- |
| **有效性** | $`V(x,t)`$ 有限步停机输出 0/1 | $`V(x,t)`$ 在**多项式时间（in polynomial time）**内停机输出 0/1 |
| **可靠性** | $`\forall x\notin\mathcal T,\;\forall t,\; V(x,t)=0`$ | $`\forall x\notin\mathcal T,\;\forall t,\; V(x,t)=0`$（完全不变） |
| **完备性** | $`\forall x\in\mathcal T,\;\exists t\in\{0,1\}^*,\; V(x,t)=1`$ | $`\forall x\in\mathcal T,\;\exists t\in\{0,1\}^*`$ 且 **$`\lvert t\rvert \le \mathrm{poly}(\lvert x\rvert)`$**，使 $`V(x,t)=1`$ |

**定义 5.1（复杂性类 $`\mathbf{NP}`$，课堂版 & 教材 Def. 15.1 / Solved Ex. 15.1）**：
布尔函数 $`F:\{0,1\}^*\to\{0,1\}`$ 属于 $`\mathbf{NP}`$（记其真集合 $`\mathcal T=\{x: F(x)=1\}`$），当且仅当存在多项式时间图灵机（验证器）$`V\in\mathbf{P}`$ 和多项式 $`p:\mathbb N\to\mathbb N`$，使得对每个 $`x\in\{0,1\}^*`$：

```math
F(x) = 1 \;\iff\; \exists t\in\{0,1\}^* \text{ 满足 } \lvert t\rvert \le p(\lvert x\rvert) \text{ 且 } V(x,t) = 1.
```

这里的串 $`t`$（教材中也记作 $`w`$）称为**证据（witness）**、**证书（certificate）**或**短证明（short proof）**。

> **为什么缺一不可？（思考：如果只要求 $`V`$ 多项式时间，但不限制 $`\lvert t\rvert \le \mathrm{poly}(\lvert x\rvert)`$ 会怎样？）**
> 如果允许证明 $`t`$ 指数长（甚至任意长），那么 $`V(x,t)`$ 相对于输入总长 $`\lvert x\rvert+\lvert t\rvert`$ 跑“多项式时间”，其实就可以相对 $`\lvert x\rvert`$ 跑指数时间甚至任意可计算时间——例如对停机问题把整段万亿步运行轨迹塞进 $`t`$ 里让 $`V`$ 一步步核对！所以 **`|t| <= poly(|x|)` 是把 $`\mathbf{NP}`$ 锚定在“短证明”内的关键条件**。
>
> **教材 Def. 15.1 的定长版本**：教材把 $`\lvert w\rvert \le p(\lvert x\rvert)`$ 统一写成严格定长 $`\lvert w\rvert = \lvert x\rvert^a`$（对某个常数 $`a\gt 0`$）。两者完全等价（Solved Ex. 15.1）：只需在 $`w`$ 末尾补一个 `1` 和若干个 `0` 填充到长度 $`\lvert x\rvert^{d+1}`$，验证器先剥掉末尾的 `100...0` 再运行原 $`V`$ 即可。

#### 实例检验：为什么 `3SAT`、`01EQ`、`Subset Sum` 全都在 $`\mathbf{NP}`$ 中？

| 问题 $`F`$ | 证据（Witness）$`t`$ 的内容 | 证据长度上界 $`\lvert t\rvert`$ | 多项式时间验证器 $`V(x,t)`$ 的做法 |
| --- | --- | --- | --- |
| `3SAT` | 一组满足赋值 $`(x_0,\dots,x_{k-1})\in\{0,1\}^k`$ | $`k \le \lvert \varphi\rvert`$（线性） | 逐条扫描所有子句，检查每条子句是否至少有 1 个文字为真，耗时 $`O(\lvert\varphi\rvert)`$ |
| `01EQ` | 一组 0/1 解 $`(x_0,\dots,x_{n-1})\in\{0,1\}^n`$ | $`n \le \lvert E\rvert`$（线性） | 逐条代入所有方程求和并与右端 $`b`$ 比对，耗时 $`\mathrm{poly}(\lvert E\rvert)`$ |
| `Subset Sum` | 下标子集的特征向量 $`I\in\{0,1\}^n`$ | $`n \le \text{输入长}`$（线性） | 把 $`I`$ 选中的整数按二进制竖式相加，验证总和是否等于 $`t`$，耗时 $`\mathrm{poly}(\text{输入比特长})`$ |

> **高频误区警告（教材 Remark 15.5）**：
> **`NP` 绝对不是 “Non-Polynomial（非多项式时间）” 的缩写！** 它历史上的全称是 *Nondeterministic Polynomial time*（非确定性多项式时间），现代标准直觉是 **“多项式时间可验证”**。所有简单问题（比如排序、最短路、2SAT）全都在 $`\mathbf{NP}`$ 里面！

---

### 5.3 $`\mathbf{P}`$、$`\mathbf{NP}`$、$`\mathbf{EXP}`$ 的关系与补集不对称性（`w14.pptx` slides 154–190 · 教材 §15.1.2）

#### 定理 5.1：$`\mathbf{P} \subseteq \mathbf{NP} \subseteq \mathbf{EXP}`$

1. **证明 $`\mathbf{P}\subseteq\mathbf{NP}`$（“验证不会比求解更难”，Solved Ex. 15.2）**：
   设 $`F\in\mathbf{P}`$，存在多项式时间算法 $`M`$ 计算 $`F`$。构造验证器 $`V(x,t)`$：**完全忽略证据 $`t`$**，直接运行 $`M(x)`$ 并输出 $`M(x)`$（长度限制可取 $`p(n)=0`$ 或 $`t=0^n`$）。
   - 若 $`F(x)=1`$，取 $`t=\epsilon`$（或 $`0^n`$）就有 $`V(x,t)=M(x)=1`$；
   - 若 $`F(x)=0`$，对任意 $`t`$ 都有 $`V(x,t)=M(x)=0`$。
   - $`V`$ 与 $`M`$ 同为多项式时间，故 $`F\in\mathbf{NP}`$。

2. **证明 $`\mathbf{NP}\subseteq\mathbf{EXP}`$（“暴力穷举一切短证明”，Solved Ex. 15.3）**：
   设 $`F\in\mathbf{NP}`$，其验证器 $`V`$ 在 $`O(n^c)`$ 时间内运行，证据长度 $`\lvert t\rvert = n^a`$（用定长版或 $`\le p(n)`$）。给定输入 $`x\in\{0,1\}^n`$，枚举全部 $`2^{n^a}`$ 个候选证据串 $`t\in\{0,1\}^{n^a}`$，逐一运行 $`V(x,t)`$：只要找到一个使 $`V(x,t)=1`$ 的 $`t`$ 就返回 1，全部试完仍没有就返回 0。
   - 总耗时：$`2^{n^a}\cdot O(n^c) = o\bigl(2^{n^{a+1}}\bigr)`$，故 $`F\in\mathbf{EXP}`$。

结合第 3.4 节已严格证明的 $`\mathbf{P}\subsetneq\mathbf{EXP}`$，我们立即得到一个**确定无疑的结论**：

```math
\mathbf{P} \subseteq \mathbf{NP} \subseteq \mathbf{EXP}, \qquad \mathbf{P}\subsetneq\mathbf{EXP} \quad\Longrightarrow\quad \text{至少有一个包含号是真包含!}
```

学术界普遍相信**两个包含号都是真包含**，即课堂板书的核心猜想：

```math
\text{Conjecture:}\quad \mathbf{P} \;\subsetneq\; \mathbf{NP} \;\subsetneq\; \mathbf{EXP}.
```

#### 深刻对比：补集封闭性的不对称（`w14.pptx` slides 172–186 · 教材 Remark 15.2）

记布尔函数 $`A`$ 的补函数为 $`\bar{A}(x) = 1 - A(x)`$。课堂上老师把两行并排写在一起对比：

1. **$`\text{if } A\in\mathbf{P},\text{ then } \bar{A}\in\mathbf{P}`$（确定成立！）**：
   因为 $`A`$ 有多项式时间判定算法 $`M`$，只需在 $`M`$ 停机输出前把 `0` 和 `1` 互换，就得到 $`\bar{A}`$ 的多项式时间算法。
2. **$`\text{if } A\in\mathbf{NP},\text{ is } \bar{A}\in\mathbf{NP}?`$（著名的公开问题：$`\mathbf{NP}\stackrel{?}{=}\mathbf{coNP}`$！）**：
   - $`\mathbf{NP}`$ 的定义对 1 和 0 是**高度不对称**的：
     - $`A(x)=1 \iff \exists t\;\text{短证明使 } V(x,t)=1`$（存在量词 $`\exists`$）；
     - $`\bar{A}(x)=1 \iff A(x)=0 \iff \forall t\;\text{所有短串都使 } V(x,t)=0`$（全称量词 $`\forall`$）！
   - **直观例子**：要证明一个 3CNF 公式**可满足**（$`\mathrm{3SAT}(\varphi)=1`$），只需甩出一组满足赋值 $`t`$ 让人一秒核对；但要证明一个 3CNF 公式**不可满足**（$`\overline{\mathrm{3SAT}}(\varphi)=1`$），你必须说服验证器**全部 $`2^k`$ 组赋值都不行**——目前没有任何已知的通用多项式长度证明能做到这件事！
   - 定义 $`\mathbf{coNP} = \{\bar{A} : A\in\mathbf{NP}\}`$。人们普遍猜想 $`\overline{\mathrm{3SAT}}\notin\mathbf{NP}`$（即 $`\mathbf{NP}\ne\mathbf{coNP}`$）。注意：如果 $`\mathbf{P}=\mathbf{NP}`$，则 $`\mathbf{NP}`$ 必然对补封闭（因为 $`\mathbf{P}`$ 对补封闭），故 **$`\mathbf{NP}\ne\mathbf{coNP} \implies \mathbf{P}\ne\mathbf{NP}`$**！

---

## 6. 多项式时间归约（Polynomial-Time Reduction, $`\le_p`$）（`w14.pptx` · 教材 §14.2–14.4）

在模块五中，我们用**可计算归约（$`\le_m`$）**把不可计算性从一个问题传导到另一个问题；现在我们给归约函数加上“多项式时间”的紧箍咒，就可以在复杂性世界里比较两个问题的相对难易程度！

### 6.1 定义与两大基本引理（`w14.pptx` slides 196–242 · 教材 Def. 14.1）

**定义 6.1（多项式时间归约 / Karp 归约）**：设 $`F,G:\{0,1\}^*\to\{0,1\}`$ 为两个布尔函数。称 $`F`$ 可多项式时间归约到 $`G`$，记作 **$`F \le_p G`$**，如果存在一个**多项式时间可计算的函数** $`R:\{0,1\}^*\to\{0,1\}^*`$，使得对每一个输入 $`x\in\{0,1\}^*`$ 都有：

```math
F(x) = G\bigl(R(x)\bigr).
```

> **直觉口诀**：$`F \le_p G`$ 读作 **“$`F`$ 不比 $`G`$ 难”**（等价地，**“$`G`$ 至少和 $`F`$ 一样难”**）。

#### 引理 6.1（保 $`\mathbf{P}`$ 性，`w14.pptx` slide 212 · 教材 Solved Ex. 14.1）

> 若 $`F \le_p G`$ 且 $`G\in\mathbf{P}`$，则 $`F\in\mathbf{P}`$。（逆否命题：若 $`F\le_p G`$ 且 $`F\notin\mathbf{P}`$，则 $`G\notin\mathbf{P}`$。）

**完整证明**：
设 $`R`$ 是从 $`F`$ 到 $`G`$ 的多项式时间归约，耗时至多 $`q(n)`$（多项式）；设 $`B`$ 是计算 $`G`$ 的多项式时间算法，耗时至多 $`p(m)`$（多项式）。构造计算 $`F`$ 的算法 $`A(x)`$：先运行 $`R(x)`$ 得到 $`y=R(x)`$，再输出 $`B(y)`$。
- **正确性**：$`A(x) = B(R(x)) = G(R(x)) = F(x)`$。
- **多项式时间分析（别忘了检验 $`\lvert y\rvert`$ 的长度！）**：因为 $`R(x)`$ 总共最多走 $`q(\lvert x\rvert)`$ 步，光把 $`y`$ 写出来就至少要 $`\lvert y\rvert`$ 步，所以必有 **$`\lvert y\rvert \le q(\lvert x\rvert)`$**！于是运行 $`B(y)`$ 耗时至多 $`p(\lvert y\rvert)\le p(q(\lvert x\rvert))`$。算法 $`A`$ 的总耗时为：
  ```math
  q(n) + p\bigl(q(n)\bigr).
  ```
  两个多项式的复合与相加仍是多项式！故 $`F\in\mathbf{P}`$。证毕。

> **教材补充（Solved Ex. 15.4，保 $`\mathbf{NP}`$ 性）**：同理可证，若 $`F\le_p G`$ 且 $`G\in\mathbf{NP}`$，则 $`F\in\mathbf{NP}`$（新验证器 $`V'(x,w)`$ 先算 $`y=R(x)`$ 再调用 $`G`$ 的验证器 $`V(y,w)`$）。

#### 引理 6.2（传递性，`w14.pptx` slide 242 · 教材 Solved Ex. 14.2）

> 若 $`F \le_p G`$ 且 $`G \le_p H`$，则 $`F \le_p H`$。

**完整证明**：设 $`R_1`$（耗时 $`\le n^c`$）使 $`F(x)=G(R_1(x))`$，$`R_2`$（耗时 $`\le m^d`$）使 $`G(y)=H(R_2(y))`$。令复合映射 $`R(x)=R_2(R_1(x))`$：
- **等价性**：$`H(R(x)) = H(R_2(R_1(x))) = G(R_1(x)) = F(x)`$；
- **多项式时间**：计算 $`y=R_1(x)`$ 耗时 $`\le n^c`$ 且保证 $`\lvert y\rvert\le n^c`$，再计算 $`R_2(y)`$ 耗时 $`\le \lvert y\rvert^d \le (n^c)^d = n^{cd}`$，总耗时 $`n^c + n^{cd}`$ 仍是多项式。故 $`F\le_p H`$。证毕。

#### 写归约证明的标准“三步模板”（考试必背！）

凡是要求证明 $`F \le_p G`$，完整解答必须清晰给出以下三块：
1. **构造翻译算法 $`R`$**：明确说明给定 $`F`$ 的实例 $`x`$，如何构造出 $`G`$ 的实例 $`R(x)`$；
2. **证明多项式时间**：检查构造步数（以及生成的对象规模/比特长度）是否为 $`\lvert x\rvert`$ 的多项式；
3. **双向正确性证明（$`F(x)=G(R(x))`$）**：
   - **完备性（Completeness / Yes $`\to`$ Yes）**：若 $`F(x)=1`$，则 $`G(R(x))=1`$；
   - **可靠性（Soundness / No $`\to`$ No，常证逆否 Yes $`\leftarrow`$ Yes）**：若 $`G(R(x))=1`$，则 $`F(x)=1`$。

---

### 6.2 经典归约一：$`\mathrm{3SAT} \le_p \mathrm{01EQ}`$（`w14.pptx` slides 220–244 · 教材 Theorem 14.2）

#### 核心构造技巧（两件“小零件 / Gadgets”）

我们要把一条 3CNF 公式 $`\varphi`$（含 $`n`$ 个变量 $`x_0,\dots,x_{n-1}`$ 与 $`m`$ 条子句）翻译成等价的 0/1 线性**等式**组 $`E`$：

1. **零件 1：处理否定文字 $`\bar{x}_i`$（互补变量）**
   - 逻辑否定 $`\bar{x}_i`$ 在算术上是 $`1-x_i`$，但 `01EQ` 的标准形式只允许左侧出现变量相加（不含负号与常数 1）。
   - **做法**：为每个变量 $`x_i`$ 引入搭档变量 $`x_i'\in\{0,1\}`$，并加入方程：
     ```math
     x_i + x_i' = 1.
     ```
     在 0/1 约束下，该方程强迫 $`x_i' = 1 - x_i`$，于是之后凡是见到文字 $`\bar{x}_i`$，直接替换成变量 $`x_i'`$ 即可！

2. **零件 2：把“至少为 1”的不等式变成“等于 3”的等式（松弛变量）**
   - 第 $`j`$ 条子句 $`\ell_0 \lor \ell_1 \lor \ell_2`$ 为真，等价于把三个文字换成对应变量 $`t_0, t_1, t_2\in\{0,1\}`$ 后满足不等式：
     ```math
     t_0 + t_1 + t_2 \ge 1 \quad \Longleftrightarrow \quad t_0 + t_1 + t_2 \in \{1, 2, 3\}.
     ```
   - 如何用“纯等号”表达“和属于 $`\{1,2,3\}`$”？只需为第 $`j`$ 条子句**新引入两个专属松弛变量 $`y_j, z_j\in\{0,1\}`$**，把方程写成：
     ```math
     t_0 + t_1 + t_2 + y_j + z_j = 3.
     ```
   - **逐值检验（为什么恰好 2 个松弛变量刚刚好？）**：

| 原三文字之和 $`t_0+t_1+t_2`$ | 子句是否被满足？ | 能否选 $`(y_j,z_j)\in\{0,1\}^2`$ 使总和 $`=3`$？ | 对应 $`(y_j,z_j)`$ 取法 |
| :---: | :---: | :---: | :---: |
| `0` | **否**（全假） | **不可能**（最大只能到 $`0+1+1=2\lt 3`$） | 无解！ |
| `1` | 是 | 可以 | $`(1,1)`$ |
| `2` | 是 | 可以 | $`(1,0)`$ 或 $`(0,1)`$ |
| `3` | 是 | 可以 | $`(0,0)`$ |

#### 课堂完整手算样例（`w14.pptx` slides 224–238）

考虑课堂上的 3CNF 公式（含 $`n=4`$ 个变量、$`m=2`$ 条子句）：

```math
\varphi = (x_0 \lor x_1 \lor x_2) \land (x_1 \lor \bar{x}_2 \lor x_3).
```

翻译成 `01EQ` 方程组 $`E = R(\varphi)`$（此处只需对实际取反的 $`x_2`$ 写出 $`x_2'`$，通用算法则对全部 $`x_i`$ 统一引入 $`x_i'`$）：

```math
\begin{cases}
x_0 + x_1 + x_2 + y_1 + z_1 = 3 & \text{（对应子句 } x_0 \lor x_1 \lor x_2\text{）}, \\
x_1 + x_2' + x_3 + y_2 + z_2 = 3 & \text{（对应子句 } x_1 \lor \bar{x}_2 \lor x_3\text{）}, \\
x_2 + x_2' = 1 & \text{（强制 } x_2' = 1 - x_2\text{）}, \\
x_0, x_1, x_2, x_3, x_2', y_1, z_1, y_2, z_2 \in \{0,1\}.
\end{cases}
```

- **验算 Yes 映射**：取满足 $`\varphi`$ 的赋值 $`(x_0,x_1,x_2,x_3)=(1,0,1,0)`$。
  - 由 $`x_2=1`$ 设 $`x_2'=0`$（满足第三式）；
  - 第一子句 $`x_0+x_1+x_2 = 1+0+1 = 2`$，补 $`(y_1,z_1)=(1,0)`$ 使和为 3；
  - 第二子句 $`x_1+x_2'+x_3 = 0+0+0 = 0`$？等等——快看！$`(1,0,1,0)`$ 在第二子句 $`x_1\lor \bar{x}_2\lor x_3`$ 上其实是 `0 ∨ 0 ∨ 0 = 0`（不满足第二子句），果真发现 $`0 + y_2 + z_2 \le 2 \lt 3`$ 找不到 $`(y_2,z_2)`$！
  - 改取真正满足 $`\varphi`$ 的赋值 $`(x_0,x_1,x_2,x_3)=(1,0,1,1)`$：第一子句和为 $`2`$（取 $`y_1=1,z_1=0`$），第二子句 $`0+0+1=1`$（取 $`y_2=1,z_2=1`$），三式全部严格成立！

#### 严格三步证明（教材 Algorithm 14.3）

1. **构造 $`R(\varphi)`$**：变量集取 $`\{x_0,\dots,x_{n-1},\; x_0',\dots,x_{n-1}',\; y_0,\dots,y_{m-1},\; z_0,\dots,z_{m-1}\}`$，加入 $`n`$ 条互补方程 $`x_i+x_i'=1`$ 和 $`m`$ 条子句方程 $`t_0+t_1+t_2+y_j+z_j=3`$。
2. **多项式时间**：总共生成 $`2n+2m`$ 个变量与 $`n+m`$ 条方程，循环扫一遍公式即可完成，耗时 $`O(\lvert\varphi\rvert)`$（线性时间，当然是多项式时间）。
3. **双向等价性**：
   - **完备性（$`\mathrm{3SAT}(\varphi)=1 \implies \mathrm{01EQ}(E)=1`$）**：若 $`x\in\{0,1\}^n`$ 满足 $`\varphi`$，令 $`x_i'=1-x_i`$，则所有互补方程成立；每条子句至少有 1 个文字为真，故 $`t_0+t_1+t_2\in\{1,2,3\}`$，从而 $`3-(t_0+t_1+t_2)\in\{0,1,2\}`$，总能选出 $`y_j,z_j\in\{0,1\}`$ 使 $`y_j+z_j = 3-(t_0+t_1+t_2)`$。故 $`E`$ 有 0/1 解。
   - **可靠性（$`\mathrm{01EQ}(E)=1 \implies \mathrm{3SAT}(\varphi)=1`$）**：若 $`E`$ 有 0/1 解，由 $`x_i+x_i'=1`$ 知 $`x_i'=\bar{x}_i`$；对每条子句方程，因为 $`y_j,z_j\in\{0,1\}`$ 故 $`y_j+z_j\le 2`$，因此 $`t_0+t_1+t_2 = 3-(y_j+z_j)\ge 1`$，说明 $`t_0,t_1,t_2`$ 中至少有一个为 1，即该子句被 $`x`$ 满足！故 $`\varphi`$ 可满足。

> **教材延伸小礼物（§14.3.1，三行证 $`\mathrm{3SAT}\le_p\mathrm{QUADEQ}`$）**：
> 有了 $`\mathrm{3SAT}\le_p\mathrm{01EQ}`$，要证 3SAT 归约到**实数二次方程组 `QUADEQ`**，只需证 $`\mathrm{01EQ}\le_p\mathrm{QUADEQ}`$：保留 `01EQ` 的全部线性方程，再对每个实数变量 $`x_i\in\mathbb R`$ 追加一条二次方程 $`x_i^2 - x_i = 0`$！因为实数方程 $`a^2-a=0`$ 的解恰好只有 $`\{0,1\}`$，瞬间用非线性方程把连续变量锁死成了离散 0/1 变量！

---

### 6.3 经典归约二：$`\mathrm{01EQ} \le_p \mathrm{Subset\ Sum}`$ 与 $`\mathrm{3SAT}\le_p\mathrm{Subset\ Sum}`$（`w14.pptx` slides 244–270 · 教材 Theorem 14.6）

由引理 6.2（传递性），只要证出 $`\mathrm{01EQ}\le_p\mathrm{Subset\ Sum}`$，结合上一节的 $`\mathrm{3SAT}\le_p\mathrm{01EQ}`$，立刻同时得到 $`\mathrm{3SAT}\le_p\mathrm{Subset\ Sum}`$！

#### 核心思想：列向量视角 + 大进制无进位打包（Base $`B = 2n`$）

设 `01EQ` 实例 $`E`$ 有 $`n`$ 个变量 $`x_0,\dots,x_{n-1}`$ 和 $`m`$ 条方程 $`e_0,\dots,e_{m-1}`$。

1. **预处理退化情形（教材 p.464）**：每条方程左侧是至多 $`n`$ 个 0/1 变量之和，不可能超过 $`n`$（也不可能小于 0）。如果存在某条方程的右端 $`b_t \gt n`$ 或 $`b_t \lt 0`$，则 $`E`$ 显然无解，归约算法直接输出一个固定的 `Subset Sum` 无解实例（如 $`\{1,1\}`$、目标 $`T=3`$）。
2. **矩阵与列向量重写**：把 $`E`$ 写成矩阵形式 $`A\mathbf{x}=\mathbf{b}`$（$`A\in\{0,1\}^{m\times n}`$，其中 $`v_{i,t}=1`$ 当且仅当变量 $`x_i`$ 出现在第 $`t`$ 条方程 $`e_t`$ 中）：
   ```math
   x_0 \mathbf{v}_0 + x_1 \mathbf{v}_1 + \cdots + x_{n-1} \mathbf{v}_{n-1} = \mathbf{b}, \qquad x_i\in\{0,1\}.
   ```
   看出来了吗？这已经是 **“向量版的 Subset Sum”**——从 $`n`$ 个列向量 $`\mathbf{v}_0,\dots,\mathbf{v}_{n-1}`$ 中挑出一个子集 $`I=\{i : x_i=1\}`$，使它们的向量和恰好等于目标向量 $`\mathbf{b}`$！
3. **把 $`m`$ 维向量压成一个整数：选进制 $`B = 2n`$（防止进位！）**：
   - 把列向量 $`\mathbf{v}_i=(v_{i,0},v_{i,1},\dots,v_{i,m-1})^T`$ 的第 $`t`$ 个分量当成 $`B`$ 进制数的第 $`t`$ 位（权重 $`B^t`$）：
     ```math
     a_i = \sum_{t=0}^{m-1} v_{i,t}\cdot B^t \quad (i=0,\dots,n-1), \qquad T = \sum_{t=0}^{m-1} b_t\cdot B^t.
     ```
   - **为什么不能用二进制 $`B=2`$，必须取 $`B \gt n`$（如 $`B=2n`$）？**
     - 如果用二进制，多个 1 在第 $`t`$ 位相加会产生**进位**窜到第 $`t+1`$ 位，导致两条本该独立的方程互相“串台”污染（比如两条方程分别要求和为 0 和 1，二进制下第 0 位凑出 2 进位成 1 也能骗过总和）！
     - 当选取 **$`B = 2n \gt n`$** 时，每个 $`a_i`$ 的各位数字只是 0 或 1，任意挑出至多 $`n`$ 个数相加，每一位上的累加和都至多为 $`n \lt B`$，**绝不可能向高位产生进位**！
     - 同样，目标 $`T`$ 的每一位数字 $`b_t\in\{0,1,\dots,n\}`$ 也满足 $`b_t\lt B`$，因此 $`T`$ 的 $`B`$ 进制展开唯一确定了各坐标 $`b_t`$。
     - 由此：$`\sum_{i\in I} a_i = T`$ 当且仅当在 $`B`$ 进制下**每一位分别相等**，即对所有 $`t=0,\dots,m-1`$ 都有 $`\sum_{i\in I} v_{i,t} = b_t`$！

#### 关键检查：生成的数字那么大，真的是多项式时间归约吗？

这是最容易疑惑的地方！我们来算一下 $`a_i`$ 和 $`T`$ 的**二进制表示长度**：
- 每个数至多为 $`\sum_{t=0}^{m-1} n\cdot (2n)^t \lt (2n)^m`$；
- 把它写成二进制所需的**比特数**仅为：
  ```math
  \bigl\lceil \log_2\bigl((2n)^m\bigr) \bigr\rceil = O(m\log n) \text{ 比特!}
  ```
- 总共生成 $`n+1`$ 个整数，输出总比特长度是 $`O(n\cdot m\log n)`$，是原 `01EQ` 输入规模的**低次多项式**！**数值是指数级，但二进制编码长度是多项式级**——这正是为什么 `Subset Sum` 的复杂度要按二进制比特长衡量！

---

#### 手算样例 A（课堂板书原例，`w14.pptx` slides 250–270 — No 实例验证）

原 `01EQ` 实例（$`n=3,\; m=3`$）：

```math
\begin{cases}
x_0 + x_1 + x_2 = 3, \\
x_0 + x_1 = 1, \\
x_1 + x_2 = 2
\end{cases}
\quad\Longrightarrow\quad
\begin{bmatrix} 1 & 1 & 1 \\ 1 & 1 & 0 \\ 0 & 1 & 1 \end{bmatrix}
\begin{bmatrix} x_0 \\ x_1 \\ x_2 \end{bmatrix}
=
\begin{bmatrix} 3 \\ 1 \\ 2 \end{bmatrix}
\quad\Longleftrightarrow\quad
\begin{bmatrix} 1 \\ 1 \\ 0 \end{bmatrix} x_0
+ \begin{bmatrix} 1 \\ 1 \\ 1 \end{bmatrix} x_1
+ \begin{bmatrix} 1 \\ 0 \\ 1 \end{bmatrix} x_2
= \begin{bmatrix} 3 \\ 1 \\ 2 \end{bmatrix}.
```

取进制 **$`B = 2n = 6`$**（将第 0、1、2 行分别对应 $`6^0=1,\; 6^1=6,\; 6^2=36`$）：
- $`a_0 = 1\cdot 6^0 + 1\cdot 6^1 + 0\cdot 6^2 = 1 + 6 + 0 = \mathbf{7}`$
- $`a_1 = 1\cdot 6^0 + 1\cdot 6^1 + 1\cdot 6^2 = 1 + 6 + 36 = \mathbf{43}`$
- $`a_2 = 1\cdot 6^0 + 0\cdot 6^1 + 1\cdot 6^2 = 1 + 0 + 36 = \mathbf{37}`$
- $`T = 3\cdot 6^0 + 1\cdot 6^1 + 2\cdot 6^2 = 3 + 6 + 72 = \mathbf{81}`$

得到 `Subset Sum` 方程（与 `w14.pptx` slide 264/270 板书完全一致）：

```math
7x_0 + 43x_1 + 37x_2 = 81, \qquad x_0,x_1,x_2\in\{0,1\}.
```

检验：原方程组无 0/1 解；右边子集 $`\{7, 43, 37\}`$ 的全部 8 个子集和为 $`\{0, 7, 37, 43, 44, 50, 80, 87\}`$，确实凑不出 81（No $`\to`$ No 验证成功）！

#### 手算样例 B（教材有解实例，Barak p.458 — Yes 实例验证）

原 `01EQ` 实例（$`n=3,\; m=3`$）：

```math
\begin{cases}
x_0 + x_1 + x_2 = 2, \\
x_0 + x_2 = 1, \\
x_1 + x_2 = 2
\end{cases}
\quad\Longrightarrow\quad
\begin{bmatrix} 1 \\ 1 \\ 0 \end{bmatrix} x_0
+ \begin{bmatrix} 1 \\ 0 \\ 1 \end{bmatrix} x_1
+ \begin{bmatrix} 1 \\ 1 \\ 1 \end{bmatrix} x_2
= \begin{bmatrix} 2 \\ 1 \\ 2 \end{bmatrix}.
```

同样取进制 $`B = 2n = 6`$：
- $`a_0 = 1 + 6 + 0 = 7`$，$`a_1 = 1 + 0 + 36 = 37`$，$`a_2 = 1 + 6 + 36 = 43`$，
- $`T = 2\cdot 1 + 1\cdot 6 + 2\cdot 36 = 2 + 6 + 72 = 80`$。

检验：原方程组的 0/1 解为 $`(x_0,x_1,x_2)=(0,1,1)`$，恰好对应选取 $`a_1 + a_2 = 37 + 43 = 80 = T`$（Yes $`\to`$ Yes 验证成功）！

---

## 7. $`\mathbf{NP}`$ 完备性与 Cook–Levin 定理（`w14.pptx` · 教材 §15.2）

### 7.1 $`\mathbf{NP}`$-难与 $`\mathbf{NP}`$-完备的定义（`w14.pptx` slides 270–273 · 教材 Def. 15.7）

**定义 7.1（$`\mathbf{NP}`$-Hard 与 $`\mathbf{NP}`$-Complete）**：设 $`F:\{0,1\}^*\to\{0,1\}`$ 为布尔函数：
- 称 $`F`$ 是 **$`\mathbf{NP}`$-难（$`\mathbf{NP}`$-hard）** 的，如果对**每一个** $`G\in\mathbf{NP}`$，都有 $`G \le_p F`$；
- 称 $`F`$ 是 **$`\mathbf{NP}`$-完备（$`\mathbf{NP}`$-complete，简称 NPC）** 的，如果同时满足两条：
  1. $`F \in \mathbf{NP}`$（它本身不太难，属于 $`\mathbf{NP}`$）；
  2. $`\forall G\in\mathbf{NP},\; G \le_p F`$（它是 $`\mathbf{NP}`$ 中**最难**的一批问题之一）。

#### $`\mathbf{NP}`$ 完备性的震撼含义

只要你为**哪怕仅仅一个** $`\mathbf{NP}`$ 完备问题找到了多项式时间算法，由引理 6.1（保 $`\mathbf{P}`$ 性），**整个 $`\mathbf{NP}`$ 中的全部问题都会瞬间坍缩进 $`\mathbf{P}`$**（即 $`\mathbf{P}=\mathbf{NP}`$）！

| 世界观假设 | 复杂性类格局 | 关键说明 |
| --- | --- | --- |
| **世界 1：$`\mathbf{P} \ne \mathbf{NP}`$（学术界主流猜想）** | $`\mathbf{P}`$ 与 $`\mathbf{NPC}`$ 完全不相交；两者之间还存在 **NP-中间问题（NP-Intermediate）**（Ladner 定理） | 整数分解、图同构、格最短向量等常被怀疑处于 NP-中间地带；所有 NPC 问题都不在 $`\mathbf{P}`$ 中 |
| **世界 2：$`\mathbf{P} = \mathbf{NP}`$** | $`\mathbf{P} = \mathbf{NP}`$，除常 0 与常 1 函数外，几乎所有 $`\mathbf{P}`$ 中函数都变成 NPC | 密码学全面崩塌，寻找数学短证明可完全机械化（哥德尔 1956 年致冯·诺依曼信） |

### 7.2 Cook–Levin 定理与连锁推论（`w14.pptx` slide 273 · 教材 Theorem 15.6）

**定理 7.1（Cook–Levin 定理，1971）**：
**`3SAT` 是 $`\mathbf{NP}`$-完备的**！即：
1. $`\mathrm{3SAT} \in \mathbf{NP}`$（第 5.2 节已验证）；
2. 对任意 $`G\in\mathbf{NP}`$，都有 $`G \le_p \mathrm{3SAT}`$。

#### 立刻触发的“多米诺骨牌效应”

一旦有了第一个 `NP`-完备问题（`3SAT`），以后再想证明某个新问题 $`H`$ 是 `NP`-完备的，**再也不用对所有 $`G\in\mathbf{NP}`$ 从头归约了**！只需做两步：
1. 证明 $`H\in\mathbf{NP}`$（给出短证据与多项式验证器）；
2. 找一个**已知的 `NP`-完备问题**（如 `3SAT`）归约到它：$`\mathrm{3SAT}\le_p H`$（由传递性，对一切 $`G\in\mathbf{NP}`$ 就有 $`G\le_p\mathrm{3SAT}\le_p H`$）！

结合我们第 6 节的归约链：

```mermaid
flowchart LR
    AnyNP["任意 G ∈ NP"] -->|"Cook-Levin 定理"| SAT["3SAT (NP-完备)"]
    SAT -->|"第 6.2 节"| EQ["01EQ (NP-完备)"]
    EQ -->|"第 6.3 节 (Base 2n)"| SSUM["Subset Sum (NP-完备)"]
    EQ -->|"x_i^2 - x_i = 0"| QUAD["QUADEQ (NP-完备)"]
```

立得推论：**`01EQ`、`Subset Sum`（以及 `QUADEQ`）全都是 $`\mathbf{NP}`$-完备问题！**

> **下周预告（Cook–Levin 定理的教材证明路线，Barak §15.2.2）**：
> 教材中将用三步接力来证明 $`\forall F\in\mathbf{NP},\; F\le_p\mathrm{3SAT}`$：
> ```math
> F \;\le_p\; \mathrm{NANDSAT} \;\le_p\; \mathrm{3NAND} \;\le_p\; \mathrm{3SAT}.
> ```
> 其中第一步利用“把多项式时间验证器 $`V(x,\cdot)`$ 展开成多项式规模布尔电路（$`\mathbf{P}\subseteq\mathbf{P/poly}`$，教材 §13.6）”把任意 $`\mathbf{NP}`$ 问题变成电路可满足性 `NANDSAT`，后两步再通过引入门输出辅助变量把每个 `NAND` 门翻译成 3CNF 子句。

---

## 8. 易错点速查、板书勘误、索引与自测题

### 8.1 全模块高频易错点

| 易混淆点 | 准确结论与排雷要点 |
| --- | --- |
| `TIME(T(n))` 里的元素是机器还是函数？ | 是**布尔函数** $`F:\{0,1\}^*\to\{0,1\}`$ 的集合，不是图灵机集合 |
| `EXP` 是不是“不在 `P` 里的难题”？ | 不是！`EXP` 是“至多指数时间可解”，满足 $`\mathbf{P}\subsetneq\mathbf{EXP}`$ |
| `NP` 是不是“非多项式时间”？ | 不是！`NP` 是“多项式时间可验证”，满足 $`\mathbf{P}\subseteq\mathbf{NP}\subseteq\mathbf{EXP}`$ |
| 时间层级定理里 `100`、$`\log\log\lvert x\rvert`$、$`Q1^m`$ 各自干嘛用？ | $`\log\log\lvert x\rvert`$ 压制模拟系数 $`a\lvert P\rvert^b`$；`100` 吸收反证程序 $`Q`$ 的线性包装步数；$`Q1^m`$ 强行拉长输入使自指时仍满足 $`\lvert Q\rvert\le\log\log\lvert Q1^m\rvert`$ |
| 证 $`\mathbf{P}\subsetneq\mathbf{EXP}`$ 能否在 THT 中取 $`T(n)=n^2`$？ | 不能！必须取超多项式且次指数的跳板函数（如 $`T'(n)=n^{\frac{1}{2}\log n}`$） |
| 归约方向 $`F\le_p G`$ 怎么读？ | “$`F`$ 归约到 $`G`$” = “$`F`$ 不比 $`G`$ 难”。证 $`H`$ 是 `NP`-难必须证 **已知 `NPC` $`\le_p H`$**，千万别写反！ |
| `01EQ ≤_p Subset Sum` 为何不能用二进制？ | 二进制相加会产生进位导致不同方程互相串台；取 $`B=2n\gt n`$ 保证零进位，且每数仅占 $`O(m\log n)`$ 比特 |
| 为什么 $`A\in\mathbf{NP}`$ 推不出 $`\bar{A}\in\mathbf{NP}`$？ | $`\mathbf{NP}`$ 验证器只需对 1-实例给一个短证（$`\exists`$），对 0-实例需排除所有短证（$`\forall`$），二者不对称 |

### 8.2 课堂板书勘误备忘

| 课件与位置 | 板书原始笔误 | 准确修正（已对照 `lnotes_book.pdf` 核实） |
| --- | --- | --- |
| `w13.pptx`（`EXP` 的 RAM 形式） | $`\mathbf{EXP}=\bigcup_{c}\mathrm{TIME}_{\mathrm{RAM}}(n^c)`$ | $`\mathbf{EXP}=\bigcup_{c=1,2,3,\dots}\mathrm{TIME}_{\mathrm{RAM}}(2^{n^c})`$（教材 p.426） |
| `w13.pptx`（Claim 1 算法第 5 步） | 第 4 步模拟 `100 T_0` 步，第 5 步写 `if P halts within T_0 steps` | 第 5 步应为 `if P halts within 100 T_0 steps`（教材 p.435） |

### 8.3 课件与教材对照索引

| 来源 | 页码 / 章节 | 对应本篇位置 |
| --- | --- | --- |
| `w13.pptx`（141 页） | `TIME_TM`、`P`/`EXP`、`NAND-RAM` 等价、高效通用 `NAND-RAM`、时间层级定理陈述与 Claim 1 | 第 1、2、3.1–3.3 节 |
| `w14.pptx`（276 页） | Claim 2（26–52）、$`\mathbf{P}\subsetneq\mathbf{EXP}`$（55–64）、`3SAT`/`01EQ`/`Subset Sum`（64–95）、证明系统与 `NP`（97–190）、多项式归约与两大实例（194–270）、`NP`-完备与 Cook–Levin（270–273） | 第 3.3–3.4、4、5、6、7 节 |
| `lnotes_book.pdf` §11.1.1 | p.379–380（Proof Systems 定义） | 第 5.1 节 |
| `lnotes_book.pdf` Ch. 13 | p.419–437（§13.1–13.5 全部定义、定理与例题） | 第 1、2、3 节 |
| `lnotes_book.pdf` Ch. 14 | p.453–465（§14.1–14.4 问题定义、归约、`01EQ`、`QUADEQ`、`Subset Sum`） | 第 4、6 节 |
| `lnotes_book.pdf` Ch. 15 | p.481–491（§15.1–15.2 `NP`、基本性质、`NP`-完备与 Cook–Levin 定理） | 第 5、7 节 |

---

### 8.4 课后自测题（含简明解答）

1. **【时间层级定理】** 证明存在布尔函数 $`F\in\mathrm{TIME}_{\mathrm{RAM}}(2^n)\setminus\mathrm{TIME}_{\mathrm{RAM}}(2^{0.9n})`$。
   - **参考思路**：取 nice function $`T(n)=2^{0.9n}`$。由时间层级定理，存在 $`F\in\mathrm{TIME}_{\mathrm{RAM}}(2^{0.9n}\log n)\setminus\mathrm{TIME}_{\mathrm{RAM}}(2^{0.9n})`$。对充分大的 $`n`$ 有 $`2^{0.9n}\log n \lt 2^n`$（因为 $`\log n \lt 2^{0.1n}`$），故 $`F\in\mathrm{TIME}_{\mathrm{RAM}}(2^n)\setminus\mathrm{TIME}_{\mathrm{RAM}}(2^{0.9n})`$。

2. **【`P` 与 `EXP` 关系】** 若某人宣称证明了 $`\mathbf{NP}=\mathbf{EXP}`$，这是否立即推出 $`\mathbf{P}\ne\mathbf{NP}`$？为什么？
   - **参考思路**：是的！因为时间层级定理已严格证明 $`\mathbf{P}\subsetneq\mathbf{EXP}`$；若 $`\mathbf{NP}=\mathbf{EXP}`$，则立得 $`\mathbf{P}\subsetneq\mathbf{NP}`$，即 $`\mathbf{P}\ne\mathbf{NP}`$。

3. **【`NP` 与补集】** 证明：如果 $`\mathrm{3SAT}\in\mathbf{P}`$，则 $`\overline{\mathrm{3SAT}}\in\mathbf{P}`$ 且 $`\mathbf{NP}=\mathbf{coNP}`$。
   - **参考思路**：由 Cook–Levin 定理，对任意 $`G\in\mathbf{NP}`$ 均有 $`G\le_p\mathrm{3SAT}`$；若 $`\mathrm{3SAT}\in\mathbf{P}`$，由引理 6.1 得 $`\mathbf{NP}\subseteq\mathbf{P}`$，结合 $`\mathbf{P}\subseteq\mathbf{NP}`$ 得 $`\mathbf{P}=\mathbf{NP}`$。因 $`\mathbf{P}`$ 对补封闭，故对任意 $`G\in\mathbf{NP}=\mathbf{P}`$ 都有 $`\bar{G}\in\mathbf{P}=\mathbf{NP}`$，从而 $`\mathbf{NP}=\mathbf{coNP}`$ 且 $`\overline{\mathrm{3SAT}}\in\mathbf{P}`$。

4. **【`3SAT ≤_p 01EQ` 变体】** 如果输入的是 **4CNF** 公式（每条子句恰好 4 个文字），在归约到 `01EQ` 时，每条子句需要几个 0/1 松弛变量？方程右端常数应设为多少？
   - **参考思路**：需要 **3 个**松弛变量 $`y_j,z_j,u_j\in\{0,1\}`$，方程写成 $`t_0+t_1+t_2+t_3 + y_j+z_j+u_j = 4`$。因为四个文字之和属于 $`\{1,2,3,4\}`$ 当且仅当差值 $`4-(t_0+t_1+t_2+t_3)\in\{0,1,2,3\}`$，恰可由 3 个 0/1 变量之和精确表示；若全假（和为 0），则 $`0+y_j+z_j+u_j\le 3\lt 4`$ 无解。

5. **【`01EQ ≤_p Subset Sum` 进制分析】** 在第 6.3 节的归约中，如果某同学把进制选成 $`B = 2^n`$ 而不是 $`B = 2n`$，归约还能保持**正确性**吗？还能保持**多项式时间**吗？
   - **参考思路**：**正确性仍然成立**（因 $`2^n\gt n`$，依然无进位），**而且竟然仍然保持多项式时间！** 算一下比特长：最大数 $`\lt (2^n)^m = 2^{nm}`$，其二进制长度仅为 $`O(nm)`$ 比特，仍是 $`n,m`$ 的多项式！但如果选成双指数 $`B=2^{2^n}`$，则单个整数需要 $`m\cdot 2^n`$ 比特，归约就不再是多项式时间了！

---

[返回模块总览](./README.md) · [上一模块：模块五 图灵机、不可计算性与哥德尔不完备定理（Week 10–12）](./05-turing-machines-and-computability.md) · [返回仓库目录](../../README.md)
