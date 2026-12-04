"use client";

import { cn } from "@/lib/utils";

interface EmailPropertyProps {
  className?: string;
  value: string | null;
}

export function EmailProperty({ className, value }: EmailPropertyProps) {
  if (!value) {
    return null;
  }

  const email = String(value);

  return (
    <a
      className={cn(
        "inline-flex items-center gap-1 text-sm hover:underline",
        className
      )}
      data-slot="dataview-property-email"
      href={`mailto:${email}`}
      onClick={(e) => e.stopPropagation()}
    >
      <span className="truncate">{email}</span>
    </a>
  );
}
