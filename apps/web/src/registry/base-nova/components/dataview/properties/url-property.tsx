"use client";

import type { UrlConfig } from "@jingerpie/dataview-core";
import { cn } from "@/lib/utils";

interface UrlPropertyProps {
  className?: string;
  config?: UrlConfig;
  value: string | null;
}

export function UrlProperty({
  className,
  value,
  config: { showFullUrl = false } = {},
}: UrlPropertyProps) {
  if (!value) {
    return null;
  }

  const url = String(value);

  let displayText = url;
  if (!showFullUrl) {
    try {
      const urlObj = new URL(url);
      displayText = urlObj.hostname.replace("www.", "");
    } catch {
      // If URL parsing fails, use truncated version
      displayText = url.length > 30 ? `${url.substring(0, 30)}...` : url;
    }
  }

  return (
    <a
      className={cn(
        "inline-flex items-center gap-1 text-sm hover:underline",
        className
      )}
      data-slot="dataview-property-url"
      href={url}
      onClick={(e) => e.stopPropagation()}
      rel="noopener noreferrer"
      target="_blank"
    >
      <span className="truncate">{displayText}</span>
    </a>
  );
}
