"use client";

import { Checkbox } from "@sparkyidea/ui/components/checkbox";
import { cn } from "@/lib/utils";

interface CheckboxPropertyProps {
  className?: string;
  value: boolean | null;
}

export function CheckboxProperty({ className, value }: CheckboxPropertyProps) {
  const isChecked = Boolean(value);

  return (
    <div
      className={cn("flex items-center", className)}
      data-slot="dataview-property-checkbox"
    >
      <Checkbox checked={isChecked} disabled />
    </div>
  );
}
