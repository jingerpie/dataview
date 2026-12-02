"use client";

import type { PropertyMeta } from "@jingerpie/dataview-core";
import { createRuleFromProperty, isWhereRule } from "@jingerpie/dataview-core";
import {
  useAdvanceFilterBuilder,
  useDataViewLabels,
  useFilterParams,
} from "@jingerpie/dataview-react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@sparkyidea/ui/components/command";
import { useCallback, useMemo } from "react";
import { cn } from "@/lib/utils";
import { PropertyIcon } from "@/registry/base-nova/components/dataview/shared/property-icon";
import { IconPlaceholder } from "@/registry/base-nova/components/icon-placeholder";

interface SimpleFilterPickerProps {
  /** Additional class names */
  className?: string;
  /** Additional callback after adding filter */
  onAddFilter?: (property: PropertyMeta) => void;
  /** Additional callback after adding advanced filter */
  onAdvancedClick?: () => void;
  /** Available properties to filter by */
  properties: readonly PropertyMeta[];
}

/**
 * Property picker for selecting which property to filter by.
 *
 * Handles internally:
 * - Add filter: Creates rule from property, adds to filter array
 * - Add advanced filter: Creates { and: [rule] } with first property, opens builder
 *
 * Features:
 * - Searchable Command-based list
 * - Excludes formula/button properties (can't filter)
 * - Excludes already-used simple filter properties (computed internally)
 * - Sorted alphabetically by name
 */
function SimpleFilterPicker({
  className,
  properties,
  onAddFilter,
  onAdvancedClick,
}: SimpleFilterPickerProps) {
  const { filter, addFilter } = useFilterParams();
  const { open: openAdvancedFilter } = useAdvanceFilterBuilder();
  const labels = useDataViewLabels();

  // Get used property IDs from current simple filters
  const usedPropertyIds = useMemo(() => {
    if (!filter) {
      return [];
    }
    return filter.filter(isWhereRule).map((rule) => rule.property);
  }, [filter]);

  // Filter and sort properties (excludes already-used simple filter properties)
  const availableProperties = useMemo(() => {
    const filtered = properties.filter(
      (p) =>
        p.type !== "formula" &&
        p.type !== "button" &&
        p.enableFilter !== false &&
        !usedPropertyIds.includes(String(p.id))
    );

    return [...filtered].sort((a, b) =>
      (a.name ?? String(a.id)).localeCompare(b.name ?? String(b.id))
    );
  }, [properties, usedPropertyIds]);

  // Add filter rule for selected property
  // When onAddFilter is provided, it takes over the full flow (caller controls timing)
  // Otherwise, adds filter immediately via URL params
  const handleAddFilter = useCallback(
    (property: PropertyMeta) => {
      if (onAddFilter) {
        onAddFilter(property);
        return;
      }
      const rule = createRuleFromProperty(property);
      addFilter(rule);
    },
    [addFilter, onAddFilter]
  );

  // Add advanced filter with initial rule from first property, then open the editor
  // Note: Advanced filters can use any property (no excludeIds check)
  const handleAdvancedClick = useCallback(() => {
    const firstProperty = properties.find(
      (p) =>
        p.type !== "formula" && p.type !== "button" && p.enableFilter !== false
    );
    if (!firstProperty) {
      return;
    }
    const rule = createRuleFromProperty(firstProperty);
    const advancedFilter = { and: [rule] };
    addFilter(advancedFilter);
    openAdvancedFilter();
    onAdvancedClick?.();
  }, [properties, addFilter, openAdvancedFilter, onAdvancedClick]);

  return (
    <Command
      className={cn("p-0", className)}
      data-slot="dataview-filter-picker"
    >
      <CommandInput placeholder={labels.filterBy} />
      <CommandEmpty>{labels.noProperties}</CommandEmpty>
      <CommandList>
        <CommandGroup>
          {availableProperties.map((property) => (
            <CommandItem
              className="cn-dataview-popup-inner"
              key={String(property.id)}
              onSelect={() => handleAddFilter(property)}
              value={String(property.name ?? property.id)}
            >
              <PropertyIcon type={property.type} />
              <span className="truncate">
                {property.name ?? String(property.id)}
              </span>
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
      <CommandSeparator />
      <CommandGroup>
        <CommandItem
          className="cn-dataview-popup-inner"
          onSelect={handleAdvancedClick}
        >
          <IconPlaceholder
            hugeicons="PlusSignIcon"
            lucide="PlusIcon"
            phosphor="PlusIcon"
            remixicon="RiAddLine"
            tabler="IconPlus"
          />
          <span>{labels.addAdvancedFilter}</span>
        </CommandItem>
      </CommandGroup>
    </Command>
  );
}

export { SimpleFilterPicker, type SimpleFilterPickerProps };
