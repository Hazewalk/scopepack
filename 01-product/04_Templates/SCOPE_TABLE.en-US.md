# Scope Mapping Table ({project_name}) — {version}

> This table maps contract/scope items to delivery evidence. Any item marked as "Delivered" must include at least one local evidence (file or folder).

| ID | Scope item (feature) | Contract ref | Status | Evidence (file/folder) | Notes |
|---|---|---|---|---|---|
{#each scope_items}
| {id} | {title} | {contract_ref} | {status} | {evidence_paths} | {notes} |
{#end}

## Risk summary
{#each risks}
- {risk_item}
{#end}

