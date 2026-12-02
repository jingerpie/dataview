"use client";

import { cn } from "@/lib/utils";

interface PhonePropertyProps {
  className?: string;
  value: string | null;
}

export function PhoneProperty({ className, value }: PhonePropertyProps) {
  if (!value) {
    return null;
  }

  const phone = String(value);

  return (
    <a
      className={cn(
        "inline-flex items-center gap-1 text-sm hover:underline",
        className
      )}
      data-slot="dataview-property-phone"
      href={`tel:${phone}`}
      onClick={(e) => e.stopPropagation()}
    >
      <span className="truncate">{phone}</span>
    </a>
  );
}
