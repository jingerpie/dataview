"use client";

import type { PropertyMeta } from "@jingerpie/dataview-core";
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
  CommandShortcut,
} from "@sparkyidea/ui/components/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@sparkyidea/ui/components/popover";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { GroupDirectionPicker } from "@/registry/base-nova/components/dataview/group/group-direction-picker";
import { IconPlaceholder } from "@/registry/base-nova/components/icon-placeholder";
import { COMMAND_ITEM_TRAILING_CLASS } from "@/registry/base-nova/lib/dataview/command-item-trailing";

interface GroupEditorProps {
  /** Additional class names */
  className?: string;
  /** Classes for the sort-direction popover content */
  contentClassName?: string;
  /** Label for the "Group by" row (default: "Group by") */
  label?: string;
  /** Mode: "group" or "column" (default: "group") */
  mode?: GroupingMode;
  /** Callback when "Group by" row is clicked (to navigate to picker) */
  onGroupByClick?: () => void;
  /** Callback when "Show as" row is clicked (to navigate to show-as picker) */
  onShowAsClick?: () => void;
  /** Available properties (for resolving labels) */
  properties?: readonly PropertyMeta[];
}

// Property types that support "Show As" options
type ShowAsGroupType = "status" | "date" | "text" | "number";

const getShowAsOptions = (
  labels: DataViewLabels
): Record<ShowAsGroupType, { value: string; label: string }[]> => ({
  status: [
    { value: "option", label: labels.showAsOption },
    { value: "group", label: labels.showAsGroup },
  ],
  date: [
    { value: "day", label: labels.showAsDay },
    { value: "week", label: labels.showAsWeek },
    { value: "month", label: labels.showAsMonth },
    { value: "year", label: labels.showAsYear },
    { value: "relative", label: labels.showAsRelative },
  ],
  text: [
    { value: "exact", label: labels.showAsExact },
    { value: "alphabetical", label: labels.showAsAlphabetical },
  ],
  number: [
    { value: "1", label: "1s" },
    { value: "10", label: "10s" },
    { value: "100", label: "100s" },
    { value: "1000", label: "1000s" },
  ],
});

const getSortOrderLabels = (
  labels: DataViewLabels
): Record<string, string> => ({
  asc: labels.ascending,
  desc: labels.descending,
});

/**
 * Group editor showing all group settings.
 *
 * Displays:
 * - Group by (navigates to property picker)
 * - Show As (only for status/date/text, navigates to show-as picker)
 * - Sort (Popover with Command list)
 * - Hide empty groups (toggle switch)
 *
 * Can be used for both primary group and sub-group via the `mode` prop.
 */
function GroupEditor({
  className,
  contentClassName,
  label,
  mode = "group",
  onGroupByClick,
  onShowAsClick,
  properties = [],
}: GroupEditorProps) {
  const [sortOpen, setSortOpen] = useState(false);
  const labels = useDataViewLabels();

  const { config, property, type, sortOrder, hideEmpty, setHideEmpty } =
    useGroupingParams(mode);

  // Get the selected property meta
  const selectedProperty = property
    ? properties.find((p) => p.id === property)
    : null;

  // Get display name for current group
  const groupName = selectedProperty?.name ?? property ?? labels.none;

  // Get show-as options based on group type
  const allShowAsOptions = getShowAsOptions(labels);
  const showAsOptions =
    type && type in allShowAsOptions
      ? allShowAsOptions[type as ShowAsGroupType]
      : null;

  // Get current show-as value using canonical propertyType discriminant
  const getCurrentShowAs = () => {
    if (!config) {
      return null;
    }
    switch (config.propertyType) {
      case "status":
        return config.showAs;
      case "date":
        return config.showAs;
      case "text":
        return config.showAs ?? "exact";
      case "number":
        // Number uses step value as the showAs identifier
        return String(config.numberRange?.step ?? 100);
      default:
        return null;
    }
  };

  const currentShowAs = getCurrentShowAs();
  const currentShowAsLabel =
    showAsOptions?.find((o) => o.value === currentShowAs)?.label ??
    currentShowAs;

  // Get current sort order label
  const currentSortLabel = getSortOrderLabels(labels)[sortOrder] ?? sortOrder;

  return (
    <Command className={cn("p-0", className)} data-slot="dataview-group-editor">
      <CommandList>
        <CommandGroup>
          {/* Group by property */}
          <CommandItem
            className="cn-dataview-popup-inner"
            onSelect={onGroupByClick}
            value="group-by"
          >
            <span className="flex-1">{label ?? labels.groupBy}</span>
            <CommandShortcut className={COMMAND_ITEM_TRAILING_CLASS}>
              <span className="text-muted-foreground">{groupName}</span>
              <IconPlaceholder
                className="size-4 text-muted-foreground"
                hugeicons="ArrowRight01Icon"
                lucide="ChevronRightIcon"
                phosphor="CaretRightIcon"
                remixicon="RiArrowRightSLine"
                tabler="IconChevronRight"
              />
            </CommandShortcut>
          </CommandItem>

          {/* Show As (only for types that support it) */}
          {showAsOptions && (
            <CommandItem
              className="cn-dataview-popup-inner"
              onSelect={onShowAsClick}
              value="show-as"
            >
              <span className="flex-1">{labels.showAs}</span>
              <CommandShortcut className={COMMAND_ITEM_TRAILING_CLASS}>
                <span className="text-muted-foreground">
                  {currentShowAsLabel}
                </span>
                <IconPlaceholder
                  className="size-4 text-muted-foreground"
                  hugeicons="ArrowRight01Icon"
                  lucide="ChevronRightIcon"
                  phosphor="CaretRightIcon"
                  remixicon="RiArrowRightSLine"
                  tabler="IconChevronRight"
                />
              </CommandShortcut>
            </CommandItem>
          )}

          {/* Sort groups - Popover with Command */}
          <Popover onOpenChange={setSortOpen} open={sortOpen}>
            <PopoverTrigger
              nativeButton={false}
              render={
                <CommandItem
                  className="cn-dataview-popup-inner"
                  onSelect={() => setSortOpen((prev) => !prev)}
                  value="sort"
                />
              }
            >
              <span className="flex-1">{labels.sort}</span>
              <CommandShortcut className={COMMAND_ITEM_TRAILING_CLASS}>
                <span className="text-muted-foreground">
                  {currentSortLabel}
                </span>
                <IconPlaceholder
                  className="size-4 text-muted-foreground"
                  hugeicons="ArrowRight01Icon"
                  lucide="ChevronRightIcon"
                  phosphor="CaretRightIcon"
                  remixicon="RiArrowRightSLine"
                  tabler="IconChevronRight"
                />
              </CommandShortcut>
            </PopoverTrigger>
            <PopoverContent
              align="end"
              className={cn(
                "cn-dataview-popup cn-dataview-popup-sm",
                contentClassName
              )}
            >
              <GroupDirectionPicker
                mode={mode}
                onSetDirection={() => setSortOpen(false)}
              />
            </PopoverContent>
          </Popover>

          {/* Hide empty groups toggle */}
          <CommandItem
            className="cn-dataview-popup-inner"
            onSelect={() => setHideEmpty(!hideEmpty)}
            value="hide-empty"
          >
            <span className="flex-1">{labels.hideEmptyGroups}</span>
            <CommandShortcut className={COMMAND_ITEM_TRAILING_CLASS}>
              <div
                className={`h-5 w-9 rounded-full transition-colors ${
                  hideEmpty ? "bg-primary" : "bg-muted"
                }`}
              >
                <div
                  className={`mt-0.5 h-4 w-4 rounded-full bg-background shadow-sm transition-transform ${
                    hideEmpty ? "ml-0.5 translate-x-4" : "translate-x-0.5"
                  }`}
                />
              </div>
            </CommandShortcut>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </Command>
  );
}

export { GroupEditor, type GroupEditorProps };
