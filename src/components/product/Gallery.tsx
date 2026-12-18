"use client";

/* Product image gallery: main stage + thumbnails (when multiple images). */
import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface GalleryProps {
  images: string[];
  alt: string;
}

export function Gallery({ images, alt }: GalleryProps) {
  const [active, setActive] = useState(0);
  const list = images.length > 0 ? images : ["/images/products/placeholder.jpg"];
  const current = list[Math.min(active, list.length - 1)];

  return (
    <div className="flex flex-col gap-3 lg:sticky lg:top-24">
      <div className="group relative aspect-square overflow-hidden rounded-3xl border border-line bg-surface">
        <Image
          src={current}
          alt={alt}
          width={800}
          height={800}
          priority
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
      </div>

      {list.length > 1 && (
        <div className="flex gap-2 overflow-x-auto">
          {list.map((src, i) => (
            <button
              key={src + i}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`View image ${i + 1}`}
              className={cn(
                "relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition",
                i === active ? "border-gold" : "border-line hover:border-gold/40",
              )}
            >
              <Image src={src} alt="" fill sizes="64px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
