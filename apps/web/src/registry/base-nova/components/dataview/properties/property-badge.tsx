"use client";

import type { BadgeColor } from "@jingerpie/dataview-core";
import { Badge } from "@sparkyidea/ui/components/badge";
import type * as React from "react";
import { cn } from "@/lib/utils";
import { getBadgeVariant } from "@/registry/base-nova/lib/dataview/get-badge-variant";

type StockBadgeVariant =
  | "default"
  | "secondary"
  | "destructive"
  | "outline"
  | "ghost"
  | "link";

type PropertyBadgeSize = "sm" | "md" | "lg";

const STOCK_VARIANTS: ReadonlySet<string> = new Set<StockBadgeVariant>([
  "default",
  "secondary",
  "destructive",
  "outline",
  "ghost",
  "link",
]);

function isStockVariant(color: string): color is StockBadgeVariant {
  return STOCK_VARIANTS.has(color);
}

/** Colour classes for the `--badge-*` tones, layered over the stock Badge. */
const TONE_CLASSES: Record<string, string> = {
  gray: "bg-badge-gray text-badge-gray-foreground",
  "gray-subtle": "bg-badge-gray-subtle text-badge-gray-subtle-foreground",
  blue: "bg-badge-blue text-badge-blue-foreground",
  "blue-subtle": "bg-badge-blue-subtle text-badge-blue-subtle-foreground",
  purple: "bg-badge-purple text-badge-purple-foreground",
  "purple-subtle": "bg-badge-purple-subtle text-badge-purple-subtle-foreground",
  yellow: "bg-badge-yellow text-badge-yellow-foreground",
  "yellow-subtle": "bg-badge-yellow-subtle text-badge-yellow-subtle-foreground",
  red: "bg-badge-red text-badge-red-foreground",
  "red-subtle": "bg-badge-red-subtle text-badge-red-subtle-foreground",
  pink: "bg-badge-pink text-badge-pink-foreground",
  "pink-subtle": "bg-badge-pink-subtle text-badge-pink-subtle-foreground",
  green: "bg-badge-green text-badge-green-foreground",
  "green-subtle": "bg-badge-green-subtle text-badge-green-subtle-foreground",
  teal: "bg-badge-teal text-badge-teal-foreground",
  "teal-subtle": "bg-badge-teal-subtle text-badge-teal-subtle-foreground",
};

const SIZE_CLASSES: Record<PropertyBadgeSize, string> = {
  sm: "h-5 gap-1 px-1.5 text-xs",
  md: "h-7 gap-1 px-3 text-[13px]",
  lg: "h-8 gap-1.5 px-3 text-sm",
};

interface PropertyBadgeProps
  extends Omit<React.ComponentProps<typeof Badge>, "color" | "variant"> {
  /** Property colour: a `--badge-*` tone or a stock Badge variant. */
  color?: BadgeColor;
  size?: PropertyBadgeSize;
}

/**
 * Stock `Badge` with DataView property colours and sizes.
 */
function PropertyBadge({
  className,
  color,
  size = "sm",
  ...props
}: PropertyBadgeProps) {
  const resolved = getBadgeVariant(color);
  const variant = isStockVariant(resolved) ? resolved : "secondary";
  const toneClass = isStockVariant(resolved)
    ? undefined
    : (TONE_CLASSES[resolved] ?? TONE_CLASSES["gray-subtle"]);

  return (
    <Badge
      className={cn(
        "cn-dataview-badge",
        SIZE_CLASSES[size],
        toneClass,
        className
      )}
      data-slot="dataview-property-badge"
      variant={variant}
      {...props}
    />
  );
}

export { PropertyBadge, type PropertyBadgeProps };
