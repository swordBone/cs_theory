# iPad 离线笔记与国内免梯子同步工具

这套脚本用于在保留 GitHub 原仓库格式（`` $`...`$ `` 与 `` ```math ``）不变的前提下，自动生成适合 **iPad 离线阅读与手写批注** 的两套产物，并同步到国内免梯子 Git 镜像（**Gitee** 或 **CNB**）：

1. **`obsidian/`（Obsidian 离线笔记库）**
   - 将全仓所有 Markdown 笔记的 GitHub 数学公式无损转换为通用 `$...$` 与 `$$...$$` 语法。
   - 保留所有仓内相对链接、表格、代码块与 Mermaid 图表。
   - 预置最小 `.obsidian/app.json` 与防冲突 `.gitignore`（忽略 `workspace*.json`，避免 iPad 拉取更新时冲突）。
2. **`pdf/`（适合 Apple Pencil 批注的 PDF）**
   - `pdf/理论计算机科学导引_全套笔记合集.pdf`：完整合集，带封面、可点击目录、PDF 侧边书签目录，并自动重写跨文件链接。
   - `pdf/单篇/`：按周与专题自然排序的单篇 PDF。
   - `pdf/习题解答_2_3_5章.pdf`：由 XeLaTeX 编译的双语习题解答（当 `.tex` 改动时自动重编，否则复用已发布版本以加速构建）。

---

## 一、GitHub 端一次性配置（支持 Gitee 或 CNB）

### 选项 A：使用 CNB（推荐，腾讯旗下 `cnb.cool`，国内极快、仓库空间大、默认 `main` 分支）
1. 登录 [cnb.cool](https://cnb.cool/)，新建一个仓库（例如 `cs_theory_ipad`，公开或私有均可；公开仓库在 iPad 上拉取/下载最省心）。
2. 在 CNB 个人设置 → **访问令牌（Access Token）** 中新建一个令牌，勾选 `repo-contents:rw`（读写仓库内容）权限并复制令牌。
3. 打开 GitHub 仓库 `swordBone/cs_theory` → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**，新增以下 3 个 Secret：
   - `MIRROR_REPO_URL`：`https://cnb.cool/<你的组织或用户名>/cs_theory_ipad.git`
   - `MIRROR_USERNAME`：`cnb`
   - `MIRROR_TOKEN`：刚才生成的 CNB 访问令牌

### 选项 B：使用 Gitee（码云 `gitee.com`）
1. 登录 [gitee.com](https://gitee.com/)，新建一个**空仓库**（例如 `cs_theory_ipad`，建议不要勾选初始化 README，这样默认可直接推送 `main` 分支；如果已初始化为 `master`，可在 GitHub Actions Variables 中新增 `MIRROR_BRANCH=master`）。
2. 在 Gitee 个人设置 → **私人令牌** 中新建令牌，勾选 `projects` 权限并复制。
3. 打开 GitHub 仓库 → **Settings** → **Secrets and variables** → **Actions**，新增 3 个 Secret：
   - `MIRROR_REPO_URL`：`https://gitee.com/<你的用户名>/cs_theory_ipad.git`
   - `MIRROR_USERNAME`：你的 Gitee 用户名（个人空间地址里的英文 ID）
   - `MIRROR_TOKEN`：刚才生成的 Gitee 私人令牌

配置完成后，之后每次向 GitHub `main` 分支推送笔记更新，GitHub Actions 会自动在 ~1 分钟内完成转换、PDF 渲染与国内镜像同步。你也可以在 GitHub Actions 页面手动点击 **Sync iPad Obsidian & PDF to China Mirror** → **Run workflow** 立即触发。

---

## 二、iPad 端免梯子使用方式

1. **看笔记（Obsidian 离线库）**：
   - 在 iPad 安装 **Working Copy**（免费版即可克隆与拉取公开仓库）和 **Obsidian**。
   - 用 Working Copy 克隆你的国内镜像仓库（Gitee / CNB 地址），然后在 Obsidian 中选择打开仓库里的 `obsidian` 文件夹（或直接在 Obsidian 中通过 **Git** 插件克隆该国内镜像仓库）。
   - 以后更新只需点一次 **Pull**，无需梯子即可离线查看全部 3,286+ 处公式、双向跳转与全文搜索。
2. **手写批注（PDF）**：
   - 直接在 iPad Safari 打开国内镜像仓库首页，点击 `pdf/理论计算机科学导引_全套笔记合集.pdf` 或 `pdf/单篇/` 中的任意一周 PDF，分享导入 **GoodNotes / Notability / 苹果图书 / MarginNote** 即可（也可直接在 Working Copy 同步下来的 `pdf/` 文件夹里打开）。

---

## 三、本地手动构建（Windows）

```powershell
.\scripts\ipad-sync\build_local.ps1
```

产物会输出到 `dist/mirror/`（包含 `README.md`、`obsidian/` 与 `pdf/`）。
