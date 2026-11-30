import { getCoverUrl } from "./openLibrary";

/** Prefer larger Google Books cover URLs than default thumbnails. */
export function upgradeGoogleCoverUrl(url: string): string {
  let u = url.replace(/^http:\/\//i, "https://");

  if (u.includes("books.google")) {
    u = u.replace(/([?&])zoom=\d+/i, "$1zoom=3");
    if (!/[?&]zoom=/i.test(u)) {
      u += (u.includes("?") ? "&" : "?") + "zoom=3";
    }
    u = u.replace(/&edge=curl/gi, "");
  }

  return u;
}

export function upgradeCoverUrl(url: string): string {
  if (
    url.includes("books.google") ||
    url.includes("googleusercontent.com")
  ) {
    return upgradeGoogleCoverUrl(url);
  }
  return url.replace(/^http:\/\//i, "https://");
}

export type CoverDisplaySize = "sm" | "md" | "lg";

/** Open Library size token — fetch above display pixels for sharp on retina. */
const OL_SIZE: Record<CoverDisplaySize, "M" | "L"> = {
  sm: "M",
  md: "L",
  lg: "L",
};

export const COVER_DISPLAY = {
  sm: { w: 80, h: 120 },
  md: { w: 140, h: 210 },
  lg: { w: 200, h: 300 },
} as const;

export function resolveBookCoverSrc(
  size: CoverDisplaySize,
  coverId?: number,
  coverUrl?: string
): string | null {
  const fromOpenLibrary = getCoverUrl(coverId, OL_SIZE[size]);
  if (fromOpenLibrary) {
    return fromOpenLibrary;
  }
  if (coverUrl) {
    return upgradeCoverUrl(coverUrl);
  }
  return null;
}