"use client";

import {
  useDataViewLabels,
  useToolbarContext,
} from "@jingerpie/dataview-react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@sparkyidea/ui/components/command";
import { EyeIcon, EyeOffIcon } from "lucide-react";
import { COMMAND_ITEM_TRAILING_CLASS } from "@/registry/base-nova/lib/dataview/command-item-trailing";

interface SettingsVisibilityProps {
  /** Property IDs to exclude from the list */
  excludedPropertyIds?: string[];
}

/**
 * Property visibility section for settings panel.
 *
 * Reads properties and visibility state from ToolbarContext.
 */
function SettingsVisibility({
  excludedPropertyIds = [],
}: SettingsVisibilityProps) {
  const { properties, propertyVisibility, toggleProperty } =
    useToolbarContext();
  const labels = useDataViewLabels();

  // Filter out hidden and excluded properties
  const availableProperties = properties.filter(
    (property) =>
      property.hidden !== true &&
      !excludedPropertyIds.includes(String(property.id))
  );

  return (
    <Command className="p-0">
      <CommandInput placeholder={labels.searchProperties} />
      <CommandEmpty>{labels.noProperties}</CommandEmpty>
      <CommandList>
        <CommandGroup>
          {availableProperties.map((property) => {
            const propertyId = String(property.id);
            const isVisible = propertyVisibility.includes(propertyId);
            return (
              <CommandItem
                key={propertyId}
                onSelect={() => toggleProperty(propertyId)}
                value={String(property.name ?? property.id)}
              >
                <span className="flex-1 truncate">
                  {property.name ?? String(property.id)}
                </span>
                <CommandShortcut
                  className={`${COMMAND_ITEM_TRAILING_CLASS} text-current`}
                >
                  {isVisible ? <EyeIcon /> : <EyeOffIcon />}
                </CommandShortcut>
              </CommandItem>
            );
          })}
        </CommandGroup>
      </CommandList>
    </Command>
  );
}

export { SettingsVisibility, type SettingsVisibilityProps };
