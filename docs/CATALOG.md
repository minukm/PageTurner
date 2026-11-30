# How PageTurner finds books (and how to add new ones)

PageTurner is **not** a bookstore. It helps readers **choose what to read next** by merging several book databases in one search—similar in spirit to Google, but focused on **books only**.

## What search queries today

Every header search runs **in parallel**:

| Source | What it covers |
|--------|----------------|
| **Google Books** | Commercial catalog, **new releases**, ISBNs, many regional publishers |
| **Open Library** | Millions of open-catalog works, ratings, editions |
| **Internet Archive** | Digitized texts and many titles not yet on Open Library |
| **PageTurner index** (`data/supplementalCatalog.json`) | Brand-new or hard-to-find titles (e.g. 2026 memoirs) |

Results are merged and deduplicated. No single source lists every book on the internet; together they get much closer.

### Optional: wider Google coverage

Copy `.env.example` to `.env.local` and set `GOOGLE_BOOKS_API_KEY` (Google Cloud Books API). Without it, Google may rate-limit heavy use.

## How recently launched books appear

1. **Automatic** — Google Books `orderBy=newest` bias is mixed into search; `GET /api/discover?mode=newReleases` returns a new-release shelf.
2. **Manual index** — Add an entry to `data/supplementalCatalog.json` when a title is missing everywhere else (takes effect on next deploy / dev restart).

### Adding a book to the PageTurner index

Edit `data/supplementalCatalog.json`:

```json
{
  "id": "unique-slug",
  "title": "Short Title",
  "subtitle": "Optional Subtitle",
  "authors": ["Author Name"],
  "publishYear": 2026,
  "pageCount": 400,
  "isbn13": "9780000000000",
  "categories": ["memoir", "nonfiction"],
  "searchAliases": ["common typos", "author title combos"],
  "whyReadThis": "1–2 sentences to help someone decide.",
  "description": "Longer synopsis for the detail modal."
}
```

Include **search aliases** (how people actually type the query).

### Lookup helper script

From the project folder (Node on PATH):

```powershell
.\.agent-scripts\lookup-book.ps1 -Query "Belonging Sonia Gandhi"
```

Prints a JSON stub you can paste into `supplementalCatalog.json`.

## What “search the whole internet” would require

A literal clone of Google Search for arbitrary pages is **not** free or unlimited: it needs a paid **web search API** (Google Programmable Search, Bing, Brave, etc.) plus parsing to detect book pages—a different product.

PageTurner’s model is the practical middle ground: **federated book APIs** + your **curated index** for gaps.