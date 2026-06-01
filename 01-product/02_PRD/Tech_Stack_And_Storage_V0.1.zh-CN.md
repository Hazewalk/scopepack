# 技术选型与本地存储架构（V0.1）— ScopePack

## 1. 技术选型

### 1.1 桌面框架：Electron
- **推荐版本**：Electron 30+（跟随最新 stable）
- **理由**：
  - 首发 Windows + macOS，Electron 是最快交付跨平台桌面端的方式
  - 开发者可用熟悉的 Web 技术栈，无需学习 Rust（Tauri）
  - 生态成熟，文件系统/对话框/系统通知 API 完备
  - 打包工具（electron-builder）对 Win/Mac 签名与发布支持完整

### 1.2 前端框架：React + TypeScript
- **UI 框架**：React 18+
- **类型**：TypeScript 5+（强类型保证 schema 正确性）
- **样式方案**：Tailwind CSS 3+（快速实现 8px 栅格体系和 Indigo 强调色）
- **组件库**：Shadcn/ui（基于 Radix UI，无样式耦合，适合定制 UI Kit）
- **状态管理**：Zustand（轻量，适合本地优先无服务器场景）
- **文件系统对话框**：Electron 原生 `dialog.showOpenDialog`

### 1.3 构建工具：Vite + electron-vite
- **脚手架**：`electron-vite`（Vite 驱动，HMR 支持，Main/Preload/Renderer 分离清晰）
- **打包**：`electron-builder`
  - Windows：NSIS installer（`.exe`）
  - macOS：DMG（`.dmg`）
  - 建议启用代码签名（发布时）

### 1.4 本地数据库：SQLite（via better-sqlite3）
- **库**：`better-sqlite3`（同步 API，Electron Main 进程使用）
- **理由**：
  - 单文件数据库，天然本地优先，不需要服务器
  - 同步 API 在 Main 进程里最简单，无需 async/await 复杂度
  - 支持 WAL 模式，性能稳定
  - 迁移工具建议：`@databases/sqlite-migrations` 或手写版本号迁移

### 1.5 文档生成：Mustache 模板引擎
- **库**：`mustache`（轻量，零依赖，变量替换简单）
- **用途**：把 `04_Templates/*.md` 模板 + `scope_items[]` 数据渲染成最终文档
- **变量规范**：见 `04_Templates/VARIABLES_SCHEMA.md`（snake_case）

### 1.6 CSV 解析：PapaParse
- **库**：`papaparse`（功能完备，支持 UTF-8 BOM、错误定位）
- **用途**：`scope.csv` 导入解析、导出 `DELIVERY_MANIFEST.csv`

### 1.7 压缩（Zip 导出）：archiver
- **库**：`archiver`（Node.js 生态标准，流式写入大文件安全）

### 1.8 哈希计算（可选）：crypto（Node.js 内置）
- 使用 `crypto.createHash('sha256')` 流式计算，无需额外依赖

---

## 2. 进程架构（Electron Main / Preload / Renderer）

```
┌─────────────────────────────────────┐
│  Renderer（React UI）               │
│  - 页面渲染、用户交互、状态管理      │
│  - 通过 IPC 调用 Main 进程功能       │
└──────────────┬──────────────────────┘
               │ contextBridge（IPC）
┌──────────────▼──────────────────────┐
│  Preload（preload.ts）              │
│  - 暴露安全 API 给 Renderer         │
│  - window.scopepack.xxx             │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│  Main（main.ts）                    │
│  - SQLite 读写                      │
│  - 文件系统操作（dialog/fs）         │
│  - 文档生成（Mustache）             │
│  - 压缩导出（archiver）             │
│  - 哈希计算（crypto）               │
└─────────────────────────────────────┘
```

### IPC 频道命名约定（snake_case）
- `project:list` / `project:create` / `project:open` / `project:archive`
- `scope_item:list` / `scope_item:create` / `scope_item:update` / `scope_item:delete`
- `evidence:add` / `evidence:remove`
- `import:parse_csv` / `import:commit`
- `export:csv` / `export:package`
- `preflight:run`
- `docs:generate`
- `history:list` / `history:get`

---

## 3. 本地存储架构

### 3.1 数据库文件位置
- **路径**：`app.getPath('userData') + '/scopepack.db'`
- Windows 示例：`C:\Users\{user}\AppData\Roaming\ScopePack\scopepack.db`
- macOS 示例：`~/Library/Application Support/ScopePack/scopepack.db`
- 用户无需关心此路径（应用管理）

### 3.2 数据库表结构（SQLite DDL）

```sql
-- 项目表
CREATE TABLE IF NOT EXISTS projects (
  id          TEXT PRIMARY KEY,           -- UUID
  client_name TEXT NOT NULL,
  project_name TEXT NOT NULL,
  live_url    TEXT,
  staging_url TEXT,
  vendor_name TEXT,
  vendor_email TEXT,
  env_requirements TEXT,
  deploy_steps TEXT,
  accept_env  TEXT,
  version_rule TEXT DEFAULT 'semver',     -- 版本号规则（V0.1 固定 semver）
  created_at  TEXT NOT NULL,             -- ISO 8601
  updated_at  TEXT NOT NULL,
  archived    INTEGER DEFAULT 0           -- 0=active, 1=archived
);

-- 范围条目表
CREATE TABLE IF NOT EXISTS scope_items (
  id          TEXT NOT NULL,             -- 用户定义（如 S-001）
  project_id  TEXT NOT NULL REFERENCES projects(id),
  title       TEXT NOT NULL,
  contract_ref TEXT,                     -- 允许 ; 分隔
  acceptance  TEXT,                      -- 允许 ; 分隔
  status      TEXT NOT NULL DEFAULT 'not_started',
  notes       TEXT,
  source_id   TEXT,                      -- 导入时原始 id（副本追溯）
  import_batch_id TEXT,
  import_row  INTEGER,
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL,
  PRIMARY KEY (id, project_id)
);

-- 证据表
CREATE TABLE IF NOT EXISTS evidence (
  id          TEXT PRIMARY KEY,           -- UUID
  scope_item_id TEXT NOT NULL,
  project_id  TEXT NOT NULL,
  type        TEXT NOT NULL,             -- 'file' | 'folder'
  path        TEXT NOT NULL,             -- 本机绝对路径
  purpose     TEXT NOT NULL DEFAULT 'other', -- source|deploy_script|docs|proof|other
  mtime       TEXT,
  size_bytes  INTEGER,
  sha256      TEXT,
  created_at  TEXT NOT NULL,
  FOREIGN KEY (scope_item_id, project_id)
    REFERENCES scope_items(id, project_id)
);

-- 导出历史表
CREATE TABLE IF NOT EXISTS export_history (
  id            TEXT PRIMARY KEY,         -- UUID（即 record_id）
  project_id    TEXT NOT NULL REFERENCES projects(id),
  version       TEXT NOT NULL,            -- 如 v1.0.0
  exported_at   TEXT NOT NULL,
  output_path   TEXT NOT NULL,
  export_as     TEXT NOT NULL,            -- 'folder' | 'zip'
  compute_hashes INTEGER DEFAULT 0,
  stats_json    TEXT NOT NULL,            -- JSON（stats 对象）
  preflight_json TEXT NOT NULL,           -- JSON（preflight 对象）
  scope_snapshot_json TEXT NOT NULL       -- JSON（导出时 scope_items 快照）
);
```

### 3.3 版本号递增规则（semver）
- 新建项目默认：`v1.0.0`
- 每次导出建议版本（应用自动计算）：
  - Patch 递增：`v1.0.0` → `v1.0.1`（默认建议）
  - Minor 递增：需用户手动改
  - Major 递增：需用户手动改
- 规则：取最近一次历史版本中最大版本号，自动 +1 patch 作为"建议下一版本"

### 3.4 项目配置文件（可选，备份用）
- 位置：`app.getPath('userData') + '/projects/{project_id}/project.json'`
- 内容：项目元信息 JSON（与 DB 同步，用于手动备份/迁移）
- V0.1 可先不做，优先以 SQLite 为唯一数据源

---

## 4. 文件系统操作约定

### 4.1 证据路径
- 存储：本机绝对路径（不复制文件）
- 展示：尽量展示相对路径（相对用户主目录）
- 校验：每次打开证据面板时检查路径是否存在（`fs.existsSync`）

### 4.2 导出输出
- 用户选择输出目录（`dialog.showOpenDialog({ properties: ['openDirectory'] })`）
- 生成目录名：`{project_name}_v{version}_{date}`（空格换下划线）
- Zip 时：同目录下生成同名 `.zip`

### 4.3 scope.csv 模板自动生成
- 新建项目时在 `userData/projects/{id}/scope.csv` 生成空表头
- 并在应用内"打开模板"按钮直接用 `shell.openPath()` 打开

---

## 5. 安全注意事项（V0.1）
- **不存明文密码**：`CREDENTIALS_HANDOFF` 模板写明"建议用密码管理器"，应用不提供密码字段
- **contextIsolation: true**：Renderer 不直接访问 Node.js，所有 fs/db 操作经 IPC
- **nodeIntegration: false**（默认）

---

## 6. 依赖清单（package.json 核心依赖参考）

```json
{
  "dependencies": {
    "better-sqlite3": "^9.x",
    "archiver": "^7.x",
    "mustache": "^4.x",
    "papaparse": "^5.x"
  },
  "devDependencies": {
    "electron": "^30.x",
    "electron-vite": "^2.x",
    "electron-builder": "^24.x",
    "@types/better-sqlite3": "^7.x",
    "@types/archiver": "^6.x",
    "@types/mustache": "^4.x",
    "@types/papaparse": "^5.x",
    "react": "^18.x",
    "react-dom": "^18.x",
    "typescript": "^5.x",
    "tailwindcss": "^3.x",
    "zustand": "^4.x"
  }
}
```
