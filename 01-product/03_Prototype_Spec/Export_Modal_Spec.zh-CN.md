# 导出弹窗规格（V0.1）— ScopePack

## 1. 目标

在导出交付包前，完成版本号与输出位置确认，并展示导出将生成的文档清单（命名风格 B），同时内嵌 Preflight 摘要阻止错误导出。

## 2. 弹窗尺寸与形态

- 形式：Modal
- 尺寸：720×600

## 3. 字段与默认值

### 3.1 版本与输出

- 版本号（version）
  - Label：版本号 / Version
  - 默认：`v1.0.0`
  - helper：建议下一个版本：{suggested_version}
- 导出位置（output_location）
  - Label：导出位置 / Output location
  - 输入框 + Browse 按钮

### 3.2 导出形式

- Export as：
  - 文件夹 / Folder
  - Zip 压缩包 / Zip archive

### 3.3 生成内容（固定清单，命名风格 B）

- `README.zh-CN.md` / `README.en-US.md`
- `ACCEPTANCE.zh-CN.md` / `ACCEPTANCE.en-US.md`
- `SCOPE_TABLE.zh-CN.md` / `SCOPE_TABLE.en-US.md`
- `CREDENTIALS_HANDOFF.zh-CN.md` / `CREDENTIALS_HANDOFF.en-US.md`
- `DELIVERY_MANIFEST.csv`
- `DELIVERY_RECORD.json`
- 可选：计算文件哈希（较慢）

### 3.4 Preflight 摘要（内嵌）

- 文案：
  - 检查结果：{errors} 个必须修复，{warnings} 个建议修复
  - errors>0：存在必须修复的问题，导出将被阻止。
- 按钮：打开交付检查 / Open Preflight

## 4. 按钮与状态

- Cancel / Export
- Exporting…（loading）
- 导出成功 toast：导出完成：{path} + 打开文件夹 / Open folder

## 5. 典型错误

- 输出路径不可写：
  - CN：导出失败：没有写入权限或路径不可用。请更换导出位置。
  - EN：Export failed: destination is not writable or unavailable. Please choose another location.
- 存在阻止项：
  - CN：导出被阻止：存在“已交付但缺少证据”的条目。
  - EN：Export blocked: some delivered items are missing evidence.
