# Preflight（交付检查）规格（V0.1）— ScopePack

## 1. 目标
在导出前暴露“合同对不上”高风险点，并提供一键定位修复能力。

## 2. 形态
- 推荐：右侧 Drawer（宽 520），不打断修复流程
- 备选：Modal（720×560）

## 3. 结构
- 标题：交付检查 / Preflight
- 子标题：{project_name} · Draft（或版本号）
- 两组列表：
  - Must fix（必须修复）
  - Recommended（建议修复）
- 每条 issue item：
  - 严重级别 icon（红/黄）
  - 规则名
  - 影响范围（条目数量）
  - Fix 按钮（点击跳转到对应条目并高亮字段）

## 4. 规则（V0.1）
### 4.1 Must fix（阻止导出）
- 已交付但缺少证据
  - CN：已交付但缺少证据
  - EN：Delivered items missing evidence

### 4.2 Recommended（允许导出但提示）
- 缺少验收标准
  - CN：缺少验收标准
  - EN：Missing acceptance criteria
- 缺少合同引用
  - CN：缺少合同引用
  - EN：Missing contract reference

## 5. 空状态
- CN：未发现问题，可以导出交付包。
- EN：No issues found. You're ready to export.

## 6. 底部按钮
- 关闭 / Close
- 若无 Must fix：继续导出… / Continue to Export…

