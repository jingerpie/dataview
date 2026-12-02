"use client";

import type { ResolvedShowName } from "@jingerpie/dataview-core";
import { cn } from "@/lib/utils";

interface PropertyNameLabelProps {
  className?: string;
  name: string;
  resolved: ResolvedShowName;
}

/**
 * PropertyNameLabel - the muted name shown next to a property value.
 * Horizontal layouts keep it on one line so the value gets the remaining width.
 */
export function PropertyNameLabel({
  className,
  name,
  resolved,
}: PropertyNameLabelProps) {
  return (
    <span
      className={cn(
        "text-muted-foreground text-xs",
        resolved.layout === "horizontal" && "shrink-0 whitespace-nowrap",
        className
      )}
      data-slot="dataview-property-name-label"
    >
      {name}
    </span>
  );
}
