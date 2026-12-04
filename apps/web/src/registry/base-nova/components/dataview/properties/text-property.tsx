"use client";

import { cn } from "@/lib/utils";

interface TextPropertyProps {
  className?: string;
  value: string | null;
  /**
   * Whether to wrap text instead of truncating
   * @default false
   */
  wrap?: boolean;
}

/**
 * Displays text values with optional truncation or wrapping
 * @param value - The text value to display
 * @param wrap - Whether to wrap text (default: false, truncates)
 * @returns Rendered text or empty value indicator
 */
export function TextProperty({
  className,
  value,
  wrap = false,
}: TextPropertyProps) {
  const text = value == null ? "" : String(value);

  if (!text) {
    return null;
  }

  return (
    <span
      className={cn(
        wrap ? "text-sm" : "block w-full truncate text-sm",
        className
      )}
      data-slot="dataview-property-text"
      title={text}
    >
      {text}
    </span>
  );
}
