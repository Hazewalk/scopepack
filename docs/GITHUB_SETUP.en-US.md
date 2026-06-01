# Publishing ScopePack to GitHub (English)

[中文](./GITHUB_SETUP.zh-CN.md) · [Project guide](../README.en-US.md)

This guide walks you through **creating a GitHub repository, the first push, and making the repo easy to understand** for portfolios and collaboration.

---

## 1. Pre-flight checklist

- [ ] Do not commit secrets: `.env`, real client passwords, or sensitive delivery packages
- [ ] Ensure `node_modules/`, `out/`, and `dist/` are ignored (root and `02-development/scopepack/.gitignore`)
- [ ] Review [README.zh-CN.md](../README.zh-CN.md) and [README.en-US.md](../README.en-US.md); add screenshots or a short demo GIF if helpful
- [ ] (Optional) Add a root `LICENSE` (e.g. MIT) before going public

---

## 2. Create an empty repository on GitHub

1. Sign in to [GitHub](https://github.com) and click **New repository**.
2. Set:
   - **Repository name**: e.g. `ScopePack`
   - **Description**:  
     `Local-first desktop app: contract scope → evidence → bilingual delivery package`
   - **Public** (portfolio) or **Private**
3. Do **not** initialize with README or .gitignore (this repo already has them).
4. Copy the remote URL, e.g. `https://github.com/YOUR_USERNAME/ScopePack.git`

---

## 3. First commit and push (local)

From PowerShell (adjust the drive/path if needed):

```powershell
cd D:\webdev\ScopePack

git add .
git status
```

Verify that `node_modules`, `dist`, `out`, and large binaries are **not** listed.

```powershell
git commit -m "Initial commit: ScopePack product docs and desktop app v0.1"

git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/ScopePack.git
git push -u origin main
```

Use `master` instead of `main` only if that matches your GitHub default branch.

### SSH (optional)

```powershell
git remote add origin git@github.com:YOUR_USERNAME/ScopePack.git
git push -u origin main
```

Configure your public key under GitHub **Settings → SSH and GPG keys**.

---

## 4. Make the repo easy to scan on GitHub

GitHub renders the root **README.md** on the home page. This project includes:

| File | Role |
| --- | --- |
| `README.md` | Bilingual hub, quick start, doc links |
| `README.zh-CN.md` | Full Chinese overview and user guide |
| `README.en-US.md` | Full English overview and user guide |

### Repository About section

- **Description**: short English tagline (see above)
- **Website**: demo or docs URL if you have one
- **Topics**: `electron`, `react`, `typescript`, `delivery`, `freelance`, `bilingual`, `scope-management`

### Optional screenshots

1. Add images under `docs/images/`.
2. Reference them from `README.md`:

```markdown
![ScopePack startup](./docs/images/startup.png)
```

---

## 5. Day-to-day workflow

```powershell
git pull origin main

git add .
git commit -m "feat: short description of change"
git push origin main
```

- Prefer feature branches: `git checkout -b feature/export-options` → PR on GitHub.
- Track bugs and V0.2 ideas in **Issues**.

---

## 6. App-only repo vs. monorepo

This repository includes:

- `01-product/` — PRD, specs, templates  
- `02-development/scopepack/` — runnable app  

That layout is ideal when you want **product and implementation in one place**. For code-only repos, create a separate project for `02-development/scopepack` or use subtree/submodule splits.

---

## 7. GitHub Releases (installers)

```powershell
cd D:\webdev\ScopePack\02-development\scopepack
npm run dist:win
```

On GitHub: **Releases → Draft a new release**

- **Tag**: e.g. `v0.1.0`
- Attach the installer from `dist/`
- Release notes: summarize V0.1 capabilities from the README files

---

## 8. Troubleshooting

| Issue | Fix |
| --- | --- |
| Push auth fails | `gh auth login` or a Personal Access Token |
| Huge push rejected | Remove `node_modules` / `dist` from git history; fix `.gitignore` |
| Encoding issues | Save docs as UTF-8 |
| Share with client privately | Private repo + collaborator, or ship a Release binary only |

After the first push, link the repository URL from your portfolio or resume.
