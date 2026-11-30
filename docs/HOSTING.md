# Host PageTurner on GitHub only (GitHub Pages)

PageTurner can run entirely on **GitHub Pages** — no Vercel or other host.

- **Code:** your GitHub repo (e.g. `minukm/PageTurner`)
- **Live app:** `https://minukm.github.io/PageTurner/` (replace with your username/repo name)

> Before this setup, `github.io/...` often showed only the **README**. After you enable the workflow below, it serves the **built Next.js app**. Search runs **in your browser** (Open Library, Google Books, etc.).

---

## One-time setup (on GitHub)

**If you still see only the README:** your GitHub repo probably has **only a few files** (README, `package.json`) and not the full `app/`, `components/`, and `.github/workflows` folders. From the **full project on your PC**, run:

```powershell
.\.agent-scripts\push-full-repo-to-github.ps1
```

1. Push this project to your repo (`main` branch) — **entire folder**, not just README.

2. On GitHub: open the repo → **Settings** → **Pages**

3. Under **Build and deployment**:
   - **Source:** **GitHub Actions** (not “Deploy from branch” with `/docs` — that only shows README text)

4. Push to `main` (or run the workflow manually: **Actions** → **Deploy GitHub Pages** → **Run workflow**)

5. Wait ~2–3 minutes. Open:
   - **`https://YOUR_GITHUB_USERNAME.github.io/YOUR_REPO_NAME/`**
   - Example: [https://minukm.github.io/PageTurner/](https://minukm.github.io/PageTurner/)

That URL is your app link — bookmark it or use **Install app** in Chrome on your phone.

---

## How it works

| Piece | Role |
|--------|------|
| `.github/workflows/deploy-github-pages.yml` | Builds the site on every push to `main` |
| `npm run build:gh-pages` | Static export into the `out/` folder |
| `next.config.ts` | Sets `basePath` to `/YourRepoName` so assets load on GitHub Pages |

**Local dev** (unchanged):

```powershell
npm install
npm run dev
```

Open `http://localhost:3000`

**Test GitHub Pages build locally** (optional):

```powershell
$env:GITHUB_PAGES = "true"
$env:GITHUB_REPOSITORY = "minukm/PageTurner"
npm run build:gh-pages
# Open `out/index.html` won't work fully — use `npx serve out` and visit /PageTurner/
```

---

## Updating the live site

```powershell
git add -A
git commit -m "Your change"
git push
```

GitHub Actions rebuilds; refresh the `github.io` URL after a minute or two.

---

## Android install

Use the same Pages URL in Chrome → **Install app**. For a Capacitor APK, set:

`CAPACITOR_SERVER_URL=https://YOUR_USER.github.io/YourRepo/`

See [ANDROID-INSTALL.md](./ANDROID-INSTALL.md).

---

## Troubleshooting

| Issue | Fix |
|--------|-----|
| Still see README only | **Pages → Source** must be **GitHub Actions**. Disable “Deploy from branch” if it was using `/` or `/docs`. |
| 404 on CSS/JS | Repo name must match URL (`/PageTurner` → repo `PageTurner`). Rename repo or set `NEXT_PUBLIC_REPO_NAME` in the workflow env. |
| Build fails in Actions | Open the failed run log; fix `npm run build` errors locally with `GITHUB_PAGES=true`. |
| Search empty in browser | Some networks block Open Library/Google; try another network or browser. |

---

## Why this is different from a plain HTML repo

PageTurner is built with **Next.js**. GitHub Pages only serves **static files**, so we:

- Export a static build (`out/`)
- Run book search **from the browser** (no `/api` on GitHub)

Your other GitHub projects may already be static HTML/React builds; this project needs this export step once, then it behaves like them.