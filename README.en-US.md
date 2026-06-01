# ScopePack — Project Overview & User Guide (English)

[中文](./README.zh-CN.md) · [Repository home](./README.md) · [GitHub setup](./docs/GITHUB_SETUP.en-US.md)

---

## 1. What is ScopePack?

**ScopePack** is a **local-first desktop application** (Electron + React + SQLite) built for **website project delivery**. It addresses a common dispute: not whether something was delivered, but whether **delivery matches the contracted scope—and whether you can prove it**.

### One-liner

Structure your contract scope list, bind local delivery evidence, generate bilingual delivery documents in one click, and export a standardized package with an audit trail.

### Who is it for?

- Freelancers and small studios delivering websites or admin panels
- Teams that hand off source code, deploy notes, acceptance checklists, credentials, and scope traceability
- Anyone who wants **consistent package structure** and **zh-CN / en-US docs** that stay in sync

### What V0.1 includes

| Capability | Description |
| --- | --- |
| Projects | Create, open, archive; store client, live URL, vendor metadata |
| Scope items | Manual CRUD or import/export via `scope.csv` |
| Mapping workbench | Link local files/folders as evidence per scope item; set purpose (source, deploy, docs, proof, etc.) |
| Preflight | Pre-export checks (e.g. rule R1: “delivered” requires at least one evidence) |
| Export package | Fixed four-folder layout + 8 Mustache-rendered bilingual Markdown files + manifest & record |
| History | Past exports for dispute resolution and audit |

### Out of scope for V0.1

- No GitHub / Notion / Jira integration (no login, no third-party APIs)
- No contract PDF/Word parsing (scope via CSV or manual entry)
- No auto-upload or auto-push (local export only)

---

## 2. Repository layout

| Path | Contents |
| --- | --- |
| `01-product/` | One-pager, PRD, prototype specs, delivery templates, sample `scope.csv` |
| `02-development/scopepack/` | Runnable desktop app source |
| `02-development/scopepack/templates/` | Mustache templates used at export time |
| `docs/` | GitHub publishing and collaboration notes |

Application data (SQLite, project files) lives on the **local machine** and is **not** committed to this repository.

---

## 3. Install & run

### Requirements

- **Node.js** 18+
- **npm**
- Dev: Windows or macOS; installers via `dist:win` / `dist:mac`

### Development

```bash
cd 02-development/scopepack
npm install
npm run dev
```

After changing **main process** or **preload**, fully quit Electron and run `npm run dev` again (renderer HMR does not reload preload).

### Typecheck & production preview

```bash
npm run typecheck
npm run build
npm run preview
```

### Build installers

```bash
npm run dist:win   # Windows NSIS → under dist/
npm run dist:mac   # macOS DMG
```

If the packaged app shows a blank window, set `SCOPEPACK_DEVTOOLS=1` before launching the executable.

See [DEV_GUIDE.md](./02-development/scopepack/DEV_GUIDE.md) for architecture and IPC channels.

---

## 4. End-to-end user workflow

### Step 1: Create a project

1. Launch ScopePack on the **startup** page (recent projects).
2. **New project** wizard:
   - Required: client name, project name
   - Optional: live/staging URLs, vendor contact, env requirements, deploy steps (fed into export templates)
3. You land on the **scope items** page.

### Step 2: Maintain scope items

**Option A — Manual**

Add items with `id`, `title`, `contract_ref`, `acceptance` (use `;` for multiple clauses), and `status` (`not_started`, `in_progress`, `delivered`, etc.).

**Option B — CSV import**

1. Use `01-product/04_Templates/scope.csv` as a reference.
2. Pick a file in-app, preview parsing, then commit import.

You can export scope back to CSV for backup or client alignment.

### Step 3: Bind evidence (mapping workbench)

1. Open the **mapping workbench** (three-column UI).
2. Select a scope item on the left.
3. In the center panel, add **evidence**:
   - Local **file** or **folder** (originals are never moved or deleted)
   - Purpose: `source`, `deploy_script`, `docs`, `proof`, `other`
4. Before setting status to `delivered`, attach **at least one** evidence (rule R1).

### Step 4: Preflight before export

1. Open the **export** modal.
2. Run **Preflight** and fix R1/R2/R3 issues (missing evidence, acceptance, or contract refs).
3. Proceed when checks pass.

### Step 5: Export the delivery package

1. Choose evidence roots, destination folder, version, and related options.
2. Confirm export; review runs on the **history** page and open the output folder.

### Step 6: Hand off to the client

Suggested root folder name: `{project_name}_{version}_{export_date}`.

```
01_Source/     # Source code
02_Deploy/     # Deploy scripts & notes
03_Docs/       # Bilingual README, acceptance, scope table, credentials handoff, manifest, record
04_Proof/      # Screenshots, build artifacts, etc.
```

Generated docs include e.g. `README.en-US.md`, `SCOPE_TABLE.zh-CN.md`. See `01-product/02_PRD/Delivery_Package_Spec_V0.1.zh-CN.md` (Chinese spec, structure is language-neutral).

### Typical scenarios

| Scenario | Action |
| --- | --- |
| Pre-delivery QA | Bind evidence → Preflight → export |
| Scope dispute | Open history → re-export scope table or share `DELIVERY_RECORD.json` |
| Repeat engagement | Ship `scope.csv` inside the package as the scope baseline |

---

## 5. scope.csv format

```csv
id,title,contract_ref,acceptance,status
F-001,Homepage redesign,Contract §3.1,Homepage reachable in production,not_started
F-002,User login,Contract §3.2,Register/login/logout works,in_progress
```

- Header row is required; at least one data row after the header.
- Column names must match the template.

---

## 6. Product documentation index

| Document | Description |
| --- | --- |
| [ScopePack_OnePager.en-US.md](./01-product/01_Product_OnePager/ScopePack_OnePager.en-US.md) | Product one-pager |
| [PRD_V0.1.zh-CN.md](./01-product/02_PRD/PRD_V0.1.zh-CN.md) | Full PRD (Chinese) |
| [Delivery_Package_Spec_V0.1.zh-CN.md](./01-product/02_PRD/Delivery_Package_Spec_V0.1.zh-CN.md) | Package folder spec |

---

## 7. Publish to GitHub

See [docs/GITHUB_SETUP.en-US.md](./docs/GITHUB_SETUP.en-US.md) for creating a remote repo, first push, and presentation tips.

---

## 8. Feedback & contributions

- Use GitHub **Issues** for bugs and ideas.
- Code: fork → branch → pull request; run `npm run typecheck` under `02-development/scopepack` before submitting.
