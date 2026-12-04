"use client";

import type { PropertyMeta } from "@jingerpie/dataview-core";
import {
  useDataViewLabels,
  useSimpleFilterPicker,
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
  const labels = useDataViewLabels();
  // With onAddFilter, picking a property hands the add over to the caller
  const { addAdvancedFilter, addFilter, availableProperties } =
    useSimpleFilterPicker(properties, { onAddFilter, onAdvancedClick });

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
              onSelect={() => addFilter(property)}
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
          onSelect={addAdvancedFilter}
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
