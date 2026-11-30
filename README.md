# PageTurner

Mood and gem-based book discovery (MVP in progress). See [Spec.md](./Spec.md) for the full product spec.

> **Live app on GitHub Pages:** after you enable **Settings → Pages → GitHub Actions**, your link is  
> `https://YOUR_USERNAME.github.io/YOUR_REPO_NAME/` (see [docs/HOSTING.md](./docs/HOSTING.md)).  
> If you only see this README text, Pages is still serving docs instead of the built app — switch the source to **GitHub Actions**.

## Stack

- Next.js (App Router), TypeScript, Tailwind CSS v4, Lucide React
- Federated search: [Open Library](https://openlibrary.org/developers/api), Google Books, Internet Archive, and `data/supplementalCatalog.json` (see [docs/CATALOG.md](./docs/CATALOG.md))

## Getting started

PageTurner is a **Next.js web app** — it only appears in the browser after the dev server is running (opening `app/page.tsx` in the editor does not show the UI).

**Windows (if `npm` / `node` is not recognized):**

```powershell
cd "d:\work_dsk\Delmiaworks - 2026\Projects\Cursor App1.0\PageTurner"
.\.agent-scripts\start-dev.ps1
```

**Or** add `C:\Program Files\nodejs` to your PATH, then:

```bash
npm install
npm run dev
```

Open **http://localhost:3000** in Chrome, Edge, or Firefox (not a local file path).

**Android phone:** see [docs/ANDROID-INSTALL.md](./docs/ANDROID-INSTALL.md) (install from Chrome after deploy, or build an APK with Capacitor).

## Project layout (MVP)

| Path | Purpose |
|------|---------|
| `lib/openLibrary.ts` | Search, mood queries, hidden gems, work details, cover URLs |
| `lib/discovery.ts` | Classics / modern / hidden gem / quick-read filters |
| `data/moods.ts` | Six mood cards → Open Library query terms |
| `data/curatedPicks.json` | 18 community picks with “why readers love it” notes |
| `lib/curated.ts` | Helpers to map curated JSON → book records |

## Build order (from spec)

1. ✅ Scaffold + Open Library + curated data
2. ✅ Home view (mood cards, filters, grid)
3. ✅ Book detail modal + My Shelf (`localStorage`)
4. ✅ Responsive layout, skeletons, cover placeholders