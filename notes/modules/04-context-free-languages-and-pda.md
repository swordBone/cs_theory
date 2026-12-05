# 模块四：上下文无关语言与下推自动机（Week 8–9）

> 本篇融合 [Week 8](../../理论计算机科学导引_Week8_整理笔记.md) 与 [Week 9](../../理论计算机科学导引_Week9_整理笔记.md) 两周内容，去掉 Week 9 对 PDA/CFG 基础定义的重复重述，按完整逻辑主线呈现：**PDA 与 CFG 定义及经典构造（含奇偶通用回文完整规则与推导）→ CFG 与 PDA 双向等价完整证明 → CFL 封闭性与交/补不封闭反例 → CFL 抽引定理 → 后缀闭包与正则/CFL 横向对照**。全文约定：**栈顶在左**，PDA 接受要求**输入读完 + 栈空 + 处于接受态**。

## 知识主线

```mermaid
flowchart LR
    A[有限自动机 + 栈 = PDA] <-->|CFG→PDA 栈模拟最左推导| B[上下文无关文法 CFG]
    A -->|规范化为 simple PDA| C[simple PDA]
    C -->|空栈到空栈变量 Apq| B
    B --> D[CFL 封闭性：并/连/星/与正则交/后缀]
    B -->|最小语法树 + 鸽巢原理| E[CFL 抽引定理]
    E -->|0^n 1^n 0^n 非 CFL| F[交集与补集不封闭]
```

## 1. 下推自动机（PDA）的形式定义与经典构造

### 1.1 定义、配置与接受条件

给有限自动机增加一个无限容量、后进先出（LIFO）的栈，即得非确定性下推自动机（NPDA，简称 PDA）。固定输入字母表 $`\Sigma`$ 与栈字母表 $`\Gamma`$，记 $`P=(K,s,\Delta,F)`$，其中有限转移关系允许一次替换栈顶一段有限串：

```math
\Delta\subseteq\bigl(K\times(\Sigma\cup\{\epsilon\})\times\Gamma^*\bigr)\times\bigl(K\times\Gamma^*\bigr).
```

转移 $`((p,a,\alpha),(q,\beta))\in\Delta`$ 对应一步配置演进：

```math
(p,aw,\alpha\gamma)\vdash(q,w,\beta\gamma).
```

- **栈顶在左**：栈 $`\alpha\gamma`$ 的栈顶是 $`\alpha`$ 最左端字符。
- **重要避坑**：$`\alpha=\epsilon`$ 表示**不弹栈**（可作用于任意栈），**不表示要求栈为空**！
- **接受条件（三者缺一不可）**：存在 $`f\in F`$ 使

```math
(s,w,\epsilon)\vdash_P^*(f,\epsilon,\epsilon).
```

> 非确定性意味着只要存在一条**有限**成功分支即接受（其他分支失败或空转移死循环不影响）。注意确定性 PDA 的能力严格弱于非确定性 PDA。

### 1.2 经典例题一：$`\{0^n1^n:n\ge0\}`$ 与任意顺序等量 0/1

1. **先 0 后 1**：$`L=\{0^n1^n:n\ge0\}`$，状态 $`s,t`$，接受集 $`F=\{s,t\}`$，栈符号 $`X`$：

```math
((s,0,\epsilon),(s,X)),\qquad ((s,1,X),(t,\epsilon)),\qquad ((t,1,X),(t,\epsilon)).
```

2. **任意顺序 0/1 数量相等**：$`L_{\mathrm{eq}}=\{w\in\{0,1\}^*:\#_0(w)=\#_1(w)\}`$。单状态 $`q`$（初态兼接受态），四条规则：

```math
\begin{aligned}
((q,0,\epsilon),(q,0)),&\qquad ((q,0,1),(q,\epsilon)),\\
((q,1,\epsilon),(q,1)),&\qquad ((q,1,0),(q,\epsilon)).
\end{aligned}
```

   - **可靠性（对所有分支成立）**：定义 $`D(u)=\#_0(u)-\#_1(u)`$，任意分支始终保持 $`D(\gamma)=D(x)`$，空栈时必有 $`D(w)=0`$。
   - **完备性（存在一条成功分支）**：采用“异号即弹、同号或空栈即压”策略，该分支的栈始终只含单一符号（差正全 0、差负全 1、差零为空），对任意 $`w\in L_{\mathrm{eq}}`$ 必空栈接受。

### 1.3 经典例题二：偶数回文与包含奇数长度的通用回文

状态 $`\ell`$（初态，压栈前半段）与 $`r`$（唯一接受态，匹配弹栈后半段）。

- **偶数长度回文 $`L_{\mathrm{evenpal}}=\{ww^R:w\in\{0,1\}^*\}`$**（5 条规则）：

```math
\begin{aligned}
((\ell,0,\epsilon),(\ell,0)),&\qquad ((\ell,1,\epsilon),(\ell,1)),\\
((\ell,\epsilon,\epsilon),(r,\epsilon)),&\\
((r,0,0),(r,\epsilon)),&\qquad ((r,1,1),(r,\epsilon)).
\end{aligned}
```

- **包含奇数长度的全部回文 $`L_{\mathrm{pal}}=\{ww^R\}\cup\{waw^R:a\in\{0,1\}\}`$**（共 7 条规则）：在上面 5 条基础上，再增加两条从 $`\ell`$ 到 $`r`$、**消费中间单个字符但栈完全不变**的转移：

```math
((\ell,0,\epsilon),(r,\epsilon)),\qquad ((\ell,1,\epsilon),(r,\epsilon)).
```

  - 因为 $`\ell\to r`$ 是单向切换（$`r`$ 无边回 $`\ell`$），跳过字符的规则最多只能用一次：若在 $`\ell`$ 压入了 $`u`$（栈为 $`u^R`$），走空边得 $`uu^R`$，走读 `0`/`1` 边得 $`u0u^R`$ 或 $`u1u^R`$。
  - 若只想识别**纯奇数长度回文**，删去空转移 $`((\ell,\epsilon,\epsilon),(r,\epsilon))`$ 即可。

**奇数回文运行示例（输入 `01010` = 前半段 `01` + 中间 `0` + 后半段 `10`）**：

```math
\begin{aligned}
(\ell,01010,\epsilon)
&\vdash (\ell,1010,0)\vdash (\ell,010,10)\\
&\vdash (r,10,10)\quad\text{（用 }((\ell,0,\epsilon),(r,\epsilon))\text{ 跳过中间 0，栈保持 10）}\\
&\vdash (r,0,0)\vdash (r,\epsilon,\epsilon).
\end{aligned}
```

## 2. 上下文无关文法（CFG）

四元组 $`G=(N,\Sigma,R,S)`$（或将全部符号合并记作 $`V=N\cup\Sigma`$ 写作 $`(V,\Sigma,S,R)`$），产生式形如 $`A\to\alpha`$（$`A\in N,\ \alpha\in(N\cup\Sigma)^*`$）。无论左右上下文如何，均可替换 $`\xi A\eta\Rightarrow\xi\alpha\eta`$。语言为全部**纯终结符**推导结果 $`L(G)=\{w\in\Sigma^*:S\Rightarrow_G^* w\}`$。

常用基础文法对照：

| 语言 | CFG 产生式 | 说明 |
| --- | --- | --- |
| $`\{0^n1^n:n\ge0\}`$ | $`S\to0S1\mid\epsilon`$ | 同步对称增长 |
| $`\{0^n1^n\}\cup\{0^{n+1}1^n\}`$ | $`S\to0S1\mid A,\ A\to0\mid\epsilon`$ | 课件例题（比 $`0^n1^n`$ 多出一半分支） |
| 全部二进制回文 | $`S\to\epsilon\mid0\mid1\mid0S0\mid1S1`$ | 去 $`0,1`$ 为偶回文；去 $`\epsilon`$ 为奇回文 |
| 任意顺序等量 0/1 | $`S\to0S1S\mid1S0S\mid\epsilon`$ | 完备性由“首次累计差回 0 处分段”归纳证 |

## 3. 核心等价定理：CFG $`\Longleftrightarrow`$ PDA

### 3.1 方向一：CFG $`\Longrightarrow`$ PDA（栈保存尚待匹配的句型）

给定 $`G=(N,\Sigma,R,S)`$，令栈字母表 $`\Gamma=N\cup\Sigma`$，初态 $`s_0`$，唯一接受态 $`q`$，三类规则：
1. **初始化**：$`((s_0,\epsilon,\epsilon),(q,S))`$；
2. **展开非终结符**：对每条产生式 $`A\to\alpha`$，加入 $`((q,\epsilon,A),(q,\alpha))`$；
3. **匹配终结符**：对每个 $`a\in\Sigma`$，加入 $`((q,a,a),(q,\epsilon))`$。

> 注：因栈顶在左，整串替换直接写 $`\alpha`$；若拆为逐字符压栈则须**逆序**压入 $`\alpha`$。

**双向证明**：
- **$`L(P)\subseteq L(G)`$**：设已消费前缀为 $`x`$、栈内容为 $`\alpha`$，维护不变式 $`S\Rightarrow_G^* x\alpha`$。展开栈顶对应应用产生式，匹配终结符不改变连接串 $`x\alpha`$；接受时 $`x=w,\ \alpha=\epsilon`$，故 $`S\Rightarrow_G^* w`$。
- **$`L(G)\subseteq L(P)`$**：取生成 $`w`$ 的有限语法树，按从左到右展开得到**最左推导**，PDA 沿该推导选择产生式并匹配终结符，必有限步清空输入与栈。

### 3.2 方向二前置：一般 PDA 规范化为 simple PDA

**simple PDA** 要求：① 唯一接受态 $`f`$（无出边）；② 每步**恰好压入 1 个符号或恰好弹出 1 个符号**（栈高变化恰为 $`+1`$ 或 $`-1`$）。四步拆分（每条规则用**专用中间状态**，防止串扰）：

1. **统一接受态**：加新接受态 $`f`$，每个旧 $`q\in F`$ 加 $`((q,\epsilon,\epsilon),(f,\epsilon))`$。
2. **同时弹压**：$`((p,a,\alpha),(q,\beta))`$ 拆为先读 $`a`$ 弹 $`\alpha`$ 到专用态 $`r`$，再不读输入压 $`\beta`$ 到 $`q`$。
3. **弹出多符 $`X_1\cdots X_k`$**：按**正序**依次弹出 $`X_1, X_2, \ldots, X_k`$（仅第一步读 $`a`$）。
4. **压入多符 $`X_1\cdots X_k`$**：按**逆序**依次压入 $`X_k, X_{k-1}, \ldots, X_1`$（保证最终 $`X_1`$ 在栈顶）。
5. **不改栈动作 $`((p,a,\epsilon),(q,\epsilon))`$**：引入新栈符 $`\#\notin\Gamma`$，先压 $`\#`$ 再立即弹 $`\#`$。

### 3.3 方向二：simple PDA $`\Longrightarrow`$ CFG（空栈到空栈路径分解）

对每对状态 $`p,q\in K`$ 引入非终结符 $`A_{pq}`$，目标语义为：

```math
A_{pq}\Rightarrow_G^* w\quad\Longleftrightarrow\quad (p,w,\epsilon)\vdash_P^*(q,\epsilon,\epsilon),
```

开始符号取 $`S=A_{sf}`$。三类产生式：
1. **零步**：对每个 $`p\in K`$，$`A_{pp}\to\epsilon`$；
2. **串联（“两座山”，中途回空栈）**：对所有 $`p,q,r\in K`$，$`A_{pq}\to A_{pr}A_{rq}`$；
3. **外层匹配（“一座山”，中途栈高始终 $`\ge1`$）**：若存在同一栈符 $`X`$ 与转移 $`((p,a,\epsilon),(r,X))`$、$`((t,b,X),(q,\epsilon))`$（$`a,b\in\Sigma\cup\{\epsilon\}`$），则加

```math
A_{pq}\to aA_{rt}b.
```

**双向证明要点**：
- **推导 $`\Longrightarrow`$ 运行**：对语法树结构归纳。外层匹配规则成立，是因为中间的空栈运行永不在空栈上弹栈，把 $`X`$ 垫在栈底后逐步执行同样转移完全合法。
- **运行 $`\Longrightarrow`$ 推导**：对**转移步数 `m`** 作强归纳（有空转移时不能只对输入长度归纳！）：$`m=0`$ 用零步规则；中途触底在空栈处切分用串联规则；中途始终非空则首步压入的 $`X`$ 必由末步弹出，去掉栈底 $`X`$ 后步数严格减少，应用归纳假设与外层匹配规则。

综上得 **CFL 核心等价定理**：$`\text{CFG 生成语言}=\text{非确定性 PDA 识别语言}=\text{CFL}`$。

## 4. CFL 的封闭性与后缀闭包

### 4.1 保持封闭的运算

设 $`A=L(G_A), B=L(G_B)`$（重命名使非终结符集不相交，加新开始符 $`S`$）：
- **并**：$`S\to S_A\mid S_B`$；
- **连接**：$`S\to S_AS_B`$；
- **Kleene 星**：$`S\to\epsilon\mid S_AS`$（或 $`S\to\epsilon\mid SS_A`$）；
- **与正则语言求交（$`A\cap R`$）**：将 $`A`$ 的 PDA 与 $`R`$ 的 DFA 做积状态同步运行（PDA 读真实字符时 DFA 同步转移，PDA 走空输入转移时 DFA 状态不变；只保留一个栈）；
- **后缀闭包 $`\mathrm{Suf}(A)=\{v:\exists u,\ uv\in A\}`$**：将识别 $`A`$ 的 PDA 每个状态复制为 $`(q,\mathrm{guess})`$ 与 $`(q,\mathrm{read})`$ 两层：
  - `guess` 阶段将原转移的输入标签全改为 $`\epsilon`$（模拟猜测被删去的前缀，**栈照常变化**）；
  - 通过单向空切换 $`(((q,\mathrm{guess}),\epsilon,\epsilon),((q,\mathrm{read}),\epsilon))`$ 进入 `read` 阶段（**保留当前栈内容，不清空**），按原规则读取真实后缀 $`v`$。
  - 例：$`A=\{0^n1^n:n\ge0\}`$ 时 $`\mathrm{Suf}(A)=\{0^i1^j:0\le i\le j\}`$。
  - 注意与 [作业 3 第 3 题](../../作业3_解答.md) 区分：作业中名为 `SUFF` 但公式实际为前缀闭包 $`\{w:\exists v,\ wv\in A\}`$，应先 `read` 再 `guess`，阶段顺序正好相反。

## 5. CFL 抽引定理与交/补不封闭证明

### 5.1 CFL 抽引定理（Pumping Lemma for CFLs）

**定理**：若 $`L`$ 是 CFL，则存在 $`p\ge1`$，使得对任意 $`w\in L`$ 且 $`\lvert w\rvert\ge p`$，存在五段分解 $`w=uvxyz`$ 满足：

```math
\lvert vy\rvert\gt 0,\qquad \lvert vxy\rvert\le p,\qquad \forall i\ge0,\ uv^ixy^iz\in L.
```

**完整证明（最小语法树 + 鸽巢原理）**：
1. 设生成 $`L`$ 的 CFG 有 $`h=\lvert N\rvert`$ 个非终结符，取最大分支因子 $`b=\max(\{2\}\cup\{\lvert\alpha\rvert:A\to\alpha\in R\})`$，令 $`p=b^{h+1}`$。
2. 对 $`\lvert w\rvert\ge p`$，选生成 $`w`$ 的**节点总数最少**的语法树 $`T`$。
3. 若每条根到叶路径至多含 $`h`$ 个非终结符，则叶子数至多 $`b^h\lt b^{h+1}\le\lvert w\rvert`$，矛盾。取一条非终结符最多的路径，考察其**最靠近叶子的 $`h+1`$ 个非终结符**，由鸽巢原理必有同一非终结符 $`Q`$ 出现两次（上层 $`Q`$ 与下层 $`Q`$）。
4. 按上、下两棵 $`Q`$ 子树切分叶子得 $`S\Rightarrow^* uQz,\ Q\Rightarrow^* vQy,\ Q\Rightarrow^* x`$，重复中间推导即得 $`\forall i\ge0,\ uv^ixy^iz\in L`$。
5. **$`\lvert vy\rvert\gt 0`$**：若 $`v=y=\epsilon`$，把上层 $`Q`$ 子树直接替换为下层 $`Q`$ 子树仍生成 $`w`$，但节点严格减少，与 $`T`$ 最小矛盾。
6. **$`\lvert vxy\rvert\le p`$**：因重复节点取自最长路径末端 $`h+1`$ 个非终结符，上层 $`Q`$ 子树内任意向下路径至多含 $`h+1`$ 个非终结符，故生成串长至多 $`b^{h+1}=p`$。

### 5.2 非 CFL 证明及交集/补集不封闭

1. **证 $`D=\{0^n1^n0^n:n\ge1\}`$ 不是 CFL**：
   - 反设 $`D`$ 是 CFL，取 $`w=0^p1^p0^p`$。任取合法分解 $`w=uvxyz`$。
   - 因 $`\lvert vxy\rvert\le p`$，窗口**不可能同时碰到第一段 0 与第三段 0**（否则需跨过全部 `p` 个 1，长度至少 $`p+2`$）。
   - 取 $`i=0`$ 删去非空的 $`vy`$：至少一段未受影响仍长 `p`，至少一段变短（或某段被删空导致段数不对/合并），故 $`uxz\notin D`$，矛盾。
2. **交集不封闭**：取两个正整数指数 CFL：

```math
A=\{0^i1^i0^k:i,k\ge1\},\qquad B=\{0^i1^j0^j:i,j\ge1\}.
```

   二者均有显式 CFG，但 $`A\cap B=\{0^n1^n0^n:n\ge1\}=D`$ 不是 CFL（注意限制指数 $`\ge1`$ 以避免 $`0^*`$ 在空块合并时混入交集）。
3. **补集不封闭**：若 CFL 对补封闭，结合并封闭与德摩根律 $`A\cap B=\overline{\overline A\cup\overline B}`$ 将推出交封闭，矛盾。

## 6. 正则语言 vs 上下文无关语言横向速查

| 对比维度 | 正则语言（模块三） | 上下文无关语言（模块四） |
| --- | --- | --- |
| 识别/生成等价模型 | DFA $`\Leftrightarrow`$ NFA $`\Leftrightarrow`$ 正则表达式 | 非确定性 PDA $`\Leftrightarrow`$ CFG |
| 确定性是否等价 | 是（DFA = NFA） | **否**（DPDA 严格弱于 NPDA） |
| 并 / 连接 / 星 / 后缀 | 封闭 | 封闭 |
| 同类求交 / 补集 | 封闭 | **不封闭**（但 CFL $`\cap`$ 正则 封闭） |
| 抽引分解与窗口 | $`w=xyz,\ \lvert xy\rvert\le p,\ \lvert y\rvert\ge1`$（窗口在开头） | $`w=uvxyz,\ \lvert vxy\rvert\le p,\ \lvert vy\rvert\gt 0`$（窗口位置任意） |
| 抽引重复来源 | DFA 有限状态重复 | 最小语法树路径上非终结符重复 |
| 典型代表语言 | 含子串 `101`、1 的个数模 3 余 1 | $`0^n1^n`$、等量 0/1、回文（非正则但为 CFL） |
| 典型反例语言 | $`0^n1^n`$、回文、$`ww`$ | $`0^n1^n0^n`$、$`ww`$ |

## 7. 配套作业与原笔记索引

- 原周笔记：[Week 8](../../理论计算机科学导引_Week8_整理笔记.md) · [Week 9](../../理论计算机科学导引_Week9_整理笔记.md)（含全部原始教材第 10 章及 Princeton/Ursinus 习题链接）。
- 实战作业：[作业 3 解答](../../作业3_解答.md)（前缀计数约束 CFG、二倍计数 PDA、前缀闭包与正则语言等长连接）。
- 后续衔接：[模块五：图灵机、不可计算性与哥德尔不完备定理（Week 10–12）](./05-turing-machines-and-computability.md)（对应 [Week 10](../../理论计算机科学导引_Week10_整理笔记.md) · [Week 11](../../理论计算机科学导引_Week11_整理笔记.md) 与 `w12.pptx`）。

[返回模块总览](./README.md) · [上一模块：模块三 正则语言与有限自动机（Week 4–7）](./03-regular-languages-and-automata.md) · [下一模块：模块五 图灵机与不可计算性（Week 10–12）](./05-turing-machines-and-computability.md)
