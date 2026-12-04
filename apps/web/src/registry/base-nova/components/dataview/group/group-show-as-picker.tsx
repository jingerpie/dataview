"use client";

import {
  type DataViewLabels,
  type GroupingMode,
  useDataViewLabels,
  useGroupShowAs,
} from "@jingerpie/dataview-react";
import {
  Command,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@sparkyidea/ui/components/command";
import { cn } from "@/lib/utils";

/** Label of a show-as value (number groups use their step: "10" → "10s"). */
function getGroupShowAsLabel(labels: DataViewLabels, value: string): string {
  const showAsLabels: Record<string, string> = {
    option: labels.showAsOption,
    group: labels.showAsGroup,
    day: labels.showAsDay,
    week: labels.showAsWeek,
    month: labels.showAsMonth,
    year: labels.showAsYear,
    relative: labels.showAsRelative,
    exact: labels.showAsExact,
    alphabetical: labels.showAsAlphabetical,
  };
  return showAsLabels[value] ?? `${value}s`;
}

interface GroupShowAsPickerProps {
  /** Additional class names */
  className?: string;
  /** Mode: "group" or "column" (default: "group") */
  mode?: GroupingMode;
  /** Additional callback after setting the show-as option */
  onSetShowAs?: (value: string) => void;
}

/**
 * Picker for selecting the "Show As" option for group display.
 *
 * Applicable for status, date, text, and number group types.
 * Handles update internally via useGroupShowAs().
 * Can be used for both primary group and sub-group via the `mode` prop.
 */
function GroupShowAsPicker({
  className,
  mode = "group",
  onSetShowAs,
}: GroupShowAsPickerProps) {
  const { currentValue, setShowAs, values } = useGroupShowAs(mode);
  const labels = useDataViewLabels();

  const handleSelect = (value: string) => {
    if (setShowAs(value)) {
      onSetShowAs?.(value);
    }
  };

  if (!values) {
    return null;
  }

  return (
    <Command
      className={cn("p-0", className)}
      data-slot="dataview-group-show-as-picker"
    >
      <CommandList>
        <CommandGroup>
          {values.map((value) => (
            <CommandItem
              className="cn-dataview-popup-inner"
              data-checked={value === currentValue}
              key={value}
              onSelect={() => handleSelect(value)}
              value={value}
            >
              <span className="flex-1">
                {getGroupShowAsLabel(labels, value)}
              </span>
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </Command>
  );
}

export { GroupShowAsPicker, type GroupShowAsPickerProps, getGroupShowAsLabel };
