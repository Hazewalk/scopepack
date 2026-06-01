# ScopePack

**把合同范围清单结构化，绑定本地交付证据，一键生成中英双语交付文档，导出标准化交付包并留痕。**

| | |
| --- | --- |
| **中文说明** | [README.zh-CN.md](./README.zh-CN.md) — 项目介绍、功能说明、完整操作指南 |
| **English** | [README.en-US.md](./README.en-US.md) — Overview, features, and step-by-step user guide |
| **发布到 GitHub** | [docs/GITHUB_SETUP.zh-CN.md](./docs/GITHUB_SETUP.zh-CN.md) · [docs/GITHUB_SETUP.en-US.md](./docs/GITHUB_SETUP.en-US.md) |
| **开发者** | [02-development/scopepack/DEV_GUIDE.md](./02-development/scopepack/DEV_GUIDE.md) |

## What is ScopePack? / 这是什么？

ScopePack is a **local-first desktop app** (Electron) for freelance website delivery. It helps you align contract scope items with local files, run preflight checks, and export a **standardized bilingual delivery package** with an audit trail — without GitHub/Notion integrations or cloud login.

ScopePack 是一款**本地优先**的桌面应用，面向网站项目交付：将合同范围条目与本地证据绑定，导出前做 Preflight 检查，一键生成**中英双语**标准化交付包与留痕记录。V0.1 不依赖第三方平台登录。

## Screenshots / 界面预览

### 启动页 · Recent projects

最近项目列表：打开历史项目或新建交付项目。

![ScopePack 启动页 — 最近项目列表](./docs/images/a6a47177-78e6-4425-af82-6775114c3edc.png)

### 映射工作台 · Mapping workbench

范围条目、证据绑定与交付文档实时预览（中/英 README 等）。

![ScopePack 映射工作台 — 范围、证据与文档预览](./docs/images/696f8a75-8b25-4c3b-8214-18dfebfdc8fe.png)

## Quick start / 快速开始

```bash
cd 02-development/scopepack
npm install
npm run dev          # 开发模式
npm run dist:win     # Windows 安装包（需先 build）
```

系统要求：Node.js 18+，Windows 或 macOS（打包目标平台）。

## Repository layout / 仓库结构

```
ScopePack/
├── 01-product/          # 产品文档（PRD、原型规格、交付模板）
├── 02-development/
│   └── scopepack/       # Electron 桌面应用源码
├── docs/                # GitHub 发布与协作说明
├── README.zh-CN.md
└── README.en-US.md
```

## License

Source code is provided for portfolio and collaboration. Add a `LICENSE` file before public release if you choose an open-source license (e.g. MIT).
