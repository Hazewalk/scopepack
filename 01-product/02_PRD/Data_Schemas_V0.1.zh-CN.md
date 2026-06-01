# 数据结构规范（V0.1）— ScopePack

本规范定义导出交付包中两类机器可读文件：

- `03_Docs/DELIVERY_MANIFEST.csv`
- `03_Docs/DELIVERY_RECORD.json`

目标：可复盘、可自证、可追溯（范围—证据—文档—导出记录）。

---

## 1) `DELIVERY_MANIFEST.csv`（文件清单）

### 1.1 目的

记录“本次交付包内包含哪些文件”，用于：

- 客户/双方快速确认交付物是否齐全
- 后续争议时核对“当时到底交付了什么”
- 可选哈希用于完整性校验

### 1.2 编码与分隔

- UTF-8
- 逗号分隔 `,`
- 字段内含逗号需双引号包裹

### 1.3 字段（列）

**必需列（V0.1）**

- `path`：交付包内相对路径（以 `/` 分隔）
- `type`：`file` / `folder`
- `size_bytes`：文件大小（folder 可为空或 0）
- `mtime`：最后修改时间（ISO 8601，建议本地时区偏移）

**可选列（V0.1）**

- `sha256`：文件哈希（仅 file；若用户勾选“计算文件哈希”则填充）
- `purpose`：`source` / `deploy_script` / `docs` / `proof` / `other`

### 1.4 示例

```csv
path,type,size_bytes,mtime,sha256,purpose
01_Source/package.json,file,1821,2026-05-28T17:10:00+08:00,,source
03_Docs/README.zh-CN.md,file,2410,2026-05-28T17:12:03+08:00,,docs
04_Proof/lighthouse-report.html,file,98122,2026-05-28T17:08:11+08:00,3b6d...c1,proof
```

---

## 2) `DELIVERY_RECORD.json`（交付记录）

### 2.1 目的

记录“这次导出是如何生成的”，用于：

- 交付留痕（什么时候、谁、导出了什么版本）
- 范围对照自证（scope items 与 evidence 映射）
- Preflight 结果回溯（当时有哪些风险/警告）

### 2.2 格式

- JSON（UTF-8）
- 建议顶层包含 `schema_version`，便于演进

### 2.3 顶层字段（V0.1）

- `schema_version`：固定 `"0.1"`
- `record_id`：UUID（导出时生成）
- `exported_at`：ISO 8601 时间
- `project`：项目对象
- `export`：导出配置对象
- `stats`：统计对象
- `preflight`：检查结果对象
- `scope_items`：范围条目数组（含证据映射）

### 2.4 `project` 对象

- `client_name`
- `project_name`
- `version`
- `vendor_name`（可选）
- `vendor_email`（可选）
- `live_url`（可选）

### 2.5 `export` 对象

- `output_path`：本机导出路径（绝对路径）
- `export_as`：`folder` / `zip`
- `compute_hashes`：boolean
- `package_structure`：固定数组 `["01_Source","02_Deploy","03_Docs","04_Proof"]`
- `document_naming`：固定 `"B"`（即 `*.zh-CN.md` / `*.en-US.md`）

### 2.6 `stats` 对象

- `total_scope_count`
- `delivered_count`
- `evidence_count_total`
- `files_count_total`（来自 manifest）
- `errors_count`
- `warnings_count`

### 2.7 `preflight` 对象

> V0.1 分 Must-fix / Recommended

- `must_fix[]`：问题数组
- `recommended[]`：问题数组

每个问题对象字段建议：

- `code`：如 `DELIVERED_MISSING_EVIDENCE`
- `message_zh_cn`
- `message_en_us`
- `affected_item_ids[]`

### 2.8 `scope_items[]` 条目结构

每条 scope item：

- `id`
- `title`
- `contract_ref`（允许 `;`）
- `acceptance`（原始文本，允许 `;`）
- `status`：`not_started` / `in_progress` / `delivered` / `deferred` / `out_of_scope`
- `notes`（可选）
- `evidence_list[]`

`evidence_list[]` 每条证据：

- `type`：`file` / `folder`
- `path`：本机路径（绝对路径）
- `purpose`：`source` / `deploy_script` / `docs` / `proof` / `other`
- `mtime`（可选）
- `size_bytes`（可选）
- `sha256`（可选；若 `compute_hashes=true`）

### 2.9 示例（精简版）

```json
{
  "schema_version": "0.1",
  "record_id": "b6c2f2fd-1acb-4f6f-9b22-7b64aa4fd4b0",
  "exported_at": "2026-05-28T17:12:20+08:00",
  "project": {
    "client_name": "ACME",
    "project_name": "Website Revamp",
    "version": "v1.0.0",
    "live_url": "https://example.com"
  },
  "export": {
    "output_path": "D:\\\\deliveries\\\\Website Revamp\\\\v1.0.0",
    "export_as": "zip",
    "compute_hashes": false,
    "package_structure": ["01_Source", "02_Deploy", "03_Docs", "04_Proof"],
    "document_naming": "B"
  },
  "stats": {
    "total_scope_count": 3,
    "delivered_count": 1,
    "evidence_count_total": 4,
    "files_count_total": 42,
    "errors_count": 0,
    "warnings_count": 2
  },
  "preflight": {
    "must_fix": [],
    "recommended": [
      {
        "code": "MISSING_CONTRACT_REF",
        "message_zh_cn": "缺少合同引用",
        "message_en_us": "Missing contract reference",
        "affected_item_ids": ["S-002"]
      }
    ]
  },
  "scope_items": [
    {
      "id": "S-001",
      "title": "部署脚本与说明",
      "contract_ref": "SOW-2026-05#18",
      "acceptance": "提供一键部署脚本;README包含环境变量清单与部署步骤",
      "status": "delivered",
      "evidence_list": [
        {
          "type": "folder",
          "path": "D:\\\\projects\\\\site\\\\deploy",
          "purpose": "deploy_script"
        }
      ]
    }
  ]
}
```
