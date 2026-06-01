# 历史页规格（V0.1）— ScopePack

---

## 1. 页面目标
查看每次导出记录（交付留痕）、对照范围条目快照、在争议时快速导出可自证的"范围对照表"。

## 2. 布局与尺寸
- 窗口：1200×800
- 左侧：全局导航侧边栏（56px，与范围清单页一致）
- 主区：左侧历史列表（360 宽）+ 右侧记录详情（其余宽度）

---

## 3. 左侧：历史列表

### 3.1 顶部工具（高 56）
- 标题：`历史 / History`，16px SemiBold
- 筛选 Chips（高 28）：
  - `全部 / All`
  - `仅风险 / Risk only`（导出时有 Must-fix 警告）
  - `最近 30 天 / Last 30 days`

### 3.2 列表项（行高 72）
每项展示：
- 版本号：`v1.2.0`，14px SemiBold，Text-Primary
- 导出时间：`2026-05-28 17:10`，12px，Text-Secondary
- 完成度：`18/22 已交付 / 18/22 Delivered`（绿色文字）
- 风险数：`2 个风险 / 2 risks`（若 >0，红色）
- 导出形式图标：文件夹或 zip 小图标

### 3.3 列表项状态
- Default：白色背景
- Hover：`#F9FAFB`
- Selected：左侧 3px Accent-600 指示条 + 背景 `#EEF2FF`

### 3.4 空状态（无历史）
- 标题：`还没有导出记录 / No exports yet`
- 说明：`完成范围映射后导出一次即可在这里留痕。`
- 主按钮：`去导出 / Export now`（跳转到映射工作台）

---

## 4. 右侧：记录详情

### 4.1 顶部摘要卡（高 100，背景 `#F9FAFB`，圆角 12）
字段展示（两列栅格）：
- 版本：`v1.2.0`
- 导出时间：`2026-05-28 17:10:22 +08:00`
- 导出形式：`Zip 压缩包 / Zip archive`
- 输出路径：截断展示 + 复制按钮
- 条目统计：`共 22 条，已交付 18，延期 2，不在本次 2`
- 风险数：`0 Must-fix，2 Recommended`

### 4.2 右上角操作按钮（高 36）
- `打开导出目录 / Open folder`（若路径存在）
- `导出对照表 / Export scope table`（导出 `SCOPE_TABLE.zh-CN.md` + `SCOPE_TABLE.en-US.md`）
- `复制摘要 / Copy summary`（复制一段可发给客户的纯文本摘要）

**路径不存在时**：
- `打开导出目录` 变为禁用状态
- tooltip：`导出目录已移动或删除 / Export folder moved or deleted`

### 4.3 Tabs（主内容区）
- `范围对照表 / Scope table`
- `文件清单 / Manifest`
- `文档预览 / Docs`

#### Tab 1：范围对照表（Scope table）
- 二级语言切换：`中文 / English`
- 表格列：ID / 功能点 / 合同引用 / 状态 / 证据路径（快照）/ 备注
- 风险高亮：状态为 `delivered` 但证据为空 → 整行淡红背景
- 说明文字（顶部）：`以下为导出时的快照，不反映当前修改。`

#### Tab 2：文件清单（Manifest）
- 表格列：路径 / 类型 / 大小 / 修改时间 / 用途 / 哈希（若有）
- 行数统计：`共 {n} 个文件`

#### Tab 3：文档预览（Docs）
- 下拉选择：`README / ACCEPTANCE / SCOPE_TABLE / CREDENTIALS_HANDOFF`
- 二级语言切换：`中文 / English`
- 只读 Markdown 渲染

---

## 5. 复制摘要（Copy summary）内容格式
点击后复制以下纯文本到剪贴板（CN/EN 双语）：

```
【ScopePack 交付摘要】
项目：{project_name}（{client_name}）
版本：{version}
导出时间：{exported_at}
上线地址：{live_url}
条目：共 {total} 条，已交付 {delivered} 条
风险：{errors} Must-fix，{warnings} Recommended

— ScopePack 自动生成
```

---

## 6. Preflight 结果回溯（右侧摘要卡下方，可折叠）
- 标题：`导出时检查结果 / Preflight at export`
- Must-fix 列表（若有）
- Recommended 列表（若有）
- 折叠默认：若全 0 则默认收起
