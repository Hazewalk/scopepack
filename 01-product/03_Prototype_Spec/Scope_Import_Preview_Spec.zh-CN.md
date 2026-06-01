# CSV 导入预览弹窗规格（V0.1）— ScopePack

## 1. 目标
导入 `scope.csv` 前提供预览、错误定位、重复 id 的处理说明，确保“合同范围清单”进入系统前可控、可追溯。

## 2. 弹窗形态与尺寸
- 形式：Modal
- 尺寸：900×640
- 两步：选择文件 → 预览并导入（同弹窗内切换）

## 3. Step 1：选择文件
### 组件
- Dropzone（高 160）
  - CN：拖拽 scope.csv 到此处，或点击选择文件
  - EN：Drag your scope.csv here, or click to browse
- 按钮：选择文件… / Browse…
- 链接：下载模板 / Download template

### 错误
- 非 CSV：
  - CN：文件类型不支持，请选择 .csv
  - EN：Unsupported file type. Please select a .csv file.
- 解析失败：
  - CN：读取失败：无法解析 CSV。请确认编码为 UTF-8 且分隔符为逗号。
  - EN：Read failed: unable to parse CSV. Ensure UTF-8 encoding and comma delimiter.

## 4. Step 2：预览并导入
### 布局
- 左侧 Issues Panel：宽 280
- 右侧 Preview Table：自适应

### Issues Panel
- 顶部统计 chips：Errors / Warnings / Duplicates
- 分组：
  - Errors（阻止导入）
  - Warnings（允许导入）
  - Duplicates（将创建副本）

#### Duplicates（策略 C）
- 规则：重复 id 不覆盖、不阻止，创建副本
- 新 id 生成：
  - `S-001` → `S-001-1`（依次递增）
  - 其他 id：`LOGIN` → `LOGIN-1`
- 追溯字段（内部）：
  - `source_id` / `import_batch_id` / `import_row`

### Preview Table（列）
- Row / id / import_id / title / contract_ref / acceptance / status / result

### 定位交互
- 点左侧问题项 → 表格滚动定位并高亮行
- 点表格行 → 左侧面板联动高亮（若有）

### Footer
- Back / Cancel
- 主按钮：
  - 可导入：导入 {count} 条 / Import {count} items
  - 有 Errors：禁用并提示“存在错误，无法导入”

