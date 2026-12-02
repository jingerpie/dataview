"use client";

import type { PropertyMeta } from "@jingerpie/dataview-core";
import {
  type DataViewLabels,
  type GroupingMode,
  useDataViewLabels,
  useGroupingParams,
  useGroupShowAs,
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
import { getGroupShowAsLabel } from "@/registry/base-nova/components/dataview/group/group-show-as-picker";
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

  const { property, sortOrder, hideEmpty, setHideEmpty } =
    useGroupingParams(mode);
  const showAs = useGroupShowAs(mode);

  // Get the selected property meta
  const selectedProperty = property
    ? properties.find((p) => p.id === property)
    : null;

  // Get display name for current group
  const groupName = selectedProperty?.name ?? property ?? labels.none;

  // Values outside the offered options (e.g. a custom number step) show raw
  const { currentValue } = showAs;
  const isOfferedShowAs =
    currentValue !== null && showAs.values?.includes(currentValue);
  const currentShowAsLabel = isOfferedShowAs
    ? getGroupShowAsLabel(labels, currentValue)
    : currentValue;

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
          {showAs.values && (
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
