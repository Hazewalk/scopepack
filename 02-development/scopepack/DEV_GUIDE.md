# ScopePack — 开发指南

## 项目结构总览

```
scopepack/
├── src/
│   ├── main/                    # ── 后端（Node.js + Electron Main 进程）──
│   │   ├── index.ts             #   应用入口：窗口创建 + IPC 注册 + DB 初始化
│   │   ├── db/
│   │   │   ├── index.ts         #   SQLite 连接单例与初始化
│   │   │   └── migrations.ts    #   Schema 迁移管理（版本号递增）
│   │   ├── ipc/                 #   IPC 频道处理器（每个资源一个文件）
│   │   │   ├── project.ts       #   project:list/get/create/update/archive/delete
│   │   │   ├── scope-item.ts    #   scope_item:list/get/create/update/delete（含R1规则）
│   │   │   ├── evidence.ts      #   evidence:list/add/remove/check
│   │   │   ├── import.ts        #   import:parse_csv / import:commit
│   │   │   ├── export.ts        #   export:choose_dir/file/folder / export:package
│   │   │   ├── preflight.ts     #   preflight:run（R1/R2/R3 规则）
│   │   │   ├── docs.ts          #   docs:generate（Mustache 预览）
│   │   │   └── history.ts       #   history:list/get/open_dir
│   │   └── services/            #   业务逻辑服务（IPC 层调用）
│   │       ├── document-generator.ts  # Mustache 渲染 → 8个 Markdown 文档
│   │       ├── exporter.ts            # 完整导出流程（10步）
│   │       ├── preflight-checker.ts   # 可复用的 Preflight 检查
│   │       └── hash-calculator.ts     # SHA-256 流式计算（可选）
│   │
│   ├── preload/                 # ── 桥接层（contextBridge 安全通道）──
│   │   ├── api-types.ts         #   所有跨进程共享的 TypeScript 类型
│   │   └── index.ts             #   exposeInMainWorld → window.scopepack.*
│   │
│   └── renderer/                # ── 前端（React + TypeScript + Tailwind）──
│       ├── index.html           #   SPA 入口 HTML（含 CSP 头）
│       └── src/
│           ├── main.tsx         #   React 挂载入口
│           ├── App.tsx          #   根组件 + 页面路由（基于 UIStore）
│           ├── pages/           #   7 个页面
│           │   ├── StartupPage.tsx         # 启动页：最近项目列表
│           │   ├── NewProjectWizard.tsx    # 新建项目向导（3步）
│           │   ├── ScopeItemsPage.tsx      # 范围清单（表格视图）
│           │   ├── MappingWorkbench.tsx    # 映射工作台（三栏布局）
│           │   └── HistoryPage.tsx         # 导出历史与留痕
│           ├── components/      #   可复用组件
│           │   ├── ExportModal.tsx         # 导出配置弹窗（含Preflight）
│           │   └── ToastContainer.tsx      # 右下角通知栈
│           ├── stores/          #   Zustand 状态管理（3个 Store）
│           │   ├── project-store.ts        # 项目列表 + 当前项目
│           │   ├── scope-store.ts          # 范围条目 + 证据 + Preflight
│           │   └── ui-store.ts             # 路由 + 模态框 + Toast
│           ├── types/
│           │   ├── index.ts                # 类型重导出 + UI专用类型 + 标签映射
│           │   └── window.d.ts             # window.scopepack 全局类型声明
│           ├── lib/
│           │   └── utils.ts               # cn() + formatDateTime + suggestNextVersion 等
│           └── styles/
│               └── global.css             # Tailwind 指令 + 全局基础样式
│
├── templates/                   # ── Mustache 文档模板（8个）──
│   ├── README.zh-CN.mustache
│   ├── README.en-US.mustache
│   ├── ACCEPTANCE.zh-CN.mustache
│   ├── ACCEPTANCE.en-US.mustache
│   ├── SCOPE_TABLE.zh-CN.mustache
│   ├── SCOPE_TABLE.en-US.mustache
│   ├── CREDENTIALS_HANDOFF.zh-CN.mustache
│   └── CREDENTIALS_HANDOFF.en-US.mustache
│
├── resources/                   # 应用图标（icon.ico / icon.icns / dmg-background.png）
├── scripts/generate-app-icons.mjs  # 重新生成图标：npm run icons:generate
├── electron.vite.config.ts      # electron-vite 三进程构建配置
├── electron-builder.yml         # 打包配置（Win NSIS + Mac DMG）
├── package.json                 # 依赖清单
├── tsconfig.json                # TS 项目引用聚合
├── tsconfig.node.json           # Main + Preload TS 配置（无 DOM）
├── tsconfig.web.json            # Renderer TS 配置（含 DOM）
├── tailwind.config.js           # Tailwind 配置（Indigo 主色 + 字体）
└── postcss.config.js            # PostCSS 插件配置
```

## 快速开始

```bash
# 1. 安装依赖
cd scopepack
npm install

# 2. 开发模式（HMR + DevTools）
npm run dev

# 3. 类型检查
npm run typecheck

# 4. 打包
npm run dist:win   # Windows .exe
npm run dist:mac   # macOS .dmg

# 5. 本地验证生产构建（不打包安装程序，最快复现白屏问题）
npm run build
npm run preview
```

## 调试（Electron 三进程）

| 场景 | 命令 / 操作 | 说明 |
| --- | --- | --- |
| 日常开发 | `npm run dev` | 自动打开 Renderer DevTools；Main 日志在启动终端 |
| 验证生产 UI | `npm run build && npm run preview` | 加载 `out/` 产物，行为接近安装包 |
| 安装包白屏 | 设置环境变量 `SCOPEPACK_DEVTOOLS=1` 后启动 exe | 会打开 Chromium DevTools，看 Console / Network |
| 主进程日志 | 从 cmd/PowerShell 启动 exe | `console.error`（如 `did-fail-load`）会出现在终端 |
| VS Code | F5 + Electron 调试配置 | 可对 Main / Preload 下断点（需在 `.vscode/launch.json` 配置） |

Renderer 常见问题：`window.scopepack` 为 `undefined` 表示 Preload 未加载或误用浏览器打开 Vite 地址；`did-fail-load` 多为 `index.html` 路径错误。Preload API 命名空间为 `exportPack` / `importCsv`（避免保留字 `export`/`import`）。

**修改 Preload / Main 后**：须**完全退出 Electron 再重新 `npm run dev`**（仅 Renderer 热更新不会重载 Preload）。

**CSV 导入**：在 Renderer 内选文件 + `import:parse_csv` / `import:commit`；`scope.csv` 除表头外须至少一行数据（见 `01-product/04_Templates/scope.csv` 示例）。

## 进程架构图

```
Renderer (React UI)
  └─ window.scopepack.xxx()    ← contextBridge
        │
   Preload (preload/index.ts)
        │  ipcRenderer.invoke(channel, ...args)
        │
   Main (main/index.ts)
     ├─ ipcMain.handle(channel, handler)
     ├─ SQLite (better-sqlite3)
     ├─ 文件系统操作 (fs / dialog)
     ├─ 文档生成 (mustache)
     └─ 导出压缩 (archiver)
```

## IPC 频道一览

| 频道                                              | 方向  | 描述              |
| ----------------------------------------------- | --- | --------------- |
| `project:list/get/create/update/archive/delete` | R→M | 项目 CRUD         |
| `scope_item:list/get/create/update/delete`      | R→M | 范围条目 CRUD（R1规则） |
| `evidence:list/add/remove/check`                | R→M | 证据绑定管理          |
| `import:parse_csv`                              | R→M | CSV 解析预览（不写DB）  |
| `import:commit`                                 | R→M | CSV 数据写入（批量事务）  |
| `export:choose_dir/file/folder`                 | R→M | 系统文件对话框         |
| `export:package`                                | R→M | 执行完整导出流程        |
| `preflight:run`                                 | R→M | R1/R2/R3 规则检查   |
| `docs:generate`                                 | R→M | Mustache 文档预览   |
| `history:list/get/open_dir`                     | R→M | 历史记录查询          |

## 待补充（后续开发）

- [x] `resources/icon.ico` + `resources/icon.icns`（`npm run icons:generate` 可重新生成）
- [x] CSV 导入预览弹窗（`ScopeImportModal` 组件）
- [ ] Preflight 面板页面（`PreflightPanel` 独立页）
- [ ] Shadcn/ui 组件初始化（`npx shadcn-ui@latest init`）
- [ ] 拖拽绑定证据（映射工作台）
- [ ] 目录结构预览（映射工作台右栏）
