"use client";

import type { PropertyMeta } from "@jingerpie/dataview-core";
import {
  useDataViewLabels,
  useSortBuilder,
  useSortParams,
  useToolbarContext,
} from "@jingerpie/dataview-react";
import { Button } from "@sparkyidea/ui/components/button";
import { useState } from "react";
import { SortPicker } from "@/registry/base-nova/components/dataview/sort/sort-picker";
import { SortTrigger } from "@/registry/base-nova/components/dataview/sort/sort-trigger";
import { IconPlaceholder } from "@/registry/base-nova/components/icon-placeholder";

interface NotionSortToolProps {
  /** Classes for the toolbar button */
  className?: string;
  /** Classes for the popover content */
  contentClassName?: string;
  /**
   * Called when sorts exist and the icon is clicked.
   * @default toggles the chips row (ToolbarContext)
   */
  onToggle?: () => void;
  /**
   * Properties offered in the picker.
   * @default the provider's properties (ToolbarContext)
   */
  properties?: readonly PropertyMeta[];
}

/**
 * Sort toolbar button. Reads everything from context, so it works with no
 * props — use it as `NotionToolbar` `slots.sort` content or wrap it.
 *
 * Behavior:
 * - If sorts exist → clicking toggles row2 (calls onToggle)
 * - If no sorts → clicking opens picker to add first sort
 */
function NotionSortTool({
  className,
  contentClassName,
  properties: propProperties,
  onToggle: propOnToggle,
}: NotionSortToolProps) {
  const { properties: ctxProperties, toggleChipsRow } = useToolbarContext();
  const properties = propProperties ?? ctxProperties;
  const onToggle = propOnToggle ?? toggleChipsRow;
  const { sort: sorts } = useSortParams();
  const { open: openSortBuilder } = useSortBuilder();
  const [pickerOpen, setPickerOpen] = useState(false);
  const labels = useDataViewLabels();

  // If sorts exist, render a plain button that toggles row2
  if (sorts.length > 0) {
    return (
      <Button
        aria-label={labels.sort}
        className={className}
        data-slot="dataview-sort-tool"
        onClick={onToggle}
        size="icon"
        variant="ghost"
      >
        <IconPlaceholder
          hugeicons="Sorting05Icon"
          lucide="ArrowUpNarrowWideIcon"
          phosphor="SortAscendingIcon"
          remixicon="RiSortAsc"
          tabler="IconSortAscending"
        />
      </Button>
    );
  }

  // No sorts - render trigger with picker
  // SortPicker handles addSort internally, callback for additional action
  return (
    <SortTrigger
      className={className}
      contentClassName={contentClassName}
      data-slot="dataview-sort-tool"
      onOpenChange={setPickerOpen}
      open={pickerOpen}
      variant="icon"
    >
      <SortPicker
        onAddSort={() => {
          setPickerOpen(false);
          openSortBuilder();
        }}
        properties={properties}
      />
    </SortTrigger>
  );
}

export { NotionSortTool, type NotionSortToolProps };
