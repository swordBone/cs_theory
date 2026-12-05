# 模块二：有限计算与布尔电路（Week 2–3）

> 本篇融合 [Week 2 整理笔记](../../理论计算机科学导引_Week2_整理笔记.md) 与 [Week 3 整理笔记](../../理论计算机科学导引_Week3_整理笔记.md)，围绕固定输入长度的有限函数 $`f:\{0,1\}^n\to\{0,1\}^m`$ 展开完整闭环：**电路构造与渐近上界 $`O(m2^n/n)`$ → 程序编码与计数下界 $`\Omega(2^n/n)`$ → 规模层级定理 → 多项式规模通用求值器 `EVAL`**。全文 $`\log`$ 均以 2 为底。

## 知识主线

```mermaid
flowchart LR
    A[有限函数与布尔电路] --> B[NAND 完备性与语法糖]
    B --> C[LOOKUP 与 Lupanov 上界]
    C --> D[NAND-CIRC 三元组编码]
    D --> E[计数法指数下界与层级定理]
    D --> F[通用求值器 EVAL 构造]
```

## 1. 有限函数、布尔电路与 NAND 完备性

### 1.1 布尔电路与规模定义

有限布尔函数 $`f:\{0,1\}^n\to\{0,1\}^m`$ 的定义域仅有 $`2^n`$ 个输入，可由有限真值表完全刻画。

布尔电路 $`C`$ 是一个**有向无环图（DAG）**，包含：
- 输入节点 `X[0], ..., X[n-1]`（无入边，允许扇出）；
- 内部门节点（AND、OR 为二输入，NOT 为一输入，均允许扇出以**共享中间结果**）；
- 输出节点 `Y[0], ..., Y[m-1]`。

无环性保证可按拓扑顺序一次性求值。电路规模 $`\mathrm{size}(C)`$ 指**门的数量**（连线与扇出不计费）。禁止共享中间结果则退化为布尔公式（formula）。

### 1.2 NAND 的函数完备性与常量构造

定义 $`\mathrm{NAND}(a,b)=\neg(a\land b)`$（仅当 `a=b=1` 时输出 0）。用 NAND 可实现全部基本门，因此任意 `s` 门普通布尔电路可等价转为 $`O(s)`$ 门 NAND 电路：

| 目标门 / 常量 | NAND 实现 | 门数 |
| --- | --- | :---: |
| $`\mathrm{NOT}(a)`$ | $`\mathrm{NAND}(a,a)`$ | 1 |
| $`\mathrm{AND}(a,b)`$ | $`\mathrm{NAND}(\mathrm{NAND}(a,b),\mathrm{NAND}(a,b))`$ | 2 |
| $`\mathrm{OR}(a,b)`$ | $`\mathrm{NAND}(\mathrm{NAND}(a,a),\mathrm{NAND}(b,b))`$ | 3 |
| 常量 `1` 与 `0`（$`n\ge1`$） | `nx=NAND(x,x); one=NAND(x,nx); zero=NAND(one,one)` | 3（全局共享） |
| $`\mathrm{IF}(c,a,b)`$ | `nc=NAND(c,c); t1=NAND(c,a); t0=NAND(nc,b); out=NAND(t1,t0)` | 4 |

其中 $`\mathrm{XOR}(a,b)=\neg(a\land b)\land(a\lor b)`$ 用 4 个 NAND 门即可实现（见第 4.1 节例子）。

### 1.3 NAND-CIRC 程序与可展开语法糖

一个含 `s` 个门的 NAND 电路与一个含 `s` 行形如 `foo = NAND(bar, baz)` 的 **NAND-CIRC 程序**等价（若变量名复用，每次赋值视为新版本号，对应 DAG 拓扑序，不会形成环）。

以下写法均为**编译期可展开的语法糖**，不增加模型能力：
- **固定次数循环**：循环次数在构造电路时已知，直接展开为顺序 NAND 行（不是运行期 `while` 循环）；
- **自定义过程（如 `MAJ`）**：内联复制电路模板；
- **条件语句 `if/else`**：必须同时计算两条分支，再用 4 门 `IF(cond, a, b)` 选择——**未被选中的分支同样计入电路规模**。

### 1.4 有结构的自然函数：线性规模加法器 `ADD`

$`\mathrm{ADD}:\{0,1\}^{2n}\to\{0,1\}^{n+1}`$ 不必查真值表。设进位初值 $`c_0=0`$，第 `i` 位满足：

```math
p_i=x_i\oplus y_i,\qquad z_i=p_i\oplus c_i,\qquad c_{i+1}=(x_i\land y_i)\lor(p_i\land c_i).
```

逐位恒等式 $`x_i+y_i+c_i=z_i+2c_{i+1}`$ 乘以 $`2^i`$ 求和后中间进位相消，得总和正确。每级常数个 NAND 门，故 `n` 位加法器总规模 $`O(n)`$、串行进位深度 $`O(n)`$。

## 2. 查表函数 `LOOKUP` 与三重通用规模上界

### 2.1 `LOOKUP_k` 递归构造

$`\mathrm{LOOKUP}_k:\{0,1\}^{2^k+k}\to\{0,1\}`$ 从 $`2^k`$ 位数据表 `X[0..2^k-1]` 中按 `k` 位索引 `i[0..k-1]` 取出 `X[index]`：

- $`k=1`$：即一个二选一选择器 `IF(i[0], X[1], X[0])`，需 4 个 NAND 门。
- $`k\ge2`$：按最高位 `i[k-1]` 将表分成左右两半，分别调用两次 $`\mathrm{LOOKUP}_{k-1}`$，再用 1 个 `IF` 选择。

规模递推 $`S_1=4,\ S_k=4+2S_{k-1}`$，解得：

```math
S_k=4(2^k-1)=O(2^k),
```

而电路深度为 $`O(k)`$（**切勿把并行深度 $`O(k)`$ 误认为总门数规模**）。

### 2.2 任意有限函数的三重上界演进

| 构造方法 | 门数上界 | 核心改进来源 |
| --- | :---: | --- |
| 真值表 DNF | $`O(mn2^n)`$ | 逐行为输出为 1 的输入构造 $`O(n)`$ 合取项再取 OR |
| 常量表 + `LOOKUP_n` | $`O(m2^n)`$ | 把目标真值表 $`T_f`$ 接成常量，$`f(x)=\mathrm{LOOKUP}_n(T_f,x)`$ |
| 分块 + 共享小函数库（Lupanov 思路） | $`O(m2^n/n)`$ | 切分变量并复用重复出现的 `k` 输入小函数 |

### 2.3 $`O(m2^n/n)`$ 上界的完整证明

将输入拆为 $`(u,v)`$，其中 $`u\in\{0,1\}^{n-k}`$、$`v\in\{0,1\}^k`$。对每个 $`a\in\{0,1\}^{n-k}`$，定义限制函数 $`f_a(v)=f(a,v)`$。

1. **共享构造全部 `k` 输入小函数库**：不同 `k` 输入函数仅有 $`2^{2^k}`$ 个。设同时输出全部 `k` 输入函数需 $`T(k)`$ 个门：$`T(0)=O(1)`$（共享常量 `0,1`），每层按最后一位 $`z`$ 分解 $`h(y,z)=\mathrm{IF}(z,h_1(y),h_0(y))`$，有

```math
T(k)\le T(k-1)+4\cdot2^{2^k}\quad\Longrightarrow\quad T(k)=O(2^{2^k}).
```

2. **用前缀共享或 `LOOKUP` 按 `u` 选出 $`f_u(v)`$**：记 $`r=n-k`$。从 $`D_\epsilon=1`$ 逐层构造全部前缀指示器 $`D_{p0}=D_p\land\neg u_j,\ D_{p1}=D_p\land u_j`$，总门数 $`O(r+\sum_{j=1}^r 2^j)=O(2^{n-k})`$（或直接用 $`\mathrm{LOOKUP}_{n-k}(G(v),u)`$，同样 $`O(2^{n-k})`$）。每个输出坐标只需把对应连线接到共享函数库并汇总，多输出总规模为 $`O(2^{2^k}+m2^{n-k})`$。
3. **严格取整选 `k`**（对 $`n\ge4`$）：取

```math
k=\left\lfloor\log_2(n-\log_2 n)\right\rfloor
\quad\Longrightarrow\quad
\frac{n-\log_2 n}{2}\lt 2^k\le n-\log_2 n.
```

利用 $`\log_2 n\le n/2`$ 得

```math
2^{2^k}\le2^{n-\log_2 n}=\frac{2^n}{n},
\qquad
2^{n-k}=\frac{2^n}{2^k}\lt \frac{2^{n+1}}{n-\log_2 n}\le\frac{4\cdot2^n}{n}.
```

代入即得总规模 $`O(m2^n/n)`$（$`n=1,2,3`$ 用 DNF 吸收进常数）。

## 3. `SIZE` 复杂性类、程序编码与计数法下界

### 3.1 `SIZE` 是函数的集合

```math
\mathrm{SIZE}_{n,m}(s)=\left\{f:\{0,1\}^n\to\{0,1\}^m:\text{存在至多 }s\text{ 行 NAND-CIRC 程序计算 }f\right\},
```

单输出简记 $`\mathrm{SIZE}_n(s)=\mathrm{SIZE}_{n,1}(s)`$，最小规模 $`\mathrm{size}(f)=\min\{s:f\in\mathrm{SIZE}_{n,m}(s)\}`$。注意元素是**函数**不是程序：单个冗长程序不能说明函数本身难计算。

### 3.2 NAND-CIRC 程序的定长二进制编码

假设 $`n,m\ge1`$ 且 $`s\ge\max\{n,m,2\}`$，预留 `3s` 个变量槽 `0, ..., 3s-1`（`0..n-1` 为输入，`n..n+m-1` 为输出，其余为临时与填充槽；实际使用至多 `n+s+1 <= 3s` 个）。

- 每行 `V[i] = NAND(V[j], V[k])` 编码为有序三元组 $`(i,j,k)`$；
- 单个编号占 $`\ell=\lceil\log_2(3s)\rceil`$ 位，每行占 $`3\ell`$ 位；
- 若程序不足 `s` 行，用无害的 `scratch = NAND(X[0], X[0])` 补齐至恰好 `s` 行。

由此得到定长编码长度：

```math
L=3s\ell=3s\left\lceil\log_2(3s)\right\rceil=O(s\log_2 s).
```

> 若不假设 $`n,m\le s`$，需预留 `n+m+s` 个槽，编码长度为 $`L=3s\lceil\log_2(n+m+s)\rceil`$。此外并非所有长度为 `L` 的串都合法（可能越界、读未赋值变量或漏写输出）。

**例（XOR 编码，`n=2, m=1, s=4`）**：输入 `V[0],V[1]`，输出 `V[2]`，四行三元组 `(3,0,1), (4,0,3), (5,1,3), (2,4,5)`，因 $`3s=12`$ 得 $`\ell=4`$，总长 $`L=48`$ 位。

### 3.3 计数法证明存在指数规模难函数

1. **小程序能覆盖的函数上界**：对 $`s\ge4`$，有 $`3s\lceil\log_2(3s)\rceil\le10s\log_2 s`$，而每个合法编码至多计算一个函数，故

```math
\lvert\mathrm{SIZE}_{n,m}(s)\rvert\le2^{3s\lceil\log_2(3s)\rceil}\le2^{10s\log_2 s}.
```

2. **全体函数总数**：单输出为 $`2^{2^n}`$，多输出为 $`2^{m2^n}`$。
3. **代入阈值**：对充分大的 `n`，令 $`s_0=\lfloor 2^n/(10n)\rfloor`$，则 $`\log_2 s_0\lt n`$，于是

```math
10s_0\log_2 s_0\lt 10s_0n\le2^n
\quad\Longrightarrow\quad
\lvert\mathrm{SIZE}_n(s_0)\rvert\le2^{10s_0\log_2 s_0}\lt 2^{2^n}.
```

因此必存在难函数 $`f^*`$ 满足 $`\mathrm{size}(f^*)\gt \lfloor2^n/(10n)\rfloor`$。结合模块二第 2.3 节上界，最坏情况单输出电路规模精确为

```math
\max_{f:\{0,1\}^n\to\{0,1\}}\mathrm{size}(f)=\Theta(2^n/n).
```

> 进一步取 $`s=\lfloor2^n/(20n)\rfloor`$，可算出随机函数落入小电路类的比例不超过 $`2^{-2^{n-1}}\to0`$。但计数法是存在性证明，无法直接指出某个具体自然问题（如 SAT）需要指数电路。

## 4. 规模层级定理（Size Hierarchy Theorem）

**定理**：对充分大的 `n` 与任意满足 $`10n\lt s\lt 2^n/(10n)`$ 的整数 `s`，有严格包含：

```math
\mathrm{SIZE}_n(s)\subsetneq\mathrm{SIZE}_n(s+10n).
```

**完整证明（逐项改写真值表的离散介值论证）**：
1. 取上节难函数 $`f^*\notin\mathrm{SIZE}_n(s_0)`$（因 $`s\le s_0`$，故 $`f^*\notin\mathrm{SIZE}_n(s)`$）。记 $`N=2^n`$，枚举全部输入 $`x^{(0)},\ldots,x^{(N-1)}`$，令 $`a_i=f^*(x^{(i)})`$。
2. 构造长度 $`N+1`$ 的过渡函数序列 $`f_0,f_1,\ldots,f_N`$（注意终点是 $`f_{2^n}`$ 而非 $`f_n`$）：

```math
f_t(x^{(i)})=\begin{cases}
a_i,&i\lt t,\\
0,&i\ge t.
\end{cases}
```

显然 $`f_0\equiv0\in\mathrm{SIZE}_n(s)`$（3 门即可），而 $`f_N=f^*\notin\mathrm{SIZE}_n(s)`$。
3. **每步增门上界**：令 $`e_t(x)=\mathbf{1}[x=x^{(t)}]`$，则

```math
f_{t+1}(x)=\mathrm{IF}(e_t(x),a_t,f_t(x)).
```

相等判断 $`e_t`$ 至多需 `n` 个 NOT 与 `n-1` 个 AND（共 $`3n-2`$ 个 NAND），加上 4 门 IF 与 3 门常量，总增门至多 $`3n+5\le10n`$（对 $`n\ge1`$）。旧电路完全复用，故 $`\mathrm{size}(f_{t+1})\le\mathrm{size}(f_t)+10n`$。
4. **取首次越界点**：令 $`j=\min\{t:f_t\notin\mathrm{SIZE}_n(s)\}`$。由于 $`j\ge1`$，有 $`f_{j-1}\in\mathrm{SIZE}_n(s)`$，于是

```math
f_j\in\mathrm{SIZE}_n(s+10n)\setminus\mathrm{SIZE}_n(s).
```

> 无需证明 $`\mathrm{size}(f_t)`$ 单调递增；同时上界 $`s\lt 2^n/(10n)`$ 不可省略（达到通用上界后不再有新函数）。

## 5. 通用求值器 `EVAL`（多项式规模模拟）

### 5.1 定义

固定 $`s,n,m`$（满足 $`n,m\le s`$）与编码长度 $`L=3s\lceil\log_2(3s)\rceil`$，定义全函数

```math
\mathrm{EVAL}_{s,n,m}(p,x)=\begin{cases}
P(x),&p\text{ 是合法程序 }P\text{ 的编码},\\
0^m,&p\text{ 是无效编码}.
\end{cases}
```

**定理**：$`\mathrm{EVAL}_{s,n,m}`$ 可由规模为 $`O(s^2\log s)`$ 的 NAND 电路计算。

### 5.2 用变量表与 `GET` / `UPDATE` 模拟

令 $`\ell=\lceil\log_2(3s)\rceil`$，将变量表 `V` 补齐至长度 $`M=2^\ell\in[3s,6s)`$。外层固定循环 `s` 次（编译期展开），每步读取第 `t` 条三元组 `(i,j,k)`：

1. **动态读取 `GET(V, j)`**：因地址 `j,k` 来自运行时输入 `p`，无法接死导线，改用 $`\mathrm{LOOKUP}_\ell(V,j)`$，单次规模 $`O(M)=O(s)`$。
2. **执行门操作**：`c = NAND(a, b)`，规模 $`O(1)`$。
3. **动态写入 `UPDATE(V, i, c)`**：对每个固定位置 $`q\in\{0,\ldots,M-1\}`$ 构造地址相等判断 $`d_q=\mathbf{1}[i=q]`$（$`O(\ell)`$ 门）并用 `IF(d_q, c, V[q])` 生成新表 `NewV[q]`，总规模 $`O(M\ell)=O(s\log s)`$。
4. **无效编码检查**：并行维护长度为 `M` 的已赋值标志表 `D`（输入位初始为 1，其余为 0）与累计标志 `valid`。每步校验 `i,j,k < 3s`、$`i\ge n`$（不覆盖输入）、`D[j]=D[k]=1`（不读未定义变量），并更新 `D[i]=1`；结束后校验所有输出位 `D[n+r]=1`，最终输出 $`Y[r]=\mathrm{valid}\land V[n+r]`$。

### 5.3 正确性与规模汇总

- **归纳不变式**：模拟完前 `t` 步后，`V` 中所有已赋值变量与原程序 `P(x)` 执行前 `t` 步的结果完全一致（含同名覆盖：先读旧表再写新表）。
- **总规模**：

| 操作 | 次数 | 单次规模 | 合计 |
| --- | :---: | :---: | :---: |
| `GET`（读两个源变量） | `2s` | $`O(s)`$ | $`O(s^2)`$ |
| `NAND` 计算 | `s` | $`O(1)`$ | $`O(s)`$ |
| `UPDATE` 变量表 + 合法性标志表 `D` | `s` | $`O(s\log s)`$ | $`O(s^2\log s)`$ |
| 初始化与输出检查 | 1 | $`O(s)`$ | $`O(s)`$ |

总规模 $`O(s^2\log s)`$（三个因子分别对应：`s` 步模拟 × $`O(s)`$ 表槽 × 每槽 $`O(\log s)`$ 地址比较；若用第 2.3 节的前缀共享译码一次生成全部 $`d_q`$，还可进一步降至 $`O(s^2)`$）。

> 局限：这仍是一族固定参数 `(s,n,m)` 下的有限电路；如何用**同一台有限机器**处理任意长输入，将在模块三（有限自动机）与后续图灵机中解决。

## 6. 复习自查与配套习题

1. 对比 DNF（$`O(mn2^n)`$）、LOOKUP（$`O(m2^n)`$）、Lupanov 分块共享（$`O(m2^n/n)`$）各自的改进来源，并能手推 `k` 的取整不等式。
2. 为什么计数证明只给出 $`|\mathrm{SIZE}_n(s)|`$ 的上界而非等式？为何必须假设 $`s\ge\max\{n,m,2\}`$？
3. 层级定理中为何要构造 $`2^n+1`$ 个函数、每步为何只需至多 `10n` 个门？
4. `EVAL` 中 `GET`、`UPDATE` 为何不能按高级语言数组访问算作常数门？无效编码为何必须定义输出？

**配套习题与原笔记**：
- 原周笔记：[Week 2 整理笔记](../../理论计算机科学导引_Week2_整理笔记.md)、[Week 3 整理笔记](../../理论计算机科学导引_Week3_整理笔记.md)（含教材第 3、4、5 章全部习题链接）。
- 双语习题解答（含 3.9、3.14、5.1、5.2、5.3、5.4、5.9 完整证明）：[在线阅读最新版 PDF](https://swordbone.github.io/cs_theory/solutions.pdf)。

[返回模块总览](./README.md) · [上一模块：模块一 编码、前缀码与可数性（Week 1）](./01-encoding-and-countability.md) · [下一模块：模块三 正则语言与有限自动机（Week 4–7）](./03-regular-languages-and-automata.md)
