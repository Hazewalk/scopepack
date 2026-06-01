# ScopePack UI Copy（zh-CN / en-US）— V0.1（全量词条库）

> 说明：本文件作为单一来源（SSOT），覆盖 ScopePack 的按钮、提示、空状态、错误提示。  
> 变量占位符：`{id}` `{row}` `{count}` `{path}` `{missing}` `{new_id}` 等。

## Global（全局）

### App

- app_name
  - zh-CN：ScopePack
  - en-US：ScopePack

### Global search

- global_search.placeholder
  - zh-CN：搜索范围条目、证据路径、合同引用…
  - en-US：Search scope items, evidence paths, contract refs…

### Common actions

- common.cancel
  - zh-CN：取消
  - en-US：Cancel
- common.close
  - zh-CN：关闭
  - en-US：Close
- common.back
  - zh-CN：返回
  - en-US：Back
- common.save
  - zh-CN：保存
  - en-US：Save
- common.delete
  - zh-CN：删除
  - en-US：Delete
- common.remove
  - zh-CN：移除
  - en-US：Remove
- common.copy
  - zh-CN：复制
  - en-US：Copy
- common.browse
  - zh-CN：选择…
  - en-US：Browse…

### Status（状态枚举显示）

- status.not_started
  - zh-CN：未开始
  - en-US：Not started
- status.in_progress
  - zh-CN：进行中
  - en-US：In progress
- status.delivered
  - zh-CN：已交付
  - en-US：Delivered
- status.deferred
  - zh-CN：延期
  - en-US：Deferred
- status.out_of_scope
  - zh-CN：不在本次
  - en-US：Out of scope

### Risk labels（风险标签）

- risk.risk
  - zh-CN：风险
  - en-US：Risk
- risk.missing_evidence
  - zh-CN：缺少证据
  - en-US：Missing evidence
- risk.missing_acceptance
  - zh-CN：缺少验收标准
  - en-US：Missing acceptance criteria
- risk.missing_contract_ref
  - zh-CN：缺少合同引用
  - en-US：Missing contract reference

---

## Startup / Projects（启动页 / 项目）

### Recent projects

- projects.title
  - zh-CN：项目
  - en-US：Projects
- projects.recent
  - zh-CN：最近项目
  - en-US：Recent projects
- projects.new
  - zh-CN：新建项目
  - en-US：New project
- projects.empty.title
  - zh-CN：还没有项目
  - en-US：No projects yet
- projects.empty.body
  - zh-CN：创建一个项目，把合同范围整理成可对照的交付包。
  - en-US：Create a project to turn contract scope into an auditable delivery package.

### New project wizard

- wizard.title
  
  - zh-CN：新建项目
  - en-US：New project

- wizard.step1
  
  - zh-CN：基本信息
  - en-US：Basics

- wizard.step2
  
  - zh-CN：交付类型
  - en-US：Delivery type

- wizard.step3
  
  - zh-CN：范围来源
  - en-US：Scope source

- wizard.finish
  
  - zh-CN：完成并进入
  - en-US：Finish & continue

- wizard.toast.scope_template_created
  
  - zh-CN：已创建 scope.csv 模板：03_Docs/scope.csv
  - en-US：Created scope.csv template: 03_Docs/scope.csv

---

## Scope Items（范围清单页）

### Page chrome

- scope.title
  - zh-CN：范围清单
  - en-US：Scope items

### Toolbar actions

- scope.action.new_item
  - zh-CN：新建条目
  - en-US：New item
- scope.action.import_csv
  - zh-CN：导入 CSV…
  - en-US：Import CSV…
- scope.action.export_csv
  - zh-CN：导出 CSV
  - en-US：Export CSV
- scope.action.open_scope_template
  - zh-CN：打开 scope.csv 模板
  - en-US：Open scope.csv template

### Table headers

- scope.table.id
  - zh-CN：ID
  - en-US：ID
- scope.table.title
  - zh-CN：功能点
  - en-US：Feature
- scope.table.contract_ref
  - zh-CN：合同引用
  - en-US：Contract ref
- scope.table.status
  - zh-CN：状态
  - en-US：Status
- scope.table.acceptance
  - zh-CN：验收标准
  - en-US：Acceptance
- scope.table.evidence
  - zh-CN：证据
  - en-US：Evidence
- scope.table.risk
  - zh-CN：风险
  - en-US：Risk

### Empty state

- scope.empty.title
  - zh-CN：还没有范围条目
  - en-US：No scope items yet
- scope.empty.body
  - zh-CN：先把合同中的功能点录入进来（建议每条都写验收标准与合同引用）。
  - en-US：Add features from your contract (recommended: include acceptance criteria and contract references).

### Inline validation (item)

- scope.validation.id_required
  - zh-CN：ID 不能为空
  - en-US：ID is required
- scope.validation.title_required
  - zh-CN：功能点不能为空
  - en-US：Feature title is required

---

## Mapping Workbench（映射工作台）

### Header actions

- workbench.action.preflight
  - zh-CN：交付检查
  - en-US：Preflight
- workbench.action.generate_docs
  - zh-CN：生成文档
  - en-US：Generate Docs
- workbench.action.export
  - zh-CN：导出交付包…
  - en-US：Export Package…

### Left rail filters

- workbench.filter.all
  - zh-CN：全部
  - en-US：All
- workbench.filter.risk
  - zh-CN：风险
  - en-US：Risk

### Middle column fields

- workbench.field.contract_ref.label
  - zh-CN：合同引用（可选但推荐）
  - en-US：Contract reference (optional, recommended)
- workbench.field.contract_ref.placeholder
  - zh-CN：例如：§3.2 / SOW-2026-05#12（可用 ; 分隔多条）
  - en-US：e.g., §3.2 / SOW-2026-05#12 (use ; for multiple refs)
- workbench.field.acceptance.label
  - zh-CN：验收标准
  - en-US：Acceptance criteria
- workbench.field.acceptance.placeholder
  - zh-CN：写成可测试的标准（可用 ; 分隔多条）
  - en-US：Write testable criteria (use ; to separate checks)

### Evidence section

- evidence.title
  - zh-CN：证据
  - en-US：Evidence
- evidence.add_file
  - zh-CN：添加文件…
  - en-US：Add File…
- evidence.add_folder
  - zh-CN：添加文件夹…
  - en-US：Add Folder…
- evidence.dropzone
  - zh-CN：拖拽文件或文件夹到此处进行绑定
  - en-US：Drag & drop files or folders here to attach as evidence
- evidence.remove
  - zh-CN：移除关联
  - en-US：Remove link
- evidence.copy_path
  - zh-CN：复制路径
  - en-US：Copy path
- evidence.path_missing
  - zh-CN：路径不可用：文件或文件夹不存在
  - en-US：Path unavailable: file or folder not found

### Preview out of date

- preview.out_of_date
  - zh-CN：预览未更新
  - en-US：Preview out of date
- preview.refresh
  - zh-CN：刷新
  - en-US：Refresh

### Blocking error: Delivered without evidence

- error.delivered_missing_evidence.title
  - zh-CN：无法标记为“已交付”
  - en-US：Can't mark as "Delivered"
- error.delivered_missing_evidence.body
  - zh-CN：该范围条目尚未绑定任何交付证据。请先添加至少 1 个文件或文件夹。
  - en-US：No evidence is attached to this scope item. Please add at least one file or folder first.
- error.delivered_missing_evidence.actions
  - zh-CN：去添加证据 / 取消
  - en-US：Add evidence / Cancel

### Remove evidence confirmation

- confirm.remove_evidence.title
  - zh-CN：移除证据关联？
  - en-US：Remove evidence link?
- confirm.remove_evidence.body
  - zh-CN：这只会从 ScopePack 中移除关联，不会删除你的本地文件。
  - en-US：This will only remove the link in ScopePack. Your local file will not be deleted.
- confirm.remove_evidence.actions
  - zh-CN：移除关联 / 取消
  - en-US：Remove link / Cancel

### Delete scope item confirmation

- confirm.delete_scope_item.title
  - zh-CN：删除范围条目？
  - en-US：Delete scope item?
- confirm.delete_scope_item.body
  - zh-CN：删除范围条目将同时移除其证据关联与文档引用。此操作不可撤销。
  - en-US：Deleting a scope item will remove its evidence links and document references. This cannot be undone.
- confirm.delete_scope_item.actions
  - zh-CN：删除 / 取消
  - en-US：Delete / Cancel

---

## Preflight（交付检查面板）

- preflight.title
  - zh-CN：交付检查结果
  - en-US：Preflight results
- preflight.group.must_fix
  - zh-CN：必须修复
  - en-US：Must fix
- preflight.group.recommended
  - zh-CN：建议修复
  - en-US：Recommended
- preflight.empty
  - zh-CN：未发现问题，可以导出交付包。
  - en-US：No issues found. You're ready to export.
- preflight.continue_to_export
  - zh-CN：继续导出…
  - en-US：Continue to Export…
- preflight.fix
  - zh-CN：去修复
  - en-US：Fix

### Must-fix items

- preflight.issue.delivered_missing_evidence
  - zh-CN：已交付但缺少证据
  - en-US：Delivered items missing evidence

### Recommended items

- preflight.issue.missing_acceptance
  - zh-CN：缺少验收标准
  - en-US：Missing acceptance criteria
- preflight.issue.missing_contract_ref
  - zh-CN：缺少合同引用
  - en-US：Missing contract reference

---

## Import CSV（导入范围）

### Dialog actions

- import.title
  - zh-CN：导入范围（CSV）
  - en-US：Import scope (CSV)
- import.review
  - zh-CN：预览并导入
  - en-US：Review & import
- import.download_template
  - zh-CN：下载模板
  - en-US：Download template

### Step 1: file picker

- import.dropzone
  - zh-CN：拖拽 scope.csv 到此处，或点击选择文件
  - en-US：Drag your scope.csv here, or click to browse
- import.unsupported_type
  - zh-CN：文件类型不支持，请选择 .csv
  - en-US：Unsupported file type. Please select a .csv file.
- import.parse_failed
  - zh-CN：读取失败：无法解析 CSV。请确认编码为 UTF-8 且分隔符为逗号。
  - en-US：Read failed: unable to parse CSV. Ensure UTF-8 encoding and comma delimiter.

### Step 2: issues panel

- import.issues.errors
  - zh-CN：错误
  - en-US：Errors
- import.issues.warnings
  - zh-CN：警告
  - en-US：Warnings
- import.issues.duplicates
  - zh-CN：重复项（将创建副本）
  - en-US：Duplicates (will create copies)
- import.issues.duplicates.help
  - zh-CN：为避免覆盖历史范围条目，重复 id 将自动生成新 id，并保留原 id 作为追溯信息。
  - en-US：To avoid overwriting existing scope items, duplicate ids will be assigned a new id and the original id will be preserved for traceability.

### Validation messages

- import.error.missing_columns
  
  - zh-CN：导入失败：缺少必需列 {missing}。需要：id,title,contract_ref,acceptance,status
  - en-US：Import failed: missing required column(s) {missing}. Required: id,title,contract_ref,acceptance,status

- import.error.duplicate_id_rows
  
  - zh-CN：导入失败：发现重复的 id：{id}（第 {row_a} 行与第 {row_b} 行）
  - en-US：Import failed: duplicate id found: {id} (row {row_a} and row {row_b})

- import.error.invalid_status
  
  - zh-CN：导入失败：第 {row} 行 status="{value}" 不合法。允许值：not_started/in_progress/delivered/deferred/out_of_scope
  - en-US：Import failed: row {row} has invalid status="{value}". Allowed: not_started/in_progress/delivered/deferred/out_of_scope

- import.warn.empty_acceptance
  
  - zh-CN：警告：第 {row} 行 acceptance 为空。建议补充验收标准以降低争议风险。
  - en-US：Warning: row {row} has empty acceptance. Consider adding criteria to reduce scope disputes.

- import.warn.empty_contract_ref
  
  - zh-CN：警告：第 {row} 行 contract_ref 为空。建议补充合同引用以增强可追溯性。
  - en-US：Warning: row {row} has empty contract_ref. Consider adding contract refs for traceability.

### Duplicate handling (copy strategy)

- import.duplicate.detected
  - zh-CN：检测到重复 id：{id}。将作为副本导入为：{new_id}
  - en-US：Duplicate id detected: {id}. It will be imported as a copy: {new_id}

### Import result

- import.success
  - zh-CN：导入完成：新建 {created} 条，副本 {copied} 条，警告 {warnings} 条。
  - en-US：Import complete: {created} created, {copied} copied, {warnings} warnings.

---

## Export（导出交付包）

### Dialog title & buttons

- export.title
  - zh-CN：导出交付包
  - en-US：Export package
- export.export
  - zh-CN：导出
  - en-US：Export
- export.exporting
  - zh-CN：导出中…
  - en-US：Exporting…

### Fields

- export.field.version
  - zh-CN：版本号
  - en-US：Version
- export.field.output_location
  - zh-CN：导出位置
  - en-US：Output location
- export.as.folder
  - zh-CN：文件夹
  - en-US：Folder
- export.as.zip
  - zh-CN：Zip 压缩包
  - en-US：Zip archive
- export.compute_hashes
  - zh-CN：计算文件哈希（较慢）
  - en-US：Compute file hashes (slower)

### Preflight summary (embedded)

- export.preflight.summary
  - zh-CN：检查结果：{errors} 个必须修复，{warnings} 个建议修复
  - en-US：Preflight: {errors} must-fix, {warnings} recommended
- export.preflight.blocked
  - zh-CN：存在必须修复的问题，导出将被阻止。
  - en-US：Must-fix issues found. Export will be blocked.
- export.preflight.open
  - zh-CN：打开交付检查
  - en-US：Open Preflight

### Errors & toasts

- export.error.output_not_writable
  - zh-CN：导出失败：没有写入权限或路径不可用。请更换导出位置。
  - en-US：Export failed: destination is not writable or unavailable. Please choose another location.
- export.error.blocked_missing_evidence
  - zh-CN：导出被阻止：存在“已交付但缺少证据”的条目。
  - en-US：Export blocked: some delivered items are missing evidence.
- export.toast.success
  - zh-CN：导出完成：{path}
  - en-US：Export complete: {path}
- export.toast.open_folder
  - zh-CN：打开文件夹
  - en-US：Open folder

---

## History（历史与留痕）

- history.title
  
  - zh-CN：历史
  - en-US：History

- history.filter.all
  
  - zh-CN：全部
  - en-US：All

- history.filter.risk_only
  
  - zh-CN：仅风险
  - en-US：Risk only

- history.filter.last_30_days
  
  - zh-CN：最近30天
  - en-US：Last 30 days

- history.empty.title
  
  - zh-CN：还没有导出记录
  - en-US：No exports yet

- history.empty.body
  
  - zh-CN：完成范围映射后导出一次即可在这里留痕。
  - en-US：Export a package after mapping scope items to keep an audit trail.

- history.action.open_folder
  
  - zh-CN：打开导出目录
  - en-US：Open folder

- history.action.export_scope_table
  
  - zh-CN：导出对照表
  - en-US：Export scope table

- history.action.copy_summary
  
  - zh-CN：复制摘要
  - en-US：Copy summary
