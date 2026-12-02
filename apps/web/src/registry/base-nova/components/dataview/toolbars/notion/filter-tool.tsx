"use client";

import type { PropertyMeta } from "@jingerpie/dataview-core";
import { createRuleFromProperty } from "@jingerpie/dataview-core";
import {
  useDataViewLabels,
  useFilterParams,
  useSimpleFilterChip,
} from "@jingerpie/dataview-react";
import { Button } from "@sparkyidea/ui/components/button";
import { ListFilterIcon } from "lucide-react";
import { useCallback, useState } from "react";
import { flushSync } from "react-dom";
import { FilterTrigger } from "@/registry/base-nova/components/dataview/filter/filter-trigger";
import { SimpleFilterPicker } from "@/registry/base-nova/components/dataview/filter/simple-filter-picker";

interface FilterToolProps {
  /** Classes for the toolbar button */
  className?: string;
  /** Classes for the popover content */
  contentClassName?: string;
  /** Callback when filters exist and icon is clicked (toggle row2) */
  onToggle?: () => void;
  /** Available properties to filter by */
  properties: readonly PropertyMeta[];
}

/**
 * Filter toolbar button.
 *
 * Behavior:
 * - If filters exist → clicking toggles row2 (calls onToggle)
 * - If no filters → clicking opens picker to add first filter
 */
function FilterTool({
  className,
  contentClassName,
  properties,
  onToggle,
}: FilterToolProps) {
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
  if (hasFilters && onToggle) {
    return (
      <Button
        aria-label={labels.filter}
        className={className}
        data-slot="dataview-filter-tool"
        onClick={onToggle}
        size="icon"
        variant="ghost"
      >
        <ListFilterIcon />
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

export { FilterTool, type FilterToolProps };
