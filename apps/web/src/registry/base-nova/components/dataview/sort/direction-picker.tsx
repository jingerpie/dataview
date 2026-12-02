"use client";

import {
  type DataViewLabels,
  useDataViewLabels,
} from "@jingerpie/dataview-react";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/registry/base-nova/ui/dataview-select";

const getDirectionItems = (labels: DataViewLabels) => [
  { label: labels.ascending, value: "asc" },
  { label: labels.descending, value: "desc" },
];

interface DirectionPickerProps {
  /** Additional class names for the trigger */
  className?: string;
  /** Callback when direction changes */
  onValueChange: (direction: "asc" | "desc") => void;
  /** Sort direction */
  value: "asc" | "desc";
}

/**
 * Sort direction picker (Ascending/Descending).
 */
function DirectionPicker({
  value,
  onValueChange,
  className,
}: DirectionPickerProps) {
  const labels = useDataViewLabels();
  const directionItems = getDirectionItems(labels);

  return (
    <Select
      items={directionItems}
      onValueChange={(v) => onValueChange(v as "asc" | "desc")}
      value={value}
    >
      <SelectTrigger className={cn("w-28", className)}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {directionItems.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}

export { DirectionPicker, type DirectionPickerProps };
