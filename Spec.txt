# Project Spec: PageTurner — Mood & Gem-Based Book Discovery Web App

## 1. Overview & Goal
Build a responsive, beginner-friendly web application for book lovers to discover books without needing to know traditional genres. Users can explore by mood/vibe, toggle between timeless classics, modern bestsellers, and hidden gems, and save books to a personal reading list.

## 2. Tech Stack & Architecture
- **Frontend:** Next.js (App Router) with React, Tailwind CSS, and Lucide React icons (or Vite + React + Tailwind if simpler).
- **Data Source:** Open Library Search & Subjects API (`https://openlibrary.org` and `https://openlibrary.org{subject}.json`) — requires **no API keys** and provides covers, ratings, publication years, edition counts, and reader tags.
- **Persistence:** `localStorage` for the user's "Want to Read" shelf and liked recommendations (no backend or auth required for MVP).

## 3. Core Discovery Modes (User Flows)

### A. "I Don't Know What I Want" — Mood & Vibe Finder
Instead of standard genre dropdowns, present clickable mood/vibe cards on the home screen that map to curated Open Library subject/keyword queries:
1. **"Cozy & Comforting"** -> maps to queries like `cozy`, `friendship`, `small town`, `heartwarming`
2. **"Mind-Bending & Clever"** -> maps to `philosophical`, `time travel`, `psychological`, `unreliable narrator`
3. **"Fast-Paced Page-Turner"** -> maps to `suspense`, `survival`, `heist`, `mystery`
4. **"Emotional & Tear-Jerker"** -> maps to `grief`, `family saga`, `coming of age`, `love`
5. **"Dark & Atmospheric"** -> maps to `gothic`, `folk horror`, `noir`, `haunted`
6. **"Short & Punchy (< 250 pages)"** -> filters results where `number_of_pages_median <= 250`

### B. Era & Popularity Filter Toggles
Users can combine any mood or search query with three discovery lenses:
1. **Timeless Classics:** Filter books published before `1980` with high edition counts (`edition_count >= 20`).
2. **Modern Crowd-Pleasers:** Filter books published `2010–present` sorted by high ratings/reader counts.
3. **Hidden Gems (Underrated Reads):** Filter books with high average ratings (`ratings_average >= 4.0`) but low mainstream popularity (`ratings_count` between `15` and `500`, and `edition_count <= 10`) to surface lesser-known quality reads.

### C. "Books Like..." & Reader Favorites
- **Search by Book or Vibe:** A forgiving search bar where typing a book title, author, or plain-English phrase (e.g., *"books about lonely astronauts"* or *"like The Alchemist"*) queries Open Library and displays matching titles.
- **Community Picks Shelf:** A curated static JSON array (`data/curatedPicks.json`) of 15–20 hand-picked books across Classics, Modern Hits, and Hidden Gems, each tagged with a short **"Why readers love it"** note (1–2 sentences) so the home page feels rich immediately on load.

## 4. UI / UX Layout & Components

1. **Header & Navigation:**
   - App logo (`PageTurner`), Search Bar, and a **"My Shelf (count)"** drawer/modal button.
2. **Hero Discovery Section:**
   - Clean headline: *"Find your next great read—no genre expertise required."*
   - Grid of 6 interactive **Mood Cards** + a **"Surprise Me (Hidden Gem)"** button that picks a random high-rated, low-edition book.
3. **Filter Bar (Sticky above results):**
   - Segmented control: `All` | `Classics` | `Modern Hits` | `Hidden Gems`
   - Quick toggles: `Quick Reads (< 250p)` | `Highly Rated (4.0+)`
4. **Book Card Component:**
   - Book cover image (fetched via `https://openlibrary.org{cover_i}-M.jpg` with a clean typography fallback cover if `cover_i` is missing).
   - Title, Author, First Publish Year, and Page Count.
   - Smart Badges: e.g., `💎 Hidden Gem`, `🏛️ Classic`, `🔥 Reader Favorite`.
   - Actions: **"Why Read This"** (opens detail modal) and **"+ Save to Shelf"** (heart/bookmark toggle).
5. **Book Detail Modal:**
   - Larger cover, full description (fetched from `/works/{work_id}.json`), subjects/vibe tags, reader rating, and a **"Find Similar Vibes"** button that runs a search using that book's top subject tags.
6. **My Shelf Drawer:**
   - Slide-over panel showing saved books stored in `localStorage`, with status tags (`Want to Read`, `Finished`) and a button to clear or export the list as Markdown/text.

## 5. Edge Cases & Polish
- **Missing Covers/Descriptions:** Gracefully render a styled book-spine placeholder card when Open Library lacks a cover ID or synopsis.
- **Loading & Empty States:** Show skeleton cards while fetching from Open Library, and a helpful "Broaden filters" button if a Hidden Gem + Mood combination returns zero results.
- **Debounced Search:** Debounce search bar input by `400ms` to avoid spamming the Open Library API.

## 6. Build Order for Cursor
1. Scaffold project with Tailwind CSS and Lucide icons.
2. Create `data/curatedPicks.json` and the Open Library API helper (`lib/openLibrary.ts`) with logic for Classics, Modern, and Hidden Gems filtering.
3. Build the Home view with Mood Cards, Filter Bar, and Book Grid.
4. Add the Book Detail Modal (fetching work descriptions) and the `localStorage` My Shelf drawer.
5. Verify responsive mobile layout and fallback states for missing book covers.
