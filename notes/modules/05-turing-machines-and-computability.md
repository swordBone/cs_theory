# 模块五：图灵机、不可计算性与哥德尔不完备定理（Week 10–12）

> 本篇综合 `w10.pptx`、`w11.pptx`、`w12.pptx` 三周课件与已有 [Week 10](../../理论计算机科学导引_Week10_整理笔记.md)、[Week 11](../../理论计算机科学导引_Week11_整理笔记.md) 整理笔记，完整串联起计算理论的核心主线：**图灵机与 NAND-TM 双向等价 → 通用图灵机 → 对角化与停机问题 `HALT` → 可计算归约（`HALTONZERO` / `ZEROFUNC`）→ Rice 定理 → 自打印程序与 Kleene 递归定理（`HALT` / `MINI`）→ 哥德尔不完备定理（计算视角与算术命题）**。

## 知识主线

```mermaid
flowchart LR
    A[TM 与 NAND-TM 等价] --> B[有限编码与通用图灵机 U]
    B --> C[对角化与停机问题 HALT]
    C -->|多一归约| D[HALTONZERO / ZEROFUNC / Rice 定理]
    B --> E[Quine 与 Kleene 递归定理]
    E -->|自指反证| F[极小图灵机 MINI 不可计算]
    D -->|并行交错模拟| G[哥德尔不完备定理与算术命题]
```

---

## 1. 图灵机（Turing Machine）的形式定义与运行语义

### 1.1 四元组定义与带初始化（`w10.pptx`）

图灵机由有限控制器、一条半无限可读写带与一个可左右移动的读写头组成。沿用课堂四元组记法：

```math
M=(K,\Sigma,s,\delta),
```

其中 $`K`$ 为有限状态集，$`s\in K`$ 为初态，$`\Sigma\supseteq\{0,1,\triangleright,\sqcup\}`$ 为有限**带字母表**（$`\triangleright`$ 为第 0 格左端标记，$`\sqcup`$ 为空白符号），确定性转移函数为：

```math
\delta:K\times\Sigma\longrightarrow K\times\Sigma\times\{L,R,S,H\}.
```

- $`\delta(q,a)=(q',b,D)`$：当前处于状态 $`q`$ 且头下读到 $`a`$ 时，**先将当前格改写为 $`b`$**、切换至 $`q'`$，再执行动作 $`D`$（$`L`$ 左移且在 0 格保持不动、$`R`$ 右移、$`S`$ 原地停留继续、$`H`$ 停机；注意 $`H`$ 同样执行写入 $`b`$）。
- **输入初始化**：输入 $`x=x_0\cdots x_{n-1}`$ 放在带的第 1 至第 $`n`$ 格，$`T[0]=\triangleright`$，其余格为 $`\sqcup`$；初始状态 $`q=s`$，读写头初始位置 **`i=1`**。
- **停机输出约定**：停机后从第 1 格向右读取，直到遇见第一个空白 $`\sqcup`$ 为止（与停机时读写头停在何处无关）。若 $`T[1]=\sqcup`$ 则输出空串 $`\epsilon`$。

### 1.2 停机、空串、判定与识别的区别

| 记号 | 含义 | 说明 |
| --- | --- | --- |
| $`M(x)\downarrow`$ | 机器 $`M`$ 在输入 $`x`$ 上有限步停机 | 含输出 `0`、`1`、空串 $`\epsilon`$ 等所有停机结果 |
| $`M(x)\uparrow`$ 或 $`M(x)=\bot`$ | 机器永不停机，无输出 | $`\bot`$ 是数学记号，不是带上的输出字符 |
| **可计算全函数** | $`\exists M\ \forall x\in\{0,1\}^*,\ M(x)\downarrow\ \land\ M(x)=f(x)`$ | 同一台有限描述的机器在**全部输入**上停机并给对答案 |
| **可判定（Decidable）** | 存在总停机 TM 计算特征函数 $`\chi_L`$ | 正反实例都在有限步内明确给出 1 或 0 |
| **可识别（Recognizable）** | 属于 $`L`$ 的串必停机接受，不属于的串可拒绝或死循环 | 若 $`L`$ 与 $`\overline L`$ 均可识别，则交替模拟可得 $`L`$ 可判定 |

---

## 2. NAND-TM 与图灵机的双向等价（`w10.pptx`）

### 2.1 NAND-TM 模型与 `MODANDJUMP`

$`\text{NAND-TM}=\text{NAND-CIRC}+\text{无限布尔数组}+\text{一般循环}`$：
- 包含有限个布尔标量、有限条布尔数组（默认值全 0）以及一个共享非负整数索引 `i`（初始 **`i=0`**，原生指令本轮只能访问 `A[i]`）。
- **伴随数组（Companion arrays）**：由于数组默认值为 0，单看 `X[i]=0` 无法区分真实输入 0 与越界空白，因此额外配备 `X_nonblank[i]`（输入区为 1，其余为 0）与 `Y_nonblank[i]`（输出读到首个 0 停止）。
- 主体为有限行 `target = NAND(left, right)`，末行为控制指令 `MODANDJUMP(a, b)`：

| $`a,b`$ | 索引变化 | 后续动作 | 对应 TM 动作 |
| :---: | --- | --- | :---: |
| `0, 0` | — | 停机 | $`H`$ |
| `0, 1` | $`i\leftarrow\max(i-1,0)`$ | 回到第 1 行 | $`L`$ |
| `1, 0` | $`i`$ 不变 | 回到第 1 行 | $`S`$ |
| `1, 1` | $`i\leftarrow i+1`$ | 回到第 1 行 | $`R`$ |

### 2.2 课堂例题 `INC`（最低位在前的二进制加一）

按 $`\mathrm{val}(x)=\sum_{j=0}^{n-1}x_j2^j`$，六行程序输出 $`n+1`$ 位（保留最高位进位）：

```text
carry = IF(started, carry, one(started))
started = one(started)
Y[i] = XOR(X[i], carry)
carry = AND(X[i], carry)
Y_nonblank[i] = one(started)
MODANDJUMP(X_nonblank[i], X_nonblank[i])
```

- **逐位不变式**（令 $`c_0=1`$）：处理位置 $`i`$ 前满足 $`1+\sum_{j=0}^{i-1}x_j2^j=\sum_{j=0}^{i-1}y_j2^j+c_i2^i`$。
- **关键细节**：先算 `Y[i]` 再更新 `carry`（顺序不可颠倒）；当 `i=n` 时进入额外一轮读取默认值 `X[n]=0, X_nonblank[n]=0`，写出最高位进位 $`Y[n]=c_n`$ 后停机，总计 $`n+1`$ 轮。

### 2.3 TM $`\Longleftrightarrow`$ NAND-TM 双向模拟与高级语言控制

1. **TM $`\Longrightarrow`$ NAND-TM**：
   - 设 $`\lvert K\rvert=k,\ \lvert\Sigma\rvert=r`$，用 $`\ell=\lceil\log_2 k\rceil`$ 个标量编状态、$`b=\lceil\log_2 r\rceil`$ 条数组编带符号（把空白 $`\sqcup`$ 编为全零，自动与默认 0 对齐）。
   - 固定机器的转移表成为固定大小的有限布尔函数 $`\widehat\delta:\{0,1\}^{\ell+b}\to\{0,1\}^{\ell+b+2}`$，由模块二结论可展开为固定 NAND 电路。
   - 另补一位延迟复制解决输入偏移（TM 从第 1 格起、NAND-TM 从第 0 格起），并设 `Atzero` 数组识别 0 格，停机后将模拟带整理至 `Y` / `Y_nonblank`。
2. **NAND-TM $`\Longrightarrow`$ TM**：
   - 设程序有 $`k`$ 个标量、$`t`$ 条数组（含输入输出及伴随数组）：将 $`2^k`$ 种标量组合编进 TM 状态，同一索引处 $`2^t`$ 种数组取值打包成一个带符号；一轮主体只访问当前索引的 $`k+t`$ 位，是有限函数 $`G_P:\{0,1\}^{k+t}\to\{0,1\}^{k+t+2}`$，直接写入 TM 转移表。
   - 数组索引 $`j`$ 放于带第 $`j+1`$ 格，触及第 0 格左标记时无条件右弹一格回第 1 格（不执行主体）。
3. **高级程序功能的可模拟性**：
   - **分支与 `goto`**：用 $`\lceil\log_2 r\rceil`$ 个标量存程序计数器 `pc`，每轮先快照 `old_pc` 再统一更新 `next_pc`（防同轮连锁触发）；
   - **任意整数与随机访问 `A[j]`**：整数存为可变长二进制数组，访问 `A[j]` 改为从起点逐格扫描计数（保持可计算性等价，但不保留 $`O(1)`$ 时间）；
   - **无限二维数组**：不能用固定列宽展开，改用 Cantor 对角配对函数

```math
\pi(u,v)=\frac{(u+v)(u+v+1)}{2}+v,\qquad u,v\ge0.
```

> **丘奇–图灵论题（Church–Turing Thesis）边界**：TM、NAND-TM、理想化 Python 等形式模型之间的等价是**可证定理**；而“一切直观有效的机械算法都等价于图灵机”是**论题**，不属于定理本身。

---

## 3. 图灵机有限编码与通用图灵机（`w11.pptx`）

### 3.1 把转移表编成前缀无歧义二进制串

将 $`M=(K,\Sigma,s,\delta)`$ 重新编号为 $`K=\{0,\ldots,k-1\}`$（初态 0）、$`\Sigma=\{\sigma_0,\ldots,\sigma_{\ell-1}\}`$（固定 $`\sigma_0=0,\ \sigma_1=1,\ \sigma_2=\sqcup,\ \sigma_3=\triangleright`$），动作 $`L,R,S,H`$ 编为 `0,1,2,3`。按 $`(q,a)`$ 字典序排列全部 $`k\ell`$ 条规则，共需 $`2+3k\ell`$ 个非负整数（头部 $`k,\ell`$ 加每个输出三元组 $`(q',b,d)`$）。每个整数用自定界编码 $`E(t)=1^{\lvert\mathrm{bin}(t)\rvert}0\,\mathrm{bin}(t)`$ 拼接即得有限二进制描述 $`\langle M\rangle`$。

- **判断字符串是否为合法机器编码 $`\mathrm{Valid}(m)`$ 是可判定的**（只需做有限语法检查）。
- 两个输入串可无歧义配对为 $`\langle a,b\rangle=1^{\lvert a\rvert}0ab`$。

### 3.2 通用图灵机定理（Universal Turing Machine）

**定理**：存在一台**固定**的图灵机 $`U`$，对所有机器 $`M`$ 与所有输入 $`x`$ 满足（含不停机情形）：

```math
U(\langle M\rangle,x)=M(x).
```

- **构造思路**：$`U`$ 解码 $`\langle M\rangle`$ 的转移表到工作区，维护当前模拟状态 $`q`$、头位置 $`i`$ 与已访问有限带区间，每步查表更新并按 $`L/R/S/H`$ 执行；对非法编码直接返回空串。由模拟步数归纳即得配置逐步一致。
- **为什么 $`U`$ 不能顺便判定停机？** 当 $`M(x)\uparrow`$ 时，$`U(\langle M\rangle,x)`$ 忠实地一起永远循环；而停机判定器必须自己停机并明确回答 0。
- **与通用电路 `EVAL` 的本质区别**：电路 `EVAL` 的规模与输入长度预先绑定；固定大小的 $`U`$ 可顺序读入并模拟比自身描述任意更长的机器。

---

## 4. 不可计算性：对角化与停机问题 `HALT`（`w11.pptx`）

### 4.1 存在性证明与显式对角函数 $`F^*`$

1. **可数性论证**：所有 TM 描述均为有限串故可数，而全体布尔总函数 $`\{0,1\}^*\to\{0,1\}`$ 对应 $`\mathcal P(\{0,1\}^*)`$ 不可数，故必存在不可计算函数。（注意：模块二“对每个固定长度 `n` 存在电路 $`C_n`$”是 $`\forall n\ \exists C_n`$，与“存在同一台 TM 覆盖全部长度”$`\exists M\ \forall x`$ 并不矛盾！）
2. **显式不可计算函数 $`F^*`$**：

```math
F^*(x)=\begin{cases}
0,&\mathrm{Valid}(x)\text{ 且 }M_x(x)=1,\\
1,&\text{其他情况（含输出非 }1\text{、不停机或非法编码）}.
\end{cases}
```

   - **反证**：若机器 $`D`$ 计算总函数 $`F^*`$，令 $`d=\langle D\rangle`$。因 $`D`$ 必停机且输出 0 或 1：若 $`D(d)=1`$ 则按定义 $`F^*(d)=0`$，矛盾；若 $`D(d)=0`$ 则按定义 $`F^*(d)=1`$，仍矛盾。
   - **避坑**：不能把定义草率写成 $`1-M_x(x)`$，因 $`M_x(x)`$ 可能不停机或输出多位串。

### 4.2 停机问题 `HALT` 不可计算

```math
\mathrm{HALT}(m,x)=\begin{cases}
1,&\mathrm{Valid}(m)\text{ 且 }M_m(x)\downarrow,\\
0,&\text{其他情况}.
\end{cases}
```

（注意：`HALT` 只问**是否停机**，与停机输出是 `0`、`1` 还是 $`\epsilon`$ 无关！）

- **证法一（借用 $`F^*`$ 与 $`U`$）**：若存在总算法 $`H`$ 计算 `HALT`，构造 `ComputeDiagonal(x)`：若非法编码或 $`H(x,x)=0`$ 直接返回 1；否则（已确保 $`M_x(x)\downarrow`$）安全调用 $`y=U(x,x)`$，若 $`y=1`$ 返回 0 否则返回 1。该总算法精确计算 $`F^*`$，矛盾。
- **证法二（直接对角反证）**：构造 $`D(z)`$：若 $`H(z,z)=1`$ 则死循环，否则返回 0。代入 $`z=\langle D\rangle`$ 立即得 $`D(\langle D\rangle)\downarrow\iff H(\langle D\rangle,\langle D\rangle)=0`$，矛盾。
- **限步停机与可识别性**：固定步数上限 $`t`$ 的 `TIMEDHALT(m, x, t)` 是**可判定的**（有限模拟 $`t`$ 步即可）；`HALT` 对应语言是**可识别的**，但由不可判定性推出其补语言 $`\overline{\mathrm{HALT}}`$ **不可识别**。

---

## 5. 可计算多一归约（$`\le_m`$）与经典不可计算问题（`w11.pptx`）

### 5.1 归约定义与方向

若存在**总可计算**变换函数 $`R:\{0,1\}^*\to\{0,1\}^*`$ 使 $`\forall x,\ F(x)=G(R(x))`$，则称 $`F`$ 可多一归约到 $`G`$，记作 $`F\le_m G`$。核心传递律：

```math
\boxed{F\le_m G\ \land\ F\text{ 不可计算}\quad\Longrightarrow\quad G\text{ 不可计算}.}
```

- **方向千万别写反**：要证新问题 $`G`$ 难，必须构造**「已知难问题 $`F`$ $`\le_m`$ 待证问题 $`G`$」**（即“若能解 $`G`$ 就能解 $`F`$”）。
- **证明三要素**：① 给出从源输入生成目标输入的代码变换 $`R`$；② 说明**生成代码的过程**必然有限步停机（**生成器不运行被生成的机器！**）；③ 验证源答案为 1 和 0（含非法源编码）时目标答案严格一致。

### 5.2 `HALTONZERO` 与 `ZEROFUNC` 的硬编码归约

- **$`\mathrm{HALTONZERO}(m)=1\iff\mathrm{Valid}(m)\land M_m(0)\downarrow`$**（输入是单字符 `'0'`，不是空串）。
- **$`\mathrm{ZEROFUNC}(m)=1\iff\mathrm{Valid}(m)\land\forall y\in\{0,1\}^*,\ M_m(y)=0`$**（要求**全部输入都停机**且输出 0）。

**统一硬编码归约模板**：给定 `HALT` 的源输入，先判定是否为合法二元组 $`\langle m,x\rangle`$ 且 $`\mathrm{Valid}(m)`$；若否，输出恒死循环机器 $`\langle\Omega\rangle`$；若是，将 $`M=M_m`$ 与 $`x`$ 硬编码构造新机器 $`N_{M,x}`$：

```text
N_{M,x}(y):
    ignore y
    simulate M on x
    when that simulation halts, return 0
```

- 若 $`M(x)\downarrow`$：对任意 $`y`$，$`N_{M,x}(y)`$ 必有限步停机并返回 0 $`\implies`$ `HALTONZERO` 和 `ZEROFUNC` 均答 1；
- 若 $`M(x)\uparrow`$：对任意 $`y`$，$`N_{M,x}(y)`$ 永远卡在模拟阶段 $`\implies`$ `HALTONZERO` 和 `ZEROFUNC` 均答 0。

由此同时证得 $`\mathrm{HALT}\le_m\mathrm{HALTONZERO}`$ 与 $`\mathrm{HALT}\le_m\mathrm{ZEROFUNC}`$，二者皆不可计算。

> **典型错法**：绝不能在 $`N_{M,x}`$ 里写 `if M(x) never halts: return 1`，那等于偷偷调用了还没造出来的停机判定器！正确写法是“先模拟，模拟结束才往下执行”。

---

## 6. Rice 定理（`w11.pptx` & `w12.pptx`）

### 6.1 语义性质与非平凡性

记 $`\varphi_M`$ 为机器 $`M`$ 计算的部分函数（包含哪些输入停机、输出什么以及哪些输入为 $`\bot`$）。固定关于机器编码的布尔性质 $`P`$（非法编码取 0）：
- **语义性质（Semantic）**：任意功能等价的两台机器必同答案，即 $`\varphi_M=\varphi_{M'}\implies P(\langle M\rangle)=P(\langle M'\rangle)`$（不依赖状态数、变量名、运行步数等语法/实现细节）。
- **非平凡（Non-trivial）**：存在合法机器 $`M_0,M_1`$ 使 $`P(\langle M_0\rangle)=0`$ 且 $`P(\langle M_1\rangle)=1`$。

### 6.2 定理陈述与完整证明（`w12.pptx` 第 12–79 页）

**Rice 定理**：任何固定的非平凡语义性质 $`P`$ 都是不可计算的。

**证明**：设 $`M_{\mathrm{loop}}`$ 为在所有输入上永远死循环的机器（即前文的 $`\Omega`$）。
1. **无损假设 $`P(\langle M_{\mathrm{loop}}\rangle)=0`$**：若 $`P(\langle M_{\mathrm{loop}}\rangle)=1`$，改考虑补性质 $`P'=1-P`$（仍非平凡且语义，且 $`P`$ 可计算当且仅当 $`P'`$ 可计算）。
2. 由非平凡性，必存在一台固定机器 $`M_{\mathrm{yes}}`$ 满足 $`P(\langle M_{\mathrm{yes}}\rangle)=1`$。
3. **从 `HALT` 归约到 $`P`$**：给定合法输入 $`(M,x)`$（非法编码直接答 0），构造机器 $`N_{M,x}`$：

```text
N_{M,x}(y):
    1. run M on x
    2. run M_yes on y (and return its output)
```

4. **分情况核对功能等价性**：
   - 若 $`M(x)\downarrow`$：第一步有限步结束，第二步对每个 $`y`$ 忠实模拟 $`M_{\mathrm{yes}}(y)`$（含 $`M_{\mathrm{yes}}(y)\uparrow`$ 的情形），故 $`\varphi_{N_{M,x}}=\varphi_{M_{\mathrm{yes}}}`$。由语义性得 $`P(\langle N_{M,x}\rangle)=P(\langle M_{\mathrm{yes}}\rangle)=1`$。
   - 若 $`M(x)\uparrow`$：对每个 $`y`$ 都永远卡在第一步，故 $`\varphi_{N_{M,x}}=\varphi_{M_{\mathrm{loop}}}`$。由语义性得 $`P(\langle N_{M,x}\rangle)=P(\langle M_{\mathrm{loop}}\rangle)=0`$。
5. 因此 $`\mathrm{HALT}(\langle M\rangle,x)=P(\langle N_{M,x}\rangle)`$。若 $`P`$ 可计算则 `HALT` 可计算，矛盾！

### 6.3 Rice 定理的适用边界

| 性质 | 是否语义性质？ | 能否直接套 Rice？ | 是否可计算？ |
| --- | :---: | :---: | :---: |
| 在 `0` 上停机 / 恒零 / 全输入停机 / 至少某输入输出 1 | 是 | 能（均非平凡） | 不可计算 |
| 状态数 $`\le10`$ / 代码含 `while` / 在 `0` 上 10 步内停机 | 否 | 不能 | 可计算（直接检查/有限模拟） |
| 极小图灵机 `MINI(M)`（第 7.3 节） | **否** | **不能** | **仍不可计算**（需用递归定理证） |

> 牢记：Rice 定理是**充分条件**；“不是语义性质”**绝不能反推出“可计算”**！

---

## 7. 自打印程序（Quine）与 Kleene 递归定理（`w12.pptx`）

### 7.1 为什么朴素自打印会陷入无限套娃？

如果写 `def f(): print("def f():")`，为了把第二行也打印出来就必须再加 `print("print('def f():')")`，代码越写越长永远封不了口。破解之道是**把程序分成“数据”和“代码”两半互相打印**。

### 7.2 辅助函数 $`q(w)`$ 与自打印图灵机（Quine）

首先定义一个总可计算函数 $`q:\{0,1\}^*\to\{0,1\}^*`$：给定任意字符串 $`w`$，$`q(w)=\langle M_w\rangle`$，其中 $`M_w`$ 是这样一台简单机器——**忽略输入，清空带并把常数串 $`w`$ 写到带上然后停机**。

现在构造两段顺序拼接的机器 **`M : A -> B`**：
- **`B`**（先写好 `B` 的代码）：收到带上内容 `w` 时：
  1. 计算 `q(w)`；
  2. 把 `q(w)` 写到带上并与 `w` 交换位置（带内容变化：$`w\longrightarrow w\cdot q(w)\longrightarrow q(w)\cdot w`$）。
- **`A`**（定义 `A` 为 $`M_{\langle B\rangle}`$）：忽略输入，清空带，把常数串 $`\langle B\rangle`$ 写到带上，然后把控制权交给 `B`。

**验证运行结果**：
1. 先运行 `A`：带上得到 $`\langle B\rangle`$；
2. 再运行 `B`（此时输入 $`w=\langle B\rangle`$）：因为 `A` 就是 $`M_{\langle B\rangle}`$，所以 $`q(\langle B\rangle)=\langle A\rangle`$！`B` 把它写到带上并交换顺序，最终带上恰好留下

```math
q(\langle B\rangle)\cdot\langle B\rangle=\langle A\rangle\langle B\rangle=\langle M\rangle.
```

这台机器不依赖任何外部输入，直接打印出了**自己完整的编码**！

### 7.3 Kleene 递归定理（Recursion Theorem）

**定理（`w12.pptx` 第 142–171 页）**：对任意接收两段输入 $`(\langle M\rangle, x)`$ 的图灵机 $`T`$，都存在一台图灵机 $`R`$，使得对所有输入 $`x\in\Sigma^*`$ 满足：

```math
\boxed{R(x)=T(\langle R\rangle,x).}
```

**直观含义**：写图灵机程序时，你可以完全合法地把**“获取自身完整描述 $`\langle R\rangle`$”**当作第一条内置语句来用！

**构造证明（`R : A -> B -> T`）**：与 Quine 仅多了一步保留输入 `x` 并交棒给 `T`：
1. 先固定 `T`，再写出 `B`（收到 `x` 和 `w` 时，计算 $`q(w)`$ 并把带重排为 `q(w) w x`，再交棒给 `T`）；
2. 令 `A` 为在输入 `x` 后追加常数串 $`\langle B\rangle\langle T\rangle`$ 的机器（即 $`q(\langle B\rangle\langle T\rangle)=\langle A\rangle`$）。
3. 运行 `R` 在输入 `x` 上时，带的变化为：

```math
x \xrightarrow{\text{run }A} x\,\langle B\rangle\langle T\rangle
  \xrightarrow{\text{run }B} \underbrace{\langle A\rangle\langle B\rangle\langle T\rangle}_{\langle R\rangle}\,x
  \xrightarrow{\text{run }T} T(\langle R\rangle,x).
```

### 7.4 递归定理的两大经典应用（`w12.pptx` 第 176–202 页）

#### 应用一：6 行秒证 `HALT` 不可计算
假设 `HALT` 可计算。由递归定理，直接构造机器 $`M`$：

```text
M(x):
    1. obtain <M>
    2. compute HALT(<M>, x)
    3. if HALT(<M>, x) == 1:
           loop forever
    4. else:
           halt
```

于是对任意 $`x`$，$`M`$ 在 $`x`$ 上停机 $`\Longleftrightarrow \mathrm{HALT}(\langle M\rangle,x)=0`$，直接矛盾！

#### 应用二：极小图灵机判定 `MINI` 不可计算
定义一台图灵机 $`M`$ 是**极小的（minimal）**，若对所有与 $`M`$ 功能等价的机器 $`M'`$ 都有 $`\lvert\langle M'\rangle\rvert\ge\lvert\langle M\rangle\rvert`$。定义：

```math
\mathrm{MINI}(s)=\begin{cases}
1,&s\text{ 编码一台极小图灵机},\\
0,&\text{其他情况}.
\end{cases}
```

> 为什么不能用 Rice 定理证 `MINI` 不可计算？因为“长度最短”依赖编码本身，两台功能相同的机器可以一台极小、一台加了冗余状态而不极小，所以 `MINI` **不是语义性质**！

**用递归定理反证 `MINI` 不可计算**：假设 `MINI` 可计算。由递归定理构造机器 $`M`$：

```text
M(x):
    1. obtain <M>
    2. for s in {0, 1}* in increasing order of length:
    3.     if MINI(s) == 1 and |s| > |<M>|:
    4.         run s on x
    5.         return s(x)
```

- **循环必会找到目标 $`s`$**：可计算函数有无穷多个（例如对每个 $`k\in\mathbb N`$ 输出常串 $`0^k`$ 的函数），每个不同函数至少对应一台最短编码的极小机器，而长度 $`\le\lvert\langle M\rangle\rvert`$ 的二进制串只有有限个，因此必存在满足 $`\mathrm{MINI}(s)=1`$ 且 $`\lvert s\rvert\gt \lvert\langle M\rangle\rvert`$ 的编码！
- **得出矛盾**：令 $`S`$ 为该循环找到的**第一个**满足条件的极小机器（它的选择只依赖固定串 $`\langle M\rangle`$，与输入 $`x`$ 无关）。于是对所有 $`x`$ 均有 $`M(x)=S(x)`$，即 $`M`$ 与 $`S`$ 功能等价——但 $`\lvert\langle M\rangle\rvert\lt \lvert\langle S\rangle\rvert`$，与 $`S`$ 是极小机器直接矛盾！故 `MINI` 不可计算。

---

## 8. 哥德尔不完备定理（计算视角）与量化整数命题（`w12.pptx`）

### 8.1 形式证明系统的三个条件（`w12.pptx` 第 209–232 页）

设 $`\mathcal T\subseteq\{0,1\}^*`$ 是某个领域中**所有真命题**的集合（例如某类数学真命题）。一个针对 $`\mathcal T`$ 的**形式证明系统**是一台作为验证器的图灵机 $`V(x,t)`$（输入命题 $`x`$ 和候选证明串 $`t`$），满足：

1. **有效性（Effectiveness）**：对所有 $`x,t\in\{0,1\}^*`$，$`V(x,t)`$ 总是有限步停机并输出 0 或 1（验证证明是否合法是机械可判定的）。
2. **可靠性（Soundness）**：$`\forall x\notin\mathcal T,\ \forall t\in\{0,1\}^*,\ V(x,t)=0`$（假命题绝不可能有合法证明）。
3. **完备性（Completeness）**：$`\forall x\in\mathcal T,\ \exists t\in\{0,1\}^*,\ V(x,t)=1`$（每个真命题都至少存在一份有限长度的合法证明）。

### 8.2 计算版哥德尔不完备定理（`w12.pptx` 第 244–256 页）

**定理 1**：令 $`\mathcal T`$ 为所有形如 **“图灵机 $`M`$ 在输入 `0` 上不停机”** 的**真命题**集合。则 $`\mathcal T`$ **不存在任何有效、可靠且完备的证明系统**。

**证明（并行交错模拟 / Dovetailing）**：反设存在完备的证明系统 $`V`$。我们来构造判定 `HALTONZERO(M)` 的总算法：给定 $`M`$，令 $`x=`$ `“M does not halt on 0”`，**同时并行运行以下两条线程**（交替各执行 1 步）：
- **线程 1**：在输入 `0` 上模拟运行 $`M`$；一旦 $`M(0)`$ 停机，立刻停机并**返回 1**。
- **线程 2**：按长度递增枚举所有候选证明串 $`t\in\{0,1\}^*`$，依次运行 $`V(x,t)`$（由有效性，每次调用必停机）；一旦发现 $`V(x,t)=1`$，立刻停机并**返回 0**。

检验正确性与停机性：
- 若 $`M(0)\downarrow`$：线程 1 必在有限步内返回 1；此时 $`x\notin\mathcal T`$，由**可靠性**线程 2 永远找不到 $`V(x,t)=1`$，不会误返回 0。
- 若 $`M(0)\uparrow`$：线程 1 永不返回；此时 $`x\in\mathcal T`$，由**完备性**必存在某个有限串 $`t^*`$ 使 $`V(x,t^*)=1`$，故线程 2 必在有限步内枚举到 $`t^*`$ 并返回 0。

于是该总算法在所有输入上停机并精确计算 `HALTONZERO`，与第 5 节矛盾！

### 8.3 推广到经典数学：量化整数命题（`w12.pptx` 第 265–294 页）

日常数学命题可以用**量化整数命题（Quantified Integer Statements）**表述：由整数变量、$`+,-,\times`$、大小比较、逻辑联结词 $`\land,\lor,\neg`$ 以及量词 $`\forall,\exists`$ 构成。课堂示例：
- **费马大定理**：$`\neg\exists a\exists b\exists c\exists n\;(a\gt 0)\land(b\gt 0)\land(c\gt 0)\land(n\gt 2)\land(a^n+b^n=c^n)`$（幂运算可编码为加乘关系）；
- **素数无穷多**：$`\forall n\exists p\forall x\forall y\;(p\gt n)\land((x\gt 1\land y\gt 1)\to xy\ne p)`$。

定义真值判定问题 $`\mathrm{EVAL}(\Phi)=1\iff\Phi\text{ 为真}`$。由于图灵机在输入 `0` 上有限步停机的整段配置历史可以编码为有限整数序列并用加乘与量词刻画，存在归约：

```math
\mathrm{HALTONZERO}\le_m\mathrm{EVAL}.
```

由此立得两个震动数学基础的推论：
1. **算术真值不可判定**：不存在通用算法 `EVAL` 能判定任意量化整数命题的真假。
2. **哥德尔不完备定理（算术版）**：设 $`\mathcal T_{\mathrm{arith}}`$ 为**全体真的量化整数命题**集合，则 $`\mathcal T_{\mathrm{arith}}`$ **不存在完备（且有效、可靠）的形式证明系统**！
   - 证明思路与定理 1 完全一致：若存在完备系统 $`V`$，对任意 $`M`$ 构造等价于“$`M`$ 在 `0` 上不停机”的量化整数命题 $`\Phi_M`$，再并行模拟 $`M(0)`$ 与枚举 $`V(\Phi_M,t)`$，立即推出 `HALTONZERO` 可计算，矛盾！
   - **深刻意义**：任何机械可验证且不撒谎（有效且可靠）的算术公理体系，都**必然存在既为真、又在该体系内永远无法证明的命题**。

---

## 9. 易错点速查、课件索引与配套习题

### 9.1 全模块高频易错点

| 易混淆点 | 准确结论 |
| --- | --- |
| TM 初始头位置 vs NAND-TM 初始索引 | TM 从第 1 格起（第 0 格为 $`\triangleright`$）；NAND-TM 从 `i=0` 起 |
| $`H`$ 动作是否执行写入 | 会先写入新符号再停机；$`S`$ 是原地继续而非停机 |
| $`U`$ 能模拟所有程序，所以能判停机 | 被模拟机器不停机时 $`U`$ 也一起不停机 |
| 归约方向搞反 | 证 $`G`$ 不可计算须证「已知难问题 $`\le_m G`$」，不是「$`G\le_m`$ 难问题」 |
| 归约过程能否运行目标机器 | 归约函数只做有限步**代码生成**，绝不能在归约时模拟 $`M(x)`$ |
| Rice 定理能否推出 `MINI` 不可计算 | 不能！`MINI` 依赖描述长度，不是语义性质；须用递归定理证 |
| 哥德尔证明为何要“并行”两线程 | 若先跑完线程 1 再跑线程 2，一旦 $`M(0)\uparrow`$ 就会永远卡死在线程 1 |

### 9.2 课件对应索引

| 课件文件 | 核心主题 | 对应本篇位置 |
| --- | --- | --- |
| `w10.pptx`（277 页） | 图灵机定义、NAND-TM、INC、TM $`\leftrightarrow`$ NAND-TM 双向模拟、高级控制结构 | 第 1、2 节 |
| `w11.pptx`（281 页） | 丘奇–图灵论题、机器编码、通用图灵机、对角化、HALT、归约、HALTONZERO/ZEROFUNC、Rice 陈述 | 第 3、4、5、6 节 |
| `w12.pptx`（297 页） | Rice 完整证明（12–79）、Quine 与递归定理（80–175）、`HALT`/`MINI` 应用（176–205）、哥德尔不完备定理与量化整数命题（206–294） | 第 6、7、8 节 |

### 9.3 配套原笔记与课后习题

- 原周笔记：[Week 10 整理笔记](../../理论计算机科学导引_Week10_整理笔记.md) · [Week 11 整理笔记](../../理论计算机科学导引_Week11_整理笔记.md)（含全部教材第 7、8、9 章原始习题链接与自测题）。
- 延伸练习：
  - 结合 `w12.pptx` 练习用递归定理构造“输出自身编码两遍的机器”以及用并列交错法证明“$`L`$ 与 $`\overline L`$ 均可识别 $`\implies L`$ 可判定”。
  - 区分哪些问题适合用 Rice 定理（语义性质），哪些问题必须用递归定理或直接归约（如 `MINI`、步数/状态数相关性质）。

[返回模块总览](./README.md) · [上一模块：模块四 上下文无关语言与下推自动机（Week 8–9）](./04-context-free-languages-and-pda.md) · [下一模块：模块六 时间复杂度、NP 与多项式时间归约（Week 13–14）](./06-time-complexity-np-and-reductions.md) · [返回仓库目录](../../README.md)
