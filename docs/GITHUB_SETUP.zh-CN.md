# 将 ScopePack 发布到 GitHub（中文）

[English](./GITHUB_SETUP.en-US.md) · [返回项目说明](../README.zh-CN.md)

本指南帮助你在 GitHub 上**创建仓库、首次推送、写好展示页**，便于作品集展示与后续协作。

---

## 1. 发布前检查清单

- [ ] 确认**不要**提交密钥：`.env`、真实客户密码、含敏感信息的交付包
- [ ] 确认 `node_modules/`、`out/`、`dist/` 已被忽略（仓库根目录与 `02-development/scopepack/.gitignore` 已配置）
- [ ] 阅读 [README.zh-CN.md](../README.zh-CN.md) / [README.en-US.md](../README.en-US.md)，按需补充截图或演示 GIF
- [ ] （可选）在仓库根目录添加 `LICENSE`（如 MIT），明确他人使用条款

---

## 2. 在 GitHub 创建空仓库

1. 登录 [GitHub](https://github.com)，点击 **New repository**。
2. 填写：
   - **Repository name**：例如 `ScopePack`
   - **Description**（建议英文，便于检索）：  
     `Local-first desktop app: contract scope → evidence → bilingual delivery package`
   - **Public**（作品集展示）或 **Private**（仅自己/客户可见）
3. **不要**勾选 “Add a README” / “Add .gitignore”（本地已有文档与忽略规则）。
4. 创建后记下仓库地址，例如：  
   `https://github.com/YOUR_USERNAME/ScopePack.git`

---

## 3. 本地首次提交与推送

在 PowerShell 中（路径按你的实际盘符调整）：

```powershell
cd D:\webdev\ScopePack

git add .
git status
```

确认 `git status` 中**没有** `node_modules`、`dist`、`out` 或大体积二进制。

```powershell
git commit -m "Initial commit: ScopePack product docs and desktop app v0.1"

git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/ScopePack.git
git push -u origin main
```

若远程默认分支是 `master`，可与 `main` 二选一，保持本地与 GitHub 设置一致即可。

### 使用 SSH（可选）

```powershell
git remote add origin git@github.com:YOUR_USERNAME/ScopePack.git
git push -u origin main
```

需在 GitHub **Settings → SSH and GPG keys** 中配置公钥。

---

## 4. 让仓库在 GitHub 上「好看、好懂」

GitHub 默认展示根目录 **README.md**。本仓库已提供：

| 文件 | 用途 |
| --- | --- |
| `README.md` | 双语入口 + 快速开始 + 文档链接 |
| `README.zh-CN.md` | 完整中文：项目是什么、如何操作 |
| `README.en-US.md` | 完整英文说明 |

### 建议设置的仓库元数据

在 GitHub 仓库页 **About**（右侧齿轮）：

- **Description**：与上面英文一句一致或更短
- **Website**：若有在线演示或文档站可填；否则可留空
- **Topics** 示例：`electron` `react` `typescript` `delivery` `freelance` `bilingual` `scope-management`

### 可选：添加截图

1. 在仓库中新建 `docs/images/`，放入应用截图（如启动页、映射工作台、导出结果目录）。
2. 在 `README.md` 中用相对路径引用：

```markdown
![ScopePack startup](./docs/images/startup.png)
```

---

## 5. 日常协作流程

```powershell
# 拉取最新
git pull origin main

# 修改后提交
git add .
git commit -m "feat: describe your change"
git push origin main
```

- **功能分支**（推荐）：`git checkout -b feature/export-options` → 开发 → push → 在 GitHub 开 **Pull Request**。
- **Issues**：记录 bug、V0.2 需求（如拖拽绑定证据、独立 Preflight 页）。

---

## 6. 只发布应用代码、不包含 01-product？

若希望 GitHub 上仅有可运行代码，可：

1. 单独为 `02-development/scopepack` 建仓库；或
2. 使用 [git subtree](https://git-scm.com/docs/git-subtree) / 子模块拆分。

当前 monorepo 结构（`01-product` + `02-development`）适合**产品 + 实现一体展示**，便于评审 PRD 与代码是否一致。

---

## 7. 发布 Release（安装包）

构建 Windows 安装包后：

```powershell
cd D:\webdev\ScopePack\02-development\scopepack
npm run dist:win
```

在 GitHub **Releases → Draft a new release**：

- **Tag**：如 `v0.1.0`
- 上传 `dist/` 下生成的 `.exe` 或安装程序
- Release notes 可摘录 `README.zh-CN.md` 中的 V0.1 能力列表

---

## 8. 常见问题

| 问题 | 处理 |
| --- | --- |
| `git push` 要求登录 | 使用 [GitHub CLI](https://cli.github.com/) `gh auth login`，或 Personal Access Token |
| 推送过大 | 检查是否误提交了 `node_modules` 或 `dist/`；用 `git rm -r --cached` 移除后重新提交 |
| 中文乱码 | 确保文件 UTF-8；PowerShell 可 `chcp 65001` |
| 私有仓库给客户看 | Settings → Collaborators 邀请只读，或打 Release 发安装包 |

完成推送后，将仓库 URL 放入简历或作品集即可。
