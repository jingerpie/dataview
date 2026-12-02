"use client";

import type { PropertyMeta } from "@jingerpie/dataview-core";
import { useDataViewLabels, useSortParams } from "@jingerpie/dataview-react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@sparkyidea/ui/components/command";
import { useCallback, useMemo } from "react";
import { cn } from "@/lib/utils";
import { PropertyIcon } from "@/registry/base-nova/components/dataview/shared/property-icon";

interface SortPickerProps {
  /** Additional class names */
  className?: string;
  /** Additional callback after adding a sort */
  onAddSort?: (property: PropertyMeta) => void;
  /** Available properties to sort by */
  properties: readonly PropertyMeta[];
}

/**
 * Property picker for selecting which property to sort by.
 *
 * Handles add sort internally via useSortParams().
 * useDebouncedCallback flushes on unmount, so no need for parent override.
 *
 * Features:
 * - Searchable Command-based list
 * - Excludes formula/button properties (can't sort)
 * - Excludes already-used properties
 * - Sorted alphabetically by name
 */
function SortPicker({ className, properties, onAddSort }: SortPickerProps) {
  const { sort: sorts, addSort } = useSortParams();
  const labels = useDataViewLabels();

  // Get already-used property IDs
  const usedPropertyIds = useMemo(() => sorts.map((s) => s.property), [sorts]);

  // Filter and sort properties
  const availableProperties = useMemo(() => {
    const filtered = properties.filter(
      (p) =>
        p.type !== "formula" &&
        p.type !== "button" &&
        p.enableSort !== false &&
        !usedPropertyIds.includes(String(p.id))
    );

    return [...filtered].sort((a, b) =>
      (a.name ?? String(a.id)).localeCompare(b.name ?? String(b.id))
    );
  }, [properties, usedPropertyIds]);

  const handleSelect = useCallback(
    (property: PropertyMeta) => {
      addSort(String(property.id), "asc");
      onAddSort?.(property);
    },
    [addSort, onAddSort]
  );

  return (
    <Command className={cn("p-0", className)} data-slot="dataview-sort-picker">
      <CommandInput placeholder={labels.sortBy} />
      <CommandEmpty>{labels.noProperties}</CommandEmpty>
      <CommandList>
        <CommandGroup>
          {availableProperties.map((property) => (
            <CommandItem
              className="cn-dataview-popup-inner"
              key={String(property.id)}
              onSelect={() => handleSelect(property)}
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
    </Command>
  );
}

export { SortPicker, type SortPickerProps };
