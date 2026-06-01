# 范围对照表（{project_name}）— {version}

> 本表用于对照合同/范围条款与交付证据。若某条标记“已交付”，则至少绑定 1 个本地证据（文件或目录）。

| ID | 范围条目（功能点） | 合同引用 | 状态 | 交付证据（文件/目录） | 备注 |
|---|---|---|---|---|---|
{#each scope_items}
| {id} | {title} | {contract_ref} | {status} | {evidence_paths} | {notes} |
{#end}

## 风险项汇总
{#each risks}
- {risk_item}
{#end}

