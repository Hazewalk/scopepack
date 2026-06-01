# 交付包目录结构规范（V0.1）— ScopePack

## 1. 目的
将网站交付物以“可复用、可审计、可对照合同范围”的方式打包，确保：
- 客户打开即知道“从哪看、怎么看”
- 交付内容有明确结构，不因个人习惯导致混乱
- 范围条目（scope items）能映射到交付证据（evidence）
- 支持中英双语文档一致性

## 2. 默认目录骨架（固定 4 层）
交付包根目录建议命名：
- `{project_name}_{version}_{export_date}`（可选）

根目录下固定包含：

```
01_Source/
02_Deploy/
03_Docs/
04_Proof/
```

### 2.1 `01_Source/`（源码）
**放什么**
- 网站源代码（如 `src/`, `package.json`, `README` 等）
- 若是多仓/多模块：建议以子目录区分（如 `web/`, `admin/`）

**不建议放**
- 大体积依赖缓存（如 `node_modules/`）
- 个人本地配置（如 `.env.local`，除非是交付要求且已脱敏）

### 2.2 `02_Deploy/`（部署脚本与部署说明）
**放什么**
- 部署脚本（CI 脚本、服务器部署脚本、Docker 相关）
- `DEPLOY_NOTES.zh-CN.md` / `DEPLOY_NOTES.en-US.md`（可选，后续模板化）
- 环境变量清单（建议：示例文件，不含明文密钥）

**建议最少包含**
- `deploy.sh` / `deploy.ps1`（如适用）
- `ENV.example` 或 `.env.example`

### 2.3 `03_Docs/`（交付文档与交接）
**必须包含（命名风格 B）**
- `README.zh-CN.md`
- `README.en-US.md`
- `ACCEPTANCE.zh-CN.md`
- `ACCEPTANCE.en-US.md`
- `SCOPE_TABLE.zh-CN.md`
- `SCOPE_TABLE.en-US.md`
- `CREDENTIALS_HANDOFF.zh-CN.md`
- `CREDENTIALS_HANDOFF.en-US.md`
- `DELIVERY_MANIFEST.csv`
- `DELIVERY_RECORD.json`

**建议包含**
- `CHANGELOG.zh-CN.md` / `CHANGELOG.en-US.md`（若有版本迭代）
- `scope.csv`（项目范围模板，便于对方复盘/二次合作）

### 2.4 `04_Proof/`（证据与产物）
**放什么**
- 构建产物（如 `build.zip`、静态导出文件夹）
- 截图/录屏/对比图等证明材料（如验收截图、关键流程录屏）
- 性能/SEO 报告（如 Lighthouse 报告）等可作为“已交付证据”

## 3. 范围条目 → 目录落位建议（网站自由职业常用）
- 源码证据（Source） → `01_Source/`
- 部署脚本（Deploy Script） → `02_Deploy/`
- 文档类证据（Docs） → `03_Docs/`
- 截图/录屏/构建产物（Proof） → `04_Proof/`

> 说明：V0.1 的“证据偏好”为本地文件/目录。像“上线地址”这类信息，建议写入 `README.*.md` 与 `DELIVERY_RECORD.json`，并可补充 `03_Docs/LIVE_URL.txt`（可选）。

## 4. 交付包检查清单（导出前）
- 所有 `delivered` 状态范围条目必须绑定至少 1 个证据
- 范围条目尽量填写 `contract_ref`（条款号/编号可混用，用 `;` 分隔）
- 每条范围条目至少有 1 条可测试的 `acceptance`
- README 中明确：上线地址、部署入口、交接文档位置

