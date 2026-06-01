# 映射工作台规格（V0.1）— ScopePack

## 1. 页面目标
在单一页面内完成：
- 范围条目（scope items）浏览与筛选
- 单条范围的“合同引用 / 验收标准 / 证据绑定”编辑
- 交付包结构与文档预览（中英双语）
- 导出前的风险发现（Preflight）与导出入口

## 2. 默认窗口与布局
- 默认窗口：1200×800（可缩放）
- 栅格：8px
- Header：高度 56
- 三栏：
  - 左栏 Scope List：宽 320（min 280 / max 380）
  - 中栏 Item Detail：宽 440（min 380 / max 520）
  - 右栏 Preview：宽 440（min 380 / max 520）

## 3. 顶栏（Header）
### 组件
- Project Switcher（240×36）
- Version Pill（高 24）：`Draft` / `vX.Y.Z (Latest)`
- 全局搜索（420×36）
- 按钮：`交付检查`（Preflight）/ `生成文档` / `导出交付包…`

### 搜索 placeholder
- CN：搜索范围条目、证据路径、合同引用…
- EN：Search scope items, evidence paths, contract refs…

## 4. 左栏：范围列表（Scope List）
### 顶部工具区
- 状态筛选 Chips（高 28）：All / Risk / 未开始 / 进行中 / 已交付 / 延期 / 不在本次
- 排序下拉（160×32）：按 ID / 按状态 / 按风险 / 按最近编辑
- 新建条目（+，32×32）

### 列表行（行高 56）
展示：状态点、ID、标题、合同引用（若有）、证据数 badge、Risk badge（若有）

### 交互
- Click：载入中栏详情；右栏预览定位
- 多选：Shift 连选、Ctrl/Command 多选（V0.2 可增强批量操作）

### 风险判定（V0.1）
- 已交付 且 证据=0 → Risk（Must-fix）
- 验收标准为空 → Risk（Recommended）
- 合同引用为空 → Risk（Recommended）

### 空状态
- CN：还没有范围条目（主按钮：新建条目；次按钮：导入…）
- EN：No scope items yet (Primary: Create item; Secondary: Import…)

## 5. 中栏：条目详情 + 证据（Item Detail + Evidence）
### Item Header（高 64）
- 左：`S-001` + 标题（最多两行）
- 右：状态下拉（140×32）+ 更多菜单（32×32）

### Tabs（高 40）
- Details / Acceptance

### Details
- 合同引用（contract_ref）输入框（高 32）
- 描述（多行，高 96）

### Acceptance
- 验收标准编辑器（高 160，支持 `- [ ]` 风格但不强制）

### Evidence Panel
- 按钮：添加文件… / 添加文件夹…
- Dropzone（高 88）：拖拽文件/文件夹
- Evidence list（行高 44）：类型图标、路径（可复制）、用途 tag、删除

### 强规则（阻止式）
- 当用户把状态切为“已交付”且证据=0：阻止并提示去添加证据

## 6. 右栏：交付包预览（Package Preview）
### Tabs
- Structure / README / Acceptance / Scope Table
- 文档 Tabs 下：中文 / English 二级切换

### 预览刷新策略
- 用户修改条目/证据后：显示“预览未更新”提示条 + 刷新按钮
- 点击“生成文档”：强制刷新文档预览

### 右栏空状态
- CN：尚未生成文档。点击“生成文档”查看预览。
- EN：Docs not generated yet. Click "Generate Docs" to preview.

## 7. 文案关键点（CN/EN）
- 移除证据确认：仅移除关联，不删除本地文件
- Preflight：分 Must fix / Recommended，并支持一键定位修复

