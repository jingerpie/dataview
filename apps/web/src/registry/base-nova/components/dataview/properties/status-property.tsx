"use client";

import type { StatusConfig } from "@jingerpie/dataview-core";
import { CircleDashed } from "lucide-react";
import { PropertyBadge } from "@/registry/base-nova/components/dataview/properties/property-badge";

interface StatusPropertyProps {
  config?: StatusConfig;
  size?: "sm" | "md" | "lg";
  value: string | null;
}

export function StatusProperty({ value, config, size }: StatusPropertyProps) {
  if (!value) {
    return null;
  }

  const stringValue = String(value);

  // Find which group this option belongs to
  const groupInfo = config?.groups?.find((g) =>
    g.options.includes(stringValue)
  );

  // Fallback: gray badge with default icon if no matching group found
  if (!groupInfo) {
    return (
      <PropertyBadge color="gray-subtle" size={size}>
        <CircleDashed className="size-3 text-current" />
        {stringValue}
      </PropertyBadge>
    );
  }

  const Icon = groupInfo.icon ?? CircleDashed;

  return (
    <PropertyBadge color={groupInfo.color} size={size}>
      <Icon className="size-3 text-current" />
      {stringValue}
    </PropertyBadge>
  );
}
