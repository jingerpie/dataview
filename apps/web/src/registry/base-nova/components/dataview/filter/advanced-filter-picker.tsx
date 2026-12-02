"use client";

import type { PropertyMeta } from "@jingerpie/dataview-core";
import { useDataViewLabels } from "@jingerpie/dataview-react";
import { Button } from "@sparkyidea/ui/components/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@sparkyidea/ui/components/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@sparkyidea/ui/components/popover";
import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { PropertyIcon } from "@/registry/base-nova/components/dataview/shared/property-icon";
import { IconPlaceholder } from "@/registry/base-nova/components/icon-placeholder";

interface AdvancedFilterPickerProps {
  /** Additional class names */
  className?: string;
  /** Classes for the popover content */
  contentClassName?: string;
  /** Callback when property changes */
  onPropertyChange: (property: PropertyMeta) => void;
  /** Available properties to choose from */
  properties: readonly PropertyMeta[];
  /** Currently selected property */
  value?: PropertyMeta;
}

/**
 * Property picker for changing the property of an existing filter rule.
 * Shows a dropdown with all filterable properties sorted alphabetically.
 */
function AdvancedFilterPicker({
  className,
  contentClassName,
  properties,
  value,
  onPropertyChange,
}: AdvancedFilterPickerProps) {
  const [open, setOpen] = useState(false);
  const labels = useDataViewLabels();

  // Filter out formula/button properties and sort alphabetically
  const availableProperties = useMemo(() => {
    const filtered = properties.filter(
      (p) =>
        p.type !== "formula" && p.type !== "button" && p.enableFilter !== false
    );

    return [...filtered].sort((a, b) =>
      (a.name ?? String(a.id)).localeCompare(b.name ?? String(b.id))
    );
  }, [properties]);

  const handleSelect = (property: PropertyMeta) => {
    onPropertyChange(property);
    setOpen(false);
  };

  return (
    <Popover onOpenChange={setOpen} open={open}>
      <PopoverTrigger
        data-slot="dataview-advanced-filter-picker"
        render={<Button className={cn(className)} variant="outline" />}
      >
        {value ? (
          <>
            <PropertyIcon type={value.type} />
            <span>{value.name ?? String(value.id)}</span>
          </>
        ) : (
          labels.selectProperty
        )}
        <IconPlaceholder
          className="pointer-events-none size-4 text-muted-foreground"
          hugeicons="ArrowDown01Icon"
          lucide="ChevronDownIcon"
          phosphor="CaretDownIcon"
          remixicon="RiArrowDownSLine"
          tabler="IconChevronDown"
        />
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className={cn(
          "cn-dataview-popup cn-dataview-popup-lg",
          contentClassName
        )}
      >
        <Command
          className="p-0"
          data-slot="dataview-advanced-filter-picker-content"
        >
          <CommandInput placeholder={labels.filterBy} />
          <CommandList>
            <CommandEmpty>{labels.noProperties}</CommandEmpty>
            <CommandGroup>
              {availableProperties.map((property) => (
                <CommandItem
                  className="cn-dataview-popup-inner"
                  key={String(property.id)}
                  onSelect={() => handleSelect(property)}
                  value={property.name ?? String(property.id)}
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
      </PopoverContent>
    </Popover>
  );
}

export { AdvancedFilterPicker, type AdvancedFilterPickerProps };
