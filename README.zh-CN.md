# ScopePack — 项目说明与操作指南（中文）

[English](./README.en-US.md) · [仓库首页](./README.md) · [GitHub 发布指南](./docs/GITHUB_SETUP.zh-CN.md)

---

## 1. 项目是什么？

**ScopePack** 是面向**网站项目交付**的桌面端工具（Electron + React + SQLite），解决的核心问题不是「有没有交付」，而是**「交付是否与合同范围一致、能否自证」**。

### 一句话

把合同范围清单结构化，并绑定本地交付证据，一键生成中英双语交付文档与范围对照表，导出标准化交付包并留痕。

### 适合谁用？

- 自由职业者、小型工作室，承接网站/后台类项目
- 需要向客户交付：源码、部署说明、验收清单、账号交接、范围对照表
- 希望交付物**结构统一、中英双语一致、争议时可追溯**

### V0.1 能做什么？

| 能力 | 说明 |
| --- | --- |
| 项目管理 | 新建/打开/归档项目，记录客户、上线地址、供应商信息等 |
| 范围清单 | 手动维护范围条目，或通过 `scope.csv` 导入/导出 |
| 映射工作台 | 为每条范围绑定本地文件/目录作为「证据」，设置用途（源码/部署/文档/证明等） |
| Preflight | 导出前检查：例如「已交付」条目必须有证据（规则 R1） |
| 导出交付包 | 标准四目录结构 + 8 份 Mustache 生成的中英 Markdown + 清单与交付记录 |
| 历史留痕 | 查看历次导出记录，便于争议时自证 |

### V0.1 刻意不做

- 不集成 GitHub / Notion / Jira（零登录、零第三方绑定）
- 不解析合同 PDF/Word（范围靠 CSV 或手动录入）
- 不自动上传、不自动 push（仅本地选目录导出）

---

## 2. 仓库目录说明

| 路径 | 内容 |
| --- | --- |
| `01-product/` | 产品 One-pager、PRD、原型页面规格、交付包模板与 `scope.csv` 示例 |
| `02-development/scopepack/` | 可运行的桌面应用源码 |
| `02-development/scopepack/templates/` | 导出时渲染用的 Mustache 文档模板 |
| `docs/` | GitHub 仓库创建、推送、展示相关说明 |

应用数据（项目库、SQLite）保存在本机用户目录，**不会**随仓库提交到 Git。

---

## 3. 安装与运行

### 环境要求

- **Node.js** 18 或更高版本
- **npm**（随 Node 安装）
- 操作系统：开发可在 Windows / macOS；安装包分别用 `dist:win` / `dist:mac` 构建

### 从源码运行（开发模式）

```bash
cd 02-development/scopepack
npm install
npm run dev
```

启动后会打开 ScopePack 窗口；Renderer 支持热更新。修改 **Main 进程或 Preload** 后需完全退出应用再重新 `npm run dev`。

### 类型检查与生产预览

```bash
npm run typecheck
npm run build
npm run preview    # 加载构建产物，接近安装包行为
```

### 打包安装程序

```bash
npm run dist:win   # Windows：生成 NSIS 安装包（在 dist/ 下）
npm run dist:mac   # macOS：生成 DMG
```

若安装包出现白屏，可在启动前设置环境变量 `SCOPEPACK_DEVTOOLS=1` 打开开发者工具排查。

更细的架构、IPC 频道说明见 [DEV_GUIDE.md](./02-development/scopepack/DEV_GUIDE.md)。

---

## 4. 用户操作指南（端到端流程）

以下是从零到导出交付包的推荐步骤。

### 步骤 1：启动并新建项目

1. 打开 ScopePack，在**启动页**查看最近项目。
2. 点击**新建项目**，按向导填写：
   - **客户名、项目名**（必填）
   - **上线地址、预发地址**（可选，会写入交付文档）
   - **供应商名称/邮箱、环境要求、部署步骤**（可选，用于 README 等模板变量）
3. 创建成功后进入**范围清单**页。

### 步骤 2：维护范围条目

两种方式任选或组合：

**方式 A — 手动添加**

- 在范围清单页新增条目，填写：
  - `id`（如 `F-001`）
  - `title`（功能点标题）
  - `contract_ref`（合同条款引用，多条可用 `;` 分隔）
  - `acceptance`（验收标准，多条可用 `;` 分隔）
  - `status`：`not_started` / `in_progress` / `delivered` 等

**方式 B — CSV 导入**

1. 参考 `01-product/04_Templates/scope.csv` 准备文件（表头 + 至少一行数据）。
2. 在应用内选择 CSV，预览解析结果后确认导入。

可将范围清单再导出为 CSV，便于备份或与合同方对齐。

### 步骤 3：在映射工作台绑定证据

1. 进入**映射工作台**（三栏布局）。
2. 左侧选中一条范围条目。
3. 中间栏为条目添加**证据**：
   - 选择本地**文件**或**目录**（不会移动或删除原文件）
   - 设置用途：`source` / `deploy_script` / `docs` / `proof` / `other`
4. 将状态改为 `delivered` 前，该条目需至少绑定 **1 条证据**（系统规则 R1，否则无法标记为已交付）。

### 步骤 4：导出前 Preflight

1. 打开**导出**弹窗。
2. 运行 **Preflight**，查看 R1/R2/R3 等规则结果。
3. 按提示补全缺失的合同引用、验收标准或证据后再导出。

### 步骤 5：配置并导出交付包

1. 在导出弹窗中选择：
   - 证据源根目录（如何把本地路径映射进包内）
   - 导出目标文件夹
   - 版本号等选项
2. 确认后执行导出；完成后可在**历史与留痕**页查看记录并打开导出目录。

### 步骤 6：交给客户

导出根目录建议命名：`{项目名}_{版本}_{日期}`。包内固定四层结构：

```
01_Source/     # 源码
02_Deploy/     # 部署脚本与说明
03_Docs/       # 中英 README、验收、范围对照表、账号交接等
04_Proof/      # 截图、构建产物等证明类材料
```

`03_Docs/` 下会自动生成例如 `README.zh-CN.md`、`SCOPE_TABLE.en-US.md` 等文档，内容来自项目字段与范围/证据数据。详细规范见 `01-product/02_PRD/Delivery_Package_Spec_V0.1.zh-CN.md`。

### 典型场景

| 场景 | 做法 |
| --- | --- |
| 交付前自检 | 绑定证据 → Preflight → 导出 |
| 客户质疑范围 | 打开历史 → 重新导出范围对照表或出示 `DELIVERY_RECORD.json` |
| 二次合作 | 导出包内附带 `scope.csv`，对方可复盘范围基线 |

---

## 5. scope.csv 格式

```csv
id,title,contract_ref,acceptance,status
F-001,首页改版,合同 3.1,客户可在生产环境访问首页,not_started
F-002,用户登录,合同 3.2,支持注册/登录/退出,in_progress
```

- 第一行为表头，字段名需与模板一致。
- 除表头外至少一行数据，否则导入会失败。

---

## 6. 产品与设计文档索引

| 文档 | 说明 |
| --- | --- |
| [ScopePack_OnePager.zh-CN.md](./01-product/01_Product_OnePager/ScopePack_OnePager.zh-CN.md) | 产品一页纸 |
| [PRD_V0.1.zh-CN.md](./01-product/02_PRD/PRD_V0.1.zh-CN.md) | 完整需求说明 |
| [Delivery_Package_Spec_V0.1.zh-CN.md](./01-product/02_PRD/Delivery_Package_Spec_V0.1.zh-CN.md) | 交付包目录规范 |

---

## 7. 发布到 GitHub

若需将本仓库推送到 GitHub 进行展示与版本管理，请阅读：[docs/GITHUB_SETUP.zh-CN.md](./docs/GITHUB_SETUP.zh-CN.md)。

---

## 8. 反馈与贡献

- 问题与功能建议：在 GitHub 仓库使用 **Issues**。
- 代码修改：Fork → 分支 → Pull Request；提交前请在 `02-development/scopepack` 下执行 `npm run typecheck`。
