# PRD V0.1 — ScopePack（桌面端｜本地优先｜网站交付）

## 1. 背景与问题

自由职业者在网站项目交付时，常见矛盾不是“有没有交付”，而是“交付是否与合同范围一致”。范围条款分散在合同、聊天、临时文档中，交付时容易出现：

- 范围条目遗漏、表述不一致，导致客户认为“合同对不上”
- 交付证据分散（源码/脚本/说明/链接），缺少可追溯的对照表
- 中英双语说明反复维护，容易内容不一致
- 缺少交付留痕，争议发生时难以自证

## 2. 产品概述

- **产品名**：ScopePack
- **一句话**：把合同范围清单结构化，并绑定本地交付证据，一键生成双语交付文档与范围对照表，导出标准化交付包并留痕。
- **定位**：交付前的“合同对齐检查台” + 交付后的“自证档案”。

## 3. 目标与成功标准

### 3.1 产品目标（Goals）

- 让交付包与合同范围有明确一一对应关系（范围→证据→文档）
- 降低交付准备时间与遗漏风险
- 让争议处理成本下降（可一键导出范围对照表自证）
- 支持中英双语文档生成，确保一致性

### 3.2 非目标（Non-goals，V0.1 不做）

- 不绑定 GitHub/Notion/Jira 等任何第三方（零登录、零集成）
- 不做自动上传/自动 push/自动发布（仅本地导出）
- 不做合同 PDF/Docx 解析（范围通过 CSV/手动录入）
- 不引入大模型能力（不产生推理成本）

### 3.3 成功标准（Success metrics，V0.1）

- **交付对齐率**：导出时 `delivered` 状态条目中，**100% 有至少 1 个证据**
- **风险暴露率**：导出前 Preflight 能识别并提示缺证据/缺验收/缺合同引用
- **交付准备效率**：从导入 scope.csv 到导出交付包的流程可在 30 分钟内完成（典型小项目）

## 4. 目标用户与场景

### 4.1 目标用户

- 自由职业者（网站交付）
- 交付内容通常包含：源码、部署脚本、上线地址、后台账号交接说明
- 需要中英双语交付文档

### 4.2 典型使用场景（User journeys）

- **交付前**：从合同整理范围→绑定证据→生成文档→Preflight→导出
- **交付后争议**：客户质疑范围→打开历史→导出范围对照表与交付记录

## 5. 术语定义

- **Scope item（范围条目）**：合同中的一个功能点/交付点
- **Evidence（证据）**：用于证明交付的本地文件或目录（不删除原文件）
- **Preflight（交付检查）**：导出前的规则校验面板
- **Package（交付包）**：输出的标准目录结构 + 文档 + 清单 + 交付记录

## 6. 功能范围（V0.1）

### 6.1 项目（Projects）

- 新建项目：客户名、项目名、默认语言（CN+EN）、版本号规则
- 最近项目列表：打开/复制/归档
- 项目级字段：`live_url` 等交付信息（用于文档填充）

### 6.2 范围清单（Scope items）

- 手动新增/编辑/删除范围条目
- 字段（V0.1）：
  - `id`（如 S-001）
  - `title`（功能点）
  - `contract_ref`（支持混用并用 `;` 分隔）
  - `acceptance`（验收标准，支持 `;` 分隔）
  - `status`（枚举）
  - `notes`（可选）
- 支持 CSV 导入/导出（见第 7 节）

### 6.3 映射工作台（Mapping workbench）

- 三栏布局：范围列表 / 条目详情+证据 / 交付包预览
- 证据绑定：
  - 添加文件、添加文件夹、拖拽绑定
  - evidence 记录用途（source/deploy_script/docs/proof/other）
- 预览：
  - 目录结构预览（默认 4 层）
  - 文档预览：README/验收清单/范围对照表（CN/EN）
- 生成文档（Generate Docs）：刷新预览

### 6.4 Preflight（交付检查）

- Must-fix：
  - `delivered` 且 evidence=0
- Recommended：
  - acceptance 为空
  - contract_ref 为空
- 支持一键定位到问题条目并高亮字段

### 6.5 导出交付包（Export）

- 导出配置：
  - 版本号（如 v1.0.0）
  - 输出路径
  - 导出形式：文件夹 / zip
  - 可选：导出时计算哈希
- 输出内容（命名风格 B）：
  - `README.zh-CN.md` / `README.en-US.md`
  - `ACCEPTANCE.zh-CN.md` / `ACCEPTANCE.en-US.md`
  - `SCOPE_TABLE.zh-CN.md` / `SCOPE_TABLE.en-US.md`
  - `CREDENTIALS_HANDOFF.zh-CN.md` / `CREDENTIALS_HANDOFF.en-US.md`
  - `DELIVERY_MANIFEST.csv`
  - `DELIVERY_RECORD.json`

### 6.6 历史与留痕（History）

- 每次导出生成一条历史记录：
  - 版本、时间、输出路径、条目统计、风险数
- 可打开导出目录、导出对照表、复制摘要

## 7. CSV 模板与导入规则

### 7.1 `scope.csv` 列定义（固定 5 列）

`id,title,contract_ref,acceptance,status`

- `status` 允许值（大小写不敏感）：
  - `not_started` `in_progress` `delivered` `deferred` `out_of_scope`
- `contract_ref`：允许混用 `§3.2;SOW-2026-05#12`
- `acceptance`：用 `;` 分隔多条标准

### 7.2 导入校验

- Errors（阻止导入）：缺列、id 为空/重复、status 非法
- Warnings（允许导入）：acceptance 为空、contract_ref 为空、title 过长

### 7.3 重复 id 策略（创建副本）

- 若导入行 `id` 已存在：创建副本为 `id-1/id-2/...`
- 保留追溯信息：`source_id`、`import_batch_id`、`import_row`

### 7.4 新项目默认生成模板

- 新建项目后自动在 `03_Docs/scope.csv` 生成空表头文件

## 8. 规则与交付一致性（核心）

- 状态集（V0.1 固定）：未开始 / 进行中 / 已交付 / 延期 / 不在本次（对应英文枚举）
- **规则 R1（强规则）**：条目状态为 `delivered` 时，必须至少绑定 1 个证据（否则阻止导出/阻止切状态）
- **规则 R2（弱规则）**：建议填写 `acceptance`（Preflight 提醒）
- **规则 R3（弱规则）**：建议填写 `contract_ref`（Preflight 提醒）
- **证据安全规则**：移除证据仅取消关联，不删除本地文件

## 9. 信息架构与页面（V0.1）

- 启动页（最近项目）
- 新建项目向导（3 步）
- 范围清单页（Scope items）
- 映射工作台（Mapping workbench）
- 导出弹窗（Export modal）
- Preflight 面板
- 历史页（History & audit）

## 10. 文案与模板（V0.1）

- 文档模板：README/验收清单/范围对照表/交接说明（CN&EN）
- 命名风格：`*.zh-CN.md` 与 `*.en-US.md`
- 变量命名：snake_case（见 VARIABLES_SCHEMA）

## 11. 数据与变量（Schema）

- 统一变量表（snake_case）用于所有文档生成：
  - 项目级变量、scope_items、evidence_list、风险统计、交接字段等

## 12. 风险与对策

- **风险**：用户把“上线地址/账号”只写在聊天里  
  - **对策**：交接说明模板强引导；导出时提示缺失字段（V0.2 可做 Recommended）
- **风险**：范围条目粒度不一致导致对照表可读性差  
  - **对策**：提供 scope.csv 示例与最佳实践；在 UI 中建议按功能点录入
- **风险**：证据路径变动导致历史不可复现  
  - **对策（后续）**：V0.2 支持导出时复制证据进入交付包（可选）

## 13. 里程碑（不开发也可作为推进节奏）

- M0：PRD + 原型规格冻结
- M1：交付模板包可直接复制使用
- M2：准备开发时，补齐数据结构（manifest/record）与交互细节（Diff、复制证据等）


