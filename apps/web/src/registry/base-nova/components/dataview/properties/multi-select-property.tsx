"use client";

import type { MultiSelectConfig } from "@jingerpie/dataview-core";
import { cn } from "@/lib/utils";
import { PropertyBadge } from "@/registry/base-nova/components/dataview/properties/property-badge";

interface MultiSelectPropertyProps {
  className?: string;
  config?: MultiSelectConfig;
  size?: "sm" | "md" | "lg";
  value: string[];
}

export function MultiSelectProperty({
  className,
  value,
  config,
  size,
}: MultiSelectPropertyProps) {
  if (!value || (Array.isArray(value) && value.length === 0)) {
    return null;
  }

  const values = Array.isArray(value) ? value : [value];
  const options = config?.options ?? [];

  return (
    <div
      className={cn("flex flex-wrap gap-1", className)}
      data-slot="dataview-property-multi-select"
    >
      {values.map((val) => {
        const stringValue = String(val);
        const option = options.find((opt) => opt.value === stringValue);

        // If option not found, still render as badge with gray color
        if (!option) {
          return (
            <PropertyBadge color="gray-subtle" key={stringValue} size={size}>
              {stringValue}
            </PropertyBadge>
          );
        }

        return (
          <PropertyBadge color={option.color} key={option.value} size={size}>
            {option.name ?? option.value}
          </PropertyBadge>
        );
      })}
    </div>
  );
}
