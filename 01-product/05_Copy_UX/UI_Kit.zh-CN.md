# UI Kit 规范（V0.1）— ScopePack
> 方案 1：Professional Minimal（类 Linear）｜强调色：Indigo/紫蓝｜8px 栅格

---

## 1. 颜色（Colors）

### 1.1 强调色（Accent / Indigo）
| Token | Hex | 用途 |
|---|---|---|
| `accent-50` | `#EEF2FF` | 选中行背景、chip 激活背景 |
| `accent-100` | `#E0E7FF` | hover 状态轻色背景 |
| `accent-600` | `#4F46E5` | 主按钮背景、选中指示条、链接色 |
| `accent-700` | `#4338CA` | 主按钮 hover/active |
| `accent-950` | `#1E1B4B` | 启动页左侧品牌背景 |

### 1.2 中性色（Neutral）
| Token | Hex | 用途 |
|---|---|---|
| `text-primary` | `#111827` | 正文主色 |
| `text-secondary` | `#6B7280` | 副文案、辅助说明 |
| `text-disabled` | `#9CA3AF` | 禁用状态文字 |
| `border` | `#E5E7EB` | 分隔线、输入框边框 |
| `surface` | `#FFFFFF` | 页面/卡片背景 |
| `surface-subtle` | `#F9FAFB` | 表格 header、hover 背景、抽屉背景 |
| `surface-overlay` | `rgba(0,0,0,0.4)` | Modal 蒙层 |

### 1.3 语义色（Semantic）
| Token | Hex | 用途 |
|---|---|---|
| `success-50` | `#F0FDF4` | 已交付状态背景 |
| `success-600` | `#16A34A` | 已交付状态点、已交付 badge 文字 |
| `warning-50` | `#FFFBEB` | 延期/警告背景 |
| `warning-500` | `#F59E0B` | 延期状态点、警告 badge |
| `danger-50` | `#FEF2F2` | 风险行背景 |
| `danger-600` | `#DC2626` | 风险 badge、阻止式错误文字、必填错误边框 |
| `muted` | `#9CA3AF` | 未开始/不在本次状态点、禁用元素 |

### 1.4 启动页品牌色（Left panel）
| Token | Hex |
|---|---|
| `brand-bg` | `#1E1B4B`（accent-950）|
| `brand-tagline` | `#A5B4FC`（Indigo-300）|
| `brand-version` | `#6366F1`（Indigo-500）|

---

## 2. 排版（Typography）
> 字体优先级：Inter → 系统 UI 字体（-apple-system, BlinkMacSystemFont, Segoe UI）

| 用途 | 大小 | 行高 | 字重 |
|---|---|---|---|
| 页面主标题 | 18px | 24px | SemiBold (600) |
| 分组标题 | 14px | 20px | Medium (500) |
| 正文 | 14px | 20px | Regular (400) |
| 表格内容 | 13px | 18px | Regular (400) |
| 表格 Header | 12px | 16px | Medium (500)，大写可选 |
| 辅助/说明 | 12px | 16px | Regular (400) |
| Badge/Tag | 11px | 14px | Medium (500) |

---

## 3. 间距与圆角（Spacing & Radius）

### 间距（基于 8px 栅格）
| Token | 值 | 常用场景 |
|---|---|---|
| `space-1` | 4px | 内联元素间距 |
| `space-2` | 8px | 组件内边距最小单位 |
| `space-3` | 12px | 列表行左右 padding |
| `space-4` | 16px | 面板内边距、卡片内边距 |
| `space-6` | 24px | 区块间距 |
| `space-8` | 32px | 大区块间距 |

### 圆角
| 场景 | 值 |
|---|---|
| 按钮 / 输入框 / Badge | 8px |
| 胶囊 Tag / Chip | 999px（全圆） |
| 卡片 / 面板 / 弹窗 | 12px |
| Tooltip | 6px |

---

## 4. 按钮（Buttons）

### 4.1 Primary（主按钮）
- 高：36px；左右 padding：14px；圆角：8px
- 背景：`accent-600`；文字：白色；字重 Medium
- Hover：`accent-700`
- Active：`accent-700` + scale(0.98)
- Focus ring：2px `accent-600` outline，offset 2px
- Disabled：背景 `#E5E7EB`；文字 `text-disabled`；cursor not-allowed

### 4.2 Secondary（次按钮）
- 同尺寸；背景：白色；边框：1px `border`；文字：`text-primary`
- Hover：背景 `surface-subtle`
- Disabled：同 Primary disabled

### 4.3 Danger（危险按钮）
- 同尺寸；背景：`danger-600`；文字：白色
- 仅用于不可逆操作二次确认弹窗内

### 4.4 Ghost（幽灵/文字按钮）
- 无背景、无边框；文字：`accent-600`
- Hover：背景 `accent-50`
- 用于"下载模板"、"在工作台管理证据"等次要链接操作

### 4.5 Icon Button（图标按钮）
- 尺寸：32×32；圆角：8px
- Default：无背景；文字/图标：`text-secondary`
- Hover：背景 `surface-subtle`；图标：`text-primary`

---

## 5. 输入框（Inputs）

| 属性 | 值 |
|---|---|
| 高度（默认） | 32px |
| 高度（搜索/大） | 36px |
| 左右 padding | 10px |
| 圆角 | 8px |
| 边框 | 1px `border`（`#E5E7EB`） |
| Focus | 边框色 `accent-600`，外发光 `0 0 0 3px rgba(79,70,229,0.15)` |
| Error | 边框色 `danger-600` |
| Disabled | 背景 `surface-subtle`；文字 `text-disabled` |
| Placeholder | `text-disabled` |

### 多行文本（Textarea）
- 同输入框样式，resize：vertical only

---

## 6. 状态点（Status Dots，8×8 圆形）

| 状态 | 颜色 token |
|---|---|
| 未开始（not_started） | `muted`（`#9CA3AF`） |
| 进行中（in_progress） | `accent-600`（`#4F46E5`）|
| 已交付（delivered） | `success-600`（`#16A34A`）|
| 延期（deferred） | `warning-500`（`#F59E0B`）|
| 不在本次（out_of_scope） | `muted` + 外圈 1px 描边 |

---

## 7. Badge / Tag

### Status Badge（状态标签，可选展示）
| 状态 | 背景 | 文字色 |
|---|---|---|
| 已交付 | `success-50` | `success-600` |
| 延期 | `warning-50` | `warning-500` |
| 风险 | `danger-50` | `danger-600` |
| 不在本次 | `#F3F4F6` | `text-secondary` |

- 尺寸：高 20px；左右 padding 6px；圆角 999px；字号 11px Medium

### Evidence Count Badge
- 背景：`#F3F4F6`；文字：`text-primary`；同上尺寸
- 若为 0 且条目状态=已交付：背景 `danger-50`，文字 `danger-600`

### Purpose Tag（证据用途）
- 背景：`#F3F4F6`；文字：`#374151`；圆角 999px；字号 11px

---

## 8. 表格（Table）

| 属性 | 值 |
|---|---|
| Header 行背景 | `surface-subtle`（`#F9FAFB`）|
| Header 字号 | 12px Medium |
| 分隔线 | 1px `border` |
| 行高（标准） | 48px |
| 行高（密集） | 44px（范围清单表格） |
| 行高（宽） | 56px（左侧 Scope List）|
| Row Hover | 背景 `#F9FAFB` |
| Row Selected | 背景 `accent-50`，左侧 3px `accent-600` 实色指示条 |
| Risk Row | 背景 `danger-50`（`#FEF2F2`）|

---

## 9. 分隔线（Dividers）
- 颜色：`border`（`#E5E7EB`）
- 粗细：1px
- 水平：`<hr>` 或 `border-bottom`
- 垂直：用于三栏分隔，`border-right`

---

## 10. 弹窗 / Drawer（Modal & Drawer）

### Modal
| 属性 | 值 |
|---|---|
| 圆角 | 12px |
| 蒙层 | `surface-overlay`（`rgba(0,0,0,0.4)`）|
| 宽度（标准） | 720px |
| 宽度（小） | 480px（确认弹窗）|
| padding | 24px |
| 标题字号 | 18px SemiBold |
| 副标题字号 | 13px，`text-secondary` |

### Drawer（右侧抽屉）
| 属性 | 值 |
|---|---|
| 宽度 | 420px（详情抽屉）/ 520px（Preflight）|
| 从右侧滑入 | transition 200ms ease-out |
| 顶部 padding | 24px |
| 背景 | 白色 |
| 左侧阴影 | `0 -4px 24px rgba(0,0,0,0.08)` |

---

## 11. Chip / Filter Chip

| 属性 | 值 |
|---|---|
| 高度 | 28px |
| 左右 padding | 10px |
| 圆角 | 999px |
| Default | 背景 `#F3F4F6`；文字 `text-secondary` |
| Active | 背景 `accent-50`；文字 `accent-600`；边框 1px `accent-600` |
| Hover | 背景 `#E5E7EB` |

---

## 12. Toast（消息提示）

| 属性 | 值 |
|---|---|
| 位置 | 右下角，距边 20px |
| 宽度 | 340px |
| 圆角 | 10px |
| 背景 | `#111827`（深色，反色文字）|
| 文字色 | 白色 |
| 自动消失 | 4000ms |
| 操作按钮 | Ghost 白色文字按钮（如"打开文件夹"）|

---

## 13. Tailwind CSS 变量映射（供开发参考）

```css
/* tailwind.config.js extend.colors */
{
  accent: {
    50:  '#EEF2FF',
    100: '#E0E7FF',
    600: '#4F46E5',
    700: '#4338CA',
    950: '#1E1B4B',
  },
  success: {
    50:  '#F0FDF4',
    600: '#16A34A',
  },
  warning: {
    50:  '#FFFBEB',
    500: '#F59E0B',
  },
  danger: {
    50:  '#FEF2F2',
    600: '#DC2626',
  },
}
```
