import type { BookRecord } from "./types";

interface IaDoc {
  identifier?: string;
  title?: string;
  creator?: string | string[];
  year?: string;
  date?: string;
  description?: string;
}

interface IaSearchResponse {
  response?: {
    numFound?: number;
    docs?: IaDoc[];
  };
}

function creators(doc: IaDoc): string[] {
  if (!doc.creator) return [];
  return Array.isArray(doc.creator) ? doc.creator : [doc.creator];
}

function yearFromDoc(doc: IaDoc): number | undefined {
  const raw = doc.year ?? doc.date;
  if (!raw) return undefined;
  const y = parseInt(String(raw).slice(0, 4), 10);
  return Number.isFinite(y) ? y : undefined;
}

export function mapIaDocToBook(doc: IaDoc): BookRecord | null {
  if (!doc.identifier || !doc.title) return null;
  return {
    workKey: `archive:${doc.identifier}`,
    title: doc.title,
    authors: creators(doc),
    firstPublishYear: yearFromDoc(doc),
    coverUrl: `https://archive.org/services/img/${encodeURIComponent(doc.identifier)}`,
    source: "internetarchive",
    description:
      typeof doc.description === "string"
        ? doc.description.slice(0, 500)
        : undefined,
  };
}

export async function searchInternetArchive(
  query: string,
  rows = 25
): Promise<BookRecord[]> {
  const q = `mediatype:texts AND (${query.trim()})`;
  const url = new URL("https://archive.org/advancedsearch.php");
  url.searchParams.set("q", q);
  url.searchParams.set("fl[]", "identifier,title,creator,year,date,description");
  url.searchParams.set("rows", String(rows));
  url.searchParams.set("page", "1");
  url.searchParams.set("output", "json");

  try {
    const res = await fetch(url.toString(), {
      headers: { Accept: "application/json" },
      next: { revalidate: 3600 },
    });
    if (!res.ok) return [];

    const data = (await res.json()) as IaSearchResponse;
    return (data.response?.docs ?? [])
      .map(mapIaDocToBook)
      .filter((b): b is BookRecord => b !== null);
  } catch {
    return [];
  }
}

export async function fetchArchiveDetails(identifier: string): Promise<{
  description?: string;
  subjects?: string[];
  title?: string;
}> {
  try {
    const res = await fetch(
      `https://archive.org/metadata/${encodeURIComponent(identifier)}`,
      { next: { revalidate: 86400 } }
    );
    if (!res.ok) return {};
    const data = (await res.json()) as {
      metadata?: {
        title?: string;
        description?: string;
        subject?: string | string[];
      };
    };
    const meta = data.metadata;
    if (!meta) return {};
    const subjects = meta.subject
      ? Array.isArray(meta.subject)
        ? meta.subject
        : [meta.subject]
      : undefined;
    return {
      title: meta.title,
      description: meta.description,
      subjects,
    };
  } catch {
    return {};
  }
}