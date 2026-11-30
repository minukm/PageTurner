# Upload PageTurner when you only use GitHub in the browser

The **Upload files** button cannot replace a full project in one go if you only add loose files. You need **either** a small push from your PC **or** GitHub Desktop.

---

## Option A — Easiest (Cursor terminal, ~2 minutes)

You do **not** need the GitHub Desktop app. **Git is already on your PC** (we used it to save the project).

1. In **Cursor**, open terminal: **Terminal → New Terminal**
2. Paste and run:

```powershell
cd "d:\work_dsk\Delmiaworks - 2026\Projects\Cursor App1.0\PageTurner"
git push -u origin main
```

3. Sign in when the browser opens, or use your GitHub **token** as the password ([create token](https://github.com/settings/tokens) → scope **repo**).

4. On GitHub.com → **minukm/PageTurner** → check you see folders **`app`**, **`components`**, **`lib`**, **`.github`**.

5. **Settings → Pages → Source: GitHub Actions** → wait for green **Actions** run → open `https://minukm.github.io/PageTurner/`

---

## Option B — GitHub Desktop (if you prefer buttons)

1. Install [GitHub Desktop](https://desktop.github.com/) (free).
2. **File → Add local repository** → choose  
   `d:\work_dsk\Delmiaworks - 2026\Projects\Cursor App1.0\PageTurner`
3. If it says “not a git repository”, choose **create a repository** here (it should already be a repo).
4. **Repository → Repository settings → Remote** should point to `minukm/PageTurner`.
5. Click **Push origin** (or **Publish repository**).
6. Same Pages steps as in Option A.

---

## Option C — GitHub website only (drag folders, tedious)

Only if you cannot use Option A or B.

**Do not upload:** `node_modules`, `.next`, `out` (too large / not needed).

On [github.com/minukm/PageTurner](https://github.com/minukm/PageTurner) → **Add file → Upload files**:

Drag **one folder at a time** from your PC (Chrome/Edge usually accept folder drag):

| Drag this folder |
|------------------|
| `app` |
| `components` |
| `data` |
| `docs` |
| `lib` |
| `public` |
| `android` (optional) |
| `.agent-scripts` (show hidden folders in Windows if needed) |

Then upload **root files** (Upload files again):  
`package.json`, `package-lock.json`, `next.config.ts`, `tsconfig.json`, `postcss.config.mjs`, `eslint.config.mjs`, `capacitor.config.ts`, `README.md`, `.gitignore`, `AGENTS.md`, `Spec.md`

**Hidden folder `.github` (required for deploy):**

1. In File Explorer: **View → Show → Hidden items**
2. Drag folder **`.github`** (contains `workflows/deploy-github-pages.yml`)

Commit each batch with a message like “Add app folder”.

Then: **Settings → Pages → GitHub Actions** and run the deploy workflow.

---

## Why a single `app` upload is not enough

PageTurner needs **`components`**, **`lib`**, **`data`**, **`package.json`**, and **`.github/workflows`** together. The live site is built from the **whole** project, not only `app/`.