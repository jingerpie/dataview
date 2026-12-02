"use client";

import {
  type DataViewLabels,
  type GroupingMode,
  useDataViewLabels,
  useGroupingParams,
} from "@jingerpie/dataview-react";
import {
  Command,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@sparkyidea/ui/components/command";
import { useCallback } from "react";
import { cn } from "@/lib/utils";

type GroupSortOrder = "asc" | "desc";

const getDirectionOptions = (
  labels: DataViewLabels
): { value: GroupSortOrder; label: string }[] => [
  { value: "asc", label: labels.ascending },
  { value: "desc", label: labels.descending },
];

interface GroupDirectionPickerProps {
  /** Additional class names */
  className?: string;
  /** Mode: "group" or "column" (default: "group") */
  mode?: GroupingMode;
  /** Additional callback after setting the direction */
  onSetDirection?: (direction: GroupSortOrder) => void;
}

/**
 * Direction picker for selecting group sort order.
 *
 * Handles direction selection internally via useGroupingParams().
 * Can be used for both primary group and sub-group via the `mode` prop.
 *
 * Features:
 * - Command-based list
 * - Shows checkmark for currently selected direction
 */
function GroupDirectionPicker({
  className,
  mode = "group",
  onSetDirection,
}: GroupDirectionPickerProps) {
  const { sortOrder, setSortOrder } = useGroupingParams(mode);
  const labels = useDataViewLabels();

  const handleSelect = useCallback(
    (direction: GroupSortOrder) => {
      setSortOrder(direction);
      onSetDirection?.(direction);
    },
    [setSortOrder, onSetDirection]
  );

  return (
    <Command
      className={cn("p-0", className)}
      data-slot="dataview-group-direction-picker"
    >
      <CommandList>
        <CommandGroup>
          {getDirectionOptions(labels).map((option) => (
            <CommandItem
              className="cn-dataview-popup-inner"
              data-checked={sortOrder === option.value}
              key={option.value}
              onSelect={() => handleSelect(option.value)}
              value={option.value}
            >
              <span className="flex-1">{option.label}</span>
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </Command>
  );
}

export { GroupDirectionPicker, type GroupDirectionPickerProps };
