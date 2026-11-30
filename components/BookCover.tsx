"use client";

import Image from "next/image";
import { BookMarked } from "lucide-react";
import { getCoverUrl } from "@/lib/openLibrary";

interface BookCoverProps {
  title: string;
  coverId?: number;
  coverUrl?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeMap = {
  sm: { w: 80, h: 120, img: "S" as const },
  md: { w: 140, h: 210, img: "M" as const },
  lg: { w: 200, h: 300, img: "L" as const },
};

export function BookCover({
  title,
  coverId,
  coverUrl,
  size = "md",
  className = "",
}: BookCoverProps) {
  const dims = sizeMap[size];
  const src = coverUrl ?? getCoverUrl(coverId, dims.img);

  if (!src) {
    return (
      <div
        className={`flex items-center justify-center rounded-md border border-stone-300 bg-gradient-to-br from-amber-50 to-stone-200 text-center shadow-inner ${className}`}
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
      className={`rounded-md object-cover shadow-md ${className}`}
      unoptimized
    />
  );
}