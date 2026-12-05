# 模块三：正则语言与有限自动机（Week 4–7）

> 本篇融合 [Week 4](../../理论计算机科学导引_Week4_整理笔记.md)、[Week 5](../../理论计算机科学导引_Week5_整理笔记.md) 与 [Week 6–7](../../理论计算机科学导引_Week6and7_整理笔记.md) 三周内容，去掉跨周重复铺垫，保留完整定义、等价性证明、典型例题与非正则性反证法。全文固定字母表 $`\Sigma=\{0,1\}`$（特殊例题另行说明）。

## 知识主线

```mermaid
flowchart LR
    A[任意长输入与语言] --> B[DFA 与积自动机]
    B <-->|子集构造 / 特例| C[NFA 与 ε-NFA]
    C -->|Thompson 构造| D[正则表达式 RE]
    D -->|状态消除 / 路径递推| C
    B -->|有限状态 + 鸽巢原理| E[正则抽引定理]
    E -->|覆盖任意合法拆分| F[证明语言非正则]
```

## 1. 从固定长度到任意长度：布尔化与语言

### 1.1 函数布尔化（Booleanization）

要统一处理任意长输入的全函数 $`f:\Sigma^*\to\Sigma^*`$，可转为单比特判定问题。但仅问“第 `i` 位是什么”并把越界设为 0 会混淆 `1`、`10`、`100`，因此加入控制位 `c`：

```math
\mathrm{bf}(x,i,c)=\begin{cases}
f(x)_i,&c=0\text{ 且 }i\lt \lvert f(x)\rvert,\\
1,&c=1\text{ 且 }i\lt \lvert f(x)\rvert,\\
0,&i\ge\lvert f(x)\rvert,
\end{cases}
\qquad i\in\mathbb N,\quad c\in\{0,1\}.
```

- 三元组可无歧义编码为 $`\langle x,i,c\rangle=1^{\lvert x\rvert}0\,x\,\mathrm{bin}(i)\,c`$（非法串输出 0）。
- 已知 `bf` 恢复 `f(x)` 时，对 `i = 0, 1, ...` 先问 `bf(x,i,1)` 是否为 1，是则读取 `bf(x,i,0)`，共调用 $`2\lvert f(x)\rvert+1`$ 次即停。
- 结论：在一般算法意义下，$`f`$ 可计算 $`\Longleftrightarrow`$ $`\mathrm{bf}`$ 可计算。

### 1.2 布尔函数与语言的对应

任意布尔函数 $`g:\Sigma^*\to\{0,1\}`$ 对应语言 $`A_g=\{x\in\Sigma^*:g(x)=1\}`$；反之任意语言 $`A\subseteq\Sigma^*`$ 对应特征函数 $`\chi_A`$。区分三个极易混淆的对象：

| 记号 | 含义 | 元素个数 |
| --- | --- | --- |
| $`\epsilon`$ | 空字符串（不是集合） | 串长为 0 |
| $`\varnothing`$ | 空语言 | 0 |
| $`\{\epsilon\}`$ | 仅含空串的语言 | 1 |

## 2. 确定性有限自动机（DFA）

### 2.1 定义与语义

固定 $`\Sigma=\{0,1\}`$，使用课堂四元组 $`M=(K,s,F,\delta)`$（$`K`$ 有限非空状态集，$`s\in K`$ 初态，$`F\subseteq K`$ 接受集，$`\delta:K\times\Sigma\to K`$ 确定全函数）。扩展转移函数 $`\delta^*(q,\epsilon)=q`$、$`\delta^*(q,wa)=\delta(\delta^*(q,w),a)`$，识别语言为

```math
L(M)=\{x\in\Sigma^*:\delta^*(s,x)\in F\}.
```

存在 DFA 识别的语言称为**正则语言**。注意：
- **内存按 bit 计而非按变量个数计**：DFA 工作内存为常数（`k` 个状态用 $`\lceil\log_2 k\rceil`$ 位），运行时间 $`O(\lvert x\rvert+1)`$；任意大整数计数器不是常数内存。
- **必须读完整个输入**：中途路过接受态不等于接受，也不会提前停机。
- **三个基础语言**：$`\varnothing`$（1 个非接受态自环）、$`\Sigma^*`$（1 个接受态自环）、$`\{\epsilon\}`$（初态接受，读 0/1 进入非接受陷阱态）。

### 2.2 经典例题：包含连续子串 `101`

核心思路：**给每个状态赋予精确的前缀不变式**（记录已读前缀中同时也是 `101` 前缀的最长后缀）：

| 状态 | 不变式含义 | 读 0 | 读 1 | 接受？ |
| --- | --- | :---: | :---: | :---: |
| $`q_0`$（初态） | 未见 `101`；最长匹配后缀为空 | $`q_0`$ | $`q_1`$ | 否 |
| $`q_1`$ | 未见 `101`；最长匹配后缀为 `1` | $`q_2`$ | $`q_1`$ | 否 |
| $`q_2`$ | 未见 `101`；最长匹配后缀为 `10` | $`q_0`$ | $`q_3`$ | 否 |
| $`q_3`$ | 已出现连续子串 `101` | $`q_3`$ | $`q_3`$ | 是 |

### 2.3 存在非正则语言的两种证明

1. **计数法**：恰有 `k` 个编号状态的 DFA 描述数为 $`k\cdot2^k\cdot k^{2k}`$（有限），对所有 `k` 取并故 DFA 与正则语言均**至多可数**；而全部语言 $`\mathcal P(\Sigma^*)`$ 基数为 $`2^{\aleph_0}`$ **不可数**（也可对角化构造 $`D=\{w_i:M_i\text{ 不接受 }w_i\}`$）。
2. **具体鸽巢证明（$`A=\{0^n1^n:n\ge0\}`$）**：若有 `k` 状态 DFA，读完 $`\epsilon,0,\ldots,0^k`$ 必有两个前缀 $`0^i,0^j`$（$`i\lt j`$）到达同一状态；同接后缀 $`1^i`$ 后必同接受或同拒绝，与 $`0^i1^i\in A,\ 0^j1^i\notin A`$ 矛盾。

### 2.4 积自动机与布尔运算封闭性

给定完整 DFA $`M_A=(K_A,s_A,F_A,\delta_A)`$ 与 $`M_B=(K_B,s_B,F_B,\delta_B)`$，构造积自动机 $`K=K_A\times K_B`$、$`s=(s_A,s_B)`$、$`\delta((p,q),a)=(\delta_A(p,a),\delta_B(q,a))`$。由归纳不变式 $`\delta^*(s,w)=(\delta_A^*(s_A,w),\delta_B^*(s_B,w))`$：

| 运算 | 构造方式 | 注意事项 |
| --- | --- | --- |
| 并 $`A\cup B`$ | 积自动机，$`F=\{(p,q):p\in F_A\text{ 或 }q\in F_B\}`$ | 状态数至多 $`\lvert K_A\rvert\cdot\lvert K_B\rvert`$ |
| 交 $`A\cap B`$ | 积自动机，$`F=F_A\times F_B`$ | — |
| 差 $`A\setminus B`$ | 积自动机，$`F=F_A\times(K_B\setminus F_B)`$ | — |
| 补 $`\Sigma^*\setminus A`$ | 保持**完整** DFA 转移，将接受集翻转为 $`K_A\setminus F_A`$ | **仅适用于完整 DFA，不能直接对 NFA 翻转接受态** |

## 3. NFA、子集构造与连接/星封闭性

### 3.1 允许空转移的 NFA

四元组 $`N=(K,s,F,\Delta)`$，其中 $`\Delta\subseteq K\times(\Sigma\cup\{\epsilon\})\times K`$（等价写法 $`\Delta(q,a)=\{r:(q,a,r)\in\Delta\}`$）。接受条件是**存在一条有限路径**从 `s` 到 `F` 且删去 $`\epsilon`$ 后恰好拼出完整输入 `w`（失败分支、甚至无限 $`\epsilon`$ 环不影响成功路径的存在）。

**经典例子（倒数第二位是 1）**：3 状态 NFA（无空边）：$`q_0\xrightarrow{0,1}q_0`$、$`q_0\xrightarrow{1}q_1`$（猜这个 1 是倒数第二位）、$`q_1\xrightarrow{0,1}q_2`$（$`q_2`$ 为唯一接受态且无出边——若给 $`q_2`$ 加自环则会误接受“非末位曾出现 1”的串）。

### 3.2 空转移闭包与子集构造（NFA $`\Longleftrightarrow`$ DFA）

对 $`S\subseteq K`$，定义空转移闭包

```math
E(S)=\{q\in K:\text{从 }S\text{ 中某状态出发，仅沿零条或多条 }\epsilon\text{ 边可达 }q\}.
```

构造等价 DFA $`M'=(\mathcal P(K),\,s',\,F',\,\delta')`$：

```math
s'=E(\{s\}),\qquad
F'=\{S\subseteq K:S\cap F\ne\varnothing\},\qquad
\delta'(S,a)=E\!\left(\bigcup_{q\in S}\Delta(q,a)\right).
```

- **正确性不变式**：读完任意前缀 `w` 后，DFA 当前子集恰好等于原 NFA 消耗 `w`（允许前后穿插空边）可达的全部状态集合。
- **细节**：空集 $`\varnothing`$ 是合法的死状态（读 0/1 仍回 $`\varnothing`$）；接受条件用“交集非空”体现存在性；状态数上界 $`2^{\lvert K\rvert}`$，实际只需构造可达子集。

**课堂完整转换例题**（原 NFA：$`q_0\xrightarrow{0}\{q_0,q_1\},\ q_0\xrightarrow{1}\{q_1\},\ q_1\xrightarrow{0}\{q_2\},\ q_1\xrightarrow{1}\{q_0\},\ q_1\xrightarrow{\epsilon}\{q_2\}`$，接受态 $`q_2`$）：

| DFA 状态 | 对应 NFA 子集 | 读 0 | 读 1 | 接受？ |
| --- | --- | :---: | :---: | :---: |
| $`A`$（初态） | $`\{q_0\}`$ | $`B`$ | $`C`$ | 否 |
| $`B`$ | $`\{q_0,q_1,q_2\}`$ | $`B`$ | $`B`$ | 是 |
| $`C`$ | $`\{q_1,q_2\}`$ | $`D`$ | $`A`$ | 是 |
| $`D`$ | $`\{q_2\}`$ | $`Z`$ | $`Z`$ | 是 |
| $`Z`$（陷阱态） | $`\varnothing`$ | $`Z`$ | $`Z`$ | 否 |

输入 `011` 在 DFA 中运行 $`A\xrightarrow{0}B\xrightarrow{1}B\xrightarrow{1}B`$，接受。

### 3.3 连接封闭性与 Kleene 星封闭性

1. **连接 $`AB=\{uv:u\in A,\ v\in B\}`$**：使 $`K_A\cap K_B=\varnothing`$，保留原边，仅从每个 $`q\in F_A`$ 加空边到 $`s_B`$，接受集改为 $`F_B`$。
   - **关键**：保留 $`F_A`$ 原有出边（不可强制在首次到达 $`F_A`$ 时切换，如 $`A=\{0,01\},B=\{1\}`$ 读 `011`）。因无回边，任意接受路径恰跨组一次，天然覆盖所有分割点与空串边界。
2. **Kleene 星 $`A^*=\bigcup_{k=0}^\infty A^k`$**（恒包含 $`\epsilon`$，包括 $`\varnothing^*=\{\epsilon\}`$）：新建入口 $`s_*`$ 与唯一出口 $`t_*`$，加四类空边：

```math
s_*\xrightarrow{\epsilon}t_*,\qquad
s_*\xrightarrow{\epsilon}s_A,\qquad
f\xrightarrow{\epsilon}s_A,\qquad
f\xrightarrow{\epsilon}t_*\quad(f\in F_A).
```

   - **避坑**：**不可直接把旧初态 $`s_A`$ 改为接受态**来接受空串！反例：识别 $`0^*1`$ 的 NFA 在旧初态有 0-自环，若把旧初态改接受会误接受 `0`，但 $`0\notin(0^*1)^*`$。

## 4. 正则表达式与 Kleene 等价定理

### 4.1 语法、优先级与常用恒等式

基本表达式为 $`\varnothing,\epsilon,0,1`$（其中 $`\epsilon\equiv\varnothing^*`$），递归运算为并 $`R\cup S`$、连接 $`RS`$、星 $`R^*`$，优先级 **星 > 连接 > 并**。匹配默认指**完整匹配整个字符串**。

常用等价关系：$`R\cup\varnothing\equiv R`$、$`R\epsilon\equiv\epsilon R\equiv R`$、$`R\varnothing\equiv\varnothing R\equiv\varnothing`$、$`\varnothing^*\equiv\epsilon^*\equiv\epsilon`$、$`(R^*)^*\equiv R^*`$；但连接不交换，且 $`(0\cup1)^*\not\equiv0^*\cup1^*`$。

判空函数 $`\nu(R)`$（表示 $`\epsilon\in L(R)`$）：$`\nu(\varnothing)=\nu(0)=\nu(1)=0`$，$`\nu(\epsilon)=\nu(R^*)=1`$，$`\nu(R\cup S)=\nu(R)\lor\nu(S)`$，$`\nu(RS)=\nu(R)\land\nu(S)`$。

### 4.2 正则表达式 $`\Longrightarrow`$ NFA（Thompson 构造）

每个子结构保持**入口无入边、唯一接受出口无出边**：
- 基本项 $`\varnothing,\epsilon,a`$：两点间分别连无边、空边、$`a`$ 边；
- $`R\cup S`$：新入口经空边分叉至两子入口，两子出口经空边汇至新出口；
- $`RS`$：从 $`t_R`$ 连空边至 $`s_S`$；
- $`R^*`$：采用第 3.3 节安全星构造。

若表达式语法树有 `m` 个节点，构造出 $`O(m)`$ 状态与边的 NFA（模拟匹配时间 $`O(m(n+1))`$；转 DFA 则最坏指数级，但对固定表达式转成 DFA 后运行时间对输入长线性 $`O(n+1)`$、空间常数）。

### 4.3 NFA $`\Longrightarrow`$ 正则表达式：状态消除法与路径递推

#### 方法一：GNFA 状态消除法
1. **规范化**：加新起点 $`s_{\mathrm{new}}`$（无入边，空边连旧初态）与唯一新终点 $`t_{\mathrm{new}}`$（无出边，旧接受态空边连向它）。平行边取并，无边记 $`\varnothing`$。
2. **消去中间状态 `r`**：对所有保留有序对 `(i, j)`（**含自环 `i = j`**），用**消除前的旧标签**同步更新：

```math
\boxed{R'_{ij}=R_{ij}\cup R_{ir}(R_{rr})^*R_{rj}.}
```

   - 若 `r` 无自环，则 $`R_{rr}=\varnothing`$，但 $`(R_{rr})^*=\varnothing^*\equiv\epsilon`$，因此经过 `r` 的贡献是 $`R_{ir}R_{rj}`$，**不是空语言**！
3. 消去全部中间状态后，剩下的 $`R_{s_{\mathrm{new}},t_{\mathrm{new}}}`$ 即为所求正则表达式。

**课堂三状态例题（1 的个数模 3 余 1）**：状态 $`q_1`$（初态，模 0）$`\xrightarrow{1}q_3`$（接受，模 1）$`\xrightarrow{1}q_2`$（模 2）$`\xrightarrow{1}q_1`$，各状态读 0 自环。加 $`q_0\xrightarrow{\epsilon}q_1`$、$`q_3\xrightarrow{\epsilon}q_4`$：
- 消 $`q_1`$：$`R_{03}=0^*1,\ R_{23}=10^*1`$；
- 消 $`q_2`$：$`R'_{33}=0\cup 10^*(10^*1)=0\cup 10^*10^*1`$；
- 消 $`q_3`$：得 $`R_{04}=0^*1(0\cup 10^*10^*1)^*`$（等价于 $`0^*10^*(10^*10^*10^*)^*`$）。

（另一例题「1 的个数为偶数」消除后得 $`(0\cup10^*1)^*`$。）

#### 方法二：路径递推 $`L_{ij}^{(k)}`$（教材定理 6.17）
编号状态 $`q_1,\ldots,q_r`$，令 $`L_{ij}^{(k)}`$ 为从 $`q_i`$ 到 $`q_j`$ 且**内部经过状态**均在 $`\{q_1,\ldots,q_k\}`$ 中的路径语言（端点不受编号限制）：

```math
L_{ij}^{(0)}=\{a:q_i\xrightarrow{a}q_j\}\cup\begin{cases}\{\epsilon\},&i=j,\\ \varnothing,&i\ne j,\end{cases}
\qquad
L_{ij}^{(k)}=L_{ij}^{(k-1)}\cup L_{ik}^{(k-1)}\bigl(L_{kk}^{(k-1)}\bigr)^*L_{kj}^{(k-1)}.
```

> 关键纠偏：对角初值 $`L_{ii}^{(0)}`$ 必须**同时包含零步路径 $`\epsilon`$ 与实际自环标签**。最终 $`L(M)=\bigcup_{q_j\in F}L_{sj}^{(r)}`$。

至此完成 **Kleene 等价定理**：$`\text{DFA}\Longleftrightarrow\text{NFA}\Longleftrightarrow\text{正则表达式}`$。

## 5. 正则语言的抽引定理（Pumping Lemma）与非正则证明

### 5.1 定理陈述与鸽巢原理证明

**定理**：若 $`L`$ 正则，则存在抽引长度 $`p\ge1`$，使得对任意 $`w\in L`$ 且 $`\lvert w\rvert\ge p`$，存在分解 $`w=xyz`$ 满足：

```math
\lvert xy\rvert\le p,\qquad \lvert y\rvert\ge1,\qquad \forall i\ge0,\ xy^iz\in L.
```

量词顺序严格为 $`\exists p\ \forall w\ \exists(x,y,z)\ \forall i`$。

**证明**：取识别 $`L`$ 的一个 `p` 状态 DFA。读 $`w=a_1\cdots a_n`$（$`n\ge p`$）的前 `p` 个字符经过 $`p+1`$ 个状态位置 $`r_0,r_1,\ldots,r_p`$。由鸽巢原理存在 $`0\le u\lt v\le p`$ 使 $`r_u=r_v`$。令 $`x=a_1\cdots a_u,\ y=a_{u+1}\cdots a_v,\ z=a_{v+1}\cdots a_n`$，则 $`\lvert xy\rvert=v\le p`$、$`\lvert y\rvert=v-u\ge1`$，且 $`y`$ 对应在 $`r_u`$ 上的环，可重复任意非负次 $`i\ge0`$ 后仍经 $`z`$ 到达接受态。

> 例子提醒：对 $`L=\{ab^ka:k\ge0\}`$，$`p=2`$ 不可行（串 `aa` 任何非空 `y` 含 `a`，取 `i=0` 离开语言），但 $`p=3`$ 可行（令 $`x=a,y=b,z=b^{k-1}a`$）。DFA 状态数只是充分的抽引长度，未必是最小可用值。

### 5.2 标准反证模板与经典例题

**反证五步法**：① 反设 $`L`$ 正则，取定理给的 $`p`$；② 构造依赖 $`p`$ 的见证串 $`w\in L`$（$`\lvert w\rvert\ge p`$）；③ **任取**满足 $`\lvert xy\rvert\le p,\ \lvert y\rvert\ge1`$ 的拆分（**必须覆盖全部合法拆分，绝不能只挑一种失败拆分**）；④ 对每种拆分选 $`i\ge0`$（常取 `i=0` 或 `i=2`）使 $`xy^iz\notin L`$；⑤ 矛盾，故 $`L`$ 非正则。

**例题**：证 $`L=\{0^n1^n:n\ge0\}`$ 非正则。
- 取 $`w=0^p1^p\in L`$。
- 由 $`\lvert xy\rvert\le p`$ 与 $`\lvert y\rvert\ge1`$，知 $`xy`$ 全落在前段 0 中，故 $`y=0^t`$（$`1\le t\le p`$）。
- 取 $`i=0`$，得 $`xz=0^{p-t}1^p\notin L`$，对全部合法拆分均成立，矛盾。

> 牢记：抽引定理仅是正则性的**必要条件**，不能用于正面证明一个语言是正则的。

## 6. 配套专题、作业与原笔记索引

- 原周笔记：[Week 4](../../理论计算机科学导引_Week4_整理笔记.md) · [Week 5](../../理论计算机科学导引_Week5_整理笔记.md) · [Week 6–7](../../理论计算机科学导引_Week6and7_整理笔记.md)
- L5 补充专题：[专题目录](../l5-automata/README.md) · [01 子集构造](../l5-automata/01-subset-construction.md) · [02 正则表达式与状态消除](../l5-automata/02-regular-expressions-and-elimination.md) · [03 泵引理与非正则性证明](../l5-automata/03-pumping-lemma.md)
- 实战作业：[作业 2 解答](../../作业2_解答.md)（补集、四状态 NFA、ε-NFA 转 DFA、正则表达式与重复串语言抽引证明）

[返回模块总览](./README.md) · [上一模块：模块二 有限计算与布尔电路（Week 2–3）](./02-boolean-circuits-and-size.md) · [下一模块：模块四 上下文无关语言与下推自动机（Week 8–9）](./04-context-free-languages-and-pda.md)
