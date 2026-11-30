"use client";

import Image from "next/image";
import { BookMarked } from "lucide-react";
import {
  COVER_DISPLAY,
  resolveBookCoverSrc,
  type CoverDisplaySize,
} from "@/lib/coverImage";

interface BookCoverProps {
  title: string;
  coverId?: number;
  coverUrl?: string;
  size?: CoverDisplaySize;
  className?: string;
}

export function BookCover({
  title,
  coverId,
  coverUrl,
  size = "md",
  className = "",
}: BookCoverProps) {
  const dims = COVER_DISPLAY[size];
  const src = resolveBookCoverSrc(size, coverId, coverUrl);

  if (!src) {
    return (
      <div
        className={`flex shrink-0 items-center justify-center rounded-md border border-stone-300 bg-gradient-to-br from-amber-50 to-stone-200 text-center shadow-inner ${className}`}
        style={{ width: dims.w, height: dims.h }}
        aria-label={`Cover placeholder for ${title}`}
      >
        <div className="px-2">
          <BookMarked className="mx-auto mb-2 h-6 w-6 text-amber-900/50" />
          <p className="line-clamp-4 text-xs font-medium text-stone-700">
            {title}
          </p>
        </div>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={`Cover of ${title}`}
      width={dims.w}
      height={dims.h}
      className={`shrink-0 rounded-md object-cover shadow-md ${className}`}
      unoptimized
      sizes={`${dims.w}px`}
    />
  );
}