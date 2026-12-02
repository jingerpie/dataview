"use client";

import type { SelectConfig } from "@jingerpie/dataview-core";
import { PropertyBadge } from "@/registry/base-nova/components/dataview/properties/property-badge";

interface SelectPropertyProps {
  config?: SelectConfig;
  size?: "sm" | "md" | "lg";
  value: string | null;
}

/**
 * Displays single-select values as styled badges
 * Automatically generates badge colors from config options
 * @param value - The selected value
 * @param config - Select configuration with options
 * @returns Colored badge with option label
 */
export function SelectProperty({ value, config, size }: SelectPropertyProps) {
  if (!value) {
    return null;
  }

  const stringValue = String(value);
  const option = config?.options?.find((opt) => opt.value === stringValue);

  // If option not found, still render as badge with gray color
  if (!option) {
    return (
      <PropertyBadge color="gray-subtle" size={size}>
        {stringValue}
      </PropertyBadge>
    );
  }

  return (
    <PropertyBadge color={option.color} size={size}>
      {option.name ?? option.value}
    </PropertyBadge>
  );
}
