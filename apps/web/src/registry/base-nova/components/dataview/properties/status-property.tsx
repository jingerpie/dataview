"use client";

import type { StatusConfig } from "@jingerpie/dataview-core";
import { CircleDashed } from "lucide-react";
import { PropertyBadge } from "@/registry/base-nova/components/dataview/properties/property-badge";

interface StatusPropertyProps {
  className?: string;
  config?: StatusConfig;
  size?: "sm" | "md" | "lg";
  value: string | null;
}

export function StatusProperty({
  className,
  value,
  config,
  size,
}: StatusPropertyProps) {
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
      <PropertyBadge
        className={className}
        color="gray-subtle"
        data-slot="dataview-property-status"
        size={size}
      >
        <CircleDashed className="size-3 text-current" />
        {stringValue}
      </PropertyBadge>
    );
  }

  const Icon = groupInfo.icon ?? CircleDashed;

  return (
    <PropertyBadge
      className={className}
      color={groupInfo.color}
      data-slot="dataview-property-status"
      size={size}
    >
      <Icon className="size-3 text-current" />
      {stringValue}
    </PropertyBadge>
  );
}
