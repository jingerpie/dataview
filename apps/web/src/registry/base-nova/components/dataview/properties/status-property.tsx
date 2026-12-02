"use client";

import type { StatusConfig } from "@jingerpie/dataview-core";
import { PropertyBadge } from "@/registry/base-nova/components/dataview/properties/property-badge";
import { StatusIcon } from "@/registry/base-nova/lib/dataview/property-icons";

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
        <StatusIcon className="size-3 text-current" />
        {stringValue}
      </PropertyBadge>
    );
  }

  return (
    <PropertyBadge
      className={className}
      color={groupInfo.color}
      data-slot="dataview-property-status"
      size={size}
    >
      <StatusIcon className="size-3 text-current" icon={groupInfo.icon} />
      {stringValue}
    </PropertyBadge>
  );
}
