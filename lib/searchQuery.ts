/** Forgiving search query expansion for Open Library. */

const STOP_WORDS = new Set([
  "a",
  "an",
  "and",
  "for",
  "in",
  "of",
  "or",
  "the",
  "to",
]);

/** Common book-title typos / alternate spellings. */
const WORD_REPLACEMENTS: [RegExp, string][] = [
  [/\bstationary\b/gi, "stationery"],
  [/\bshoppe\b/gi, "shop"],
];

export function normalizeSearchTypos(query: string): string {
  let q = query;
  for (const [pattern, replacement] of WORD_REPLACEMENTS) {
    q = q.replace(pattern, replacement);
  }
  return q;
}

export function stripLikePrefix(query: string): string {
  const trimmed = query.trim();
  const m = trimmed.match(/^(?:books?\s+)?(?:like|similar\s+to)\s+(.+)$/i);
  return m ? m[1].trim() : trimmed;
}

export function withoutStopWords(query: string): string {
  const kept = query
    .split(/\s+/)
    .filter((w) => w.length > 0 && !STOP_WORDS.has(w.toLowerCase()));
  return kept.join(" ");
}

/**
 * Ordered list of queries to try; first hit with results wins.
 */
export function buildSearchAttempts(rawQuery: string): string[] {
  const base = stripLikePrefix(rawQuery.trim());
  if (!base) return [];

  const typoFixed = normalizeSearchTypos(base);
  const compact = withoutStopWords(typoFixed);
  const compactOriginal = withoutStopWords(base);

  const attempts: string[] = [];
  const seen = new Set<string>();

  const push = (q: string) => {
    const t = q.trim();
    if (!t) return;
    const key = t.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    attempts.push(t);
  };

  push(base);
  push(typoFixed);
  push(compact);
  push(compactOriginal);

  const titleWords = compact.split(/\s+/).filter((w) => w.length > 2);
  if (titleWords.length >= 2) {
    push(titleWords.map((w) => `title:${w}`).join(" "));
  }

  if (titleWords.length === 1 && titleWords[0].length >= 3) {
    push(`author_name:${titleWords[0]}`);
  }

  const authorTail =
    /(.+?)\s+((?:[a-z]+\s+){1,2}[a-z]+)$/i.exec(compact) ??
    /(.+?)\s+((?:[a-z]+\s+){1,2}[a-z]+)$/i.exec(typoFixed);
  if (authorTail) {
    const titlePart = authorTail[1].trim();
    const authorPart = authorTail[2].trim();
    if (titlePart.length > 2 && authorPart.length > 4) {
      push(`author_name:"${authorPart}" title:${titlePart}`);
    }
  }

  return attempts;
}

export function searchHintForQuery(query: string): string | undefined {
  if (/\bstationary\b/i.test(query)) {
    return 'Did you mean "stationery"? The novel is usually listed as The Stationery Shop.';
  }
  return undefined;
}