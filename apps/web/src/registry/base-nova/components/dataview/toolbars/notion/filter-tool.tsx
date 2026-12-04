"use client";

import type { PropertyMeta } from "@jingerpie/dataview-core";
import { createRuleFromProperty } from "@jingerpie/dataview-core";
import {
  useDataViewLabels,
  useFilterParams,
  useSimpleFilterChip,
  useToolbarContext,
} from "@jingerpie/dataview-react";
import { Button } from "@sparkyidea/ui/components/button";
import { useCallback, useState } from "react";
import { flushSync } from "react-dom";
import { FilterTrigger } from "@/registry/base-nova/components/dataview/filter/filter-trigger";
import { SimpleFilterPicker } from "@/registry/base-nova/components/dataview/filter/simple-filter-picker";
import { IconPlaceholder } from "@/registry/base-nova/components/icon-placeholder";

interface NotionFilterToolProps {
  /** Classes for the toolbar button */
  className?: string;
  /** Classes for the popover content */
  contentClassName?: string;
  /**
   * Called when filters exist and the icon is clicked.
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
 * Filter toolbar button. Reads everything from context, so it works with no
 * props — use it as `NotionToolbar` `slots.filter` content or wrap it.
 *
 * Behavior:
 * - If filters exist → clicking toggles row2 (calls onToggle)
 * - If no filters → clicking opens picker to add first filter
 */
function NotionFilterTool({
  className,
  contentClassName,
  properties: propProperties,
  onToggle: propOnToggle,
}: NotionFilterToolProps) {
  const { properties: ctxProperties, toggleChipsRow } = useToolbarContext();
  const properties = propProperties ?? ctxProperties;
  const onToggle = propOnToggle ?? toggleChipsRow;
  const { filter, addFilter } = useFilterParams();
  const { open: openFilterChip } = useSimpleFilterChip();
  const [pickerOpen, setPickerOpen] = useState(false);
  const labels = useDataViewLabels();

  const hasFilters = filter && filter.length > 0;

  // Flush the close so the popover exits at its original position before the filter shifts the trigger
  const handleAddFilter = useCallback(
    (property: PropertyMeta) => {
      flushSync(() => {
        setPickerOpen(false);
      });
      const rule = createRuleFromProperty(property);
      addFilter(rule);
      openFilterChip(String(property.id));
    },
    [addFilter, openFilterChip]
  );

  // If filters exist, render a plain button that toggles row2
  if (hasFilters) {
    return (
      <Button
        aria-label={labels.filter}
        className={className}
        data-slot="dataview-filter-tool"
        onClick={onToggle}
        size="icon"
        variant="ghost"
      >
        <IconPlaceholder
          hugeicons="FilterHorizontalIcon"
          lucide="ListFilterIcon"
          phosphor="FunnelSimpleIcon"
          remixicon="RiFilter3Line"
          tabler="IconFilter2"
        />
      </Button>
    );
  }

  return (
    <FilterTrigger
      className={className}
      contentClassName={contentClassName}
      data-slot="dataview-filter-tool"
      onOpenChange={setPickerOpen}
      open={pickerOpen}
      variant="icon"
    >
      <SimpleFilterPicker
        onAddFilter={handleAddFilter}
        properties={properties}
      />
    </FilterTrigger>
  );
}

export { NotionFilterTool, type NotionFilterToolProps };
