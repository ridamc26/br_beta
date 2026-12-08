import fs from "node:fs";
import path from "node:path";
import Image from "next/image";
import type { ReactNode } from "react";

/**
 * Shows a photo from /public if it exists, otherwise a designed fallback.
 * Drop real showroom photos into /public/photos/ with the expected file name
 * and they appear on the next deploy. No code changes needed.
 */
export function photoExists(src: string) {
  try {
    return fs.existsSync(path.join(process.cwd(), "public", src));
  } catch {
    return false;
  }
}

export function Photo({
  src,
  alt,
  fallback,
  className = "",
  priority = false,
  sizes = "(min-width: 1024px) 50vw, 100vw",
}: {
  src: string;
  alt: string;
  fallback: ReactNode;
  className?: string;
  priority?: boolean;
  sizes?: string;
}) {
  if (!photoExists(src)) return <>{fallback}</>;
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <Image src={src} alt={alt} fill priority={priority} sizes={sizes} className="object-cover" />
    </div>
  );
}
