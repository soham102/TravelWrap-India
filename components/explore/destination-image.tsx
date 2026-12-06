import Image from "next/image";
import { photoFor } from "@/lib/tourism/destinations";
import { cn } from "@/lib/utils";

/** Optimised destination photo (self-hosted Wikimedia Commons image) with a graceful gradient fallback. */
export function DestinationImage({
  slug,
  alt,
  sizes = "(min-width: 1024px) 33vw, 100vw",
  priority,
  className,
}: {
  slug: string;
  alt: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
}) {
  const photo = photoFor(slug);
  if (!photo)
    return (
      <div
        aria-hidden
        className={cn("absolute inset-0 bg-gradient-to-br from-jungle-600 via-navy-800 to-navy-950", className)}
      />
    );
  return (
    <Image
      src={photo.src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      className={cn("object-cover", className)}
    />
  );
}

export function PhotoCredit({ slug, className }: { slug: string; className?: string }) {
  const photo = photoFor(slug);
  if (!photo) return null;
  return (
    <p className={cn("text-[11px] leading-snug", className)}>
      Photo:{" "}
      <a href={photo.source} target="_blank" rel="noopener noreferrer" className="underline decoration-dotted underline-offset-2">
        {photo.author.length > 60 ? photo.author.slice(0, 57) + "…" : photo.author}
      </a>{" "}
      / Wikimedia Commons ·{" "}
      {photo.licenseUrl ? (
        <a href={photo.licenseUrl} target="_blank" rel="noopener noreferrer license" className="underline decoration-dotted underline-offset-2">
          {photo.license}
        </a>
      ) : (
        photo.license
      )}
    </p>
  );
}
